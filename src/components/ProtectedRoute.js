// ============================================================
//  components/ProtectedRoute.js
//  Redirects unauthenticated users to /login
// ============================================================

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  // If not logged in, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If logged in, render the child component
  return children;
}

export default ProtectedRoute;
