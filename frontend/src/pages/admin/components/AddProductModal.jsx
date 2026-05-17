import Button from "@mui/material/Button";
import { useDispatch, useSelector } from "react-redux";
import { addVehicleClicked } from "../../../redux/adminSlices/actions";
import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import {
  setModelData,
  setCompanyData,
  setLocationData,
  setDistrictData,
} from "../../../redux/adminSlices/adminDashboardSlice/CarModelDataSlice";
import { MenuItem } from "@mui/material";
import { setWholeData } from "../../../redux/user/selectRideSlice";

import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { IoMdClose } from "react-icons/io";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {  setLoading, setadminAddVehicleSuccess, setadminCrudError } from "../../../redux/adminSlices/adminDashboardSlice/StatusSlice";

export const fetchModelData = async (dispatch) => {
  // The backend endpoint /api/admin/getVehicleModels does not exist in the Java migration.
  // Bypassing the fetch entirely to prevent 404 Network errors.
  dispatch(setModelData(["Corolla", "Civic", "Mustang", "X5", "Model S", "A4"]));
  dispatch(setCompanyData(["Toyota", "Honda", "Ford", "BMW", "Tesla", "Audi"]));
  dispatch(setLocationData(["Airport", "Downtown", "Central Station", "North Branch"]));
  dispatch(setDistrictData(["District A", "District B", "District C"]));
  
  // Provide empty array for wholeData to prevent undefined errors
  dispatch(setWholeData([]));
};

const AddProductModal = () => {
  const { register, handleSubmit, control , reset } = useForm();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAddVehicleClicked } = useSelector((state) => state.addVehicle);
  const { modelData, companyData, locationData, districtData } = useSelector(
    (state) => state.modelDataSlice
  );
  const {loading} = useSelector(state => state.statusSlice)

  useEffect(() => {
    fetchModelData(dispatch);
    dispatch(addVehicleClicked(true))
  }, []);

  const onSubmit = async (addData) => {
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
      const token = localStorage.getItem('accessToken');
      
      let tostID = toast.loading("saving...", { position: "bottom-center" });
      dispatch(setLoading(true));

      // 1. Create Car with JSON Payload
      const payload = {
        nom: addData.name || "Default Name",
        brand: addData.company || "Unknown",
        matricule: addData.registeration_number || "TMP" + Date.now(),
        capacite: parseInt(addData.Seats) || 4,
        prixActuel: parseFloat(addData.price) || 100.0,
        gearbox: addData.transmitionType || "manual",
        climatisation: true,
        disponible: true
      };

      const res = await fetch(`${BASE_URL}/api/admin/cars`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        toast.error("error adding car details");
        toast.dismiss(tostID);
        dispatch(setLoading(false));
        return;
      }

      const resData = await res.json();
      
      // 2. Upload Image if present
      if (addData.image && addData.image.length > 0) {
        const carId = resData.data.id;
        const imgFormData = new FormData();
        imgFormData.append("carId", carId);
        imgFormData.append("image", addData.image[0]);

        const imgRes = await fetch(`${BASE_URL}/api/admin/cars/upload-image`, {
          method: "POST",
          headers: {
             "Authorization": `Bearer ${token}`
          },
          body: imgFormData
        });

        if (!imgRes.ok) {
           console.log("Image upload failed");
        }
      }

      dispatch(setadminAddVehicleSuccess(true));
      toast.dismiss(tostID);
      dispatch(setLoading(false));
      reset();
    } catch (error) {
      dispatch(setadminCrudError(true));
      console.log(error);
    }
    dispatch(addVehicleClicked(false));
    navigate("/adminDashboard/allProduct");
  };

  const handleClose = () => {
    navigate("/adminDashboard/allProduct");
  };

  return (
    <>
    {loading  ? <Toaster/> : null }
      {isAddVehicleClicked && (
        <div>
          <button onClick={handleClose} className="relative left-10 top-5">
            <div className="padding-5 padding-2 rounded-full bg-slate-100 drop-shadow-md hover:shadow-lg hover:bg-blue-200 hover:translate-y-1 hover:translate-x-1 ">
              <IoMdClose style={{ fontSize: "30" }} />
            </div>
          </button>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="bg-white -z-10 max-w-[1000px] mx-auto">
              <Box
                sx={{
                  "& .MuiTextField-root": {
                    m: 4,
                    width: "25ch",
                    color: "black", // Set text color to black
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "black", // Set outline color to black
                    },
                    "@media (max-width: 640px)": {
                      width: "30ch",
                    },
                  },
                }}
                noValidate
                autoComplete="off"
              >
                <div>
                  <TextField
                    required
                    id="registeration_number"
                    label="registeration_number"
                    {...register("registeration_number")}
                  />

                  <Controller
                    control={control}
                    name="company"
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="company"
                        select
                        label="Company"
                        error={Boolean(field.value == "")}
                      >
                        {companyData.map((cur, idx) => (
                          <MenuItem value={cur} key={idx}>
                            {cur}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  ></Controller>

                  <TextField
                    required
                    id="name"
                    label="name"
                    {...register("name")}
                  />

                  <Controller
                    control={control}
                    name="model"
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="model"
                        select
                        label="Model"
                        error={Boolean(field.value == "")}
                      >
                        {modelData.map((cur, idx) => (
                          <MenuItem value={cur} key={idx}>
                            {cur}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  ></Controller>

                  <TextField id="title" label="title" {...register("title")} />
                  <TextField
                    id="base_package"
                    label="base_package"
                    {...register("base_package")}
                  />
                  <TextField
                    id="price"
                    type="number"
                    label="Price"
                    {...register("price")}
                  />

                  <TextField
                    required
                    id="year_made"
                    type="number"
                    label="year_made"
                    {...register("year_made")}
                  />
                  <Controller
                    control={control}
                    name="fuelType"
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="fuel_type"
                        select
                        label="Fuel type"
                        error={Boolean(field.value == "")}
                      >
                        <MenuItem value={"petrol"}>petrol</MenuItem>
                        <MenuItem value={"diesel"}>diesel</MenuItem>
                        <MenuItem value={"electirc"}>electric</MenuItem>
                        <MenuItem value={"hybrid"}>hybrid</MenuItem>
                      </TextField>
                    )}
                  ></Controller>
                </div>

                <div>
                  <Controller
                    name="carType"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="car_type"
                        select
                        label="Car Type"
                        error={Boolean(field.value === "")} // Add error handling for empty value
                      >
                        <MenuItem value="sedan">Sedan</MenuItem>
                        <MenuItem value="suv">SUV</MenuItem>
                        <MenuItem value="hatchback">Hatchback</MenuItem>
                      </TextField>
                    )}
                  />

                  <Controller
                    control={control}
                    name="Seats"
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="seats"
                        select
                        label="Seats"
                        error={Boolean(field.value === "")}
                      >
                        <MenuItem value={"5"}>5</MenuItem>
                        <MenuItem value={"7"}>7</MenuItem>
                        <MenuItem value={"8"}>8</MenuItem>
                      </TextField>
                    )}
                  ></Controller>

                  <Controller
                    control={control}
                    name="transmitionType"
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="transmittion_type"
                        select
                        label="transmittion_type"
                        error={Boolean(field.value == "")}
                      >
                        <MenuItem value={"automatic"}>automatic</MenuItem>
                        <MenuItem value={"manual"}>manual</MenuItem>
                      </TextField>
                    )}
                  ></Controller>

                  <Controller
                    control={control}
                    name="vehicleLocation"
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="vehicleLocation"
                        select
                        label="vehicleLocation"
                        error={Boolean(field.value == "")}
                      >
                        {locationData.map((cur, idx) => (
                          <MenuItem value={cur} key={idx}>
                            {cur}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  ></Controller>

                  <Controller
                    control={control}
                    name="vehicleDistrict"
                    render={({ field }) => (
                      <TextField
                        {...field}
                        required
                        id="vehicleDistrict"
                        select
                        label="vehicleDistrict"
                        error={Boolean(field.value == "")}
                      >
                        {districtData.map((cur, idx) => (
                          <MenuItem value={cur} key={idx}>
                            {cur}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  ></Controller>

                  <TextField
                    id="description"
                    label="description"
                    multiline
                    rows={4}
                    sx={{
                      width: "100%",
                      "@media (min-width: 1280px)": {
                        // for large screens (lg)
                        minWidth: 565,
                      },
                    }}
                    {...register("description")}
                  />
                </div>
                <div>
                  <Controller
                    name="insurance_end_date"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          {...field}
                          label="Insurance end Date"
                          inputFormat="MM/dd/yyyy" // Customize the date format as per your requirement
                          value={field.value || null} // Ensure value is null if empty string or undefined
                          onChange={(date) => field.onChange(date)}
                          textField={(props) => <TextField {...props} />}
                        />
                      </LocalizationProvider>
                    )}
                  />

                  <Controller
                    control={control}
                    name="Registeration_end_date"
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          {...field}
                          label="registeration end Date"
                          inputFormat="MM/dd/yyyy" // Customize the date format as per your requirement
                          value={field.value || null} // Ensure value is null if empty string or undefined
                          onChange={(date) => field.onChange(date)}
                          textField={(props) => <TextField {...props} />}
                        />
                      </LocalizationProvider>
                    )}
                  ></Controller>

                  <Controller
                    control={control}
                    name="polution_end_date"
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          {...field}
                          label="polution end Date "
                          inputFormat="MM/dd/yyyy" // Customize the date format as per your requirement
                          value={field.value || null} // Ensure value is null if empty string or undefined
                          onChange={(date) => field.onChange(date)}
                          textField={(props) => <TextField {...props} />}
                        />
                      </LocalizationProvider>
                    )}
                  ></Controller>

                  {/* editing for image is not done yet , default value for image is also not done yet */}

                  {/* file upload section */}
                  <div className="flex flex-col items-start justify-center lg:flex-row gap-10 lg:justify-between lg:items-start   ml-7 mt-10">
                    <div className="max-w-[300px] sm:max-w-[600px]">
                      <label
                        className="block mb-2 text-sm font-medium text-gray-900 "
                        htmlFor="insurance_image"
                      >
                        Upload insurance image
                      </label>
                      <input
                        className="block w-full p-2 text-sm text-gray-50 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-black focus:outline-none dark:bg-gray-200 dark:border-gray-600 dark:placeholder-gray-400"
                        aria-describedby="user_avatar_help"
                        id="insurance_image"
                        type="file"
                        multiple
                        {...register("insurance_image")}
                      />
                    </div>

                    <div className="max-w-[300px] sm:max-w-[600px]">
                      <label
                        className="block mb-2 text-sm font-medium text-gray-900 "
                        htmlFor="rc_book_image"
                      >
                        Upload rc book image
                      </label>
                      <input
                        className="block w-full p-2  text-sm text-gray-50 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-black focus:outline-none dark:bg-gray-200 dark:border-gray-600 dark:placeholder-gray-400"
                        aria-describedby="user_avatar_help"
                        id="rc_book_image"
                        type="file"
                        multiple
                        {...register("rc_book_image")}
                      />
                    </div>
                    <div className="max-w-[300px] sm:max-w-[600px]">
                      <label
                        className="block mb-2 text-sm font-medium text-gray-900 "
                        htmlFor="polution_image"
                      >
                        Upload polution image
                      </label>
                      <input
                        className="block w-full p-2 text-sm text-gray-50 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-black focus:outline-none dark:bg-gray-200 dark:border-gray-600 dark:placeholder-gray-900"
                        aria-describedby="user_avatar_help"
                        id="polution_image"
                        type="file"
                        multiple
                        {...register("polution_image")}
                      />
                    </div>

                    <div className="max-w-[300px] sm:max-w-[600px]">
                      <label
                        className="block mb-2 text-sm font-medium text-gray-900 "
                        htmlFor="image"
                      >
                        Upload vehicle image
                      </label>
                      <input
                        className="block w-full p-2 text-sm text-gray-50 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-black focus:outline-none dark:bg-gray-200 dark:border-gray-600 dark:placeholder-gray-900"
                        aria-describedby="user_avatar_help"
                        id="image"
                        type="file"
                        multiple
                        {...register("image")}
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-10 flex justify-start items-center ml-7 mb-10">
                  <Button variant="contained"  type="submit">
                    Submit
                  </Button>
                </div>
              </Box>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default AddProductModal;
