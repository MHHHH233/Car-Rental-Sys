import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart3, CalendarCheck, Car, Users, Star, MapPin, ChevronLeft, LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const sidebarItems = [
  { label: 'Analytics',    path: '/admin',               icon: BarChart3,     end: true },
  { label: 'Reservations', path: '/admin/reservations',  icon: CalendarCheck  },
  { label: 'Cars',         path: '/admin/cars',           icon: Car            },
  { label: 'Users',        path: '/admin/users',          icon: Users          },
  { label: 'Reviews',      path: '/admin/reviews',        icon: Star           },
  { label: 'Agencies',     path: '/admin/agencies',       icon: MapPin         },
];

export default function AdminSidebar({ collapsed, onCollapse }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 256 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 bottom-0 z-40 flex flex-col overflow-hidden"
      style={{ background: '#0f172a', borderRight: '1px solid #1e293b' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between h-16 flex-shrink-0" style={{ padding: collapsed ? '0 0.875rem' : '0 1rem', borderBottom: '1px solid #1e293b' }}>
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#2563eb' }}>
              <Car className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-sm">BouziCars</span>
          </div>
        )}
        <button
          onClick={() => onCollapse(!collapsed)}
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
          style={{ color: '#64748b' }}
          onMouseOver={e => e.currentTarget.style.background = '#1e293b'}
          onMouseOut={e => e.currentTarget.style.background = 'transparent'}
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto" style={{ padding: collapsed ? '0.75rem 0.5rem' : '0.75rem 0.625rem' }}>
        <div className="space-y-0.5">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'admin-sidebar-link active' : 'admin-sidebar-link'
                }`
              }
              style={{ padding: collapsed ? '0.625rem 0.75rem' : '0.625rem 0.75rem' }}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer actions */}
      <div className="flex-shrink-0 space-y-0.5" style={{ padding: collapsed ? '0.75rem 0.5rem' : '0.75rem 0.625rem', borderTop: '1px solid #1e293b' }}>
        <button
          onClick={() => navigate('/')}
          className="admin-sidebar-link w-full"
          style={{ padding: '0.625rem 0.75rem' }}
        >
          <ArrowLeft className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Back to Site</span>}
        </button>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="flex items-center gap-3 w-full rounded-xl text-sm font-medium text-red-400 transition-all"
          style={{ padding: '0.625rem 0.75rem' }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
          onMouseOut={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </motion.aside>
  );
}
