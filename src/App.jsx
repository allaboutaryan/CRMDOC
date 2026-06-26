import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import ToastStack from './components/ToastStack';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminPatients from './pages/admin/AdminPatients';
import AdminDoctors from './pages/admin/AdminDoctors';
import AdminSessions from './pages/admin/AdminSessions';
import AdminReports from './pages/admin/AdminReports';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminActivity from './pages/admin/AdminActivity';

// Doctor Pages
import DoctorLayout from './pages/doctor/DoctorLayout';
import DoctorQueue from './pages/doctor/DoctorQueue';
import CheckupForm from './pages/doctor/CheckupForm';
import DoctorReports from './pages/doctor/DoctorReports';

// Institution Pages
import InstitutionLayout from './pages/institution/InstitutionLayout';
import InstitutionPatients from './pages/institution/InstitutionPatients';
import InstitutionReports from './pages/institution/InstitutionReports';
import InstitutionCamps from './pages/institution/InstitutionCamps';

// Patient Portal
import PatientPortal from './pages/patient/PatientPortal';

export default function App() {
  return (
    <AppProvider>
      <Router>
        <ToastStack />
        <Routes>
          {/* Public Routing */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Routing */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminOverview />} />
            <Route path="patients" element={<AdminPatients />} />
            <Route path="doctors" element={<AdminDoctors />} />
            <Route path="sessions" element={<AdminSessions />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="activity" element={<AdminActivity />} />
          </Route>

          {/* Doctor Routing */}
          <Route path="/doctor" element={<ProtectedRoute role="doctor"><DoctorLayout /></ProtectedRoute>}>
            <Route index element={<DoctorQueue />} />
            <Route path="checkup/:patientId/:specialty" element={<CheckupForm />} />
            <Route path="reports" element={<DoctorReports />} />
          </Route>

          {/* Institution Routing */}
          <Route path="/institution" element={<ProtectedRoute role="institution"><InstitutionLayout /></ProtectedRoute>}>
            <Route index element={<InstitutionPatients />} />
            <Route path="reports" element={<InstitutionReports />} />
            <Route path="camps" element={<InstitutionCamps />} />
          </Route>

          {/* Patient Routing */}
          <Route path="/patient" element={<ProtectedRoute role="patient"><PatientPortal /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}
