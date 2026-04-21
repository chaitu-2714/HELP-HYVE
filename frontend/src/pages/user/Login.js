import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

function AuthShell({ title, sub, children }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
          <span style={{ fontSize: 22 }}>🐝</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 20 }}>
            Help<span style={{ color: 'var(--accent)' }}>Hive</span>
          </span>
        </Link>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, marginBottom: 6 }}>{title}</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 28 }}>{sub}</p>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '28px 24px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'provider') navigate('/provider');
      else navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Log in" sub={<>Don't have an account? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 500 }}>Sign up</Link></>}>
      <form onSubmit={submit}>
        <div className="form-group">
          <label className="label">Email</label>
          <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label className="label">Password</label>
          <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
        </div>
        <button className="btn btn-primary btn-full" style={{ marginTop: 8, padding: '12px' }} disabled={loading}>
          {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Log in'}
        </button>
      </form>
      <div style={{ marginTop: 20, padding: '14px', background: 'var(--bg)', borderRadius: 10, border: '1px solid var(--border)' }}>
        <p style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 4, fontWeight: 600 }}>Demo accounts</p>
        <p style={{ fontSize: 12, color: 'var(--text-3)' }}>user@demo.com · provider@demo.com · admin@demo.com</p>
        <p style={{ fontSize: 12, color: 'var(--text-3)' }}>Password: <strong style={{ color: 'var(--text-2)' }}>demo123</strong></p>
      </div>
    </AuthShell>
  );
}

export function Register() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: searchParams.get('role') || 'user', city: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created!');
      if (user.role === 'provider') navigate('/provider');
      else navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Create account" sub={<>Already registered? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>Log in</Link></>}>
      {/* Role selector */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        {[{ value: 'user', label: 'I need help', icon: '🏠' }, { value: 'provider', label: 'I provide help', icon: '🔧' }].map(r => (
          <button key={r.value} type="button" onClick={() => setForm(f => ({ ...f, role: r.value }))} style={{
            padding: '12px 10px', borderRadius: 10,
            border: `1.5px solid ${form.role === r.value ? 'var(--accent)' : 'var(--border)'}`,
            background: form.role === r.value ? 'var(--accent-lt)' : 'transparent',
            cursor: 'pointer', textAlign: 'center',
          }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{r.icon}</div>
            <div style={{ fontSize: 13, fontWeight: 500, color: form.role === r.value ? 'var(--accent)' : 'var(--text)' }}>{r.label}</div>
          </button>
        ))}
      </div>
      <form onSubmit={submit}>
        <div className="form-group">
          <label className="label">Full name</label>
          <input className="input" placeholder="Arun Kumar" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label className="label">Email</label>
          <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label className="label">Phone</label>
          <input className="input" placeholder="9876543210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label className="label">City</label>
          <input className="input" placeholder="Chennai" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="label">Password</label>
          <input className="input" type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required minLength={6} />
        </div>
        <button className="btn btn-primary btn-full" style={{ padding: '12px' }} disabled={loading}>
          {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
