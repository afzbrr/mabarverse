import React from 'react';

interface AvatarBorderProps {
  borderStyle: number;
  uid: string;
  isOwner?: boolean;
}

interface GlossyRingProps {
  uid: string;
  c1: string;
  c2: string;
  c3: string;
  c4?: string;
  dotColor?: string;
  dotDash?: string;
  innerRim?: string;
  orbit?: 'cw' | 'ccw' | 'none';
  thickness?: number;
  bevelColor?: string;
  outerRim?: string;
}

/**
 * Multi-layer cylindrical 3D metallic ring matching the glossy app-store aesthetic:
 * subtle lift drop-shadow -> rotating outer bead/dash orbit -> dark depth bezel ->
 * thick 4-stop metallic ring -> top-left bright bevel highlight -> recessed inner groove ->
 * bright specular inner lip -> glossy convex glass sheen arc over upper-left lens.
 */
const GlossyRing: React.FC<GlossyRingProps> = ({
  uid,
  c1,
  c2,
  c3,
  c4,
  dotColor,
  dotDash = '1.8 4.4',
  innerRim = '#ffffff',
  orbit = 'cw',
  thickness = 7.4,
  bevelColor = 'rgba(15, 23, 42, 0.58)',
  outerRim = 'rgba(255, 255, 255, 0.8)',
}) => {
  const gradId = `gr-${uid}`;
  const hiId = `gh-${uid}`;
  const orbitClass =
    orbit === 'cw'
      ? 'animate-border-orbit'
      : orbit === 'ccw'
        ? 'animate-border-orbit-rev'
        : undefined;

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="35%" stopColor={c2} />
          <stop offset="72%" stopColor={c3} />
          <stop offset="100%" stopColor={c4 ?? c2} />
        </linearGradient>
        <linearGradient id={hiId} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="28%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.38" />
        </linearGradient>
      </defs>

      {/* Soft physical bottom lift shadow */}
      <circle cx="50" cy="52.4" r="51.2" fill="none" stroke="rgba(15, 23, 42, 0.24)" strokeWidth="6" />

      {/* Outer dotted/dashed orbit halo */}
      {dotColor && (
        <circle
          cx="50"
          cy="50"
          r="57.4"
          fill="none"
          stroke={dotColor}
          strokeWidth="2.1"
          strokeDasharray={dotDash}
          strokeLinecap="round"
          opacity="0.9"
          className={orbitClass}
        />
      )}

      {/* Outer deep metallic lip */}
      <circle cx="50" cy="50" r="52.2" fill="none" stroke={bevelColor} strokeWidth="2.8" />

      {/* Main thick cylindrical 3D metallic ring */}
      <circle
        cx="50"
        cy="50"
        r="48.5"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth={thickness}
      />

      {/* Specular & bevel cylindrical shading overlay */}
      <circle
        cx="50"
        cy="50"
        r="48.5"
        fill="none"
        stroke={`url(#${hiId})`}
        strokeWidth={thickness}
      />

      {/* Outer bright highlight edge */}
      <circle cx="50" cy="50" r="51.6" fill="none" stroke={outerRim} strokeWidth="1.2" opacity="0.72" />

      {/* Inner recessed crease + bright glossy inner lip */}
      <circle cx="50" cy="50" r="45.1" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="1.8" />
      <circle cx="50" cy="50" r="44.2" fill="none" stroke={innerRim} strokeWidth="1.35" opacity="0.92" />

      {/* Glossy diagonal convex lens reflection across upper-left portrait */}
      <path
        d="M21 36 A36 36 0 0 1 56 15"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.6"
        strokeLinecap="round"
        opacity="0.28"
      />
      <path
        d="M66 19 A36 36 0 0 1 73 25"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.22"
      />
    </g>
  );
};

const starPath = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z`;

const heartPath = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + s * 0.9} C${cx - s * 1.4} ${cy - s * 0.1}, ${cx - s * 1.2} ${cy - s * 1.2}, ${cx - s * 0.4} ${cy - s * 1.0} C${cx - s * 0.1} ${cy - s * 0.9}, ${cx} ${cy - s * 0.55}, ${cx} ${cy - s * 0.45} C${cx} ${cy - s * 0.55}, ${cx + s * 0.1} ${cy - s * 0.9}, ${cx + s * 0.4} ${cy - s * 1.0} C${cx + s * 1.2} ${cy - s * 1.2}, ${cx + s * 1.4} ${cy - s * 0.1}, ${cx} ${cy + s * 0.9} Z`;

const CrownCharm: React.FC<{ x: number; y: number; fill: string; shade: string; stroke: string; gem?: string; scale?: number }> = ({
  x,
  y,
  fill,
  shade,
  stroke,
  gem = '#38bdf8',
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Drop shadow */}
    <path d="M-13 8 L-15 -6 L-6 0 L0 -11 L6 0 L15 -6 L13 8 Z" fill="rgba(0,0,0,0.22)" />
    {/* Crown body */}
    <path d="M-13 6 L-15 -8 L-6 -1 L0 -12 L6 -1 L15 -8 L13 6 Z" fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
    <path d="M0 -12 L6 -1 L15 -8 L13 6 H0 Z" fill={shade} opacity="0.28" />
    <rect x="-13" y="4" width="26" height="4.8" rx="1.8" fill={fill} stroke={stroke} strokeWidth="1.6" />
    <circle cx="0" cy="-12" r="2.6" fill="#fef9c3" stroke={stroke} strokeWidth="1" />
    <circle cx="-14.5" cy="-8" r="2.1" fill="#fef9c3" stroke={stroke} strokeWidth="1" />
    <circle cx="14.5" cy="-8" r="2.1" fill="#fef9c3" stroke={stroke} strokeWidth="1" />
    <circle cx="0" cy="1.8" r="2.4" fill={gem} stroke="#ffffff" strokeWidth="0.8" />
  </g>
);

const GuitarCharm: React.FC<{ x: number; y: number; body: string; edge: string; accent: string }> = ({
  x,
  y,
  body,
  edge,
  accent,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(34) scale(1.16)`}>
    {/* Lift shadow */}
    <g transform="translate(1.5, 2.5)" opacity="0.25">
      <rect x="-2.4" y="-23" width="4.8" height="20" rx="1.2" fill="#000" />
      <path d="M-8 1 C-12 -4, -7 -10, -3 -5 L3 -5 C7 -10, 12 -4, 8 1 L11 10 C8 15, 2 15, 0 11 C-2 15, -8 15, -11 10 Z" fill="#000" />
    </g>
    <rect x="-2.2" y="-23" width="4.4" height="20" rx="1.2" fill="#1e1b2e" stroke={edge} strokeWidth="0.9" />
    <rect x="-3.8" y="-27.5" width="7.6" height="6.5" rx="1.6" fill={body} stroke={edge} strokeWidth="1.2" />
    <path
      d="M-8 1 C-12 -4, -7 -10, -3 -5 L3 -5 C7 -10, 12 -4, 8 1 L11 10 C8 15, 2 15, 0 11 C-2 15, -8 15, -11 10 Z"
      fill={body}
      stroke={edge}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M-3.4 1.5 L0 -3.4 L3.4 1.5 L0 8.5 Z" fill={accent} />
    <line x1="-0.9" y1="-21" x2="-0.9" y2="8.5" stroke="#ffffff" strokeWidth="0.65" opacity="0.9" />
    <line x1="0.9" y1="-21" x2="0.9" y2="8.5" stroke="#ffffff" strokeWidth="0.65" opacity="0.9" />
  </g>
);

const WingPair: React.FC<{ fill: string; shade: string; stroke: string; scale?: number }> = ({
  fill,
  shade,
  stroke,
  scale = 1,
}) => (
  <g transform={`scale(${scale})`} style={{ transformOrigin: '50px 50px' }}>
    {/* Soft drop shadow */}
    <g fill="rgba(0,0,0,0.2)" transform="translate(0, 2.5)">
      <path d="M1 38 Q-14 28 -16 14 Q-4 19 4 29 Z" />
      <path d="M0 50 Q-15 46 -17 34 Q-5 37 3 44 Z" />
      <path d="M99 38 Q114 28 116 14 Q104 19 96 29 Z" />
      <path d="M100 50 Q115 46 117 34 Q105 37 97 44 Z" />
    </g>
    {/* Left Wing */}
    <g stroke={stroke} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M1 38 Q-14 28 -16 14 Q-4 19 5 29 Z" fill={fill} />
      <path d="M-1 49 Q-16 45 -18 33 Q-5 37 4 44 Z" fill={fill} />
      <path d="M2 61 Q-12 61 -14 51 Q-4 50 4 56 Z" fill={shade} />
    </g>
    {/* Right Wing */}
    <g stroke={stroke} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M99 38 Q114 28 116 14 Q104 19 95 29 Z" fill={fill} />
      <path d="M101 49 Q116 45 118 33 Q105 37 96 44 Z" fill={fill} />
      <path d="M98 61 Q112 61 114 51 Q104 50 96 56 Z" fill={shade} />
    </g>
  </g>
);

export const AvatarBorder: React.FC<AvatarBorderProps> = ({
  borderStyle,
  uid,
}) => {
  const renderFrame = () => {
    switch (borderStyle) {
      case 0: // ELEGANT GOLD
        return (
          <g>
            <GlossyRing uid={uid} c1="#fefce8" c2="#fde047" c3="#ca8a04" c4="#eab308" dotColor="#eab308" dotDash="2 4.6" innerRim="#fef9c3" bevelColor="#78350f" />
            <path d={starPath(6, 16, 6.2)} fill="#fde047" stroke="#ca8a04" strokeWidth="0.9" className="animate-border-twinkle" />
            <path d={starPath(94, 22, 5.2)} fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8" className="animate-border-twinkle-alt" />
            <path d={starPath(90, 86, 5.6)} fill="#fde047" stroke="#ca8a04" strokeWidth="0.9" className="animate-border-twinkle" />
          </g>
        );

      case 1: // ELEGANT BLACK
        return (
          <g>
            <GlossyRing uid={uid} c1="#f8fafc" c2="#94a3b8" c3="#334155" c4="#64748b" dotColor="#64748b" dotDash="5 4" innerRim="#e2e8f0" bevelColor="#0f172a" />
            <path d={starPath(8, 20, 5)} fill="#cbd5e1" stroke="#334155" strokeWidth="0.9" className="animate-border-twinkle" />
            <path d={starPath(92, 80, 4.4)} fill="#e2e8f0" stroke="#334155" strokeWidth="0.8" className="animate-border-twinkle-alt" />
          </g>
        );

      case 2: // AESTHETIC SAGE
        return (
          <g>
            <GlossyRing uid={uid} c1="#f0fdf4" c2="#86efac" c3="#4d7c5c" c4="#6b8f71" dotColor="#4d7c5c" dotDash="2 5" innerRim="#f0fdf4" bevelColor="#14532d" />
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={50 + Math.cos(rad) * 48.5}
                  cy={50 + Math.sin(rad) * 48.5}
                  r="3.2"
                  fill="#fefce8"
                  stroke="#365314"
                  strokeWidth="1.1"
                />
              );
            })}
            <ellipse cx="26" cy="2" rx="7.5" ry="3.4" fill="#4ade80" stroke="#166534" strokeWidth="1.2" transform="rotate(-24 26 2)" />
            <ellipse cx="74" cy="2" rx="7.5" ry="3.4" fill="#4ade80" stroke="#166534" strokeWidth="1.2" transform="rotate(24 74 2)" />
          </g>
        );

      case 3: // AESTHETIC PINK
        return (
          <g>
            <GlossyRing uid={uid} c1="#fff1f5" c2="#f9a8d4" c3="#ec4899" c4="#fbcfe8" dotColor="#f472b6" dotDash="2 4.6" innerRim="#fff1f5" bevelColor="#9d174d" />
            <circle cx="16" cy="-4" r="3.4" fill="#f472b6" className="animate-border-float" />
            <circle cx="50" cy="-6" r="2.8" fill="#fbcfe8" />
            <circle cx="84" cy="-3" r="3.4" fill="#ec4899" className="animate-border-float-alt" />
            <path d={heartPath(5, 50, 5.2)} fill="#fb7185" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle" />
            <path d={heartPath(95, 54, 4.8)} fill="#f472b6" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle-alt" />
          </g>
        );

      case 4: // AESTHETIC BLUE
        return (
          <g>
            <GlossyRing uid={uid} c1="#f0f9ff" c2="#7dd3fc" c3="#0284c7" c4="#38bdf8" dotColor="#0284c7" dotDash="2 5" innerRim="#e0f2fe" bevelColor="#0c4a6e" />
            <path d={starPath(10, 16, 6)} fill="#ffffff" stroke="#0284c7" strokeWidth="1" className="animate-border-twinkle" />
            <path d={starPath(91, 20, 5.4)} fill="#bae6fd" stroke="#0284c7" strokeWidth="0.9" className="animate-border-twinkle-alt" />
            <path d={starPath(14, 86, 5)} fill="#38bdf8" stroke="#ffffff" strokeWidth="0.9" className="animate-border-twinkle" />
            <path d={starPath(88, 84, 5.6)} fill="#ffffff" stroke="#0284c7" strokeWidth="1" className="animate-border-twinkle-alt" />
          </g>
        );

      case 5: // KUCING PITA PINK (cewe)
        return (
          <g>
            <GlossyRing uid={uid} c1="#fff1f5" c2="#f472b6" c3="#be185d" c4="#f9a8d4" dotColor="#ec4899" dotDash="2 4.2" innerRim="#fff1f5" bevelColor="#831843" />
            {/* Cute hollow pink cat ears just like screenshot */}
            <g className="animate-border-ear-l" style={{ transformOrigin: '24px 12px' }}>
              <path d="M10 22 Q6 -8 27 -9 Q39 0 36 16 Z" fill="#ffffff" stroke="#ec4899" strokeWidth="4" strokeLinejoin="round" />
              <path d="M16 15 Q15 2 26 1 Q33 6 31 13 Z" fill="#f9a8d4" />
            </g>
            <g className="animate-border-ear-r" style={{ transformOrigin: '76px 12px' }}>
              <path d="M64 16 Q61 0 73 -9 Q94 -8 90 22 Z" fill="#ffffff" stroke="#ec4899" strokeWidth="4" strokeLinejoin="round" />
              <path d="M69 13 Q67 6 74 1 Q85 2 84 15 Z" fill="#f9a8d4" />
            </g>
            {/* Big glossy silky pink bow bottom-right */}
            <g transform="translate(80, 88) rotate(-26) scale(1.2)" className="animate-border-float">
              <path d="M-2 2 L-11 15 L-4 12 L-1 16 L0 4 Z" fill="#db2777" stroke="#ffffff" strokeWidth="1.4" />
              <path d="M2 2 L11 15 L4 12 L1 16 L0 4 Z" fill="#db2777" stroke="#ffffff" strokeWidth="1.4" />
              <ellipse cx="-8.5" cy="-2" rx="7.5" ry="5" fill="#f472b6" stroke="#ffffff" strokeWidth="1.8" transform="rotate(-14 -8.5 -2)" />
              <ellipse cx="8.5" cy="-2" rx="7.5" ry="5" fill="#f472b6" stroke="#ffffff" strokeWidth="1.8" transform="rotate(14 8.5 -2)" />
              <circle cx="0" cy="0" r="3.8" fill="#be185d" stroke="#ffffff" strokeWidth="1.4" />
            </g>
            <path d={heartPath(4, 56, 5.4)} fill="#fb7185" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle" />
            <path d={heartPath(96, 44, 4.8)} fill="#ec4899" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle-alt" />
          </g>
        );

      case 6: // SAKURA PINK (cewe)
        return (
          <g>
            <GlossyRing uid={uid} c1="#fff1f5" c2="#f9a8d4" c3="#e11d48" c4="#fbcfe8" dotColor="#f472b6" dotDash="2 4.6" innerRim="#fff1f5" bevelColor="#9f1239" />
            {[
              { x: 26, y: 8, s: 1.12 },
              { x: 50, y: 0, s: 1.38 },
              { x: 74, y: 8, s: 1.12 },
              { x: 10, y: 28, s: 0.88 },
              { x: 90, y: 28, s: 0.88 },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx={Math.cos((deg * Math.PI) / 180) * 5.2}
                    cy={Math.sin((deg * Math.PI) / 180) * 5.2}
                    rx="4.3"
                    ry="3.2"
                    fill={i % 2 === 0 ? '#ffffff' : '#fbcfe8'}
                    stroke="#ec4899"
                    strokeWidth="1"
                    transform={`rotate(${deg} ${Math.cos((deg * Math.PI) / 180) * 5.2} ${Math.sin((deg * Math.PI) / 180) * 5.2})`}
                  />
                ))}
                <circle cx="0" cy="0" r="2.8" fill="#fde047" stroke="#f59e0b" strokeWidth="0.7" />
              </g>
            ))}
            <ellipse cx="98" cy="60" rx="6" ry="3" fill="#fbcfe8" stroke="#ec4899" strokeWidth="0.8" transform="rotate(-38 98 60)" className="animate-border-float" />
            <ellipse cx="2" cy="70" rx="5.5" ry="2.8" fill="#fda4af" stroke="#e11d48" strokeWidth="0.8" transform="rotate(32 2 70)" className="animate-border-float-alt" />
            <path d={starPath(6, 12, 5.2)} fill="#fde047" className="animate-border-twinkle" />
          </g>
        );

      case 7: // LUCU BEAR
        return (
          <g>
            <GlossyRing uid={uid} c1="#fffbeb" c2="#d6a46f" c3="#92400e" c4="#fde68a" dotColor="#b45309" dotDash="2 4.6" innerRim="#fffbeb" bevelColor="#78350f" />
            <g className="animate-border-ear-l" style={{ transformOrigin: '24px 10px' }}>
              <circle cx="22" cy="8" r="11.5" fill="#d6a46f" stroke="#78350f" strokeWidth="2.8" />
              <circle cx="22" cy="8" r="6" fill="#fde68a" />
            </g>
            <g className="animate-border-ear-r" style={{ transformOrigin: '76px 10px' }}>
              <circle cx="78" cy="8" r="11.5" fill="#d6a46f" stroke="#78350f" strokeWidth="2.8" />
              <circle cx="78" cy="8" r="6" fill="#fde68a" />
            </g>
            <g transform="translate(50, 2) scale(1.18)">
              <ellipse cx="0" cy="0" rx="9" ry="6.2" fill="#fef3c7" stroke="#78350f" strokeWidth="1.6" />
              <ellipse cx="0" cy="-1.2" rx="2.5" ry="1.7" fill="#78350f" />
              <circle cx="-4.2" cy="-2.2" r="1.25" fill="#451a03" />
              <circle cx="4.2" cy="-2.2" r="1.25" fill="#451a03" />
              <circle cx="-5.6" cy="1.2" r="1.7" fill="#fda4af" opacity="0.75" />
              <circle cx="5.6" cy="1.2" r="1.7" fill="#fda4af" opacity="0.75" />
            </g>
            <path d={starPath(5, 26, 5.6)} fill="#fde047" stroke="#ca8a04" strokeWidth="0.8" className="animate-border-twinkle" />
            <path d={starPath(95, 72, 5.2)} fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8" className="animate-border-twinkle-alt" />
          </g>
        );

      case 8: // LUCU CAT
        return (
          <g>
            <GlossyRing uid={uid} c1="#fff1f5" c2="#f472b6" c3="#c026d3" c4="#fbcfe8" dotColor="#ec4899" dotDash="2 4" innerRim="#fff1f5" bevelColor="#86198f" />
            <path d="M13 18 L20 -8 L40 10 Z" fill="#ffffff" stroke="#ec4899" strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M19 15 L23 1 L33 10 Z" fill="#f9a8d4" />
            <path d="M87 18 L80 -8 L60 10 Z" fill="#ffffff" stroke="#ec4899" strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M81 15 L77 1 L67 10 Z" fill="#f9a8d4" />
            <g stroke="#ec4899" strokeWidth="2.2" strokeLinecap="round">
              <path d="M-4 46 L7 48 M-5 52 L6 52 M-4 58 L7 56" />
              <path d="M104 46 L93 48 M105 52 L94 52 M104 58 L93 56" />
            </g>
            <path d={heartPath(6, 26, 5.4)} fill="#fb7185" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle" />
            <path d={heartPath(94, 74, 5.4)} fill="#ec4899" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle-alt" />
          </g>
        );

      case 9: // LUCU BUNNY
        return (
          <g>
            <GlossyRing uid={uid} c1="#fff7ed" c2="#fbcfe8" c3="#ec4899" c4="#fff1f5" dotColor="#f472b6" dotDash="2 4.6" innerRim="#ffffff" bevelColor="#be185d" />
            <g className="animate-border-ear-l" style={{ transformOrigin: '34px 8px' }}>
              <ellipse cx="32" cy="-4" rx="8" ry="18" fill="#ffffff" stroke="#f472b6" strokeWidth="2.8" transform="rotate(-12 32 -4)" />
              <ellipse cx="32" cy="-2" rx="4" ry="11.5" fill="#fbcfe8" transform="rotate(-12 32 -2)" />
            </g>
            <g className="animate-border-ear-r" style={{ transformOrigin: '66px 8px' }}>
              <ellipse cx="68" cy="-4" rx="8" ry="18" fill="#ffffff" stroke="#f472b6" strokeWidth="2.8" transform="rotate(12 68 -4)" />
              <ellipse cx="68" cy="-2" rx="4" ry="11.5" fill="#fbcfe8" transform="rotate(12 68 -2)" />
            </g>
            <g transform="translate(82, 4) rotate(28) scale(1.15)">
              <path d="M-2 -5 L-5 -11 M0 -5 L0 -12 M2 -5 L5 -11" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M-4.5 -4 Q0 -6 4.5 -4 L0 10 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="1.2" />
            </g>
            <circle cx="6" cy="24" r="3.6" fill="#f472b6" className="animate-border-twinkle" />
            <circle cx="94" cy="76" r="4" fill="#facc15" className="animate-border-twinkle-alt" />
          </g>
        );

      case 10: // UNGU KAWAII
        return (
          <g>
            <GlossyRing uid={uid} c1="#faf5ff" c2="#c084fc" c3="#6d28d9" c4="#a855f7" dotColor="#9333ea" dotDash="2 4.4" innerRim="#f3e8ff" bevelColor="#4c1d95" />
            <path d="M20 14 L25 -7 L42 9 Z" fill="#f3e8ff" stroke="#7c3aed" strokeWidth="3" strokeLinejoin="round" />
            <path d="M25 11 L28 0 L36 9 Z" fill="#d8b4fe" />
            <path d="M80 14 L75 -7 L58 9 Z" fill="#f3e8ff" stroke="#7c3aed" strokeWidth="3" strokeLinejoin="round" />
            <path d="M75 11 L72 0 L64 9 Z" fill="#d8b4fe" />
            <g transform="translate(8, 12) scale(1.15)" className="animate-border-float">
              <path d="M-11 3 C-12 -3, -5 -6, -1 -3 C1 -9, 9 -8, 10 -1 C14 0, 14 6, 9 7 L-8 7 C-12 7, -12 4, -11 3 Z" fill="#ffffff" stroke="#7c3aed" strokeWidth="1.6" />
            </g>
            <path d={starPath(94, 28, 6)} fill="#facc15" stroke="#a16207" strokeWidth="0.8" className="animate-border-twinkle" />
            <path d={starPath(90, 74, 5.4)} fill="#a855f7" stroke="#ffffff" strokeWidth="0.8" className="animate-border-twinkle-alt" />
            <path d={starPath(12, 82, 5.2)} fill="#c084fc" stroke="#ffffff" strokeWidth="0.8" className="animate-border-twinkle" />
          </g>
        );

      case 11: // PINKY CANDY
        return (
          <g>
            <GlossyRing uid={uid} c1="#fff1f5" c2="#f9a8d4" c3="#ec4899" c4="#fbcfe8" dotColor="#ec4899" dotDash="2 4.2" innerRim="#ffffff" bevelColor="#be185d" />
            <g transform="translate(88, 14) rotate(22) scale(1.18)" className="animate-border-float">
              <line x1="0" y1="7" x2="0" y2="19" stroke="#cbd5e1" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="0" cy="0" r="8.8" fill="#ec4899" stroke="#ffffff" strokeWidth="2.2" />
              <path d="M-4 0 A4 4 0 1 1 4 0 A2 2 0 1 1 0 0" fill="none" stroke="#fff1f5" strokeWidth="1.9" strokeLinecap="round" />
            </g>
            <rect x="6" y="18" width="8" height="3.6" rx="1.8" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.7" transform="rotate(-28 10 20)" />
            <rect x="2" y="64" width="8" height="3.6" rx="1.8" fill="#fde047" stroke="#ca8a04" strokeWidth="0.7" transform="rotate(34 6 66)" />
            <rect x="86" y="72" width="8" height="3.6" rx="1.8" fill="#4ade80" stroke="#15803d" strokeWidth="0.7" transform="rotate(-22 90 74)" />
            <circle cx="50" cy="-4" r="3.4" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
          </g>
        );

      case 12: // ROCKSTAR GUITAR
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef08a" c2="#f97316" c3="#9a3412" c4="#ea580c" dotColor="#f97316" dotDash="6 3" innerRim="#fed7aa" bevelColor="#7c2d12" />
            <GuitarCharm x={86} y={76} body="#dc2626" edge="#fef08a" accent="#facc15" />
            <g transform="translate(10, 14) scale(1.18)" className="animate-border-float">
              <path d="M-2 6 V-7 L7 -9 V4" fill="none" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="-4.5" cy="6.5" r="3.2" fill="#f59e0b" />
              <circle cx="4.5" cy="4.5" r="3.2" fill="#f59e0b" />
            </g>
            <path d={starPath(5, 56, 5.4)} fill="#facc15" stroke="#b45309" strokeWidth="0.8" className="animate-border-twinkle" />
            <path d={starPath(60, -4, 5)} fill="#fb923c" className="animate-border-twinkle-alt" />
          </g>
        );

      case 13: // PINK ROCKSTAR
        return (
          <g>
            <GlossyRing uid={uid} c1="#fce7f3" c2="#ec4899" c3="#9d174d" c4="#f472b6" dotColor="#ec4899" dotDash="2 4.2" innerRim="#fce7f3" bevelColor="#831843" />
            <GuitarCharm x={86} y={76} body="#f472b6" edge="#ffffff" accent="#fef08a" />
            <g transform="translate(10, 16) scale(1.18)" className="animate-border-float">
              <path d="M-2 6 V-7 L7 -9 V4" fill="none" stroke="#ec4899" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="-4.5" cy="6.5" r="3.2" fill="#ec4899" />
              <circle cx="4.5" cy="4.5" r="3.2" fill="#ec4899" />
            </g>
            <path d={heartPath(6, 62, 5.4)} fill="#ec4899" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle" />
            <path d={starPath(94, 14, 5.4)} fill="#f472b6" className="animate-border-twinkle-alt" />
          </g>
        );

      case 14: // SAMURAI SHOGUN (cowo)
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef08a" c2="#ef4444" c3="#7f1d1d" c4="#dc2626" dotColor="#ef4444" dotDash="8 4" innerRim="#fde68a" bevelColor="#450a0a" />
            <g transform="translate(50, 2) scale(1.2)">
              <path d="M-12 4 C-12 -6, 12 -6, 12 4 Z" fill="#1e1b2e" stroke="#facc15" strokeWidth="1.8" />
              <path d="M-2 -3 L-18 -14 L-9 0 Z" fill="#facc15" stroke="#7f1d1d" strokeWidth="1.1" />
              <path d="M2 -3 L18 -14 L9 0 Z" fill="#facc15" stroke="#7f1d1d" strokeWidth="1.1" />
              <circle cx="0" cy="-1" r="3" fill="#ef4444" stroke="#fef08a" strokeWidth="0.9" />
            </g>
            <line x1="6" y1="86" x2="92" y2="12" stroke="#facc15" strokeWidth="3.4" strokeLinecap="round" opacity="0.92" />
            <line x1="16" y1="92" x2="96" y2="22" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" opacity="0.82" />
            <circle cx="12" cy="78" r="3.6" fill="#ef4444" className="animate-border-twinkle" />
            <circle cx="94" cy="64" r="3.2" fill="#facc15" className="animate-border-twinkle-alt" />
          </g>
        );

      case 15: // ELANG EMAS (cowo)
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef9c3" c2="#facc15" c3="#92400e" c4="#f59e0b" dotColor="#eab308" dotDash="3 4" innerRim="#fef9c3" bevelColor="#78350f" />
            <WingPair fill="#facc15" shade="#d97706" stroke="#78350f" scale={1.06} />
            <g transform="translate(50, -1) scale(1.22)">
              <path d="M-11 7 L-7 -5 L2 -9 L10 -3 L13 2 L8 5 L2 9 Z" fill="#facc15" stroke="#78350f" strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M8 -2 L14 2 L9 4 Z" fill="#f97316" />
              <circle cx="4" cy="-2" r="1.6" fill="#1e1b2e" />
            </g>
            <path d={starPath(14, 10, 5.4)} fill="#facc15" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle" />
            <path d={starPath(86, 10, 5.4)} fill="#facc15" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle-alt" />
          </g>
        );

      case 16: // PETIR STORM (cowo)
        return (
          <g>
            <GlossyRing uid={uid} c1="#e0f2fe" c2="#38bdf8" c3="#0369a1" c4="#0ea5e9" dotColor="#0ea5e9" dotDash="5 3.5" innerRim="#e0f2fe" bevelColor="#0c4a6e" />
            <path d="M12 -4 L1 14 H10 L6 30 L24 10 H14 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" className="animate-border-twinkle" />
            <path d="M92 62 L81 78 H89 L84 94 L100 74 H92 Z" fill="#fde047" stroke="#0284c7" strokeWidth="1.6" strokeLinejoin="round" className="animate-border-twinkle-alt" />
            <path d="M94 6 L87 18 H93 L89 29 L100 15 H94 Z" fill="#7dd3fc" stroke="#0284c7" strokeWidth="1.3" strokeLinejoin="round" />
          </g>
        );

      case 17: // GAMERS PRO
        return (
          <g>
            <GlossyRing uid={uid} c1="#fde047" c2="#ef4444" c3="#7f1d1d" c4="#f97316" dotColor="#ef4444" dotDash="2.5 3.5" innerRim="#fecaca" bevelColor="#450a0a" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="#fef08a" strokeWidth="1.9" strokeDasharray="3 12" opacity="0.8" />
            <CrownCharm x={50} y={-2} fill="#facc15" shade="#b45309" stroke="#78350f" gem="#ef4444" scale={0.86} />
            <circle cx="6" cy="76" r="4" fill="#f97316" stroke="#ffffff" strokeWidth="0.9" className="animate-border-twinkle" />
            <circle cx="94" cy="74" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" className="animate-border-twinkle-alt" />
            <circle cx="18" cy="94" r="3" fill="#facc15" />
            <circle cx="84" cy="14" r="3" fill="#fb923c" />
          </g>
        );

      case 18: // GAMERS NEON (RGB ring)
        return (
          <g>
            <GlossyRing uid={uid} c1="#22d3ee" c2="#ec4899" c3="#4ade80" c4="#a855f7" dotColor="#2dd4bf" dotDash="10 6" innerRim="#0f172a" bevelColor="#020617" />
            <path d="M18 14 A44 44 0 0 1 54 3" fill="none" stroke="#22d3ee" strokeWidth="4.2" strokeLinecap="round" className="animate-border-pulse" />
            <path d="M96 42 A44 44 0 0 1 82 86" fill="none" stroke="#ec4899" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M36 96 A44 44 0 0 1 4 64" fill="none" stroke="#22c55e" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="2" y="22" width="6" height="6" rx="1.2" fill="#22c55e" className="animate-border-twinkle" />
            <rect x="92" y="16" width="6" height="6" rx="1.2" fill="#ec4899" className="animate-border-twinkle-alt" />
            <rect x="88" y="88" width="5.5" height="5.5" rx="1.2" fill="#06b6d4" />
          </g>
        );

      case 19: // E-SPORT
        return (
          <g>
            <GlossyRing uid={uid} c1="#f5d0fe" c2="#d946ef" c3="#6b21a8" c4="#ec4899" dotColor="#c026d3" dotDash="5 3" innerRim="#fae8ff" bevelColor="#4a044e" />
            <rect x="2" y="12" width="7" height="7" rx="1.2" fill="#e879f9" className="animate-border-twinkle" />
            <rect x="12" y="2" width="5.5" height="5.5" rx="1" fill="#ec4899" />
            <rect x="90" y="8" width="7" height="7" rx="1.2" fill="#a855f7" className="animate-border-twinkle-alt" />
            <rect x="92" y="82" width="7" height="7" rx="1.2" fill="#ec4899" className="animate-border-twinkle" />
            <rect x="4" y="78" width="6.5" height="6.5" rx="1.2" fill="#9333ea" className="animate-border-twinkle-alt" />
            <path d={starPath(50, -4, 6)} fill="#e879f9" stroke="#ffffff" strokeWidth="0.9" className="animate-border-twinkle" />
          </g>
        );

      case 20: // CYBER BLUE 3D
        return (
          <g>
            <GlossyRing uid={uid} c1="#cffafe" c2="#06b6d4" c3="#1d4ed8" c4="#22d3ee" dotColor="#0891b2" dotDash="3 3.5" innerRim="#cffafe" bevelColor="#172554" />
            <rect x="26" y="2" width="48" height="8.5" rx="4.2" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.6" opacity="0.95" className="animate-border-pulse" />
            <text x="-5" y="34" fontSize="9.5" fontWeight="900" fill="#0284c7" fontFamily="monospace">10</text>
            <text x="90" y="38" fontSize="9.5" fontWeight="900" fill="#06b6d4" fontFamily="monospace">01</text>
            <text x="0" y="78" fontSize="9" fontWeight="900" fill="#0369a1" fontFamily="monospace">01</text>
            <text x="86" y="84" fontSize="9" fontWeight="900" fill="#0284c7" fontFamily="monospace">10</text>
            <path d="M12 46 L4 56 H10 L7 66 L18 54 H12 Z" fill="#22d3ee" stroke="#ffffff" strokeWidth="1" />
            <path d="M90 48 L82 58 H88 L85 68 L96 56 H90 Z" fill="#22d3ee" stroke="#ffffff" strokeWidth="1" />
          </g>
        );

      case 21: // SULTAN
        return (
          <g>
            <GlossyRing uid={uid} c1="#fefce8" c2="#facc15" c3="#b45309" c4="#eab308" dotColor="#ca8a04" dotDash="2 4" innerRim="#fef9c3" bevelColor="#78350f" />
            {[
              { x: 10, y: 6, r: -28 },
              { x: 82, y: 2, r: 22 },
              { x: 4, y: 68, r: 18 },
              { x: 96, y: 60, r: -24 },
            ].map((m, i) => (
              <g key={i} transform={`translate(${m.x}, ${m.y}) rotate(${m.r}) scale(1.12)`} className={i % 2 === 0 ? 'animate-border-float' : 'animate-border-float-alt'}>
                <rect x="-10" y="-5" width="20" height="10" rx="2" fill="#22c55e" stroke="#14532d" strokeWidth="1.4" />
                <circle cx="0" cy="0" r="2.8" fill="#bbf7d0" />
              </g>
            ))}
            <g transform="translate(90, 28) scale(1.1)" className="animate-border-twinkle">
              <path d="M0 -8 L7 -1 L0 8 L-7 -1 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.3" />
            </g>
            <CrownCharm x={50} y={-2} fill="#facc15" shade="#b45309" stroke="#78350f" gem="#38bdf8" scale={0.86} />
          </g>
        );

      case 22: // API PHOENIX 3D
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef08a" c2="#f97316" c3="#b91c1c" c4="#ef4444" dotColor="#ef4444" dotDash="4 3.5" innerRim="#fef08a" bevelColor="#7f1d1d" />
            <g className="animate-border-pulse">
              <path d="M1 54 Q-15 41 -13 22 Q-1 34 4 46 Z" fill="#ef4444" stroke="#fde047" strokeWidth="1.6" />
              <path d="M1 46 Q-9 37 -6 26 Q1 34 4 42 Z" fill="#facc15" />
              <path d="M99 54 Q115 41 113 22 Q101 34 96 46 Z" fill="#ef4444" stroke="#fde047" strokeWidth="1.6" />
              <path d="M99 46 Q109 37 106 26 Q99 34 96 42 Z" fill="#facc15" />
            </g>
            <path d="M32 96 Q42 84 50 96 Q58 84 68 96 Q60 109 50 103 Q40 109 32 96 Z" fill="#f97316" stroke="#fde047" strokeWidth="1.5" />
            <circle cx="12" cy="14" r="3.6" fill="#f97316" className="animate-border-twinkle" />
            <circle cx="88" cy="12" r="3.2" fill="#facc15" className="animate-border-twinkle-alt" />
          </g>
        );

      case 23: // NAGA
        return (
          <g>
            <GlossyRing uid={uid} c1="#dcfce7" c2="#22c55e" c3="#14532d" c4="#4ade80" dotColor="#16a34a" dotDash="4 4" innerRim="#dcfce7" bevelColor="#052e16" />
            <CrownCharm x={50} y={-2} fill="#22c55e" shade="#14532d" stroke="#052e16" gem="#fef08a" scale={1.08} />
            <circle cx="4" cy="54" r="4.2" fill="#4ade80" stroke="#14532d" strokeWidth="1.2" className="animate-border-twinkle" />
            <circle cx="96" cy="54" r="4.2" fill="#4ade80" stroke="#14532d" strokeWidth="1.2" className="animate-border-twinkle-alt" />
            <circle cx="18" cy="88" r="3.4" fill="#a3e635" />
            <circle cx="82" cy="88" r="3.4" fill="#86efac" />
          </g>
        );

      case 24: // KRISTAL ES 3D
        return (
          <g>
            <GlossyRing uid={uid} c1="#ffffff" c2="#7dd3fc" c3="#0284c7" c4="#bae6fd" dotColor="#0ea5e9" dotDash="2 4.4" innerRim="#ffffff" bevelColor="#0c4a6e" />
            <g transform="translate(50, 0) scale(1.2)">
              <path d="M-12 6 L-15 -6 L-6 -2 L0 -12 L6 -2 L15 -6 L12 6 Z" fill="#7dd3fc" stroke="#0284c7" strokeWidth="1.4" strokeLinejoin="round" />
              <path d="M0 -12 L4 -2 L0 5 L-4 -2 Z" fill="#e0f2fe" />
            </g>
            <path d="M10 76 L18 84 L10 92 L2 84 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.6" className="animate-border-twinkle" />
            <path d="M90 66 L98 74 L90 82 L82 74 Z" fill="#7dd3fc" stroke="#ffffff" strokeWidth="1.6" className="animate-border-twinkle-alt" />
            <circle cx="12" cy="18" r="3.8" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
            <circle cx="92" cy="16" r="3.2" fill="none" stroke="#0ea5e9" strokeWidth="1.6" />
          </g>
        );

      case 25: // LUAR ANGKASA
        return (
          <g>
            <GlossyRing uid={uid} c1="#e0e7ff" c2="#818cf8" c3="#312e81" c4="#6366f1" dotColor="#4f46e5" dotDash="2 4.4" innerRim="#e0e7ff" bevelColor="#1e1b4b" />
            <g transform="translate(86, 80) rotate(-22) scale(1.16)" className="animate-border-float">
              <ellipse cx="0" cy="0" rx="14" ry="4.4" fill="none" stroke="#38bdf8" strokeWidth="2.8" />
              <circle cx="0" cy="0" r="7.4" fill="#6366f1" stroke="#e0e7ff" strokeWidth="1.5" />
              <path d="M-13 0 A13 4.2 0 0 0 13 0" fill="none" stroke="#c4b5fd" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            <path d={starPath(10, 14, 7)} fill="#6366f1" stroke="#e0e7ff" strokeWidth="1" className="animate-border-twinkle" />
            <path d={starPath(90, 16, 5.8)} fill="#38bdf8" className="animate-border-twinkle-alt" />
            <path d={starPath(4, 56, 5.2)} fill="#818cf8" className="animate-border-twinkle" />
          </g>
        );

      case 26: // AURORA BOREALIS
        return (
          <g>
            <GlossyRing uid={uid} c1="#5eead4" c2="#818cf8" c3="#f472b6" c4="#2dd4bf" dotColor="#14b8a6" dotDash="2.5 4.2" innerRim="#ccfbf1" bevelColor="#312e81" />
            <path d="M12 14 Q32 -6 50 5 Q68 16 88 1" fill="none" stroke="#2dd4bf" strokeWidth="5.4" strokeLinecap="round" opacity="0.8" className="animate-border-pulse" />
            <path d="M18 8 Q38 -8 56 3 Q72 12 86 3" fill="none" stroke="#a855f7" strokeWidth="3.6" strokeLinecap="round" opacity="0.8" />
            <circle cx="8" cy="70" r="3.6" fill="#2dd4bf" className="animate-border-twinkle" />
            <circle cx="92" cy="64" r="3.8" fill="#a855f7" className="animate-border-twinkle-alt" />
          </g>
        );

      case 27: // LEGENDA
        return (
          <g>
            <GlossyRing uid={uid} c1="#fefce8" c2="#facc15" c3="#a16207" c4="#eab308" dotColor="#ca8a04" dotDash="2.5 4" innerRim="#fef9c3" bevelColor="#78350f" />
            <CrownCharm x={50} y={-2} fill="#facc15" shade="#b45309" stroke="#78350f" gem="#ef4444" scale={1.06} />
            <g transform="translate(8, 12) rotate(-38) scale(1.18)">
              <rect x="-1.6" y="-10" width="3.2" height="16" rx="1" fill="#fde047" stroke="#78350f" strokeWidth="1" />
              <rect x="-5" y="4" width="10" height="2.6" rx="1" fill="#78350f" />
              <rect x="-1.5" y="6.6" width="3" height="5" rx="1" fill="#d97706" />
            </g>
            <g transform="translate(92, 10) scale(0.95)">
              <path d="M-7 -6 H7 L5 3 Q0 7 -5 3 Z" fill="#facc15" stroke="#78350f" strokeWidth="1.6" />
              <rect x="-1.5" y="4" width="3" height="5" fill="#b45309" />
              <rect x="-5" y="8" width="10" height="3" rx="1" fill="#78350f" />
            </g>
            <path d={starPath(12, 86, 5.4)} fill="#facc15" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle" />
            <path d={starPath(88, 86, 5.4)} fill="#facc15" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle-alt" />
          </g>
        );

      case 28: // BATMAN
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef08a" c2="#eab308" c3="#1e293b" c4="#ca8a04" dotColor="#ca8a04" dotDash="3 5" innerRim="#fef08a" bevelColor="#020617" />
            {[
              { x: 16, y: 12, r: -28, s: 0.9 },
              { x: 86, y: 18, r: 22, s: 0.85 },
              { x: 10, y: 80, r: -16, s: 0.9 },
              { x: 86, y: 84, r: 24, s: 0.85 },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.r}) scale(${b.s})`}>
                <path d="M0 -3 L3 -6 L4 -1 L13 -4 L9 3 L5 2 L0 6 L-5 2 L-9 3 L-13 -4 L-4 -1 L-3 -6 Z" fill="#0f172a" stroke="#facc15" strokeWidth="1.2" strokeLinejoin="round" />
              </g>
            ))}
          </g>
        );

      case 29: // IRONMAN
        return (
          <g>
            <GlossyRing uid={uid} c1="#fde68a" c2="#f97316" c3="#0284c7" c4="#fb923c" dotColor="#0ea5e9" dotDash="10 6" innerRim="#38bdf8" bevelColor="#7c2d12" />
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const cx = 50 + Math.cos(rad) * 48.5;
              const cy = 50 + Math.sin(rad) * 48.5;
              return (
                <g key={deg}>
                  <circle cx={cx} cy={cy} r="5.6" fill="#0f172a" stroke="#facc15" strokeWidth="1.6" />
                  <circle cx={cx} cy={cy} r="3" fill="#67e8f9" className="animate-border-pulse" />
                </g>
              );
            })}
          </g>
        );

      case 30: // COUPLE KING (cowo)
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef08a" c2="#60a5fa" c3="#1d4ed8" c4="#facc15" dotColor="#2563eb" dotDash="2 4.4" innerRim="#dbeafe" bevelColor="#1e3a8a" />
            <CrownCharm x={50} y={-2} fill="#facc15" shade="#b45309" stroke="#78350f" gem="#38bdf8" scale={1.08} />
            <path d={starPath(8, 16, 6)} fill="#facc15" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle" />
            <path d={starPath(92, 16, 5.4)} fill="#fde047" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle-alt" />
            <path d={starPath(88, 86, 5.2)} fill="#60a5fa" className="animate-border-twinkle" />
          </g>
        );

      case 31: // COUPLE QUEEN (cewe)
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef08a" c2="#f472b6" c3="#be185d" c4="#fbbf24" dotColor="#ec4899" dotDash="2 4.4" innerRim="#fff1f5" bevelColor="#831843" />
            <CrownCharm x={50} y={-2} fill="#f472b6" shade="#be185d" stroke="#831843" gem="#fef08a" scale={1.08} />
            <path d={heartPath(6, 20, 5.6)} fill="#f43f5e" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle" />
            <path d={heartPath(94, 20, 5.2)} fill="#ec4899" stroke="#ffffff" strokeWidth="1" className="animate-border-twinkle-alt" />
            <path d={heartPath(8, 78, 4.8)} fill="#fb7185" className="animate-border-twinkle-alt" />
            <path d={heartPath(92, 78, 5.4)} fill="#f43f5e" className="animate-border-twinkle" />
          </g>
        );

      case 32: // GARUDA NUSANTARA
        return (
          <g>
            <GlossyRing uid={uid} c1="#ef4444" c2="#ffffff" c3="#b91c1c" c4="#dc2626" dotColor="#dc2626" dotDash="2.5 4" innerRim="#ffffff" bevelColor="#7f1d1d" />
            <path d="M2 46 Q-12 37 -10 25 Q0 33 4 42 Z" fill="#dc2626" stroke="#facc15" strokeWidth="1.5" />
            <path d="M98 46 Q112 37 110 25 Q100 33 96 42 Z" fill="#dc2626" stroke="#facc15" strokeWidth="1.5" />
            <g transform="translate(50, -1) scale(1.18)">
              <path d="M-9 -6 H9 V2 Q0 10 -9 2 Z" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.6" />
              <path d="M-9 -6 H9 V0 H-9 Z" fill="#dc2626" />
            </g>
            <path d={starPath(10, 82, 5.4)} fill="#facc15" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle" />
            <path d={starPath(90, 82, 5.4)} fill="#facc15" stroke="#92400e" strokeWidth="0.8" className="animate-border-twinkle-alt" />
          </g>
        );

      case 33: // LEBARAN
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef08a" c2="#84cc16" c3="#15803d" c4="#a3e635" dotColor="#65a30d" dotDash="2.5 4.2" innerRim="#fef9c3" bevelColor="#14532d" />
            <g transform="translate(50, -2) rotate(45) scale(1.15)">
              <rect x="-6.5" y="-6.5" width="13" height="13" rx="1.6" fill="#facc15" stroke="#15803d" strokeWidth="1.6" />
              <line x1="-6.5" y1="0" x2="6.5" y2="0" stroke="#15803d" strokeWidth="1.2" />
              <line x1="0" y1="-6.5" x2="0" y2="6.5" stroke="#15803d" strokeWidth="1.2" />
            </g>
            <path d="M88 -6 C79 -5, 76 11, 88 13 C82 10, 82 0, 88 -6 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.2" />
            <rect x="0" y="14" width="14" height="9" rx="1.6" fill="#22c55e" stroke="#facc15" strokeWidth="1.4" transform="rotate(-22 7 18)" />
            <path d={starPath(94, 62, 5.4)} fill="#facc15" className="animate-border-twinkle" />
          </g>
        );

      case 34: // FAIZ SPIDERMAN — exact split metallic blue-left / crimson-red-right hero frame from screenshot!
        return (
          <g>
            <defs>
              <linearGradient id={`fsp-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="47%" stopColor="#1d4ed8" />
                <stop offset="53%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
              <linearGradient id={`fsphi-${uid}`} x1="12%" y1="0%" x2="88%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                <stop offset="35%" stopColor="#ffffff" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.32" />
              </linearGradient>
            </defs>
            {/* Outer soft drop shadow */}
            <circle cx="50" cy="52.4" r="52" fill="none" stroke="rgba(29,78,216,0.3)" strokeWidth="6" />
            {/* Double outer rotating blue/sky tech halo */}
            <circle
              cx="50"
              cy="50"
              r="58"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2.8"
              strokeDasharray="18 6"
              className="animate-border-orbit"
            />
            <circle cx="50" cy="50" r="54.2" fill="none" stroke="#60a5fa" strokeWidth="1.6" opacity="0.8" />
            {/* Dark depth rim */}
            <circle cx="50" cy="50" r="52" fill="none" stroke="#0f172a" strokeWidth="3" />
            {/* Iconic Blue-Left / Red-Right 3D Metallic Split Ring */}
            <circle cx="50" cy="50" r="48.5" fill="none" stroke={`url(#fsp-${uid})`} strokeWidth="7.8" />
            <circle cx="50" cy="50" r="48.5" fill="none" stroke={`url(#fsphi-${uid})`} strokeWidth="7.8" />
            <circle cx="50" cy="50" r="44.2" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.95" />
            {/* Hero Radial Divider Ticks (12-clock, 3-clock, 6-clock, 9-clock) */}
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={50 + Math.cos(rad) * 44.2}
                  y1={50 + Math.sin(rad) * 44.2}
                  x2={50 + Math.cos(rad) * 52.8}
                  y2={50 + Math.sin(rad) * 52.8}
                  stroke="#ffffff"
                  strokeWidth="2"
                  opacity="0.92"
                />
              );
            })}
            {/* Delicate Corner Webs */}
            <g stroke="#ffffff" strokeWidth="1.25" fill="none" opacity="0.8">
              <path d="M8 32 Q18 22 30 8" />
              <path d="M92 68 Q82 78 70 92" />
            </g>
            {/* Spider Crest Emblem bottom-left */}
            <g transform="translate(14, 86)">
              <circle cx="0" cy="0" r="10.2" fill="#dc2626" stroke="#ffffff" strokeWidth="2.2" />
              <ellipse cx="0" cy="1" rx="2.7" ry="3.9" fill="#090418" />
              <circle cx="0" cy="-3" r="1.7" fill="#090418" />
              <path d="M-2 -1 L-6 -3.8 M-2.8 1 L-6.4 1 M-2 3 L-5.8 5.6 M2 -1 L6 -3.8 M2.8 1 L6.4 1 M2 3 L5.8 5.6" stroke="#090418" strokeWidth="1.35" strokeLinecap="round" />
            </g>
            <path d="M21 36 A36 36 0 0 1 56 15" fill="none" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" opacity="0.28" />
            <path d={starPath(88, 12, 5.4)} fill="#93c5fd" className="animate-border-twinkle" />
            <path d={starPath(12, 16, 4.8)} fill="#fca5a5" className="animate-border-twinkle-alt" />
          </g>
        );

      case 35: // FAIZ GANTENG — exact imperial purple-gold winged owner crest from screenshot!
      default:
        return (
          <g>
            <GlossyRing uid={uid} c1="#fef9c3" c2="#facc15" c3="#9333ea" c4="#eab308" dotColor="#eab308" dotDash="2.5 4.2" innerRim="#fef9c3" bevelColor="#581c87" />
            <WingPair fill="#facc15" shade="#d97706" stroke="#78350f" scale={1.08} />
            <CrownCharm x={50} y={-2} fill="#facc15" shade="#b45309" stroke="#78350f" gem="#ec4899" scale={1.16} />
            <path d="M16 14 L21 19 L16 24 L11 19 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" className="animate-border-twinkle" />
            <path d="M84 14 L89 19 L84 24 L79 19 Z" fill="#ec4899" stroke="#ffffff" strokeWidth="1.2" className="animate-border-twinkle-alt" />
            <circle cx="28" cy="20" r="3" fill="#ef4444" className="animate-border-float" />
            <circle cx="72" cy="22" r="3.2" fill="#facc15" className="animate-border-float-alt" />
            <path d={starPath(14, 86, 5.6)} fill="#fde047" stroke="#92400e" strokeWidth="0.9" className="animate-border-twinkle" />
            <path d={starPath(86, 86, 5.6)} fill="#fde047" stroke="#92400e" strokeWidth="0.9" className="animate-border-twinkle-alt" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="-18 -18 136 136"
      className="pointer-events-none absolute -inset-[18%] z-10 h-[136%] w-[136%] overflow-visible"
      aria-hidden="true"
    >
      {renderFrame()}
    </svg>
  );
};
