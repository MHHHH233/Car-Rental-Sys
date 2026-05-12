import { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, Trash2, RefreshCw } from 'lucide-react';
import { adminUserService } from '../../services/api';
import { Button, EmptyState } from '../../components/common';
import { useDebounce } from '../../hooks';
import { getApiError } from '../../utils/helpers';
import { toast } from 'react-toastify';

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

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const q = useDebounce(search, 300);

  const fetchData = () => {
    setLoading(true);
    adminUserService.getAll(1, 50).then(r => {
      const d = r.data.data;
      setUsers(Array.isArray(d) ? d : d?.content || []);
    }).finally(() => setLoading(false));
  };
  useEffect(fetchData, []);

  const filtered = users.filter(u => {
    if (!q) return true;
    const s = q.toLowerCase();
    return u.fullname?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s);
  });

  const toggleVerify = async (id, current) => {
    try {
      await adminUserService.verify(id, !current);
      toast.success('User verification updated');
      fetchData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user? This cannot be undone.')) return;
    try {
      await adminUserService.delete(id);
      toast.success('User deleted');
      fetchData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 relative min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10 text-sm"
          />
        </div>
        <Button variant="secondary" size="sm" onClick={fetchData}>
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-14 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr style={{ background: '#fafafa' }}>
                  {['ID', 'Name', 'Email', 'Role', 'Verified', 'Points', 'Actions'].map(h => (
                    <th key={h} style={tableHeaderStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr
                    key={u.id}
                    onMouseOver={e => { e.currentTarget.style.background = '#fafafa'; }}
                    onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}
                    style={{ transition: 'background 0.15s' }}
                  >
                    <td style={{ ...tableCellStyle, color: '#94a3b8', fontSize: '0.75rem' }}>{u.id}</td>
                    <td style={{ ...tableCellStyle, fontWeight: 600, color: '#0f172a' }}>{u.fullname}</td>
                    <td style={{ ...tableCellStyle, color: '#64748b' }}>{u.email}</td>
                    <td style={tableCellStyle}>
                      <span
                        className="badge"
                        style={{
                          background: u.role === 'ADMIN' ? '#fef3c7' : '#dbeafe',
                          color: u.role === 'ADMIN' ? '#92400e' : '#1e40af',
                          border: `1px solid ${u.role === 'ADMIN' ? '#fde68a' : '#bfdbfe'}`,
                        }}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td style={tableCellStyle}>
                      {u.isVerified
                        ? <CheckCircle className="w-4 h-4" style={{ color: '#16a34a' }} />
                        : <XCircle className="w-4 h-4" style={{ color: '#ef4444' }} />
                      }
                    </td>
                    <td style={{ ...tableCellStyle, color: '#475569', fontWeight: 500 }}>
                      {u.loyaltyPoints || 0}
                    </td>
                    <td style={tableCellStyle}>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => toggleVerify(u.id, u.isVerified)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                          style={{ color: '#2563eb' }}
                          onMouseOver={e => { e.currentTarget.style.background = '#eff6ff'; }}
                          onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}
                          title={u.isVerified ? 'Unverify' : 'Verify'}
                        >
                          {u.isVerified
                            ? <XCircle className="w-3.5 h-3.5" />
                            : <CheckCircle className="w-3.5 h-3.5" />
                          }
                        </button>
                        <button
                          onClick={() => deleteUser(u.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                          style={{ color: '#ef4444' }}
                          onMouseOver={e => { e.currentTarget.style.background = '#fef2f2'; }}
                          onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}
                          title="Delete user"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3" style={{ borderTop: '1px solid #f1f5f9' }}>
            <p className="text-xs font-medium" style={{ color: '#94a3b8' }}>
              {filtered.length} of {users.length} users
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
