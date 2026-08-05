import { useEffect, useState } from 'react';
import { studentApi } from '../../api/services';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FileText, Eye, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await studentApi.getMyApplications();
      const list = res.data?.applications || res.data?.data || res.data || [];
      setApplications(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error('Failed to load your applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-slate-200">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-400" /> My Applications
        </h2>
        <p className="text-xs text-slate-400">Track application progress and review counselor feedback.</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <span className="loading loading-spinner loading-lg text-indigo-500"></span>
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
          You haven't submitted any program applications yet.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="table w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="p-4">Program & University</th>
                <th className="p-4">Date Applied</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {applications.map((app) => {
                const program = app.program || {};
                return (
                  <tr key={app._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-100">{program.title || 'Program'}</p>
                      <p className="text-[10px] text-slate-500">
                        {program.universityName || program.university?.name || 'University'} • {program.country}
                      </p>
                    </td>

                    <td className="p-4 text-slate-400">
                      {new Date(app.createdAt || Date.now()).toLocaleDateString()}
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

                    <td className="p-4 text-right">
                      <button
                        onClick={() => navigate(`/applications/${app._id}`)}
                        className="btn btn-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" /> View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}