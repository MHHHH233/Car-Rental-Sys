import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, CalendarCheck, Users, Car, TrendingUp } from 'lucide-react';
import { adminStatsService } from '../../services/api';
import { formatPrice } from '../../utils/helpers';
import { Skeleton } from '../../components/common';
import { staggerContainer, staggerItem } from '../../animations/variants';

const statConfig = [
  { key: 'totalRevenue',               label: 'Total Revenue',        icon: DollarSign,    color: '#16a34a', bg: '#f0fdf4', format: v => formatPrice(v || 0) },
  { key: 'activeReservations',         label: 'Active Reservations',  icon: CalendarCheck, color: '#2563eb', bg: '#eff6ff', format: v => v || 0 },
  { key: 'totalUsers',                 label: 'Total Users',          icon: Users,         color: '#7c3aed', bg: '#f5f3ff', format: v => v || 0 },
  { key: 'carAvailabilityRatePercent', label: 'Car Availability',     icon: Car,           color: '#d97706', bg: '#fffbeb', format: v => `${(v || 0).toFixed(1)}%` },
];

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminStatsService.get()
      .then(r => setStats(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-black" style={{ color: '#0f172a' }}>Overview</h2>
        <p className="text-sm font-medium mt-1" style={{ color: '#64748b' }}>Key metrics at a glance</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {statConfig.map(({ key, label, icon: Icon, color, bg, format }) => (
            <motion.div
              key={key}
              variants={staggerItem}
              className="rounded-2xl p-6"
              style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
            >
              <div className="flex items-start justify-between mb-5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <TrendingUp className="w-4 h-4" style={{ color: '#94a3b8' }} />
              </div>
              <p className="text-2xl font-black" style={{ color: '#0f172a' }}>
                {format(stats?.[key])}
              </p>
              <p className="text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: '#94a3b8' }}>{label}</p>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Placeholder for charts */}
      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div
            className="rounded-2xl p-6"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', minHeight: '200px' }}
          >
            <p className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>Revenue Overview</p>
            <p className="text-xs" style={{ color: '#94a3b8' }}>Chart coming soon</p>
          </div>
          <div
            className="rounded-2xl p-6"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', minHeight: '200px' }}
          >
            <p className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>Reservations Trend</p>
            <p className="text-xs" style={{ color: '#94a3b8' }}>Chart coming soon</p>
          </div>
        </div>
      )}
    </div>
  );
}
