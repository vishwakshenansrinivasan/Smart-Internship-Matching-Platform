import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Sparkles,
  MapPin,
  Calendar,
  Banknote,
  Users,
  Plus,
  X,
  Send,
  Loader2
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { useNotification } from '../../context/NotificationContext.jsx';

const DOMAINS = [
  'Web Development',
  'Artificial Intelligence',
  'Data Science',
  'DevOps',
  'Backend Engineering',
  'Frontend Engineering',
  'Cybersecurity',
  'Mobile App Development',
  'UI/UX Design',
  'Software Engineering'
];

export const PostInternshipPage = () => {
  const navigate = useNavigate();
  const { showToast } = useNotification();

  const [formData, setFormData] = useState({
    title: '',
    domain: 'Web Development',
    description: '',
    requiredSkills: ['React', 'Node.js'],
    preferredSkills: ['Docker', 'AWS'],
    minCgpa: 7.5,
    eligibleYears: [3, 4],
    location: 'Bangalore',
    isRemote: true,
    durationMonths: 6,
    stipend: 30000,
    openings: 2,
    deadline: new Date(+new Date() + 30 * 86400000).toISOString().split('T')[0]
  });

  const [newReqSkill, setNewReqSkill] = useState('');
  const [newPrefSkill, setNewPrefSkill] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddReqSkill = () => {
    const trimmed = newReqSkill.trim();
    if (!trimmed) return;
    if (!formData.requiredSkills.includes(trimmed)) {
      setFormData(prev => ({ ...prev, requiredSkills: [...prev.requiredSkills, trimmed] }));
    }
    setNewReqSkill('');
  };

  const handleRemoveReqSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(s => s !== skill)
    }));
  };

  const handleAddPrefSkill = () => {
    const trimmed = newPrefSkill.trim();
    if (!trimmed) return;
    if (!formData.preferredSkills.includes(trimmed)) {
      setFormData(prev => ({ ...prev, preferredSkills: [...prev.preferredSkills, trimmed] }));
    }
    setNewPrefSkill('');
  };

  const handleRemovePrefSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      preferredSkills: prev.preferredSkills.filter(s => s !== skill)
    }));
  };

  const handleYearToggle = (year) => {
    setFormData(prev => {
      const exists = prev.eligibleYears.includes(year);
      return {
        ...prev,
        eligibleYears: exists
          ? prev.eligibleYears.filter(y => y !== year)
          : [...prev.eligibleYears, year]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.requiredSkills.length === 0) {
      showToast('Please add at least one required prerequisite skill', 'warning');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/internships', formData);
      if (res.success) {
        showToast('Internship posted successfully! Matching algorithm is now active.', 'success');
        navigate('/company/dashboard');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
          Post an Internship Opportunity
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Specify role requirements, technical skill expectations, and eligibility thresholds to enable candidate ranking.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Info */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-5">
          <h2 className="text-base font-bold font-display text-white pb-3 border-b border-slate-800">
            Role Basics & Description
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Internship Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Full Stack React & Node Intern"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Technical Domain
              </label>
              <select
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {DOMAINS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Role Description & Key Deliverables
            </label>
            <textarea
              rows={4}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what the student will work on, day-to-day projects, tools used, and mentoring structure..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Technical Skills Setup */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-5">
          <h2 className="text-base font-bold font-display text-white pb-3 border-b border-slate-800">
            Skills Weighting Configuration
          </h2>

          {/* Required Skills */}
          <div>
            <label className="block text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1.5">
              Required Prerequisites (50% Fit Weight - Mandatory)
            </label>
            <div className="flex gap-2 mb-2.5">
              <input
                type="text"
                value={newReqSkill}
                onChange={(e) => setNewReqSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddReqSkill();
                  }
                }}
                placeholder="e.g. React, Node.js, Python..."
                className="flex-1 px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddReqSkill}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                + Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 min-h-[48px]">
              {formData.requiredSkills.map(s => (
                <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-indigo-950/80 text-indigo-200 border border-indigo-600/40">
                  <span>{s}</span>
                  <button type="button" onClick={() => handleRemoveReqSkill(s)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Preferred Skills */}
          <div>
            <label className="block text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1.5">
              Preferred Bonus Skills (15% Fit Weight - Nice to have)
            </label>
            <div className="flex gap-2 mb-2.5">
              <input
                type="text"
                value={newPrefSkill}
                onChange={(e) => setNewPrefSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPrefSkill();
                  }
                }}
                placeholder="e.g. Docker, AWS, GraphQL..."
                className="flex-1 px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddPrefSkill}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-500 text-white"
              >
                + Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 min-h-[48px]">
              {formData.preferredSkills.map(s => (
                <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-violet-950/80 text-violet-200 border border-violet-600/40">
                  <span>{s}</span>
                  <button type="button" onClick={() => handleRemovePrefSkill(s)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Eligibility & Logistics */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-5">
          <h2 className="text-base font-bold font-display text-white pb-3 border-b border-slate-800">
            Eligibility Gating & Compensation
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Minimum CGPA Cutoff
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={formData.minCgpa}
                onChange={(e) => setFormData({ ...formData, minCgpa: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Monthly Stipend (₹ INR)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={formData.stipend}
                onChange={(e) => setFormData({ ...formData, stipend: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Duration (Months)
              </label>
              <input
                type="number"
                min="1"
                max="24"
                value={formData.durationMonths}
                onChange={(e) => setFormData({ ...formData, durationMonths: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Academic Years Checkboxes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Eligible Academic Graduation Years
            </label>
            <div className="flex flex-wrap gap-3">
              {[1, 2, 3, 4, 5].map(year => (
                <button
                  type="button"
                  key={year}
                  onClick={() => handleYearToggle(year)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    formData.eligibleYears.includes(year)
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  Year {year}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Bangalore, Mumbai"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isRemote}
                  onChange={(e) => setFormData({ ...formData, isRemote: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700"
                />
                <span className="text-xs font-semibold text-slate-200">
                  Remote Eligible Role
                </span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Open Positions
              </label>
              <input
                type="number"
                min="1"
                value={formData.openings}
                onChange={(e) => setFormData({ ...formData, openings: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-xl shadow-indigo-600/30 transition-all flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Publishing Posting...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Publish Internship Posting</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostInternshipPage;
