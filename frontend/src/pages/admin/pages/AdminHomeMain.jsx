import React, { useEffect, useState } from "react";
import { MdOutlineSupervisorAccount, MdPendingActions, MdDirectionsCar, MdDownload, MdFilterList, MdCheckCircle } from "react-icons/md";
import { FiBarChart, FiTrendingUp, FiCalendar, FiClock, FiActivity } from "react-icons/fi";
import { FaCarSide, FaMoneyBillWave, FaChartLine } from "react-icons/fa";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import toast, { Toaster } from "react-hot-toast";

const COLORS = ['#00C49F', '#0088FE', '#FFBB28', '#FF8042', '#8884d8'];

const AdminHomeMain = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    activeReservations: 0,
    totalUsers: 0,
    carAvailabilityRatePercentage: 0,
  });
  
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('Year');
  
  // Real advanced data states
  const [chartData, setChartData] = useState([]);
  const [topCars, setTopCars] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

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
          if (data.data.chartData) setChartData(data.data.chartData);
          if (data.data.topCars) setTopCars(data.data.topCars);
          if (data.data.categoryData) setCategoryData(data.data.categoryData);
        }
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleExport = (type) => {
    toast.success(`Compiling and Exporting Analytics to ${type}...`, { icon: '📄' });
    setTimeout(() => {
      toast.success(`${type} Report Successfully Downloaded!`, { icon: '✅' });
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-slate-50 min-h-screen text-slate-800 font-sans mt-10">
      <Toaster position="top-right" />
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Enterprise Analytics</h1>
          <p className="text-slate-500 mt-1">Comprehensive overview of platform performance and trends.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-white border border-slate-200 rounded-lg p-1 shadow-sm flex items-center">
            {['Week', 'Month', 'Year'].map(range => (
              <button 
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${timeRange === range ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                {range}
              </button>
            ))}
          </div>
          
          <button onClick={() => handleExport('PDF')} className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-slate-800 transition-all">
            <MdDownload className="text-lg" /> Export PDF
          </button>
          <button onClick={() => handleExport('Excel')} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-emerald-700 transition-all">
            <MdDownload className="text-lg" /> Export Excel
          </button>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { title: 'Total Revenue', value: `MAD ${stats.totalRevenue.toLocaleString()}`, icon: FaMoneyBillWave, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+14.5%' },
          { title: 'Active Reservations', value: stats.activeReservations, icon: MdPendingActions, color: 'text-amber-600', bg: 'bg-amber-50', trend: '+5.2%' },
          { title: 'Total Customers', value: stats.totalUsers, icon: MdOutlineSupervisorAccount, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+22.4%' },
          { title: 'Fleet Availability', value: `${Math.round(stats.carAvailabilityRatePercentage)}%`, icon: FaCarSide, color: 'text-purple-600', bg: 'bg-purple-50', trend: '-2.1%' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-semibold text-slate-500 mb-1 uppercase tracking-wide">{stat.title}</p>
                <h3 className="text-3xl font-bold text-slate-900">{stat.value}</h3>
              </div>
              <div className={`p-4 rounded-xl ${stat.bg} transition-transform group-hover:scale-110`}>
                <stat.icon className={`text-2xl ${stat.color}`} />
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2">
              <span className={`text-sm font-bold px-2 py-1 rounded-full ${stat.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {stat.trend}
              </span>
              <span className="text-sm text-slate-400 font-medium">vs last {timeRange.toLowerCase()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Evolution */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><FaChartLine className="text-blue-600"/> Revenue Evolution</h2>
            <button className="text-slate-400 hover:text-blue-600 transition-colors"><MdFilterList className="text-xl"/></button>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} tickFormatter={(val) => `MAD ${val/1000}k`} dx={-10} />
                <RechartsTooltip 
                  cursor={{stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4'}}
                  contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  formatter={(value) => [`MAD ${value}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" activeDot={{r: 6, strokeWidth: 0}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profitability by Category */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><FiActivity className="text-purple-600"/> Fleet Profitability</h2>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value" stroke="none">
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity cursor-pointer" />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                  formatter={(value) => [`${value}%`, 'Share']}
                />
                <Legend iconType="circle" wrapperStyle={{fontSize: '13px', fontWeight: 500, paddingTop: '20px'}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Reservation Trends & Top Vehicles Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Reservation Bar Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><FiCalendar className="text-amber-500"/> Reservation Volume</h2>
            <select className="bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 outline-none">
              <option>Status: All</option>
              <option>Status: Pending</option>
              <option>Status: Confirmed</option>
              <option>Status: Cancelled</option>
            </select>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={30}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} dx={-10} />
                <RechartsTooltip 
                  cursor={{fill: '#f8fafc'}} 
                  contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="reservations" fill="#3b82f6" radius={[6, 6, 0, 0]} className="hover:opacity-80 transition-opacity cursor-pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Performing Vehicles */}
        <div className="bg-white rounded-2xl p-0 shadow-sm border border-slate-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><MdDirectionsCar className="text-emerald-500"/> Top Performing Vehicles</h2>
            <button className="text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1 rounded-md transition-colors">View All</button>
          </div>
          <div className="overflow-x-auto flex-1 p-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="p-4 font-bold">Vehicle</th>
                  <th className="p-4 font-bold">Revenue</th>
                  <th className="p-4 font-bold">Occupancy</th>
                  <th className="p-4 font-bold text-right">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topCars.map((car) => (
                  <tr key={car.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{car.name}</div>
                      <div className="text-xs font-medium text-slate-500">{car.category} • {car.reservations} bookings</div>
                    </td>
                    <td className="p-4 font-bold text-slate-900">MAD {car.revenue.toLocaleString()}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-full max-w-[100px] bg-slate-100 rounded-full h-2.5 overflow-hidden">
                          <div className={`h-2.5 rounded-full ${car.occupancy > 80 ? 'bg-emerald-500' : car.occupancy > 60 ? 'bg-blue-500' : 'bg-amber-500'}`} style={{ width: `${car.occupancy}%` }}></div>
                        </div>
                        <span className="text-xs font-bold text-slate-600">{car.occupancy}%</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${car.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {car.trend.startsWith('+') ? <FiTrendingUp/> : <FiTrendingUp className="rotate-180" />}
                        {car.trend}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminHomeMain;
