import { useEffect, useState } from 'react';
import { studentApi } from '../../api/services';
import toast from 'react-hot-toast';
import {
  User,
  GraduationCap,
  Award,
  DollarSign,
  Globe,
  BookOpen,
  Save,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function StudentProfile() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    ieltsScore: '',
    budgetUSD: '',
    preferredField: '',
    preferredCountry: '',
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await studentApi.getProfile();
      const user = res.data?.data || res.data?.user || res.data;
      const academic = user?.academicProfile || {};

      setFormData({
        name: user?.name || '',
        email: user?.email || '',
        ieltsScore: academic.ieltsScore ?? '',
        budgetUSD: academic.budgetUSD ?? '',
        preferredField: academic.preferredField || '',
        preferredCountry: academic.preferredCountry || '',
      });
    } catch (err) {
      console.error('Failed to load student profile:', err);
      toast.error('Failed to load profile details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await studentApi.updateProfile({
        name: formData.name,
        academicProfile: {
          ieltsScore: formData.ieltsScore !== '' ? Number(formData.ieltsScore) : undefined,
          budgetUSD: formData.budgetUSD !== '' ? Number(formData.budgetUSD) : undefined,
          preferredField: formData.preferredField,
          preferredCountry: formData.preferredCountry,
        },
      });
      toast.success('Academic profile updated successfully!');
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-indigo-500"></span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 text-slate-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-100">
            <User className="w-6 h-6 text-indigo-400" /> Student Profile & Preferences
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage your personal details and academic criteria to receive accurate AI program recommendations.
          </p>
        </div>
        <button
          onClick={fetchProfile}
          className="btn btn-xs bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800 flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Account Information Card */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <User className="w-4 h-4 text-indigo-400" /> Basic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200 focus:border-indigo-500"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address (Read-only)</label>
              <input
                type="email"
                className="input input-bordered input-sm w-full bg-slate-950/60 border-slate-800 text-xs text-slate-500 cursor-not-allowed"
                value={formData.email}
                disabled
              />
            </div>
          </div>
        </div>

        {/* Academic Profile Criteria Card */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <GraduationCap className="w-4 h-4 text-indigo-400" /> Academic & Eligibility Criteria
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" /> IELTS Overall Band Score
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="9"
                placeholder="e.g. 6.5, 7.0"
                className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200 focus:border-indigo-500"
                value={formData.ieltsScore}
                onChange={(e) => setFormData({ ...formData, ieltsScore: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Maximum Annual Budget (USD)
              </label>
              <input
                type="number"
                placeholder="e.g. 25000"
                className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200 focus:border-indigo-500"
                value={formData.budgetUSD}
                onChange={(e) => setFormData({ ...formData, budgetUSD: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> Preferred Field of Study
              </label>
              <input
                type="text"
                placeholder="e.g. Computer Science, Data Science, Business"
                className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200 focus:border-indigo-500"
                value={formData.preferredField}
                onChange={(e) => setFormData({ ...formData, preferredField: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-sky-400" /> Target Destination Country
              </label>
              <input
                type="text"
                placeholder="e.g. Canada, Germany, United States"
                className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200 focus:border-indigo-500"
                value={formData.preferredCountry}
                onChange={(e) => setFormData({ ...formData, preferredCountry: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-2 cursor-pointer shadow-lg px-6"
          >
            {submitting ? (
              <span className="loading loading-spinner loading-xs"></span>
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Profile Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}