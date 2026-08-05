import { useEffect, useState } from 'react';
import { adminApi } from '../../api/services';
import toast from 'react-hot-toast';
import { Users, GraduationCap, FileText, UserCheck } from 'lucide-react';

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminApi.getStats();
        setStats(res.data?.stats || res.data?.data || res.data);
      } catch (err) {
        toast.error('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="skeleton h-28 w-full bg-slate-900 border border-slate-800 rounded-2xl"></div>;
  }

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Active Programs', value: stats?.totalPrograms || 0, icon: GraduationCap, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Total Applications', value: stats?.totalApplications || 0, icon: FileText, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Active Counselors', value: stats?.totalCounselors || 0, icon: UserCheck, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">{card.label}</p>
              <h3 className="text-2xl font-bold text-slate-100 mt-1">{card.value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
}