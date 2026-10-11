import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Calendar,
  Banknote,
  Bookmark,
  Sparkles,
  Info,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { MatchScoreRing } from '../common/MatchScoreRing.jsx';
import { SkillBadge } from '../common/SkillBadge.jsx';
import { MatchBreakdownModal } from './MatchBreakdownModal.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import api from '../../api/axiosClient.js';

export const InternshipCard = ({
  internship,
  matchData = null,
  isSavedInitial = false,
  onSaveToggle = null
}) => {
  const { isStudent, isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [showModal, setShowModal] = useState(false);
  const [savingLoading, setSavingLoading] = useState(false);

  // Match data might be on internship itself (e.g. from recommendations or annotated list)
  const effectiveMatch = matchData || internship.match || (internship.matchScore !== undefined ? {
    score: internship.matchScore,
    isEligible: internship.isEligible !== false,
    ineligibilityReasons: internship.ineligibilityReasons || [],
    breakdown: internship.breakdown || {},
    skillsSummary: {
      matchedRequiredSkills: internship.matchedSkills || [],
      missingRequiredSkills: internship.missingSkills || []
    },
    humanReadableReason: internship.matchReason || ''
  } : null);

  const matchedSkillsList = effectiveMatch?.skillsSummary?.matchedRequiredSkills || internship.matchedSkills || [];

  const handleToggleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast('Please sign in to save internships', 'info');
      navigate('/login');
      return;
    }

    if (!isStudent) {
      showToast('Only student accounts can bookmark postings', 'info');
      return;
    }

    try {
      setSavingLoading(true);
      if (isSaved) {
        await api.delete(`/saved-internships/${internship._id}`);
        setIsSaved(false);
        showToast('Internship removed from saved list', 'info');
      } else {
        await api.post('/saved-internships', { internshipId: internship._id });
        setIsSaved(true);
        showToast('Internship saved to bookmarks', 'success');
      }
      if (onSaveToggle) onSaveToggle(internship._id, !isSaved);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingLoading(false);
    }
  };

  const formattedStipend = internship.stipend
    ? `₹${internship.stipend.toLocaleString('en-IN')}/mo`
    : 'Unpaid / Certificate';

  return (
    <>
      <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between h-full group relative overflow-hidden">
        {/* Subtle top glow based on match */}
        {effectiveMatch && effectiveMatch.score >= 80 && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500" />
        )}

        <div>
          {/* Header: Company & Bookmark & Score */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-indigo-400 font-bold text-lg group-hover:border-indigo-500/50 transition-colors">
                {internship.companyProfile?.companyName?.[0] || internship.company?.name?.[0] || 'C'}
              </div>
              <div>
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider block">
                  {internship.domain}
                </span>
                <p className="text-xs text-slate-400 font-medium">
                  {internship.companyProfile?.companyName || internship.company?.name || 'Top Tech Partner'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Bookmark Button */}
              {isStudent && (
                <button
                  onClick={handleToggleBookmark}
                  disabled={savingLoading}
                  title={isSaved ? 'Remove bookmark' : 'Save internship'}
                  className={`p-2 rounded-xl border transition-all ${
                    isSaved
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                      : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-400' : ''}`} />
                </button>
              )}

              {/* Match Score Gauge if available */}
              {effectiveMatch && (
                <div className="flex-shrink-0">
                  <MatchScoreRing score={effectiveMatch.score} size="sm" showLabel={false} />
                </div>
              )}
            </div>
          </div>

          {/* Job Title */}
          <Link
            to={`/internships/${internship._id}`}
            className="block text-base sm:text-lg font-bold text-white hover:text-indigo-300 transition-colors mb-2.5 font-display line-clamp-1"
          >
            {internship.title}
          </Link>

          {/* Key Meta Badges: Location, Remote, Duration, Stipend */}
          <div className="flex flex-wrap items-center gap-2 mb-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/70 border border-slate-700/50">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{internship.isRemote ? 'Remote' : internship.location}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/70 border border-slate-700/50">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{internship.durationMonths} Mos</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 font-semibold">
              <Banknote className="w-3.5 h-3.5 text-emerald-400" />
              <span>{formattedStipend}</span>
            </span>
          </div>

          {/* Required Skills Chips */}
          <div className="space-y-1.5 mb-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Required Skills
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(internship.requiredSkills || []).slice(0, 4).map((skill, index) => {
                const isMatched = matchedSkillsList.some(
                  m => m.toLowerCase() === skill.toLowerCase()
                );
                return (
                  <SkillBadge
                    key={index}
                    name={skill}
                    status={isStudent ? (isMatched ? 'matched' : 'missing') : 'neutral'}
                    size="sm"
                  />
                );
              })}
              {(internship.requiredSkills || []).length > 4 && (
                <span className="text-xs text-slate-500 self-center pl-1 font-medium">
                  +{(internship.requiredSkills || []).length - 4} more
                </span>
              )}
            </div>
          </div>

          {/* Human Readable Match Explanation snippet if available */}
          {effectiveMatch && effectiveMatch.humanReadableReason && (
            <div className="mb-4 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-[11px] text-slate-300 flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <p className="line-clamp-2 leading-relaxed">
                {effectiveMatch.humanReadableReason}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 mt-auto">
          {effectiveMatch ? (
            <button
              onClick={() => setShowModal(true)}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Match Breakdown</span>
            </button>
          ) : (
            <span className="text-xs text-slate-500">
              Min CGPA: {internship.minCgpa || 'None'}
            </span>
          )}

          <Link
            to={`/internships/${internship._id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600/90 hover:bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 transition-all group-hover:gap-2"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Match Breakdown Deep Dive Modal */}
      {effectiveMatch && (
        <MatchBreakdownModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          internship={internship}
          match={effectiveMatch}
        />
      )}
    </>
  );
};

export default InternshipCard;
