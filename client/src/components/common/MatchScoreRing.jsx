import React from 'react';

export const MatchScoreRing = ({ score = 0, size = 'md', showLabel = true }) => {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  // Color selection based on match tier
  let strokeColor = '#94a3b8'; // Slate
  let bgColor = 'bg-slate-500/10 text-slate-300 border-slate-700/50';
  let tierLabel = 'Low Fit';

  if (clampedScore >= 80) {
    strokeColor = '#10b981'; // Emerald
    bgColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    tierLabel = 'Top Match';
  } else if (clampedScore >= 65) {
    strokeColor = '#6366f1'; // Indigo
    bgColor = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    tierLabel = 'Good Fit';
  } else if (clampedScore >= 45) {
    strokeColor = '#f59e0b'; // Amber
    bgColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    tierLabel = 'Moderate';
  }

  // Dimensions
  const config = {
    sm: { size: 44, strokeWidth: 4, fontSize: 'text-xs', labelClass: 'text-[10px]' },
    md: { size: 64, strokeWidth: 5.5, fontSize: 'text-sm font-bold', labelClass: 'text-xs' },
    lg: { size: 96, strokeWidth: 7, fontSize: 'text-2xl font-extrabold', labelClass: 'text-xs font-semibold' }
  }[size] || { size: 64, strokeWidth: 5.5, fontSize: 'text-sm font-bold', labelClass: 'text-xs' };

  const radius = (config.size - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center gap-1">
      <div className="relative inline-flex items-center justify-center" style={{ width: config.size, height: config.size }}>
        <svg
          className="transform -rotate-90"
          width={config.size}
          height={config.size}
        >
          {/* Track */}
          <circle
            cx={config.size / 2}
            cy={config.size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={config.strokeWidth}
            className="text-slate-800"
            fill="transparent"
          />
          {/* Progress gauge */}
          <circle
            cx={config.size / 2}
            cy={config.size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={config.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center label */}
        <div className={`absolute flex flex-col items-center justify-center font-display ${config.fontSize} text-white`}>
          <span>{clampedScore}%</span>
        </div>
      </div>

      {showLabel && (
        <span className={`px-2 py-0.5 rounded-full border text-center font-medium ${bgColor} ${config.labelClass}`}>
          {tierLabel}
        </span>
      )}
    </div>
  );
};

export default MatchScoreRing;
