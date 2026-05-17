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
  const { register, handleSubmit, control , reset } = useForm({
    defaultValues: {
      name: "",
      company: "",
      registeration_number: "",
      price: "",
      Seats: "4",
      transmitionType: "manual",
      fuelType: "petrol",
      description: "",
      airbag: false,
      bluetooth: false,
      climatisation: false,
    }
  });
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
        fuelType: addData.fuelType || "petrol", airbag: addData.airbag === true, bluetooth: addData.bluetooth === true, climatisation: addData.climatisation === true,
        disponible: true,
        description: addData.description || ""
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
        let errMsg = "error adding car details";
        try {
          const errorData = await res.json();
          if (errorData.errors && errorData.errors.length > 0) {
            errMsg = errorData.errors[0];
          }
        } catch (e) {
          console.error("Failed to parse error response", e);
        }
        toast.error(errMsg);
        toast.dismiss(tostID);
        dispatch(setLoading(false));
        return;
      }

      const resData = await res.json();
      
      // 2. Upload Image if present
      if ((addData.image && addData.image.length > 0)
        || (addData.inside_image && addData.inside_image.length > 0)
        || (addData.insurance_image && addData.insurance_image.length > 0)
        || (addData.rc_book_image && addData.rc_book_image.length > 0)) {
        const carId = resData.data.id;
        const imgFormData = new FormData();
        imgFormData.append("carId", carId);
        if (addData.image && addData.image.length > 0)
          imgFormData.append("image", addData.image[0]);
        if (addData.inside_image && addData.inside_image.length > 0)
          imgFormData.append("inside_image", addData.inside_image[0]);
        if (addData.insurance_image && addData.insurance_image.length > 0)
          imgFormData.append("insurance_image", addData.insurance_image[0]);
        if (addData.rc_book_image && addData.rc_book_image.length > 0)
          imgFormData.append("rc_book_image", addData.rc_book_image[0]);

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
      {loading ? <Toaster /> : null}
      {isAddVehicleClicked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative flex flex-col my-auto mt-20 mb-10">
            
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-5 border-b border-gray-100 bg-white/90 backdrop-blur-md rounded-t-2xl">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Add New Vehicle</h2>
                <p className="text-sm text-gray-500 mt-1">Fill in the details to add a new car to the fleet.</p>
              </div>
              <button 
                onClick={handleClose} 
                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
              >
                <IoMdClose size={28} />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <TextField
                  fullWidth
                  required
                  id="registeration_number"
                  label="Registration Number"
                  variant="outlined"
                  {...register("registeration_number")}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                />

                <TextField
                  fullWidth
                  required
                  id="company"
                  label="Brand (Clavie)"
                  {...register("company")}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                />

                <TextField
                  fullWidth
                  required
                  id="name"
                  label="Car Name / Model"
                  {...register("name")}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                />

                <TextField
                  fullWidth
                  id="price"
                  type="number"
                  label="Price per Day"
                  {...register("price")}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                />

                <Controller
                  control={control}
                  name="Seats"
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      required
                      select
                      label="Seats"
                      error={Boolean(field.value === "")}
                      sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                    >
                      <MenuItem value={"2"}>2</MenuItem>
                      <MenuItem value={"5"}>5</MenuItem>
                      <MenuItem value={"7"}>7</MenuItem>
                      <MenuItem value={"8"}>8</MenuItem>
                    </TextField>
                  )}
                />

                <Controller
                  control={control}
                  name="transmitionType"
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      required
                      select
                      label="Gearbox"
                      error={Boolean(field.value === "")}
                      sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                    >
                      <MenuItem value={"automatic"}>Automatic</MenuItem>
                      <MenuItem value={"manual"}>Manual</MenuItem>
                    </TextField>
                  )}
                />

                <Controller
                  control={control}
                  name="fuelType"
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      required
                      select
                      label="Fuel Type"
                      error={Boolean(field.value === "")}
                      sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                    >
                      <MenuItem value={"petrol"}>Petrol</MenuItem>
                      <MenuItem value={"diesel"}>Diesel</MenuItem>
                      <MenuItem value={"electric"}>Electric</MenuItem>
                      <MenuItem value={"hybrid"}>Hybrid</MenuItem>
                    </TextField>
                  )}
                />
                
                <div className="md:col-span-2 flex gap-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register("airbag")} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300" />
                    <span className="text-gray-700 font-medium">Airbag</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register("bluetooth")} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300" />
                    <span className="text-gray-700 font-medium">Bluetooth</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register("climatisation")} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300" />
                    <span className="text-gray-700 font-medium">Climatisation (A/C)</span>
                  </label>
                </div>
                
                <div className="md:col-span-2">
                  <TextField
                    fullWidth
                    id="description"
                    label="Description"
                    multiline
                    rows={4}
                    {...register("description")}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
                  />
                </div>
              </div>

              {/* Image Upload Section */}
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-blue-600">📸</span> Vehicle Documents & Media
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Ext Image */}
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 transition-colors">
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="image">
                      Exterior Car Image
                    </label>
                    <input className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" id="image" type="file" {...register("image")} />
                  </div>

                  {/* Int Image */}
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 transition-colors">
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="inside_image">
                      Interior Car Image
                    </label>
                    <input className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" id="inside_image" type="file" {...register("inside_image")} />
                  </div>

                  {/* Insurance Image */}
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 transition-colors">
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="insurance_image">
                      Insurance Document Image
                    </label>
                    <input className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" id="insurance_image" type="file" {...register("insurance_image")} />
                  </div>

                  {/* RC Book Image */}
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 transition-colors">
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="rc_book_image">
                      RC Book Image
                    </label>
                    <input className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" id="rc_book_image" type="file" {...register("rc_book_image")} />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-4 border-t border-gray-100 pt-6">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all focus:ring-2 focus:ring-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl shadow-md hover:bg-blue-700 hover:shadow-lg transition-all focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center gap-2"
                >
                  <span>Create Vehicle</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default AddProductModal;
