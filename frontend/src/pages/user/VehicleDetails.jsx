import { GrSecure } from "react-icons/gr";
import { useDispatch, useSelector } from "react-redux";

import { FaStar } from "react-icons/fa";
import { CiCalendarDate } from "react-icons/ci";
import { GiGearStickPattern } from "react-icons/gi";
import { FaCarSide } from "react-icons/fa";
import { MdAirlineSeatReclineExtra } from "react-icons/md";
import { BsFillFuelPumpFill } from "react-icons/bs";

import { FaCarAlt, FaBuilding, FaBluetoothB, FaSnowflake, FaShieldAlt } from "react-icons/fa";
import styles from "../..";
import { IoArrowBackCircleSharp } from "react-icons/io5";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";

import { Link, useNavigate, useParams } from "react-router-dom";

import { useEffect, useState } from "react";
import { showVehicles, setVehicleDetail } from "../../redux/user/listAllVehicleSlice";
import { setSelectedData } from "../../redux/user/BookingDataSlice";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
// import { signOut } from "../../redux/user/userSlice";

const VehicleDetails = () => {
  const { singleVehicleDetail } = useSelector(
    (state) => state.userListVehicles
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  let refreshToken = localStorage.getItem("refreshToken");
  let accessToken = localStorage.getItem('accessToken');

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(new Date().setDate(new Date().getDate() + 1)));
  const [bookedDates, setBookedDates] = useState([]);

  // Calculate total days
  const calculateDays = () => {
    if (startDate && endDate) {
      const diffTime = Math.abs(endDate - startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays === 0 ? 1 : diffDays;
    }
    return 1;
  };
  
  useEffect(() => {
    const fetchVehicleDetails = async () => {
      if (!id) return;
      try {
        const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
        const res = await fetch(`${BASE_URL}/api/cars/${id}`);
        if (!res.ok) {
          navigate("/vehicles");
          return;
        }
        const data = await res.json();
        const v = data.data;
        const imageArray = v.imagePath ? [`${BASE_URL}/api/uploads/${v.imagePath}`] : ["https://via.placeholder.com/400x300?text=No+Image"];
        if (v.insideImagePath) imageArray.push(`${BASE_URL}/api/uploads/${v.insideImagePath}`);
        const mappedDetail = {
          _id: v.id,
          id: v.id,
          image: imageArray,
          name: v.nom,
          model: v.nom,
          company: v.brand,
          transmition: v.gearbox || "Manual",
          seats: v.capacite || 4,
          fuel_type: v.fuelType || "Petrol",
          registeration_number: v.matricule,
          price: v.prixActuel || 0,
          car_title: `${v.brand} ${v.nom}`,
          car_description: v.description || "",
          disponible: v.disponible,
          airbag: v.airbag,
          bluetooth: v.bluetooth,
          climatisation: v.climatisation,
        };
        dispatch(setVehicleDetail(mappedDetail));
      } catch (error) {
        console.error("Failed to fetch vehicle", error);
      }
    };

    if (!singleVehicleDetail || String(singleVehicleDetail._id) !== String(id)) {
      fetchVehicleDetails();
    }

    // Fetch booked dates for this vehicle
    const fetchBookedDates = async () => {
      try {
        const id = window.location.pathname.split("/").pop(); // Get id from URL or we can use singleVehicleDetail._id if available, but it might be null initially.
        // Actually we don't have vehicle id here directly from params, but we can rely on singleVehicleDetail._id when it's fetched.
      } catch (error) {
        console.log("Error fetching booked dates", error);
      }
    };
    
    // Instead of doing it here, let's watch singleVehicleDetail._id in a separate useEffect
  }, []);

  useEffect(() => {
    if (singleVehicleDetail && singleVehicleDetail._id) {
      const fetchBookedDates = async () => {
        try {
          const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
          const res = await fetch(`${BASE_URL}/api/cars/${singleVehicleDetail._id}/reservations`);
          if (res.ok) {
            const data = await res.json();
            const booked = [];
            data.data.forEach(reservation => {
              const start = new Date(reservation.dateDebut);
              const end = new Date(reservation.dateFin);
              
              // Add all dates between start and end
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
  }, [singleVehicleDetail]);

  const handleBook = async (vehicleId, navigate) => {
    try {
      if (!startDate || !endDate) {
        alert("Please select both start and end dates");
        return;
      }

      // Convert to format expected by BookingDataSlice
      const pickuptime = {
        $D: startDate.getDate(),
        $M: startDate.getMonth(),
        $y: startDate.getFullYear(),
        $d: startDate.toISOString(),
        $H: 10,
        $m: 0,
        $s: 0,
      };
      
      const dropofftime = {
        $D: endDate.getDate(),
        $M: endDate.getMonth(),
        $y: endDate.getFullYear(),
        $d: endDate.toISOString(),
        $H: 10,
        $m: 0,
        $s: 0,
      };

      dispatch(
        setSelectedData({
          pickup_district: "Agency Location",
          pickup_location: "Agency Location",
          dropoff_location: "Agency Location",
          pickuptime,
          dropofftime,
        })
      );

      navigate("/checkoutPage");
    } catch (error) {
      console.log(error);
    }
  };

  if (!singleVehicleDetail) return <div className="h-screen flex justify-center items-center text-gray-500 font-semibold">Loading...</div>;

  return (
    <div>
      <style>{`
        .react-datepicker__day--disabled, 
        .react-datepicker__day--excluded {
          background-color: #f3f4f6 !important;
          color: #9ca3af !important;
          text-decoration: line-through;
          cursor: not-allowed !important;
          opacity: 0.5;
        }
        .react-datepicker__day--disabled:hover, 
        .react-datepicker__day--excluded:hover {
          background-color: #f3f4f6 !important;
          color: #9ca3af !important;
        }
        .react-datepicker-popper {
          z-index: 9999 !important;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(1.03); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
      <section className="py-12 sm:py-8 lg:py-0 bg-white">
        <div className="container mx-auto px-4">
          <div className="lg:col-gap-12 xl:col-gap-16  grid grid-cols-1 gap-12  lg:grid-cols-5 lg:gap-16">
            <div className="lg:col-span-3 lg:row-end-1">
              <div className="mt-[100px]">
                {/* Back button */}
                <div className="mb-4">
                  <TooltipComponent content={"back"} position="BottomCenter">
                    <Link to={"/vehicles"}>
                      <IoArrowBackCircleSharp
                        style={{ fontSize: "40" }}
                        className="hover:fill-slate-500"
                      />
                    </Link>
                  </TooltipComponent>
                </div>

                {/* Carousel */}
                {singleVehicleDetail && singleVehicleDetail.image && (
                  <div className="relative select-none">
                    {/* Main image */}
                    <div className="relative rounded-2xl overflow-hidden shadow-lg border border-gray-100 bg-gray-50" style={{ height: '360px' }}>
                      <img
                        key={carouselIndex}
                        className="w-full h-full object-cover transition-all duration-500"
                        src={singleVehicleDetail.image[carouselIndex]}
                        alt={carouselIndex === 0 ? 'Exterior' : 'Interior'}
                        style={{ animation: 'fadeIn .35s ease' }}
                      />
                      {/* Label badge */}
                      <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-white text-xs font-bold shadow ${
                        carouselIndex === 0 ? 'bg-gray-900/70' : 'bg-blue-600/80'
                      }`}>
                        {carouselIndex === 0 ? '🚗 Exterior' : '🪑 Interior'}
                      </div>
                      {/* Counter */}
                      <div className="absolute top-3 right-3 bg-black/50 text-white text-xs font-semibold px-2 py-1 rounded-full">
                        {carouselIndex + 1} / {singleVehicleDetail.image.length}
                      </div>
                      {/* Prev arrow */}
                      {singleVehicleDetail.image.length > 1 && (
                        <button
                          onClick={() => setCarouselIndex(i => (i - 1 + singleVehicleDetail.image.length) % singleVehicleDetail.image.length)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white shadow-md flex items-center justify-center text-gray-800 hover:text-blue-600 transition-all"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>
                      )}
                      {/* Next arrow */}
                      {singleVehicleDetail.image.length > 1 && (
                        <button
                          onClick={() => setCarouselIndex(i => (i + 1) % singleVehicleDetail.image.length)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white shadow-md flex items-center justify-center text-gray-800 hover:text-blue-600 transition-all"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      )}
                    </div>

                    {/* Dot indicators */}
                    {singleVehicleDetail.image.length > 1 && (
                      <div className="flex justify-center gap-2 mt-3">
                        {singleVehicleDetail.image.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCarouselIndex(idx)}
                            className={`rounded-full transition-all duration-300 ${
                              carouselIndex === idx
                                ? 'w-6 h-3 bg-blue-600'
                                : 'w-3 h-3 bg-gray-300 hover:bg-gray-400'
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    {/* Thumbnail strip */}
                    {singleVehicleDetail.image.length > 1 && (
                      <div className="flex gap-3 mt-3">
                        {singleVehicleDetail.image.map((src, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCarouselIndex(idx)}
                            className={`relative flex-1 h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                              carouselIndex === idx
                                ? 'border-blue-500 ring-2 ring-blue-300 shadow'
                                : 'border-gray-200 hover:border-gray-400 opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img src={src} alt={idx === 0 ? 'Exterior' : 'Interior'} className="w-full h-full object-cover" />
                            <span className={`absolute bottom-0 left-0 right-0 text-center text-white text-[10px] font-semibold py-0.5 ${
                              idx === 0 ? 'bg-gray-900/60' : 'bg-blue-700/70'
                            }`}>
                              {idx === 0 ? '🚗 Exterior' : '🪑 Interior'}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-2 lg:row-span-2 lg:row-end-2 bg-slate-50 px-10 min-h-screen  pb-5 pt-10 ">
              <h1 className="sm: text-2xl font-bold text-gray-900 sm:text-3xl capitalize">
                {singleVehicleDetail.name}
              </h1>

              <div className="mt-3 flex flex-col justify-center items-start select-none flex-wrap  gap-4 font-mono text-[14px]">
                <div
                  className={`${styles.iconFlex} capitalize border border-slate-200 p-2 rounded-md`}
                >
                  <span>
                    <FaCarAlt />{" "}
                  </span>
                  Model - {singleVehicleDetail.model}
                </div>
                <div
                  className={`${styles.iconFlex} capitalize border border-slate-200 p-2 rounded-md`}
                >
                  <span>
                    <FaBuilding />
                  </span>
                  Company - {singleVehicleDetail.company}
                </div>
                <div
                  className={`${styles.iconFlex} capitalize border border-slate-200 p-2 rounded-md`}
                >
                  <span>
                    <GiGearStickPattern />
                  </span>
                  Transmission : {singleVehicleDetail.transmition}
                </div>
                <div
                  className={`${styles.iconFlex} capitalize border border-slate-200 p-2 rounded-md`}
                >
                  <span>
                    <MdAirlineSeatReclineExtra />
                  </span>
                  Seats : {singleVehicleDetail.seats}
                </div>
                <div
                  className={`${styles.iconFlex} capitalize border border-slate-200 p-2 rounded-md`}
                >
                  <span>
                    <BsFillFuelPumpFill />
                  </span>
                  Fuel type : {singleVehicleDetail.fuel_type}
                </div>
                <div
                  className={`${styles.iconFlex} capitalize border border-slate-200 p-2 rounded-md`}
                >
                  Registeration Number :{" "}
                  {singleVehicleDetail.registeration_number}
                </div>
                {singleVehicleDetail.airbag && (
                  <div className="flex items-center gap-2 bg-slate-100 text-slate-800 px-3 py-2 rounded-lg font-semibold shadow-sm border border-slate-200 transition-all duration-300 hover:bg-white hover:-translate-y-1 hover:shadow-md cursor-default">
                    <FaShieldAlt className="text-xl text-indigo-600" />
                    <span>Airbag</span>
                  </div>
                )}
                {singleVehicleDetail.bluetooth && (
                  <div className="flex items-center gap-2 bg-slate-100 text-slate-800 px-3 py-2 rounded-lg font-semibold shadow-sm border border-slate-200 transition-all duration-300 hover:bg-white hover:-translate-y-1 hover:shadow-md cursor-default">
                    <FaBluetoothB className="text-xl text-blue-600" />
                    <span>Bluetooth</span>
                  </div>
                )}
                {singleVehicleDetail.climatisation && (
                  <div className="flex items-center gap-2 bg-slate-100 text-slate-800 px-3 py-2 rounded-lg font-semibold shadow-sm border border-slate-200 transition-all duration-300 hover:bg-white hover:-translate-y-1 hover:shadow-md cursor-default">
                    <FaSnowflake className="text-xl text-cyan-500" />
                    <span>Climatisation</span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex select-none flex-wrap items-center gap-1"></div>

              <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CiCalendarDate className="text-2xl text-blue-600" />
                  Reserve Your Dates
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 relative z-50">
                  <div className="flex flex-col">
                    <label className="text-sm font-semibold text-gray-700 mb-1">Pick-up Date</label>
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
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                      wrapperClassName="w-full"
                      placeholderText="Select start date"
                      dateFormat="MMM d, yyyy"
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-sm font-semibold text-gray-700 mb-1">Drop-off Date</label>
                    <ReactDatePicker
                      selected={endDate}
                      onChange={(date) => setEndDate(date)}
                      selectsEnd
                      startDate={startDate}
                      endDate={endDate}
                      minDate={startDate || new Date(new Date().setHours(0, 0, 0, 0))}
                      excludeDates={bookedDates}
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                      wrapperClassName="w-full"
                      placeholderText="Select end date"
                      dateFormat="MMM d, yyyy"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl mb-6 flex flex-col gap-2">
                  <div className="flex justify-between items-center text-gray-600">
                    <span>Duration:</span>
                    <span className="font-semibold text-gray-900">{calculateDays()} Days</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-600">
                    <span>Price per day:</span>
                    <span className="font-semibold text-gray-900 flex items-center"><span className="text-sm font-bold mr-1">MAD</span> {singleVehicleDetail.price}</span>
                  </div>
                  <div className="h-px bg-gray-200 my-1"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total Price:</span>
                    <div className="flex items-center gap-1 text-2xl font-bold text-black">
                      <span className="text-xl font-bold mr-1">MAD</span> 
                      {calculateDays() * singleVehicleDetail.price}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full inline-flex items-center justify-center rounded-xl bg-gray-900 px-8 py-4 text-center text-lg font-bold text-white transition-all duration-300 ease-in-out hover:bg-blue-600 hover:shadow-lg gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => handleBook(singleVehicleDetail._id, navigate)}
                  disabled={singleVehicleDetail.disponible === false}
                >
                  <GrSecure className="text-xl" />
                  {singleVehicleDetail.disponible === false ? "Currently Unavailable" : "Proceed to Checkout"}
                </button>
              </div>

              <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <li className="flex items-center text-left text-sm font-medium text-gray-600 bg-white p-3 rounded-lg shadow-sm">
                  <svg className="mr-3 block h-6 w-6 align-middle text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Fully Insured Vehicle
                </li>
                <li className="flex items-center text-left text-sm font-medium text-gray-600 bg-white p-3 rounded-lg shadow-sm">
                  <svg className="mr-3 block h-6 w-6 align-middle text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Free Cancellation (48h)
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <div className="border-b border-gray-300">
                <nav className="flex gap-4">
                  <a
                    href="#"
                    title=""
                    className="border-b-2 border-gray-900 py-4 text-sm font-medium text-gray-900 hover:border-gray-400 hover:text-gray-800"
                  >
                    {" "}
                    Description{" "}
                  </a>
                </nav>
              </div>

              <div className="mt-0 flow-root sm:mt-6">
                <h1 className=" text-3xl font-bold">
                  {singleVehicleDetail.car_title}
                </h1>
                <p className="mt-4 text-gray-600 leading-relaxed">
                  {singleVehicleDetail.car_description
                    ? singleVehicleDetail.car_description
                    : <span className="italic text-gray-400">No description available for this vehicle.</span>
                  }
                </p>

                {/* Interior image section */}
                {singleVehicleDetail.image && singleVehicleDetail.image[1] && (
                  <div className="mt-10">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-px flex-1 bg-gray-200" />
                      <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 whitespace-nowrap">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Interior View
                      </h2>
                      <div className="h-px flex-1 bg-gray-200" />
                    </div>
                    <div className="relative rounded-2xl overflow-hidden shadow-lg border border-gray-100 group">
                      <img
                        src={singleVehicleDetail.image[1]}
                        alt="Car Interior"
                        className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={e => { e.currentTarget.style.display = 'none'; }}
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                        <span className="text-white text-sm font-semibold tracking-wide">
                          🚗 Inside the {singleVehicleDetail.name}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VehicleDetails;
