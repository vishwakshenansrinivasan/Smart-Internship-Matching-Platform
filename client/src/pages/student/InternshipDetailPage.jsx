import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Calendar,
  Banknote,
  Bookmark,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  Users,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  Loader2
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import { MatchScoreRing } from '../../components/common/MatchScoreRing.jsx';
import { SkillBadge } from '../../components/common/SkillBadge.jsx';
import { Modal } from '../../components/common/Modal.jsx';

export const InternshipDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStudent, isAuthenticated } = useAuth();
  const { showToast } = useNotification();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [userApplication, setUserApplication] = useState(null);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/internships/${id}`);
      if (response.success && response.data) {
        setInternship(response.data);
        setUserApplication(response.data.userApplication || null);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to apply', 'info');
      navigate('/login');
      return;
    }

    try {
      setApplying(true);
      const res = await api.post('/applications', {
        internshipId: id,
        coverNote
      });

      if (res.success) {
        showToast('Application submitted successfully! Track status in My Applications.', 'success');
        setUserApplication(res.data);
        setApplyModalOpen(false);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm text-slate-400">Loading internship details...</p>
      </div>
    );
  }

  if (!internship) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Internship Not Found</h2>
        <Link to="/internships" className="text-sm text-indigo-400 hover:underline">
          ← Back to all postings
        </Link>
      </div>
    );
  }

  const match = internship.match;
  const isEligible = match ? match.isEligible : true;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <Link
        to="/internships"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Internships</span>
      </Link>

      {/* Hero Header Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400 font-extrabold text-2xl font-display">
              {internship.companyProfile?.companyName?.[0] || 'C'}
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block mb-0.5">
                {internship.domain}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
                {internship.title}
              </h1>
              <p className="text-sm text-slate-300 font-medium">
                {internship.companyProfile?.companyName || internship.company?.name}
              </p>
            </div>
          </div>

          {/* Action button: Apply or Status */}
          <div className="w-full sm:w-auto">
            {userApplication ? (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-600/50 text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Status: {userApplication.status}</span>
              </div>
            ) : isStudent ? (
              <button
                onClick={() => setApplyModalOpen(true)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Apply for this Role</span>
              </button>
            ) : !isAuthenticated ? (
              <Link
                to="/login"
                className="w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg transition-all inline-block text-center"
              >
                Sign In to Apply
              </Link>
            ) : null}
          </div>
        </div>

        {/* Quick Meta Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">Monthly Stipend</span>
            <span className="text-sm font-bold text-emerald-400">
              ₹{internship.stipend?.toLocaleString('en-IN') || 0} / mo
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">Location Format</span>
            <span className="text-sm font-bold text-slate-200">
              {internship.isRemote ? 'Remote' : internship.location}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">Duration</span>
            <span className="text-sm font-bold text-slate-200">
              {internship.durationMonths} Months
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">Open Positions</span>
            <span className="text-sm font-bold text-indigo-400">
              {internship.openings} Openings
            </span>
          </div>
        </div>
      </div>

      {/* Match Fit Score Breakdown Banner (for Student) */}
      {match && (
        <div className="glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 space-y-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <MatchScoreRing score={match.score} size="lg" showLabel={true} />
            <div className="flex-1 space-y-2 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h3 className="text-base font-bold text-white">
                  Calculated Candidate Fit Analysis
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {match.humanReadableReason}
              </p>

              {!isEligible && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 text-xs text-rose-300">
                  <AlertTriangle className="w-4 h-4 inline mr-1 text-rose-400" />
                  <span>Eligibility Warning: {match.ineligibilityReasons.join('; ')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Breakdown progress bars */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 border-t border-slate-800 text-[11px]">
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block">Req Skills (50%)</span>
              <span className="font-mono font-bold text-indigo-400">{match.breakdown?.requiredSkillsScore} pts</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block">Pref Skills (15%)</span>
              <span className="font-mono font-bold text-violet-400">{match.breakdown?.preferredSkillsScore} pts</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block">Interest (15%)</span>
              <span className="font-mono font-bold text-cyan-400">{match.breakdown?.interestScore} pts</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block">Eligibility (10%)</span>
              <span className="font-mono font-bold text-emerald-400">{match.breakdown?.eligibilityScore} pts</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block">Preferences (10%)</span>
              <span className="font-mono font-bold text-amber-400">{match.breakdown?.preferenceScore} pts</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Description & Skill Matrix (Left 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold font-display text-white">Role Overview & Responsibilities</h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {internship.description}
            </p>
          </div>

          {/* Required Skills Matrix */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
            <h3 className="text-base font-bold font-display text-white">Required Prerequisites</h3>
            <div className="flex flex-wrap gap-2">
              {(internship.requiredSkills || []).map((skill, i) => {
                const isMatched = match?.skillsSummary?.matchedRequiredSkills?.some(
                  s => s.toLowerCase() === skill.toLowerCase()
                );
                return (
                  <SkillBadge
                    key={i}
                    name={skill}
                    status={isStudent ? (isMatched ? 'matched' : 'missing') : 'neutral'}
                  />
                );
              })}
            </div>
          </div>

          {/* Preferred Skills */}
          {internship.preferredSkills?.length > 0 && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
              <h3 className="text-base font-bold font-display text-white">Preferred / Nice-to-Have Skills</h3>
              <div className="flex flex-wrap gap-2">
                {internship.preferredSkills.map((skill, i) => (
                  <SkillBadge key={i} name={skill} status="neutral" />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Requirements & Company Sidebar (Right col) */}
        <div className="space-y-6">
          {/* Eligibility Criteria */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3 text-xs">
            <h4 className="text-sm font-bold font-display text-white mb-2">Eligibility Criteria</h4>
            <div className="space-y-2 text-slate-300">
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">Minimum CGPA</span>
                <span className="font-semibold text-white">{internship.minCgpa ? `${internship.minCgpa} / 10` : 'None'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">Eligible Years</span>
                <span className="font-semibold text-white">{internship.eligibleYears?.join(', ') || 'All years'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">Application Deadline</span>
                <span className="font-semibold text-white">{new Date(internship.deadline).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Company Card */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3 text-xs">
            <h4 className="text-sm font-bold font-display text-white mb-2">About The Company</h4>
            <p className="text-slate-300 leading-relaxed">
              {internship.companyProfile?.description || 'Leading technology and product engineering organization.'}
            </p>
            <div className="pt-2 border-t border-slate-800 text-slate-400 space-y-1">
              <div>Industry: <strong className="text-slate-200">{internship.companyProfile?.industry || 'Technology'}</strong></div>
              <div>Headquarters: <strong className="text-slate-200">{internship.companyProfile?.location || 'India'}</strong></div>
              {internship.companyProfile?.website && (
                <div>
                  <a
                    href={internship.companyProfile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline"
                  >
                    Visit Company Website →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Apply for ${internship.title}`}
      >
        <form onSubmit={handleApply} className="space-y-4">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300">
            <div className="flex items-center justify-between font-semibold mb-1">
              <span>Your Profile Score Snapshot:</span>
              <span className="text-indigo-400 font-mono font-bold">{match?.score || 85}% Fit</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Your verified resume, CGPA ({user?.profile?.cgpa || '8.5'}), and skill tags will be automatically submitted to the recruiter.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Cover Note / Why Are You a Great Fit? (Optional)
            </label>
            <textarea
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Highlight relevant projects, GitHub repos, or specific motivation for this role..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setApplyModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={applying}
              className="px-6 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
            >
              {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Submit Application</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InternshipDetailPage;
