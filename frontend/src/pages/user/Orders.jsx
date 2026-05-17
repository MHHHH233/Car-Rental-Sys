import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { MdCurrencyRupee } from "react-icons/md";
import { IoMdTime } from "react-icons/io";
import { CiCalendarDate } from "react-icons/ci";
import { CiLocationOn } from "react-icons/ci";
import UserOrderDetailsModal from "../../components/UserOrderDetailsModal";
import {
  setIsOrderModalOpen,
  setSingleOrderDetails,
} from "../../redux/user/userSlice";



export default function Orders() {
  const { _id } = useSelector((state) => state.user.currentUser);
  const [bookings, setBookings] = useState("");
  const dispatch = useDispatch();

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
      const res = await fetch(`${BASE_URL}/api/reservations`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (data.success && data.data) {
        // Fetch all cars to map vehicle details
        const carsRes = await fetch(`${BASE_URL}/api/cars`);
        let allCars = [];
        if (carsRes.ok) {
           const carsData = await carsRes.json();
           allCars = carsData.data || [];
        }

        const formattedBookings = data.data.map(reservation => {
           let car = allCars.find(v => (v.id || v._id) == reservation.voitureId);
           
           if (car) {
               if (car.imagePath && typeof car.imagePath === 'string') {
                   try {
                       let parsed = JSON.parse(car.imagePath);
                       car.image = parsed.map(img => img.includes('/') ? img : `/api/uploads/${img}`);
                   } catch {
                       car.image = car.imagePath.split(',').map(img => img.includes('/') ? img : `/api/uploads/${img}`);
                   }
               } else {
                   car.image = ["/default-car.jpg"];
               }
               car.registeration_number = car.matricule || "N/A";
               car.name = car.nom || "N/A";
               car.model = car.nom || "N/A";
               car.company = car.brand || "N/A";
               car.seats = car.capacite || 4;
               car.transmition = car.gearbox || "N/A";
               car.fuel_type = "N/A";
               car.car_type = "N/A";
           } else {
               car = {
                   name: "Car #" + reservation.voitureId,
                   image: ["/default-car.jpg"],
                   registeration_number: "N/A",
                   model: "N/A",
                   company: "N/A",
                   car_type: "N/A",
                   seats: 4,
                   fuel_type: "N/A",
                   transmition: "N/A",
                   year_made: "N/A"
               };
           }

           return {
               _id: reservation.id,
               bookingDetails: {
                   _id: reservation.id,
                   totalPrice: reservation.totalPrice,
                   pickUpLocation: reservation.ville,
                   dropOffLocation: reservation.ville,
                   pickupDate: reservation.dateDebut,
                   dropOffDate: reservation.dateFin,
                   orderStatus: reservation.orderStatus,
               },
               vehicleDetails: car
           };
        });
        
        setBookings(formattedBookings);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleDetailsModal = (bookingDetails, vehicleDetails) => {
    dispatch(setIsOrderModalOpen(true));
    dispatch(setSingleOrderDetails(bookingDetails, vehicleDetails));
  };

  return (
    <div className="max-w-4xl mx-auto py-20">
      <UserOrderDetailsModal />
      <h1 className="text-4xl font-semibold mb-2">Your Bookings</h1>
      <div className="text-sm text-gray-600 mb-8">
        {bookings && bookings.length > 0 ? "Check out all of your Bookings" :  <div className="font-extrabold text-black flex justify-center items-center min-h-[500px]">No Bookings Yet</div>}
      </div>
      <div className="mb-8">
        {bookings && bookings.length > 0
          && bookings.map((cur, idx) => {
              const pickupDate = new Date(cur.bookingDetails.pickupDate);
              const dropoffDate = new Date(cur.bookingDetails.dropOffDate);

              return (
                <div
                  className="box-shadow-md drop-shadow-md border border-1px rounded-lg p-4 md:px-10 md:py-5 mb-4"
                  key={idx}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-6 ">
                    <div className="mb-4">
                    <img
                      alt={cur.vehicleDetails.name}
                      className="w-full h-auto bg-gray-50 rounded-lg object-contain"
                      src={cur.vehicleDetails.image[0]?.startsWith('http') || cur.vehicleDetails.image[0]?.startsWith('data:') ? cur.vehicleDetails.image[0] : `${import.meta.env.VITE_PRODUCTION_BACKEND_URL || ""}${cur.vehicleDetails.image[0]?.startsWith('/') ? '' : '/'}${cur.vehicleDetails.image[0] || "default-car.jpg"}`}
                      style={{
                        aspectRatio: "16/9",
                      }}
                    />
                    </div>
                    
                    <div className="col-span-2">
                      <h3 className="text-lg font-semibold mb-4 flex items-center justify-between">
                        <span>Reservation #{cur._id}</span>
                        <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wide ${cur.bookingDetails.orderStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : cur.bookingDetails.orderStatus === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {cur.bookingDetails.orderStatus || "CONFIRMED"}
                        </span>
                      </h3>
                      <p className="text-lg font-semibold mb-4 flex  items-center">
                        <span>
                          <MdCurrencyRupee />
                        </span>
                        {cur.bookingDetails.totalPrice}
                      </p>
                      <div className="flex justify-between">
                        <div className="">
                          <div className="mt-2 font-medium underline underline-offset-4 mb-5">
                            Pick up
                          </div>
                          <div className="mt-2 capitalize">
                            <p className="text-black text-sm mt-2 leading-6 flex items-center gap-2">
                              <span>
                                <CiLocationOn />
                              </span>
                              {cur.bookingDetails.pickUpLocation}
                            </p>

                            <div className="text-[14px] flex flex-col justify-start items-start  pr-2 gap-2 mt-2">
                              <div className="flex justify-between gap-2 items-center">
                                <span>
                                  <CiCalendarDate style={{ fontSize: 15 }} />
                                </span>
                                {
                                  <>
                                    <span> {pickupDate.getDate()}: </span>
                                    <span>{pickupDate.getMonth()} : </span>
                                    <span>{pickupDate.getFullYear()} </span>
                                  </>
                                }
                              </div>
                              <div className="flex justify-center items-center gap-2">
                                <span>
                                  <IoMdTime style={{ fontSize: 16 }} />
                                </span>
                                <span></span>
                                {pickupDate.getHours()}:
                                <span>{pickupDate.getMinutes()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="">
                          <div className="mt-2 font-medium underline underline-offset-4 mb-5">
                            Drop off
                          </div>

                          <div className="mt-2">
                            <p className="text-black text-sm leading-6 mt-2 capitalize flex items-center gap-2">
                              <span>
                                <CiLocationOn />
                              </span>
                              {cur.bookingDetails.dropOffLocation}
                            </p>

                            <div className="text-[14px] flex flex-col justify-start items-start pr-2 gap-2 mt-2">
                              <div className="flex  justify-between gap-2 items-center">
                                <span>
                                  <CiCalendarDate style={{ fontSize: 15 }} />
                                </span>
                                <span>{dropoffDate.getDate()} : </span>
                                <span>{dropoffDate.getMonth()} : </span>
                                <span>{dropoffDate.getFullYear()} </span>
                              </div>
                              <div className="flex justify-center items-center gap-2">
                                <span>
                                  <IoMdTime style={{ fontSize: 16 }} />
                                </span>
                                <span>{dropoffDate.getHours()} </span>:
                                <span>{dropoffDate.getMinutes()} </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex mt-4">
                        <button
                          className="text-white bg-gray-800 hover:bg-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 "
                          onClick={() => handleDetailsModal(cur)}
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          }
      </div>
    </div>
  );
}
