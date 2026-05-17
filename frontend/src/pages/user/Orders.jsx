import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { MdCurrencyRupee } from "react-icons/md";
import { IoMdTime } from "react-icons/io";
import { CiCalendarDate, CiLocationOn } from "react-icons/ci";
import { FiCheckCircle, FiFileText, FiDownload } from "react-icons/fi";
import UserOrderDetailsModal from "../../components/UserOrderDetailsModal";
import RentalContractModal from "../../components/RentalContractModal";
import { setIsOrderModalOpen, setSingleOrderDetails } from "../../redux/user/userSlice";
import toast, { Toaster } from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";

/* ─── Status badge helper ─── */
const StatusBadge = ({ status }) => {
  const map = {
    PENDING:   { bg: "#fef9c3", color: "#a16207", label: "Pending" },
    CONFIRMED: { bg: "#dcfce7", color: "#15803d", label: "Confirmed" },
    COMPLETED: { bg: "#dbeafe", color: "#1d4ed8", label: "Completed" },
    CANCELLED: { bg: "#fee2e2", color: "#dc2626", label: "Cancelled" },
  };
  const s = map[status] || { bg: "#f1f5f9", color: "#475569", label: status || "Unknown" };
  return (
    <span style={{
      background: s.bg, color: s.color,
      fontSize: 11, fontWeight: 700, padding: "3px 10px",
      borderRadius: 20, textTransform: "uppercase", letterSpacing: 0.6,
    }}>
      {s.label}
    </span>
  );
};

/* ─── Main Orders page ─── */
export default function Orders() {
  const [bookings, setBookings] = useState([]);
  const [contractModal, setContractModal] = useState(null); // reservationId or null
  const dispatch = useDispatch();

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`${BASE_URL}/api/reservations`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success && data.data) {
        const carsRes = await fetch(`${BASE_URL}/api/cars`);
        let allCars = [];
        if (carsRes.ok) {
          const cd = await carsRes.json();
          allCars = cd.data || [];
        }

        const formatted = data.data.map((reservation) => {
          let car = allCars.find((v) => (v.id || v._id) == reservation.voitureId);
          if (car) {
            if (car.imagePath && typeof car.imagePath === "string") {
              try {
                let p = JSON.parse(car.imagePath);
                car.image = p.map((img) => (img.includes("/") ? img : `/api/uploads/${img}`));
              } catch {
                car.image = car.imagePath
                  .split(",")
                  .map((img) => (img.includes("/") ? img : `/api/uploads/${img}`));
              }
            } else {
              car.image = ["/default-car.jpg"];
            }
            car.name = car.nom || "N/A";
            car.company = car.brand || "N/A";
          } else {
            car = {
              name: "Car #" + reservation.voitureId,
              image: ["/default-car.jpg"],
              company: "N/A",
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
            vehicleDetails: car,
          };
        });
        setBookings(formatted);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleDetailsModal = (cur) => {
    dispatch(setIsOrderModalOpen(true));
    dispatch(setSingleOrderDetails(cur));   // full object with bookingDetails + vehicleDetails
  };

  const formatDate = (d) => {
    if (!d) return "—";
    const dt = new Date(d);
    return dt.toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" });
  };

  return (
    <div style={{ maxWidth:900, margin:"0 auto", padding:"40px 16px" }}>
      <Toaster position="top-right" />
      <UserOrderDetailsModal />

      {contractModal && (
        <RentalContractModal
          booking={contractModal}
          onClose={() => setContractModal(null)}
        />
      )}

      <h1 style={{ fontSize:28, fontWeight:800, color:"#0f172a", marginBottom:4 }}>
        My Bookings
      </h1>
      <p style={{ color:"#64748b", marginBottom:32, fontSize:14 }}>
        {bookings.length > 0
          ? `${bookings.length} reservation${bookings.length > 1 ? "s" : ""} found`
          : ""}
      </p>

      {bookings.length === 0 ? (
        <div style={{
          display:"flex", flexDirection:"column", alignItems:"center",
          justifyContent:"center", minHeight:400, gap:12, color:"#94a3b8",
        }}>
          <FiFileText size={52} />
          <p style={{ fontSize:18, fontWeight:700 }}>No bookings yet</p>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {bookings.map((cur) => {
            const status = cur.bookingDetails.orderStatus;
            const isConfirmed = status === "CONFIRMED";

            const imgSrc = (() => {
              const raw = cur.vehicleDetails.image?.[0] || "/default-car.jpg";
              if (raw.startsWith("http") || raw.startsWith("data:")) return raw;
              if (raw.startsWith("/api/")) return `${BASE_URL}${raw}`;
              return raw;
            })();

            return (
              <div
                key={cur._id}
                style={{
                  background:"#fff",
                  borderRadius:16,
                  boxShadow:"0 2px 16px rgba(0,0,0,.07)",
                  border: isConfirmed ? "1.5px solid #bbf7d0" : "1px solid #e2e8f0",
                  overflow:"hidden",
                  transition:"box-shadow .2s",
                }}
              >
                {/* Confirmed Banner */}
                {isConfirmed && (
                  <div style={{
                    background:"linear-gradient(90deg,#dcfce7,#bbf7d0)",
                    padding:"8px 20px",
                    display:"flex", alignItems:"center", gap:8,
                    fontSize:12, fontWeight:700, color:"#15803d",
                    borderBottom:"1px solid #bbf7d0",
                  }}>
                    <FiCheckCircle size={14} />
                    Reservation confirmed — your rental contract is ready for download
                  </div>
                )}

                <div style={{
                  display:"grid",
                  gridTemplateColumns:"180px 1fr",
                  gap:0,
                }}>
                  {/* Car image */}
                  <div style={{ overflow:"hidden" }}>
                    <img
                      src={imgSrc}
                      alt={cur.vehicleDetails.name}
                      style={{ width:"100%", height:"100%", objectFit:"cover", minHeight:160 }}
                      onError={e => { e.currentTarget.src = "/default-car.jpg"; }}
                    />
                  </div>

                  {/* Details */}
                  <div style={{ padding:"20px 24px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                      <div>
                        <h3 style={{ fontSize:17, fontWeight:800, color:"#0f172a", marginBottom:2 }}>
                          {cur.vehicleDetails.name}
                        </h3>
                        <p style={{ fontSize:12, color:"#94a3b8" }}>
                          Reservation #{cur._id}
                        </p>
                      </div>
                      <StatusBadge status={status} />
                    </div>

                    {/* Price */}
                    <div style={{
                      display:"inline-flex", alignItems:"center", gap:4,
                      background:"#f1f5f9", borderRadius:8, padding:"4px 10px",
                      marginBottom:14,
                    }}>
                      <MdCurrencyRupee size={14} color="#475569" />
                      <span style={{ fontWeight:700, color:"#1e293b", fontSize:15 }}>
                        {cur.bookingDetails.totalPrice}
                      </span>
                    </div>

                    {/* Dates */}
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
                      {[
                        { label:"Pick-up", loc: cur.bookingDetails.pickUpLocation, date: cur.bookingDetails.pickupDate },
                        { label:"Drop-off", loc: cur.bookingDetails.dropOffLocation, date: cur.bookingDetails.dropOffDate },
                      ].map(({ label, loc, date }) => (
                        <div key={label} style={{
                          background:"#f8fafc", borderRadius:10, padding:"10px 12px",
                        }}>
                          <p style={{ fontSize:10, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:.6, marginBottom:4 }}>
                            {label}
                          </p>
                          <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:3 }}>
                            <CiLocationOn size={13} color="#475569" />
                            <span style={{ fontSize:13, fontWeight:600, color:"#1e293b" }}>{loc || "—"}</span>
                          </div>
                          <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                            <CiCalendarDate size={13} color="#475569" />
                            <span style={{ fontSize:12, color:"#64748b" }}>{formatDate(date)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action buttons */}
                    <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                      <button
                        onClick={() => handleDetailsModal(cur)}
                        style={{
                          padding:"8px 18px", borderRadius:8,
                          background:"#0f172a", color:"#fff",
                          border:"none", fontSize:13, fontWeight:600,
                          cursor:"pointer",
                        }}
                      >
                        Details
                      </button>

                      {isConfirmed && (
                        <button
                          onClick={() => setContractModal(cur)}
                          style={{
                            padding:"8px 18px", borderRadius:8,
                            background:"linear-gradient(135deg,#4f46e5,#7c3aed)",
                            color:"#fff", border:"none",
                            fontSize:13, fontWeight:600, cursor:"pointer",
                            display:"flex", alignItems:"center", gap:7,
                            boxShadow:"0 2px 12px rgba(79,70,229,.3)",
                          }}
                        >
                          <FiDownload size={14} />
                          Download Contract
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
