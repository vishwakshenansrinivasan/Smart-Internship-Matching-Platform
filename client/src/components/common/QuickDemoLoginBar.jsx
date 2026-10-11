import React from 'react';
import { UserCheck, Building2, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export const QuickDemoLoginBar = ({ onSelect }) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleQuickLogin = async (email, password, role) => {
    if (onSelect) {
      onSelect(email, password);
      return;
    }
    const res = await login(email, password);
    if (res?.success) {
      if (role === 'student') navigate('/student/recommendations');
      else if (role === 'company') navigate('/company/dashboard');
      else if (role === 'admin') navigate('/admin/dashboard');
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 backdrop-blur-md space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            Instant Demo Presets (1-Click Test)
          </span>
        </div>
        <span className="text-[10px] text-slate-400">Click to autofill & login</span>
      </div>

      <div className="flex flex-col gap-2">
        {/* Student Preset */}
        <button
          type="button"
          onClick={() => handleQuickLogin('student@example.com', 'password123', 'student')}
          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-emerald-950/30 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Student Demo
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
                  9.2 CGPA
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Aarav Sharma • IIT Bombay • React, Node, TS</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 pl-2">
            <span>Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        {/* Company Preset */}
        <button
          type="button"
          onClick={() => handleQuickLogin('recruiter@example.com', 'password123', 'company')}
          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-indigo-950/30 border border-slate-800 hover:border-indigo-500/40 text-left transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                  Company Demo
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Nexus AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Recruiter • 6 Postings • Candidate Pipeline</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-indigo-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 pl-2">
            <span>Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        {/* Admin Preset */}
        <button
          type="button"
          onClick={() => handleQuickLogin('admin@example.com', 'password123', 'admin')}
          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-purple-950/30 border border-slate-800 hover:border-purple-500/40 text-left transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                  Administrator Demo
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                  Root
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Platform Admin • System Telemetry & Moderation</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-purple-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 pl-2">
            <span>Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>
    </div>
  );
};

export default QuickDemoLoginBar;
