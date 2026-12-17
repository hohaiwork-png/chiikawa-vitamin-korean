import React from 'react';
import type { MascotId } from '../types/curriculum';

interface MascotProps {
  who: MascotId;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({ who, className = 'w-12 h-12' }) => {
  if (who === 'hachiware') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M14 26 L18 8 L30 18 Z" fill="#A8DAFF" stroke="#564238" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M50 26 L46 8 L34 18 Z" fill="#A8DAFF" stroke="#564238" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="32" cy="36" r="21" fill="#FFFFFF" stroke="#564238" strokeWidth="2.8" />
        <path
          d="M12.5 30 Q22 15 32 23 Q42 15 51.5 30 Q47 16 32 15 Q17 16 12.5 30 Z"
          fill="#A8DAFF"
          stroke="#564238"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="35" r="2.7" fill="#564238" />
        <circle cx="40" cy="35" r="2.7" fill="#564238" />
        <circle cx="23.2" cy="34" r="0.9" fill="#FFFFFF" />
        <circle cx="39.2" cy="34" r="0.9" fill="#FFFFFF" />
        <ellipse cx="18.5" cy="40.5" rx="3.8" ry="2.1" fill="#FFB8D0" />
        <ellipse cx="45.5" cy="40.5" rx="3.8" ry="2.1" fill="#FFB8D0" />
        <path d="M27.5 40 Q32 44.5 36.5 40" fill="none" stroke="#564238" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (who === 'usagi') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <ellipse cx="23" cy="14" rx="5.5" ry="12" fill="#FFF2CC" stroke="#564238" strokeWidth="2.6" />
        <ellipse cx="41" cy="14" rx="5.5" ry="12" fill="#FFF2CC" stroke="#564238" strokeWidth="2.6" />
        <ellipse cx="23" cy="15" rx="2.3" ry="7.2" fill="#FFD1DC" />
        <ellipse cx="41" cy="15" rx="2.3" ry="7.2" fill="#FFD1DC" />
        <circle cx="32" cy="39" r="20" fill="#FFF2CC" stroke="#564238" strokeWidth="2.8" />
        <circle cx="24.5" cy="38" r="2.6" fill="#564238" />
        <circle cx="39.5" cy="38" r="2.6" fill="#564238" />
        <ellipse cx="18.5" cy="43" rx="3.8" ry="2" fill="#FFB8D0" />
        <ellipse cx="45.5" cy="43" rx="3.8" ry="2" fill="#FFB8D0" />
        <path d="M27 42.5 Q29.5 45.5 32 42.5 Q34.5 45.5 37 42.5" fill="none" stroke="#564238" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
      <circle cx="17" cy="19" r="7.5" fill="#FFFFFF" stroke="#564238" strokeWidth="2.8" />
      <circle cx="47" cy="19" r="7.5" fill="#FFFFFF" stroke="#564238" strokeWidth="2.8" />
      <circle cx="32" cy="36" r="21" fill="#FFFFFF" stroke="#564238" strokeWidth="2.8" />
      <circle cx="24" cy="35" r="2.8" fill="#564238" />
      <circle cx="40" cy="35" r="2.8" fill="#564238" />
      <circle cx="23.2" cy="34" r="0.9" fill="#FFFFFF" />
      <circle cx="39.2" cy="34" r="0.9" fill="#FFFFFF" />
      <ellipse cx="18" cy="40.5" rx="4" ry="2.2" fill="#FFB8D0" />
      <ellipse cx="46" cy="40.5" rx="4" ry="2.2" fill="#FFB8D0" />
      <path d="M27.5 40 Q32 44.5 36.5 40" fill="none" stroke="#564238" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
};
