import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  PlusCircle,
  Users,
  Briefcase,
  CheckCircle2,
  Trash2,
  Edit3,
  ExternalLink,
  Loader2,
  Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import api from '../../api/axiosClient.js';

export const CompanyDashboard = () => {
  const { user, profile } = useAuth();
  const { showToast } = useNotification();

  const [postings, setPostings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPostings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/internships/my-postings');
      if (res.success && res.data) {
        setPostings(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostings();
  }, []);

  const handleDeletePosting = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete the posting "${title}"?`)) return;

    try {
      await api.delete(`/internships/${id}`);
      showToast('Internship posting removed', 'info');
      setPostings(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const totalApplicants = postings.reduce((acc, p) => acc + (p.totalApplicants || 0), 0);
  const totalShortlisted = postings.reduce((acc, p) => acc + (p.shortlistedApplicants || 0), 0);
  const totalSelected = postings.reduce((acc, p) => acc + (p.selectedApplicants || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Recruiter Hub
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
              Verified Partner
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
            {profile?.companyName || user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review candidate match percentiles, shortlist top talent, and manage open internship roles.
          </p>
        </div>

        <Link
          to="/company/post-internship"
          className="px-5 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 text-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Internship</span>
        </Link>
      </div>

      {/* 4 Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Active Postings</span>
            <p className="text-2xl font-extrabold text-white mt-1 font-display">
              {postings.filter(p => p.status === 'active').length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Total Applicants</span>
            <p className="text-2xl font-extrabold text-white mt-1 font-display">
              {totalApplicants}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Shortlisted</span>
            <p className="text-2xl font-extrabold text-amber-400 mt-1 font-display">
              {totalShortlisted}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Hired / Selected</span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1 font-display">
              {totalSelected}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Postings Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-lg font-bold font-display text-white">Your Internship Postings</h2>
          <span className="text-xs text-slate-400">{postings.length} Total listings</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 gap-3">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-sm text-slate-400">Loading postings...</p>
          </div>
        ) : postings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/60 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Title & Domain</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Stipend</th>
                  <th className="px-6 py-4">Applicants</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {postings.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <span className="font-bold text-white block hover:text-indigo-300 transition-colors">
                          {p.title}
                        </span>
                        <span className="text-xs text-indigo-400">{p.domain}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {p.isRemote ? 'Remote' : p.location}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-emerald-400">
                      ₹{p.stipend?.toLocaleString('en-IN') || 0} / mo
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/company/internships/${p._id}/applicants`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-indigo-950/70 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-900/60 transition-colors"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{p.totalApplicants || 0} Ranked</span>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 capitalize">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/company/internships/${p._id}/applicants`}
                          title="View Ranked Applicants"
                          className="p-2 rounded-lg bg-slate-900 hover:bg-indigo-950/60 text-indigo-400 border border-slate-800 hover:border-indigo-500/40 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDeletePosting(p._id, p.title)}
                          title="Delete Posting"
                          className="p-2 rounded-lg bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-800/40 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-400 mb-4">You have not posted any internships yet.</p>
            <Link
              to="/company/post-internship"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-xl"
            >
              Post Your First Internship
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDashboard;
