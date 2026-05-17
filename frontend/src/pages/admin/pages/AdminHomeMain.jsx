import { useEffect, useState } from "react";
import { LineChart, Button } from "../components";
import { MdOutlineSupervisorAccount, MdPendingActions } from "react-icons/md";
import { FiBarChart } from "react-icons/fi";
import { FaCarSide } from "react-icons/fa";

const AdminHomeMain = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    activeReservations: 0,
    totalUsers: 0,
    carAvailabilityRatePercentage: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
        const res = await fetch(`${BASE_URL}/api/admin/statistics`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (data.success && data.data) {
          setStats({
            totalRevenue: data.data.totalRevenue || 0,
            activeReservations: data.data.activeReservations || 0,
            totalUsers: data.data.totalUsers || 0,
            carAvailabilityRatePercentage: data.data.carAvailabilityRatePercentage || 0,
          });
        }
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      }
    };
    fetchStats();
  }, []);

  const dynamicData = [
    {
      icon: <MdOutlineSupervisorAccount />,
      amount: stats.totalUsers,
      title: 'Total Users',
      iconColor: '#03C9D7',
      iconBg: '#E5FAFB',
    },
    {
      icon: <MdPendingActions />,
      amount: stats.activeReservations,
      title: 'Active Bookings',
      iconColor: 'rgb(255, 244, 229)',
      iconBg: 'rgb(254, 201, 15)',
    },
    {
      icon: <FiBarChart />,
      amount: `₹${stats.totalRevenue.toLocaleString()}`,
      title: 'Total Revenue',
      iconColor: 'rgb(228, 106, 118)',
      iconBg: 'rgb(255, 244, 229)',
    },
    {
      icon: <FaCarSide />,
      amount: `${Math.round(stats.carAvailabilityRatePercentage)}%`,
      title: 'Fleet Availability',
      iconColor: 'rgb(0, 194, 146)',
      iconBg: 'rgb(235, 250, 242)',
    },
  ];

  return (
    <div className="mt-12 ">
      {/* hero - productsIncome */}
      <div className="flex flex-wrap lg:flex-nowrap justify-center items-center lg:items-start">
        <div className=" dark:text-gray-200 dark:bg-secondary-dark-bg h-44 rounded-xl w-full lg:w-80 xl:w-full 2xl:w-80 p-8 pt-9 m-3  bg-hero-pattern bg-no-repeat bg-cover   bg-slate-50 xl:h-[250px] 2xl:h-44">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-gray-400">Total Earnings</p>
              <p className="text-2xl text-black">₹{stats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>

          <div className="mt-6">
            <Button
              color="white"
              bgColor="blue"
              text="Download Report"
              borderRadius="10px"
              size="md"
            />
          </div>
        </div>

        <div className="flex m-3 flex-wrap  justify-center xl:justify-start  gap-1 items-center ">
          {dynamicData.map((item) => (
            <div
              key={item.title}
              className="bg-slate-50 dark:text-gray-200 dark:bg-secondary-dark-bg md:w-56 p-4 pt-6 rounded-2xl 2xl:h-44 shadow-sm"
            >
              <button
                type="button"
                style={{ color: item.iconColor, backgroundColor: item.iconBg }}
                className="text-2xl opacity-0.9 p-4 rounded-full"
              >
                {item.icon}
              </button>
              <p className="mt-3">
                <span className="text-lg font-semibold text-black">
                  {item.amount}
                </span>
              </p>
              <p className="text-sm text-gray-400 mt-1">{item.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* graphs */}
      <div className="flex gap-10 m-4 flex-wrap justify-center">
        <div className="bg-white dark:text-gray-200 dark:bg-secondary-dark-bg p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center gap-2">
            <p className="text-xl font-semibold">Recent Transactions</p>
          </div>
          <div className="mt-10 w-72 md:w-400">
            <div className="text-gray-500 italic text-sm py-10 text-center">Loading transactions...</div>
          </div>
          <div className="flex justify-between items-center mt-5 border-t border-gray-100 pt-4">
            <div className="mt-3">
              <Button
                color="white"
                bgColor="blue"
                text="View All"
                borderRadius="10px"
              />
            </div>
            <p className="text-gray-400 text-sm">{stats.activeReservations} Active Reservations</p>
          </div>
        </div>
        <div className="bg-white dark:text-gray-200 dark:bg-secondary-dark-bg p-6 rounded-2xl w-96 md:w-760 shadow-sm">
          <div className="flex justify-between items-center gap-2 mb-10">
            <p className="text-xl font-semibold">Sales Overview</p>
          </div>
          <div className="md:w-full overflow-auto">
            <LineChart />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHomeMain;
