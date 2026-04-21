import React, { useEffect, useState } from 'react';
import Navbar from '../../components/common/Navbar';
import api from '../../utils/api';
import toast from 'react-hot-toast';

function AdminLayout({ children, active }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <aside style={{ width: 200, background: 'var(--bg-card)', borderRight: '1px solid var(--border)', padding: '24px 12px', flexShrink: 0, minHeight: 'calc(100vh - 61px)' }} className="hide-mobile">
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.8px', padding: '0 10px', marginBottom: 12 }}>Admin</p>
          {[{ to: '/admin', label: 'Dashboard', icon: '📊' }, { to: '/admin/users', label: 'Users', icon: '👥' }, { to: '/admin/providers', label: 'Providers', icon: '🔧' }].map(l => (
            <a key={l.to} href={l.to} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
              borderRadius: 8, fontSize: 14, fontWeight: 500, marginBottom: 2,
              color: active === l.to ? 'var(--accent)' : 'var(--text-2)',
              background: active === l.to ? 'var(--accent-lt)' : 'transparent',
              textDecoration: 'none',
            }}><span>{l.icon}</span>{l.label}</a>
          ))}
        </aside>
        <main style={{ flex: 1, padding: '28px 24px' }}>{children}</main>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get('/admin/stats').then(({ data }) => setStats(data.stats)).catch(() => {}); }, []);

  return (
    <AdminLayout active="/admin">
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 24 }}>Dashboard</h1>
      <div className="grid-4" style={{ marginBottom: 32 }}>
        {[
          { label: 'Users',     value: stats?.users     ?? '—', icon: '👥' },
          { label: 'Providers', value: stats?.providers  ?? '—', icon: '🔧' },
          { label: 'Bookings',  value: stats?.bookings  ?? '—', icon: '📋' },
          { label: 'Revenue',   value: stats ? `₹${stats.revenue.toLocaleString()}` : '—', icon: '💰' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
            <div style={{ fontSize: 26, marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {[{ to: '/admin/providers', icon: '🔧', title: 'Verify Providers', desc: 'Review and approve KYC submissions from professionals.', action: 'Manage providers' },
          { to: '/admin/users',     icon: '👥', title: 'Manage Users',     desc: 'View and manage all registered users on the platform.', action: 'Manage users' }].map(c => (
          <a key={c.to} href={c.to} style={{ display: 'block', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', textDecoration: 'none', transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{c.icon}</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 6 }}>{c.title}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>{c.desc}</p>
            <span style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500 }}>{c.action} →</span>
          </a>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/admin/users').then(({ data }) => setUsers(data.users || [])).finally(() => setLoading(false)); }, []);

  const toggle = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u._id === id ? data.user : u));
      toast.success(data.user.isActive ? 'User activated' : 'User deactivated');
    } catch { toast.error('Failed'); }
  };

  const shown = users.filter(u => !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout active="/admin/users">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 16, flexWrap: 'wrap' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>Users</h1>
        <input className="input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…" style={{ maxWidth: 300 }} />
      </div>
      {loading ? <div className="skel" style={{ height: 300 }} /> : (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-alt)' }}>
                  {['Name', 'Email', 'Phone', 'Role', 'City', 'Status', ''].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((u, i) => (
                  <tr key={u._id} style={{ borderTop: '1px solid var(--border)', background: i % 2 === 0 ? 'var(--bg-card)' : 'var(--cream)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar av-sm">{u.name?.charAt(0)}</div>
                        <span style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-2)' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-2)' }}>{u.phone}</td>
                    <td style={{ padding: '12px 16px' }}><span className="badge badge-green">{u.role}</span></td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-2)' }}>{u.city || '—'}</td>
                    <td style={{ padding: '12px 16px' }}><span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => toggle(u._id)} className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-outline'}`}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shown.length === 0 && <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-2)' }}>No users found.</div>}
        </div>
      )}
    </AdminLayout>
  );
}

export function AdminProviders() {
  const [providers, setProviders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/admin/providers').then(({ data }) => setProviders(data.providers || [])).finally(() => setLoading(false)); }, []);

  const updateKyc = async (id, status) => {
    try {
      await api.patch(`/admin/providers/${id}/kyc`, { status });
      setProviders(prev => prev.map(p => p._id === id ? { ...p, kycStatus: status } : p));
      toast.success(`Provider ${status}`);
    } catch { toast.error('Failed'); }
  };

  const shown = filter === 'all' ? providers : providers.filter(p => p.kycStatus === filter);
  const KYC_BADGE = { pending: 'badge-amber', verified: 'badge-green', rejected: 'badge-red' };

  return (
    <AdminLayout active="/admin/providers">
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 20 }}>Providers</h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['all', 'pending', 'verified', 'rejected'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 15px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer',
            border: `1.5px solid ${filter === f ? 'var(--accent)' : 'var(--border)'}`,
            background: filter === f ? 'var(--accent)' : 'transparent',
            color: filter === f ? '#fff' : 'var(--text-2)',
            textTransform: 'capitalize',
          }}>{f}</button>
        ))}
      </div>
      {loading ? <div className="skel" style={{ height: 200 }} /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {shown.map(p => (
            <div key={p._id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 14, flex: 1 }}>
                  <div className="avatar av-md">{p.userId?.name?.charAt(0)}</div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: 15 }}>{p.userId?.name}</span>
                      <span className={`badge ${KYC_BADGE[p.kycStatus] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>{p.kycStatus}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 2 }}>{p.userId?.email} · {p.userId?.phone}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-2)' }}>{p.category} · {p.city} · ⭐ {p.rating} · {p.totalJobs} jobs</p>
                    {p.skills?.length > 0 && (
                      <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                        {p.skills.map(s => <span key={s} className="badge badge-gray" style={{ fontSize: 11 }}>{s}</span>)}
                      </div>
                    )}
                  </div>
                </div>
                {p.kycStatus === 'pending' && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => updateKyc(p._id, 'verified')} className="btn btn-primary btn-sm">✓ Verify</button>
                    <button onClick={() => updateKyc(p._id, 'rejected')} className="btn btn-danger btn-sm">✗ Reject</button>
                  </div>
                )}
                {p.kycStatus === 'verified' && <span style={{ fontSize: 13, color: 'var(--success)', fontWeight: 500 }}>✓ Verified</span>}
              </div>
            </div>
          ))}
          {shown.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-2)' }}>No providers found.</div>}
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminDashboard;
