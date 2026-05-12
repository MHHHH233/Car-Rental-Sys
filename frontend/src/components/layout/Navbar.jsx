import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, Bell, User, LogOut, LayoutDashboard, Shield, ChevronDown, Car } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import { useScrollPosition, useClickOutside } from '../../hooks';
import { NAV_ITEMS } from '../../constants';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { unreadCount, fetchNotifications } = useNotifications();
  const scrollY = useScrollPosition();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useClickOutside(profileRef, () => setProfileOpen(false));
  useEffect(() => { if (isAuthenticated) fetchNotifications(); }, [isAuthenticated]);
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const scrolled = scrollY > 10;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass-nav' : 'bg-transparent'}`}
    >
      <div className="container-wide h-[68px] flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#2563eb' }}>
            <Car className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold" style={{ color: scrolled ? 'var(--text-main)' : '#ffffff' }}>
            Bouzi<span style={{ color: '#2563eb' }}>Cars</span>
          </span>
        </Link>

        {/* Desktop Nav links */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : scrolled
                      ? 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Right side */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              scrolled ? 'hover:bg-neutral-100 text-neutral-500' : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              {/* Notifications */}
              <Link
                to="/dashboard/notifications"
                className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  scrolled ? 'hover:bg-neutral-100 text-neutral-500' : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                )}
              </Link>

              {/* Profile dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl transition-all"
                  style={{
                    background: scrolled ? 'var(--bg-secondary)' : 'rgba(255,255,255,0.12)',
                    border: scrolled ? '1px solid var(--border-subtle)' : '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0" style={{ background: '#2563eb' }}>
                    {user?.fullname?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold max-w-[80px] truncate" style={{ color: scrolled ? 'var(--text-main)' : '#ffffff' }}>
                    {user?.fullname?.split(' ')[0]}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${profileOpen ? 'rotate-180' : ''}`} style={{ color: scrolled ? 'var(--text-ghost)' : 'rgba(255,255,255,0.6)' }} />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl overflow-hidden"
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', boxShadow: '0 16px 48px rgba(0,0,0,0.14)' }}
                    >
                      <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)' }}>
                        <p className="text-sm font-bold" style={{ color: 'var(--text-main)' }}>{user?.fullname}</p>
                        <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-ghost)' }}>{user?.email}</p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        {[
                          { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
                          { label: 'My Profile', path: '/dashboard/profile', icon: User },
                          ...(isAdmin ? [{ label: 'Admin Panel', path: '/admin', icon: Shield }] : []),
                        ].map(item => (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-primary-50 hover:text-primary-700"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <item.icon className="w-4 h-4 flex-shrink-0" /> {item.label}
                          </Link>
                        ))}
                      </div>
                      <div className="p-1.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        <button
                          onClick={() => { logout(); navigate('/'); setProfileOpen(false); }}
                          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
                        >
                          <LogOut className="w-4 h-4 flex-shrink-0" /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{ color: scrolled ? 'var(--text-main)' : '#ffffff' }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-base btn-primary text-sm px-5 py-2.5"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center transition-all"
          style={{ color: scrolled ? 'var(--text-main)' : '#ffffff', background: scrolled ? 'transparent' : 'rgba(255,255,255,0.1)' }}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden"
            style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border-subtle)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
          >
            <div className="container-wide py-5 space-y-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center px-4 py-3 rounded-xl text-base font-semibold transition-all hover:bg-primary-50 hover:text-primary-700"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-4 mt-3 space-y-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                {!isAuthenticated ? (
                  <>
                    <Link to="/login" className="flex items-center justify-center w-full py-3 rounded-xl font-semibold border transition-all hover:bg-neutral-50" style={{ color: 'var(--text-main)', borderColor: 'var(--border-strong)' }}>
                      Sign In
                    </Link>
                    <Link to="/register" className="flex items-center justify-center w-full py-3 rounded-xl font-semibold bg-primary-600 text-white hover:bg-primary-700 transition-all">
                      Get Started
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/dashboard" className="flex items-center gap-2 px-4 py-3 rounded-xl font-semibold hover:bg-primary-50 hover:text-primary-700 transition-all" style={{ color: 'var(--text-secondary)' }}>
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-2 w-full px-4 py-3 rounded-xl font-semibold text-red-600 hover:bg-red-50 transition-all">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </>
                )}
                <button onClick={toggleTheme} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all" style={{ color: 'var(--text-muted)' }}>
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
