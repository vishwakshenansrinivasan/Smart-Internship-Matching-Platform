import React from 'react';
import { Check, AlertCircle } from 'lucide-react';

export const SkillBadge = ({
  name,
  status = 'neutral', // 'matched' | 'missing' | 'neutral'
  size = 'md'
}) => {
  const isMatched = status === 'matched';
  const isMissing = status === 'missing';

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 gap-1',
    md: 'text-xs sm:text-sm px-3 py-1 gap-1.5'
  }[size] || 'text-xs px-2.5 py-1 gap-1.5';

  let styleClasses = 'bg-slate-800/80 text-slate-300 border-slate-700/60 hover:border-slate-600';

  if (isMatched) {
    styleClasses = 'bg-emerald-950/60 text-emerald-300 border-emerald-600/50 shadow-sm shadow-emerald-900/20';
  } else if (isMissing) {
    styleClasses = 'bg-rose-950/40 text-rose-300 border-rose-800/50 border-dashed';
  }

  return (
    <span
      className={`inline-flex items-center font-medium rounded-lg border transition-colors ${sizeClasses} ${styleClasses}`}
    >
      {isMatched && <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />}
      {isMissing && <AlertCircle className="w-3.5 h-3.5 text-rose-400 stroke-[2]" />}
      <span>{name}</span>
    </span>
  );
};

export default SkillBadge;
