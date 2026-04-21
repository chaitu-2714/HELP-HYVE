import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

import Home           from './pages/user/Home';
import Login          from './pages/user/Login';
import Register       from './pages/user/Register';
import Services       from './pages/user/Services';
import Book           from './pages/user/Book';
import MyBookings     from './pages/user/MyBookings';
import Profile        from './pages/user/Profile';

import ProviderDash   from './pages/provider/Dashboard';
import ProviderJobs   from './pages/provider/Jobs';
import ProviderProfile from './pages/provider/Profile';

import AdminDash      from './pages/admin/Dashboard';
import AdminUsers     from './pages/admin/Users';
import AdminProviders from './pages/admin/Providers';

const Guard = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/"        element={<Home />} />
      <Route path="/login"   element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
      <Route path="/services" element={<Services />} />

      <Route path="/book/:category" element={<Guard roles={['user']}><Book /></Guard>} />
      <Route path="/bookings"       element={<Guard><MyBookings /></Guard>} />
      <Route path="/profile"        element={<Guard><Profile /></Guard>} />

      <Route path="/provider"         element={<Guard roles={['provider']}><ProviderDash /></Guard>} />
      <Route path="/provider/jobs"    element={<Guard roles={['provider']}><ProviderJobs /></Guard>} />
      <Route path="/provider/profile" element={<Guard roles={['provider']}><ProviderProfile /></Guard>} />

      <Route path="/admin"           element={<Guard roles={['admin']}><AdminDash /></Guard>} />
      <Route path="/admin/users"     element={<Guard roles={['admin']}><AdminUsers /></Guard>} />
      <Route path="/admin/providers" element={<Guard roles={['admin']}><AdminProviders /></Guard>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'Outfit, sans-serif', borderRadius: '10px', fontSize: '14px', background: '#fff', color: '#1C1917', border: '1px solid #E7E2DA' },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
