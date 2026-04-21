import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

const ALL = [
  { name: 'Electrician', cat: 'Electrical', icon: '⚡', price: '₹299', time: '1–2 hrs', rating: 4.8, count: 48 },
  { name: 'Fan Installation', cat: 'Electrical', icon: '🌀', price: '₹199', time: '30–45 min', rating: 4.9, count: 62 },
  { name: 'Pipe Repair', cat: 'Plumbing', icon: '🔧', price: '₹249', time: '45–90 min', rating: 4.7, count: 35 },
  { name: 'Bathroom Fitting', cat: 'Plumbing', icon: '🚿', price: '₹499', time: '2–4 hrs', rating: 4.6, count: 28 },
  { name: 'Furniture Repair', cat: 'Carpentry', icon: '🪚', price: '₹349', time: '1–3 hrs', rating: 4.8, count: 42 },
  { name: 'AC Service', cat: 'AC Repair', icon: '❄️', price: '₹449', time: '1–2 hrs', rating: 4.9, count: 74 },
  { name: 'Interior Painting', cat: 'Painting', icon: '🖌️', price: '₹15/sqft', time: 'Per day', rating: 4.7, count: 38 },
  { name: 'Deep Cleaning', cat: 'Cleaning', icon: '🧹', price: '₹799', time: '3–5 hrs', rating: 4.9, count: 85 },
  { name: 'CCTV Install', cat: 'Security', icon: '📷', price: '₹1,299', time: '2–4 hrs', rating: 4.6, count: 22 },
  { name: 'Pest Control', cat: 'Pest Control', icon: '🪳', price: '₹699', time: '1–2 hrs', rating: 4.5, count: 31 },
  { name: 'Carpenter', cat: 'Carpentry', icon: '🛠️', price: '₹399', time: '1–4 hrs', rating: 4.8, count: 55 },
  { name: 'Plumber', cat: 'Plumbing', icon: '🔩', price: '₹299', time: '1–2 hrs', rating: 4.7, count: 40 },
];

const CATS = ['All', 'Electrical', 'Plumbing', 'Carpentry', 'AC Repair', 'Painting', 'Cleaning', 'Security', 'Pest Control'];

export default function Services() {
  const [searchParams] = useSearchParams();
  const [cat, setCat]     = useState('All');
  const [search, setSearch] = useState(searchParams.get('q') || '');

  const filtered = ALL.filter(s =>
    (cat === 'All' || s.cat === cat) &&
    (!search || s.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="page">
      <Navbar />
      <div style={{ background: 'var(--cream)', padding: '36px 0 28px', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>Our Services</h1>
          <div style={{ display: 'flex', background: 'var(--bg-card)', border: '1.5px solid var(--border)', borderRadius: 10, overflow: 'hidden', maxWidth: 440 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services…"
              style={{ flex: 1, padding: '10px 16px', border: 'none', outline: 'none', fontSize: 14, background: 'transparent' }} />
            {search && <button onClick={() => setSearch('')} style={{ padding: '0 14px', background: 'none', border: 'none', color: 'var(--text-3)', fontSize: 18 }}>×</button>}
          </div>
        </div>
      </div>

      <div className="main">
        <div className="container">
          {/* Category pills */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
            {CATS.map(c => (
              <button key={c} onClick={() => setCat(c)} style={{
                padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer',
                border: `1.5px solid ${cat === c ? 'var(--accent)' : 'var(--border)'}`,
                background: cat === c ? 'var(--accent)' : 'var(--bg-card)',
                color: cat === c ? '#fff' : 'var(--text-2)',
                transition: 'all 0.15s',
              }}>{c}</button>
            ))}
          </div>

          <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>
            {filtered.length} services{search ? ` for "${search}"` : ''}
          </p>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-2)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <p>No services found. Try a different keyword.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {filtered.map(s => (
                <div key={s.name} className="card"
                  onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
                  <div style={{ padding: '20px 20px 16px' }}>
                    <span style={{ fontSize: 32, display: 'block', marginBottom: 12 }}>{s.icon}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.cat}</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, margin: '4px 0 8px' }}>{s.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
                      <span className="star" style={{ fontSize: 13 }}>★</span>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{s.rating}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>· {s.time} · {s.count} pros</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600 }}>{s.price}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-3)', marginLeft: 4 }}>onwards</span>
                      </div>
                      <Link to={`/book/${s.name.toLowerCase().replace(/\s+/g, '-')}`} className="btn btn-primary btn-sm">Book</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
