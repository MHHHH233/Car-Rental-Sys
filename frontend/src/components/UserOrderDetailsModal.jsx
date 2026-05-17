import { useDispatch, useSelector } from "react-redux";
import { setIsOrderModalOpen } from "../redux/user/userSlice";
import { MdOutlineClose, MdLocationOn, MdDateRange, MdDirectionsCar, MdPayment } from "react-icons/md";
import { FaGasPump, FaCogs } from "react-icons/fa";
import { IoPersonOutline } from "react-icons/io5";

const UserOrderDetailsModal = () => {
  const { isOrderModalOpen, singleOrderDetails: cur } = useSelector(
    (state) => state.user
  );
  const dispatch = useDispatch();

  if (!isOrderModalOpen || !cur || !cur.bookingDetails || !cur.vehicleDetails) return null;

  const pickupDate = new Date(cur.bookingDetails.pickupDate);
  const dropOffDate = new Date(cur.bookingDetails.dropOffDate);

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };
  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' });
  };

  const closeModal = (e) => {
    if (e.target === e.currentTarget) {
      dispatch(setIsOrderModalOpen(false));
    }
  };

  const carImg = cur.vehicleDetails.image?.[0]?.startsWith('http') || cur.vehicleDetails.image?.[0]?.startsWith('data:')
    ? cur.vehicleDetails.image[0]
    : `${import.meta.env.VITE_PRODUCTION_BACKEND_URL || ""}${cur.vehicleDetails.image?.[0]?.startsWith('/') ? '' : '/'}${cur.vehicleDetails.image?.[0] || 'default-car.jpg'}`;

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 sm:p-6 transition-all"
      onClick={closeModal}
    >
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Booking Summary</h2>
            <p className="text-slate-400 text-xs mt-0.5">ID: {cur.bookingDetails._id || cur._id}</p>
          </div>
          <button 
            onClick={() => dispatch(setIsOrderModalOpen(false))}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
          >
            <MdOutlineClose className="text-xl" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 flex-1 bg-slate-50">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left Col - Car Info */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-100 mb-4 p-4">
                  <img src={carImg} alt={cur.vehicleDetails.model} className="w-full h-full object-contain" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-1 capitalize">{cur.vehicleDetails.model || "Unknown Model"}</h3>
                <p className="text-sm font-medium text-slate-500 mb-5">{cur.vehicleDetails.company || "Unknown Brand"}</p>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
                    <MdDirectionsCar className="text-blue-500 text-lg" />
                    <span className="capitalize font-medium">{cur.vehicleDetails.car_type || "Standard"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
                    <FaGasPump className="text-blue-500 text-lg" />
                    <span className="capitalize font-medium">{cur.vehicleDetails.fuel_type || "Petrol"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
                    <FaCogs className="text-blue-500 text-lg" />
                    <span className="capitalize font-medium">{cur.vehicleDetails.transmition || "Auto"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
                    <IoPersonOutline className="text-blue-500 text-lg" />
                    <span className="font-medium">{cur.vehicleDetails.seats || 4} Seats</span>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center text-sm">
                   <span className="text-slate-500">Reg. Number</span>
                   <span className="font-bold text-slate-700 uppercase bg-slate-100 px-3 py-1 rounded-md border border-slate-200">{cur.vehicleDetails.registeration_number || "N/A"}</span>
                </div>
              </div>
            </div>

            {/* Right Col - Trip Details */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-5 border-b border-slate-100 pb-3">Trip Itinerary</h4>
                
                <div className="relative pl-7 border-l-2 border-slate-100 space-y-7 ml-2">
                  {/* Pickup */}
                  <div className="relative">
                    <div className="absolute -left-[39px] bg-white p-1 rounded-full border-2 border-blue-500">
                      <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
                    </div>
                    <div className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-1">Pick-up</div>
                    <div className="font-semibold text-slate-800 mb-2 flex items-start gap-1.5">
                      <MdLocationOn className="text-slate-400 text-lg -ml-1 mt-0.5" />
                      {cur.bookingDetails.pickUpLocation || "N/A"}
                    </div>
                    <div className="text-sm font-medium text-slate-600 flex flex-wrap items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100 w-max">
                      <MdDateRange className="text-blue-400 text-lg" />
                      {formatDate(pickupDate)} <span className="text-slate-300">|</span> {formatTime(pickupDate)}
                    </div>
                  </div>

                  {/* Dropoff */}
                  <div className="relative">
                    <div className="absolute -left-[39px] bg-white p-1 rounded-full border-2 border-slate-300">
                      <div className="w-2.5 h-2.5 bg-slate-300 rounded-full"></div>
                    </div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Drop-off</div>
                    <div className="font-semibold text-slate-800 mb-2 flex items-start gap-1.5">
                      <MdLocationOn className="text-slate-400 text-lg -ml-1 mt-0.5" />
                      {cur.bookingDetails.dropOffLocation || "N/A"}
                    </div>
                    <div className="text-sm font-medium text-slate-600 flex flex-wrap items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100 w-max">
                      <MdDateRange className="text-slate-400 text-lg" />
                      {formatDate(dropOffDate)} <span className="text-slate-300">|</span> {formatTime(dropOffDate)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-slate-900 rounded-2xl p-6 relative overflow-hidden shadow-lg shadow-slate-900/20">
                <div className="absolute -right-4 -top-4 text-white/5 pointer-events-none">
                  <MdPayment size={120} />
                </div>
                <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"></div>
                
                <h4 className="text-sm font-bold text-white/80 uppercase tracking-wider mb-4 border-b border-white/10 pb-3 relative z-10">Payment Details</h4>
                <div className="flex justify-between items-end relative z-10">
                  <div className="text-slate-300 text-sm font-medium">Total Amount</div>
                  <div className="text-3xl font-black text-white">
                    <span className="text-xl text-slate-400 mr-1 font-medium">MAD </span>
                    {cur.bookingDetails.totalPrice}
                  </div>
                </div>
                <div className={`mt-4 inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg border relative z-10 ${cur.bookingDetails.orderStatus === 'PENDING' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20' : cur.bookingDetails.orderStatus === 'CANCELLED' ? 'bg-red-500/20 text-red-400 border-red-500/20' : 'bg-green-500/20 text-green-400 border-green-500/20'}`}>
                  <span className={`w-2 h-2 rounded-full animate-pulse ${cur.bookingDetails.orderStatus === 'PENDING' ? 'bg-yellow-400' : cur.bookingDetails.orderStatus === 'CANCELLED' ? 'bg-red-400' : 'bg-green-400'}`}></span>
                  {cur.bookingDetails.orderStatus || "CONFIRMED"}
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default UserOrderDetailsModal;
