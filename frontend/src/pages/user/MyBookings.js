import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import TrackingMap from '../../components/common/TrackingMap';
import { QRCodeCanvas } from 'qrcode.react';

const STATUS_BADGE = {
  pending:     { label: 'Pending',     cls: 'badge-amber' },
  accepted:    { label: 'Accepted',    cls: 'badge-blue' },
  in_progress: { label: 'In Progress', cls: 'badge-blue' },
  completed:   { label: 'Completed',   cls: 'badge-green' },
  cancelled:   { label: 'Cancelled',   cls: 'badge-red' },
};

export function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [reviewModal, setReviewModal] = useState(null);
  const [rev, setRev] = useState({ rating: 5, comment: '' });
  const [trackingModal, setTrackingModal] = useState(null);
  const [trackingInfo, setTrackingInfo] = useState(null);
  const [showPayment, setShowPayment] = useState(null);
  const [payMethod, setPayMethod] = useState('qr');
  const [cardForm, setCardForm] = useState({ number: '', expiry: '', cvv: '' });
  const [statusNotif, setStatusNotif] = useState(null);

  const openTrack = async (booking) => {
    setTrackingModal(booking._id);
    setTrackingInfo(null);
    try {
      const { data } = await api.get(`/bookings/${booking._id}/track`);
      setTrackingInfo(data);
    } catch { toast.error('Tracking not available'); }
  };

  const processPayment = async (id) => {
    try {
      await api.post(`/bookings/${id}/pay`);
      setBookings(b => b.map(x => x._id === id ? { ...x, isPaid: true } : x));
      toast.success('Payment successful!');
    } catch { toast.error('Payment failed'); }
  };

  useEffect(() => {
    const fetchBookings = async (isInitial = false) => {
      try {
        const { data } = await api.get('/bookings/my');
        const next = data.bookings || [];
        
        if (!isInitial) {
          // Check for status changes from pending to accepted
          next.forEach(nb => {
            const old = bookings.find(ob => ob._id === nb._id);
            if (old && old.status === 'pending' && nb.status === 'accepted') {
              setStatusNotif(nb);
            }
          });
        }
        
        setBookings(next);
        if (isInitial) setLoading(false);
      } catch (err) { if (isInitial) setLoading(false); }
    };

    fetchBookings(true);
    const interval = setInterval(() => fetchBookings(), 10000);
    return () => clearInterval(interval);
  }, [bookings.length]); // Re-run effect mainly to keep bindings fresh

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      setBookings(b => b.map(x => x._id === id ? { ...x, status: 'cancelled' } : x));
      toast.success('Booking cancelled');
    } catch { toast.error('Failed'); }
  };

  const submitReview = async (bookingId, providerId) => {
    try {
      await api.post('/reviews', { bookingId, providerId, ...rev });
      toast.success('Review submitted!');
      setReviewModal(null);
      setBookings(b => b.map(x => x._id === bookingId ? { ...x, hasReview: true } : x));
    } catch { toast.error('Failed'); }
  };

  const shown = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  return (
    <div className="page">
      <Navbar />
      <div className="main">
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 24 }}>My Bookings</h1>

          {/* Filter pills */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
            {['all', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '6px 15px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer',
                border: `1.5px solid ${filter === f ? 'var(--accent)' : 'var(--border)'}`,
                background: filter === f ? 'var(--accent)' : 'transparent',
                color: filter === f ? '#fff' : 'var(--text-2)',
              }}>{f.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</button>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1,2,3].map(i => <div key={i} className="skel" style={{ height: 100 }} />)}
            </div>
          ) : shown.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-2)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
              <p style={{ marginBottom: 20 }}>No bookings yet.</p>
              <Link to="/services" className="btn btn-primary">Book a service</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {shown.map(b => {
                const sb = STATUS_BADGE[b.status] || { label: b.status, cls: 'badge-gray' };
                const provider = b.providerId?.userId;
                return (
                  <div key={b._id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, textTransform: 'capitalize' }}>{b.category}</h3>
                          <span className={`badge ${sb.cls}`}>{sb.label}</span>
                          {b.isUrgent && <span className="badge badge-red">Urgent</span>}
                        </div>
                        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 4 }}>
                          #{b.bookingId} · {b.city} · {b.date ? new Date(b.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'ASAP'}
                        </p>
                        {provider && <p style={{ fontSize: 13, color: 'var(--text-2)' }}>Provider: <strong style={{ color: 'var(--text)' }}>{provider.name}</strong> · {provider.phone}</p>}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--accent)', marginBottom: 8 }}>₹{b.amount}</div>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          {b.status === 'completed' && !b.hasReview && (
                            <button onClick={() => setReviewModal(b)} className="btn btn-outline btn-sm">★ Review</button>
                          )}
                          {['pending', 'accepted'].includes(b.status) && (
                            <button onClick={() => cancel(b._id)} className="btn btn-danger btn-sm">Cancel</button>
                          )}
                          {b.status === 'in_progress' && (
                            <button onClick={() => openTrack(b)} className="btn btn-primary btn-sm">📍 Track</button>
                          )}
                          {b.paymentMode === 'online' && !b.isPaid && b.status !== 'cancelled' && (
                            <button onClick={() => setShowPayment(b)} className="btn btn-accent btn-sm">💳 Pay Now</button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Review modal */}
      {reviewModal && (
        <div className="overlay" onClick={() => setReviewModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3 className="modal-title">Leave a review</h3>
              <button className="close-btn" onClick={() => setReviewModal(null)}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => setRev(r => ({ ...r, rating: s }))} style={{ fontSize: 28, background: 'none', border: 'none', cursor: 'pointer', color: s <= rev.rating ? '#D97706' : 'var(--border-2)' }}>★</button>
              ))}
            </div>
            <div className="form-group">
              <label className="label">Comment <span style={{ color: 'var(--text-3)' }}>(optional)</span></label>
              <textarea className="input" rows={3} value={rev.comment} onChange={e => setRev(r => ({ ...r, comment: e.target.value }))} placeholder="How was the service?" style={{ resize: 'vertical' }} />
            </div>
            <button onClick={() => submitReview(reviewModal._id, reviewModal.providerId?._id)} className="btn btn-primary btn-full">Submit review</button>
          </div>
        </div>
      )}

      {trackingModal && (
        <div className="overlay" onClick={() => setTrackingModal(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3 className="modal-title">Live Tracking</h3>
              <button className="close-btn" onClick={() => setTrackingModal(null)}>×</button>
            </div>
            {trackingInfo ? (
              <div>
                <TrackingMap 
                  providerLoc={trackingInfo.providerLocation} 
                  userLoc={trackingInfo.userLocation} 
                  status={trackingInfo.status}
                />
                <div style={{ marginTop: 16, padding: 12, background: 'var(--accent-lt)', borderRadius: 8 }}>
                  <p style={{ fontSize: 14, color: 'var(--accent)', fontWeight: 500 }}>
                    {trackingInfo.status === 'in_progress' ? '🚀 Service provider is on the way!' : 'Provider location shown above.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="skel" style={{ height: 400 }} />
            )}
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="overlay" onClick={() => setShowPayment(null)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <div className="modal-head" style={{ marginBottom: 20 }}>
              <h3 className="modal-title">Secure Payment</h3>
              <button className="close-btn" onClick={() => setShowPayment(null)}>×</button>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 24, padding: 4, background: 'var(--bg-alt)', borderRadius: 12 }}>
              {['qr', 'card', 'cash'].map(m => (
                <button key={m} onClick={() => setPayMethod(m)} style={{
                  flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
                  background: payMethod === m ? '#fff' : 'transparent',
                  color: payMethod === m ? 'var(--accent)' : 'var(--text-3)',
                  boxShadow: payMethod === m ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
                }}>
                  {m === 'qr' ? '📱 UPI' : m === 'card' ? '💳 ATM Card' : '💵 Cash'}
                </button>
              ))}
            </div>

            {payMethod === 'qr' && (
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <div style={{ background: '#fff', padding: 20, borderRadius: 24, border: '2px solid var(--accent-lt)', display: 'inline-block', marginBottom: 20, boxShadow: 'var(--shadow-md)', position: 'relative' }}>
                  <QRCodeCanvas value={`upi://pay?pa=helphive@upi&am=${showPayment.amount}`} size={200} level="H" />
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: '#fff', padding: 4, borderRadius: 8 }}>
                    <span style={{ fontSize: 24 }}>🐝</span>
                  </div>
                </div>
                <div style={{ background: 'var(--bg-alt)', padding: '16px 20px', borderRadius: 16, marginBottom: 24, border: '1px solid var(--border)' }}>
                  <span style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>Service Cost</span>
                  <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
                    ₹{showPayment.amount}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>Scan to pay via any UPI app</p>
                </div>
                <button onClick={() => processPayment(showPayment._id)} className="btn btn-primary btn-full">Submit Payment Request</button>
              </div>
            )}
            
            {payMethod === 'card' && (
              <form onSubmit={e => { e.preventDefault(); processPayment(showPayment._id); }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <label className="label" style={{ margin: 0 }}>Card Details</label>
                  <button type="button" onClick={() => setCardForm({ number: '4242 4242 4242 4242', expiry: '12/26', cvv: '123' })} style={{ 
                    padding: '4px 10px', fontSize: 11, background: 'var(--accent-lt)', color: 'var(--accent)', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer' 
                  }}>
                    ✨ Generate Test Card
                  </button>
                </div>
                <div className="form-group">
                  <input className="input" placeholder="0000 0000 0000 0000" maxLength="19" required value={cardForm.number} onChange={e => setCardForm(f => ({ ...f, number: e.target.value }))} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="label">Expiry Date</label>
                    <input className="input" placeholder="MM/YY" maxLength="5" required value={cardForm.expiry} onChange={e => setCardForm(f => ({ ...f, expiry: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="label">CVV</label>
                    <input className="input" type="password" placeholder="***" maxLength="3" required value={cardForm.cvv} onChange={e => setCardForm(f => ({ ...f, cvv: e.target.value }))} />
                  </div>
                </div>
                <div style={{ background: 'var(--bg-alt)', padding: 12, borderRadius: 10, fontSize: 11, color: 'var(--text-3)', marginBottom: 16 }}>
                  🛡️ Secure encrypted transaction via HelpHive Payment Gateway.
                </div>
                <button type="submit" className="btn btn-primary btn-full">Confirm ₹{showPayment.amount} Payment</button>
              </form>
            )}

            {payMethod === 'cash' && (
              <div style={{ textAlign: 'center', padding: '30px 20px' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>💵</div>
                <h4 style={{ fontSize: 20, marginBottom: 12, fontFamily: 'var(--font-display)', color: 'var(--text)' }}>Offline Setup</h4>
                <p style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 24, lineHeight: 1.6 }}>
                  Please hand over the exact cash amount of <strong style={{ color: 'var(--accent)' }}>₹{showPayment.amount}</strong> to the provider after your service is completed.
                </p>
                <button onClick={() => processPayment(showPayment._id)} className="btn btn-primary btn-full">Mark as Paid Offline</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Accepted Notif Pop-up */}
      {statusNotif && (
        <div style={{
          position: 'fixed', top: 24, right: 24, zIndex: 2000,
          width: 340, background: '#fff', borderRadius: 16, border: '1px solid #ddd',
          boxShadow: '0 12px 30px rgba(0,0,0,0.15)', overflow: 'hidden',
          animation: 'slideDown 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)'
        }}>
          <div style={{ background: 'var(--accent)', color: '#fff', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>🎉</span>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Booking Accepted!</span>
            <button onClick={() => setStatusNotif(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18 }}>×</button>
          </div>
          <div style={{ padding: 18 }}>
            <p style={{ fontSize: 14, margin: '0 0 16px', color: 'var(--text-2)', lineHeight: 1.5 }}>
              Great news! A provider has accepted your <strong>{statusNotif.category}</strong> request. You can now track them in real-time.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button 
                onClick={() => {
                  openTrack(statusNotif);
                  setStatusNotif(null);
                }}
                className="btn btn-sm btn-primary" 
                style={{ flex: 1.5 }}
              >
                📍 Track Provider
              </button>
              <button onClick={() => setStatusNotif(null)} className="btn btn-ghost btn-sm" style={{ flex: 1 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '' });
  const [loading, setLoading] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.patch('/users/profile', form);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="page">
      <Navbar />
      <div className="main">
        <div className="container-sm">
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 24 }}>My Profile</h1>

          {/* Avatar section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', marginBottom: 20 }}>
            <div className="avatar av-xl">{initials}</div>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>{user?.name}</h2>
              <p style={{ color: 'var(--text-2)', fontSize: 14 }}>{user?.email}</p>
              <span className="badge badge-green" style={{ marginTop: 6 }}>{user?.role}</span>
            </div>
          </div>

          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20 }}>Edit details</h3>
            <form onSubmit={save}>
              <div className="form-group">
                <label className="label">Full name</label>
                <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">Phone</label>
                <input className="input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">City</label>
                <input className="input" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Chennai" />
              </div>
              <div className="form-group">
                <label className="label">Email</label>
                <input className="input" value={user?.email} disabled style={{ opacity: 0.6 }} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default MyBookings;
