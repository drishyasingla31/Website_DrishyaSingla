import React from 'react';
import { useAuth } from '../hooks/useAuth';
import StudentDashboard from './student/StudentDashboard';
import TeacherPanel from './teacher/TeacherPanel';
import AdminDashboard from './admin/AdminDashboard';

export default function Dashboard() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return <div>Error: Profile not found. Please contact support.</div>;
  }

  switch (profile.role) {
    case 'student':
      return <StudentDashboard />;
    case 'teacher':
      return <TeacherPanel />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <div>Invalid role.</div>;
  }
}
