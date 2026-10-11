import React from 'react';
import { Target, Github, Heart, Sparkles, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-900 bg-[#070A12] text-slate-400 text-sm mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
                <Target className="w-4 h-4" />
              </div>
              <span className="font-extrabold font-display text-white text-base">MatchPoint</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Smart Internship Matching Platform powered by weighted skill overlap, hard eligibility gating, and transparent fit explanations.
            </p>
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Weighted Matching Engine v1.0</span>
            </div>
          </div>

          {/* Student quick links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">For Students</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/internships" className="hover:text-indigo-400 transition-colors">Browse All Postings</Link></li>
              <li><Link to="/student/recommendations" className="hover:text-indigo-400 transition-colors">AI Recommendations</Link></li>
              <li><Link to="/student/profile" className="hover:text-indigo-400 transition-colors">Profile & Skill Tags</Link></li>
              <li><Link to="/student/applications" className="hover:text-indigo-400 transition-colors">Application Tracker</Link></li>
            </ul>
          </div>

          {/* Recruiter quick links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">For Recruiters</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/company/post-internship" className="hover:text-indigo-400 transition-colors">Post Internship</Link></li>
              <li><Link to="/company/dashboard" className="hover:text-indigo-400 transition-colors">Candidate Ranking</Link></li>
              <li><Link to="/company/profile" className="hover:text-indigo-400 transition-colors">Company Branding</Link></li>
              <li><Link to="/login" className="hover:text-indigo-400 transition-colors">Recruiter Sign In</Link></li>
            </ul>
          </div>

          {/* Viva demo specs */}
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>College Viva Ready</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-normal">
              Full-stack MERN with RBAC, weighted mathematical fit scoring (50/15/15/10/10), normalized skill aliasing, and test suites.
            </p>
            <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800">
              Demo: student@example.com / recruiter@example.com
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Smart Internship Matching Platform. Built for excellence.</p>
          <div className="flex items-center gap-1">
            <span>Powered by React, Node.js, Express & MongoDB</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
