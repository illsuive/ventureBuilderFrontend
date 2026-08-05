import { useEffect, useState } from 'react';
import { programApi, adminApi } from '../../api/services';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, GraduationCap, X } from 'lucide-react';

const ALLOWED_FIELDS_OF_STUDY = [
  'Computer Science',
  'Business & Management',
  'Engineering',
  'Data Science',
  'Healthcare',
  'Arts',
];

const ALLOWED_INTAKE_TERMS = ['Fall', 'Spring', 'Summer'];

export default function ProgramManagement() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    university: '',
    country: '',
    fieldOfStudy: 'Computer Science',
    degreeType: 'Master',
    durationMonths: '24',
    tuitionFeeUSD: '',
    minIeltsScore: '6.0',
    intakeTerms: ['Fall', 'Spring'],
  });

  const loadPrograms = async () => {
    try {
      setLoading(true);
      const res = await programApi.getAll();
      const list = res.data?.programs || res.data?.data || res.data || [];
      setPrograms(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load program catalog:', err);
      toast.error('Failed to fetch program catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrograms();
  }, []);

  const handleOpenModal = (program = null) => {
    if (program) {
      const uVal =
        typeof program.university === 'object'
          ? program.university?._id || program.university?.name
          : program.university || program.universityName || '';

      setEditingProgram(program);
      setFormData({
        title: program.title || '',
        university: uVal,
        country: program.country || '',
        fieldOfStudy: program.fieldOfStudy || 'Computer Science',
        degreeType: program.degreeType || 'Master',
        durationMonths: program.durationMonths || '24',
        tuitionFeeUSD: program.tuitionFeeUSD || '',
        minIeltsScore: program.minIeltsScore || '6.0',
        intakeTerms: program.intakeTerms || ['Fall', 'Spring'],
      });
    } else {
      setEditingProgram(null);
      setFormData({
        title: '',
        university: '',
        country: '',
        fieldOfStudy: 'Computer Science',
        degreeType: 'Master',
        durationMonths: '24',
        tuitionFeeUSD: '',
        minIeltsScore: '6.0',
        intakeTerms: ['Fall', 'Spring'],
      });
    }
    setModalOpen(true);
  };

  const handleIntakeToggle = (term) => {
    if (formData.intakeTerms.includes(term)) {
      setFormData({
        ...formData,
        intakeTerms: formData.intakeTerms.filter((t) => t !== term),
      });
    } else {
      setFormData({
        ...formData,
        intakeTerms: [...formData.intakeTerms, term],
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Format payload to strictly match Mongoose schema validation
      const payload = {
        title: formData.title.trim(),
        university: formData.university.trim(),
        country: formData.country.trim(),
        fieldOfStudy: formData.fieldOfStudy.trim(),
        degreeType: formData.degreeType,
        durationMonths: Number(formData.durationMonths),
        tuitionFeeUSD: Number(formData.tuitionFeeUSD),
        minIeltsScore: Number(formData.minIeltsScore),
        intakeTerms: formData.intakeTerms,
      };

      if (editingProgram) {
        await adminApi.updateProgram(editingProgram._id, payload);
        toast.success('Program updated successfully');
      } else {
        await adminApi.createProgram(payload);
        toast.success('New program published');
      }
      setModalOpen(false);
      loadPrograms();
    } catch (err) {
      console.error('Program submission error:', err);
      toast.error(err.response?.data?.message || 'Failed to save program');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this program?')) return;
    try {
      await adminApi.deleteProgram(id);
      toast.success('Program removed');
      loadPrograms();
    } catch (err) {
      toast.error('Failed to delete program');
    }
  };

  return (
    <div className="space-y-6 text-slate-200">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-100">
            <GraduationCap className="w-5 h-5 text-indigo-400" /> Program Management
          </h2>
          <p className="text-xs text-slate-400">Add, modify, or deprecate academic offerings.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Program
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-8">
          <span className="loading loading-spinner text-indigo-500"></span>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="table w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="p-4">Title & Field</th>
                <th className="p-4">University & Country</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Tuition (USD)</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {programs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-slate-400">
                    No active programs found in catalog.
                  </td>
                </tr>
              ) : (
                programs.map((prog) => {
                  const uDisplay =
                    typeof prog.university === 'object'
                      ? prog.university?.name
                      : prog.university || prog.universityName || 'N/A';

                  return (
                    <tr key={prog._id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-4">
                        <p className="font-semibold text-slate-100">{prog.title}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="badge badge-xs bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-medium">
                            {prog.degreeType}
                          </span>
                          <span className="text-[10px] text-slate-400">{prog.fieldOfStudy}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-300">
                        {uDisplay} • {prog.country}
                      </td>
                      <td className="p-4 text-slate-300">{prog.durationMonths} Mos</td>
                      <td className="p-4 font-bold text-slate-200">
                        ${prog.tuitionFeeUSD?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenModal(prog)}
                          className="btn btn-ghost btn-xs text-indigo-400 hover:bg-indigo-500/10"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(prog._id)}
                          className="btn btn-ghost btn-xs text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100">
                {editingProgram ? 'Edit Program' : 'Create New Program'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  Program Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Master of Science in Computer Science"
                  className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  University ID or Name
                </label>
                <input
                  type="text"
                  placeholder="University ObjectId or Full Name"
                  className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                  value={formData.university}
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  Field of Study (Enum)
                </label>
                <select
                  className="select select-bordered select-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                  value={formData.fieldOfStudy}
                  onChange={(e) => setFormData({ ...formData, fieldOfStudy: e.target.value })}
                  required
                >
                  {ALLOWED_FIELDS_OF_STUDY.map((field) => (
                    <option key={field} value={field}>
                      {field}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Canada"
                    className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    Degree Type
                  </label>
                  <select
                    className="select select-bordered select-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                    value={formData.degreeType}
                    onChange={(e) => setFormData({ ...formData, degreeType: e.target.value })}
                  >
                    <option value="Bachelor">Bachelor</option>
                    <option value="Master">Master</option>
                    <option value="PhD">PhD</option>
                    <option value="Diploma">Diploma</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    Duration (Mos)
                  </label>
                  <input
                    type="number"
                    placeholder="24"
                    className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                    value={formData.durationMonths}
                    onChange={(e) =>
                      setFormData({ ...formData, durationMonths: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    Tuition (USD)
                  </label>
                  <input
                    type="number"
                    placeholder="25000"
                    className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                    value={formData.tuitionFeeUSD}
                    onChange={(e) => setFormData({ ...formData, tuitionFeeUSD: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    Min IELTS
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="6.0"
                    className="input input-bordered input-sm w-full bg-slate-950 border-slate-700 text-xs text-slate-200"
                    value={formData.minIeltsScore}
                    onChange={(e) => setFormData({ ...formData, minIeltsScore: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  Intake Terms
                </label>
                <div className="flex items-center gap-2 pt-1">
                  {ALLOWED_INTAKE_TERMS.map((term) => {
                    const isSelected = formData.intakeTerms.includes(term);
                    return (
                      <button
                        type="button"
                        key={term}
                        onClick={() => handleIntakeToggle(term)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40'
                            : 'bg-slate-950 text-slate-500 border-slate-800'
                        }`}
                      >
                        {term}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-sm bg-indigo-600 hover:bg-indigo-500 text-white w-full border-none mt-3 cursor-pointer"
              >
                Save Program
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}