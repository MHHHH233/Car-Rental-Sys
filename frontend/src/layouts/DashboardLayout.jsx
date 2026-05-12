import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, CalendarCheck, FileText, Award, Bell,
  UserCircle, LogOut,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';

const dashboardNav = [
  { label: 'Overview',      path: '/dashboard',               icon: LayoutDashboard, end: true },
  { label: 'Reservations',  path: '/dashboard/reservations',  icon: CalendarCheck },
  { label: 'Documents',     path: '/dashboard/documents',     icon: FileText },
  { label: 'Loyalty',       path: '/dashboard/loyalty',       icon: Award },
  { label: 'Notifications', path: '/dashboard/notifications', icon: Bell },
  { label: 'Profile',       path: '/dashboard/profile',       icon: UserCircle },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: '#f1f5f9' }}>
      <Navbar />
      <div className="container-wide" style={{ paddingTop: 'calc(68px + 2rem)', paddingBottom: '2rem' }}>
        <div className="flex gap-8">

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div
              className="sticky rounded-2xl overflow-hidden"
              style={{ top: 'calc(68px + 1.5rem)', background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}
            >
              {/* User info */}
              <div className="p-5" style={{ borderBottom: '1px solid #f1f5f9' }}>
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0"
                    style={{ background: '#2563eb' }}
                  >
                    {user?.fullname?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: '#0f172a' }}>{user?.fullname}</p>
                    <p className="text-xs truncate mt-0.5" style={{ color: '#94a3b8' }}>{user?.email}</p>
                  </div>
                </div>
              </div>

              {/* Nav items */}
              <nav className="p-2">
                {dashboardNav.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-0.5 ${
                        isActive ? '' : 'hover:bg-slate-50'
                      }`
                    }
                    style={({ isActive }) => ({
                      background: isActive ? '#eff6ff' : undefined,
                      color: isActive ? '#2563eb' : '#475569',
                    })}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              {/* Sign out */}
              <div className="p-2" style={{ borderTop: '1px solid #f1f5f9' }}>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-red-500 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4 flex-shrink-0" />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Mobile nav chips */}
          <div className="lg:hidden w-full mb-4">
            <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-hide">
              {dashboardNav.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0 ${
                      isActive ? '' : ''
                    }`
                  }
                  style={({ isActive }) => ({
                    background: isActive ? '#2563eb' : '#ffffff',
                    color: isActive ? '#ffffff' : '#475569',
                    border: isActive ? 'none' : '1px solid #e2e8f0',
                  })}
                >
                  <item.icon className="w-3.5 h-3.5 flex-shrink-0" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Content */}
          <motion.main
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1 min-w-0"
          >
            <Outlet />
          </motion.main>
        </div>
      </div>
    </div>
  );
}
