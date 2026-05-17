import { GrSecure } from "react-icons/gr";
import { useDispatch, useSelector } from "react-redux";

import { FaStar } from "react-icons/fa";
import { CiCalendarDate } from "react-icons/ci";
import { GiGearStickPattern } from "react-icons/gi";
import { FaCarSide } from "react-icons/fa";
import { MdAirlineSeatReclineExtra } from "react-icons/md";
import { BsFillFuelPumpFill } from "react-icons/bs";

import { FaCarAlt } from "react-icons/fa";
import { FaBuilding } from "react-icons/fa";
import styles from "../..";
import { IoArrowBackCircleSharp } from "react-icons/io5";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";

import { Link, useNavigate } from "react-router-dom";
import { FaIndianRupeeSign } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { showVehicles } from "../../redux/user/listAllVehicleSlice";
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
  let refreshToken = localStorage.getItem("refreshToken");
  let accessToken = localStorage.getItem('accessToken');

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
    const fetchData = async () => {
      try {
        const res = await fetch("/api/user/listAllVehicles", {
          headers: { "Authorization": `Bearer ${refreshToken},${accessToken}` },
        });
        if (!res.ok) {
          console.log("not success");
          return;
        }
        const data = await res.json();
        dispatch(showVehicles(data));
      } catch (error) {
        console.log(error);
      }
    };
    fetchData();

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
      `}</style>
      <section className="py-12 sm:py-8 lg:py-0 bg-white">
        <div className="container mx-auto px-4">
          <div className="lg:col-gap-12 xl:col-gap-16  grid grid-cols-1 gap-12  lg:grid-cols-5 lg:gap-16">
            <div className="lg:col-span-3 lg:row-end-1">
              <div className="lg:flex lg:items-start mt-[100px]">
                <div className="lg:order-2 lg:ml-5">
                  <div className="max-w-xl overflow-hidden rounded-lg relative">
                    <img
                      className="h-full w-full max-w-full object-cover"
                      src={singleVehicleDetail && singleVehicleDetail.image[0]}
                      alt={singleVehicleDetail.model}
                    />
                  </div>
                </div>
                <div className="absolute top-2 left-5 md:left-10">
                  <TooltipComponent content={"back"} position="BottomCenter">
                    <Link to={"/vehicles"}>
                      <IoArrowBackCircleSharp
                        style={{ fontSize: "40", hover: "fill-red-700" }}
                        className="hover:fill-slate-500"
                      />
                    </Link>
                  </TooltipComponent>
                </div>
                <div className="mt-2 w-full lg:order-1 lg:w-32 lg:flex-shrink-0">
                  <div className="flex flex-row items-start lg:flex-col">
                    {singleVehicleDetail &&
                      singleVehicleDetail.succes != false &&
                      singleVehicleDetail.image.map((cur, idx) => (
                        <button
                          type="button"
                          className="flex-0 aspect-square mb-3 h-20 overflow-hidden rounded-lg border-2 border-gray-900 text-center"
                          key={idx}
                        >
                          <img
                            className="h-full w-full object-cover"
                            src={cur}
                            alt=""
                          />
                        </button>
                      ))}
                  </div>
                </div>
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
                    <CiCalendarDate />
                  </span>
                  Year model : {singleVehicleDetail.year_made}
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
                    <FaCarSide />
                  </span>
                  Car Type : {singleVehicleDetail.car_type}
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
                <div
                  className={`${styles.iconFlex} capitalize border border-slate-200 p-2 rounded-md`}
                >
                  Rating: {singleVehicleDetail.ratting}5{" "}
                  <span style={{ color: "gold" }}>
                    <FaStar />
                  </span>
                </div>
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
                    <span className="font-semibold text-gray-900 flex items-center"><FaIndianRupeeSign className="text-sm"/> {singleVehicleDetail.price}</span>
                  </div>
                  <div className="h-px bg-gray-200 my-1"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total Price:</span>
                    <span className="text-2xl font-bold text-blue-600 flex items-center">
                      <FaIndianRupeeSign className="text-xl"/> {calculateDays() * singleVehicleDetail.price}
                    </span>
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
                <p className="mt-4 text-justify">
                  {singleVehicleDetail.car_description}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VehicleDetails;
