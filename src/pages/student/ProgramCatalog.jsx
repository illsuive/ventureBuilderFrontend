import { useEffect, useState } from 'react';
import { programApi, studentApi } from '../../api/services';
import toast from 'react-hot-toast';
import { GraduationCap, Bookmark, Send, Search } from 'lucide-react';

export default function ProgramCatalog() {
  const [programs, setPrograms] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [applyingId, setApplyingId] = useState(null);

  const loadCatalog = async () => {
    try {
      setLoading(true);
      const [progRes, profileRes] = await Promise.allSettled([
        programApi.getAll(),
        studentApi.getProfile(),
      ]);

      if (progRes.status === 'fulfilled') {
        const list = progRes.value.data?.programs || progRes.value.data?.data || progRes.value.data || [];
        setPrograms(Array.isArray(list) ? list : []);
      }

      if (profileRes.status === 'fulfilled') {
        const user = profileRes.value.data?.user || profileRes.value.data?.data || profileRes.value.data;
        const saved = user?.savedPrograms?.map((p) => p._id || p) || [];
        setSavedIds(saved);
      }
    } catch (err) {
      toast.error('Failed to load programs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleToggleSave = async (programId) => {
    try {
      await studentApi.toggleSaveProgram(programId);
      toast.success(savedIds.includes(programId) ? 'Removed from saved' : 'Added to saved');
      loadCatalog();
    } catch (err) {
      toast.error('Failed to update saved status');
    }
  };

  const handleApply = async (programId) => {
    try {
      setApplyingId(programId);
      await studentApi.applyToProgram({ programId });
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplyingId(null);
    }
  };

  const filteredPrograms = programs.filter(
    (p) =>
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.country?.toLowerCase().includes(search.toLowerCase()) ||
      (p.universityName || p.university?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-400" /> Program Catalog
          </h2>
          <p className="text-xs text-slate-400">Discover academic programs and submit direct applications.</p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search title, university, country..."
            className="input input-sm w-full bg-slate-900 border-slate-800 text-xs pl-9 text-slate-200"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <span className="loading loading-spinner loading-lg text-indigo-500"></span>
        </div>
      ) : filteredPrograms.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          No programs match your search query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPrograms.map((prog) => {
            const isSaved = savedIds.includes(prog._id);
            return (
              <div
                key={prog._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="badge badge-sm bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-semibold uppercase">
                      {prog.degreeType || 'Degree'}
                    </span>
                    <button
                      onClick={() => handleToggleSave(prog._id)}
                      className={`p-1.5 rounded-lg border transition-all ${
                        isSaved
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                      title={isSaved ? 'Unsave Program' : 'Save Program'}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-bold text-slate-100 text-sm">{prog.title}</h3>
                  <p className="text-xs text-slate-400">
                    {prog.universityName || prog.university?.name || 'University'} • {prog.country}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase">Annual Tuition</p>
                    <p className="font-bold text-slate-200">${prog.tuitionFeeUSD?.toLocaleString()} / yr</p>
                  </div>
                  <button
                    disabled={applyingId === prog._id}
                    onClick={() => handleApply(prog._id)}
                    className="btn btn-xs bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-1 cursor-pointer"
                  >
                    {applyingId === prog._id ? (
                      <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                      <>
                        <Send className="w-3 h-3" /> Apply
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}