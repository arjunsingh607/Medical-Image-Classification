import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ role }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  if (!user || !localStorage.getItem('token')) {
    return <Navigate to="/login" replace />;
  }
  
  if (user.role !== role) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }
  
  return <Outlet />;
}
