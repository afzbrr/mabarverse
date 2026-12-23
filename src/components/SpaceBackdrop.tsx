import React, { useMemo } from 'react';

export const SpaceBackdrop: React.FC = () => {
  const stars = useMemo(() => {
    const items = [];
    for (let i = 0; i < 48; i++) {
      items.push({
        id: i,
        top: `${(i * 19.7 + 7) % 100}%`,
        left: `${(i * 31.3 + 13) % 100}%`,
        size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
        dur: `${2.4 + (i % 6) * 0.65}s`,
        delay: `${(i % 9) * 0.35}s`,
        color: i % 7 === 0 ? '#f0abfc' : i % 5 === 0 ? '#7dd3fc' : '#ffffff',
      });
    }
    return items;
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080316]"
      aria-hidden="true"
    >
      {/* Shifting cosmic neon gradients */}
      <div
        className="animate-nebula absolute -top-[18%] -left-[18%] h-[68vh] w-[68vw] rounded-full blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(168,85,247,0.42) 0%, rgba(236,72,153,0.18) 48%, transparent 75%)',
        }}
      />
      <div
        className="animate-nebula-alt absolute -right-[16%] top-[24%] h-[62vh] w-[62vw] rounded-full blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.34) 0%, rgba(99,102,241,0.22) 50%, transparent 78%)',
        }}
      />
      <div
        className="animate-nebula absolute -bottom-[20%] left-[20%] h-[55vh] w-[70vw] rounded-full blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(236,72,153,0.28) 0%, rgba(124,58,237,0.2) 52%, transparent 76%)',
        }}
      />

      {/* Twinkling starfield */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="animate-twinkle absolute rounded-full"
          style={
            {
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              backgroundColor: s.color,
              boxShadow: `0 0 ${s.size * 3}px ${s.color}`,
              '--twinkle-dur': s.dur,
              '--twinkle-delay': s.delay,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Floating ringed planet (top-right) */}
      <svg
        viewBox="0 0 160 120"
        className="animate-float-slow absolute right-[-24px] top-[7%] w-36 opacity-60 sm:right-[4%] sm:w-48"
      >
        <defs>
          <radialGradient id="planetGrad1" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f9a8d4" />
            <stop offset="45%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#2e1065" />
          </radialGradient>
          <linearGradient id="ringGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#f472b6" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <ellipse
          cx="80"
          cy="60"
          rx="66"
          ry="16"
          transform="rotate(-18 80 60)"
          fill="none"
          stroke="url(#ringGrad1)"
          strokeWidth="7"
          opacity="0.45"
        />
        <circle cx="80" cy="60" r="32" fill="url(#planetGrad1)" />
        <path
          d="M 18 76 A 66 16 -18 0 0 142 44"
          fill="none"
          stroke="url(#ringGrad1)"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>

      {/* Floating glossy mini dice (left mid) */}
      <svg
        viewBox="0 0 80 80"
        className="animate-float-alt absolute left-[3%] top-[34%] w-14 opacity-45 sm:left-[6%] sm:w-20"
      >
        <defs>
          <linearGradient id="dieFloat" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c4b5fd" />
            <stop offset="100%" stopColor="#6d28d9" />
          </linearGradient>
        </defs>
        <rect
          x="12"
          y="12"
          width="56"
          height="56"
          rx="14"
          fill="url(#dieFloat)"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="2.5"
        />
        <circle cx="28" cy="28" r="5" fill="#fff" />
        <circle cx="52" cy="28" r="5" fill="#fff" />
        <circle cx="40" cy="40" r="5" fill="#f472b6" />
        <circle cx="28" cy="52" r="5" fill="#fff" />
        <circle cx="52" cy="52" r="5" fill="#fff" />
      </svg>

      {/* Floating small cyan planet (bottom-left) */}
      <svg
        viewBox="0 0 100 100"
        className="animate-float-slow absolute bottom-[10%] left-[-18px] w-24 opacity-45 sm:left-[8%]"
        style={{ animationDelay: '-2.5s' }}
      >
        <defs>
          <radialGradient id="planetGrad2" cx="30%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="45%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="34" fill="url(#planetGrad2)" />
      </svg>

      {/* Floating mini die (bottom-right) */}
      <svg
        viewBox="0 0 80 80"
        className="animate-float-alt absolute bottom-[18%] right-[4%] w-12 opacity-40 sm:w-16"
        style={{ animationDelay: '-3.5s' }}
      >
        <rect
          x="12"
          y="12"
          width="56"
          height="56"
          rx="14"
          fill="rgba(236,72,153,0.45)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="2.5"
        />
        <circle cx="28" cy="28" r="5" fill="#fff" />
        <circle cx="52" cy="52" r="5" fill="#fff" />
        <circle cx="40" cy="40" r="5" fill="#fde047" />
      </svg>
    </div>
  );
};
