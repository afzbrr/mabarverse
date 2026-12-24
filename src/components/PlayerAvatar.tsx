import React, { useId } from 'react';
import { Gender } from '../types/game';
import {
  BG_PALETTES,
  BORDER_STYLES,
  ChibiAvatarConfig,
  HAIR_COLORS,
  OUTFIT_COLORS,
  parseSpecialOwnerAvatar,
  resolveAvatarConfig,
  SKIN_TONES,
} from '../lib/avatarCatalog';
import { AvatarBorder } from './AvatarBorder';

interface PlayerAvatarProps {
  gender: Gender;
  color: string;
  avatarId?: string;
  configOverride?: ChibiAvatarConfig;
  isOwner?: boolean;
  size?: number;
  live?: boolean; // Enables gentle sway, blinking, and wave-once animation in pickers
  className?: string;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  gender,
  color,
  avatarId,
  configOverride,
  isOwner = false,
  size = 48,
  live = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const specialOwner = !configOverride ? parseSpecialOwnerAvatar(avatarId) : null;
  const activeSpecial = specialOwner && isOwner ? specialOwner : null;
  const cfg = configOverride ?? resolveAvatarConfig(avatarId, gender, isOwner);
  const effectiveBorderStyle = activeSpecial ? activeSpecial.borderStyle : (cfg.borderStyle ?? 0);
  const borderMeta = BORDER_STYLES.find((b) => b.id === effectiveBorderStyle) ?? BORDER_STYLES[0];

  const skin = SKIN_TONES[cfg.skin] ?? SKIN_TONES[1];
  const hair = HAIR_COLORS[cfg.hairColor] ?? HAIR_COLORS[0];
  const outfitCol = OUTFIT_COLORS[cfg.outfitColor] ?? OUTFIT_COLORS[0];
  const accCol = OUTFIT_COLORS[cfg.accessoryColor] ?? OUTFIT_COLORS[1];
  const bgPal = BG_PALETTES[cfg.bgPalette] ?? BG_PALETTES[0];

  const isCustomEncoded = Boolean(configOverride || (avatarId && (avatarId.startsWith('c_') || avatarId.startsWith('cm') || avatarId.startsWith('cf'))));
  const bgTop = isCustomEncoded ? bgPal.from : color || bgPal.from;
  const bgMid = isCustomEncoded ? bgPal.mid : color || bgPal.mid;
  const bgBot = isCustomEncoded ? bgPal.to : '#12062d';

  const renderSpecialOwnerPortrait = () => {
    if (!activeSpecial) return null;
    if (activeSpecial.kind === 'spidey') {
      // Iconic Chibi Spider-Man Hero Portrait (Owner Faiz Exclusive!)
      return (
        <g className={live ? 'animate-avatar-sway' : undefined}>
          {/* Dramatic night city web-swing backdrop */}
          <rect x="0" y="0" width="100" height="100" fill={`url(#spBg-${uid})`} />
          <path d="M0 78 V56 H14 V66 H24 V44 H38 V62 H52 V48 H66 V64 H78 V40 H90 V58 H100 V78 Z" fill="#0f172a" opacity="0.55" />
          {/* Background spiderweb radial lines */}
          <g stroke="#e2e8f0" strokeWidth="0.9" opacity="0.22" fill="none">
            <path d="M50 50 L0 10 M50 50 L50 0 M50 50 L100 10 M50 50 L100 50 M50 50 L0 50" />
            <circle cx="50" cy="50" r="32" />
            <circle cx="50" cy="50" r="44" />
          </g>
          {/* Hero shoulders & red/blue suit */}
          <path d="M16 100 C18 74, 82 74, 84 100 Z" fill="#1d4ed8" />
          <path d="M31 100 C33 76, 67 76, 69 100 Z" fill={`url(#spRed-${uid})`} />
          {/* Crisp Black Chest Spider Emblem */}
          <g transform="translate(50, 89)" fill="#090418">
            <ellipse cx="0" cy="1" rx="3.4" ry="4.5" />
            <circle cx="0" cy="-3.5" r="2.1" />
            <path d="M-2.5 -1 L-8 -5 M-3.5 1 L-9 0.5 M-3 3 L-7.5 7 M2.5 -1 L8 -5 M3.5 1 L9 0.5 M3 3 L7.5 7" stroke="#090418" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </g>
          {/* Neck */}
          <rect x="42.5" y="68" width="15" height="12" rx="5" fill="#b91c1c" />
          {/* Big Chibi Spider-Man Mask Head */}
          <ellipse cx="50" cy="48.5" rx="27.5" ry="26.5" fill={`url(#spRed-${uid})`} stroke="#7f1d1d" strokeWidth="1.2" />
          {/* Classic Black Symmetrical Web Pattern on Mask */}
          <g stroke="#0f172a" strokeWidth="1.15" fill="none" opacity="0.72">
            {/* Radial lines from nose center (50, 56) */}
            <path d="M50 56 L50 22" />
            <path d="M50 56 L32 27" />
            <path d="M50 56 L68 27" />
            <path d="M50 56 L23 43" />
            <path d="M50 56 L77 43" />
            <path d="M50 56 L26 60" />
            <path d="M50 56 L74 60" />
            <path d="M50 56 L37 72" />
            <path d="M50 56 L63 72" />
            {/* Curved web arcs */}
            <path d="M35 37 Q50 43 65 37" />
            <path d="M27 29 Q50 38 73 29" />
            <path d="M23 50 Q50 58 77 50" />
            <path d="M29 66 Q50 72 71 66" />
          </g>
          {/* Bold Expressive Angled White Spider-Man Eyes */}
          <g>
            {/* Left Lens */}
            <path
              d="M28 43 Q37 44 45.5 52 Q40 59.5 31 55.5 Q25 51 28 43 Z"
              fill="#f8fafc"
              stroke="#090418"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M31 46.5 Q37 47.5 41 51" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.7" />
            {/* Right Lens */}
            <path
              d="M72 43 Q63 44 54.5 52 Q60 59.5 69 55.5 Q75 51 72 43 Z"
              fill="#f8fafc"
              stroke="#090418"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M69 46.5 Q63 47.5 59 51" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.7" />
          </g>
          {/* Specular sheen on top of mask */}
          <ellipse cx="40" cy="30" rx="11" ry="4.6" fill="#ffffff" opacity="0.28" transform="rotate(-18 40 30)" />
        </g>
      );
    }

    // Regal "Raja Owner" Chibi Boss Portrait (Owner Faiz Exclusive!)
    return (
      <g className={live ? 'animate-avatar-sway' : undefined}>
        {/* Luxury obsidian & royal gold sunburst backdrop */}
        <circle cx="50" cy="50" r="50" fill={`url(#ownBg-${uid})`} />
        <g stroke="#fde047" strokeWidth="1" opacity="0.18">
          <path d="M50 50 L10 0 M50 50 L90 0 M50 50 L100 35 M50 50 L0 35 M50 50 L100 72 M50 50 L0 72" />
        </g>
        <g fill="#fef08a" opacity="0.75">
          <path d="M18 22 L19.4 25 L22.5 25 L20 27 L21 30 L18 28 L15 30 L16 27 L13.5 25 L16.6 25 Z" />
          <path d="M82 26 L83.2 28.5 L86 28.5 L83.8 30.2 L84.6 33 L82 31.3 L79.4 33 L80.2 30.2 L78 28.5 L80.8 28.5 Z" />
          <circle cx="76" cy="14" r="1.6" />
          <circle cx="24" cy="70" r="1.5" />
        </g>
        {/* Royal Gold Mantle & Black-Gold Armored Hoodie */}
        <path d="M15 100 C16 74, 84 74, 85 100 Z" fill="#18120c" stroke="#fbbf24" strokeWidth="1.8" />
        <path d="M26 78 Q50 92 74 78 L78 100 L22 100 Z" fill="#0f0b08" />
        <path d="M26 78 Q50 90 74 78" fill="none" stroke="#f59e0b" strokeWidth="4.2" strokeLinecap="round" />
        {/* Golden Diamond Medallion Clasp */}
        <path d="M50 83 L55 88 L50 94 L45 88 Z" fill="#fbbf24" stroke="#fef9c3" strokeWidth="1.2" />
        <path d="M50 85.5 L52.5 88 L50 90.5 L47.5 88 Z" fill="#ec4899" />
        {/* Neck */}
        <rect x="43" y="69" width="14" height="12" rx="5" fill="#d9a47e" />
        {/* Ears */}
        <circle cx="22.5" cy="53" r="6" fill="#f7cfb0" stroke="#d9a47e" strokeWidth="0.9" />
        <circle cx="77.5" cy="53" r="6" fill="#f7cfb0" stroke="#d9a47e" strokeWidth="0.9" />
        {/* Stylish Back Hair */}
        <path d="M20 44 C20 15, 80 15, 80 44 L78 60 L22 60 Z" fill="#181523" />
        {/* Handsome Chibi Head */}
        <ellipse cx="50" cy="50.5" rx="26.5" ry="24.5" fill="#f7cfb0" />
        <ellipse cx="50" cy="50.5" rx="26.5" ry="24.5" fill={`url(#ownSkin-${uid})`} />
        {/* Clean natural eyebrows */}
        <g stroke="#1e1b2e" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M33.5 44.6 Q39 42.6 44.5 44.4" />
          <path d="M55.5 44.4 Q61 42.6 66.5 44.6" />
        </g>
        {/* Sharp Glossy Black Eyes */}
        <g className={live ? 'animate-avatar-blink' : undefined} style={{ transformOrigin: '50px 52.5px' }}>
          {[39, 61].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="52.5" rx="6.2" ry="6.8" fill="#ffffff" stroke="#18120c" strokeWidth="1.4" />
              <ellipse cx={cx} cy="53" rx="4.9" ry="5.6" fill="#09070f" />
              <circle cx={cx - 1.9} cy="50.4" r="2.1" fill="#ffffff" />
              <circle cx={cx + 1.8} cy="55.2" r="1.05" fill="#fef08a" opacity="0.9" />
            </g>
          ))}
        </g>
        {/* Tiny nose & warm confident smile */}
        <ellipse cx="50" cy="58" rx="1.6" ry="1.1" fill="#d9a47e" opacity="0.7" />
        <path d="M43 62.5 Q50 69 57 62.5" fill="none" stroke="#9f1239" strokeWidth="2.6" strokeLinecap="round" />
        {/* Sleek Dark Hair with Gold Highlight Streak */}
        <path
          d="M20 44 C18 16, 48 11, 61 17 C78 18, 84 34, 80 46 L72 36 L63 42 L53 31 L43 41 L34 33 L26 42 Z"
          fill="#181523"
        />
        <path d="M35 23 Q52 16 68 25" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.75" />
      </g>
    );
  };

  const renderBackground = () => (
    <g>
      <circle cx="50" cy="50" r="50" fill={`url(#bgGrad-${uid})`} />
      {/* Pola Bintang */}
      {cfg.bgStyle === 1 && (
        <g fill="#ffffff" opacity="0.58">
          <path d="M18 22 L19.6 26 L24 26 L20.5 28.5 L21.8 32.5 L18 30 L14.2 32.5 L15.5 28.5 L12 26 L16.4 26 Z" />
          <path d="M80 20 L81.2 23 L84.5 23 L81.8 25 L82.8 28 L80 26 L77.2 28 L78.2 25 L75.5 23 L78.8 23 Z" fill="#fef08a" />
          <circle cx="28" cy="14" r="1.8" />
          <circle cx="68" cy="14" r="1.4" />
          <circle cx="84" cy="48" r="2" fill="#fef08a" />
          <circle cx="15" cy="56" r="1.7" />
          <circle cx="76" cy="70" r="1.5" />
          <circle cx="22" cy="76" r="1.8" />
        </g>
      )}
      {/* Pola Jejak Kaki */}
      {cfg.bgStyle === 2 && (
        <g fill="#ffffff" opacity="0.26">
          {[
            { x: 20, y: 26, r: -20 },
            { x: 78, y: 28, r: 22 },
            { x: 18, y: 66, r: 15 },
            { x: 82, y: 68, r: -18 },
          ].map((paw, idx) => (
            <g key={idx} transform={`translate(${paw.x}, ${paw.y}) rotate(${paw.r})`}>
              <circle cx="0" cy="2" r="4.2" />
              <circle cx="-4.2" cy="-3" r="1.8" />
              <circle cx="-1.4" cy="-5.2" r="1.8" />
              <circle cx="1.6" cy="-5.2" r="1.8" />
              <circle cx="4.2" cy="-3" r="1.8" />
            </g>
          ))}
        </g>
      )}
      {/* Pemandangan Kecil */}
      {cfg.bgStyle === 3 && (
        <g>
          <circle cx="74" cy="24" r="10" fill="#fef08a" opacity="0.9" />
          <ellipse cx="26" cy="28" rx="14" ry="6" fill="#ffffff" opacity="0.6" />
          <ellipse cx="34" cy="25" rx="9" ry="5" fill="#ffffff" opacity="0.7" />
          <path d="M0 78 Q24 54 52 72 Q78 52 100 76 L100 100 L0 100 Z" fill="#10b981" opacity="0.62" />
          <path d="M0 84 Q34 64 66 80 Q86 70 100 84 L100 100 L0 100 Z" fill="#047857" opacity="0.72" />
        </g>
      )}
    </g>
  );

  const renderBackHair = () => {
    switch (cfg.hairStyle) {
      case 6: // Panjang Lurus
        return (
          <g>
            <path d="M18 42 C16 14, 84 14, 82 42 L86 84 C68 92, 32 92, 14 84 Z" fill={`url(#hair-${uid})`} />
            <path d="M22 44 C20 26, 30 26, 28 80 L18 80 Z" fill={hair.hi} opacity="0.28" />
          </g>
        );
      case 7: // Bob Imut
        return (
          <path d="M19 42 C19 16, 81 16, 81 42 L83 70 C72 75, 28 75, 17 70 Z" fill={`url(#hair-${uid})`} />
        );
      case 8: // Kuncir Dua (Twintails)
        return (
          <g>
            <path d="M20 42 C8 48, 4 74, 16 86 C26 78, 28 60, 26 44 Z" fill={`url(#hair-${uid})`} />
            <path d="M80 42 C92 48, 96 74, 84 86 C74 78, 72 60, 74 44 Z" fill={`url(#hair-${uid})`} />
            <circle cx="22" cy="40" r="5" fill={accCol.hex} stroke="#ffffff" strokeWidth="1" />
            <circle cx="78" cy="40" r="5" fill={accCol.hex} stroke="#ffffff" strokeWidth="1" />
            <path d="M22 40 C22 14, 78 14, 78 40 L78 58 L22 58 Z" fill={`url(#hair-${uid})`} />
          </g>
        );
      case 9: // Cepol Atas (Double/Top Bun)
        return (
          <g>
            <circle cx="26" cy="21" r="10.5" fill={`url(#hair-${uid})`} />
            <circle cx="74" cy="21" r="10.5" fill={`url(#hair-${uid})`} />
            <circle cx="24" cy="18" r="4" fill={hair.hi} opacity="0.42" />
            <circle cx="72" cy="18" r="4" fill={hair.hi} opacity="0.42" />
            <path d="M22 42 C22 16, 78 16, 78 42 L78 62 L22 62 Z" fill={`url(#hair-${uid})`} />
          </g>
        );
      case 10: // Ponytail
        return (
          <g>
            <path d="M69 24 C89 20, 94 46, 86 72 C78 68, 72 52, 68 38 Z" fill={`url(#hair-${uid})`} />
            <circle cx="72" cy="28" r="4.8" fill={accCol.hex} stroke="#ffffff" strokeWidth="1" />
            <path d="M22 42 C22 16, 78 16, 78 42 L78 58 L22 58 Z" fill={`url(#hair-${uid})`} />
          </g>
        );
      case 11: // Bergelombang (Wavy)
        return (
          <path
            d="M19 42 C17 14, 83 14, 81 42 Q88 56 80 70 Q86 82 72 86 L28 86 Q14 82 20 70 Q12 56 19 42 Z"
            fill={`url(#hair-${uid})`}
          />
        );
      default:
        return (
          <path d="M21 44 C21 16, 79 16, 79 44 L77 60 L23 60 Z" fill={`url(#hair-${uid})`} />
        );
    }
  };

  const renderFrontHair = () => {
    switch (cfg.hairStyle) {
      case 0: // Spiky
        return (
          <g>
            <path
              d="M21 43 L17 27 L28 31 L34 14 L44 24 L54 11 L61 24 L74 17 L72 31 L83 28 L78 43 C69 34, 59 30, 50 34 C41 30, 30 34, 21 43 Z"
              fill={`url(#hair-${uid})`}
            />
            <path d="M35 20 Q50 15 66 22" stroke={hair.hi} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.65" />
          </g>
        );
      case 1: // Poni Samping
        return (
          <g>
            <path
              d="M20 44 C19 15, 75 11, 80 41 C69 30, 57 27, 42 34 C33 38, 25 38, 20 44 Z"
              fill={`url(#hair-${uid})`}
            />
            <path d="M32 24 Q52 17 69 26" stroke={hair.hi} strokeWidth="3.8" strokeLinecap="round" fill="none" opacity="0.62" />
          </g>
        );
      case 2: // Keriting
        return (
          <g fill={`url(#hair-${uid})`}>
            <circle cx="27" cy="29" r="10.5" />
            <circle cx="39" cy="21" r="11.5" />
            <circle cx="52" cy="19" r="12" />
            <circle cx="65" cy="23" r="11" />
            <circle cx="74" cy="32" r="9.5" />
            <circle cx="23" cy="39" r="7.5" />
            <circle cx="42" cy="19" r="4.5" fill={hair.hi} opacity="0.4" />
            <circle cx="61" cy="22" r="4" fill={hair.hi} opacity="0.4" />
          </g>
        );
      case 3: // Fluffy
        return (
          <g>
            <path
              d="M19 45 C17 16, 48 10, 62 16 C79 18, 84 33, 80 47 C72 35, 62 33, 52 39 C43 32, 30 35, 19 45 Z"
              fill={`url(#hair-${uid})`}
            />
            <ellipse cx="43" cy="24" rx="12" ry="4.2" fill={hair.hi} opacity="0.48" transform="rotate(-14 43 24)" />
          </g>
        );
      case 4: // Undercut
        return (
          <g>
            <path d="M24 41 L24 22 C35 11, 71 12, 78 30 L75 41 C66 30, 41 28, 24 41 Z" fill={`url(#hair-${uid})`} />
            <path d="M33 23 Q54 16 71 25" stroke={hair.hi} strokeWidth="3.8" strokeLinecap="round" fill="none" opacity="0.68" />
          </g>
        );
      case 5: // Messy Keren
        return (
          <g>
            <path
              d="M20 44 C18 19, 44 10, 58 16 C73 14, 83 28, 80 45 L71 36 L64 43 L54 32 L44 42 L36 33 L27 42 Z"
              fill={`url(#hair-${uid})`}
            />
            <path d="M37 22 Q52 16 66 23" stroke={hair.hi} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.58" />
          </g>
        );
      default:
        // Lush chibi side locks + glossy anime bangs for long/bob/twintails/bun/ponytail/wavy
        return (
          <g>
            <path
              d="M20 56 C18 36, 20 14, 50 14 C80 14, 82 36, 80 56 L73 56 C73 42, 68 35, 62 34 L54 40 L48 33 L39 40 C34 34, 27 41, 27 56 Z"
              fill={`url(#hair-${uid})`}
            />
            {/* Signature glossy curved anime sheen arc */}
            <path d="M31 28 Q50 20 69 28" stroke={hair.hi} strokeWidth="3.8" strokeLinecap="round" fill="none" opacity="0.58" />
          </g>
        );
    }
  };

  const renderBrows = () => {
    const strokeCol = hair.hex === '#cbd5e1' ? '#475569' : hair.hex;
    return (
      <g stroke={strokeCol} strokeWidth="1.9" strokeLinecap="round" fill="none">
        <path d="M33.5 44.6 Q39 42.6 44.5 44.4" />
        <path d="M55.5 44.4 Q61 42.6 66.5 44.6" />
      </g>
    );
  };

  const renderEyes = () => {
    const lash = cfg.gender === 'female' ? (
      <>
        <path d="M32.5 49 L29.5 46.5" stroke="#1e1b4b" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M67.5 49 L70.5 46.5" stroke="#1e1b4b" strokeWidth="1.9" strokeLinecap="round" />
      </>
    ) : null;

    const singleEye = (cx: number) => (
      <g>
        {/* Crisp white sclera */}
        <ellipse cx={cx} cy="52.5" rx="6.2" ry="6.8" fill="#ffffff" stroke="#1e1b4b" strokeWidth="1.4" />
        {/* Gradient iris */}
        <ellipse cx={cx} cy="53" rx="4.9" ry="5.6" fill={`url(#iris-${uid})`} />
        {/* Deep pupil */}
        <ellipse cx={cx} cy="53.2" rx="2.4" ry="3.1" fill="#090418" />
        {/* Twin glossy highlights */}
        <circle cx={cx - 1.9} cy="50.4" r="2.1" fill="#ffffff" />
        <circle cx={cx + 1.8} cy="55.2" r="1.05" fill="#ffffff" opacity="0.92" />
      </g>
    );

    let content: React.ReactNode;
    switch (cfg.eyeStyle) {
      case 1: // Berkilau
        content = (
          <g>
            {lash}
            {singleEye(39)}
            {singleEye(61)}
            <circle cx="39" cy="55.8" r="0.9" fill="#fef08a" />
            <circle cx="61" cy="55.8" r="0.9" fill="#fef08a" />
          </g>
        );
        break;
      case 2: // Bintang
        content = (
          <g>
            {lash}
            <ellipse cx="39" cy="52.5" rx="6.2" ry="6.8" fill="#ffffff" stroke="#1e1b4b" strokeWidth="1.4" />
            <ellipse cx="61" cy="52.5" rx="6.2" ry="6.8" fill="#ffffff" stroke="#1e1b4b" strokeWidth="1.4" />
            <ellipse cx="39" cy="53" rx="4.9" ry="5.5" fill={`url(#iris-${uid})`} />
            <ellipse cx="61" cy="53" rx="4.9" ry="5.5" fill={`url(#iris-${uid})`} />
            <path d="M39 48.2 L40.3 51.3 L43.5 51.6 L41 53.7 L41.8 56.8 L39 55.1 L36.2 56.8 L37 53.7 L34.5 51.6 L37.7 51.3 Z" fill="#fde047" />
            <path d="M61 48.2 L62.3 51.3 L65.5 51.6 L63 53.7 L63.8 56.8 L61 55.1 L58.2 56.8 L59 53.7 L56.5 51.6 L59.7 51.3 Z" fill="#fde047" />
          </g>
        );
        break;
      case 3: // Senyum
        content = (
          <g fill="none" stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round">
            <path d="M33.5 53.5 Q39 46.5 44.5 53.5" />
            <path d="M55.5 53.5 Q61 46.5 66.5 53.5" />
          </g>
        );
        break;
      case 4: // Kedip
        content = (
          <g>
            {lash}
            {singleEye(39)}
            <path d="M55.5 53.5 Q61 47 66.5 53.5" fill="none" stroke="#1e1b4b" strokeWidth="3.1" strokeLinecap="round" />
          </g>
        );
        break;
      case 5: // Keren
        content = (
          <g>
            <rect x="32.5" y="48.8" width="13" height="7.6" rx="3.4" fill="#ffffff" stroke="#1e1b4b" strokeWidth="1.5" />
            <rect x="54.5" y="48.8" width="13" height="7.6" rx="3.4" fill="#ffffff" stroke="#1e1b4b" strokeWidth="1.5" />
            <ellipse cx="39.5" cy="52.6" rx="4" ry="3.8" fill={`url(#iris-${uid})`} />
            <ellipse cx="60.5" cy="52.6" rx="4" ry="3.8" fill={`url(#iris-${uid})`} />
            <circle cx="38" cy="51.1" r="1.5" fill="#ffffff" />
            <circle cx="59" cy="51.1" r="1.5" fill="#ffffff" />
          </g>
        );
        break;
      default: // Bulat
        content = (
          <g>
            {lash}
            {singleEye(39)}
            {singleEye(61)}
          </g>
        );
    }

    return (
      <g
        className={live && cfg.eyeStyle !== 3 ? 'animate-avatar-blink' : undefined}
        style={{ transformOrigin: '50px 52.5px' }}
      >
        {content}
      </g>
    );
  };

  const renderMouth = () => (
    <path d="M43 62.5 Q50 69 57 62.5" fill="none" stroke="#9f1239" strokeWidth="2.6" strokeLinecap="round" />
  );

  const renderOutfit = () => (
    <g>
      {/* Cute small waving right arm (visible when live previewing!) */}
      <g
        className={live ? 'animate-avatar-wave' : undefined}
        style={{ transformOrigin: '76px 84px' }}
      >
        <ellipse cx="81" cy="87" rx="6.5" ry="10.5" fill={`url(#outfit-${uid})`} transform="rotate(-18 81 87)" />
        <circle cx="84.5" cy="95" r="4.6" fill={skin.base} stroke={skin.shadow} strokeWidth="0.9" />
      </g>
      {/* Left arm */}
      <ellipse cx="19" cy="87" rx="6.5" ry="10.5" fill={`url(#outfit-${uid})`} transform="rotate(18 19 87)" />
      {/* Chibi small torso */}
      <path d="M21 100 C21 76, 79 76, 79 100 Z" fill={`url(#outfit-${uid})`} />

      {/* Outfit Details */}
      {cfg.outfitStyle === 0 && ( // Kaos
        <path d="M40 77 Q50 86 60 77 Z" fill={outfitCol.accent} />
      )}
      {cfg.outfitStyle === 1 && ( // Hoodie
        <g>
          <path d="M35 77 Q50 88 65 77" fill="none" stroke={outfitCol.accent} strokeWidth="4.6" strokeLinecap="round" />
          <line x1="43" y1="82" x2="43" y2="95" stroke={outfitCol.accent} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="57" y1="82" x2="57" y2="95" stroke={outfitCol.accent} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {cfg.outfitStyle === 2 && ( // Jaket
        <g>
          <path d="M43 77 L50 98 L57 77 Z" fill="#ffffff" />
          <path d="M43 77 L35 88 L45 94" fill="none" stroke={outfitCol.accent} strokeWidth="2.2" />
          <path d="M57 77 L65 88 L55 94" fill="none" stroke={outfitCol.accent} strokeWidth="2.2" />
        </g>
      )}
      {cfg.outfitStyle === 3 && ( // Kemeja
        <g>
          <path d="M38 77 L46 86 L50 80 L54 86 L62 77 Z" fill="#ffffff" stroke={outfitCol.accent} strokeWidth="1" />
          <circle cx="50" cy="87" r="1.4" fill="#ffffff" />
          <circle cx="50" cy="93" r="1.4" fill="#ffffff" />
        </g>
      )}
      {cfg.outfitStyle === 4 && ( // Dress
        <g>
          <path d="M36 78 Q50 89 64 78" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeDasharray="3 3" strokeLinecap="round" />
          <path d="M50 83 L44 88 L50 91 L56 88 Z" fill={outfitCol.accent} />
        </g>
      )}
    </g>
  );

  const renderAccessory = () => {
    switch (cfg.accessory) {
      case 1: // Topi
        return (
          <g>
            <path d="M20 35 C22 10, 78 10, 80 35 Z" fill={accCol.hex} stroke="#ffffff" strokeWidth="1.2" />
            <path d="M18 34 Q50 28 84 36 C86 39 80 42 72 39 Q50 33 21 38 Z" fill={accCol.hex} stroke="#ffffff" strokeWidth="1.2" />
            <circle cx="50" cy="21" r="4.5" fill={accCol.accent} />
          </g>
        );
      case 2: // Kacamata
        return (
          <g>
            <circle cx="39" cy="52.5" r="9.4" fill={accCol.accent} fillOpacity="0.2" stroke={accCol.hex} strokeWidth="2.8" />
            <circle cx="61" cy="52.5" r="9.4" fill={accCol.accent} fillOpacity="0.2" stroke={accCol.hex} strokeWidth="2.8" />
            <path d="M48.4 52 Q50 50 51.6 52" fill="none" stroke={accCol.hex} strokeWidth="2.6" />
            <path d="M23 50 L30 51.5 M70 51.5 L77 50" stroke={accCol.hex} strokeWidth="2.2" />
            <path d="M34 48 L39 53" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" opacity="0.6" />
            <path d="M56 48 L61 53" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" opacity="0.6" />
          </g>
        );
      case 3: // Headphone
        return (
          <g>
            <path d="M20 47 C20 14, 80 14, 80 47" fill="none" stroke={accCol.hex} strokeWidth="6" strokeLinecap="round" />
            <rect x="14" y="42" width="11.5" height="21" rx="5.8" fill={accCol.hex} stroke="#ffffff" strokeWidth="1.5" />
            <rect x="74.5" y="42" width="11.5" height="21" rx="5.8" fill={accCol.hex} stroke="#ffffff" strokeWidth="1.5" />
            <rect x="17" y="47" width="3.5" height="11" rx="1.7" fill={accCol.accent} />
            <rect x="79.5" y="47" width="3.5" height="11" rx="1.7" fill={accCol.accent} />
          </g>
        );
      case 4: // Bando
        return (
          <g>
            <path d="M21 38 Q50 22 79 38" fill="none" stroke={accCol.hex} strokeWidth="5.2" strokeLinecap="round" />
            <g transform="translate(68, 28) rotate(18)">
              <path d="M0 0 L-9 -5.5 L-9 5.5 Z" fill={accCol.hex} stroke="#ffffff" strokeWidth="1" />
              <path d="M0 0 L9 -5.5 L9 5.5 Z" fill={accCol.hex} stroke="#ffffff" strokeWidth="1" />
              <circle cx="0" cy="0" r="3" fill="#fde047" />
            </g>
          </g>
        );
      case 5: // Anting
        return (
          <g>
            <circle cx="22.5" cy="59.5" r="3.4" fill="none" stroke="#fde047" strokeWidth="2.2" />
            <circle cx="22.5" cy="63.5" r="2.2" fill={accCol.hex} />
            <circle cx="77.5" cy="59.5" r="3.4" fill="none" stroke="#fde047" strokeWidth="2.2" />
            <circle cx="77.5" cy="63.5" r="2.2" fill={accCol.hex} />
          </g>
        );
      case 6: // Masker di Dagu
        return (
          <g>
            <path d="M28 57 Q36 69 40 69 M72 57 Q64 69 60 69" stroke={accCol.hex} strokeWidth="1.8" fill="none" />
            <path d="M35 67 Q50 72 65 67 L62 76 Q50 81 38 76 Z" fill={accCol.hex} stroke="#ffffff" strokeWidth="1.1" />
            <path d="M40 71 Q50 74 60 71" stroke="#ffffff" strokeWidth="1.1" opacity="0.6" fill="none" />
          </g>
        );
      case 7: // Pita Lucu di Kepala
        return (
          <g transform="translate(69, 25) rotate(18)">
            {/* Ribbon tails */}
            <path d="M-2 2 L-8 14 L-3 12 L-1 15 Z" fill={accCol.hex} stroke="#ffffff" strokeWidth="0.9" strokeLinejoin="round" />
            <path d="M2 2 L8 14 L3 12 L1 15 Z" fill={accCol.hex} stroke="#ffffff" strokeWidth="0.9" strokeLinejoin="round" />
            {/* Side loops */}
            <ellipse cx="-8.5" cy="0" rx="8.5" ry="5.5" fill={accCol.hex} stroke="#ffffff" strokeWidth="1.2" transform="rotate(-12 -8.5 0)" />
            <ellipse cx="8.5" cy="0" rx="8.5" ry="5.5" fill={accCol.hex} stroke="#ffffff" strokeWidth="1.2" transform="rotate(12 8.5 0)" />
            {/* Highlight shine */}
            <ellipse cx="-9.5" cy="-2" rx="3.8" ry="1.6" fill="#ffffff" opacity="0.45" transform="rotate(-12 -9.5 -2)" />
            <ellipse cx="9.5" cy="-2" rx="3.8" ry="1.6" fill="#ffffff" opacity="0.45" transform="rotate(12 9.5 -2)" />
            {/* Center knot */}
            <circle cx="0" cy="0" r="3.9" fill={accCol.accent} stroke={accCol.hex} strokeWidth="1.3" />
          </g>
        );
      case 8: // Pegang Bunga di Tangan
        return (
          <g>
            {/* Green stem & tiny leaf held gently in chibi hand */}
            <path d="M22 97 Q20 84 18 72" stroke="#16a34a" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M20 85 Q12 83 11 77 Q17 77 20 85 Z" fill="#22c55e" stroke="#14532d" strokeWidth="0.8" />
            <path d="M21 88 Q28 84 28 79 Q22 81 21 88 Z" fill="#4ade80" stroke="#14532d" strokeWidth="0.8" />
            {/* Blooming Flower Head */}
            <g transform="translate(18, 70)">
              <circle cx="0" cy="-6.2" r="4.6" fill={accCol.hex} stroke="#ffffff" strokeWidth="0.9" />
              <circle cx="5.9" cy="-1.9" r="4.6" fill={accCol.hex} stroke="#ffffff" strokeWidth="0.9" />
              <circle cx="3.6" cy="5.0" r="4.6" fill={accCol.hex} stroke="#ffffff" strokeWidth="0.9" />
              <circle cx="-3.6" cy="5.0" r="4.6" fill={accCol.hex} stroke="#ffffff" strokeWidth="0.9" />
              <circle cx="-5.9" cy="-1.9" r="4.6" fill={accCol.hex} stroke="#ffffff" strokeWidth="0.9" />
              <circle cx="0" cy="0" r="3.6" fill="#fde047" stroke="#ca8a04" strokeWidth="0.8" />
              <circle cx="-1" cy="-1.1" r="1.2" fill="#ffffff" opacity="0.7" />
            </g>
            {/* Cute small hand gripping the stem */}
            <circle cx="21.5" cy="91.5" r="4.8" fill={skin.base} stroke={skin.shadow} strokeWidth="0.9" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`relative isolate inline-flex shrink-0 items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Floating 3D Golden Crown for OWNER Faiz */}
      {isOwner && (
        <svg
          viewBox="0 0 64 42"
          className="pointer-events-none absolute -top-[37%] left-1/2 z-30 w-[68%] -translate-x-1/2 drop-shadow-[0_3px_8px_rgba(245,158,11,0.92)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`ownerCrown-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="48%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path
            d="M8 34 L4 11 L20 22 L32 5 L44 22 L60 11 L56 34 Z"
            fill={`url(#ownerCrown-${uid})`}
            stroke="#fef9c3"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="8" y="33" width="48" height="6" rx="3" fill="#92400e" />
          <circle cx="32" cy="24" r="3.6" fill="#ec4899" stroke="#fef08a" strokeWidth="1.2" />
          <circle cx="17" cy="27" r="2.2" fill="#38bdf8" />
          <circle cx="47" cy="27" r="2.2" fill="#38bdf8" />
        </svg>
      )}

      {/* Layered 3D Chibi Portrait Orb */}
      <svg
        viewBox="0 0 100 100"
        className={`h-full w-full rounded-full ${
          isOwner
            ? 'shadow-[0_0_24px_rgba(251,191,36,0.72)]'
            : 'shadow-[0_6px_16px_rgba(0,0,0,0.52)]'
        }`}
      >
        <defs>
          <clipPath id={`clip-${uid}`}>
            <circle cx="50" cy="50" r="48.5" />
          </clipPath>
          <radialGradient id={`bgGrad-${uid}`} cx="32%" cy="22%" r="82%">
            <stop offset="0%" stopColor={bgTop} />
            <stop offset="52%" stopColor={bgMid} />
            <stop offset="100%" stopColor={bgBot} />
          </radialGradient>
          <radialGradient id={`skin-${uid}`} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="50%" stopColor={skin.base} />
            <stop offset="100%" stopColor={skin.shadow} />
          </radialGradient>
          <linearGradient id={`hair-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hair.hi} />
            <stop offset="32%" stopColor={hair.hex} />
            <stop offset="100%" stopColor={hair.hex} />
          </linearGradient>
          <linearGradient id={`iris-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#05030b" />
            <stop offset="65%" stopColor="#171422" />
            <stop offset="100%" stopColor="#2e2a3f" />
          </linearGradient>
          <linearGradient id={`outfit-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={outfitCol.hex} />
            <stop offset="100%" stopColor="#0f0724" stopOpacity="0.92" />
          </linearGradient>
          <radialGradient id={`spBg-${uid}`} cx="50%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="52%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#090d24" />
          </radialGradient>
          <radialGradient id={`spRed-${uid}`} cx="38%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="45%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
          <radialGradient id={`ownBg-${uid}`} cx="50%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#78350f" />
            <stop offset="55%" stopColor="#291704" />
            <stop offset="100%" stopColor="#090603" />
          </radialGradient>
          <radialGradient id={`ownSkin-${uid}`} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="52%" stopColor="#f7cfb0" />
            <stop offset="100%" stopColor="#d9a47e" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#clip-${uid})`}>
          {activeSpecial ? (
            renderSpecialOwnerPortrait()
          ) : (
            <>
              {renderBackground()}

              {/* Animated Chibi Character Group */}
              <g className={live ? 'animate-avatar-sway' : undefined}>
                {renderBackHair()}
                {renderOutfit()}

                {/* Neck + soft chin shadow */}
                <rect x="43" y="69" width="14" height="12" rx="5" fill={skin.shadow} />

                {/* Ears */}
                <circle cx="22.5" cy="53" r="6.2" fill={skin.base} stroke={skin.shadow} strokeWidth="0.9" />
                <circle cx="77.5" cy="53" r="6.2" fill={skin.base} stroke={skin.shadow} strokeWidth="0.9" />
                <circle cx="23" cy="53" r="3" fill={skin.shadow} opacity="0.52" />
                <circle cx="77" cy="53" r="3" fill={skin.shadow} opacity="0.52" />

                {/* Big Cute 3D Chibi Head */}
                <ellipse cx="50" cy="50.5" rx="26.5" ry="24.5" fill={skin.base} />
                <ellipse cx="50" cy="50.5" rx="26.5" ry="24.5" fill={`url(#skin-${uid})`} />

                {/* Rosy blush cheeks (on/off toggleable!) */}
                {cfg.blush && (
                  <g>
                    <ellipse cx="32.5" cy="59.5" rx="5.6" ry="3.4" fill={skin.cheek} opacity="0.46" />
                    <ellipse cx="67.5" cy="59.5" rx="5.6" ry="3.4" fill={skin.cheek} opacity="0.46" />
                  </g>
                )}

                {/* Brows, Eyes, Nose, Mouth */}
                {renderBrows()}
                {renderEyes()}
                <ellipse cx="50" cy="58" rx="1.6" ry="1.1" fill={skin.shadow} opacity="0.65" />
                {renderMouth()}

                {/* Front Hair & Accessory */}
                {renderFrontHair()}
                {renderAccessory()}
              </g>
            </>
          )}

          {/* Soft 3D Specular Glass Highlight */}
          <ellipse
            cx="33"
            cy="18"
            rx="21"
            ry="8.5"
            fill="#ffffff"
            opacity="0.24"
            transform="rotate(-24 33 18)"
          />
          <circle cx="50" cy="50" r="48.5" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="2.5" />
        </g>
      </svg>

      {/* Soft Feathered Radial Glow Halo BEHIND the circular orb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[26%] -z-10 rounded-full"
        style={{
          background: `radial-gradient(circle, ${borderMeta?.aura ?? 'rgba(250,204,21,0.38)'} 0%, ${borderMeta?.aura ?? 'rgba(250,204,21,0.22)'} 42%, transparent 72%)`,
        }}
      />

      {/* Handcrafted Animated 3D Metallic Border */}
      <AvatarBorder borderStyle={effectiveBorderStyle} uid={uid} isOwner={isOwner} />
    </div>
  );
};
