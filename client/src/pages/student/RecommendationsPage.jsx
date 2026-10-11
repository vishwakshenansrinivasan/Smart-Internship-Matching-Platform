import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Sliders,
  Filter,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Award,
  Loader2
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { InternshipCard } from '../../components/internship/InternshipCard.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

export const RecommendationsPage = () => {
  const { profile } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [minScore, setMinScore] = useState(0);
  const [includeIneligible, setIncludeIneligible] = useState(false);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (minScore > 0) params.append('minScore', minScore);
      if (includeIneligible) params.append('includeIneligible', 'true');

      const response = await api.get(`/recommendations?${params.toString()}`);
      if (response.success && response.data) {
        setRecommendations(response.data.recommendations || []);
      }
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [minScore, includeIneligible]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & Explanation Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Algorithmic Fit Ranker
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
            Internships Recommended For You
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Ranked strictly by mathematical alignment with your verified skills (50%), preferred bonuses (15%), domain interest (15%), and eligibility thresholds (20%).
          </p>
        </div>

        <button
          onClick={fetchRecommendations}
          disabled={loading}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-2 hover:border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Scores</span>
        </button>
      </div>

      {/* Filter and Sensitivity Controls */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Min Score filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Minimum Fit:</span>
          </span>
          {[0, 50, 70, 85].map((threshold) => (
            <button
              key={threshold}
              onClick={() => setMinScore(threshold)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                minScore === threshold
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {threshold === 0 ? 'All Matches' : `${threshold}%+ Match`}
            </button>
          ))}
        </div>

        {/* Hard filter gating toggle */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeIneligible}
              onChange={(e) => setIncludeIneligible(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-700"
            />
            <span>Include Ineligible Roles (Disqualification Audit)</span>
          </label>
        </div>
      </div>

      {/* Recommendations Feed */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-sm text-slate-400">Computing precision match rankings...</p>
        </div>
      ) : recommendations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((internship, index) => (
            <div key={internship._id} className="relative">
              {/* Rank Badge */}
              <div className="absolute -top-2.5 -left-2.5 z-20 px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white font-mono text-[10px] font-bold shadow-md shadow-indigo-600/40 border border-indigo-400/30">
                #{index + 1} Best Fit
              </div>
              <InternshipCard
                internship={internship}
                matchData={internship.match}
              />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Award}
          title="No recommendations match current threshold"
          description="Try lowering the minimum fit percentage or adding more skills to your profile to expand your matches."
          actionLabel="Edit Profile Skills"
          onAction={() => window.location.href = '/student/profile'}
        />
      )}
    </div>
  );
};

export default RecommendationsPage;
