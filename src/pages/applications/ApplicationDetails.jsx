import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationApi } from '../../api/services';
import { useAuthStore } from '../../store/useAuthStore';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  GraduationCap,
  User,
  Sparkles,
  FileText,
  Award,
  DollarSign,
  MapPin,
  ExternalLink,
  MessageSquare,
  Send,
} from 'lucide-react';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState('');

const fetchApplicationDetails = async () => {
    // Basic frontend length check before hitting API
    if (!id || id.length !== 24) {
      toast.error('Invalid Application ID in URL');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await applicationApi.getById(id);
      const appData = res.data?.application || res.data?.data || res.data;
      setApplication(appData);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load application details');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  // Trigger AI Evaluation using applicationApi
  const handleRunAiEvaluation = async () => {
    try {
      setEvaluating(true);
      toast.loading('Running AI evaluation...', { id: 'ai-eval' });
      await applicationApi.runAiEvaluation(id);
      toast.success('AI evaluation updated!', { id: 'ai-eval' });
      fetchApplicationDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI evaluation failed', { id: 'ai-eval' });
    } finally {
      setEvaluating(false);
    }
  };

  // Submit Status Update using applicationApi
  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      setUpdating(true);
      await applicationApi.updateStatus(id, { status, remarks });
      toast.success('Application status updated successfully!');
      fetchApplicationDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-indigo-500"></span>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="p-8 text-center text-slate-400 space-y-4">
        <p>Application record not found.</p>
        <button onClick={() => navigate(-1)} className="btn btn-sm btn-ghost text-indigo-400">
          <ArrowLeft className="w-4 h-4 mr-1" /> Go Back
        </button>
      </div>
    );
  }

  const student = application.student || application.user || {};
  const academic = student.academicProfile || {};
  const program = application.program || {};
  const aiEval = application.aiEvaluation || {};
  const isStaff = user?.role === 'counselor' || user?.role === 'admin';

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-slate-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-sm btn-circle bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-100">Application #{id.slice(-6)}</h2>
              <span
                className={`badge badge-sm font-semibold uppercase ${
                  application.status === 'Accepted' || application.status === 'Verified'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : application.status === 'Rejected'
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    : application.status === 'Under Review'
                    ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}
              >
                {application.status || 'Applied'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Submitted on {new Date(application.createdAt || Date.now()).toLocaleDateString()}
            </p>
          </div>
        </div>

        {isStaff && (
          <button
            disabled={evaluating}
            onClick={handleRunAiEvaluation}
            className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-1.5 cursor-pointer"
          >
            {evaluating ? (
              <span className="loading loading-spinner loading-xs"></span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Run AI Evaluation
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Section: Student & Program Summary */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <User className="w-4 h-4 text-indigo-400" /> Student Profile
            </h3>
            <div className="space-y-2 text-xs">
              <div>
                <p className="text-slate-500 text-[10px] uppercase">Full Name</p>
                <p className="font-bold text-slate-200">{student.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-slate-500 text-[10px] uppercase">Email</p>
                <p className="font-semibold text-slate-300">{student.email || 'N/A'}</p>
              </div>
              <div className="pt-2 grid grid-cols-2 gap-2 border-t border-slate-800/60">
                <div>
                  <p className="text-slate-500 text-[10px] uppercase flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-400" /> IELTS Score
                  </p>
                  <p className="font-bold text-slate-200">{academic.ieltsScore || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-[10px] uppercase flex items-center gap-1">
                    <DollarSign className="w-3 h-3 text-emerald-400" /> Max Budget
                  </p>
                  <p className="font-bold text-slate-200">
                    ${academic.budgetUSD ? academic.budgetUSD.toLocaleString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <GraduationCap className="w-4 h-4 text-indigo-400" /> Program Details
            </h3>
            <div className="space-y-2 text-xs">
              <span className="badge badge-sm bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-semibold uppercase">
                {program.degreeType || 'Degree'}
              </span>
              <h4 className="font-bold text-slate-100 text-sm">{program.title || 'Program Name'}</h4>
              <p className="text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                {program.universityName || program.university?.name || 'University'} • {program.country}
              </p>
              <div className="pt-2 border-t border-slate-800/60">
                <p className="text-slate-500 text-[10px] uppercase">Annual Tuition</p>
                <p className="font-bold text-indigo-300 text-sm">
                  ${program.tuitionFeeUSD ? program.tuitionFeeUSD.toLocaleString() : 'N/A'} / yr
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: AI Match & Staff Decision */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-semibold text-base text-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> AI Eligibility Evaluation
              </h3>
              {aiEval.score !== undefined && (
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-lg border ${
                    aiEval.score >= 80
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : aiEval.score >= 60
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}
                >
                  {aiEval.score}% Match
                </span>
              )}
            </div>

            {aiEval.summary || aiEval.score ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
                  {aiEval.summary || 'Eligibility evaluation derived from score and budget metrics.'}
                </p>
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs space-y-2">
                <p>No AI evaluation calculated yet.</p>
                {isStaff && (
                  <button onClick={handleRunAiEvaluation} className="btn btn-xs bg-indigo-600/20 text-indigo-400 border-indigo-500/30">
                    Execute Evaluation
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Action Form for Counselors/Admins */}
          {isStaff && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
              <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
                <MessageSquare className="w-4 h-4 text-indigo-400" /> Application Decision & Notes
              </h3>

              <form onSubmit={handleStatusUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-300">Update Status</label>
                  <select
                    className="select select-bordered select-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Verified">Verified</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-300">Official Remarks</label>
                  <textarea
                    placeholder="Enter review notes..."
                    className="textarea textarea-bordered w-full bg-slate-950 border-slate-700 text-xs text-slate-200 h-24 focus:border-indigo-500"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-1.5 cursor-pointer"
                >
                  {updating ? (
                    <span className="loading loading-spinner loading-xs"></span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Save Changes
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}