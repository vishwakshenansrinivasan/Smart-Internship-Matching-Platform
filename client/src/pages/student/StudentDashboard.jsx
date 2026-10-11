import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  FileText,
  Bookmark,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  User,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../api/axiosClient.js';
import { MatchScoreRing } from '../../components/common/MatchScoreRing.jsx';
import { InternshipCard } from '../../components/internship/InternshipCard.jsx';

export const StudentDashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    applicationsCount: 0,
    shortlistedCount: 0,
    savedCount: 0,
    recommendedCount: 0
  });
  const [topRecommendations, setTopRecommendations] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [recsRes, appsRes, savedRes] = await Promise.all([
          api.get('/recommendations?limit=3'),
          api.get('/applications/my-applications'),
          api.get('/saved-internships')
        ]);

        const recs = recsRes.data?.recommendations || [];
        const apps = appsRes.data || [];
        const saved = savedRes.data || [];

        const shortlisted = apps.filter(a => a.status === 'Shortlisted' || a.status === 'Selected').length;

        setStats({
          applicationsCount: apps.length,
          shortlistedCount: shortlisted,
          savedCount: saved.length,
          recommendedCount: recsRes.data?.totalRecommended || recs.length
        });

        setTopRecommendations(recs);
        setRecentApplications(apps.slice(0, 3));
      } catch (err) {
        console.error('Failed to load student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Compute profile completeness %
  const calculateCompleteness = () => {
    let score = 0;
    if (profile?.college) score += 20;
    if (profile?.skills?.length > 0) score += 30;
    if (profile?.interests?.length > 0) score += 20;
    if (profile?.resumeLink) score += 15;
    if (profile?.bio) score += 15;
    return score;
  };

  const completeness = calculateCompleteness();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Student Control Center
            </span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 text-[10px] font-semibold border border-indigo-500/20">
              CGPA {profile?.cgpa || '8.0'} • Year {profile?.year || 3}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your profile has <strong className="text-white">{profile?.skills?.length || 0} skills</strong> registered.
            The matching engine found <strong className="text-indigo-400">{stats.recommendedCount} compatible internships</strong> tailored for you.
          </p>
        </div>

        {/* Profile Completeness Pill */}
        <div className="w-full md:w-auto p-4 rounded-2xl bg-slate-900/80 border border-slate-800 min-w-[260px]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Profile Readiness</span>
            </span>
            <span className="font-bold text-indigo-400 font-mono">{completeness}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-700"
              style={{ width: `${completeness}%` }}
            />
          </div>
          <Link
            to="/student/profile"
            className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center justify-between group"
          >
            <span>Update skills & preferences</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/student/recommendations"
          className="glass-card p-5 rounded-2xl flex items-center justify-between group"
        >
          <div>
            <span className="text-xs text-slate-400 font-medium">AI Recommendations</span>
            <p className="text-2xl font-extrabold text-white mt-1 font-display">
              {stats.recommendedCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/student/applications"
          className="glass-card p-5 rounded-2xl flex items-center justify-between group"
        >
          <div>
            <span className="text-xs text-slate-400 font-medium">Applied Roles</span>
            <p className="text-2xl font-extrabold text-white mt-1 font-display">
              {stats.applicationsCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 group-hover:scale-110 transition-transform">
            <FileText className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/student/applications"
          className="glass-card p-5 rounded-2xl flex items-center justify-between group"
        >
          <div>
            <span className="text-xs text-slate-400 font-medium">Shortlisted / Selected</span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1 font-display">
              {stats.shortlistedCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/student/saved"
          className="glass-card p-5 rounded-2xl flex items-center justify-between group"
        >
          <div>
            <span className="text-xs text-slate-400 font-medium">Bookmarked Roles</span>
            <p className="text-2xl font-extrabold text-amber-400 mt-1 font-display">
              {stats.savedCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform">
            <Bookmark className="w-5 h-5" />
          </div>
        </Link>
      </div>

      {/* Section 1: Top Recommended For You */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span>Highest Fit Recommendations</span>
            </h2>
            <p className="text-xs text-slate-400">
              Ranked in descending order by the weighted matching algorithm.
            </p>
          </div>
          <Link
            to="/student/recommendations"
            className="text-xs sm:text-sm font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            <span>See All Ranked ({stats.recommendedCount})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {topRecommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topRecommendations.map((internship) => (
              <InternshipCard
                key={internship._id}
                internship={internship}
                matchData={internship.match}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800">
            <p className="text-sm text-slate-400 mb-3">No recommendations calculated yet.</p>
            <Link
              to="/student/profile"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl"
            >
              Add Your Skills
            </Link>
          </div>
        )}
      </div>

      {/* Section 2: Recent Applications Snapshot */}
      {recentApplications.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Recent Application Updates</span>
            </h2>
            <Link
              to="/student/applications"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              View Full Tracker →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentApplications.map((app) => {
              let statusColor = 'bg-blue-500/10 text-blue-400 border-blue-500/30';
              if (app.status === 'Shortlisted') statusColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
              if (app.status === 'Selected') statusColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
              if (app.status === 'Rejected') statusColor = 'bg-rose-500/10 text-rose-400 border-rose-500/30';

              return (
                <div key={app._id} className="glass-card p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColor}`}>
                        {app.status}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1 line-clamp-1">
                      {app.internship?.title}
                    </h4>
                    <p className="text-xs text-slate-400 mb-2">
                      {app.internship?.companyProfile?.companyName || 'Company'}
                    </p>
                  </div>
                  <div className="text-[11px] text-indigo-300 flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <span>Recorded Match: {app.matchScore}%</span>
                    <Link to="/student/applications" className="font-semibold hover:underline">
                      Track →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
