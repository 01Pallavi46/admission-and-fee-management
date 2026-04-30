import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Handle case-insensitive role check
  const hasAllowedRole = allowedRoles.some(
    role => role.toLowerCase() === userRole?.toLowerCase()
  );

  if (!hasAllowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
