import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', padding: '36px 0', background: 'var(--bg-card)', marginTop: 'auto' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>🐝</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 17 }}>
            Help<span style={{ color: 'var(--accent)' }}>Hive</span>
          </span>
          <span style={{ color: 'var(--text-3)', fontSize: 13, marginLeft: 4 }}>— Local services, simply done.</span>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          {['Services', 'About', 'Privacy', 'Contact'].map(l => (
            <a key={l} href="#" style={{ fontSize: 13, color: 'var(--text-2)' }}>{l}</a>
          ))}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-3)' }}>© 2025 HelpHive. All rights reserved.</p>
      </div>
    </footer>
  );
}
