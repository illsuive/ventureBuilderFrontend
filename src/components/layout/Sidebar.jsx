import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import {
  LayoutDashboard,
  GraduationCap,
  FileText,
  Users,
  ShieldCheck,
  Bookmark,
  User,
  HelpCircle,
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuthStore();

  const getNavItems = () => {
    switch (user?.role) {
     case 'student':
        return [
          { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
          { label: 'Browse Programs', path: '/programs', icon: GraduationCap },
          { label: 'My Applications', path: '/student/applications', icon: FileText },
          { label: 'Profile & Preferences', path: '/student/profile', icon: User },
        ];
      case 'counselor':
        return [
          { label: 'Dashboard', path: '/counselor/dashboard', icon: LayoutDashboard },
        ];
      case 'admin':
        return [
          { label: 'Overview Stats', path: '/admin/stats', icon: LayoutDashboard },
          { label: 'User Management', path: '/admin/users', icon: Users },
          { label: 'Program Management', path: '/admin/programs', icon: GraduationCap },
          { label: 'Application Decision', path: '/admin/applications', icon: FileText },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-slate-950/95 border-r border-slate-800/80 h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0 sticky top-16 select-none">
      <div className="space-y-2">
        {/* Section Header */}
        <div className="px-3 py-1.5 flex items-center justify-between text-[10px] font-bold tracking-wider text-slate-500 uppercase">
          <span>{user?.role ? `${user.role} Portal` : 'Navigation'}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 shadow-lg shadow-indigo-950/50'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active Left Indicator Bar */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-indigo-500 rounded-r-full shadow-sm shadow-indigo-500"></span>
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Profile Badge */}
      {user && (
        <div className="pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/70 hover:border-slate-700 transition-all">
            <div className="w-9 h-9 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs uppercase shrink-0 shadow-inner">
              {user.name?.[0] || 'U'}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-semibold text-slate-200 truncate">{user.name}</p>
              <div className="flex items-center gap-1 text-[10px] text-indigo-400/90 font-medium capitalize truncate">
                <ShieldCheck className="w-3 h-3 text-indigo-400" />
                <span>{user.role}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}