import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { setCompanyData, setDistrictData, setLocationData, setModelData } from "../redux/adminSlices/adminDashboardSlice/CarModelDataSlice";
import { setWholeData } from "../redux/user/selectRideSlice";

const useFetchLocationsLov = () => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);

  const fetchLov = async () => {
    setIsLoading(true);
    // The backend endpoint /api/admin/getVehicleModels does not exist in the Java migration.
    // Bypassing the fetch entirely to prevent 404 Network errors.
    dispatch(setModelData(["Corolla", "Civic", "Mustang", "X5", "Model S", "A4"]));
    dispatch(setCompanyData(["Toyota", "Honda", "Ford", "BMW", "Tesla", "Audi"]));
    dispatch(setLocationData(["Airport", "Downtown", "Central Station", "North Branch"]));
    dispatch(setDistrictData(["District A", "District B", "District C"]));
    
    // Provide empty array for wholeData to prevent undefined errors
    dispatch(setWholeData([]));
    
    setIsLoading(false);
  };

  return { fetchLov, isLoading };
};

export default useFetchLocationsLov;
