import { useEffect, useState } from "react";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import GppBadIcon from '@mui/icons-material/GppBad';
import { Button } from "@mui/material";
import toast, { Toaster } from "react-hot-toast";
import { DataGrid } from "@mui/x-data-grid";
import Box from "@mui/material/Box";
import { Header } from "../components";

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      const res = await fetch(`${BASE_URL}/api/admin/users?page=0&size=100`, {
        method: "GET",
        headers: {
           "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        const resData = await res.json();
        setUsers(resData.data || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      const res = await fetch(`${BASE_URL}/api/admin/users/${id}`, {
        method: "DELETE",
        headers: {
           "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        toast.success("User deleted");
        setUsers(users.filter((cur) => cur.id !== id));
      } else {
        toast.error("Failed to delete");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleVerifyToggle = async (id, currentStatus) => {
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      const res = await fetch(`${BASE_URL}/api/admin/users/${id}/verify`, {
        method: "PUT",
        headers: {
           "Content-Type": "application/json",
           "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ verified: !currentStatus })
      });
      if (res.ok) {
        toast.success(`User ${!currentStatus ? 'Verified' : 'Unverified'}`);
        setUsers(users.map(u => u.id === id ? { ...u, verified: !currentStatus } : u));
      } else {
        toast.error("Failed to update status");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "fullname", headerName: "Full Name", width: 150 },
    { field: "email", headerName: "Email", width: 200 },
    { field: "phone", headerName: "Phone", width: 150 },
    { field: "role", headerName: "Role", width: 100 },
    {
      field: "verified",
      headerName: "Verified",
      width: 100,
      renderCell: (params) => (
        <span className={params.value ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
          {params.value ? "Yes" : "No"}
        </span>
      ),
    },
    {
      field: "actionVerify",
      headerName: "Verify",
      width: 120,
      renderCell: (params) => (
        <Button onClick={() => handleVerifyToggle(params.row.id, params.row.verified)}>
          {params.row.verified ? <GppBadIcon color="error" /> : <VerifiedUserIcon color="success" />}
        </Button>
      ),
    },
    {
      field: "delete",
      headerName: "Delete",
      width: 100,
      renderCell: (params) => (
        <Button onClick={() => handleDelete(params.row.id)}>
          <DeleteForeverIcon color="error" />
        </Button>
      ),
    },
  ];

  return (
    <>
      <Toaster />
      <div className="max-w-[1000px] d-flex justify-end text-start items-end p-10">
        <Header title="All Users" />
        <Box sx={{ height: "100%", width: "100%" }}>
          <DataGrid
            rows={users}
            columns={columns}
            loading={loading}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 8,
                },
              },
            }}
            pageSizeOptions={[5, 10, 20]}
            checkboxSelection
            disableRowSelectionOnClick
            sx={{
              ".MuiDataGrid-columnSeparator": { display: "none" },
              "&.MuiDataGrid-root": { border: "none" },
            }}
          />
        </Box>
      </div>
    </>
  );
};

export default AllUsers;