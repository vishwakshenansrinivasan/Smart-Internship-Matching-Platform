import React from 'react';
import { SearchX } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = SearchX,
  title = 'No results found',
  description = 'Try adjusting your search criteria or resetting filters to find matching postings.',
  actionLabel,
  onAction
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 my-6">
      <div className="p-4 bg-slate-800/80 rounded-2xl mb-4 text-indigo-400">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold font-display text-white mb-1.5">{title}</h3>
      <p className="text-sm text-slate-400 max-w-sm mb-5 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-md shadow-indigo-600/25"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
