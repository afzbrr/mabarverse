import React from 'react';
import { Gender } from '../types/game';

interface PlayerAvatarProps {
  gender: Gender;
  color: string;
  isOwner?: boolean;
  size?: number;
  className?: string;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  gender,
  color,
  isOwner = false,
  size = 48,
  className = '',
}) => {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* 3D Golden Crown for OWNER */}
      {isOwner && (
        <svg
          viewBox="0 0 64 42"
          className="pointer-events-none absolute -top-[34%] left-1/2 z-10 w-[72%] -translate-x-1/2 drop-shadow-[0_3px_6px_rgba(245,158,11,0.85)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ownerCrownGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path
            d="M8 34 L4 11 L20 22 L32 5 L44 22 L60 11 L56 34 Z"
            fill="url(#ownerCrownGrad)"
            stroke="#fef9c3"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="8" y="33" width="48" height="6" rx="3" fill="#92400e" />
          <circle cx="32" cy="24" r="3.5" fill="#ec4899" stroke="#fef08a" strokeWidth="1.2" />
          <circle cx="17" cy="27" r="2.2" fill="#38bdf8" />
          <circle cx="47" cy="27" r="2.2" fill="#38bdf8" />
        </svg>
      )}

      {/* Glossy 3D Avatar Circle */}
      <svg
        viewBox="0 0 80 80"
        className={`h-full w-full rounded-full ${
          isOwner
            ? 'ring-2 ring-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.7)]'
            : 'ring-2 ring-white/40 shadow-[0_4px_12px_rgba(0,0,0,0.55)]'
        }`}
      >
        <defs>
          <radialGradient id={`avBg-${color.replace('#', '')}`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="45%" stopColor={color} />
            <stop offset="100%" stopColor="#12062e" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="40" fill={color} />
        <circle cx="40" cy="40" r="40" fill={`url(#avBg-${color.replace('#', '')})`} />

        {/* Shoulders / outfit */}
        <path
          d="M14 78 C16 58, 64 58, 66 78 Z"
          fill={gender === 'female' ? '#f472b6' : '#38bdf8'}
          opacity="0.92"
        />

        {/* Hair back for female */}
        {gender === 'female' && (
          <path
            d="M18 42 C18 20, 62 20, 62 42 L64 62 C55 66, 25 66, 16 62 Z"
            fill="#2e1065"
          />
        )}

        {/* Face */}
        <circle cx="40" cy="40" r="19" fill="#fde6d2" />
        {/* Rosy cheeks */}
        <circle cx="29" cy="44" r="3.4" fill="#fb7185" opacity="0.38" />
        <circle cx="51" cy="44" r="3.4" fill="#fb7185" opacity="0.38" />

        {/* Hair front */}
        {gender === 'male' ? (
          <path
            d="M20 38 C20 20, 60 18, 60 38 C56 30, 48 27, 40 29 C32 27, 25 30, 20 38 Z"
            fill="#1e1b4b"
          />
        ) : (
          <path
            d="M20 39 C21 20, 59 20, 60 39 C54 31, 46 28, 36 32 C28 31, 24 34, 20 39 Z"
            fill="#3b0764"
          />
        )}

        {/* Cute expressive eyes */}
        <circle cx="33" cy="41" r="2.8" fill="#1e1b4b" />
        <circle cx="47" cy="41" r="2.8" fill="#1e1b4b" />
        <circle cx="34" cy="40" r="1" fill="#ffffff" />
        <circle cx="48" cy="40" r="1" fill="#ffffff" />

        {/* Female eyelashes + hair clip */}
        {gender === 'female' && (
          <>
            <path d="M51 28 L57 25 L55 32 Z" fill="#f472b6" />
            <circle cx="54" cy="28.5" r="2.2" fill="#fde047" />
          </>
        )}

        {/* Smile */}
        <path
          d="M34 48 Q40 53 46 48"
          fill="none"
          stroke="#9f1239"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Glass highlight */}
        <ellipse cx="28" cy="18" rx="14" ry="7" fill="#ffffff" opacity="0.2" transform="rotate(-25 28 18)" />
      </svg>
    </div>
  );
};
