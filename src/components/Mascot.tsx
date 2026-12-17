import React from 'react';
import type { MascotId, MascotMood } from '../types/curriculum';

interface MascotProps {
  who: MascotId;
  mood?: MascotMood;
  outfitId?: string;
  className?: string;
}

const OutfitOverlay: React.FC<{ outfitId?: string; earOffsetY?: number }> = ({
  outfitId,
  earOffsetY = 0,
}) => {
  if (!outfitId) return null;

  switch (outfitId) {
    case 'outfit-chef-hat':
      return (
        <g transform={`translate(0, ${earOffsetY})`}>
          <path
            d="M19 19 C15 12, 22 6, 27 9 C29 4, 35 4, 37 9 C42 6, 49 12, 45 19 Z"
            fill="#FFFFFF"
            stroke="#564238"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="20" y="17" width="24" height="5" rx="2" fill="#FFF2CC" stroke="#564238" strokeWidth="2" />
        </g>
      );
    case 'outfit-sakura-bow':
      return (
        <g transform={`translate(0, ${earOffsetY})`}>
          <path d="M32 18 L21 12 L23 22 Z" fill="#FF9BB8" stroke="#564238" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 18 L43 12 L41 22 Z" fill="#FF9BB8" stroke="#564238" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="18" r="3.5" fill="#FFE08A" stroke="#564238" strokeWidth="2" />
        </g>
      );
    case 'outfit-hanbok-gat':
      return (
        <g transform={`translate(0, ${earOffsetY})`}>
          <ellipse cx="32" cy="18" rx="21" ry="4" fill="#3B2E2A" stroke="#564238" strokeWidth="2" />
          <rect x="23" y="6" width="18" height="12" rx="3" fill="#4A3A34" stroke="#564238" strokeWidth="2" />
          <path d="M23 14 H41" stroke="#F3B443" strokeWidth="2" />
        </g>
      );
    case 'outfit-sunglasses':
      return (
        <g>
          <rect x="17" y="31" width="13" height="8" rx="3" fill="#3D2E28" stroke="#564238" strokeWidth="2" />
          <rect x="34" y="31" width="13" height="8" rx="3" fill="#3D2E28" stroke="#564238" strokeWidth="2" />
          <path d="M30 34 H34" stroke="#564238" strokeWidth="2.2" />
          <path d="M20 33 L24 37" stroke="#FFE0EB" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M37 33 L41 37" stroke="#FFE0EB" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'outfit-headphones':
      return (
        <g>
          <path d="M11 35 C11 16, 53 16, 53 35" fill="none" stroke="#85C7FF" strokeWidth="4" strokeLinecap="round" />
          <path d="M11 35 C11 16, 53 16, 53 35" fill="none" stroke="#564238" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="7" y="30" width="7" height="12" rx="3.5" fill="#FFB8D0" stroke="#564238" strokeWidth="2" />
          <rect x="50" y="30" width="7" height="12" rx="3.5" fill="#FFB8D0" stroke="#564238" strokeWidth="2" />
        </g>
      );
    case 'outfit-winter-scarf':
      return (
        <g>
          <path
            d="M15 51 Q32 58 49 51 L47 58 Q32 63 17 58 Z"
            fill="#FF9BB8"
            stroke="#564238"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="36" y="53" width="7" height="9" rx="2" fill="#FFE08A" stroke="#564238" strokeWidth="2" />
        </g>
      );
    case 'outfit-topik-flag':
      return (
        <g transform={`translate(0, ${earOffsetY})`}>
          <path d="M14 23 Q32 18 50 23" fill="none" stroke="#FF6B8B" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="32" cy="20" r="4.5" fill="#FFFFFF" stroke="#564238" strokeWidth="1.8" />
          <text x="32" y="22.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#D95B87">
            합
          </text>
        </g>
      );
    case 'outfit-seoul-crown':
      return (
        <g transform={`translate(0, ${earOffsetY})`}>
          <path
            d="M20 19 L22 8 L28 14 L32 6 L36 14 L42 8 L44 19 Z"
            fill="#FFD452"
            stroke="#564238"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="14" r="2" fill="#FF6B8B" />
        </g>
      );
    default:
      return null;
  }
};

const FaceExpression: React.FC<{ mood: MascotMood; cyOffset?: number; isUsagi?: boolean }> = ({
  mood,
  cyOffset = 0,
  isUsagi = false,
}) => {
  const eyeY = 35 + cyOffset;
  const mouthY = 40 + cyOffset;

  if (mood === 'cheer') {
    return (
      <g>
        <path d={`M20 ${eyeY + 1} Q24 ${eyeY - 4} 28 ${eyeY + 1}`} fill="none" stroke="#564238" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M36 ${eyeY + 1} Q40 ${eyeY - 4} 44 ${eyeY + 1}`} fill="none" stroke="#564238" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M27 ${mouthY} Q32 ${mouthY + 6} 37 ${mouthY} Z`} fill="#FF9BB8" stroke="#564238" strokeWidth="2" strokeLinejoin="round" />
        <text x="53" y="16" fontSize="11">✨</text>
      </g>
    );
  }

  if (mood === 'proud') {
    return (
      <g>
        <path d={`M20 ${eyeY} Q24 ${eyeY - 3.5} 28 ${eyeY}`} fill="none" stroke="#564238" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M36 ${eyeY} Q40 ${eyeY - 3.5} 44 ${eyeY}`} fill="none" stroke="#564238" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M27.5 ${mouthY} Q32 ${mouthY + 4.5} 36.5 ${mouthY}`} fill="none" stroke="#564238" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="52" cy="15" r="3" fill="#FFD452" stroke="#564238" strokeWidth="1.5" />
      </g>
    );
  }

  if (mood === 'thinking') {
    return (
      <g>
        <circle cx="24" cy={eyeY} r="2.6" fill="#564238" />
        <circle cx="40" cy={eyeY} r="2.6" fill="#564238" />
        <circle cx="23.2" cy={eyeY - 1} r="0.9" fill="#FFFFFF" />
        <circle cx="39.2" cy={eyeY - 1} r="0.9" fill="#FFFFFF" />
        <path d={`M29 ${mouthY + 1.5} H35`} stroke="#564238" strokeWidth="2.2" strokeLinecap="round" />
        <text x="51" y="16" fontSize="10" fontWeight="900" fill="#8C7360">?</text>
      </g>
    );
  }

  return (
    <g>
      <circle cx={isUsagi ? 24.5 : 24} cy={eyeY} r={isUsagi ? 2.6 : 2.8} fill="#564238" />
      <circle cx={isUsagi ? 39.5 : 40} cy={eyeY} r={isUsagi ? 2.6 : 2.8} fill="#564238" />
      {!isUsagi && (
        <>
          <circle cx="23.2" cy={eyeY - 1} r="0.9" fill="#FFFFFF" />
          <circle cx="39.2" cy={eyeY - 1} r="0.9" fill="#FFFFFF" />
        </>
      )}
      {isUsagi ? (
        <path
          d={`M27 ${mouthY + 0.5} Q29.5 ${mouthY + 3.5} 32 ${mouthY + 0.5} Q34.5 ${mouthY + 3.5} 37 ${mouthY + 0.5}`}
          fill="none"
          stroke="#564238"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M27.5 ${mouthY} Q32 ${mouthY + 4.5} 36.5 ${mouthY}`}
          fill="none"
          stroke="#564238"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

export const Mascot: React.FC<MascotProps> = ({
  who,
  mood = 'happy',
  outfitId,
  className = 'w-12 h-12',
}) => {
  const animClass = mood === 'cheer' ? 'mascot-bounce' : '';

  if (who === 'hachiware') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${animClass} shrink-0`} aria-hidden="true">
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
        <ellipse cx="18.5" cy="40.5" rx="3.8" ry="2.1" fill="#FFB8D0" />
        <ellipse cx="45.5" cy="40.5" rx="3.8" ry="2.1" fill="#FFB8D0" />
        <FaceExpression mood={mood} />
        <OutfitOverlay outfitId={outfitId} />
      </svg>
    );
  }

  if (who === 'usagi') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${animClass} shrink-0`} aria-hidden="true">
        <ellipse cx="23" cy="14" rx="5.5" ry="12" fill="#FFF2CC" stroke="#564238" strokeWidth="2.6" />
        <ellipse cx="41" cy="14" rx="5.5" ry="12" fill="#FFF2CC" stroke="#564238" strokeWidth="2.6" />
        <ellipse cx="23" cy="15" rx="2.3" ry="7.2" fill="#FFD1DC" />
        <ellipse cx="41" cy="15" rx="2.3" ry="7.2" fill="#FFD1DC" />
        <circle cx="32" cy="39" r="20" fill="#FFF2CC" stroke="#564238" strokeWidth="2.8" />
        <ellipse cx="18.5" cy="43" rx="3.8" ry="2" fill="#FFB8D0" />
        <ellipse cx="45.5" cy="43" rx="3.8" ry="2" fill="#FFB8D0" />
        <FaceExpression mood={mood} cyOffset={3} isUsagi />
        <OutfitOverlay outfitId={outfitId} earOffsetY={3} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={`${className} ${animClass} shrink-0`} aria-hidden="true">
      <circle cx="17" cy="19" r="7.5" fill="#FFFFFF" stroke="#564238" strokeWidth="2.8" />
      <circle cx="47" cy="19" r="7.5" fill="#FFFFFF" stroke="#564238" strokeWidth="2.8" />
      <circle cx="32" cy="36" r="21" fill="#FFFFFF" stroke="#564238" strokeWidth="2.8" />
      <ellipse cx="18" cy="40.5" rx="4" ry="2.2" fill="#FFB8D0" />
      <ellipse cx="46" cy="40.5" rx="4" ry="2.2" fill="#FFB8D0" />
      <FaceExpression mood={mood} />
      <OutfitOverlay outfitId={outfitId} />
    </svg>
  );
};
