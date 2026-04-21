import React, { useEffect, useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const STATUS_BADGE = {
  pending:     { label: 'Pending',     cls: 'badge-amber' },
  accepted:    { label: 'Accepted',    cls: 'badge-blue' },
  in_progress: { label: 'In Progress', cls: 'badge-blue' },
  completed:   { label: 'Completed',   cls: 'badge-green' },
  cancelled:   { label: 'Cancelled',   cls: 'badge-red' },
};

const NEXT_STATUS = {
  pending:     { label: 'Accept',    next: 'accepted' },
  accepted:    { label: 'Start job', next: 'in_progress' },
  in_progress: { label: 'Complete',  next: 'completed' },
};

function ProviderLayout({ children, active }) {
  return (
    <div className="page">
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <aside style={{ width: 200, background: 'var(--bg-card)', borderRight: '1px solid var(--border)', padding: '24px 12px', flexShrink: 0, minHeight: 'calc(100vh - 61px)' }} className="hide-mobile">
          {[{ to: '/provider', label: 'Dashboard', icon: '📊' }, { to: '/provider/jobs', label: 'Jobs', icon: '📋' }, { to: '/provider/profile', label: 'Profile', icon: '👤' }].map(l => (
            <a key={l.to} href={l.to} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
              borderRadius: 8, fontSize: 14, fontWeight: 500, marginBottom: 2,
              color: active === l.to ? 'var(--accent)' : 'var(--text-2)',
              background: active === l.to ? 'var(--accent-lt)' : 'transparent',
              textDecoration: 'none',
            }}><span>{l.icon}</span>{l.label}</a>
          ))}
        </aside>
        <main style={{ flex: 1, padding: '28px 24px', overflow: 'auto' }}>{children}</main>
      </div>
    </div>
  );
}

export function ProviderDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ provider: null, bookings: [] });
  const [loading, setLoading] = useState(true);
  const [whatsappNotif, setWhatsappNotif] = useState(null);

  useEffect(() => {
    api.get('/providers/me/stats').then(({ data: d }) => setData(d)).finally(() => setLoading(false));
  }, []);

  const toggle = async () => {
    try {
      const { data: d } = await api.patch('/providers/toggle');
      setData(prev => ({ ...prev, provider: { ...prev.provider, isAvailable: d.isAvailable } }));
      toast.success(d.isAvailable ? 'You are now online' : 'You are now offline');
    } catch { toast.error('Failed'); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      const updatedBookings = data.bookings.map(b => b._id === id ? { ...b, status } : b);
      setData(prev => ({ ...prev, bookings: updatedBookings }));
      toast.success('Status updated');

      if (status === 'accepted') {
        const booking = updatedBookings.find(b => b._id === id);
        setWhatsappNotif(booking);
      }
    } catch { toast.error('Failed'); }
  };

  const updateMyLocation = (isSilent = false) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          await api.patch('/providers/location', { lat, lng });
          if (!isSilent) toast.success('Location updated live!');
        } catch { if (!isSilent) toast.error('Failed to update live location'); }
      }, () => {
        if (!isSilent) toast.error('Location permission denied');
      }, { enableHighAccuracy: true });
    }
  };

  const p = data.provider;
  const pending = data.bookings.filter(b => b.status === 'pending').length;

  return (
    <ProviderLayout active="/provider">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 2 }}>Hi, {user?.name?.split(' ')[0]} 👋</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 14 }}>Here's your activity overview</p>
        </div>
        {p && (
          <button onClick={toggle} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px',
            borderRadius: 40, border: '1.5px solid var(--border)', background: 'var(--bg-card)',
            cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font-body)', fontWeight: 500,
          }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.isAvailable ? 'var(--success)' : 'var(--text-3)', boxShadow: p.isAvailable ? '0 0 0 3px rgba(45,106,79,0.2)' : 'none' }} />
            {p.isAvailable ? 'Online' : 'Offline'}
          </button>
        )}
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[1,2,3,4].map(i => <div key={i} className="skel" style={{ height: 90 }} />)}
        </div>
      ) : (
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            { label: 'Total jobs',  value: p?.totalJobs || 0,    icon: '✅' },
            { label: 'Earnings',    value: `₹${(p?.earnings || 0).toLocaleString()}`, icon: '💰' },
            { label: 'Rating',      value: `${p?.rating || 0} ★`, icon: '⭐' },
            { label: 'Pending',     value: pending,               icon: '⏳' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px 20px' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, marginBottom: 2 }}>{s.value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Recent jobs */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>Recent jobs</h3>
        </div>
        {data.bookings.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-2)' }}>No jobs yet — go online to start receiving bookings.</div>
        ) : data.bookings.slice(0, 5).map(b => {
          const sb = STATUS_BADGE[b.status] || { label: b.status, cls: 'badge-gray' };
          const ns = NEXT_STATUS[b.status];
          return (
            <div key={b._id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <span style={{ fontWeight: 600, fontSize: 14, textTransform: 'capitalize' }}>{b.category}</span>
                  <span className={`badge ${sb.cls}`}>{sb.label}</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-2)' }}>{b.userId?.name} · #{b.bookingId}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-3)', display: 'block', textTransform: 'uppercase' }}>Payout</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>
                    ₹{b.amount || (b.hours * 250 * (b.isUrgent ? 1.5 : 1))}
                  </span>
                  {(!b.amount || b.amount === 0) && (
                    <span style={{ fontSize: 10, color: 'var(--text-3)', display: 'block', marginTop: 2 }}>
                      ({b.hours}h × ₹250)
                    </span>
                  )}
                </div>
                {ns && b.status !== 'cancelled' && (
                  <button onClick={() => updateStatus(b._id, ns.next)} className="btn btn-primary btn-sm">{ns.label}</button>
                )}
                {b.status === 'pending' && (
                  <button onClick={() => updateStatus(b._id, 'cancelled')} className="btn btn-ghost btn-sm">Decline</button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* WhatsApp Notif Simulation */}
      {whatsappNotif && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
          width: 320, background: '#fff', borderRadius: 16, border: '1px solid #ddd',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden',
          animation: 'slideUp 0.3s ease-out'
        }}>
          <div style={{ background: '#25D366', color: '#fff', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>💬</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>WhatsApp Notification</span>
            <button onClick={() => setWhatsappNotif(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18 }}>×</button>
          </div>
          <div style={{ padding: 16 }}>
            <p style={{ fontSize: 14, margin: '0 0 12px' }}>
              <strong>New Service Accepted!</strong><br />
              A message has been sent to <strong>{whatsappNotif.userId?.name}</strong>.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button 
                onClick={() => {
                  const url = `https://wa.me/91${whatsappNotif.userId?.phone}?text=Hi ${whatsappNotif.userId?.name}, I have accepted your HelpHive booking for ${whatsappNotif.category}. I will be there shortly!`;
                  window.open(url, '_blank');
                  setWhatsappNotif(null);
                }}
                className="btn btn-sm" 
                style={{ flex: 1, background: '#25D366', color: '#fff', border: 'none' }}
              >
                Open WhatsApp
              </button>
              <button onClick={() => setWhatsappNotif(null)} className="btn btn-ghost btn-sm" style={{ flex: 1 }}>Dismiss</button>
            </div>
          </div>
        </div>
      )}
    </ProviderLayout>
  );
}

export function ProviderJobs() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter]     = useState('all');
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/bookings/my').then(({ data }) => setBookings(data.bookings || [])).finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status } : b));
      toast.success('Updated');
    } catch { toast.error('Failed'); }
  };

  const shown = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  return (
    <ProviderLayout active="/provider/jobs">
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 20 }}>All Jobs</h1>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {['all', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer',
            border: `1.5px solid ${filter === f ? 'var(--accent)' : 'var(--border)'}`,
            background: filter === f ? 'var(--accent)' : 'transparent',
            color: filter === f ? '#fff' : 'var(--text-2)',
          }}>{f.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</button>
        ))}
      </div>
      {loading ? <div className="skel" style={{ height: 200 }} /> :
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {shown.map(b => {
            const sb = STATUS_BADGE[b.status] || { label: b.status, cls: 'badge-gray' };
            const ns = NEXT_STATUS[b.status];
            return (
              <div key={b._id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{b.category}</span>
                      <span className={`badge ${sb.cls}`}>{sb.label}</span>
                      {b.isUrgent && <span className="badge badge-red">Urgent</span>}
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-2)' }}>{b.userId?.name} · {b.userId?.phone}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-2)' }}>📍 {b.address}, {b.city}</p>
                    {b.description && <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 2 }}>{b.description}</p>}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 18, color: 'var(--accent)', marginBottom: 8 }}>₹{b.amount}</div>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      {ns && b.status !== 'cancelled' && <button onClick={() => updateStatus(b._id, ns.next)} className="btn btn-primary btn-sm">{ns.label}</button>}
                      {b.status === 'pending' && <button onClick={() => updateStatus(b._id, 'cancelled')} className="btn btn-ghost btn-sm">Decline</button>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {shown.length === 0 && <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-2)' }}>No jobs found.</div>}
        </div>}
    </ProviderLayout>
  );
}

export function ProviderProfile() {
  const [form, setForm] = useState({ category: '', skills: '', experience: 0, bio: '', city: '', price: 299 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/providers/me/stats').then(({ data }) => {
      if (data.provider) {
        const p = data.provider;
        setForm({ category: p.category || '', skills: (p.skills || []).join(', '), experience: p.experience || 0, bio: p.bio || '', city: p.city || '', price: p.price || 299 });
      }
    });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/providers/profile', { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) });
      toast.success('Profile saved!');
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  return (
    <ProviderLayout active="/provider/profile">
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 24 }}>Provider Profile</h1>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', maxWidth: 560 }}>
        <form onSubmit={save}>
          <div className="form-group">
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">Select…</option>
              {['Electrician','Plumber','Carpenter','Painter','Cleaner','AC Repair','Security','Pest Control'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="label">Skills <span style={{ color: 'var(--text-3)' }}>(comma separated)</span></label>
            <input className="input" value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))} placeholder="Wiring, fan fitting, MCB" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="label">Experience (yrs)</label>
              <input className="input" type="number" min="0" value={form.experience} onChange={e => setForm(f => ({ ...f, experience: +e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="label">City</label>
              <input className="input" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Chennai" />
            </div>
            <div className="form-group">
              <label className="label">Base price (₹)</label>
              <input className="input" type="number" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: +e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="label">Bio</label>
            <textarea className="input" rows={3} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell customers about yourself…" style={{ resize: 'vertical' }} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save profile'}</button>
        </form>
      </div>
    </ProviderLayout>
  );
}

export default ProviderDashboard;
