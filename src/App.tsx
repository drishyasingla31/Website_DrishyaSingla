import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { AuthGuard } from './components/auth/AuthGuard';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/dashboard" 
            element={
              <AuthGuard>
                <Dashboard />
              </AuthGuard>
            } 
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/unauthorized" element={<div className="p-8 text-center">Unauthorized Access</div>} />
          <Route path="*" element={<div className="p-8 text-center">404 Not Found</div>} />
        </Routes>
        <Toaster position="top-right" />
      </Router>
    </AuthProvider>
  );
}
