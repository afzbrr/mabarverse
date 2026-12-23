import React, { useId } from 'react';
import { Gender } from '../types/game';
import { AvatarPreset, getAvatarPreset } from '../lib/avatarCatalog';

interface PlayerAvatarProps {
  gender: Gender;
  color: string;
  avatarId?: string;
  isOwner?: boolean;
  size?: number;
  className?: string;
}

function renderBackHair(p: AvatarPreset) {
  switch (p.hairStyle) {
    case 'long':
      return (
        <>
          <path d="M22 44 C20 20, 80 20, 78 44 L82 78 C66 86, 34 86, 18 78 Z" fill={p.hairColor} />
          <path d="M24 44 C23 26, 34 26, 32 76 L21 76 Z" fill={p.hairHighlight} opacity="0.28" />
        </>
      );
    case 'wavy':
      return (
        <path
          d="M22 42 C20 18, 80 18, 78 42 Q84 56 78 68 Q83 78 72 82 L28 82 Q17 78 22 68 Q16 56 22 42 Z"
          fill={p.hairColor}
        />
      );
    case 'bob':
    case 'hime':
      return (
        <path
          d="M22 44 C22 20, 78 20, 78 44 L80 68 C70 72, 30 72, 20 68 Z"
          fill={p.hairColor}
        />
      );
    case 'twintails':
      return (
        <>
          <ellipse cx="18" cy="54" rx="10" ry="18" fill={p.hairColor} transform="rotate(14 18 54)" />
          <ellipse cx="82" cy="54" rx="10" ry="18" fill={p.hairColor} transform="rotate(-14 82 54)" />
          <circle cx="24" cy="39" r="4.5" fill={p.accessoryColor} />
          <circle cx="76" cy="39" r="4.5" fill={p.accessoryColor} />
          <path d="M24 40 C24 19, 76 19, 76 40 L76 58 L24 58 Z" fill={p.hairColor} />
        </>
      );
    case 'doublebun':
      return (
        <>
          <circle cx="25" cy="24" r="10.5" fill={p.hairColor} />
          <circle cx="75" cy="24" r="10.5" fill={p.hairColor} />
          <circle cx="25" cy="22" r="4.5" fill={p.hairHighlight} opacity="0.38" />
          <circle cx="75" cy="22" r="4.5" fill={p.hairHighlight} opacity="0.38" />
          <path d="M24 44 C24 22, 76 22, 76 44 L76 58 L24 58 Z" fill={p.hairColor} />
        </>
      );
    case 'bun':
      return (
        <>
          <circle cx="50" cy="17" r="12" fill={p.hairColor} />
          <ellipse cx="47" cy="13" rx="6" ry="3" fill={p.hairHighlight} opacity="0.45" />
          <path d="M24 44 C24 22, 76 22, 76 44 L76 58 L24 58 Z" fill={p.hairColor} />
        </>
      );
    case 'ponytail':
      return (
        <>
          <path
            d="M71 28 C87 26, 92 46, 84 68 C78 64, 72 52, 70 40 Z"
            fill={p.hairColor}
          />
          <circle cx="73" cy="31" r="4.2" fill={p.accessoryColor} />
          <path d="M24 44 C24 22, 76 22, 76 44 L76 58 L24 58 Z" fill={p.hairColor} />
        </>
      );
    case 'bobboy':
    case 'fluffy':
      return (
        <path d="M22 48 C20 20, 80 20, 78 48 L76 62 L24 62 Z" fill={p.hairColor} />
      );
    default:
      return (
        <path d="M24 46 C24 20, 76 20, 76 46 L74 56 L26 56 Z" fill={p.hairColor} />
      );
  }
}

function renderFrontHair(p: AvatarPreset) {
  switch (p.hairStyle) {
    case 'spiky':
      return (
        <g>
          <path
            d="M23 43 L20 29 L30 33 L35 18 L45 27 L55 15 L60 27 L72 21 L70 33 L80 30 L76 43 C68 35, 58 32, 50 35 C42 32, 31 35, 23 43 Z"
            fill={p.hairColor}
          />
          <path d="M36 22 L43 29 L55 19 L58 29" stroke={p.hairHighlight} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.6" />
        </g>
      );
    case 'swept':
      return (
        <g>
          <path
            d="M22 44 C22 19, 74 14, 78 41 C68 31, 56 29, 43 35 C34 38, 26 39, 22 44 Z"
            fill={p.hairColor}
          />
          <path d="M34 26 Q52 21 67 28" stroke={p.hairHighlight} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.55" />
        </g>
      );
    case 'curly':
      return (
        <g fill={p.hairColor}>
          <circle cx="29" cy="31" r="9.5" />
          <circle cx="40" cy="24" r="10.5" />
          <circle cx="53" cy="22" r="11" />
          <circle cx="65" cy="26" r="10" />
          <circle cx="73" cy="34" r="8.5" />
          <circle cx="25" cy="39" r="7" />
          <circle cx="43" cy="22" r="4" fill={p.hairHighlight} opacity="0.35" />
          <circle cx="61" cy="25" r="3.5" fill={p.hairHighlight} opacity="0.35" />
        </g>
      );
    case 'fluffy':
      return (
        <g>
          <path
            d="M21 44 C19 20, 48 13, 62 19 C78 21, 82 34, 78 46 C70 36, 61 35, 52 40 C43 34, 31 36, 21 44 Z"
            fill={p.hairColor}
          />
          <ellipse cx="42" cy="26" rx="11" ry="4" fill={p.hairHighlight} opacity="0.4" transform="rotate(-14 42 26)" />
        </g>
      );
    case 'undercut':
      return (
        <g>
          <path d="M26 42 L26 24 C36 14, 70 15, 76 32 L73 42 C66 32, 42 30, 26 42 Z" fill={p.hairColor} />
          <path d="M34 25 Q54 19 69 27" stroke={p.hairHighlight} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.65" />
        </g>
      );
    case 'messy':
      return (
        <g>
          <path
            d="M22 44 C20 22, 44 14, 58 19 C72 17, 81 29, 78 45 L70 37 L63 44 L54 34 L45 43 L37 34 L29 42 Z"
            fill={p.hairColor}
          />
          <path d="M38 24 Q52 19 65 25" stroke={p.hairHighlight} strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.5" />
        </g>
      );
    case 'slick':
      return (
        <g>
          <path d="M24 41 C24 19, 76 17, 76 41 C66 28, 36 28, 24 41 Z" fill={p.hairColor} />
          <ellipse cx="52" cy="26" rx="15" ry="3.5" fill={p.hairHighlight} opacity="0.5" />
        </g>
      );
    case 'bobboy':
      return (
        <g>
          <path
            d="M22 48 C22 20, 78 20, 78 48 L72 48 C70 36, 62 34, 53 39 L47 34 C38 35, 30 38, 28 48 Z"
            fill={p.hairColor}
          />
          <ellipse cx="45" cy="26" rx="11" ry="3.5" fill={p.hairHighlight} opacity="0.45" transform="rotate(-12 45 26)" />
        </g>
      );
    case 'hime':
      return (
        <g>
          <path
            d="M22 58 L22 40 C22 19, 78 19, 78 40 L78 58 L70 58 L70 39 L30 39 L30 58 Z"
            fill={p.hairColor}
          />
          <rect x="30" y="34" width="40" height="7" rx="3" fill={p.hairColor} />
          <ellipse cx="46" cy="27" rx="13" ry="3.4" fill={p.hairHighlight} opacity="0.5" />
        </g>
      );
    default:
      // Lush anime bangs for long/bob/twintails/ponytail/wavy/bun/doublebun
      return (
        <g>
          <path
            d="M24 46 C23 20, 77 20, 76 46 C69 36, 60 34, 52 40 C48 33, 40 34, 34 40 C30 38, 26 42, 24 46 Z"
            fill={p.hairColor}
          />
          <path d="M36 27 Q50 22 64 28" stroke={p.hairHighlight} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.58" />
        </g>
      );
  }
}

function renderEyes(p: AvatarPreset) {
  const isFemale = p.gender === 'female';
  const lashes = isFemale ? (
    <>
      <path d="M34 49 L31 46" stroke="#1e1b4b" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M66 49 L69 46" stroke="#1e1b4b" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ) : null;

  switch (p.eyeStyle) {
    case 'wink':
      return (
        <g>
          {lashes}
          {/* Left eye open */}
          <ellipse cx="40" cy="51.5" rx="4.2" ry="4.9" fill="#1e1b4b" />
          <circle cx="41.4" cy="49.7" r="1.7" fill="#ffffff" />
          <circle cx="38.8" cy="53" r="0.8" fill="#ffffff" />
          {/* Right eye wink */}
          <path d="M56 52 Q60.5 47 65 52" fill="none" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'happy':
      return (
        <g>
          <path d="M35 52 Q40 46 45 52" fill="none" stroke="#1e1b4b" strokeWidth="2.9" strokeLinecap="round" />
          <path d="M55 52 Q60 46 65 52" fill="none" stroke="#1e1b4b" strokeWidth="2.9" strokeLinecap="round" />
        </g>
      );
    case 'star':
      return (
        <g>
          {lashes}
          <ellipse cx="40" cy="51.5" rx="4.4" ry="5" fill="#1e1b4b" />
          <ellipse cx="60" cy="51.5" rx="4.4" ry="5" fill="#1e1b4b" />
          <path d="M40 47.6 L41 50.3 L43.8 50.5 L41.6 52.3 L42.3 55 L40 53.5 L37.7 55 L38.4 52.3 L36.2 50.5 L39 50.3 Z" fill="#fde047" />
          <path d="M60 47.6 L61 50.3 L63.8 50.5 L61.6 52.3 L62.3 55 L60 53.5 L57.7 55 L58.4 52.3 L56.2 50.5 L59 50.3 Z" fill="#fde047" />
        </g>
      );
    case 'cool':
      return (
        <g>
          <rect x="35.5" y="48.5" width="9" height="5.8" rx="2.9" fill="#1e1b4b" />
          <rect x="55.5" y="48.5" width="9" height="5.8" rx="2.9" fill="#1e1b4b" />
          <circle cx="41" cy="50.5" r="1.4" fill="#ffffff" />
          <circle cx="61" cy="50.5" r="1.4" fill="#ffffff" />
          <path d="M35 46.5 L44 45.5" stroke="#1e1b4b" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M56 45.5 L65 46.5" stroke="#1e1b4b" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      );
    case 'sparkle':
      return (
        <g>
          {lashes}
          <ellipse cx="40" cy="51.5" rx="4.6" ry="5.3" fill="#1e1b4b" />
          <ellipse cx="60" cy="51.5" rx="4.6" ry="5.3" fill="#1e1b4b" />
          <ellipse cx="40" cy="53.6" rx="2.8" ry="1.8" fill={p.hairHighlight} opacity="0.7" />
          <ellipse cx="60" cy="53.6" rx="2.8" ry="1.8" fill={p.hairHighlight} opacity="0.7" />
          <circle cx="41.6" cy="49.4" r="1.8" fill="#ffffff" />
          <circle cx="61.6" cy="49.4" r="1.8" fill="#ffffff" />
          <circle cx="38.5" cy="53" r="0.9" fill="#ffffff" />
          <circle cx="58.5" cy="53" r="0.9" fill="#ffffff" />
        </g>
      );
    default:
      return (
        <g>
          {lashes}
          <ellipse cx="40" cy="51.5" rx="4.2" ry="4.9" fill="#1e1b4b" />
          <ellipse cx="60" cy="51.5" rx="4.2" ry="4.9" fill="#1e1b4b" />
          <circle cx="41.4" cy="49.7" r="1.7" fill="#ffffff" />
          <circle cx="61.4" cy="49.7" r="1.7" fill="#ffffff" />
          <circle cx="38.8" cy="53" r="0.8" fill="#ffffff" />
          <circle cx="58.8" cy="53" r="0.8" fill="#ffffff" />
        </g>
      );
  }
}

function renderMouth(p: AvatarPreset) {
  switch (p.mouthStyle) {
    case 'grin':
      return (
        <g>
          <path d="M43 60 Q50 67.5 57 60 Z" fill="#e11d48" />
          <path d="M44.5 60.5 L55.5 60.5 L54.5 62.6 L45.5 62.6 Z" fill="#ffffff" />
        </g>
      );
    case 'open':
      return (
        <g>
          <ellipse cx="50" cy="62" rx="5.2" ry="4.4" fill="#be123c" />
          <ellipse cx="50" cy="64.2" rx="3.3" ry="1.8" fill="#fb7185" />
        </g>
      );
    case 'cat':
      return (
        <path
          d="M44 61 Q47 64 50 61 Q53 64 56 61"
          fill="none"
          stroke="#9f1239"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      );
    case 'smirk':
      return (
        <path
          d="M45 61.5 Q51.5 63.5 56.5 59.5"
          fill="none"
          stroke="#9f1239"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      );
    case 'shy':
      return (
        <path
          d="M46 61.5 Q50 63.8 54 61.5"
          fill="none"
          stroke="#be123c"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d="M44 60.5 Q50 66 56 60.5"
          fill="none"
          stroke="#9f1239"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      );
  }
}

function renderAccessory(p: AvatarPreset) {
  switch (p.accessory) {
    case 'headphones':
      return (
        <g>
          <path d="M22 46 C22 18, 78 18, 78 46" fill="none" stroke={p.accessoryColor} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="16" y="42" width="11" height="20" rx="5.5" fill={p.accessoryColor} stroke="#ffffff" strokeWidth="1.5" />
          <rect x="73" y="42" width="11" height="20" rx="5.5" fill={p.accessoryColor} stroke="#ffffff" strokeWidth="1.5" />
          <rect x="18.5" y="46" width="3.5" height="12" rx="1.7" fill={p.accessoryAccent} />
          <rect x="78" y="46" width="3.5" height="12" rx="1.7" fill={p.accessoryAccent} />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M22 36 C24 14, 76 14, 78 36 Z" fill={p.accessoryColor} />
          <path d="M21 35 Q50 30 82 37 C84 40 78 42 71 40 Q48 35 23 39 Z" fill={p.accessoryColor} stroke="#ffffff" strokeWidth="1.3" />
          <circle cx="50" cy="24" r="4.2" fill={p.accessoryAccent} />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <circle cx="50" cy="12" r="5.5" fill={p.accessoryAccent} />
          <path d="M22 37 C23 12, 77 12, 78 37 Z" fill={p.accessoryColor} />
          <rect x="20" y="30" width="60" height="10" rx="5" fill={p.accessoryAccent} />
          <path d="M32 30 L32 40 M44 30 L44 40 M56 30 L56 40 M68 30 L68 40" stroke={p.accessoryColor} strokeWidth="1.6" opacity="0.45" />
        </g>
      );
    case 'glasses':
      return (
        <g>
          <circle cx="40" cy="51.5" r="8.2" fill={p.accessoryAccent} fillOpacity="0.22" stroke={p.accessoryColor} strokeWidth="2.8" />
          <circle cx="60" cy="51.5" r="8.2" fill={p.accessoryAccent} fillOpacity="0.22" stroke={p.accessoryColor} strokeWidth="2.8" />
          <path d="M48.2 51.5 Q50 49.5 51.8 51.5" fill="none" stroke={p.accessoryColor} strokeWidth="2.6" />
          <path d="M26 49 L32 50 M68 50 L74 49" stroke={p.accessoryColor} strokeWidth="2.2" />
        </g>
      );
    case 'sunglasses':
      return (
        <g>
          <path d="M29 46.5 H48 L46 56.5 C44 59 35 59 32.5 56 Z" fill={p.accessoryColor} stroke={p.accessoryAccent} strokeWidth="1.5" />
          <path d="M52 46.5 H71 L67.5 56 C65 59 56 59 54 56.5 Z" fill={p.accessoryColor} stroke={p.accessoryAccent} strokeWidth="1.5" />
          <rect x="47.5" y="48" width="5" height="2.8" rx="1.2" fill={p.accessoryColor} />
          <path d="M33 49 L39 55" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          <path d="M56 49 L62 55" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
        </g>
      );
    case 'headband':
      return (
        <g>
          <path d="M23 36 Q50 30 77 36 L77 41 Q50 35 23 41 Z" fill={p.accessoryColor} />
          <rect x="44" y="32.5" width="12" height="5" rx="2.5" fill={p.accessoryAccent} />
        </g>
      );
    case 'visor':
      return (
        <g>
          <path d="M21 37 Q50 28 79 37 L77 42 Q50 34 23 42 Z" fill={p.accessoryColor} opacity="0.92" />
          <path d="M26 39 Q50 32 74 39 L72 45 Q50 38 28 45 Z" fill={p.accessoryAccent} opacity="0.55" />
        </g>
      );
    case 'bandana':
      return (
        <g>
          <path d="M24 34 Q50 27 76 34 L76 41 Q50 34 24 41 Z" fill={p.accessoryColor} />
          <circle cx="34" cy="36" r="1.5" fill={p.accessoryAccent} />
          <circle cx="50" cy="33.5" r="1.5" fill={p.accessoryAccent} />
          <circle cx="66" cy="36" r="1.5" fill={p.accessoryAccent} />
        </g>
      );
    case 'catEars':
      return (
        <g>
          <path d="M24 35 L22 14 L39 27 Z" fill={p.hairColor} stroke={p.accessoryColor} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M26 31 L25 19 L35 27 Z" fill={p.accessoryColor} />
          <path d="M76 35 L78 14 L61 27 Z" fill={p.hairColor} stroke={p.accessoryColor} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M74 31 L75 19 L65 27 Z" fill={p.accessoryColor} />
        </g>
      );
    case 'bunnyEars':
      return (
        <g>
          <ellipse cx="33" cy="18" rx="6.5" ry="15" fill={p.accessoryColor} transform="rotate(-14 33 18)" />
          <ellipse cx="33" cy="19" rx="3.4" ry="10" fill="#fce7f3" transform="rotate(-14 33 19)" />
          <ellipse cx="67" cy="18" rx="6.5" ry="15" fill={p.accessoryColor} transform="rotate(14 67 18)" />
          <ellipse cx="67" cy="19" rx="3.4" ry="10" fill="#fce7f3" transform="rotate(14 67 19)" />
        </g>
      );
    case 'bow':
      return (
        <g transform="translate(65, 29) rotate(16)">
          <path d="M0 0 L-11 -6 L-11 6 Z" fill={p.accessoryColor} stroke="#fff" strokeWidth="1" />
          <path d="M0 0 L11 -6 L11 6 Z" fill={p.accessoryColor} stroke="#fff" strokeWidth="1" />
          <circle cx="0" cy="0" r="3.2" fill={p.accessoryAccent} />
        </g>
      );
    case 'flower':
      return (
        <g transform="translate(69, 34)">
          <circle cx="0" cy="-5.2" r="4" fill={p.accessoryColor} />
          <circle cx="5" cy="-1.6" r="4" fill={p.accessoryColor} />
          <circle cx="3.1" cy="4.2" r="4" fill={p.accessoryColor} />
          <circle cx="-3.1" cy="4.2" r="4" fill={p.accessoryColor} />
          <circle cx="-5" cy="-1.6" r="4" fill={p.accessoryColor} />
          <circle cx="0" cy="0" r="3.3" fill={p.accessoryAccent} />
        </g>
      );
    case 'starClip':
      return (
        <g transform="translate(67, 36) rotate(15)">
          <path
            d="M0 -8 L2.4 -2.6 L8.2 -2 L3.8 1.9 L5 7.6 L0 4.6 L-5 7.6 L-3.8 1.9 L-8.2 -2 L-2.4 -2.6 Z"
            fill={p.accessoryColor}
            stroke={p.accessoryAccent}
            strokeWidth="1.2"
          />
        </g>
      );
    case 'beret':
      return (
        <g>
          <path
            d="M22 33 C22 14, 72 10, 80 28 C82 34, 62 38, 36 36 C25 36, 22 35, 22 33 Z"
            fill={p.accessoryColor}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <circle cx="56" cy="14" r="3" fill={p.accessoryAccent} />
        </g>
      );
    default:
      return null;
  }
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  gender,
  color,
  avatarId,
  isOwner = false,
  size = 48,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const preset = getAvatarPreset(avatarId, gender);

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Floating 3D Golden Crown for OWNER */}
      {isOwner && (
        <svg
          viewBox="0 0 64 42"
          className="pointer-events-none absolute -top-[33%] left-1/2 z-20 w-[72%] -translate-x-1/2 drop-shadow-[0_3px_7px_rgba(245,158,11,0.9)]"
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

      {/* Glossy 3D Character Portrait */}
      <svg
        viewBox="0 0 100 100"
        className={`h-full w-full rounded-full ${
          isOwner
            ? 'ring-[2.5px] ring-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.75)]'
            : 'ring-2 ring-white/45 shadow-[0_5px_14px_rgba(0,0,0,0.58)]'
        }`}
      >
        <defs>
          <clipPath id={`clip-${uid}`}>
            <circle cx="50" cy="50" r="48.5" />
          </clipPath>
          <radialGradient id={`bg-${uid}`} cx="32%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
            <stop offset="42%" stopColor={color} />
            <stop offset="100%" stopColor="#12062d" />
          </radialGradient>
          <radialGradient id={`skin-${uid}`} cx="40%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="55%" stopColor={preset.skin} />
            <stop offset="100%" stopColor={preset.skinShadow} />
          </radialGradient>
          <linearGradient id={`outfit-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={preset.outfitColor} />
            <stop offset="100%" stopColor="#110828" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#clip-${uid})`}>
          {/* 3D Orb Background */}
          <circle cx="50" cy="50" r="50" fill={color} />
          <circle cx="50" cy="50" r="50" fill={`url(#bg-${uid})`} />

          {/* Subtle background sparkle dots */}
          <circle cx="20" cy="24" r="2.2" fill="#ffffff" opacity="0.32" />
          <circle cx="80" cy="20" r="1.8" fill="#ffffff" opacity="0.28" />
          <circle cx="84" cy="68" r="2.4" fill="#ffffff" opacity="0.2" />

          {/* Back Hair */}
          {renderBackHair(preset)}

          {/* Shoulders & Outfit */}
          <path
            d="M17 100 C18 74, 82 74, 83 100 Z"
            fill={preset.outfitColor}
          />
          <path
            d="M17 100 C18 74, 82 74, 83 100 Z"
            fill={`url(#outfit-${uid})`}
            opacity="0.4"
          />
          {/* Collar / Accent */}
          {preset.outfitStyle === 'hoodie' && (
            <>
              <path d="M35 76 Q50 86 65 76" fill="none" stroke={preset.outfitAccent} strokeWidth="4.2" strokeLinecap="round" />
              <line x1="43" y1="81" x2="43" y2="94" stroke={preset.outfitAccent} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="57" y1="81" x2="57" y2="94" stroke={preset.outfitAccent} strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}
          {preset.outfitStyle === 'jacket' && (
            <>
              <path d="M44 76 L50 96 L56 76 Z" fill={preset.outfitAccent} />
              <path d="M44 76 L37 86 L46 93" fill="none" stroke={preset.outfitAccent} strokeWidth="2" opacity="0.7" />
              <path d="M56 76 L63 86 L54 93" fill="none" stroke={preset.outfitAccent} strokeWidth="2" opacity="0.7" />
            </>
          )}
          {preset.outfitStyle === 'sweater' && (
            <path d="M36 77 Q50 84 64 77" fill="none" stroke={preset.outfitAccent} strokeWidth="3.6" strokeLinecap="round" />
          )}
          {preset.outfitStyle === 'tee' && (
            <path d="M40 76 Q50 85 60 76 Z" fill={preset.outfitAccent} />
          )}

          {/* Neck + soft chin shadow */}
          <rect x="43" y="66" width="14" height="14" rx="5" fill={preset.skinShadow} />

          {/* Ears */}
          <circle cx="25.5" cy="52" r="5.8" fill={preset.skin} />
          <circle cx="74.5" cy="52" r="5.8" fill={preset.skin} />
          <circle cx="25.8" cy="52" r="2.7" fill={preset.skinShadow} opacity="0.55" />
          <circle cx="74.2" cy="52" r="2.7" fill={preset.skinShadow} opacity="0.55" />

          {/* Head (3D soft sphere shading) */}
          <circle cx="50" cy="49.5" r="24" fill={preset.skin} />
          <circle cx="50" cy="49.5" r="24" fill={`url(#skin-${uid})`} />

          {/* Rosy cheeks */}
          <ellipse cx="33.5" cy="57.5" rx="4.8" ry="3.1" fill={preset.cheek} opacity="0.4" />
          <ellipse cx="66.5" cy="57.5" rx="4.8" ry="3.1" fill={preset.cheek} opacity="0.4" />

          {/* Tiny cute nose */}
          <path d="M49 55 Q50 56.8 51 55" fill="none" stroke={preset.skinShadow} strokeWidth="1.8" strokeLinecap="round" />

          {/* Eyes */}
          {renderEyes(preset)}

          {/* Mouth */}
          {renderMouth(preset)}

          {/* Front Hair */}
          {renderFrontHair(preset)}

          {/* Character Accessory */}
          {renderAccessory(preset)}

          {/* Soft 3D Specular Glass Highlight */}
          <ellipse
            cx="33"
            cy="19"
            rx="20"
            ry="8.5"
            fill="#ffffff"
            opacity="0.22"
            transform="rotate(-24 33 19)"
          />
          <circle cx="50" cy="50" r="48.5" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="2.5" />
        </g>
      </svg>
    </div>
  );
};
