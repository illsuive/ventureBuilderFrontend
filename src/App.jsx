import { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/useAuthStore';

// Layout & Guards
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Public Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOtp from './pages/auth/VerifyOtp';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import ProgramCatalog from './pages/student/ProgramCatalog';
import MyApplications from './pages/student/MyApplications';
import StudentProfile from './pages/student/StudentProfile';

// Counselor Pages
import CounselorDashboard from './pages/counselor/CounselorDashboard';

// Admin Pages
import UserManagement from './pages/admin/UserManagement';
import AdminStats from './pages/admin/AdminStats';
import ProgramManagement from './pages/admin/ProgramManagement';
import ApplicationDecisionModal from './pages/admin/ApplicationDecisionModal';

// Application Pages (Shared)
import ApplicationDetails from './pages/applications/ApplicationDetails';

// Shared Layout Wrapper for Protected Pages
function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { user, isAuthenticated, isHydrating, initAuth } = useAuthStore();

  // Trigger token verification on app mount / page reload
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const getRootRedirect = () => {
    if (isHydrating && localStorage.getItem('token')) {
      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
          <span className="loading loading-spinner loading-lg text-indigo-500"></span>
        </div>
      );
    }

    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (user?.role === 'admin') return <Navigate to="/admin/stats" replace />;
    if (user?.role === 'counselor') return <Navigate to="/counselor/dashboard" replace />;
    return <Navigate to="/student/dashboard" replace />;
  };

  return (
    <>
      <Toaster position="bottom-right" reverseOrder={false} />

      <Routes>
        {/* Root Redirect */}
        <Route path="/" element={getRootRedirect()} />

        {/* Public Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />

        {/* Protected Routes Wrapped in AppLayout */}
        <Route element={<AppLayout />}>
          {/* Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/programs" element={<ProgramCatalog />} />
            <Route path="/student/applications" element={<MyApplications />} />
            <Route path="/student/profile" element={<StudentProfile />} /> {/* Dedicated route */}
          </Route>
          {/* Counselor Routes */}
          <Route element={<ProtectedRoute allowedRoles={['counselor']} />}>
            <Route path="/counselor/dashboard" element={<CounselorDashboard />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/stats" element={<AdminStats />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/programs" element={<ProgramManagement />} />
            <Route path="/admin/applications" element={<ApplicationDecisionModal />} />
          </Route>

          {/* Shared Application Details Route */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'counselor', 'admin']} />}>
            <Route path="/applications/:id" element={<ApplicationDetails />} />
          </Route>
        </Route>

        {/* Catch-all 404 Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}