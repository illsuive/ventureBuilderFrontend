import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated, isHydrating, hasRole } = useAuthStore();
  const localToken = localStorage.getItem('token');

  // 1. Show spinner while verifying session on page reload
  if (isHydrating && localToken) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-indigo-500"></span>
      </div>
    );
  }

  // 2. Unauthenticated users redirected to Login
  if (!isAuthenticated && !localToken) {
    return <Navigate to="/login" replace />;
  }

  // 3. Role Authorization check
  if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    if (user?.role === 'admin') return <Navigate to="/admin/users" replace />;
    if (user?.role === 'counselor') return <Navigate to="/counselor/dashboard" replace />;
    return <Navigate to="/student/dashboard" replace />;
  }

  return <Outlet />;
}