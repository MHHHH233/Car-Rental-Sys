import { useState, useEffect } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { adminReservationService } from '../../services/api';
import { formatDate, formatPrice, getApiError } from '../../utils/helpers';
import { StatusBadge, Button, EmptyState } from '../../components/common';
import { RESERVATION_STATUS } from '../../constants';
import { useDebounce } from '../../hooks';
import { toast } from 'react-toastify';

const STATUS_OPTIONS = Object.values(RESERVATION_STATUS);

const tableHeaderStyle = {
  padding: '0.75rem 1rem',
  fontSize: '0.6875rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  color: '#94a3b8',
  borderBottom: '1px solid #f1f5f9',
  whiteSpace: 'nowrap',
};

const tableCellStyle = {
  padding: '0.875rem 1rem',
  fontSize: '0.875rem',
  borderBottom: '1px solid #f8fafc',
};

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const q = useDebounce(search, 300);

  const fetchData = () => {
    setLoading(true);
    adminReservationService.getAll()
      .then(r => setReservations(r.data.data || []))
      .finally(() => setLoading(false));
  };
  useEffect(fetchData, []);

  const filtered = reservations.filter(r => {
    const matchSearch = !q || r.fullname?.toLowerCase().includes(q.toLowerCase()) || String(r.id).includes(q);
    const matchStatus = !filterStatus || r.orderStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const updateStatus = async (id, status) => {
    try {
      await adminReservationService.updateStatus(id, status);
      toast.success(`Status updated to ${status}`);
      fetchData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 relative min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by name or ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10 text-sm"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="input-field w-auto text-sm"
          style={{ minWidth: '140px' }}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <Button variant="secondary" size="sm" onClick={fetchData}>
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-14 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No reservations found" />
      ) : (
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr style={{ background: '#fafafa' }}>
                  {['ID', 'Customer', 'Dates', 'City', 'Total', 'Status', 'Actions'].map(h => (
                    <th key={h} style={tableHeaderStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr
                    key={r.id}
                    style={{ transition: 'background 0.15s' }}
                    onMouseOver={e => { e.currentTarget.style.background = '#fafafa'; }}
                    onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <td style={{ ...tableCellStyle, fontWeight: 700, color: '#0f172a' }}>#{r.id}</td>
                    <td style={{ ...tableCellStyle, color: '#334155', fontWeight: 500 }}>{r.fullname}</td>
                    <td style={{ ...tableCellStyle, fontSize: '0.75rem', color: '#64748b' }}>
                      {formatDate(r.dateDebut)} → {formatDate(r.dateFin)}
                    </td>
                    <td style={{ ...tableCellStyle, color: '#64748b' }}>{r.ville || '—'}</td>
                    <td style={{ ...tableCellStyle, fontWeight: 700, color: '#2563eb' }}>
                      {r.totalPrice ? formatPrice(r.totalPrice) : '—'}
                    </td>
                    <td style={tableCellStyle}><StatusBadge status={r.orderStatus} /></td>
                    <td style={tableCellStyle}>
                      <select
                        value={r.orderStatus}
                        onChange={e => updateStatus(r.id, e.target.value)}
                        className="input-field py-1.5 px-2 text-xs"
                        style={{ width: '130px', padding: '0.375rem 0.625rem' }}
                      >
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3" style={{ borderTop: '1px solid #f1f5f9' }}>
            <p className="text-xs font-medium" style={{ color: '#94a3b8' }}>
              Showing {filtered.length} of {reservations.length} reservations
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
