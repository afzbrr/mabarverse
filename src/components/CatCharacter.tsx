import React, { useEffect, useId, useMemo, useState } from 'react';
import { CatBreedId, getBreedMeta, PetActionKind } from '../types/pet';

interface CatCharacterProps {
  breed: CatBreedId;
  action?: PetActionKind;
  mood?: 'happy' | 'normal' | 'sad' | 'sleepy';
  accessory?: string | null;
  size?: number;
  facing?: 'left' | 'right';
  isWalking?: boolean;
  isDirty?: boolean;
  foamHat?: boolean;
  lookTarget?: { x: number; y: number } | null; // -1..1 normalized pointer direction
  curiousTilt?: boolean;
  tempoSeed?: number | string; // ensures each cat has slightly unique motion rhythm
  className?: string;
}

function hashSeed(input: number | string | undefined): number {
  if (typeof input === 'number' && Number.isFinite(input)) return Math.abs(input);
  const str = String(input ?? 'mabar');
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) % 1000;
  }
  return h;
}

export const CatCharacter: React.FC<CatCharacterProps> = ({
  breed,
  action = 'idle',
  mood = 'normal',
  accessory = null,
  size = 200,
  facing = 'right',
  isWalking = false,
  isDirty = false,
  foamHat = false,
  lookTarget = null,
  curiousTilt = false,
  tempoSeed,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const meta = getBreedMeta(breed);

  // Per-cat unique rhythm (never identical mechanical loops across pets!)
  const tempo = useMemo(() => {
    const s = hashSeed(tempoSeed ?? breed);
    return {
      breathe: (2.9 + (s % 11) * 0.11).toFixed(2) + 's',
      tail: (2.7 + ((s * 3) % 13) * 0.12).toFixed(2) + 's',
      earL: (4.8 + ((s * 7) % 19) * 0.16).toFixed(2) + 's',
      earR: (5.6 + ((s * 5) % 21) * 0.15).toFixed(2) + 's',
      walk: (0.42 + (s % 7) * 0.025).toFixed(2) + 's',
    };
  }, [tempoSeed, breed]);

  // Independent random blinking: double-blinks & occasional slow single-eye winks!
  const [blinkState, setBlinkState] = useState<'open' | 'both' | 'left' | 'right'>('open');

  useEffect(() => {
    if (action === 'sleep' || action === 'pet' || action === 'yawn') {
      setBlinkState('open');
      return;
    }
    let alive = true;
    const timers: number[] = [];

    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (alive) fn();
      }, ms);
      timers.push(id);
    };

    const schedule = () => {
      const delay = 2000 + Math.random() * 3000;
      later(() => {
        const roll = Math.random();
        if (roll < 0.18) {
          // Cute slow single-eye blink/wink
          setBlinkState(Math.random() < 0.5 ? 'left' : 'right');
          later(() => {
            setBlinkState('open');
            schedule();
          }, 340);
        } else if (roll < 0.36) {
          // Double-blink!
          setBlinkState('both');
          later(() => {
            setBlinkState('open');
            later(() => {
              setBlinkState('both');
              later(() => {
                setBlinkState('open');
                schedule();
              }, 145);
            }, 130);
          }, 135);
        } else {
          // Normal soft blink
          setBlinkState('both');
          later(() => {
            setBlinkState('open');
            schedule();
          }, 165);
        }
      }, delay);
    };

    schedule();
    return () => {
      alive = false;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [action]);

  const isSleeping = action === 'sleep';
  const isSitting = action === 'sit';
  const isStretching = action === 'stretch';
  const isRolling = action === 'roll';
  const isScratching = action === 'scratch';
  const isLicking = action === 'lick';
  const isYawning = action === 'yawn';
  const isEating = action === 'eat';
  const isStalking = action === 'stalk';
  const isStartled = action === 'startled';
  const isPlaying = action === 'play';
  const isPetted = action === 'pet';
  const isSad = mood === 'sad' && (action === 'idle' || action === 'sit' || action === 'lick');
  const isSleepy = mood === 'sleepy' && (action === 'idle' || action === 'sit');
  const isHappy = mood === 'happy' && (action === 'idle' || action === 'sit');

  const leftEyeClosed = isSleeping || isPetted || isYawning || blinkState === 'both' || blinkState === 'left';
  const rightEyeClosed = isSleeping || isPetted || isYawning || blinkState === 'both' || blinkState === 'right';

  const flipX = facing === 'left' ? -1 : 1;

  // Head & eye look-at tracking toward user finger/pointer
  const lookX = lookTarget ? Math.max(-1, Math.min(1, lookTarget.x)) * (flipX === -1 ? -1 : 1) : 0;
  const lookY = lookTarget ? Math.max(-1, Math.min(1, lookTarget.y)) : 0;

  const headRotateDeg = isEating
    ? 0
    : curiousTilt
      ? 14
      : isPetted
        ? 4
        : isStartled
          ? -4
          : isSad
            ? -3
            : lookX * 7;
  const headShiftX = isEating ? 0 : lookX * 4;
  const headShiftY = isEating ? 0 : isSad ? 6 : isStalking ? 8 : isStretching ? 10 : lookY * 3.5;

  const pupilShiftX = lookX * 3.2;
  const pupilShiftY = lookY * 2.4;

  // Smooth spring CSS transition for every rigged bone group
  const springEase = 'transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1)';
  const smoothEase = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';

  const rootTempoStyle = {
    '--cat-breathe-dur': tempo.breathe,
    '--cat-tail-dur': tempo.tail,
    '--cat-ear-dur': tempo.earL,
    '--cat-ear-r-dur': tempo.earR,
    '--cat-walk-dur': tempo.walk,
  } as React.CSSProperties;

  const torsoAnimClass = isWalking
    ? 'animate-cat-walk'
    : isEating
      ? 'animate-cat-breathe'
      : action === 'bath'
        ? 'animate-cat-shake'
        : isPlaying
          ? 'animate-cat-jump'
          : isRolling
            ? 'animate-cat-roll'
            : isStretching
              ? 'animate-cat-stretch'
              : isStalking
                ? 'animate-cat-stalk'
                : isStartled
                  ? 'animate-cat-startled'
                  : isPetted
                    ? 'animate-cat-purr'
                    : 'animate-cat-breathe';

  const tailWidthScale = isStartled ? 1.58 : isPlaying ? 1.18 : 1;

  // Curled-up sleeping pose with separate breathing head, twitching ear, & swaying tip
  if (isSleeping) {
    return (
      <svg
        viewBox="0 0 214 176"
        width={size}
        height={Math.round(size * 0.82)}
        className={`overflow-visible select-none ${className}`}
        style={rootTempoStyle}
        aria-label={`Kucing ${meta.name} sedang tidur`}
      >
        <defs>
          <radialGradient id={`slp-fur-${uid}`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor={meta.furLight} />
            <stop offset="56%" stopColor={meta.furBase} />
            <stop offset="100%" stopColor={meta.furDark} />
          </radialGradient>
          <radialGradient id={`slp-head-${uid}`} cx="42%" cy="30%" r="68%">
            <stop offset="0%" stopColor={meta.furLight} />
            <stop offset="58%" stopColor={meta.furBase} />
            <stop offset="100%" stopColor={meta.furDark} />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="107" cy="146" rx="76" ry="17" fill="#090318" opacity="0.44" />

        <g className="animate-cat-breathe" style={{ transformOrigin: '107px 138px' }}>
          {/* Curled torso */}
          <ellipse cx="108" cy="112" rx="64" ry="38" fill={`url(#slp-fur-${uid})`} stroke={meta.furDark} strokeWidth="1.6" />
          {/* Breathing belly lag patch */}
          <g className="animate-cat-belly-lag">
            <ellipse cx="116" cy="120" rx="34" ry="20" fill={meta.bellyColor} opacity={meta.pattern === 'solid' ? 0.45 : 0.72} />
          </g>

          {/* Breed body markings */}
          {meta.pattern === 'tabby' && (
            <g stroke={meta.stripeColor} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.72">
              <path d="M84 82 Q92 94 86 108" />
              <path d="M104 78 Q112 92 106 108" />
              <path d="M124 80 Q130 94 126 106" />
            </g>
          )}
          {meta.pattern === 'chocolate' && (
            <g stroke={meta.stripeColor} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.42">
              <path d="M90 82 Q98 96 92 108" />
              <path d="M114 80 Q120 94 114 108" />
            </g>
          )}
          {meta.pattern === 'calico' && (
            <>
              <ellipse cx="122" cy="94" rx="22" ry="16" fill="#ea580c" opacity="0.92" />
              <ellipse cx="144" cy="114" rx="18" ry="15" fill="#1e1b24" opacity="0.9" />
            </>
          )}

          {/* Wrapped articulated tail tip gently flicking in sleep */}
          <path
            d="M158 112 C176 112, 178 134, 152 140 C124 146, 92 144, 78 134 C72 130, 76 122, 86 124 C106 130, 134 130, 148 122 Z"
            fill={`url(#slp-fur-${uid})`}
            stroke={meta.furDark}
            strokeWidth="1.4"
          />
          <g className="animate-cat-tail-s2" style={{ transformOrigin: '92px 134px' }}>
            <ellipse cx="77" cy="130" rx="12" ry="7.5" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : meta.furLight} stroke={meta.furDark} strokeWidth="1.1" />
          </g>

          {/* Tucked Head Group */}
          <g transform="translate(66, 99)">
            {/* Left ear twitching gently while dreaming */}
            <g className="animate-cat-ear-l" style={{ transformOrigin: '-24px -22px' }}>
              <path d="M-34 -18 L-42 -50 C-42 -54, -36 -55, -32 -52 L-10 -32 Z" fill={meta.pattern === 'calico' ? '#ea580c' : `url(#slp-fur-${uid})`} stroke={meta.furDark} strokeWidth="1.4" strokeLinejoin="round" />
              <path d="M-30 -24 L-35 -44 L-17 -31 Z" fill={meta.earInner} opacity="0.88" />
            </g>
            <g className="animate-cat-ear-r" style={{ transformOrigin: '14px -26px' }}>
              <path d="M22 -24 L30 -54 C30 -58, 24 -59, 20 -55 L2 -35 Z" fill={meta.pattern === 'calico' ? '#1f1b24' : `url(#slp-fur-${uid})`} stroke={meta.furDark} strokeWidth="1.4" strokeLinejoin="round" />
              <path d="M18 -29 L23 -48 L8 -35 Z" fill={meta.earInner} opacity="0.88" />
            </g>

            <ellipse cx="0" cy="0" rx="44" ry="37" fill={`url(#slp-head-${uid})`} stroke={meta.furDark} strokeWidth="1.5" />

            {meta.pattern === 'tabby' && (
              <g stroke={meta.stripeColor} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.75">
                <path d="M-9 -24 Q-5 -30 -2 -20" />
                <path d="M0 -28 L0 -18" />
                <path d="M9 -24 Q5 -30 2 -20" />
              </g>
            )}
            {meta.pattern === 'calico' && <ellipse cx="-18" cy="-16" rx="15" ry="11" fill="#ea580c" opacity="0.9" />}

            {/* Paws under chin */}
            <ellipse cx="-14" cy="30" rx="14" ry="9" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : meta.furLight} stroke={meta.furDark} strokeWidth="1.1" />
            <ellipse cx="14" cy="30" rx="13" ry="8.5" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : meta.furLight} stroke={meta.furDark} strokeWidth="1.1" />

            {/* Soft rosy cheeks */}
            <ellipse cx="-24" cy="10" rx="8" ry="4.5" fill="#fb7185" opacity="0.34" />
            <ellipse cx="22" cy="10" rx="8" ry="4.5" fill="#fb7185" opacity="0.34" />

            {/* Peaceful closed eyelids */}
            <g fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round">
              <path d="M-24 2 Q-16 10 -8 2" />
              <path d="M8 2 Q16 10 24 2" />
            </g>

            {/* Nose + soft sleeping mouth */}
            <ellipse cx="-6" cy="13" rx="7" ry="5.5" fill={meta.bellyColor} opacity="0.82" />
            <ellipse cx="6" cy="13" rx="7" ry="5.5" fill={meta.bellyColor} opacity="0.82" />
            <path d="M-5 8 Q0 5 5 8 Q2 13 0 13.5 Q-2 13 -5 8 Z" fill={meta.noseColor} />
            <path d="M-7 15 Q0 20 7 15" fill="none" stroke="#451a03" strokeWidth="2.1" strokeLinecap="round" />

            {/* Whiskers */}
            <g stroke={meta.id === 'putih' ? '#94a3b8' : '#fef3c7'} strokeWidth="1.4" strokeLinecap="round" opacity="0.72">
              <line x1="-26" y1="8" x2="-48" y2="5" />
              <line x1="-26" y1="14" x2="-48" y2="16" />
              <line x1="26" y1="8" x2="48" y2="5" />
              <line x1="26" y1="14" x2="48" y2="16" />
            </g>

            {accessory === 'pita' && (
              <g transform="translate(26, -26) rotate(22)">
                <path d="M0 0 L-12 -8 L-10 8 Z" fill="#ec4899" stroke="#fce7f3" strokeWidth="1.2" />
                <path d="M0 0 L12 -8 L10 8 Z" fill="#ec4899" stroke="#fce7f3" strokeWidth="1.2" />
                <circle cx="0" cy="0" r="4" fill="#fde047" />
              </g>
            )}
            {accessory === 'topi' && (
              <g transform="translate(-2, -32) rotate(-10)">
                <ellipse cx="0" cy="6" rx="22" ry="5.5" fill="#312e81" stroke="#c4b5fd" strokeWidth="1.2" />
                <rect x="-14" y="-16" width="28" height="22" rx="6" fill="#4f46e5" stroke="#e0e7ff" strokeWidth="1.2" />
                <rect x="-14" y="-2" width="28" height="5.5" fill="#facc15" />
              </g>
            )}
          </g>
        </g>

        {/* Floating Zzz */}
        <g fontFamily="Fredoka, sans-serif" fontWeight="700" fill="#fef08a">
          <text x="116" y="66" fontSize="22" className="animate-cat-zzz">Z</text>
          <text x="134" y="48" fontSize="16" className="animate-cat-zzz" style={{ animationDelay: '0.8s' }}>z</text>
          <text x="148" y="34" fontSize="13" className="animate-cat-zzz" style={{ animationDelay: '1.6s' }}>z</text>
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 214 206"
      width={size}
      height={Math.round(size * 0.96)}
      className={`overflow-visible select-none ${className}`}
      style={rootTempoStyle}
      aria-label={`Kucing ${meta.name}`}
    >
      <defs>
        <radialGradient id={`fur-${uid}`} cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor={meta.furLight} />
          <stop offset="56%" stopColor={meta.furBase} />
          <stop offset="100%" stopColor={meta.furDark} />
        </radialGradient>
        <radialGradient id={`head-${uid}`} cx="40%" cy="26%" r="70%">
          <stop offset="0%" stopColor={meta.furLight} />
          <stop offset="58%" stopColor={meta.furBase} />
          <stop offset="100%" stopColor={meta.furDark} />
        </radialGradient>
        <radialGradient id={`eye-${uid}`} cx="35%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="28%" stopColor={meta.eyeColor} />
          <stop offset="100%" stopColor="#0f172a" />
        </radialGradient>
        <radialGradient id={`foam-${uid}`} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </radialGradient>
        <filter id={`soft-glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft dynamic contact shadow responding to jump/stalk/walk */}
      <ellipse
        cx="107"
        cy="184"
        rx={isPlaying || isStartled ? 36 : isStretching ? 62 : isSitting ? 49 : 55}
        ry={isPlaying || isStartled ? 8 : 13}
        fill="#090318"
        opacity={isPlaying || isStartled ? 0.24 : 0.42}
        style={{ transition: smoothEase }}
      />

      {/* Horizontal flip wrapper for facing direction */}
      <g transform={`translate(107, 0) scale(${flipX}, 1) translate(-107, 0)`}>
        <g
          className={torsoAnimClass}
          style={{
            filter: isDirty ? 'saturate(0.65) brightness(0.9)' : undefined,
            transition: springEase,
          }}
        >
          {/* ========== MULTI-SEGMENT ARTICULATED TAIL (snake-like cascading wave!) ========== */}
          <g
            style={{
              transformOrigin: '64px 146px',
              transform: `rotate(${isStartled ? -26 : isStalking ? 18 : isHappy ? -10 : 0}deg) scale(${tailWidthScale}, 1)`,
              transition: springEase,
            }}
          >
            {/* Segment 1 (Root) */}
            <g className="animate-cat-tail-s1" style={{ transformOrigin: '64px 146px' }}>
              <path
                d="M68 148 C54 148, 44 138, 42 126 C40 120, 50 116, 55 123 C58 131, 63 135, 72 135 Z"
                fill={`url(#fur-${uid})`}
                stroke={meta.furDark}
                strokeWidth="1.4"
              />
              {/* Segment 2 (Mid Lower) */}
              <g className="animate-cat-tail-s2" style={{ transformOrigin: '47px 124px' }}>
                <path
                  d="M42 127 C34 116, 30 105, 33 96 C35 90, 46 92, 46 100 C45 109, 48 117, 54 123 Z"
                  fill={`url(#fur-${uid})`}
                  stroke={meta.furDark}
                  strokeWidth="1.3"
                />
                {meta.pattern === 'tabby' && (
                  <path d="M33 110 Q40 107 46 112" stroke={meta.stripeColor} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.82" />
                )}
                {meta.pattern === 'calico' && (
                  <ellipse cx="40" cy="112" rx="7" ry="8" fill="#1e1b24" opacity="0.92" />
                )}
                {/* Segment 3 (Upper + Tip) */}
                <g className="animate-cat-tail-s3" style={{ transformOrigin: '39px 98px' }}>
                  <path
                    d="M32 99 C29 88, 34 75, 42 73 C49 71, 52 80, 47 89 C45 94, 46 98, 46 101 Z"
                    fill={`url(#fur-${uid})`}
                    stroke={meta.furDark}
                    strokeWidth="1.3"
                  />
                  {meta.pattern === 'tabby' && (
                    <path d="M32 88 Q39 84 46 90" stroke={meta.stripeColor} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.82" />
                  )}
                  {meta.pattern === 'calico' && (
                    <ellipse cx="38" cy="86" rx="7" ry="8" fill="#ea580c" opacity="0.94" />
                  )}
                  {/* Soft fluffy tail tip */}
                  <circle cx="43" cy="74" r={isStartled ? 10 : 7.5} fill={meta.pattern === 'tuxedo' ? '#f8fafc' : meta.furLight} opacity="0.92" style={{ transition: springEase }} />
                </g>
              </g>
            </g>
          </g>

          {/* ========== BACK-LEFT LEG (Independent Hip Pivot — diagonal gait & ear scratch!) ========== */}
          <g
            className={
              isWalking
                ? 'animate-cat-leg-b'
                : isRolling
                  ? 'animate-cat-paddle'
                  : isScratching
                    ? 'animate-cat-scratch'
                    : ''
            }
            style={{ transformOrigin: '69px 152px', transition: smoothEase }}
          >
            <ellipse cx="67" cy="171" rx="16" ry="12" fill={`url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="67" cy="176" rx="6.5" ry="3.8" fill={meta.pawPad} opacity="0.72" />
          </g>

          {/* ========== BACK-RIGHT LEG (Independent Hip Pivot) ========== */}
          <g
            className={isWalking ? 'animate-cat-leg-a' : isRolling ? 'animate-cat-paddle' : ''}
            style={{
              transformOrigin: '144px 152px',
              animationDelay: isRolling ? '-0.18s' : undefined,
              transition: smoothEase,
            }}
          >
            <ellipse cx="145" cy="171" rx="16" ry="12" fill={`url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="145" cy="176" rx="6.5" ry="3.8" fill={meta.pawPad} opacity="0.72" />
          </g>

          {/* ========== TORSO / BODY (squash & stretch + startled fluff) ========== */}
          <g
            style={{
              transformOrigin: '107px 146px',
              transform: isStartled
                ? 'scale(1.13, 1.07)'
                : isSitting
                  ? 'translateY(3px) scale(0.96, 1.06)'
                  : isRolling
                    ? 'translateY(-4px) scale(1.04, 0.96)'
                    : 'scale(1, 1)',
              transition: springEase,
            }}
          >
            <ellipse cx="107" cy="143" rx="49" ry="38" fill={`url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.6" />

            {/* Soft belly patch with independent follow-through breathing lag */}
            <g className="animate-cat-belly-lag">
              <ellipse cx="108" cy="149" rx="28.5" ry="25" fill={meta.bellyColor} opacity={meta.pattern === 'solid' ? 0.58 : 0.94} />
              {/* Fluffy chest ruff */}
              <path
                d="M86 118 Q94 131 100 122 Q107 133 114 122 Q121 131 128 118"
                fill={meta.bellyColor}
                stroke={meta.furDark}
                strokeWidth="0.9"
                opacity="0.84"
              />
            </g>

            {/* Detailed Body Markings */}
            {meta.pattern === 'tabby' && (
              <g stroke={meta.stripeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.78">
                <path d="M66 129 Q76 133 82 129" />
                <path d="M64 143 Q74 147 81 143" />
                <path d="M68 156 Q78 159 84 155" />
                <path d="M132 129 Q142 133 150 129" />
                <path d="M134 143 Q144 147 152 143" />
              </g>
            )}
            {meta.pattern === 'blue' && (
              <g fill={meta.furLight} opacity="0.28">
                <ellipse cx="80" cy="135" rx="14" ry="8" />
                <ellipse cx="136" cy="137" rx="13" ry="7" />
              </g>
            )}
            {meta.pattern === 'calico' && (
              <>
                <path d="M62 131 C66 115, 86 119, 86 137 C80 147, 64 145, 62 131 Z" fill="#ea580c" opacity="0.94" />
                <path d="M130 125 C148 125, 154 147, 140 157 C128 151, 124 137, 130 125 Z" fill="#1e1b24" opacity="0.92" />
              </>
            )}
            {meta.pattern === 'chocolate' && (
              <g stroke={meta.stripeColor} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.45">
                <path d="M66 131 Q76 136 82 131" />
                <path d="M132 131 Q142 136 148 131" />
              </g>
            )}

            {/* Dirty smudges when unclean */}
            {isDirty && (
              <g opacity="0.72">
                <ellipse cx="80" cy="143" rx="9" ry="6" fill="#57534e" />
                <circle cx="90" cy="151" r="4" fill="#44403c" />
                <ellipse cx="136" cy="151" rx="7" ry="5" fill="#57534e" />
              </g>
            )}
          </g>

          {/* ========== FRONT-LEFT LEG (Independent Shoulder Pivot — diagonal walk, paw lick/wash, pounce!) ========== */}
          <g
            className={
              isWalking
                ? 'animate-cat-leg-a'
                : isLicking
                  ? 'animate-cat-lick'
                  : isRolling
                    ? 'animate-cat-paddle'
                    : ''
            }
            style={{
              transformOrigin: '88px 154px',
              transform: isPlaying
                ? 'translate(-12px, -18px) rotate(-32deg)'
                : isStretching
                  ? 'translate(-18px, 6px) rotate(-22deg)'
                  : undefined,
              transition: springEase,
            }}
          >
            <ellipse cx="88" cy="173" rx="13.5" ry="11" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="88" cy="176" rx="5.5" ry="3.8" fill={meta.pawPad} opacity="0.92" />
            <circle cx="82" cy="170" r="2.2" fill={meta.pawPad} opacity="0.9" />
            <circle cx="88" cy="168.5" r="2.2" fill={meta.pawPad} opacity="0.9" />
            <circle cx="94" cy="170" r="2.2" fill={meta.pawPad} opacity="0.9" />
          </g>

          {/* ========== FRONT-RIGHT LEG (Independent Shoulder Pivot) ========== */}
          <g
            className={isWalking ? 'animate-cat-leg-b' : isRolling ? 'animate-cat-paddle' : ''}
            style={{
              transformOrigin: '126px 154px',
              animationDelay: isRolling ? '-0.18s' : undefined,
              transform: isPlaying
                ? 'translate(12px, -18px) rotate(32deg)'
                : isStretching
                  ? 'translate(18px, 6px) rotate(22deg)'
                  : undefined,
              transition: springEase,
            }}
          >
            <ellipse cx="126" cy="173" rx="13.5" ry="11" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="126" cy="176" rx="5.5" ry="3.8" fill={meta.pawPad} opacity="0.92" />
            <circle cx="120" cy="170" r="2.2" fill={meta.pawPad} opacity="0.9" />
            <circle cx="126" cy="168.5" r="2.2" fill={meta.pawPad} opacity="0.9" />
            <circle cx="132" cy="170" r="2.2" fill={meta.pawPad} opacity="0.9" />
          </g>

          {/* Accessory: Collar / Kalung */}
          {accessory === 'kalung' && (
            <g>
              <path d="M70 113 Q107 133 144 113" fill="none" stroke="#e11d48" strokeWidth="10" strokeLinecap="round" />
              <path d="M70 113 Q107 133 144 113" fill="none" stroke="#fda4af" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 6" />
              <circle cx="107" cy="128" r="10.5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.6" />
              <circle cx="104" cy="124.5" r="2.8" fill="#fef9c3" />
              <path d="M100 130 H114" stroke="#78350f" strokeWidth="1.6" />
              <circle cx="107" cy="132" r="2" fill="#78350f" />
            </g>
          )}

          {/* ========== INDEPENDENT HEAD GROUP (Neck pivot + look tracking + walk nod + eating bob) ========== */}
          <g
            className={isWalking ? 'animate-cat-walk-head' : isEating ? 'animate-cat-eat-head' : ''}
            style={{ transformOrigin: '107px 114px' }}
          >
            <g
              style={{
                transformOrigin: '107px 104px',
                transform: `translate3d(${headShiftX}px, ${headShiftY}px, 0) rotate(${headRotateDeg}deg)`,
                transition: springEase,
              }}
            >
              {/* LEFT EAR (Independent pivot — twitch, alert swivel, flatten back when startled/sad) */}
              <g
                style={{
                  transformOrigin: '70px 52px',
                  transform: `rotate(${isStartled ? -28 : isSad ? -20 : isStalking ? -10 : 0}deg)`,
                  transition: springEase,
                }}
              >
                <g className="animate-cat-ear-l" style={{ transformOrigin: '70px 52px' }}>
                  <path d="M56 69 L50 27 C50 22, 57 21, 61 25 L88 49 Z" fill={meta.pattern === 'calico' ? '#ea580c' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M61 61 L57 34 L80 51 Z" fill={meta.earInner} opacity="0.92" />
                  <path d="M61 55 Q68 53 72 57" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
                </g>
              </g>

              {/* RIGHT EAR (Independent pivot) */}
              <g
                style={{
                  transformOrigin: '144px 52px',
                  transform: `rotate(${isStartled ? 28 : isSad ? 20 : isStalking ? 10 : 0}deg)`,
                  transition: springEase,
                }}
              >
                <g className="animate-cat-ear-r" style={{ transformOrigin: '144px 52px' }}>
                  <path d="M158 69 L164 27 C164 22, 157 21, 153 25 L126 49 Z" fill={meta.pattern === 'calico' ? '#1f1b24' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M153 61 L157 34 L134 51 Z" fill={meta.earInner} opacity="0.92" />
                  <path d="M153 55 Q146 53 142 57" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
                </g>
              </g>

              {/* Head Sphere */}
              <ellipse cx="107" cy="85" rx="56" ry="47" fill={`url(#head-${uid})`} stroke={meta.furDark} strokeWidth="1.6" />

              {/* Fluffy Cheek Tufts (subtle follow-through lag!) */}
              <g className="animate-cat-cheek-lag">
                <path d="M52 87 Q40 89 46 101 Q53 103 60 99" fill={meta.furBase} stroke={meta.furDark} strokeWidth="1.2" />
                <path d="M162 87 Q174 89 168 101 Q161 103 154 99" fill={meta.furBase} stroke={meta.furDark} strokeWidth="1.2" />
              </g>

              {/* Breed Forehead Markings */}
              {meta.pattern === 'tabby' && (
                <g stroke={meta.stripeColor} strokeWidth="3.8" strokeLinecap="round" fill="none" opacity="0.88">
                  <path d="M95 51 Q99 43 104 56" />
                  <path d="M107 46 L107 58" />
                  <path d="M119 51 Q115 43 110 56" />
                  <path d="M58 76 L71 78" />
                  <path d="M57 85 L69 85" />
                  <path d="M156 76 L143 78" />
                  <path d="M157 85 L145 85" />
                </g>
              )}
              {meta.pattern === 'calico' && (
                <>
                  <ellipse cx="75" cy="59" rx="21" ry="16" fill="#ea580c" opacity="0.93" />
                  <ellipse cx="143" cy="65" rx="18" ry="18" fill="#1f1b24" opacity="0.93" />
                </>
              )}
              {meta.pattern === 'tuxedo' && (
                <path d="M80 103 Q107 83 134 103 Q128 131 107 133 Q86 131 80 103 Z" fill="#f8fafc" />
              )}
              {meta.pattern === 'blue' && (
                <ellipse cx="107" cy="54" rx="28" ry="11" fill={meta.furLight} opacity="0.34" />
              )}
              {meta.pattern === 'chocolate' && (
                <g stroke={meta.stripeColor} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.52">
                  <path d="M98 49 L100 58" />
                  <path d="M107 47 L107 59" />
                  <path d="M116 49 L114 58" />
                </g>
              )}

              {isDirty && <ellipse cx="134" cy="57" rx="9" ry="5" fill="#57534e" opacity="0.6" />}

              {/* Separate Rosy Cheeks with subtle follow-through lag */}
              <g className="animate-cat-cheek-lag">
                <ellipse cx="70" cy="96" rx="11" ry="6.2" fill="#fb7185" opacity={isPetted || isHappy ? 0.58 : 0.3} />
                <ellipse cx="144" cy="96" rx="11" ry="6.2" fill="#fb7185" opacity={isPetted || isHappy ? 0.58 : 0.3} />
              </g>

              {/* ========== LEFT EYE & EYELID (independent!) ========== */}
              <g>
                {leftEyeClosed ? (
                  <path
                    d={isPetted ? 'M70 85 Q81 74 92 85' : 'M70 83 Q81 93 92 83'}
                    fill="none"
                    stroke="#1e1b4b"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                ) : (
                  <g>
                    <ellipse
                      cx="81"
                      cy="82"
                      rx="13.5"
                      ry={isSleepy ? 8.5 : isStartled ? 15.8 : 14.5}
                      fill={`url(#eye-${uid})`}
                      stroke="#0f172a"
                      strokeWidth="1.3"
                    />
                    <g
                      style={{
                        transform: `translate3d(${pupilShiftX}px, ${pupilShiftY}px, 0)`,
                        transition: 'transform 160ms ease-out',
                      }}
                    >
                      <ellipse
                        cx="81"
                        cy="83.5"
                        rx={isStartled ? 9 : isHappy || isStalking ? 8.2 : 6}
                        ry={isSleepy ? 5 : isStartled ? 11.5 : isHappy || isStalking ? 11 : 9.8}
                        fill="#090418"
                      />
                      <circle cx="76" cy="76" r="4.5" fill="#ffffff" />
                      <circle cx="86.5" cy="88.5" r="2.2" fill="#ffffff" opacity="0.92" />
                      {isHappy && <circle cx="80" cy="81" r="1.4" fill="#fef08a" />}
                    </g>
                    {isSleepy && <path d="M67 78 Q81 72 95 78 L95 71 Q81 65 67 71 Z" fill={meta.furBase} />}
                  </g>
                )}
              </g>

              {/* ========== RIGHT EYE & EYELID (independent!) ========== */}
              <g>
                {rightEyeClosed ? (
                  <path
                    d={isPetted ? 'M122 85 Q133 74 144 85' : 'M122 83 Q133 93 144 83'}
                    fill="none"
                    stroke="#1e1b4b"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                ) : (
                  <g>
                    <ellipse
                      cx="133"
                      cy="82"
                      rx="13.5"
                      ry={isSleepy ? 8.5 : isStartled ? 15.8 : 14.5}
                      fill={`url(#eye-${uid})`}
                      stroke="#0f172a"
                      strokeWidth="1.3"
                    />
                    <g
                      style={{
                        transform: `translate3d(${pupilShiftX}px, ${pupilShiftY}px, 0)`,
                        transition: 'transform 160ms ease-out',
                      }}
                    >
                      <ellipse
                        cx="133"
                        cy="83.5"
                        rx={isStartled ? 9 : isHappy || isStalking ? 8.2 : 6}
                        ry={isSleepy ? 5 : isStartled ? 11.5 : isHappy || isStalking ? 11 : 9.8}
                        fill="#090418"
                      />
                      <circle cx="128" cy="76" r="4.5" fill="#ffffff" />
                      <circle cx="138.5" cy="88.5" r="2.2" fill="#ffffff" opacity="0.92" />
                      {isHappy && <circle cx="132" cy="81" r="1.4" fill="#fef08a" />}
                    </g>
                    {isSleepy && <path d="M119 78 Q133 72 147 78 L147 71 Q133 65 119 71 Z" fill={meta.furBase} />}
                  </g>
                )}
              </g>

              {/* Sad pleading brows + glistening teardrop */}
              {isSad && (
                <g>
                  <path d="M68 69 Q78 76 90 73" stroke={meta.furDark} strokeWidth="3.6" strokeLinecap="round" fill="none" />
                  <path d="M146 69 Q136 76 124 73" stroke={meta.furDark} strokeWidth="3.6" strokeLinecap="round" fill="none" />
                  <ellipse cx="72" cy="93" rx="2.4" ry="3.8" fill="#7dd3fc" opacity="0.88" />
                </g>
              )}

              {/* Soft Muzzle Puff */}
              <ellipse cx="98" cy="99" rx="10.5" ry="8" fill={meta.bellyColor} opacity="0.88" />
              <ellipse cx="116" cy="99" rx="10.5" ry="8" fill={meta.bellyColor} opacity="0.88" />

              {/* Glossy Nose */}
              <path d="M100 92.5 Q107 88.5 114 92.5 Q109.5 99.5 107 100.5 Q104.5 99.5 100 92.5 Z" fill={meta.noseColor} />
              <ellipse cx="104.5" cy="91.8" rx="2.7" ry="1.2" fill="#ffffff" opacity="0.72" />

              {/* ========== SEPARATE MOUTH / JAW / TONGUE ========== */}
              <g>
                {isYawning ? (
                  <g>
                    <ellipse cx="107" cy="108" rx="11" ry="13.5" fill="#9f1239" />
                    <ellipse cx="107" cy="114.5" rx="6.8" ry="4.6" fill="#fb7185" />
                    <path d="M99 98 L102 103 L105 98 M109 98 L112 103 L115 98" fill="#fff7ed" />
                  </g>
                ) : isEating ? (
                  <g className="animate-cat-chew" style={{ transformOrigin: '107px 104px' }}>
                    <ellipse cx="107" cy="105" rx="7.5" ry="6" fill="#be123c" />
                    <ellipse cx="107" cy="107.5" rx="4.8" ry="2.8" fill="#fda4af" />
                  </g>
                ) : isStartled ? (
                  <ellipse cx="107" cy="106" rx="5.5" ry="6.5" fill="#9f1239" />
                ) : isLicking ? (
                  <g>
                    <path d="M93 101 Q100 108 107 101 Q114 108 121 101" fill="none" stroke="#451a03" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M108 103 Q116 111 116 101" fill="#fb7185" stroke="#be123c" strokeWidth="1" />
                  </g>
                ) : isSad ? (
                  <path d="M96 107 Q107 99 118 107" fill="none" stroke="#451a03" strokeWidth="2.7" strokeLinecap="round" />
                ) : (
                  <path d="M93 101 Q100 108 107 101 Q114 108 121 101" fill="none" stroke="#451a03" strokeWidth="2.7" strokeLinecap="round" />
                )}
              </g>

              {/* Separate Left & Right Whiskers with delicate twitch */}
              <g className="animate-cat-whiskers" style={{ transformOrigin: '66px 99px' }}>
                <g stroke={meta.id === 'putih' ? '#94a3b8' : '#fef3c7'} strokeWidth="1.7" strokeLinecap="round" opacity="0.86">
                  <line x1="68" y1="93" x2="34" y2="87" />
                  <line x1="66" y1="99" x2="32" y2="100" />
                  <line x1="68" y1="105" x2="39" y2="111" />
                </g>
              </g>
              <g className="animate-cat-whiskers" style={{ transformOrigin: '148px 99px', animationDelay: '-1.6s' }}>
                <g stroke={meta.id === 'putih' ? '#94a3b8' : '#fef3c7'} strokeWidth="1.7" strokeLinecap="round" opacity="0.86">
                  <line x1="146" y1="93" x2="180" y2="87" />
                  <line x1="148" y1="99" x2="182" y2="100" />
                  <line x1="146" y1="105" x2="175" y2="111" />
                </g>
              </g>

              {/* Accessories */}
              {accessory === 'pita' && (
                <g transform="translate(141, 44) rotate(22)">
                  <path d="M0 0 L-18 -11 L-16 11 Z" fill="#ec4899" stroke="#fce7f3" strokeWidth="1.5" />
                  <path d="M0 0 L18 -11 L16 11 Z" fill="#ec4899" stroke="#fce7f3" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="5.5" fill="#fde047" stroke="#be185d" strokeWidth="1.3" />
                </g>
              )}
              {accessory === 'topi' && !foamHat && (
                <g transform="translate(107, 35) rotate(-8)">
                  <ellipse cx="0" cy="8" rx="31" ry="7.5" fill="#312e81" stroke="#c4b5fd" strokeWidth="1.5" />
                  <rect x="-20" y="-22" width="40" height="30" rx="8" fill="#4f46e5" stroke="#e0e7ff" strokeWidth="1.5" />
                  <rect x="-20" y="-2" width="40" height="7" fill="#facc15" />
                  <path d="M0 -15 L2.5 -9.5 L8 -9.5 L3.5 -6 L4.5 0 L0 -3.5 L-4.5 0 L-3.5 -6 L-8 -9.5 L-2.5 -9.5 Z" fill="#fef08a" />
                </g>
              )}
              {accessory === 'kacamata' && (
                <g>
                  <circle cx="81" cy="82" r="17.5" fill="#38bdf8" fillOpacity="0.22" stroke="#ec4899" strokeWidth="4.2" />
                  <circle cx="133" cy="82" r="17.5" fill="#38bdf8" fillOpacity="0.22" stroke="#ec4899" strokeWidth="4.2" />
                  <path d="M98.5 81 Q107 75 115.5 81" fill="none" stroke="#ec4899" strokeWidth="4.2" />
                  <line x1="50" y1="78" x2="64" y2="81" stroke="#ec4899" strokeWidth="3.6" strokeLinecap="round" />
                  <line x1="150" y1="81" x2="164" y2="78" stroke="#ec4899" strokeWidth="3.6" strokeLinecap="round" />
                  <path d="M70 73 L81 84" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.58" />
                  <path d="M122 73 L133 84" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.58" />
                </g>
              )}
              {foamHat && (
                <g filter={`url(#soft-glow-${uid})`}>
                  <circle cx="80" cy="41" r="16" fill={`url(#foam-${uid})`} stroke="#bae6fd" strokeWidth="1" />
                  <circle cx="107" cy="29" r="22" fill={`url(#foam-${uid})`} stroke="#bae6fd" strokeWidth="1" />
                  <circle cx="134" cy="40" r="16" fill={`url(#foam-${uid})`} stroke="#bae6fd" strokeWidth="1" />
                  <circle cx="98" cy="19" r="11" fill="#ffffff" />
                  <circle cx="118" cy="22" r="9.5" fill="#e0f2fe" />
                  <circle cx="108" cy="11" r="7" fill="#ffffff" />
                </g>
              )}
            </g>
          </g>
        </g>

        {/* Orbiting flies when dirty */}
        {isDirty && (
          <g transform="translate(107, 63)">
            <g className="animate-cat-fly">
              <ellipse cx="0" cy="0" rx="3.2" ry="2.2" fill="#18181b" />
              <ellipse cx="-2" cy="-2.2" rx="2.6" ry="1.4" fill="#e2e8f0" opacity="0.7" />
              <ellipse cx="2" cy="-2.2" rx="2.6" ry="1.4" fill="#e2e8f0" opacity="0.7" />
            </g>
            <g className="animate-cat-fly" style={{ animationDelay: '-1.2s', animationDuration: '2.9s' }}>
              <ellipse cx="0" cy="0" rx="2.8" ry="1.8" fill="#18181b" />
              <ellipse cx="-1.8" cy="-2" rx="2.2" ry="1.2" fill="#e2e8f0" opacity="0.7" />
              <ellipse cx="1.8" cy="-2" rx="2.2" ry="1.2" fill="#e2e8f0" opacity="0.7" />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};
