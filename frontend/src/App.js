import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPatients from './pages/admin/AdminPatients';
import AdminScans from './pages/admin/AdminScans';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientScanDetail from './pages/patient/PatientScanDetail';
import AdminPatientDetail from './pages/admin/AdminPatientDetail';
import AdminLayout from './components/AdminLayout';
import PatientLayout from './components/PatientLayout';

import { ToastProvider } from './components/Toast';

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="patients" element={<AdminPatients />} />
            <Route path="patients/:id" element={<AdminPatientDetail />} />
            <Route path="scans" element={<AdminScans />} />
            <Route path="analytics" element={<AdminAnalytics />} />
          </Route>
          
          <Route path="/patient" element={<PatientLayout />}>
            <Route path="dashboard" element={<PatientDashboard />} />
            <Route path="scans/:id" element={<PatientScanDetail />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;