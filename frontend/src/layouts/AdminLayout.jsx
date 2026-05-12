import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import AdminSidebar from '../components/layout/AdminSidebar';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const pageTitles = {
  '/admin':              'Analytics',
  '/admin/reservations': 'Reservations',
  '/admin/cars':         'Cars',
  '/admin/users':        'Users',
  '/admin/reviews':      'Reviews',
  '/admin/agencies':     'Agencies',
};

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Admin';

  return (
    <div className="min-h-screen" style={{ background: '#f1f5f9' }}>
      <AdminSidebar collapsed={collapsed} onCollapse={setCollapsed} />

      <motion.div
        initial={false}
        animate={{ marginLeft: collapsed ? 68 : 256 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="min-h-screen flex flex-col"
      >
        {/* Top bar */}
        <header
          className="sticky top-0 z-30 h-16 flex items-center justify-between px-8 flex-shrink-0"
          style={{
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid #e2e8f0',
            boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
          }}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Admin Panel</p>
            <h1 className="text-base font-bold" style={{ color: '#0f172a' }}>{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
              style={{ color: '#64748b' }}
              onMouseOver={e => { e.currentTarget.style.background = '#f1f5f9'; }}
              onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </motion.div>
    </div>
  );
}
