import { useEffect, useState } from 'react';
import { adminApi } from '../../api/services';
import toast from 'react-hot-toast';
import { Users, UserPlus, ShieldAlert, ShieldCheck, Mail, Lock, User } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [showCounselorModal, setShowCounselorModal] = useState(false);

  const [counselorForm, setCounselorForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, counselorsRes] = await Promise.allSettled([
        adminApi.getAllUsers({ role: roleFilter }),
        adminApi.getAllCounselors(),
      ]);

      if (usersRes.status === 'fulfilled') {
        const list = usersRes.value.data?.users || usersRes.value.data?.data || usersRes.value.data || [];
        setUsers(Array.isArray(list) ? list : []);
      }

      if (counselorsRes.status === 'fulfilled') {
        const cList = counselorsRes.value.data?.counselors || counselorsRes.value.data?.data || counselorsRes.value.data || [];
        setCounselors(Array.isArray(cList) ? cList : []);
      }
    } catch (err) {
      toast.error('Failed to load user directories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [roleFilter]);

  const handleToggleStatus = async (userId) => {
    try {
      await adminApi.toggleUserStatus(userId);
      toast.success('User status updated');
      fetchData();
    } catch (err) {
      toast.error('Failed to toggle status');
    }
  };

  const handleCreateCounselor = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createCounselor(counselorForm);
      toast.success('Counselor account created successfully');
      setShowCounselorModal(false);
      setCounselorForm({ name: '', email: '', password: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create counselor');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-400" /> User Directory
          </h2>
          <p className="text-xs text-slate-400">Manage accounts, toggle privileges, and onboard counselors.</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            className="select select-bordered select-sm bg-slate-900 border-slate-700 text-xs"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="counselor">Counselors</option>
            <option value="admin">Admins</option>
          </select>

          <button
            onClick={() => setShowCounselorModal(true)}
            className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-1 cursor-pointer text-xs"
          >
            <UserPlus className="w-4 h-4" /> Add Counselor
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><span className="loading loading-spinner text-indigo-500"></span></div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="table w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-800/40">
                  <td className="p-4">
                    <p className="font-semibold text-slate-100">{u.name}</p>
                    <p className="text-[10px] text-slate-500">{u.email}</p>
                  </td>
                  <td className="p-4">
                    <span className={`badge badge-sm font-semibold capitalize ${
                      u.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                      u.role === 'counselor' ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' :
                      'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${u.isDisabled ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {u.isDisabled ? <ShieldAlert className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                      {u.isDisabled ? 'Disabled' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggleStatus(u._id)}
                      className={`btn btn-xs border-none ${u.isDisabled ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-rose-600/20 hover:bg-rose-600/30 text-rose-400'}`}
                    >
                      {u.isDisabled ? 'Enable' : 'Disable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Counselor Modal */}
      {showCounselorModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-100 text-base border-b border-slate-800 pb-3">Create Counselor Account</h3>
            <form onSubmit={handleCreateCounselor} className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Full Name</label>
                <input type="text" className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200" value={counselorForm.name} onChange={(e) => setCounselorForm({ ...counselorForm, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Email Address</label>
                <input type="email" className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200" value={counselorForm.email} onChange={(e) => setCounselorForm({ ...counselorForm, email: e.target.value })} required />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Password</label>
                <input type="password" className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200" value={counselorForm.password} onChange={(e) => setCounselorForm({ ...counselorForm, password: e.target.value })} required />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowCounselorModal(false)} className="btn btn-sm btn-ghost text-slate-400 flex-1">Cancel</button>
                <button type="submit" className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex-1">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}