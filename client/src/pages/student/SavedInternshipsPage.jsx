import React, { useState, useEffect } from 'react';
import { Bookmark, Loader2, ArrowRight } from 'lucide-react';
import api from '../../api/axiosClient.js';
import { InternshipCard } from '../../components/internship/InternshipCard.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Link } from 'react-router-dom';

export const SavedInternshipsPage = () => {
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = async () => {
    try {
      setLoading(true);
      const res = await api.get('/saved-internships');
      if (res.success && res.data) {
        setSavedItems(res.data);
      }
    } catch (err) {
      console.error('Failed to load saved postings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleSaveToggle = (internshipId, isNowSaved) => {
    if (!isNowSaved) {
      setSavedItems(prev => prev.filter(item => item.internship?._id !== internshipId));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Bookmark className="w-4 h-4 fill-amber-400" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Saved Bookmarks
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
          Bookmarked Internships
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Review saved opportunities to polish your resume before submitting.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-sm text-slate-400">Loading saved bookmarks...</p>
        </div>
      ) : savedItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedItems.map((item) => (
            <InternshipCard
              key={item._id}
              internship={item.internship}
              isSavedInitial={true}
              onSaveToggle={handleSaveToggle}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No bookmarked internships yet"
          description="Click the bookmark icon on any posting while browsing to save it for later review."
          actionLabel="Explore Postings"
          onAction={() => window.location.href = '/internships'}
        />
      )}
    </div>
  );
};

export default SavedInternshipsPage;
