import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Header from './Header';

export default function PatientLayout() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!user || !localStorage.getItem('token')) return <Navigate to="/login" replace />;
  if (user.role !== 'patient') return <Navigate to="/admin/dashboard" replace />;

  return (
    <div className="page-wrapper patient-theme">
      <Header />
      <main className="main-content">
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
