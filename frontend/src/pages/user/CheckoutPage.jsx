import { useDispatch, useSelector } from "react-redux";
import { MdCurrencyRupee, MdVerifiedUser, MdLocationOn, MdDateRange, MdOutlineFileUpload, MdOutlineDocumentScanner } from "react-icons/md";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FaIndianRupeeSign, FaGasPump } from "react-icons/fa6";
import { TbManualGearbox } from "react-icons/tb";

import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { setPageLoading } from "../../redux/user/userSlice";
import { setisPaymentDone } from "../../redux/user/LatestBookingsSlice";
import { toast, Toaster } from "sonner";
import { motion } from "framer-motion";

export async function sendBookingDetailsEmail(toEmail, bookingDetails, dispatch) {
  try {
    const sendEamil = await fetch("/api/user/sendBookingDetailsEamil", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ toEmail, data: bookingDetails }),
    });
    const response = await sendEamil.json();

    if (!response.ok) {
      dispatch(setisPaymentDone(false));
      console.log("something went wrong while sending email");
      return;
    }

    return "good";
  } catch (error) {
    console.log(error);
  }
}

const schema = z.object({
  email: z
    .string()
    .min(1, { message: "Email required" })
    .refine((value) => /\S+@\S+\.\S+/.test(value), {
      message: "Invalid email address",
    }),
  phoneNumber: z.string().min(8, { message: "Phone number required" }),
  adress: z.string().min(4, { message: "Address required" }),
});

const CheckoutPage = () => {
  const {
    handleSubmit,
    formState: { errors },
    register,
    watch,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      coupon: "",
    },
  });
  const navigate = useNavigate();

  const {
    pickup_district,
    pickup_location,
    dropoff_location,
    pickupDate,
    dropoffDate,
  } = useSelector((state) => state.bookingDataSlice);

  const { data, paymentDone } = useSelector((state) => state.latestBookingsSlice);
  const currentUser = useSelector((state) => state.user.currentUser);
  const singleVehicleDetail = useSelector((state) => state.userListVehicles.singleVehicleDetail);
  const { isPageLoading } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const { email, phoneNumber, adress } = currentUser;
  const { price } = singleVehicleDetail;

  const vehicle_id = singleVehicleDetail._id;

  const initialStart = pickupDate?.humanReadable
    ? new Date(pickupDate?.humanReadable)
    : new Date();
  const initialEnd = dropoffDate?.humanReadable
    ? new Date(dropoffDate?.humanReadable)
    : new Date(new Date().setDate(new Date().getDate() + 1));

  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(initialEnd);
  const [bookedDates, setBookedDates] = useState([]);

  useEffect(() => {
    if (vehicle_id) {
      const fetchBookedDates = async () => {
        try {
          const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
          const res = await fetch(`${BASE_URL}/api/cars/${vehicle_id}/reservations`);
          if (res.ok) {
            const data = await res.json();
            const booked = [];
            data.data.forEach(reservation => {
              const start = new Date(reservation.dateDebut);
              const end = new Date(reservation.dateFin);
              
              let currentDate = new Date(start);
              while (currentDate <= end) {
                booked.push(new Date(currentDate));
                currentDate.setDate(currentDate.getDate() + 1);
              }
            });
            setBookedDates(booked);
          }
        } catch (error) {
          console.log("Error fetching booked dates", error);
        }
      };
      fetchBookedDates();
    }
  }, [vehicle_id]);

  const calculateDays = (s, e) => {
    if (s && e) {
      const diffTime = Math.abs(e - s);
      const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24));
      return diffDays === 0 ? 1 : diffDays;
    }
    return 1;
  };

  const [rentDays, setRentDays] = useState(calculateDays(initialStart, initialEnd));

  useEffect(() => {
    setRentDays(calculateDays(startDate, endDate));
  }, [startDate, endDate]);

  const [wrongCoupon, setWrongCoupon] = useState(false);
  const [discount, setDiscount] = useState(0);

  const couponValue = watch("coupon");
  
  const [nationality, setNationality] = useState("Moroccan");
  const [idDocumentFront, setIdDocumentFront] = useState(null);
  const [idDocumentBack, setIdDocumentBack] = useState(null);
  const [driverLicense, setDriverLicense] = useState(null);

  const handleCoupon = () => {
    setWrongCoupon(false);
    if (couponValue === "WELCOME50") {
      setDiscount(50);
      toast.success("Coupon applied successfully!");
    } else {
      setDiscount(0);
      setWrongCoupon(true);
      toast.error("Invalid coupon code");
    }
  };

  let totalPrice = (price * rentDays) + 50 - discount;

  const handlePlaceOrder = async (formData) => {
    try {
      if (!idDocumentFront || !idDocumentBack || !driverLicense) {
        toast.error("Please upload all required documents");
        return;
      }

      dispatch(setPageLoading(true));
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
      const token = localStorage.getItem('accessToken');
      
      const backendData = {
        voitureId: vehicle_id,
        dateDebut: startDate.toISOString().split('T')[0] + "T10:00:00",
        dateFin: endDate.toISOString().split('T')[0] + "T10:00:00",
        ville: dropoff_location || pickup_district || formData.adress || "N/A",
        totalPrice: totalPrice || 0,
        orderStatus: "PENDING",
        email: formData.email || currentUser.email,
        phone: formData.phoneNumber || currentUser.phone || "0000000000",
        fullname: currentUser.fullname || currentUser.username || "Customer"
      };

      const res = await fetch(`${BASE_URL}/api/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(backendData)
      });

      if (!res.ok) {
        toast.error("Failed to book car. It might be unavailable.");
        dispatch(setPageLoading(false));
        return;
      }

      const responseData = await res.json();
      const reservationId = responseData.data?.id || responseData.data?._id;

      if (idDocumentFront && reservationId) {
        const formDataFront = new FormData();
        formDataFront.append("document", idDocumentFront);
        formDataFront.append("documentType", nationality === "Moroccan" ? "CIN_FRONT" : "PASSPORT_FRONT");
        formDataFront.append("reservationId", reservationId);
        await fetch(`${BASE_URL}/api/upload/documents`, { method: "POST", headers: { "Authorization": `Bearer ${token}` }, body: formDataFront });
      }

      if (idDocumentBack && reservationId) {
        const formDataBack = new FormData();
        formDataBack.append("document", idDocumentBack);
        formDataBack.append("documentType", nationality === "Moroccan" ? "CIN_BACK" : "PASSPORT_BACK");
        formDataBack.append("reservationId", reservationId);
        await fetch(`${BASE_URL}/api/upload/documents`, { method: "POST", headers: { "Authorization": `Bearer ${token}` }, body: formDataBack });
      }

      if (driverLicense && reservationId) {
        const formDataLicense = new FormData();
        formDataLicense.append("document", driverLicense);
        formDataLicense.append("documentType", "DRIVERS_LICENSE");
        formDataLicense.append("reservationId", reservationId);
        await fetch(`${BASE_URL}/api/upload/documents`, { method: "POST", headers: { "Authorization": `Bearer ${token}` }, body: formDataLicense });
      }

      toast.success("Reservation successful! Pending approval.");
      navigate("/");

    } catch (error) {
      console.log(error);
      toast.error("An error occurred during checkout");
    } finally {
      dispatch(setPageLoading(false));
    }
  };

  useEffect(() => {
    if (paymentDone && data) {
      const sendEmail = async () => {
        await sendBookingDetailsEmail(email, data, dispatch);
        dispatch(setisPaymentDone(false));
      };
      sendEmail();
    }
  }, [paymentDone, data, email, dispatch]);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-800">
      <Toaster position="top-center" richColors />
      <style>{`
        .react-datepicker__day--disabled, 
        .react-datepicker__day--excluded {
          background-color: #f1f5f9 !important;
          color: #94a3b8 !important;
          text-decoration: line-through;
          cursor: not-allowed !important;
          opacity: 0.7;
        }
        .react-datepicker-wrapper { width: 100%; }
        .react-datepicker-popper { z-index: 50 !important; }
      `}</style>

      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Complete Your Booking</h1>
          <p className="text-slate-500 mt-2 text-lg">Just a few more details to secure your ride.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN - Order Summary */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-5 flex flex-col gap-6"
          >
            {/* Vehicle Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-4 z-10">
                <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Selected</span>
              </div>
              <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-100 mb-6 flex items-center justify-center relative">
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  src={singleVehicleDetail.image[0]}
                  alt={singleVehicleDetail.model}
                />
              </div>
              
              <h2 className="text-2xl font-bold text-slate-900 capitalize mb-1">{singleVehicleDetail.model}</h2>
              <p className="text-slate-500 text-sm mb-4">Registration: {singleVehicleDetail.registeration_number}</p>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-sm text-slate-700">
                  <FaGasPump className="text-blue-500" /> <span className="capitalize">{singleVehicleDetail.fuel_type}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-sm text-slate-700">
                  <TbManualGearbox className="text-blue-500" /> <span className="capitalize">{singleVehicleDetail.transmition}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-sm text-slate-700">
                  <span className="font-semibold">{singleVehicleDetail.base_package}</span>
                </div>
              </div>

              <div className="flex items-end justify-between border-t border-slate-100 pt-4">
                <div className="text-sm text-slate-500">Rate per day</div>
                <div className="text-2xl font-bold text-slate-900 flex items-center">
                  <FaIndianRupeeSign className="text-lg mr-1"/> {singleVehicleDetail.price}
                </div>
              </div>
            </div>

            {/* Itinerary Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <MdDateRange className="text-blue-600 text-xl" /> Trip Itinerary
              </h3>
              
              <div className="relative pl-6 border-l-2 border-slate-100 space-y-6">
                <div className="relative">
                  <div className="absolute -left-[31px] bg-white p-1 rounded-full border-2 border-blue-500">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Pick-up</h4>
                  <div className="flex items-start gap-2 mb-3 text-slate-800">
                    <MdLocationOn className="text-slate-400 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">{pickup_district || "District Not Selected"}</p>
                      <p className="text-sm text-slate-500">{pickup_location || "Location Not Selected"}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 relative z-20">
                    <ReactDatePicker
                      selected={startDate}
                      onChange={(date) => {
                        setStartDate(date);
                        if (endDate && date > endDate) setEndDate(date);
                      }}
                      selectsStart
                      startDate={startDate}
                      endDate={endDate}
                      minDate={new Date(new Date().setHours(0, 0, 0, 0))}
                      excludeDates={bookedDates}
                      className="w-full bg-transparent outline-none text-slate-900 font-medium cursor-pointer"
                      dateFormat="EEEE, MMM d, yyyy"
                    />
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute -left-[31px] bg-white p-1 rounded-full border-2 border-slate-300">
                    <div className="w-2 h-2 bg-slate-300 rounded-full"></div>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Drop-off</h4>
                  <div className="flex items-start gap-2 mb-3 text-slate-800">
                    <MdLocationOn className="text-slate-400 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">{pickup_district || "District Not Selected"}</p>
                      <p className="text-sm text-slate-500">{dropoff_location || "Location Not Selected"}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 relative z-10">
                    <ReactDatePicker
                      selected={endDate}
                      onChange={(date) => setEndDate(date)}
                      selectsEnd
                      startDate={startDate}
                      endDate={endDate}
                      minDate={startDate || new Date(new Date().setHours(0, 0, 0, 0))}
                      excludeDates={bookedDates}
                      className="w-full bg-transparent outline-none text-slate-900 font-medium cursor-pointer"
                      dateFormat="EEEE, MMM d, yyyy"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-2xl p-4 flex gap-3 text-green-800 text-sm border border-green-100 items-start">
               <MdVerifiedUser className="text-2xl text-green-600 flex-shrink-0 mt-0.5" />
               <div>
                  <p className="font-semibold">Fully Insured & Protected</p>
                  <p className="text-green-700/80 mt-1">Down time Charges: as per policy. Policy excess charges waiver for denting and painting included.</p>
               </div>
            </div>
            
          </motion.div>

          {/* RIGHT COLUMN - Payment & Details */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-7"
          >
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/40 border border-slate-100">
              <form onSubmit={handleSubmit(handlePlaceOrder)} className="space-y-8">
                
                {/* Personal Info */}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Personal Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <TextField
                        id="email"
                        label="Email Address"
                        variant="outlined"
                        fullWidth
                        defaultValue={email || ""}
                        {...register("email")}
                        error={!!errors.email}
                        helperText={errors.email?.message}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <TextField
                        id="phoneNumber"
                        label="Phone Number"
                        type="tel"
                        variant="outlined"
                        fullWidth
                        defaultValue={phoneNumber || ""}
                        {...register("phoneNumber")}
                        error={!!errors.phoneNumber}
                        helperText={errors.phoneNumber?.message}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <TextField
                        id="adress"
                        label="Residential Address"
                        multiline
                        rows={2}
                        fullWidth
                        defaultValue={adress || ""}
                        {...register("adress")}
                        error={!!errors.adress}
                        helperText={errors.adress?.message}
                      />
                    </div>
                  </div>
                </div>

                {/* Document Uploads */}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2 flex items-center justify-between">
                    <span>Identity Documents</span>
                    <span className="text-xs font-normal bg-red-100 text-red-600 px-2 py-1 rounded-md">Required</span>
                  </h3>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Nationality</label>
                    <select 
                      value={nationality} 
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full p-3.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    >
                      <option value="Moroccan">Moroccan Citizen</option>
                      <option value="Other">Foreign National</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                      <span className="block text-sm font-medium text-slate-700 mb-1">
                        {nationality === "Moroccan" ? "CIN Front" : "Passport Front"}
                      </span>
                      <label className="relative block w-full border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 p-4 text-center hover:bg-slate-100 hover:border-blue-400 transition-colors cursor-pointer group">
                        <input 
                          type="file" accept="image/*,.pdf" 
                          onChange={(e) => setIdDocumentFront(e.target.files[0])}
                          className="hidden"
                        />
                        <MdOutlineFileUpload className="mx-auto text-2xl text-slate-400 group-hover:text-blue-500 transition-colors mb-1" />
                        <span className="text-xs text-slate-600 font-medium truncate block px-2">
                          {idDocumentFront ? idDocumentFront.name : "Upload File"}
                        </span>
                      </label>
                    </div>
                    
                    <div className="relative">
                      <span className="block text-sm font-medium text-slate-700 mb-1">
                        {nationality === "Moroccan" ? "CIN Back" : "Passport Back"}
                      </span>
                      <label className="relative block w-full border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 p-4 text-center hover:bg-slate-100 hover:border-blue-400 transition-colors cursor-pointer group">
                        <input 
                          type="file" accept="image/*,.pdf" 
                          onChange={(e) => setIdDocumentBack(e.target.files[0])}
                          className="hidden"
                        />
                        <MdOutlineFileUpload className="mx-auto text-2xl text-slate-400 group-hover:text-blue-500 transition-colors mb-1" />
                        <span className="text-xs text-slate-600 font-medium truncate block px-2">
                          {idDocumentBack ? idDocumentBack.name : "Upload File"}
                        </span>
                      </label>
                    </div>

                    <div className="sm:col-span-2 relative mt-2">
                      <span className="block text-sm font-medium text-slate-700 mb-1">Driver's License</span>
                      <label className="relative block w-full border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 p-6 text-center hover:bg-slate-100 hover:border-blue-400 transition-colors cursor-pointer group flex flex-col items-center justify-center">
                        <input 
                          type="file" accept="image/*,.pdf" 
                          onChange={(e) => setDriverLicense(e.target.files[0])}
                          className="hidden"
                        />
                        <div className="bg-white p-3 rounded-full shadow-sm mb-2 text-blue-500 group-hover:scale-110 transition-transform">
                          <MdOutlineDocumentScanner className="text-2xl" />
                        </div>
                        <span className="text-sm text-slate-700 font-semibold truncate max-w-[200px]">
                          {driverLicense ? driverLicense.name : "Click to upload license"}
                        </span>
                        {!driverLicense && <span className="text-xs text-slate-500 mt-1">JPEG, PNG, or PDF (Max 5MB)</span>}
                      </label>
                    </div>
                  </div>
                </div>

                {/* Promo Code */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex gap-4 items-end">
                  <div className="flex-1">
                    <TextField
                      id="coupon"
                      label="Promo Code"
                      variant="standard"
                      fullWidth
                      value={couponValue}
                      {...register("coupon")}
                      placeholder="e.g. WELCOME50"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCoupon}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-sm"
                  >
                    Apply
                  </button>
                </div>

                {/* Price Breakdown */}
                <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>
                  
                  <h3 className="text-lg font-bold text-white/90 mb-6 relative z-10 border-b border-white/10 pb-4">Payment Summary</h3>
                  
                  <div className="space-y-4 text-sm relative z-10 font-medium">
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Rental Rate ({price} × {rentDays} days)</span>
                      <span>₹{price * rentDays}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Service Fee & Shipping</span>
                      <span>₹50.00</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between items-center text-green-400 font-semibold bg-green-400/10 p-2 rounded-lg -mx-2 px-2">
                        <span>Discount Applied (Promo Code)</span>
                        <span>-₹{discount}.00</span>
                      </div>
                    )}
                    
                    <div className="h-px bg-white/20 w-full my-4"></div>
                    
                    <div className="flex justify-between items-end">
                      <span className="text-base text-slate-200">Total Amount</span>
                      <div className="text-4xl font-black text-white flex items-center">
                        <span className="text-2xl mr-1 font-medium text-slate-300">₹</span>{totalPrice}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isPageLoading}
                    className="mt-8 w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-500/30 active:scale-[0.98] relative z-10 group"
                  >
                    {isPageLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Processing...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        Confirm Reservation
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                      </span>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
