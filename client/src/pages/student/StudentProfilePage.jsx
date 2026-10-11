import React, { useState, useEffect } from 'react';
import {
  User,
  GraduationCap,
  Sparkles,
  Award,
  MapPin,
  Clock,
  FileText,
  Github,
  Linkedin,
  Globe,
  Plus,
  X,
  Save,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import api from '../../api/axiosClient.js';
import { SkillBadge } from '../../components/common/SkillBadge.jsx';

const POPULAR_SKILLS = [
  'React', 'Node.js', 'Python', 'TypeScript', 'JavaScript', 'MongoDB',
  'PostgreSQL', 'Docker', 'Kubernetes', 'AWS', 'Machine Learning', 'Git',
  'Tailwind CSS', 'Next.js', 'Java', 'Spring Boot', 'C++', 'Go'
];

const POPULAR_INTERESTS = [
  'Web Development', 'Full Stack', 'Artificial Intelligence', 'Data Science',
  'Cloud Computing', 'DevOps', 'Cybersecurity', 'Mobile App Development', 'UI/UX Design'
];

export const StudentProfilePage = () => {
  const { user, profile, updateProfile, refreshUser } = useAuth();
  const { showToast } = useNotification();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    college: profile?.college || '',
    degree: profile?.degree || 'B.Tech Computer Science',
    year: profile?.year || 3,
    cgpa: profile?.cgpa || 8.5,
    skills: profile?.skills || [],
    interests: profile?.interests || [],
    preferredLocation: profile?.preferredLocation || 'Bangalore',
    preferredRemote: profile?.preferredRemote !== false,
    preferredDuration: profile?.preferredDuration || 6,
    resumeLink: profile?.resumeLink || '',
    bio: profile?.bio || '',
    githubUrl: profile?.githubUrl || '',
    linkedinUrl: profile?.linkedinUrl || '',
    portfolioUrl: profile?.portfolioUrl || ''
  });

  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        college: profile.college || '',
        degree: profile.degree || 'B.Tech Computer Science',
        year: profile.year || 3,
        cgpa: profile.cgpa || 8.5,
        skills: profile.skills || [],
        interests: profile.interests || [],
        preferredLocation: profile.preferredLocation || 'Bangalore',
        preferredRemote: profile.preferredRemote !== false,
        preferredDuration: profile.preferredDuration || 6,
        resumeLink: profile.resumeLink || '',
        bio: profile.bio || '',
        githubUrl: profile.githubUrl || '',
        linkedinUrl: profile.linkedinUrl || '',
        portfolioUrl: profile.portfolioUrl || ''
      }));
    }
  }, [profile]);

  const handleAddSkill = (skillToAdd) => {
    const trimmed = (skillToAdd || newSkill).trim();
    if (!trimmed) return;

    if (formData.skills.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`"${trimmed}" is already added`, 'info');
      setNewSkill('');
      return;
    }

    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, trimmed]
    }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const handleAddInterest = (interestToAdd) => {
    const trimmed = (interestToAdd || newInterest).trim();
    if (!trimmed) return;

    if (formData.interests.some(i => i.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`"${trimmed}" is already added`, 'info');
      setNewInterest('');
      return;
    }

    setFormData(prev => ({
      ...prev,
      interests: [...prev.interests, trimmed]
    }));
    setNewInterest('');
  };

  const handleRemoveInterest = (interestToRemove) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interestToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const response = await api.put('/students/profile', formData);
      if (response.success && response.data) {
        updateProfile(response.data);
        await refreshUser();
        showToast('Profile and matching preferences updated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
          Student Profile & Matching Preferences
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          The matching engine continuously computes recommendations based on your verified skills, interests, and academic credentials.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Academic & Personal Info */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-5">
          <h2 className="text-base font-bold font-display text-white flex items-center gap-2 pb-3 border-b border-slate-800">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
            <span>Academic Background & Eligibility Data</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                College / Institute
              </label>
              <input
                type="text"
                required
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                placeholder="e.g. IIT Bombay, BITS Pilani"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Degree & Branch
              </label>
              <input
                type="text"
                required
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                placeholder="e.g. B.Tech Computer Science"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Current Year
                </label>
                <select
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                  <option value={5}>5th Year (Dual)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  CGPA (0.0 - 10.0)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Skills & Tags (Weight: 50% + 15%) */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span>Technical Skills (50% Fit Weight)</span>
            </h2>
            <span className="text-xs text-indigo-400 font-semibold font-mono">
              {formData.skills.length} skills listed
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Add Skills (Press Enter or click Add)
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="e.g. React, Docker, Python, PostgreSQL..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => handleAddSkill()}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            {/* Current Skills Chips */}
            <div className="flex flex-wrap gap-2 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 min-h-[56px] items-center">
              {formData.skills.length > 0 ? (
                formData.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-indigo-950/70 text-indigo-200 border border-indigo-600/40"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-indigo-400 hover:text-white transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">
                  No skills added yet. Type above or click from suggestions below.
                </span>
              )}
            </div>

            {/* Popular Quick Suggestions */}
            <div className="mt-3">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                Suggested skills:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SKILLS.filter(s => !formData.skills.includes(s)).map((skill, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAddSkill(skill)}
                    className="px-2.5 py-0.5 rounded-lg text-xs bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-indigo-300 border border-slate-800 hover:border-slate-700 transition-colors"
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Career Interests & Preferences */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              <span>Domain Interests & Work Preferences</span>
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Career Interests (15% Domain Match Weight)
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInterest();
                  }
                }}
                placeholder="e.g. Web Development, AI/ML, Cloud Computing..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => handleAddInterest()}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 min-h-[56px] items-center mb-3">
              {formData.interests.length > 0 ? (
                formData.interests.map((interest, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-violet-950/70 text-violet-200 border border-violet-600/40"
                  >
                    <span>{interest}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(interest)}
                      className="text-violet-400 hover:text-white transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">No interests added yet.</span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {POPULAR_INTERESTS.filter(i => !formData.interests.includes(i)).map((interest, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAddInterest(interest)}
                  className="px-2.5 py-0.5 rounded-lg text-xs bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-violet-300 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  + {interest}
                </button>
              ))}
            </div>
          </div>

          {/* Preferences Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Preferred Location
              </label>
              <input
                type="text"
                value={formData.preferredLocation}
                onChange={(e) => setFormData({ ...formData, preferredLocation: e.target.value })}
                placeholder="e.g. Bangalore, Hyderabad, Flexible"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Preferred Duration (Months)
              </label>
              <select
                value={formData.preferredDuration}
                onChange={(e) => setFormData({ ...formData, preferredDuration: Number(e.target.value) })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value={2}>2 Months (Summer)</option>
                <option value={3}>3 Months</option>
                <option value={6}>6 Months (Semester)</option>
                <option value={12}>12 Months</option>
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={formData.preferredRemote}
                  onChange={(e) => setFormData({ ...formData, preferredRemote: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700"
                />
                <span className="text-xs font-semibold text-slate-200">
                  Open to / Prefer Remote Roles
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Card 4: Links and Bio */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-4">
          <h2 className="text-base font-bold font-display text-white flex items-center gap-2 pb-3 border-b border-slate-800">
            <FileText className="w-5 h-5 text-indigo-400" />
            <span>Resume & Public Links</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Resume Link (Google Drive / Cloud URL)
              </label>
              <input
                type="url"
                value={formData.resumeLink}
                onChange={(e) => setFormData({ ...formData, resumeLink: e.target.value })}
                placeholder="https://drive.google.com/your-resume.pdf"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                GitHub Profile URL
              </label>
              <input
                type="url"
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                placeholder="https://github.com/username"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Short Bio / Statement of Purpose
            </label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Tell hiring teams about your core areas of interest, hackathon awards, or key projects..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Action Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50 transition-all shadow-xl shadow-indigo-600/30 flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile & Recalculate Matches</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentProfilePage;
