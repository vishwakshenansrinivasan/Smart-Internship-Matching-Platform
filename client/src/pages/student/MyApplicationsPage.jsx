import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Check,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  Calendar,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Loader2
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { MatchScoreRing } from '../../components/common/MatchScoreRing.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';

const STATUS_STEPS = ['Applied', 'Shortlisted', 'Selected'];

export const MyApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const res = await api.get('/applications/my-applications');
        if (res.success && res.data) {
          setApplications(res.data);
        }
      } catch (err) {
        console.error('Failed to load applications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <FileText className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Candidate Journey Tracker
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
          My Internship Applications
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Monitor your application lifecycle across all prospective tech employers in real-time.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-sm text-slate-400">Loading your applications...</p>
        </div>
      ) : applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app) => {
            const internship = app.internship || {};
            const isRejected = app.status === 'Rejected';
            const isSelected = app.status === 'Selected';
            const isShortlisted = app.status === 'Shortlisted';

            let statusBadgeClass = 'bg-blue-500/10 text-blue-400 border-blue-500/30';
            if (isShortlisted) statusBadgeClass = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
            if (isSelected) statusBadgeClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
            if (isRejected) statusBadgeClass = 'bg-rose-500/10 text-rose-400 border-rose-500/30';

            return (
              <div
                key={app._id}
                className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadgeClass}`}>
                        {app.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Submitted on {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold font-display text-white">
                      {internship.title || 'Internship Posting'}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">
                      {internship.companyProfile?.companyName || internship.company?.name || 'Company'} • {internship.domain}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-slate-400 block">Snapshot Fit</span>
                      <span className="text-base font-extrabold font-mono text-indigo-400">
                        {app.matchScore}%
                      </span>
                    </div>
                    <Link
                      to={`/internships/${internship._id}`}
                      className="p-2.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors"
                      title="View original posting"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Progress Pipeline Visualization */}
                {!isRejected ? (
                  <div className="pt-2 pb-1 max-w-md">
                    <div className="flex items-center">
                      {STATUS_STEPS.map((step, idx) => {
                        const stepIndex = STATUS_STEPS.indexOf(app.status);
                        const isCompletedOrCurrent = stepIndex >= idx;
                        const isCurrent = stepIndex === idx;

                        return (
                          <React.Fragment key={step}>
                            {/* Step Node */}
                            <div className="flex flex-col items-center flex-shrink-0">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                  isCompletedOrCurrent
                                    ? 'bg-indigo-600 text-white border border-indigo-400 shadow-md shadow-indigo-600/30'
                                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                                } ${isCurrent ? 'ring-4 ring-indigo-500/25' : ''}`}
                              >
                                {isCompletedOrCurrent ? (
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                ) : (
                                  <span>{idx + 1}</span>
                                )}
                              </div>
                              <span
                                className={`text-[11px] mt-1.5 font-medium transition-colors ${
                                  isCompletedOrCurrent ? 'text-slate-200 font-semibold' : 'text-slate-500'
                                }`}
                              >
                                {step}
                              </span>
                            </div>

                            {/* Connecting Line Segment */}
                            {idx < STATUS_STEPS.length - 1 && (
                              <div className="flex-1 px-3 -mt-5">
                                <div
                                  className={`h-0.5 w-full rounded-full transition-colors ${
                                    stepIndex > idx ? 'bg-indigo-500' : 'bg-slate-800'
                                  }`}
                                />
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-900/40 text-xs text-rose-300 flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span>Application concluded. Keep applying to other recommended roles!</span>
                  </div>
                )}

                {/* Reviewer Note if available */}
                {app.reviewerNotes && (
                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
                    <MessageSquare className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-indigo-300 block mb-0.5">Recruiter Feedback / Next Steps:</span>
                      <p className="leading-relaxed">{app.reviewerNotes}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No applications submitted yet"
          description="Browse your recommended opportunities and submit your first application!"
          actionLabel="View Recommendations"
          onAction={() => window.location.href = '/student/recommendations'}
        />
      )}
    </div>
  );
};

export default MyApplicationsPage;
