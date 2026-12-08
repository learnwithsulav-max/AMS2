import React from 'react';

export function NepalFlagIcon({ className = 'inline-block h-3.5 w-3 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 30"
      className={className}
      role="img"
      aria-label="Nepal Flag"
    >
      {/* Blue outer border */}
      <polygon points="1,1 22,12 9,12 23,28 1,28" fill="#003893" />
      {/* Crimson red inner field */}
      <polygon points="2.6,3.5 18.2,10.7 7.1,10.7 19.6,26.3 2.6,26.3" fill="#DC143C" />
      {/* White crescent moon (upper) */}
      <circle cx="7.4" cy="8.2" r="2.1" fill="#FFFFFF" />
      <circle cx="7.4" cy="7.3" r="1.7" fill="#DC143C" />
      {/* White sun (lower) */}
      <circle cx="8.2" cy="19.8" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}
