import { useRef } from "react";
import { createPortal } from "react-dom";
import { FiPrinter, FiX } from "react-icons/fi";
import { useSelector } from "react-redux";

export default function RentalContractModal({ booking, onClose }) {
  const currentUser = useSelector((state) => state.user.currentUser);

  const formatDate = (d) => {
    if (!d) return "—";
    const dt = new Date(d);
    return dt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handlePrint = () => {
    const printContent = document.getElementById("contract-print-area");
    const originalContents = document.body.innerHTML;
    
    // Create a printable window
    const printWindow = window.open("", "_blank", "width=800,height=900");
    printWindow.document.write(`
      <html>
        <head>
          <title>Rental Contract #${booking._id}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            body { font-family: 'Inter', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; color: #000; }
            @media print {
              @page { margin: 15mm; }
              body { margin: 0; }
            }
          </style>
        </head>
        <body onload="setTimeout(function(){ window.print(); window.close(); }, 500)">
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return createPortal(
    <>
      <style>{`
        @keyframes rc_fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes rc_up { from { transform: translateY(20px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
      `}</style>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 10000,
          background: "rgba(15,23,42,0.6)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          animation: "rc_fade 0.2s ease",
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          style={{
            background: "#f1f5f9",
            borderRadius: "16px",
            width: "100%",
            maxWidth: "850px",
            height: "90vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
            animation: "rc_up 0.25s ease",
          }}
        >
          {/* Header Actions */}
          <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shrink-0">
            <h2 className="text-xl font-bold text-gray-800">Rental Agreement</h2>
            <div className="flex gap-3">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-sm transition-colors shadow-sm"
              >
                <FiPrinter size={16} /> Print / Save PDF
              </button>
              <button
                onClick={onClose}
                className="flex items-center justify-center w-9 h-9 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full transition-colors"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* Scrollable Contract Paper View */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center bg-gray-100">
            {/* The actual A4-like paper to be printed */}
            <div
              id="contract-print-area"
              className="bg-white shadow-md w-full max-w-[750px] p-8 sm:p-12 relative"
              style={{ minHeight: "1056px" }}
            >
              {/* Header / Logo */}
              <div className="flex justify-between items-start border-b-2 border-gray-800 pb-6 mb-8">
                <div>
                  <h1 className="text-3xl font-black text-indigo-700 tracking-tight uppercase">BouziCars</h1>
                  <p className="text-sm font-semibold text-gray-500 tracking-widest mt-1">PREMIUM CAR RENTAL</p>
                </div>
                <div className="text-right text-xs text-gray-600 space-y-1">
                  <p className="font-bold text-sm text-gray-800">Rental Agreement</p>
                  <p>Ref: <span className="font-mono">#{booking._id}</span></p>
                  <p>Date: {new Date().toLocaleDateString("en-GB")}</p>
                </div>
              </div>

              {/* Title */}
              <div className="text-center mb-8">
                <h2 className="text-xl font-bold text-gray-900 uppercase underline underline-offset-4">Car Rental Contract</h2>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                {/* Company Info */}
                <div>
                  <h3 className="text-sm font-bold text-gray-800 uppercase border-b border-gray-200 pb-2 mb-3">Lessor (Company)</h3>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p className="font-bold">BouziCars Agency</p>
                    <p>123 Business Avenue, Suite 100</p>
                    <p>Casablanca, Morocco</p>
                    <p>Phone: +212 522-000000</p>
                    <p>Email: contact@bouzicars.com</p>
                  </div>
                </div>

                {/* Renter Info */}
                <div>
                  <h3 className="text-sm font-bold text-gray-800 uppercase border-b border-gray-200 pb-2 mb-3">Lessee (Renter)</h3>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p className="font-bold">{currentUser?.username || currentUser?.fullname || "Valued Client"}</p>
                    <p>Phone: {currentUser?.phoneNumber || currentUser?.phone || "N/A"}</p>
                    <p>Email: {currentUser?.email || "N/A"}</p>
                    <p>Address: {currentUser?.adress || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Vehicle & Trip Info */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-800 uppercase border-b border-gray-200 pb-2 mb-3">Vehicle & Rental Details</h3>
                <table className="w-full text-sm border-collapse border border-gray-300">
                  <tbody>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-300 p-2 font-semibold w-1/4">Vehicle</td>
                      <td className="border border-gray-300 p-2 w-1/4">{booking.vehicleDetails?.name}</td>
                      <td className="border border-gray-300 p-2 font-semibold w-1/4">Registration</td>
                      <td className="border border-gray-300 p-2 w-1/4 font-mono">{booking.vehicleDetails?.registeration_number || "N/A"}</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 p-2 font-semibold">Pick-up Location</td>
                      <td className="border border-gray-300 p-2">{booking.bookingDetails?.pickUpLocation}</td>
                      <td className="border border-gray-300 p-2 font-semibold">Pick-up Date</td>
                      <td className="border border-gray-300 p-2">{formatDate(booking.bookingDetails?.pickupDate)}</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-300 p-2 font-semibold">Drop-off Location</td>
                      <td className="border border-gray-300 p-2">{booking.bookingDetails?.dropOffLocation}</td>
                      <td className="border border-gray-300 p-2 font-semibold">Drop-off Date</td>
                      <td className="border border-gray-300 p-2">{formatDate(booking.bookingDetails?.dropOffDate)}</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 p-2 font-semibold bg-indigo-50 text-indigo-900">Total Price</td>
                      <td colSpan="3" className="border border-gray-300 p-2 font-bold bg-indigo-50 text-indigo-900 text-base">
                        MAD {booking.bookingDetails?.totalPrice}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Terms */}
              <div className="mb-12">
                <h3 className="text-sm font-bold text-gray-800 uppercase border-b border-gray-200 pb-2 mb-3">Terms & Conditions</h3>
                <ul className="list-disc pl-5 text-xs text-gray-600 space-y-2 text-justify">
                  <li>The Lessee agrees to return the vehicle in the same condition as received, ordinary wear and tear excepted.</li>
                  <li>The vehicle must be returned on the agreed drop-off date and time. Late returns may be subject to additional fees.</li>
                  <li>The Lessee is responsible for all traffic violations, tolls, and parking fines incurred during the rental period.</li>
                  <li>The vehicle shall not be used for illegal purposes, racing, or driven by unauthorized persons.</li>
                  <li>In case of an accident or breakdown, the Lessee must notify the Lessor immediately and not abandon the vehicle.</li>
                </ul>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-16 mt-auto">
                <div className="text-center">
                  <p className="text-sm font-bold text-gray-800 mb-12">BouziCars (Authorized Signature)</p>
                  <div className="relative inline-block">
                    <div className="border-b border-gray-400 w-48 mx-auto"></div>
                    {/* Stamp/Signature simulation */}
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-70 rotate-[-15deg] pointer-events-none">
                      <div className="border-4 border-indigo-600 rounded-full w-24 h-24 flex items-center justify-center p-1">
                        <div className="border border-indigo-600 rounded-full w-full h-full flex flex-col items-center justify-center text-indigo-600">
                          <span className="text-[10px] font-black uppercase">Approved</span>
                          <span className="text-[8px] font-bold">BouziCars</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Date: {new Date().toLocaleDateString("en-GB")}</p>
                </div>
                
                <div className="text-center">
                  <p className="text-sm font-bold text-gray-800 mb-12">Lessee (Renter Signature)</p>
                  <div className="border-b border-gray-400 w-48 mx-auto"></div>
                  <p className="text-xs text-gray-500 mt-2">Sign here</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
