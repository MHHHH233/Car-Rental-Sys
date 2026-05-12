import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarCheck, Award, Bell, FileText, ArrowRight, Car, Users, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { reservationService, loyaltyService } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { Skeleton } from '../../components/common';
import { staggerContainer, staggerItem } from '../../animations/variants';

const quickActions = [
  { label: 'Browse Cars',       path: '/cars',                      icon: Car,           color: '#2563eb', bg: '#eff6ff' },
  { label: 'My Reservations',   path: '/dashboard/reservations',    icon: CalendarCheck, color: '#16a34a', bg: '#f0fdf4' },
  { label: 'Upload Documents',  path: '/dashboard/documents',       icon: FileText,      color: '#9333ea', bg: '#faf5ff' },
  { label: 'View Rewards',      path: '/dashboard/loyalty',         icon: Award,         color: '#d97706', bg: '#fffbeb' },
];

export default function DashboardHome() {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const [reservations, setReservations] = useState([]);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([reservationService.getAll(), loyaltyService.getPoints()])
      .then(([resR, loyR]) => {
        setReservations(resR.data.data || []);
        setPoints(loyR.data.data?.totalPoints || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const active = reservations.filter(r => ['PENDING', 'CONFIRMED', 'ACTIVE'].includes(r.orderStatus)).length;
  const total  = reservations.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight" style={{ color: '#0f172a' }}>
          Welcome back, {user?.fullname?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm font-medium mt-1" style={{ color: '#64748b' }}>
          Manage your rentals, documents, and loyalty rewards all in one place.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Skeleton className="h-32 col-span-1 md:col-span-2 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 col-span-1 md:col-span-2 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {/* Active bookings — wide */}
          <motion.div
            variants={staggerItem}
            className="md:col-span-2 rounded-2xl p-6 flex flex-col justify-between"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: '#eff6ff' }}>
                <CalendarCheck className="w-5 h-5" style={{ color: '#2563eb' }} />
              </div>
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-lg"
                style={{ background: '#f0fdf4', color: '#16a34a' }}
              >
                {active} active
              </span>
            </div>
            <div>
              <p className="text-3xl font-black" style={{ color: '#0f172a' }}>{total}</p>
              <p className="text-sm font-medium mt-0.5" style={{ color: '#64748b' }}>Total Reservations</p>
            </div>
            <Link
              to="/dashboard/reservations"
              className="flex items-center gap-2 text-xs font-bold mt-5 transition-all hover:gap-3"
              style={{ color: '#2563eb' }}
            >
              View All Reservations <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          {/* Loyalty points */}
          <motion.div
            variants={staggerItem}
            className="rounded-2xl p-6 flex flex-col justify-between"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: '#fffbeb' }}>
              <Award className="w-5 h-5" style={{ color: '#d97706' }} />
            </div>
            <div>
              <p className="text-3xl font-black" style={{ color: '#0f172a' }}>{points}</p>
              <p className="text-sm font-medium mt-0.5" style={{ color: '#64748b' }}>Loyalty Points</p>
            </div>
            <Link
              to="/dashboard/loyalty"
              className="flex items-center gap-2 text-xs font-bold mt-5 transition-all hover:gap-3"
              style={{ color: '#d97706' }}
            >
              View Rewards <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          {/* Notifications */}
          <motion.div
            variants={staggerItem}
            className="rounded-2xl p-6 flex flex-col justify-between"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: '#eff6ff' }}>
              <Bell className="w-5 h-5" style={{ color: '#2563eb' }} />
            </div>
            <div>
              <p className="text-3xl font-black" style={{ color: '#0f172a' }}>{unreadCount}</p>
              <p className="text-sm font-medium mt-0.5" style={{ color: '#64748b' }}>Unread Notifications</p>
            </div>
            <Link
              to="/dashboard/notifications"
              className="flex items-center gap-2 text-xs font-bold mt-5 transition-all hover:gap-3"
              style={{ color: '#2563eb' }}
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          {/* Quick Actions — wide */}
          <motion.div
            variants={staggerItem}
            className="md:col-span-2 rounded-2xl p-6"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <p className="text-sm font-bold mb-5" style={{ color: '#0f172a' }}>Quick Actions</p>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map(a => (
                <Link
                  key={a.path}
                  to={a.path}
                  className="flex items-center gap-3 p-3.5 rounded-xl transition-all group"
                  style={{ background: a.bg, border: `1px solid ${a.bg}` }}
                  onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseOut={e => { e.currentTarget.style.transform = 'none'; }}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(255,255,255,0.8)' }}>
                    <a.icon className="w-4 h-4" style={{ color: a.color }} />
                  </div>
                  <span className="text-xs font-bold" style={{ color: a.color }}>{a.label}</span>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Help card */}
          <motion.div
            variants={staggerItem}
            className="rounded-2xl p-6 flex flex-col justify-between"
            style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%)', border: 'none' }}
          >
            <div>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(37,99,235,0.3)' }}>
                <Users className="w-5 h-5" style={{ color: '#60a5fa' }} />
              </div>
              <p className="text-base font-bold text-white mb-2">Need Help?</p>
              <p className="text-xs leading-relaxed" style={{ color: '#94a3b8' }}>
                Our premium support team is available 24/7 for assistance with bookings and enquiries.
              </p>
            </div>
            <Link
              to="/contact"
              className="mt-6 flex items-center gap-1.5 text-xs font-bold transition-all hover:gap-3"
              style={{ color: '#60a5fa' }}
            >
              Contact Support <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
