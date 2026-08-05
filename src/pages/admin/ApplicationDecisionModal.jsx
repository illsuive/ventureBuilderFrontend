import { useState } from 'react';
import { adminApi } from '../../api/services';
import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, FileCheck } from 'lucide-react';

export default function ApplicationDecisionModal({ applicationId, currentStatus, onDecisionComplete }) {
  const [loading, setLoading] = useState(false);
  const [remarks, setRemarks] = useState('');

  const handleDecision = async (status) => {
    try {
      setLoading(true);
      await adminApi.finalizeDecision(applicationId, {
        status, // 'Accepted' or 'Rejected'
        adminRemarks: remarks,
      });
      toast.success(`Application marked as ${status}`);
      if (onDecisionComplete) onDecisionComplete();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record decision');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      <h4 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
        <FileCheck className="w-4 h-4 text-indigo-400" /> Final Administrative Decision
      </h4>

      <textarea
        placeholder="Enter official decision remarks or notes for the applicant..."
        className="textarea textarea-bordered w-full bg-slate-950 border-slate-700 text-xs text-slate-200 h-20"
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
      />

      <div className="flex gap-3">
        <button
          disabled={loading}
          onClick={() => handleDecision('Accepted')}
          className="btn btn-sm bg-emerald-600 hover:bg-emerald-500 text-white border-none flex-1 flex items-center justify-center gap-1 text-xs cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" /> Grant Admission
        </button>

        <button
          disabled={loading}
          onClick={() => handleDecision('Rejected')}
          className="btn btn-sm bg-rose-600 hover:bg-rose-500 text-white border-none flex-1 flex items-center justify-center gap-1 text-xs cursor-pointer"
        >
          <XCircle className="w-4 h-4" /> Reject Application
        </button>
      </div>
    </div>
  );
}