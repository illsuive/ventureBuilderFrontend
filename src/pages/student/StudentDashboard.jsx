import { useEffect, useState } from 'react';
import { studentApi } from '../../api/services';
import toast from 'react-hot-toast';
import { useNavigate  } from 'react-router-dom';
import {
  User,
  Sparkles,
  Edit3,
  Award,
  DollarSign,
  GraduationCap,
  Globe,
  ArrowRight,
  Bookmark,
} from 'lucide-react';
import StudentProfileModal from './StudentProfile';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, recsRes] = await Promise.allSettled([
        studentApi.getProfile(),
        studentApi.getRecommendations(),
      ]);

      if (profileRes.status === 'fulfilled') {
        const pData = profileRes.value.data?.data || profileRes.value.data?.user || profileRes.value.data;
        setProfile(pData);
      } else {
        toast.error('Failed to load profile details');
      }

      if (recsRes.status === 'fulfilled') {
        const rList = recsRes.value.data?.recommendations || recsRes.value.data?.data || recsRes.value.data || [];
        setRecommendations(Array.isArray(rList) ? rList : []);
      }
    } catch (err) {
      console.error('Error fetching student dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleSave = async (programId) => {
    try {
      await studentApi.toggleSaveProgram(programId);
      toast.success('Saved programs updated');
      fetchData();
    } catch (err) {
      toast.error('Failed to update saved program');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-indigo-500"></span>
      </div>
    );
  }

  const academic = profile?.academicProfile || {};

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 text-slate-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Welcome Back, {profile?.name || 'Student'}!</h2>
          <p className="text-xs text-slate-400">Track your university applications and explore AI-matched programs.</p>
        </div>
        <button
          onClick={() => navigate('/student/profile')}
          className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-1.5 cursor-pointer text-xs"
        >
          <Edit3 className="w-3.5 h-3.5" /> Edit Profile
        </button>
      </div>

      {/* Academic Profile Summary Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-500">IELTS Score</p>
            <p className="text-base font-bold text-slate-100">{academic.ieltsScore || 'Not Set'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-500">Max Budget</p>
            <p className="text-base font-bold text-slate-100">
              {academic.budgetUSD ? `$${academic.budgetUSD.toLocaleString()}/yr` : 'Not Set'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-500">Preferred Field</p>
            <p className="text-base font-bold text-slate-100 truncate max-w-[120px]">
              {academic.preferredField || 'Any'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-500">Target Country</p>
            <p className="text-base font-bold text-slate-100">{academic.preferredCountry || 'Global'}</p>
          </div>
        </div>
      </div>

      {/* Recommended Programs Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" /> AI Recommended Programs
          </h3>
          <button
            onClick={() => navigate('/programs')}
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold"
          >
            Explore Catalog <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recommendations.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
            No recommendations match your current profile criteria. Try updating your IELTS score or budget!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((prog) => (
              <div
                key={prog._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-lg space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="badge badge-sm bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-semibold uppercase">
                      {prog.degreeType || 'Degree'}
                    </span>
                    <button
                      onClick={() => handleToggleSave(prog._id)}
                      className="text-slate-400 hover:text-amber-400 transition-colors"
                      title="Save Program"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="font-bold text-slate-100 text-sm">{prog.title}</h4>
                  <p className="text-xs text-slate-400">
                    {prog.universityName || prog.university?.name || 'University'} • {prog.country}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex justify-between items-center text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase">Tuition</p>
                    <p className="font-bold text-slate-200">${prog.tuitionFeeUSD?.toLocaleString()} / yr</p>
                  </div>
                  <button
                    onClick={() => navigate('/programs')}
                    className="btn btn-xs bg-indigo-600 hover:bg-indigo-500 text-white border-none"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}