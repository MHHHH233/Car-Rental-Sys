import { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import Box from "@mui/material/Box";
import { useSelector } from "react-redux";

const BookingsTable = () => {
  const { userAllVehicles } = useSelector((state) => state.userListVehicles);
  const [bookings, setBookings] = useState([]);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);


  const fetchBookings = async () => {
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${BASE_URL}/api/admin/reservations`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
      });

      const data = await res.json();
      if (data && data.data) {
        const sortedData = data.data.sort((a, b) => {
          const statusA = (a.status || a.orderStatus || "").toUpperCase();
          const statusB = (b.status || b.orderStatus || "").toUpperCase();
          if (statusA === "PENDING" && statusB !== "PENDING") return -1;
          if (statusA !== "PENDING" && statusB === "PENDING") return 1;
          
          const dateA = new Date(a.dateDebut || a.createdAt || Date.now());
          const dateB = new Date(b.dateDebut || b.createdAt || Date.now());
          return dateB - dateA; // Sort remaining by most recent date
        });
        setBookings(sortedData);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleStatusChange = (e, params) => {
    const newStatus = e.target.value;
    const bookingId = params.id;

    const changeVehicleStatus = async () => {
      try {
        const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
        const token = localStorage.getItem('accessToken');
        const isStatusChanged = await fetch(`${BASE_URL}/api/admin/reservations/${bookingId}/status`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        });

        if (!isStatusChanged.ok) {
          return;
        }
        fetchBookings()

      } catch (error) {
        console.log(error);
      }
    };

    changeVehicleStatus();
  };

  //all bookings
  useEffect(() => {
    fetchBookings();
  }, []);

  const handleViewDocuments = async (bookingId) => {
    setIsDocsModalOpen(true);
    setLoadingDocs(true);
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL;
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${BASE_URL}/api/admin/reservations/${bookingId}/documents`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setSelectedDocs(data.data);
      } else {
        setSelectedDocs([]);
      }
    } catch (e) {
      console.error(e);
      setSelectedDocs([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  //columns
  const columns = [
    {
      field: "image",
      headerName: "Image",
      width: 100,
      renderCell: (params) => (
        <img
          src={params.value}
          style={{
            width: "60px",
            height: "60px",
            borderRadius: "5px",
            objectFit: "contain",
          }}
          alt="vehicle"
        />
      ),
    },
    {
      field: "Pickup_Location",
      headerName: " Pickup Location",
      width: 150,
    },
    { field: "Pickup_Date", headerName: "Pickup Date", width: 150 },
    { field: "Dropoff_Location", headerName: "Dropoff Location", width: 150 },
    {
      field: "Dropoff_Date",
      headerName: "Dropoff Date",
      width: 150,
    },
    {
      field: "Vehicle_Status",
      headerName: "Vehicle Status",
      width: 150,
      renderCell: (params) => (
        <div className="bg-green-200 px-[8px] py-[6px] rounded-md mx-auto ">
          {params.value}
        </div>
      ),
    },
    {
      field: "Change_Status",
      headerName: "Change_Status",
      width: 150,
      renderCell: (params) => {
        return (
          <select
          className="px-4 py-2 border rounded"
          value={params.row.Vehicle_Status}
          onChange={(e) => {
            handleStatusChange(e, params)
          }}
        >
          {params.row.Change_Status.map((cur, idx) => (
            <option key={idx} value={cur}>
              {cur}
            </option>
          ))}
        </select>
        )
      }
    },
    {
      field: "Documents",
      headerName: "Documents",
      width: 120,
      renderCell: (params) => (
        <button
          onClick={() => handleViewDocuments(params.row.bookingId)}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded transition-colors"
        >
          View Docs
        </button>
      )
    },
  ];


  //rows
  const rows =
    bookings?.map((cur) => {
      const vehicle = userAllVehicles?.find(v => String(v._id) === String(cur.voitureId || cur.vehicleId));
      return {
        id: cur.id || cur._id,
        bookingId: cur.id || cur._id,
        image: vehicle?.image?.[0] || "https://via.placeholder.com/60",
        Pickup_Location: cur.pickUpLocation || cur.ville || "N/A",
      Pickup_Date: new Date(cur.pickupDate || cur.dateDebut || Date.now()),
      Dropoff_Location: cur.dropOffLocation || cur.ville || "N/A",
      Dropoff_Date: new Date(cur.dropOffDate || cur.dateFin || Date.now()),
      Vehicle_Status: cur.status || cur.orderStatus || "N/A",
      Change_Status: [
        "PENDING",
        "CONFIRMED",
        "COMPLETED",
        "CANCELLED",
      ],
      }
    });

  return (
    <>
      <div className="max-w-[1000px]  d-flex   justify-end text-start items-end p-10 border border-slate-1 rounded-lg drop-shadow-md ">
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
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
            sx={{
              ".MuiDataGrid-columnSeparator": {
                display: "none",
              },
              "&.MuiDataGrid-root": {
                border: ".1px solid #ebdddd",
                padding: "1px",
              },
            }}
          />
        </Box>
      </div>

      {isDocsModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Reservation Documents</h2>
              <button
                onClick={() => setIsDocsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                &times;
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 bg-gray-50 space-y-6">
              {loadingDocs ? (
                <div className="text-center py-10 text-gray-500">Loading documents…</div>
              ) : selectedDocs && selectedDocs.length > 0 ? (
                <>
                  {/* ── Contracts ── */}
                  {selectedDocs.filter(d => d.documentType === "CONTRACT").length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                          📄 Signed Contract
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedDocs.filter(d => d.documentType === "CONTRACT").map((doc, idx) => (
                          <div key={idx} className="bg-white p-4 rounded-lg shadow-sm border border-indigo-100">
                            <p className="font-semibold text-indigo-700 mb-2 border-b border-indigo-50 pb-2 text-sm">
                              Contract — {doc.originalFilename || doc.filePath}
                            </p>
                            <div className="bg-gray-50 rounded flex items-center justify-center min-h-[180px] overflow-hidden">
                              {doc.filePath?.endsWith('.pdf') ? (
                                <a
                                  href={`${import.meta.env.VITE_PRODUCTION_BACKEND_URL}/api/uploads/${doc.filePath}`}
                                  target="_blank" rel="noopener noreferrer"
                                  className="flex flex-col items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                                >
                                  <span className="text-5xl">📄</span>
                                  Open PDF Contract
                                </a>
                              ) : (
                                <img
                                  src={`${import.meta.env.VITE_PRODUCTION_BACKEND_URL}/api/uploads/${doc.filePath}`}
                                  alt="Contract"
                                  className="max-w-full h-auto object-contain cursor-pointer hover:scale-105 transition-transform"
                                  onClick={() => window.open(`${import.meta.env.VITE_PRODUCTION_BACKEND_URL}/api/uploads/${doc.filePath}`, '_blank')}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── Identity / Verification Docs ── */}
                  {selectedDocs.filter(d => d.documentType !== "CONTRACT").length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                          🪪 Verification Documents
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedDocs.filter(d => d.documentType !== "CONTRACT").map((doc, idx) => (
                          <div key={idx} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                            <p className="font-semibold text-gray-700 mb-2 border-b pb-2 text-sm">
                              {doc.documentType.replace(/_/g, " ")}
                            </p>
                            <div className="bg-gray-100 rounded flex items-center justify-center min-h-[180px] overflow-hidden">
                              <img
                                src={`${import.meta.env.VITE_PRODUCTION_BACKEND_URL}/api/uploads/${doc.filePath}`}
                                alt={doc.documentType}
                                className="max-w-full h-auto object-contain cursor-pointer hover:scale-105 transition-transform"
                                onClick={() => window.open(`${import.meta.env.VITE_PRODUCTION_BACKEND_URL}/api/uploads/${doc.filePath}`, '_blank')}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-10 text-gray-500 font-medium">
                  No documents uploaded for this reservation.
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 bg-white flex justify-end">
              <button
                onClick={() => setIsDocsModalOpen(false)}
                className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2 rounded transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BookingsTable;
