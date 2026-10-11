import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  SlidersHorizontal,
  RotateCcw,
  MapPin,
  Banknote,
  Briefcase,
  Loader2
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { InternshipCard } from '../../components/internship/InternshipCard.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';

const DOMAINS = [
  'All',
  'Web Development',
  'Artificial Intelligence',
  'Data Science',
  'DevOps',
  'Backend Engineering',
  'Frontend Engineering',
  'Cybersecurity',
  'Mobile App Development',
  'UI/UX Design'
];

export const InternshipListPage = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // Filter States
  const [search, setSearch] = useState('');
  const [domain, setDomain] = useState('All');
  const [skill, setSkill] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [minStipend, setMinStipend] = useState('');
  const [page, setPage] = useState(1);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (domain && domain !== 'All') params.append('domain', domain);
      if (skill) params.append('skill', skill);
      if (remoteOnly) params.append('remote', 'true');
      if (minStipend) params.append('minStipend', minStipend);
      params.append('page', page);
      params.append('limit', 12);

      const response = await api.get(`/internships?${params.toString()}`);
      if (response.success) {
        setInternships(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      }
    } catch (err) {
      console.error('Failed to load internships:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInternships();
  }, [domain, remoteOnly, minStipend, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchInternships();
  };

  const handleResetFilters = () => {
    setSearch('');
    setDomain('All');
    setSkill('');
    setRemoteOnly(false);
    setMinStipend('');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
          Explore Active Internships
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Browse verified postings. Students receive calculated live fit percentages and skill matrix breakdowns.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, technology, domain or keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <select
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>
                  Domain: {d}
                </option>
              ))}
            </select>

            <select
              value={minStipend}
              onChange={(e) => {
                setMinStipend(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="">Stipend: Any</option>
              <option value="20000">₹20,000+ / mo</option>
              <option value="30000">₹30,000+ / mo</option>
              <option value="40000">₹40,000+ / mo</option>
            </select>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => {
                  setRemoteOnly(e.target.checked);
                  setPage(1);
                }}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-700"
              />
              <span className="font-medium text-slate-300">Remote Only</span>
            </label>

            <span className="text-slate-600">|</span>

            <span>
              Showing <strong className="text-white">{internships.length}</strong> of{' '}
              <strong className="text-white">{pagination.total}</strong> postings
            </span>
          </div>

          {(search || domain !== 'All' || minStipend || remoteOnly) && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-sm text-slate-400">Loading internships...</p>
        </div>
      ) : internships.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {internships.map((internship) => (
            <InternshipCard key={internship._id} internship={internship} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No internships matched your query"
          description="Try broadening your search keywords or clearing selected filters to see other active opportunities."
          actionLabel="Reset Filters"
          onAction={handleResetFilters}
        />
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
          >
            Previous
          </button>

          <span className="text-xs text-slate-400 px-3">
            Page <strong className="text-white">{page}</strong> of{' '}
            <strong className="text-white">{pagination.totalPages}</strong>
          </span>

          <button
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default InternshipListPage;
