import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!user || !localStorage.getItem('token')) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/patient/dashboard" replace />;

  return (
    <div className="page-wrapper">
      <Header />
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <main className={`main-content with-sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
