import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Users,
  Award,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  FileText,
  ExternalLink,
  MessageSquare,
  Sparkles,
  AlertTriangle,
  Loader2,
  ChevronDown
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { MatchScoreRing } from '../../components/common/MatchScoreRing.jsx';
import { SkillBadge } from '../../components/common/SkillBadge.jsx';
import { Modal } from '../../components/common/Modal.jsx';

export const ApplicantsViewPage = () => {
  const { internshipId } = useParams();
  const { showToast } = useNotification();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(null);

  // Reviewer Note Modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [statusToSet, setStatusToSet] = useState('');
  const [reviewerNotes, setReviewerNotes] = useState('');

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/applications/internship/${internshipId}`);
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, [internshipId]);

  const handleOpenStatusModal = (app, newStatus) => {
    setSelectedApp(app);
    setStatusToSet(newStatus);
    setReviewerNotes(app.reviewerNotes || '');
  };

  const handleConfirmStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedApp || !statusToSet) return;

    try {
      setStatusUpdating(selectedApp._id);
      const res = await api.patch(`/applications/${selectedApp._id}/status`, {
        status: statusToSet,
        reviewerNotes
      });

      if (res.success) {
        showToast(`Candidate marked as "${statusToSet}"`, 'success');
        setData(prev => ({
          ...prev,
          applicants: prev.applicants.map(a =>
            a._id === selectedApp._id ? { ...a, status: statusToSet, reviewerNotes } : a
          )
        }));
        setSelectedApp(null);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setStatusUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm text-slate-400">Loading ranked applicant pool...</p>
      </div>
    );
  }

  const internship = data?.internship || {};
  const applicants = data?.applicants || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/company/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </Link>

      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Algorithmic Candidate Ranking
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
            {internship.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {applicants.length} candidates automatically ordered by weighted prerequisite overlap, eligibility, and profile compatibility.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800">
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Total Pool</span>
            <span className="text-xl font-bold font-display text-white">{applicants.length}</span>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Target Openings</span>
            <span className="text-xl font-bold font-display text-indigo-400">{internship.openings || 1}</span>
          </div>
        </div>
      </div>

      {/* Applicants List */}
      {applicants.length > 0 ? (
        <div className="space-y-4">
          {applicants.map((item, index) => {
            const student = item.student || {};
            const profile = item.studentProfile || {};
            const match = item.liveMatch || {};
            const isEligible = match.isEligible;
            const score = match.score || item.matchScore || 0;

            let statusColor = 'bg-blue-500/10 text-blue-400 border-blue-500/30';
            if (item.status === 'Shortlisted') statusColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
            if (item.status === 'Selected') statusColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
            if (item.status === 'Rejected') statusColor = 'bg-rose-500/10 text-rose-400 border-rose-500/30';

            return (
              <div
                key={item._id}
                className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-slate-700 transition-colors relative"
              >
                {/* Ranking Tag */}
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                    Rank #{index + 1}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusColor}`}>
                    {item.status}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  {/* Match ring */}
                  <MatchScoreRing score={score} size="md" showLabel={true} />

                  {/* Student Details */}
                  <div className="flex-1 space-y-1">
                    <h3 className="text-lg font-bold text-white font-display">
                      {student.name}
                    </h3>
                    <p className="text-xs text-indigo-300 font-medium">
                      {profile.college || 'University'} • {profile.degree || 'Degree'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                      <span>CGPA: <strong className="text-slate-200">{profile.cgpa || 'N/A'}</strong></span>
                      <span>•</span>
                      <span>Year: <strong className="text-slate-200">{profile.year || 'N/A'}</strong></span>
                      <span>•</span>
                      <span>Email: <strong className="text-slate-200">{student.email}</strong></span>
                      {profile.resumeLink && (
                        <>
                          <span>•</span>
                          <a
                            href={profile.resumeLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>Resume</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Algorithmic Reason Sentence */}
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <span className="font-semibold text-indigo-300">Matching Assessment: </span>
                    {match.humanReadableReason}
                  </p>
                </div>

                {/* Ineligibility Alert if hard failed */}
                {!isEligible && (
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/40 text-xs text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span>Failed minimum criteria: {match.ineligibilityReasons?.join('; ')}</span>
                  </div>
                )}

                {/* Candidate Skill Chips */}
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-1.5">
                    Candidate Skills Portfolio:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(profile.skills || []).map((s, i) => {
                      const isRequired = (internship.requiredSkills || []).some(
                        req => req.toLowerCase() === s.toLowerCase()
                      );
                      return (
                        <SkillBadge
                          key={i}
                          name={s}
                          status={isRequired ? 'matched' : 'neutral'}
                          size="sm"
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Cover Note if provided */}
                {item.coverNote && (
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-400">
                    <span className="font-semibold text-slate-300 block mb-0.5">Cover Note:</span>
                    <p className="italic">{item.coverNote}</p>
                  </div>
                )}

                {/* Action Buttons: Shortlist, Select, Reject */}
                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Applied {new Date(item.appliedAt).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenStatusModal(item, 'Shortlisted')}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-colors"
                    >
                      Shortlist Candidate
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenStatusModal(item, 'Selected')}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors"
                    >
                      Select / Hire
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenStatusModal(item, 'Rejected')}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-16 text-center rounded-2xl bg-slate-900/40 border border-slate-800">
          <Users className="w-8 h-8 text-slate-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No applicants yet</h3>
          <p className="text-xs text-slate-400">
            Once students apply, they will appear here ranked automatically by match score.
          </p>
        </div>
      )}

      {/* Reviewer Status Update Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={`Update Candidate Status to: ${statusToSet}`}
      >
        <form onSubmit={handleConfirmStatusUpdate} className="space-y-4">
          <p className="text-xs text-slate-300">
            You are setting <strong>{selectedApp?.student?.name}</strong>'s status to{' '}
            <strong className="text-indigo-400">{statusToSet}</strong>.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Reviewer Notes / Interview Next Steps (Visible to Student)
            </label>
            <textarea
              rows={3}
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="e.g. Selected for Technical Round 1 on Thursday at 2 PM. Please prepare system design concepts..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setSelectedApp(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={Boolean(statusUpdating)}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
            >
              {statusUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Confirm Status Update</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ApplicantsViewPage;
