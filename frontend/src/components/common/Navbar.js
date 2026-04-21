import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function LocationPill() {
  const [locLabel, setLocLabel] = useState(null);
  const [detecting, setDetecting] = useState(false);

  const detect = () => {
    if (!navigator.geolocation) return;
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude: lat, longitude: lng } }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const addr = data.address || {};
          // Build a human-readable label: Road/Suburb, City
          const parts = [
            addr.road || addr.pedestrian || addr.neighbourhood,
            addr.suburb || addr.village || addr.town,
            addr.city || addr.county || addr.state_district,
          ].filter(Boolean);
          setLocLabel(parts.join(', ') || data.display_name?.split(',').slice(0, 3).join(',').trim());
        } catch {
          setLocLabel('Could not fetch address');
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setLocLabel('Permission denied');
        setDetecting(false);
      }
    );
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <button
        onClick={locLabel ? () => setLocLabel(null) : detect}
        disabled={detecting}
        style={{
          padding: '6px 14px',
          background: locLabel ? 'var(--accent-lt)' : 'var(--bg-alt)',
          border: `1.5px solid ${locLabel ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 20, fontSize: 13,
          color: locLabel ? 'var(--accent)' : 'var(--text-2)',
          cursor: detecting ? 'wait' : 'pointer',
          display: 'flex', alignItems: 'center', gap: 6,
          transition: 'all 0.2s', fontFamily: 'var(--font-body)',
          maxWidth: 260, overflow: 'hidden',
        }}
        title={locLabel || 'Detect my location'}
      >
        {detecting ? (
          <>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
            <span>Detecting…</span>
          </>
        ) : locLabel ? (
          <>
            <span>📍</span>
            <span style={{
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200
            }}>
              {locLabel}
            </span>
            <span style={{ fontSize: 11, opacity: 0.6 }}>✕</span>
          </>
        ) : (
          <>
            <span>📍</span>
            <span>Detect Location</span>
          </>
        )}
      </button>
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const [open, setOpen] = useState(false);

  const active = (path) => location.pathname === path;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const navLinks = user?.role === 'provider'
    ? [{ to: '/provider', label: 'Dashboard' }, { to: '/provider/jobs', label: 'Jobs' }, { to: '/provider/profile', label: 'Profile' }]
    : user?.role === 'admin'
    ? [{ to: '/admin', label: 'Dashboard' }, { to: '/admin/users', label: 'Users' }, { to: '/admin/providers', label: 'Providers' }]
    : [{ to: '/services', label: 'Services' }, { to: '/bookings', label: 'My Bookings' }, { to: '/profile', label: 'Profile' }];

  return (
    <nav style={{
      background: 'var(--bg-card)', borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
        
        {/* Location Picker */}
        <div className="hide-mobile">
          <LocationPill />
        </div>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            width: 30, height: 30, background: 'var(--accent)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}>🐝</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 19, letterSpacing: '-0.3px' }}>
            Help<span style={{ color: 'var(--accent)' }}>Hive</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="hide-mobile">
          {user && navLinks.map(l => (
            <Link key={l.to} to={l.to} style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500,
              color: active(l.to) ? 'var(--accent)' : 'var(--text-2)',
              background: active(l.to) ? 'var(--accent-lt)' : 'transparent',
              transition: 'all 0.15s',
            }}>
              {l.label}
            </Link>
          ))}
          {!user && (
            <Link to="/services" style={{ padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500, color: 'var(--text-2)' }}>Services</Link>
          )}
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm hide-mobile">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          ) : (
            <div style={{ position: 'relative' }}>
              <button onClick={() => setOpen(!open)} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'none', border: '1.5px solid var(--border)',
                borderRadius: 40, padding: '5px 12px 5px 5px', cursor: 'pointer',
              }}>
                <div className="avatar av-sm">{initials}</div>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{user.name.split(' ')[0]}</span>
              </button>
              {open && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)',
                  minWidth: 180, padding: 6, zIndex: 300,
                  animation: 'slideUp 0.15s ease',
                }}>
                  {navLinks.map(l => (
                    <Link key={l.to} to={l.to} onClick={() => setOpen(false)} style={{
                      display: 'block', padding: '9px 12px', borderRadius: 8,
                      fontSize: 14, color: 'var(--text)', fontWeight: 500,
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-alt)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      {l.label}
                    </Link>
                  ))}
                  <div className="divider" style={{ margin: '4px 0' }} />
                  <button onClick={() => { logout(); navigate('/'); setOpen(false); }} style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '9px 12px', borderRadius: 8, fontSize: 14,
                    background: 'none', border: 'none', color: 'var(--danger)',
                    cursor: 'pointer', fontFamily: 'var(--font-body)',
                  }}>
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const styleTag = document.createElement("style");
styleTag.innerHTML = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(styleTag);

