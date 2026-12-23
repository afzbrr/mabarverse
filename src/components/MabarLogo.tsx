import React from 'react';

interface MabarLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const MabarLogo: React.FC<MabarLogoProps> = ({
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const textSize =
    size === 'lg'
      ? 'text-4xl sm:text-6xl'
      : size === 'sm'
        ? 'text-xl sm:text-2xl'
        : 'text-2xl sm:text-3xl';

  const orbSize =
    size === 'lg'
      ? 'w-10 h-10 sm:w-14 sm:h-14 -mx-1'
      : size === 'sm'
        ? 'w-6 h-6 -mx-0.5'
        : 'w-8 h-8 -mx-0.5';

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <div className="animate-logo-glow inline-flex items-center -skew-x-6 tracking-tight font-display font-bold leading-none">
        <span
          className={`${textSize} bg-gradient-to-b from-white via-fuchsia-200 to-purple-400 bg-clip-text text-transparent`}
          style={{
            WebkitTextStroke: size === 'lg' ? '1.5px rgba(244,114,182,0.45)' : '0.7px rgba(244,114,182,0.4)',
          }}
        >
          MABAR
        </span>

        {/* Ringed Planet + Dice Emblem integrated right inside the neon logo */}
        <svg
          viewBox="0 0 80 80"
          className={`${orbSize} shrink-0 drop-shadow-[0_0_12px_rgba(236,72,153,0.9)]`}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="logoPlanet" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="38%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#6d28d9" />
            </radialGradient>
            <linearGradient id="logoRing" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <ellipse
            cx="40"
            cy="40"
            rx="36"
            ry="10"
            transform="rotate(-22 40 40)"
            fill="none"
            stroke="url(#logoRing)"
            strokeWidth="5"
            opacity="0.55"
          />
          <rect
            x="19"
            y="19"
            width="42"
            height="42"
            rx="12"
            transform="rotate(-10 40 40)"
            fill="url(#logoPlanet)"
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="33" r="3.4" fill="#ffffff" />
          <circle cx="48" cy="31" r="3.4" fill="#ffffff" />
          <circle cx="40" cy="40" r="3.6" fill="#fef08a" />
          <circle cx="34" cy="48" r="3.4" fill="#ffffff" />
          <circle cx="49" cy="46" r="3.4" fill="#ffffff" />
          <path
            d="M 7 53 A 36 10 -22 0 0 73 27"
            fill="none"
            stroke="url(#logoRing)"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>

        <span
          className={`${textSize} bg-gradient-to-b from-cyan-100 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent`}
          style={{
            WebkitTextStroke: size === 'lg' ? '1.5px rgba(56,189,248,0.45)' : '0.7px rgba(56,189,248,0.4)',
          }}
        >
          VERSE
        </span>
      </div>
      {showTagline && (
        <p className="mt-2 text-xs sm:text-sm font-semibold tracking-wider text-purple-200/90">
          Satu Room, Semua Game
        </p>
      )}
    </div>
  );
};
