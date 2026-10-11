import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Sparkles,
  CheckCircle2,
  Sliders,
  ShieldCheck,
  Building2,
  GraduationCap,
  ArrowRight,
  TrendingUp,
  Cpu,
  Layers,
  Award
} from 'lucide-react';
import { MatchScoreRing } from '../components/common/MatchScoreRing.jsx';
import { SkillBadge } from '../components/common/SkillBadge.jsx';
import { QuickDemoLoginBar } from '../components/common/QuickDemoLoginBar.jsx';
import api from '../api/axiosClient.js';
import { InternshipCard } from '../components/internship/InternshipCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const LandingPage = () => {
  const { isAuthenticated, isStudent } = useAuth();
  const [featuredInternships, setFeaturedInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await api.get('/internships?limit=3');
        if (response.success && response.data) {
          setFeaturedInternships(response.data);
        }
      } catch (err) {
        console.error('Failed to load featured postings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 overflow-hidden">
        {/* Ambient Gradient Background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-600/20 via-purple-600/15 to-pink-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-5xl mx-auto text-center px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6 shadow-lg shadow-indigo-950/40">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Intelligent Weighted Fit Engine (50 / 15 / 15 / 10 / 10)</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold font-display tracking-tight text-white leading-[1.15] mb-6">
            Connecting Top Student Talent with{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-pink-400 bg-clip-text text-transparent">
              Precision Internship Matches
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            Stop sending blind applications. Get a transparent match score, see exactly which skills match or need upskilling, and connect directly with high-growth tech teams.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-10">
            <Link
              to="/internships"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 group text-sm"
            >
              <span>Explore Internships</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-semibold text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 shadow-lg transition-all text-sm flex items-center justify-center"
            >
              Try Instant Demo Login
            </Link>
          </div>

          {/* Quick Demo Preset Bar */}
          <div className="max-w-3xl mx-auto">
            <QuickDemoLoginBar />
          </div>
        </div>
      </section>

      {/* Interactive Match Algorithm Simulation Showcase */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/70 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Visual Match Gauge */}
            <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-950/70 border border-slate-800 min-w-[260px]">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Live Fit Simulation
              </span>
              <MatchScoreRing score={92} size="lg" showLabel={true} />
              <div className="mt-4 text-center">
                <span className="text-sm font-bold text-white block">Full Stack Developer Role</span>
                <span className="text-xs text-emerald-400 font-medium">Eligible • 4/4 Skills Matched</span>
              </div>
            </div>

            {/* Formula Breakdown Details */}
            <div className="flex-1 space-y-4">
              <div>
                <h3 className="text-xl font-bold font-display text-white mb-1">
                  How The Smart Matching Engine Works
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Every recommendation is powered by deterministic weighted scoring, skill normalizer aliasing, and hard academic eligibility gates.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-200 mb-1">
                    <span>Required Skills Overlap</span>
                    <span className="text-indigo-400 font-mono">50% Weight</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Direct overlap with canonical aliased skills (e.g. "ReactJS" = "React").
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-200 mb-1">
                    <span>Preferred Skills Overlap</span>
                    <span className="text-violet-400 font-mono">15% Weight</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Bonus points for secondary requirements like Docker, AWS, or GraphQL.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-200 mb-1">
                    <span>Domain & Interest Alignment</span>
                    <span className="text-cyan-400 font-mono">15% Weight</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Matches candidate career passions against company industry domains.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-200 mb-1">
                    <span>Eligibility & Preferences</span>
                    <span className="text-emerald-400 font-mono">20% Total Weight</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Evaluates CGPA, graduation year, duration, and remote flexibility.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Feature Pillars */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white mb-3">
            Designed for the Entire Internship Lifecycle
          </h2>
          <p className="text-sm text-slate-400">
            Tailored dashboards for students, recruiters, and platform administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Student Pillar */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="p-3 w-fit rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white">For Students</h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Personalized "Recommended For You" feed ranked by 0-100% fit</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Clear breakdown of matched vs missing skills to plan upskilling</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>1-click application tracking across Shortlisted, Rejected & Selected</span>
              </li>
            </ul>
          </div>

          {/* Company Pillar */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="p-3 w-fit rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white">For Recruiters</h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Post targeted internships with minimum CGPA and year criteria</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Applicants automatically ranked by fit score to save screening hours</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Shortlist, reject or select applicants with reviewer notes</span>
              </li>
            </ul>
          </div>

          {/* Admin Pillar */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="p-3 w-fit rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-display text-white">For Administrators</h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Global oversight: real-time counts of students, companies & applications</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Approve or block company profiles and manage user access</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Content moderation to remove inappropriate or duplicate postings</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Featured Internships Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white mb-2">
              Featured Active Opportunities
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Explore open internships at high-growth engineering teams.
            </p>
          </div>
          <Link
            to="/internships"
            className="text-xs sm:text-sm font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
          >
            <span>View All {22}+ Internships</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredInternships.map((internship) => (
            <InternshipCard key={internship._id} internship={internship} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
