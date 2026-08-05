import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../../api/services';
import { useAuthStore } from '../../store/useAuthStore';
import toast from 'react-hot-toast';
import { LogIn, Mail, Lock, ArrowRight } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: 'butolagautam721@gmail.com',
    password: 'qwerty',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await authApi.login(formData);
      
      // Safely extract token and user whether they are at top-level or nested under 'data'
      const responseData = res.data;
      const user = responseData.user || responseData.data?.user;
      const token = responseData.token || responseData.data?.token;
      const message = responseData.message || 'Logged in successfully!';

      if (!token || !user) {
        toast.error('Authentication payload missing token or user data');
        setLoading(false);
        return;
      }

      // Explicitly persist token to localStorage first
      localStorage.setItem('token', token);

      // Store in Zustand state
      setAuth(user, token);

      toast.success(message);

      // Role-based navigation aligned strictly with App.jsx routes
      if (user.role === 'admin') {
        navigate('/admin/users', { replace: true });
      } else if (user.role === 'counselor') {
        navigate('/counselor/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-8 shadow-2xl space-y-6 text-slate-200">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-2">
            <LogIn className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome Back</h2>
          <p className="text-xs text-slate-400">Sign in to access your portal and applications</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-300">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                placeholder="user@domain.com"
                className="input input-bordered w-full pl-9 bg-slate-950 border-slate-700 text-slate-200 text-xs focus:border-indigo-500"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-300">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                className="input input-bordered w-full pl-9 bg-slate-950 border-slate-700 text-slate-200 text-xs focus:border-indigo-500"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            {loading ? (
              <span className="loading loading-spinner loading-xs"></span>
            ) : (
              <>
                Sign In <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center border-t border-slate-800 pt-4 text-xs text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-indigo-400 hover:underline font-semibold">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}