import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setVariants,
  setVehicleDetail,
  showVehicles,
} from "../../redux/user/listAllVehicleSlice";
import { FaCarSide } from "react-icons/fa";
import { BsFillFuelPumpFill } from "react-icons/bs";
import { MdAirlineSeatReclineNormal } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import Filter from "../../components/Filter";
import Sort from "../../components/Sort";
import { signOut } from "../../redux/user/userSlice";
import Footers from "../../components/Footer";
import SkeletonLoader from "../../components/ui/SkeletonLoader";

//use Custome hook in this case :)
export const onVehicleDetail = async (id, dispatch, navigate) => {
  try {
    const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
    const res = await fetch(`${BASE_URL}/api/cars/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials:'include',
    });
    const data = await res.json();

    if(data.statusCode == 401 || data.statusCode == 403){
      dispatch(signOut())
    }
   
    const v = data.data;
    // Map backend Voiture schema to frontend schema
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
      isDeleted: "false",
      isAdminApproved: true,
      airbag: v.airbag || false,
      bluetooth: v.bluetooth || false,
      climatisation: v.climatisation || false
    };
    
    dispatch(setVehicleDetail(mappedDetail));
    if (navigate) navigate("/vehicleDetails/" + id);
    
  } catch (error) {
    console.log(error);
  }
};

const Vehicles = () => {
  const { userAllVehicles } = useSelector((state) => state.userListVehicles);
  const { data, filterdData, isFilterActive } = useSelector((state) => state.sortfilterSlice);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading , setIsLoading] = useState(true)

  const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL
  //allVariants are set to null when we enter AllVehicles from navbar

  let refreshToken = localStorage.getItem('refreshToken')
  let accessToken = localStorage.getItem('accessToken')

  useEffect(() => {
    dispatch(setVariants(null));
    const fetchData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/cars`,{
          method: "GET",
          headers:{'Authorization':`Bearer ${refreshToken},${accessToken}`},
          credentials:'include'
        });
        if (!res.ok) {
          console.log("not success");
        }
        if (res.ok) {
          const data = await res.json();
          // Map backend Voiture schema to frontend schema
          const mappedVehicles = (data.data || []).map(v => {
            const imageArray = v.imagePath ? [`${BASE_URL}/api/uploads/${v.imagePath}`] : ["https://via.placeholder.com/400x300?text=No+Image"];
            if (v.insideImagePath) imageArray.push(`${BASE_URL}/api/uploads/${v.insideImagePath}`);
            return {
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
              car_description: v.description || "",
              disponible: v.disponible,
              isDeleted: "false",
              isAdminApproved: true,
              airbag: v.airbag || false,
              bluetooth: v.bluetooth || false,
              climatisation: v.climatisation || false
            };
          });
          dispatch(showVehicles(mappedVehicles));
          setIsLoading(false)
        }
      } catch (error) {
        console.log(error); 
        setIsLoading(false)             
      }
    };
    fetchData();
  }, [dispatch, data]);

  return (
    <>
   
    <div className=" lg:grid lg:grid-cols-12 gap-x-10 lg:mx-28 justify-between">
      <div className=" mt-10 col-span-3   lg:relative box-shadow-xl lg:drop-shadow-xl">
        <Filter />
      </div>
      <div className="col-span-9">
        <div className="mt-10  bg-blend-overlay  backdrop-blur-xl opacity-1 box-shadow-xl  top-5 z-40 drop-shadow-lg ">
          <Sort />
        </div>
       
        

          {isLoading ? <SkeletonLoader/> : 

        <div className=" flex  sm:flex-row  w-full  lg:grid lg:max-w-[1000px]  lg:grid-cols-3 justify-center items-center gap-5 flex-wrap mt-5">
          {isFilterActive && filterdData.length === 0 ? (
            <div className="col-span-3 flex flex-col items-center justify-center py-20 text-center bg-white rounded-xl shadow-sm w-full mt-10">
              <FaCarSide size={48} className="text-gray-300 mb-4 mx-auto" />
              <h3 className="text-xl font-semibold text-gray-800">No vehicles found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your filters to see more results.</p>
            </div>
          ) : (
            (isFilterActive ? filterdData : (userAllVehicles || [])).map(
              (cur, idx) =>
                cur.isDeleted === "false" &&
                cur.isAdminApproved && (
                  <div
                    className="bg-white box-shadow rounded-lg drop-shadow"
                    key={idx}
                  >
                    <div className="mx-auto max-w-[320px] px-4 py-2 sm:px-6 sm:py-0 lg:max-w-7xl lg:px-8">
                      <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden object-contain rounded-md bg-white lg:aspect-none group-hover:opacity-75 lg:h-80 mb-3">
                        <img
                          src={cur.image[0]}
                          alt={cur.name}
                          className="w-full object-contain object-center lg:h-full lg:w-full"
                        />
                      </div>
                      <div className="flex justify-between items-start">
                        <h2 className="text-[14px] capitalize font-semibold tracking-tight text-gray-900">
                          {cur.name}
                        </h2>

                        <div className="text-[14px] flex flex-col items-end">
                          <p className="font-semibold">MAD {cur.price}</p>
                          <div className="text-[6px] relative bottom-[3px]">
                            Per Day
                          </div>
                        </div>
                      </div>

                      <div className="my-2 font-mono">
                        <div className="flex justify-between items-center mb-5 mt-5">
                          <h3 className="text-[12px] flex justify-between items-center gap-1">
                            <FaCarSide /> {cur.company}
                          </h3>
                          <p className="text-end text-[12px] flex justify-between items-center gap-1">
                            <MdAirlineSeatReclineNormal /> {cur.seats} Seats
                          </p>
                        </div>
                        <div className="flex justify-between items-center text-[12px] mb-5">
                          <p className="flex items-center justify-center gap-1">
                            <FaCarSide /> {cur.transmition || "Manual"}
                          </p>
                          <p className="flex justify-between items-center gap-1">
                            <BsFillFuelPumpFill /> {cur.fuel_type || "Petrol"}
                          </p>
                        </div>

                        <hr />

                        <div className="flex justify-center items-center gap-x-5 my-3">
                          <button
                            className="bg-green-500 px-4 py-2 w-[100px] rounded-sm text-white font-semibold text-[12px] uppercase"
                            onClick={() => onVehicleDetail(cur._id, dispatch, navigate)}
                          >
                            Book Ride
                          </button>

                          <button
                            className="bg-black px-4 py-2 w-[100px] rounded-sm text-white font-semibold text-[12px] uppercase"
                            onClick={() => onVehicleDetail(cur._id, dispatch, navigate)}
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
            )
          )}
        </div>
              }
              
      </div>
    </div>
    <Footers/>
    </>
  );
};

export default Vehicles;


