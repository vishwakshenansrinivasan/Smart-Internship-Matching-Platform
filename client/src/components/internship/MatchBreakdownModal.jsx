import React from 'react';
import { Modal } from '../common/Modal.jsx';
import { SkillBadge } from '../common/SkillBadge.jsx';
import { MatchScoreRing } from '../common/MatchScoreRing.jsx';
import { CheckCircle2, XCircle, Info, Sparkles, Sliders, MapPin, Calendar, Award } from 'lucide-react';

export const MatchBreakdownModal = ({ isOpen, onClose, internship, match }) => {
  if (!internship || !match) return null;

  const {
    score = 0,
    isEligible = true,
    ineligibilityReasons = [],
    breakdown = {},
    skillsSummary = {},
    humanReadableReason = ''
  } = match;

  const {
    requiredSkillsScore = 0,
    preferredSkillsScore = 0,
    interestScore = 0,
    eligibilityScore = 0,
    preferenceScore = 0
  } = breakdown;

  const matchedRequired = skillsSummary.matchedRequiredSkills || [];
  const missingRequired = skillsSummary.missingRequiredSkills || [];
  const matchedPreferred = skillsSummary.matchedPreferredSkills || [];
  const missingPreferred = skillsSummary.missingPreferredSkills || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Match Score Deep Dive & Fit Breakdown"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Top Summary Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60">
          <MatchScoreRing score={score} size="lg" showLabel={true} />
          <div className="flex-1 text-center sm:text-left">
            <h4 className="text-lg font-bold text-white">{internship.title}</h4>
            <p className="text-xs text-indigo-400 font-semibold mb-2">
              {internship.companyProfile?.companyName || internship.company?.name} • {internship.domain}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <span className="font-semibold text-indigo-300">Explanation: </span>
              {humanReadableReason}
            </p>
          </div>
        </div>

        {/* Hard Eligibility Gate Notice */}
        {!isEligible && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-600/40 text-rose-200">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <h5 className="text-sm font-bold">Role Disqualification Criteria Triggered</h5>
            </div>
            <ul className="list-disc list-inside text-xs space-y-1 text-rose-300 ml-1">
              {ineligibilityReasons.map((reason, i) => (
                <li key={i}>{reason}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 5-Factor Weighted Score Breakdown Bars */}
        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>Weighted Formula Components (0 - 100%)</span>
          </h5>

          <div className="space-y-3">
            {/* 1. Required Skills (50%) */}
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200">1. Required Skills Overlap (Weight: 50%)</span>
                <span className="font-mono font-bold text-indigo-400">
                  {requiredSkillsScore} / 50 pts
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(requiredSkillsScore / 50) * 100}%` }}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-400">
                Matched {matchedRequired.length} of {matchedRequired.length + missingRequired.length} mandatory skills
              </div>
            </div>

            {/* 2. Preferred Skills (15%) */}
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200">2. Preferred Skills Overlap (Weight: 15%)</span>
                <span className="font-mono font-bold text-violet-400">
                  {preferredSkillsScore} / 15 pts
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-violet-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(preferredSkillsScore / 15) * 100}%` }}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-400">
                Matched {matchedPreferred.length} bonus skills
              </div>
            </div>

            {/* 3. Interest & Domain Alignment (15%) */}
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200">3. Interest & Domain Alignment (Weight: 15%)</span>
                <span className="font-mono font-bold text-cyan-400">
                  {interestScore} / 15 pts
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(interestScore / 15) * 100}%` }}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-400">
                Evaluates student career interest tags against role domain ({internship.domain})
              </div>
            </div>

            {/* 4. Eligibility Score (10%) */}
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200">4. CGPA & Academic Eligibility (Weight: 10%)</span>
                <span className="font-mono font-bold text-emerald-400">
                  {eligibilityScore} / 10 pts
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(eligibilityScore / 10) * 100}%` }}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-2">
                <span>Min CGPA required: {internship.minCgpa || 'None'}</span>
                <span>•</span>
                <span>Eligible Years: {internship.eligibleYears?.join(', ') || 'All'}</span>
              </div>
            </div>

            {/* 5. Location & Duration Preference (10%) */}
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200">5. Location & Duration Preference (Weight: 10%)</span>
                <span className="font-mono font-bold text-amber-400">
                  {preferenceScore} / 10 pts
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(preferenceScore / 10) * 100}%` }}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-2">
                <span>Format: {internship.isRemote ? 'Remote' : internship.location}</span>
                <span>•</span>
                <span>Duration: {internship.durationMonths} months</span>
              </div>
            </div>
          </div>
        </div>

        {/* Skill Comparison Matrix */}
        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Skill Comparison Matrix
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Matched skills */}
            <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-900/40">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Skills You Possess ({matchedRequired.length + matchedPreferred.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[...matchedRequired, ...matchedPreferred].length > 0 ? (
                  [...matchedRequired, ...matchedPreferred].map((skill, i) => (
                    <SkillBadge key={i} name={skill} status="matched" size="sm" />
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic">No matching skills detected yet.</p>
                )}
              </div>
            </div>

            {/* Missing skills */}
            <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-900/40">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-400 mb-2">
                <XCircle className="w-4 h-4" />
                <span>Skills To Upskill In ({missingRequired.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {missingRequired.length > 0 ? (
                  missingRequired.map((skill, i) => (
                    <SkillBadge key={i} name={skill} status="missing" size="sm" />
                  ))
                ) : (
                  <p className="text-xs text-emerald-400 font-medium">All required skills fulfilled! 🎉</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default MatchBreakdownModal;
