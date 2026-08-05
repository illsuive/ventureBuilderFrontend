import { useEffect, useState } from 'react';
import { counselorApi } from '../../api/services';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  Sparkles,
  FileSearch,
  CheckCircle2,
  Clock,
  Eye,
  X,
  Send,
  GraduationCap,
  Award,
} from 'lucide-react';

export default function CounselorDashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [evaluatingId, setEvaluatingId] = useState(null);

  // Review Modal State
  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    status: 'Under Review',
    remarks: '',
  });

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await counselorApi.getAssignedApplications();
      const list = res.data?.applications || res.data?.data || res.data || [];
      setApplications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load assigned applications:', err);
      toast.error('Failed to load assigned student applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // 1. Trigger AI Evaluation
  const handleRunAiEvaluation = async (appId) => {
    try {
      setEvaluatingId(appId);
      toast.loading('Running AI evaluation model...', { id: 'ai-eval' });
      const res = await counselorApi.runAiEvaluation(appId);
      toast.success(res.data?.message || 'AI evaluation completed!', { id: 'ai-eval' });
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI evaluation failed', { id: 'ai-eval' });
    } finally {
      setEvaluatingId(null);
    }
  };

  // 2. Open Review Modal
  const handleOpenReview = (app) => {
    setSelectedApp(app);
    setReviewForm({
      status: app.status || 'Under Review',
      remarks: app.counselorRemarks || '',
    });
    setReviewModalOpen(true);
  };

  // 3. Submit Counselor Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;

    try {
      setSubmitting(true);
      await counselorApi.reviewApplication(selectedApp._id, reviewForm);
      toast.success('Application review updated successfully!');
      setReviewModalOpen(false);
      setSelectedApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update review');
    } finally {
      setSubmitting(false);
    }
  };

  // Metrics summary
  const pendingCount = applications.filter((a) => a.status === 'Applied' || a.status === 'Pending').length;
  const underReviewCount = applications.filter((a) => a.status === 'Under Review').length;
  const verifiedCount = applications.filter((a) => a.status === 'Verified' || a.status === 'Accepted').length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 text-slate-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-indigo-400" /> Counselor Workspace
          </h2>
          <p className="text-xs text-slate-400">
            Review assigned student applications, execute AI eligibility checks, and issue official recommendations.
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs font-medium text-slate-400">Pending Review</p>
            <h3 className="text-2xl font-bold text-amber-400 mt-1">{pendingCount}</h3>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs font-medium text-slate-400">Under Review</p>
            <h3 className="text-2xl font-bold text-sky-400 mt-1">{underReviewCount}</h3>
          </div>
          <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400">
            <FileSearch className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs font-medium text-slate-400">Verified / Actioned</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-1">{verifiedCount}</h3>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Applications Table */}
      {loading ? (
        <div className="flex justify-center p-12">
          <span className="loading loading-spinner loading-lg text-indigo-500"></span>
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          No student applications currently assigned to your roster.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-400" /> Assigned Roster ({applications.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="table w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase border-b border-slate-800">
                <tr>
                  <th className="p-4">Student</th>
                  <th className="p-4">Program & University</th>
                  <th className="p-4">AI Score</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {applications.map((app) => {
                  const student = app.student || app.user || {};
                  const program = app.program || {};
                  const aiScore = app.aiEvaluation?.score || app.aiScore;

                  return (
                    <tr key={app._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4">
                        <p className="font-semibold text-slate-100">{student.name || 'Student'}</p>
                        <p className="text-[10px] text-slate-500">{student.email || 'N/A'}</p>
                      </td>

                      <td className="p-4">
                        <p className="font-semibold text-indigo-300">{program.title || 'Program'}</p>
                        <p className="text-[10px] text-slate-400">
                          {program.universityName || program.university?.name || 'University'}
                        </p>
                      </td>

                      <td className="p-4">
                        {aiScore !== undefined && aiScore !== null ? (
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                                aiScore >= 80
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : aiScore >= 60
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}
                            >
                              {aiScore}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 italic">Not evaluated</span>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`badge badge-sm font-semibold uppercase ${
                            app.status === 'Accepted' || app.status === 'Verified'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : app.status === 'Rejected'
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : app.status === 'Under Review'
                              ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}
                        >
                          {app.status || 'Applied'}
                        </span>
                      </td>

                      <td className="p-4 text-right space-x-2">
                        {/* Run AI Evaluation Endpoint Button */}
                        <button
                          disabled={evaluatingId === app._id}
                          onClick={() => handleRunAiEvaluation(app._id)}
                          className="btn btn-xs bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 cursor-pointer"
                          title="Run AI Eligibility Evaluation"
                        >
                          {evaluatingId === app._id ? (
                            <span className="loading loading-spinner loading-xs"></span>
                          ) : (
                            <>
                              <Sparkles className="w-3 h-3" /> AI Eval
                            </>
                          )}
                        </button>

                        {/* Review Endpoint Trigger */}
                        <button
                          onClick={() => handleOpenReview(app)}
                          className="btn btn-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                        >
                          <FileSearch className="w-3 h-3" /> Review
                        </button>

                        {/* Details View Navigation */}
                        <button
                          onClick={() => navigate(`/applications/${app._id}`)}
                          className="btn btn-xs btn-ghost text-slate-400 hover:text-slate-200"
                          title="View Full Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Counselor Review Modal */}
      {reviewModalOpen && selectedApp && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-slate-100 text-base">Counselor Decision & Feedback</h3>
                <p className="text-[11px] text-slate-400">
                  Applicant: <span className="text-indigo-400 font-semibold">{selectedApp.student?.name}</span>
                </p>
              </div>
              <button
                onClick={() => setReviewModalOpen(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-300">Application Status</label>
                <select
                  className="select select-bordered select-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                  value={reviewForm.status}
                  onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                >
                  <option value="Under Review">Under Review</option>
                  <option value="Verified">Verified & Recommended</option>
                  <option value="Action Required">Action Required from Student</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-300">Counselor Remarks</label>
                <textarea
                  placeholder="Provide structured notes regarding academic eligibility, document validation, or next steps..."
                  className="textarea textarea-bordered w-full bg-slate-950 border-slate-700 text-xs text-slate-200 h-28 focus:border-indigo-500"
                  value={reviewForm.remarks}
                  onChange={(e) => setReviewForm({ ...reviewForm, remarks: e.target.value })}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="btn btn-sm btn-ghost text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-1 cursor-pointer"
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-xs"></span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Submit Review
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}