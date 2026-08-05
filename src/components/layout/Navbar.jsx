import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import {
  Compass,
  LogOut,
  Sparkles,
  LayoutDashboard,
  BookOpen,
  FileText,
  UserCheck,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const navLinkStyle = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
      isActive
        ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
    }`;

  return (
    <nav className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Left Nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-600/10 border border-indigo-500/20 rounded-xl">
                <Compass className="w-6 h-6 text-indigo-400" />
              </div>
              <span className="font-bold text-lg text-slate-100 tracking-tight">
                StudyAbroad<span className="text-indigo-400">AI</span>
              </span>
            </Link>

            {/* Role-Based Navigation Links */}
            {user && (
              <div className="hidden md:flex items-center gap-2">
                {/* Student Links */}
                {user.role === 'student' && (
                  <>
                    <NavLink to="/student/dashboard" className={navLinkStyle}>
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </NavLink>
                    <NavLink to="/programs" className={navLinkStyle}>
                      <BookOpen className="w-4 h-4" /> Programs
                    </NavLink>
                    <NavLink to="/student/applications" className={navLinkStyle}>
                      <FileText className="w-4 h-4" /> My Applications
                    </NavLink>
                  </>
                )}

                {/* Counselor Links */}
                {user.role === 'counselor' && (
                  <NavLink to="/counselor/dashboard" className={navLinkStyle}>
                    <UserCheck className="w-4 h-4" /> Assigned Applications
                  </NavLink>
                )}

                {/* Admin Links */}
                {user.role === 'admin' && (
                  <>
                    <NavLink to="/admin/users" className={navLinkStyle}>
                      <Users className="w-4 h-4" /> User Management
                    </NavLink>
                    <NavLink to="/admin/programs" className={navLinkStyle}>
                      <BookOpen className="w-4 h-4" /> Program Catalog
                    </NavLink>
                  </>
                )}
              </div>
            )}
          </div>

          {/* User Profile / Action Actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-slate-300 font-medium">{user.name}</span>
                  <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md font-semibold capitalize">
                    {user.role}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-xl transition-colors cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/20 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}