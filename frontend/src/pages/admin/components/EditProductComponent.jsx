import Button from "@mui/material/Button";
import { MenuItem } from "@mui/material";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { Controller, useForm } from "react-hook-form";
import { IoMdClose } from "react-icons/io";

import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useDispatch, useSelector } from "react-redux";
import { setEditData } from "../../../redux/adminSlices/actions";
import { useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { setadminEditVehicleSuccess } from "../../../redux/adminSlices/adminDashboardSlice/StatusSlice";
import { useEffect } from "react";

export default function EditProductComponent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();


  const { userAllVehicles } = useSelector((state) => state.userListVehicles);
  const { modelData, companyData, locationData, districtData } = useSelector(
    (state) => state.modelDataSlice
  );

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const vehicle_id = queryParams.get("vehicle_id");

  let updateingItem = "";
  userAllVehicles.forEach((cur) => {
    if (String(cur._id) === String(vehicle_id)) {
      updateingItem = cur;
    }
  });

  const { register, handleSubmit, control, reset } = useForm({
    defaultValues: {
      name: updateingItem?.model || "",
      company: updateingItem?.company || "",
      registeration_number: updateingItem?.registeration_number || "",
      price: updateingItem?.price || "",
      Seats: updateingItem?.seats || "",
      transmitionType: updateingItem?.transmition || "",
      fuelType: updateingItem?.fuel_type || "petrol",
      description: updateingItem?.car_description || "",
      airbag: updateingItem?.airbag || false,
      bluetooth: updateingItem?.bluetooth || false,
      climatisation: updateingItem?.climatisation || false,
    }
  });

  useEffect(() => {
    if (updateingItem) {
      reset({
        name: updateingItem.model || "",
        company: updateingItem.company || "",
        registeration_number: updateingItem.registeration_number || "",
        price: updateingItem.price || "",
        Seats: updateingItem.seats || "",
        transmitionType: updateingItem.transmition || "",
        fuelType: updateingItem.fuel_type || "petrol",
        description: updateingItem.car_description || "",
        airbag: updateingItem.airbag || false,
        bluetooth: updateingItem.bluetooth || false,
        climatisation: updateingItem.climatisation || false,
      });
    }
  }, [updateingItem, reset]);

  const insuranceDefaultDate = updateingItem.insurance_end
    ? dayjs(new Date(updateingItem.insurance_end))
    : null;
  const registerationDefaultDate = updateingItem.registeration_end
    ? dayjs(new Date(updateingItem.registeration_end))
    : null;
  const pollutionDefaultDate = updateingItem.pollution_end
    ? dayjs(new Date(updateingItem.pollution_end))
    : null;

  const onEditSubmit = async (editData) => {
    let tostID;
    try {
      if (editData && vehicle_id) {
        tostID = toast.loading("saving...", { position: "bottom-center" });
        const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
        const token = localStorage.getItem('accessToken');

        const payload = {
          nom: editData.name || "Default Name",
          brand: editData.company || "Unknown",
          matricule: editData.registeration_number || "TMP" + Date.now(),
          capacite: parseInt(editData.Seats) || 4,
          prixActuel: parseFloat(editData.price) || 100.0,
          gearbox: editData.transmitionType || "manual",
          fuelType: editData.fuelType || "petrol",
          airbag: editData.airbag === true,
          bluetooth: editData.bluetooth === true,
          climatisation: editData.climatisation === true,
          disponible: true,
          description: editData.description || ""
        };

        const res = await fetch(`${BASE_URL}/api/admin/cars/${vehicle_id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          let errMsg = "error updating car details";
          try {
            const errorData = await res.json();
            if (errorData.errors && errorData.errors.length > 0) {
              errMsg = errorData.errors[0];
            }
          } catch (e) {
            console.error(e);
          }
          toast.error(errMsg);
          toast.dismiss(tostID);
          return;
        }

        if ((editData.image && editData.image.length > 0)
          || (editData.inside_image && editData.inside_image.length > 0)
          || (editData.insurance_image && editData.insurance_image.length > 0)
          || (editData.rc_book_image && editData.rc_book_image.length > 0)) {
          
          const imgFormData = new FormData();
          imgFormData.append("carId", vehicle_id);
          if (editData.image && editData.image.length > 0)
            imgFormData.append("image", editData.image[0]);
          if (editData.inside_image && editData.inside_image.length > 0)
            imgFormData.append("inside_image", editData.inside_image[0]);
          if (editData.insurance_image && editData.insurance_image.length > 0)
            imgFormData.append("insurance_image", editData.insurance_image[0]);
          if (editData.rc_book_image && editData.rc_book_image.length > 0)
            imgFormData.append("rc_book_image", editData.rc_book_image[0]);

          const imgRes = await fetch(`${BASE_URL}/api/admin/cars/upload-image`, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${token}`
            },
            body: imgFormData
          });

          if (!imgRes.ok) {
            toast.error("Images failed to upload, but car details were saved");
          }
        }

        toast.success("Car updated successfully!");
        toast.dismiss(tostID);
        dispatch(setadminEditVehicleSuccess(true));
        dispatch(setEditData(null));
      }
      reset();
    } catch (error) {
      console.log(error);
      toast.dismiss(tostID);
    }
    navigate("/adminDashboard/allProduct");
  };

  const handleClose = () => {
    navigate("/adminDashboard/allProduct");
    dispatch(setEditData(null));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative flex flex-col my-auto mt-20 mb-10">
        
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-5 border-b border-gray-100 bg-white/90 backdrop-blur-md rounded-t-2xl">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Edit Vehicle Details</h2>
            <p className="text-sm text-gray-500 mt-1">Update the properties of the selected vehicle.</p>
          </div>
          <button 
            onClick={handleClose} 
            className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <IoMdClose size={28} />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit(onEditSubmit)} className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <TextField
              fullWidth
              required
              id="registeration_number"
              label="Registration Number"
              variant="outlined"
              {...register("registeration_number")}
              defaultValue={updateingItem?.registeration_number || ""}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
            />

            <TextField
              fullWidth
              required
              id="company"
              label="Brand (Clavie)"
              {...register("company")}
              defaultValue={updateingItem?.company || ""}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
            />

            <TextField
              fullWidth
              required
              id="name"
              label="Car Name / Model"
              {...register("name")}
              defaultValue={updateingItem?.name || ""}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
            />

            <TextField
              fullWidth
              id="price"
              type="number"
              label="Price per Day"
              {...register("price")}
              defaultValue={updateingItem?.price || ""}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
            />

            <Controller
              control={control}
              name="Seats"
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
                <input type="checkbox" defaultChecked={updateingItem?.airbag} {...register("airbag")} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300" />
                <span className="text-gray-700 font-medium">Airbag</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked={updateingItem?.bluetooth} {...register("bluetooth")} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300" />
                <span className="text-gray-700 font-medium">Bluetooth</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked={updateingItem?.climatisation} {...register("climatisation")} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300" />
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
                defaultValue={updateingItem?.car_description || ""}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "0.75rem" } }}
              />
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-blue-600">📸</span> Vehicle Documents & Media
            </h3>
            <p className="text-xs text-gray-500 mb-4">Leave inputs empty if you do not want to replace the existing images.</p>
            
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
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
