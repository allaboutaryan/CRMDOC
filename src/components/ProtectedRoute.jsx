import React from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProtectedRoute({ children, role }) {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role && currentUser.role !== role) {
    if (currentUser.role === 'admin') return <Navigate to="/admin" replace />;
    if (currentUser.role === 'doctor') return <Navigate to="/doctor" replace />;
    if (currentUser.role === 'institution') return <Navigate to="/institution" replace />;
    if (currentUser.role === 'patient') return <Navigate to="/patient" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
