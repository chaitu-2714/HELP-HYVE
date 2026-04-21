import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STEPS = ['Details', 'Schedule', 'Confirm'];

export default function Book() {
  const { category } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);
  const [form, setForm] = useState({
    category: category?.replace(/-/g, ' ') || '',
    description: '',
    address: '',
    city: '',
    date: '',
    time: '',
    isUrgent: false,
    paymentMode: 'cash',
    location: null,
    hours: 1,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/bookings', form);
      setDone(data.booking);
      toast.success('Booking confirmed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setLoading(false); }
  };

  if (done) return (
    <div className="page">
      <Navbar />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <div style={{ width: 72, height: 72, background: 'var(--accent-lt)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 20px' }}>✓</div>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>Booking confirmed</h2>
          <p style={{ color: 'var(--text-2)', marginBottom: 4 }}>Booking ID</p>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, color: 'var(--accent)', marginBottom: 24, letterSpacing: '1px' }}>{done.bookingId}</div>
          <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 28 }}>
            {done.providerId ? 'A provider has been matched and will reach out shortly.' : 'We\'re finding the best provider for you and will confirm shortly.'}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button onClick={() => navigate('/bookings')} className="btn btn-primary">View my bookings</button>
            <button onClick={() => navigate('/')} className="btn btn-ghost">Go home</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page">
      <Navbar />
      <div className="main">
        <div className="container-sm">
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 4, textTransform: 'capitalize' }}>Book {form.category}</h1>
            <p style={{ color: 'var(--text-2)', fontSize: 14 }}>Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
          </div>

          {/* Progress */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 32 }}>
            {STEPS.map((s, i) => (
              <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? 'var(--accent)' : 'var(--border)', transition: 'background 0.3s' }} />
            ))}
          </div>

          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '28px 24px' }}>

            {/* Step 0 */}
            {step === 0 && (
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20 }}>What's the problem?</h3>
                <div className="form-group">
                  <label className="label">Service needed</label>
                  <input className="input" value={form.category} onChange={e => set('category', e.target.value)} placeholder="e.g. Fan installation" />
                </div>
                <div className="form-group">
                  <label className="label">Describe the issue <span style={{ color: 'var(--text-3)' }}>(optional)</span></label>
                  <textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Briefly describe what needs to be done…" style={{ resize: 'vertical' }} />
                </div>
                <div className="form-group">
                  <label className="label">Address</label>
                  <input className="input" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Door no., street, area" required />
                </div>
                <div className="form-group">
                  <label className="label">City</label>
                  <input className="input" value={form.city} onChange={e => set('city', e.target.value)} placeholder="Chennai" required />
                </div>
                <button type="button" onClick={() => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(async pos => {
                      const lat = pos.coords.latitude;
                      const lng = pos.coords.longitude;
                      set('location', { lat, lng });
                      
                      try {
                        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, { headers: { 'Accept-Language': 'en' } });
                        const data = await res.json();
                        const addr = data.address || {};
                        
                        // Extract street and area
                        const streetArr = [
                          addr.road || addr.pedestrian || addr.neighbourhood,
                          addr.suburb || addr.village || addr.town
                        ].filter(Boolean);
                        
                        set('address', streetArr.join(', ') || data.display_name?.split(',')[0]);
                        set('city', addr.city || addr.county || addr.state_district || '');
                        toast.success('Location & address captured!');
                      } catch (err) {
                        toast.success('Location captured! (Address lookup failed)');
                      }
                    }, () => toast.error('Location permission denied'), { enableHighAccuracy: true });
                  }
                }} className="btn btn-outline btn-sm" style={{ 
                  width: '100%', marginTop: 8, 
                  background: form.location ? 'var(--accent-lt)' : 'transparent',
                  borderColor: form.location ? 'var(--accent)' : 'var(--border)',
                  color: form.location ? 'var(--accent)' : 'inherit'
                }}>
                  📍 {form.location ? 'Location recognized' : 'Use my current location'}
                </button>
              </>
            )}

            {/* Step 1 */}
            {step === 1 && (
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20 }}>When do you need it?</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
                  {[{ val: false, icon: '📅', label: 'Schedule', sub: 'Pick a time' }, { val: true, icon: '🚨', label: 'Urgent', sub: 'ASAP · +50% charge' }].map(o => (
                    <button key={String(o.val)} type="button" onClick={() => set('isUrgent', o.val)} style={{
                      padding: '16px 12px', borderRadius: 12, textAlign: 'left', cursor: 'pointer',
                      border: `1.5px solid ${form.isUrgent === o.val ? 'var(--accent)' : 'var(--border)'}`,
                      background: form.isUrgent === o.val ? 'var(--accent-lt)' : 'var(--bg-card)',
                    }}>
                      <div style={{ fontSize: 24, marginBottom: 6 }}>{o.icon}</div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: form.isUrgent === o.val ? 'var(--accent)' : 'var(--text)' }}>{o.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{o.sub}</div>
                    </button>
                  ))}
                </div>
                {!form.isUrgent && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label className="label">Date</label>
                      <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} min={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div className="form-group">
                      <label className="label">Time</label>
                      <input className="input" type="time" value={form.time} onChange={e => set('time', e.target.value)} />
                    </div>
                  </div>
                )}
                <div className="form-group" style={{ marginTop: 4 }}>
                  <label className="label">Estimated Hours</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {[1, 2, 3, 4, 8].map(h => (
                      <button key={h} type="button" onClick={() => set('hours', h)} style={{
                        width: 42, height: 42, borderRadius: '50%', fontSize: 13, fontWeight: 500, cursor: 'pointer',
                        border: `1.5px solid ${form.hours === h ? 'var(--accent)' : 'var(--border)'}`,
                        background: form.hours === h ? 'var(--accent-lt)' : 'transparent',
                        color: form.hours === h ? 'var(--accent)' : 'var(--text-2)',
                      }}>{h}h</button>
                    ))}
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: 4 }}>
                  <label className="label">Payment</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {[{ val: 'cash', label: '💵 Cash after service' }, { val: 'online', label: '💳 Pay online' }].map(p => (
                      <button key={p.val} type="button" onClick={() => set('paymentMode', p.val)} style={{
                        padding: '11px', borderRadius: 10, fontSize: 13, fontWeight: 500, cursor: 'pointer',
                        border: `1.5px solid ${form.paymentMode === p.val ? 'var(--accent)' : 'var(--border)'}`,
                        background: form.paymentMode === p.val ? 'var(--accent-lt)' : 'transparent',
                        color: form.paymentMode === p.val ? 'var(--accent)' : 'var(--text-2)',
                      }}>{p.label}</button>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: 20, padding: 16, background: 'var(--accent-lt)', borderRadius: 12, border: '1.5px dashed var(--accent)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-2)' }}>Rate per hour</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>₹250</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-2)' }}>Estimated ({form.hours}h)</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>₹{form.hours * 250}</span>
                  </div>
                  {form.isUrgent && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, color: 'var(--text-2)' }}>Urgent Fee (50%)</span>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>+₹{form.hours * 250 * 0.5}</span>
                    </div>
                  )}
                  <div className="divider" style={{ margin: '8px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>Total Amount</span>
                    <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--accent)' }}>₹{form.hours * 250 * (form.isUrgent ? 1.5 : 1)}</span>
                  </div>
                </div>
              </>
            )}

            {/* Step 2 - Confirm */}
            {step === 2 && (
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20 }}>Confirm booking</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {[
                    ['Service', form.category],
                    ['Address', form.address + (form.city ? `, ${form.city}` : '')],
                    ['When', form.isUrgent ? '🚨 ASAP (Urgent)' : `${form.date} at ${form.time}`],
                    ['Payment', form.paymentMode === 'cash' ? 'Cash after service' : 'Online payment'],
                  ].map(([k, v], i) => (
                    <div key={k} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: i < 3 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ color: 'var(--text-2)', fontSize: 14, minWidth: 80 }}>{k}</span>
                      <span style={{ fontWeight: 500, fontSize: 14, textTransform: 'capitalize' }}>{v || '—'}</span>
                    </div>
                  ))}
                </div>
                {form.isUrgent && (
                  <div className="alert alert-amber" style={{ marginTop: 16 }}>
                    ⚡ Urgent bookings include a 50% surge fee. Provider arrives within 30–60 minutes.
                  </div>
                )}
              </>
            )}

            {/* Nav buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, gap: 10 }}>
              <button onClick={() => setStep(s => s - 1)} disabled={step === 0} className="btn btn-ghost">← Back</button>
              {step < 2
                ? <button onClick={() => setStep(s => s + 1)} className="btn btn-primary">Continue →</button>
                : <button onClick={submit} className="btn btn-primary" disabled={loading} style={{ minWidth: 140 }}>
                    {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Confirm booking'}
                  </button>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
