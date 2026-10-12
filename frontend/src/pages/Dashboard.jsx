import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import UserDashboard from './UserDashboard';

export default function Dashboard() {
  const { user, permissions } = useContext(AuthContext);

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const hasUserDashboardAccess = permissions['User Dashboard'] === 'USE';
  const hasAdminDashboardAccess = permissions['Dashboard'] === 'USE';

  if (isSuperAdmin || hasAdminDashboardAccess) {
    return <AdminDashboard />;
  }

  if (hasUserDashboardAccess) {
    return <UserDashboard />;
  }

  // If no dashboard access is granted, we can return a friendly message or redirect
  return (
    <div className="flex items-center justify-center h-full bg-slate-50 min-h-screen">
      <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Welcome to MDM Hub</h2>
        <p className="text-slate-500">You don't have dashboard permissions assigned yet.</p>
        <p className="text-slate-500 text-sm mt-4">Please contact your administrator to request access.</p>
      </div>
    </div>
  );
}
