import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const CATEGORIES = [
  { name: 'Electrician', icon: '⚡', desc: 'Wiring, fans, panels', color: '#FEFCE8' },
  { name: 'Plumber',     icon: '🔧', desc: 'Leaks, pipes, taps',  color: '#F0FDF4' },
  { name: 'Carpenter',   icon: '🪚', desc: 'Furniture, repairs',  color: '#EFF6FF' },
  { name: 'Painter',     icon: '🖌️', desc: 'Interior & exterior', color: '#FDF4FF' },
  { name: 'Cleaner',     icon: '🧹', desc: 'Deep home cleaning',  color: '#FFF7ED' },
  { name: 'AC Repair',   icon: '❄️', desc: 'Service & gas refill', color: '#F0F9FF' },
];

const HOW = [
  { step: '01', title: 'Pick a service', desc: 'Choose from our verified categories.' },
  { step: '02', title: 'Book a time',    desc: 'Schedule at your convenience.' },
  { step: '03', title: 'Get it done',    desc: 'A professional arrives and fixes it.' },
];

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = React.useState('');
  const [activeBooking, setActiveBooking] = React.useState(null);

  React.useEffect(() => {
    if (user) {
      api.get('/bookings/my').then(({ data }) => {
        const active = data.bookings.find(b => b.status === 'in_progress');
        if (active) setActiveBooking(active);
      });
    }
  }, [user]);

  return (
    <div className="page">
      <Navbar />

      {/* Hero */}
      <section style={{ padding: '72px 0 56px', background: 'var(--cream)' }}>
        <div className="container" style={{ maxWidth: 700, textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            background: 'var(--accent-lt)', border: '1px solid rgba(45,106,79,0.2)',
            borderRadius: 20, padding: '5px 14px', fontSize: 13,
            color: 'var(--accent)', fontWeight: 500, marginBottom: 24,
          }}>
            <span>🐝</span> Trusted professionals near you
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 600, lineHeight: 1.15, marginBottom: 18, color: 'var(--text)' }}>
            Home services,<br />
            <span style={{ color: 'var(--accent)' }}>done right.</span>
          </h1>

          <p style={{ fontSize: 17, color: 'var(--text-2)', marginBottom: 36, lineHeight: 1.7 }}>
            Book verified electricians, plumbers, carpenters and more — transparently priced, quickly dispatched.
          </p>

          {activeBooking && (
            <div style={{
              background: 'var(--accent-lt)', border: '1.5px solid var(--accent)',
              borderRadius: 16, padding: '16px 20px', marginBottom: 32,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
              textAlign: 'left', animation: 'pulse 2s infinite'
            }}>
              <div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--accent)' }}>🚀 Your provider is on the way!</h4>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-2)' }}>Tracking active {activeBooking.category} booking...</p>
              </div>
              <Link to="/bookings" className="btn btn-primary btn-sm">📍 Track Now</Link>
            </div>
          )}

          {/* Search bar */}
          <div style={{
            display: 'flex', background: 'var(--bg-card)',
            border: '1.5px solid var(--border)', borderRadius: 12,
            overflow: 'hidden', maxWidth: 480, margin: '0 auto',
            boxShadow: 'var(--shadow)',
          }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && navigate(`/services?q=${search}`)}
              placeholder="Search electrician, plumber…"
              style={{ flex: 1, padding: '13px 18px', border: 'none', outline: 'none', fontSize: 15, background: 'transparent', color: 'var(--text)' }}
            />
            <button
              onClick={() => navigate(`/services?q=${search}`)}
              style={{ padding: '0 22px', background: 'var(--accent)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
            >
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <div style={{ background: 'var(--accent)', padding: '18px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center' }}>
            {[['12,000+', 'Bookings done'], ['800+', 'Verified pros'], ['4.8 ★', 'Avg rating'], ['15+', 'Cities']].map(([v, l]) => (
              <div key={l}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, color: '#fff' }}>{v}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services */}
      <section className="section">
        <div className="container">
          <h2 className="section-title" style={{ fontFamily: 'var(--font-display)', textAlign: 'center' }}>What do you need?</h2>
          <p className="section-sub" style={{ textAlign: 'center' }}>All professionals are background-verified</p>
          <div className="grid-3">
            {CATEGORIES.map(cat => (
              <Link
                key={cat.name}
                to={`/book/${cat.name.toLowerCase()}`}
                style={{
                  display: 'block', background: cat.color, border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '24px 20px',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <span style={{ fontSize: 36, display: 'block', marginBottom: 12 }}>{cat.icon}</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 600, marginBottom: 4 }}>{cat.name}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-2)' }}>{cat.desc}</p>
              </Link>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <Link to="/services" className="btn btn-outline">Browse all services →</Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section" style={{ background: 'var(--cream)' }}>
        <div className="container">
          <h2 className="section-title" style={{ fontFamily: 'var(--font-display)', textAlign: 'center' }}>How it works</h2>
          <p className="section-sub" style={{ textAlign: 'center' }}>Three steps to a fixed home</p>
          <div className="grid-3" style={{ maxWidth: 760, margin: '0 auto' }}>
            {HOW.map((h, i) => (
              <div key={h.step} style={{ textAlign: 'center', padding: '24px 16px' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'var(--accent-lt)', border: '1.5px solid rgba(45,106,79,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15,
                  color: 'var(--accent)', margin: '0 auto 16px',
                }}>
                  {h.step}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 8 }}>{h.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-2)' }}>{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '56px 0', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 560 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>Ready to get started?</h2>
          <p style={{ color: 'var(--text-2)', marginBottom: 28, fontSize: 15 }}>Join thousands of homeowners who trust HelpHive.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Book a service</Link>
            <Link to="/register?role=provider" className="btn btn-outline btn-lg">Become a pro</Link>
          </div>
        </div>
      </section>

      <Footer />
      <style>{`@media(max-width:768px){.grid-3{grid-template-columns:1fr 1fr!important}}`}</style>
    </div>
  );
}
