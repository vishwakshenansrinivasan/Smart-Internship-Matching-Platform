import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Building2,
  Briefcase,
  FileText,
  CheckCircle2,
  XCircle,
  Trash2,
  Search,
  Filter,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { useNotification } from '../../context/NotificationContext.jsx';

export const AdminDashboardPage = () => {
  const { showToast } = useNotification();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sub-tabs: 'users' | 'companies' | 'postings'
  const [activeTab, setActiveTab] = useState('users');

  // Users management state
  const [users, setUsers] = useState([]);
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);

  // All internships moderation
  const [allInternships, setAllInternships] = useState([]);
  const [internshipsLoading, setInternshipsLoading] = useState(false);

  // All companies list
  const [companies, setCompanies] = useState([]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/stats');
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const params = new URLSearchParams();
      if (userRoleFilter !== 'all') params.append('role', userRoleFilter);
      if (userSearch) params.append('search', userSearch);

      const res = await api.get(`/admin/users?${params.toString()}`);
      if (res.success && res.data) {
        setUsers(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchPostings = async () => {
    try {
      setInternshipsLoading(true);
      const res = await api.get('/internships?limit=50&status=active');
      if (res.success && res.data) {
        setAllInternships(res.data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setInternshipsLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies/all');
      if (res.success && res.data) {
        setCompanies(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchPostings();
    fetchCompanies();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [userRoleFilter]);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'blocked' : 'active';
    try {
      const res = await api.patch(`/admin/users/${userId}/status`, { status: nextStatus });
      if (res.success) {
        showToast(`User status updated to ${nextStatus}`, 'success');
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, status: nextStatus } : u));
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCompanyVerification = async (companyId, newStatus) => {
    try {
      const res = await api.patch(`/admin/companies/${companyId}/status`, { verificationStatus: newStatus });
      if (res.success) {
        showToast(`Company verification status set to ${newStatus}`, 'success');
        setCompanies(prev => prev.map(c => c._id === companyId ? { ...c, verificationStatus: newStatus } : c));
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteInternship = async (internshipId, title) => {
    if (!window.confirm(`Permanently remove internship "${title}"?`)) return;

    try {
      const res = await api.delete(`/admin/internships/${internshipId}`);
      if (res.success) {
        showToast('Posting removed by administrator', 'info');
        setAllInternships(prev => prev.filter(i => i._id !== internshipId));
        fetchStats();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm text-slate-400">Loading administrative telemetry...</p>
      </div>
    );
  }

  const counts = stats?.counts || {};
  const statusCounts = stats?.applicationsByStatus || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
            Super Administrator Control Plane
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
          Platform Governance & Metrics
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Monitor system throughput, enforce verification standards, and moderate live postings.
        </p>
      </div>

      {/* 5 Macro Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="glass-card p-5 rounded-2xl">
          <span className="text-xs text-slate-400">Registered Students</span>
          <p className="text-2xl font-extrabold text-white mt-1 font-display">
            {counts.totalStudents || 0}
          </p>
          <span className="text-[10px] text-indigo-400 mt-1 block">Active Profiles</span>
        </div>

        <div className="glass-card p-5 rounded-2xl">
          <span className="text-xs text-slate-400">Tech Companies</span>
          <p className="text-2xl font-extrabold text-white mt-1 font-display">
            {counts.totalCompanies || 0}
          </p>
          <span className="text-[10px] text-emerald-400 mt-1 block">Partners</span>
        </div>

        <div className="glass-card p-5 rounded-2xl">
          <span className="text-xs text-slate-400">Active Internships</span>
          <p className="text-2xl font-extrabold text-white mt-1 font-display">
            {counts.activeInternships || 0}
          </p>
          <span className="text-[10px] text-cyan-400 mt-1 block">Openings Live</span>
        </div>

        <div className="glass-card p-5 rounded-2xl">
          <span className="text-xs text-slate-400">Total Applications</span>
          <p className="text-2xl font-extrabold text-white mt-1 font-display">
            {counts.totalApplications || 0}
          </p>
          <span className="text-[10px] text-purple-400 mt-1 block">Processed Matches</span>
        </div>

        <div className="glass-card p-5 rounded-2xl">
          <span className="text-xs text-slate-400">Total Platform Users</span>
          <p className="text-2xl font-extrabold text-white mt-1 font-display">
            {counts.totalUsers || 0}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Accounts</span>
        </div>
      </div>

      {/* Pipeline Status Breakdown Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold font-display text-white">Application Pipeline Distribution</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-800/40">
            <span className="text-blue-300 block mb-1">Applied / Pending</span>
            <span className="text-lg font-bold text-blue-400">{statusCounts.Applied || 0}</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/40">
            <span className="text-amber-300 block mb-1">Shortlisted</span>
            <span className="text-lg font-bold text-amber-400">{statusCounts.Shortlisted || 0}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/40">
            <span className="text-emerald-300 block mb-1">Selected / Placed</span>
            <span className="text-lg font-bold text-emerald-400">{statusCounts.Selected || 0}</span>
          </div>
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/40">
            <span className="text-rose-300 block mb-1">Rejected</span>
            <span className="text-lg font-bold text-rose-400">{statusCounts.Rejected || 0}</span>
          </div>
        </div>
      </div>

      {/* Management Sub-Tabs */}
      <div className="space-y-4">
        <div className="flex border-b border-slate-800 gap-6 text-sm">
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 font-semibold transition-colors relative ${
              activeTab === 'users' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>User Accounts ({users.length})</span>
            {activeTab === 'users' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('companies')}
            className={`pb-3 font-semibold transition-colors relative ${
              activeTab === 'companies' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Company Approvals ({companies.length})</span>
            {activeTab === 'companies' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('postings')}
            className={`pb-3 font-semibold transition-colors relative ${
              activeTab === 'postings' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Internship Moderation ({allInternships.length})</span>
            {activeTab === 'postings' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
            )}
          </button>
        </div>

        {/* Tab 1: User Accounts */}
        {activeTab === 'users' && (
          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden space-y-4 p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-500" />
                {['all', 'student', 'company', 'admin'].map(r => (
                  <button
                    key={r}
                    onClick={() => setUserRoleFilter(r)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-all ${
                      userRoleFilter === r
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Moderation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {users.map(u => (
                    <tr key={u._id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-semibold text-white">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{u.email}</td>
                      <td className="px-4 py-3 text-xs">
                        <span className="capitalize px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className={`px-2 py-0.5 rounded-full font-bold ${
                          u.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => handleToggleUserStatus(u._id, u.status)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                              u.status === 'active'
                                ? 'bg-rose-950/40 text-rose-300 border-rose-800 hover:bg-rose-900/50'
                                : 'bg-emerald-950/40 text-emerald-300 border-emerald-800 hover:bg-emerald-900/50'
                            }`}
                          >
                            {u.status === 'active' ? 'Block User' : 'Unblock User'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Company Approvals */}
        {activeTab === 'companies' && (
          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Industry</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {companies.map(c => (
                    <tr key={c._id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-semibold text-white">{c.companyName}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{c.industry}</td>
                      <td className="px-4 py-3 text-xs">{c.location}</td>
                      <td className="px-4 py-3 text-xs">
                        <span className={`px-2 py-0.5 rounded-full font-bold capitalize ${
                          c.verificationStatus === 'approved'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : c.verificationStatus === 'blocked'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}>
                          {c.verificationStatus || 'pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {c.verificationStatus !== 'approved' && (
                            <button
                              onClick={() => handleCompanyVerification(c._id, 'approved')}
                              className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-950/40 text-emerald-300 border border-emerald-800 hover:bg-emerald-900/50"
                            >
                              Approve
                            </button>
                          )}
                          {c.verificationStatus !== 'blocked' && (
                            <button
                              onClick={() => handleCompanyVerification(c._id, 'blocked')}
                              className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-950/40 text-rose-300 border border-rose-800 hover:bg-rose-900/50"
                            >
                              Block
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Internship Moderation */}
        {activeTab === 'postings' && (
          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Role Title</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Domain</th>
                    <th className="px-4 py-3">Stipend</th>
                    <th className="px-4 py-3 text-right">Moderation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {allInternships.map(item => (
                    <tr key={item._id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-semibold text-white">{item.title}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {item.companyProfile?.companyName || item.company?.name || 'Company'}
                      </td>
                      <td className="px-4 py-3 text-xs text-indigo-400">{item.domain}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-emerald-400">
                        ₹{item.stipend?.toLocaleString('en-IN') || 0}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDeleteInternship(item._id, item.title)}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-950/40 text-rose-300 border border-rose-800 hover:bg-rose-900/50 flex items-center gap-1.5 ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
