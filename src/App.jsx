import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RoleSelection } from './pages/RoleSelection';
import { LoginModule } from './pages/LoginModule';
import PrincipalDashboard from './pages/PrincipalDashboard';
import HodDashboard from './pages/hod/Dashboard';
import HodStudents from './pages/hod/Students';
import HodRequests from './pages/hod/Requests';
import OfficeDashboard from './pages/office/Dashboard';
import AdmissionPortal from './pages/admission/AdmissionPortal';
import StudentDashboard from './pages/student/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleSelection />} />
      <Route path="/login/:role" element={<LoginModule />} />
      <Route path="/admission" element={<AdmissionPortal />} />
      
      <Route path="/dashboard/principal" element={
        <ProtectedRoute allowedRoles={['Principal']}>
          <PrincipalDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/office" element={
        <ProtectedRoute allowedRoles={['Staff', 'Office']}>
          <OfficeDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <StudentDashboard />
        </ProtectedRoute>
      } />
      
      {/* HOD Dashboard Routes */}
      <Route path="/dashboard/hod" element={
        <ProtectedRoute allowedRoles={['HOD', 'hod']}>
          <HodDashboard />
        </ProtectedRoute>
      }>
        <Route path="students" element={<HodStudents />} />
        <Route path="requests" element={<HodRequests />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
