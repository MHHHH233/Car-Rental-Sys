import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { setEditData } from "../../../redux/adminSlices/actions";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import ModeEditOutlineIcon from "@mui/icons-material/ModeEditOutline";
import DescriptionIcon from "@mui/icons-material/Description";
import { Button } from "@mui/material";
import { Header } from "../components";
import toast, { Toaster } from "react-hot-toast";
import { DataGrid } from "@mui/x-data-grid";

import Box from "@mui/material/Box";
import { showVehicles } from "../../../redux/user/listAllVehicleSlice";
import {
  clearAdminVehicleToast,
} from "../../../redux/adminSlices/adminDashboardSlice/StatusSlice";

function AllVehicles() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAddVehicleClicked } = useSelector((state) => state.addVehicle);

  const [allVehicles, setVehicles] = useState([]);
  const { adminEditVehicleSuccess, adminAddVehicleSuccess, adminCrudError } =
    useSelector((state) => state.statusSlice);

  //show vehicles
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
        const token = localStorage.getItem('accessToken');
        const res = await fetch(`${BASE_URL}/api/admin/cars`, {
          method: "GET",
          headers: {
             "Authorization": `Bearer ${token}`
          }
        });
        if (res.ok) {
          const resData = await res.json();
          // Map backend Voiture.java schema to frontend expected schema
          const mappedData = (resData.data || []).map(v => ({
             _id: String(v.id),
             id: v.id,
             image: v.imagePath ? [`${BASE_URL}/api/uploads/${v.imagePath}`] : ["/fallback-image.jpg"],
             registeration_number: v.matricule,
             company: v.brand,
             name: v.nom,
             model: v.nom,
             price: v.prixActuel,
             seats: v.capacite,
             transmition: v.gearbox,
             fuel_type: v.fuelType,
             car_description: v.description,
             airbag: v.airbag,
             bluetooth: v.bluetooth,
             climatisation: v.climatisation,
             insuranceImagePath: v.insuranceImagePath ? [`${BASE_URL}/api/uploads/${v.insuranceImagePath}`] : [],
             rcBookImagePath: v.rcBookImagePath ? [`${BASE_URL}/api/uploads/${v.rcBookImagePath}`] : [],
             isDeleted: "false",
             isAdminApproved: true
          }));
          setVehicles(mappedData);
          dispatch(showVehicles(mappedData));
        }
      } catch (error) {
        console.log(error);
      }
    };
    fetchVehicles();
  }, [isAddVehicleClicked]);

  //delete a vehicle
  const handleDelete = async (vehicle_id) => {
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
      const token = localStorage.getItem('accessToken');
      setVehicles(allVehicles.filter((cur) => cur._id !== vehicle_id));
      const res = await fetch(`${BASE_URL}/api/admin/cars/${vehicle_id}`, {
        method: "DELETE",
        headers: {
           "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        toast.success("deleted", {
          duration: 800,
          style: {
            color: "white",
            background: "#c48080",
          },
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  //edit vehicles
  const handleEditVehicle = (vehicle_id) => {
    dispatch(setEditData({ _id: vehicle_id }));
    navigate(`/adminDashboard/editProducts?vehicle_id=${vehicle_id}`);
  };

  const columns = [
    {
      field: "image",
      headerName: "Image",
      width: 150,
      renderCell: (params) => (
        <img
          src={params.value}
          style={{
            width: "50px",
            height: "40px",
            borderRadius: "5px",
            objectFit: "cover",
          }}
          alt="vehicle"
        />
      ),
    },
    {
      field: "registeration_number",
      headerName: "Register Number",
      width: 150,
    },
    { field: "company", headerName: "Company", width: 150 },
    { field: "name", headerName: "Name", width: 150 },
    {
      field: "insuranceImage",
      headerName: "Insurance",
      width: 100,
      renderCell: (params) => (
        params.value ? (
          <Button onClick={() => handleOpenDoc(params.value)}>
            <DescriptionIcon style={{ color: "#2563eb" }} />
          </Button>
        ) : <span className="text-gray-400 text-xs">No doc</span>
      ),
    },
    {
      field: "rcBookImage",
      headerName: "RC Book",
      width: 100,
      renderCell: (params) => (
        params.value ? (
          <Button onClick={() => handleOpenDoc(params.value)}>
            <DescriptionIcon style={{ color: "#2563eb" }} />
          </Button>
        ) : <span className="text-gray-400 text-xs">No doc</span>
      ),
    },
    {
      field: "edit",
      headerName: "Edit",
      width: 100,
      renderCell: (params) => (
        <Button onClick={() => handleEditVehicle(params.row.id)}>
          <ModeEditOutlineIcon />
        </Button>
      ),
    },
    {
      field: "delete",
      headerName: "Delete",
      width: 100,
      renderCell: (params) => (
        <Button onClick={() => handleDelete(params.row.id)}>
          <DeleteForeverIcon />
        </Button>
      ),
    },
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const handleOpenDoc = (imgSrc) => {
    setSelectedDoc(imgSrc);
    setDocModalOpen(true);
  };

  const rows = allVehicles
    .filter(
      (vehicle) => vehicle.isDeleted === "false" && vehicle.isAdminApproved
    )
    .filter(
      (vehicle) => 
        vehicle.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        vehicle.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.company?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map((vehicle) => ({
      id: vehicle._id,
      image: vehicle.image[0],
      registeration_number: vehicle.registeration_number,
      company: vehicle.company,
      name: vehicle.name,
      insuranceImage: vehicle.insuranceImagePath && vehicle.insuranceImagePath.length > 0 ? vehicle.insuranceImagePath[0] : null,
      rcBookImage: vehicle.rcBookImagePath && vehicle.rcBookImagePath.length > 0 ? vehicle.rcBookImagePath[0] : null,
    }));

  //edit success
  useEffect(() => {
    if (adminEditVehicleSuccess) {
      toast.success("success");
    }
    else if (adminAddVehicleSuccess) {
      toast.success("success");
    }
    else if(adminCrudError){
     toast.error("error")
    }
  }, [adminEditVehicleSuccess, adminAddVehicleSuccess,adminCrudError,dispatch]);

  useEffect(() => {
    const clearNotificationsTimeout = setTimeout(() => {
      dispatch(clearAdminVehicleToast());
    }, 3000);
  
    return () => clearTimeout(clearNotificationsTimeout);
  }, [adminEditVehicleSuccess, adminAddVehicleSuccess, adminCrudError, dispatch]);

  return (
    <>

      {adminEditVehicleSuccess ? <Toaster /> : ''} 
        {adminAddVehicleSuccess ? <Toaster /> : ''}
        {adminCrudError ? <Toaster/> : ""}     
        
        
      <div className="max-w-[1000px]  d-flex flex-col text-start p-10">
        <Header title="AllVehicles" />
        
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by car name, model, or brand..."
            className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Box sx={{ height: "100%", width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 8,
                },
              },
            }}
            pageSizeOptions={[5]}
            checkboxSelection
            disableRowSelectionOnClick
            sx={{
              ".MuiDataGrid-columnSeparator": {
                display: "none",
              },
              "&.MuiDataGrid-root": {
                border: "none",
              },
            }}
          />
        </Box>
      </div>

      {/* Document Modal */}
      {docModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white p-4 rounded-xl shadow-2xl max-w-4xl max-h-[90vh] overflow-auto relative">
            <button
              onClick={() => setDocModalOpen(false)}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold hover:bg-red-600 transition-colors z-10"
            >
              ×
            </button>
            <h3 className="text-lg font-bold mb-4">Document Preview</h3>
            {selectedDoc ? (
              <img src={selectedDoc} alt="Document" className="w-full h-auto rounded-lg" />
            ) : (
              <p>No document available</p>
            )}
          </div>
        </div>
      )}

    </>
  );
}

export default AllVehicles;
