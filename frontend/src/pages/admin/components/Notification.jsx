import { useDispatch } from "react-redux";
import { toggleNavbarPage } from "../../../redux/adminSlices/adminDashboardSlice/DashboardSlice";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Notification = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [pendingReservations, setPendingReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPendingReservations = async () => {
      try {
        const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
        const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
        const response = await fetch(`${BASE_URL}/api/admin/reservations`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const resData = await response.json();
          const pending = (resData.data || []).filter(r => r.orderStatus === 'PENDING');
          // Sort by creation date or just take the top 5 most recent
          setPendingReservations(pending.slice(0, 5));
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPendingReservations();
  }, []);

  const handleNotificationClick = () => {
    dispatch(toggleNavbarPage('notification'));
    navigate('/adminDashboard/orders');
  };

  return (
    <div className="dark:text-gray-200 dark:bg-secondary-dark-bg rounded-xl w-[320px] p-5 absolute top-12 right-0 bg-white shadow-xl border border-gray-100 z-50">
      <div>
        <div className="flex justify-between w-full items-center mb-4">
          <p className="font-bold text-gray-800">Notifications</p>
          <button className="text-gray-500 hover:text-black transition-colors" onClick={() => dispatch(toggleNavbarPage('notification'))}>
            <div className="hover:bg-gray-100 px-2 py-1 rounded-full text-lg">&times;</div>
          </button>
        </div>

        <div className="flex flex-col gap-3 mt-2 max-h-[300px] overflow-y-auto">
          {loading ? (
            <p className="text-gray-500 text-sm text-center py-4">Loading notifications...</p>
          ) : pendingReservations.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">No new reservations.</p>
          ) : (
            pendingReservations.map((res) => (
              <div 
                key={res.id} 
                onClick={handleNotificationClick}
                className="flex flex-col border-b border-gray-50 pb-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
              >
                <span className="text-sm font-semibold text-gray-800">New Reservation #{res.id}</span>
                <span className="text-xs text-gray-500">
                  {res.userId} booked {res.vehicleId}
                </span>
                <span className="text-xs text-blue-600 font-semibold mt-1">Pending Approval</span>
              </div>
            ))
          )}
        </div>

        {pendingReservations.length > 0 && (
          <button 
            onClick={handleNotificationClick}
            className="w-full mt-4 py-2 bg-black text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors"
          >
            View All Orders
          </button>
        )}
      </div>
    </div>
  );
};

export default Notification;
