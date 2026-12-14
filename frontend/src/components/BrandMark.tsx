import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="8" fill="#4F46E5" />
        <circle cx="11.5" cy="14" r="5" stroke="white" strokeWidth="2" />
        <circle cx="16.5" cy="14" r="5" stroke="#C7D2FE" strokeWidth="2" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-slate-900">
        StudyCircle
      </span>
    </span>
  );
};
