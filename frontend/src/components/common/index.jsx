import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Inbox, AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { modalOverlay, modalContent } from '../../animations/variants';

/* ─── Button ─── */
export function Button({ children, variant = 'primary', size = 'md', loading, disabled, className, ...props }) {
  const base = 'btn-base disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';

  const variants = {
    primary:   'btn-primary',
    secondary: 'btn-secondary',
    ghost:     'ghost-btn',
    accent:    'bg-accent-600 text-white hover:bg-accent-700',
    danger:    'bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white hover:border-red-600',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <button
      className={cn(base, variants[variant] || variants.primary, sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
    </button>
  );
}

/* ─── Modal ─── */
export function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            {...modalOverlay}
            className="absolute inset-0"
            style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={onClose}
          />
          <motion.div
            {...modalContent}
            className={`relative ${maxWidth} w-full rounded-2xl overflow-hidden`}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', boxShadow: '0 25px 60px rgba(0,0,0,0.18)' }}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <h3 className="text-lg font-bold" style={{ color: 'var(--text-main)' }}>{title}</h3>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:bg-neutral-100"
                  style={{ color: 'var(--text-ghost)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ─── Stat Card ─── */
export function StatCard({ label, value, icon: Icon, trend }) {
  return (
    <div className="card p-6 group">
      <div className="flex items-start justify-between mb-5">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-all group-hover:scale-105" style={{ background: '#eff6ff' }}>
          <Icon className="w-5 h-5" style={{ color: '#2563eb' }} />
        </div>
        {trend != null && (
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${trend > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold tracking-tight mb-1" style={{ color: 'var(--text-main)' }}>{value}</p>
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-ghost)' }}>{label}</p>
    </div>
  );
}

/* ─── Section Header ─── */
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight mb-2" style={{ color: 'var(--text-main)' }}>{title}</h2>
        {subtitle && <p className="text-base font-medium" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

/* ─── Skeleton ─── */
export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} />;
}

/* ─── Card Skeleton ─── */
export function CardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton h-52 w-full rounded-none" />
      <div className="p-5 space-y-3">
        <div className="flex justify-between">
          <div className="skeleton h-5 w-2/5" />
          <div className="skeleton h-5 w-1/4" />
        </div>
        <div className="skeleton h-4 w-3/5" />
        <div className="skeleton h-4 w-2/5" />
        <div className="skeleton h-10 w-full mt-2" />
      </div>
    </div>
  );
}

/* ─── Loading Screen ─── */
export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center" style={{ background: 'var(--bg-app)' }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="mb-5"
      >
        <Loader2 className="w-10 h-10" style={{ color: '#2563eb' }} />
      </motion.div>
      <p className="text-sm font-semibold uppercase tracking-widest" style={{ color: 'var(--text-ghost)' }}>Loading…</p>
    </div>
  );
}

/* ─── Empty State ─── */
export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description = '' }) {
  return (
    <div className="card p-16 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: '#f1f5f9' }}>
        <Icon className="w-8 h-8" style={{ color: '#94a3b8' }} />
      </div>
      <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>{title}</h3>
      {description && <p className="text-sm max-w-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{description}</p>}
    </div>
  );
}

/* ─── Status Badge ─── */
export function StatusBadge({ status }) {
  const map = {
    PENDING:   'badge badge-pending',
    CONFIRMED: 'badge badge-confirmed',
    ACTIVE:    'badge badge-active',
    COMPLETED: 'badge badge-completed',
    CANCELLED: 'badge badge-cancelled',
  };
  return <span className={map[status] || map.PENDING}>{status}</span>;
}

/* ─── Alert ─── */
export function Alert({ type = 'info', message }) {
  const map = {
    info:    { bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', Icon: AlertTriangle },
    success: { bg: '#f0fdf4', border: '#bbf7d0', text: '#166534', Icon: CheckCircle },
    error:   { bg: '#fef2f2', border: '#fecaca', text: '#991b1b', Icon: AlertTriangle },
  };
  const c = map[type] || map.info;
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border text-sm font-medium" style={{ background: c.bg, borderColor: c.border, color: c.text }}>
      <c.Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}
