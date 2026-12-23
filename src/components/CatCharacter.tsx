import React, { useEffect, useId, useState } from 'react';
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
  className?: string;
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
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const meta = getBreedMeta(breed);
  const [blinking, setBlinking] = useState(false);

  // Natural random blinking when awake
  useEffect(() => {
    if (action === 'sleep' || action === 'pet' || action === 'yawn') {
      setBlinking(false);
      return;
    }
    let alive = true;
    const schedule = () => {
      const delay = 2200 + Math.random() * 3400;
      return window.setTimeout(() => {
        if (!alive) return;
        setBlinking(true);
        window.setTimeout(() => {
          if (alive) setBlinking(false);
        }, 165);
        timer = schedule();
      }, delay);
    };
    let timer = schedule();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [action]);

  const eyesClosed = action === 'sleep' || action === 'pet' || action === 'yawn' || blinking;
  const isSad = mood === 'sad' && (action === 'idle' || action === 'lick');
  const isSleepy = mood === 'sleepy' && action === 'idle';
  const isHappy = mood === 'happy' && action === 'idle';
  const isSleeping = action === 'sleep';

  const bodyAnimClass = isWalking
    ? 'animate-cat-walk'
    : action === 'eat'
      ? 'animate-cat-eat'
      : action === 'bath'
        ? 'animate-cat-shake'
        : action === 'play'
          ? 'animate-cat-jump'
          : action === 'roll'
            ? 'animate-cat-roll'
            : action === 'pet'
              ? 'animate-cat-purr'
              : 'animate-cat-breathe';

  const flipX = facing === 'left' ? -1 : 1;

  // Curled-up sleeping cat pose
  if (isSleeping) {
    return (
      <svg
        viewBox="0 0 210 175"
        width={size}
        height={Math.round(size * 0.84)}
        className={`overflow-visible select-none ${className}`}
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
        <ellipse cx="105" cy="144" rx="74" ry="18" fill="#090318" opacity="0.42" />

        <g className="animate-cat-breathe" style={{ transformOrigin: '105px 136px' }}>
          {/* Tucked curled body */}
          <ellipse cx="106" cy="112" rx="64" ry="38" fill={`url(#slp-fur-${uid})`} stroke={meta.furDark} strokeWidth="1.6" />
          <ellipse cx="114" cy="120" rx="34" ry="20" fill={meta.bellyColor} opacity={meta.pattern === 'solid' ? 0.45 : 0.72} />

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

          {/* Wrapped fluffy tail over front */}
          <path
            d="M158 112 C176 112, 178 134, 152 140 C124 146, 86 144, 72 134 C66 130, 72 120, 84 124 C104 130, 134 130, 148 122 Z"
            fill={`url(#slp-fur-${uid})`}
            stroke={meta.furDark}
            strokeWidth="1.4"
          />
          {meta.pattern === 'tabby' && (
            <g stroke={meta.stripeColor} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.72">
              <path d="M120 130 L118 142" />
              <path d="M140 128 L142 140" />
            </g>
          )}

          {/* Head tucked peacefully on paws */}
          <g transform="translate(66, 98)">
            {/* Ears */}
            <path d="M-34 -18 L-42 -50 C-42 -54, -36 -55, -32 -52 L-10 -32 Z" fill={meta.pattern === 'calico' ? '#ea580c' : `url(#slp-fur-${uid})`} stroke={meta.furDark} strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M-30 -24 L-35 -44 L-17 -31 Z" fill={meta.earInner} opacity="0.88" />
            <path d="M22 -24 L30 -54 C30 -58, 24 -59, 20 -55 L2 -35 Z" fill={meta.pattern === 'calico' ? '#1f1b24' : `url(#slp-fur-${uid})`} stroke={meta.furDark} strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M18 -29 L23 -48 L8 -35 Z" fill={meta.earInner} opacity="0.88" />

            {/* Soft round head */}
            <ellipse cx="0" cy="0" rx="44" ry="37" fill={`url(#slp-head-${uid})`} stroke={meta.furDark} strokeWidth="1.5" />

            {/* Forehead stripes */}
            {meta.pattern === 'tabby' && (
              <g stroke={meta.stripeColor} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.75">
                <path d="M-9 -24 Q-5 -30 -2 -20" />
                <path d="M0 -28 L0 -18" />
                <path d="M9 -24 Q5 -30 2 -20" />
              </g>
            )}
            {meta.pattern === 'calico' && (
              <ellipse cx="-18" cy="-16" rx="15" ry="11" fill="#ea580c" opacity="0.9" />
            )}

            {/* Tucked front paw pillow */}
            <ellipse cx="-14" cy="30" rx="14" ry="9" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : meta.furLight} stroke={meta.furDark} strokeWidth="1.1" />
            <ellipse cx="14" cy="30" rx="13" ry="8.5" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : meta.furLight} stroke={meta.furDark} strokeWidth="1.1" />

            {/* Rosy blush */}
            <ellipse cx="-24" cy="10" rx="8" ry="4.5" fill="#fb7185" opacity="0.34" />
            <ellipse cx="22" cy="10" rx="8" ry="4.5" fill="#fb7185" opacity="0.34" />

            {/* Closed peaceful eyes */}
            <g fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round">
              <path d="M-24 2 Q-16 10 -8 2" />
              <path d="M8 2 Q16 10 24 2" />
            </g>

            {/* Nose + tiny smile */}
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

            {/* Accessories fitted on sleeping head */}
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
      viewBox="0 0 210 198"
      width={size}
      height={Math.round(size * 0.94)}
      className={`overflow-visible select-none ${className}`}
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

      {/* Soft dynamic contact shadow */}
      <ellipse
        cx="105"
        cy="178"
        rx={action === 'play' ? 40 : isWalking ? 56 : 54}
        ry={action === 'play' ? 8 : 13}
        fill="#090318"
        opacity={action === 'play' ? 0.25 : 0.42}
      />

      <g transform={`translate(105, 0) scale(${flipX}, 1) translate(-105, 0)`}>
        <g className={bodyAnimClass} style={{ filter: isDirty ? 'saturate(0.65) brightness(0.9)' : undefined }}>
          {/* Fluffy Animated Tail */}
          <g className="animate-cat-tail" style={{ transformOrigin: '60px 146px' }}>
            <path
              d="M62 146 C30 144, 14 114, 28 84 C34 70, 50 74, 45 90 C38 110, 46 126, 68 132 Z"
              fill={`url(#fur-${uid})`}
              stroke={meta.furDark}
              strokeWidth="1.5"
            />
            {meta.pattern === 'tabby' && (
              <g stroke={meta.stripeColor} strokeWidth="3.8" strokeLinecap="round" fill="none" opacity="0.82">
                <path d="M26 102 Q36 98 42 104" />
                <path d="M26 118 Q36 114 43 120" />
                <path d="M36 132 Q44 126 50 132" />
              </g>
            )}
            {meta.pattern === 'chocolate' && (
              <g stroke={meta.stripeColor} strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.5">
                <path d="M27 104 Q36 100 42 106" />
                <path d="M28 120 Q36 116 42 122" />
              </g>
            )}
            {meta.pattern === 'calico' && (
              <>
                <ellipse cx="32" cy="100" rx="9" ry="11" fill="#ea580c" opacity="0.94" />
                <ellipse cx="30" cy="122" rx="8" ry="9" fill="#1e1b24" opacity="0.92" />
              </>
            )}
            {/* Fluffy tail tip */}
            <circle cx="37" cy="83" r="7.5" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : meta.furLight} opacity="0.85" />
          </g>

          {/* Back Legs (animated swing when walking!) */}
          <g className={isWalking ? 'animate-cat-leg-b' : ''} style={{ transformOrigin: '68px 148px' }}>
            <ellipse cx="66" cy="166" rx="16" ry="12" fill={`url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="66" cy="171" rx="7" ry="4" fill={meta.pawPad} opacity="0.7" />
          </g>
          <g className={isWalking ? 'animate-cat-leg-a' : ''} style={{ transformOrigin: '142px 148px' }}>
            <ellipse cx="144" cy="166" rx="16" ry="12" fill={`url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="144" cy="171" rx="7" ry="4" fill={meta.pawPad} opacity="0.7" />
          </g>

          {/* Plump 3D Body */}
          <ellipse cx="105" cy="138" rx="49" ry="37" fill={`url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.6" />

          {/* Soft Belly Patch */}
          <ellipse cx="106" cy="144" rx="28" ry="25" fill={meta.bellyColor} opacity={meta.pattern === 'solid' ? 0.58 : 0.92} />

          {/* Fine Fur Chest Ruff Tufts */}
          <path
            d="M84 114 Q92 126 98 118 Q105 128 112 118 Q119 126 126 114"
            fill={meta.bellyColor}
            stroke={meta.furDark}
            strokeWidth="0.9"
            opacity="0.8"
          />

          {/* Detailed Body Fur Markings */}
          {meta.pattern === 'tabby' && (
            <g stroke={meta.stripeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.78">
              <path d="M64 124 Q74 128 80 124" />
              <path d="M62 138 Q72 142 79 138" />
              <path d="M66 151 Q76 154 82 150" />
              <path d="M130 124 Q140 128 148 124" />
              <path d="M132 138 Q142 142 150 138" />
            </g>
          )}
          {meta.pattern === 'blue' && (
            <g fill={meta.furLight} opacity="0.28">
              <ellipse cx="78" cy="130" rx="14" ry="8" />
              <ellipse cx="134" cy="132" rx="13" ry="7" />
            </g>
          )}
          {meta.pattern === 'calico' && (
            <>
              <path d="M60 126 C64 110, 84 114, 84 132 C78 142, 62 140, 60 126 Z" fill="#ea580c" opacity="0.94" />
              <path d="M128 120 C146 120, 152 142, 138 152 C126 146, 122 132, 128 120 Z" fill="#1e1b24" opacity="0.92" />
            </>
          )}
          {meta.pattern === 'chocolate' && (
            <g stroke={meta.stripeColor} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.45">
              <path d="M64 126 Q74 131 80 126" />
              <path d="M130 126 Q140 131 146 126" />
            </g>
          )}

          {/* Dirty smudge spots if unclean! */}
          {isDirty && (
            <g opacity="0.72">
              <ellipse cx="78" cy="138" rx="9" ry="6" fill="#57534e" />
              <circle cx="88" cy="146" r="4" fill="#44403c" />
              <ellipse cx="134" cy="146" rx="7" ry="5" fill="#57534e" />
            </g>
          )}

          {/* Front Paws (pink toe beans visible! Left paw raises when licking) */}
          <g
            className={isWalking ? 'animate-cat-leg-a' : ''}
            style={{ transformOrigin: '86px 150px' }}
            transform={action === 'lick' ? 'translate(10, -22) rotate(32 86 164)' : ''}
          >
            <ellipse cx="86" cy="168" rx="13.5" ry="11" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="86" cy="171" rx="5.5" ry="3.8" fill={meta.pawPad} opacity="0.9" />
            <circle cx="80" cy="165" r="2.2" fill={meta.pawPad} opacity="0.88" />
            <circle cx="86" cy="163.5" r="2.2" fill={meta.pawPad} opacity="0.88" />
            <circle cx="92" cy="165" r="2.2" fill={meta.pawPad} opacity="0.88" />
          </g>
          <g
            className={isWalking ? 'animate-cat-leg-b' : ''}
            style={{ transformOrigin: '124px 150px' }}
          >
            <ellipse cx="124" cy="168" rx="13.5" ry="11" fill={meta.pattern === 'tuxedo' ? '#f8fafc' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.3" />
            <ellipse cx="124" cy="171" rx="5.5" ry="3.8" fill={meta.pawPad} opacity="0.9" />
            <circle cx="118" cy="165" r="2.2" fill={meta.pawPad} opacity="0.88" />
            <circle cx="124" cy="163.5" r="2.2" fill={meta.pawPad} opacity="0.88" />
            <circle cx="130" cy="165" r="2.2" fill={meta.pawPad} opacity="0.88" />
          </g>

          {/* Accessory: Collar / Kalung */}
          {accessory === 'kalung' && (
            <g>
              <path d="M68 108 Q105 128 142 108" fill="none" stroke="#e11d48" strokeWidth="10" strokeLinecap="round" />
              <path d="M68 108 Q105 128 142 108" fill="none" stroke="#fda4af" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 6" />
              <circle cx="105" cy="123" r="10.5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.6" />
              <circle cx="102" cy="119.5" r="2.8" fill="#fef9c3" />
              <path d="M98 125 H112" stroke="#78350f" strokeWidth="1.6" />
              <circle cx="105" cy="127" r="2" fill="#78350f" />
            </g>
          )}

          {/* HEAD GROUP */}
          <g transform={isSad ? 'translate(0, 7)' : action === 'pet' ? 'translate(2, 2) rotate(3 105 80)' : ''}>
            {/* Left Ear */}
            <g className="animate-cat-ear-twitch" style={{ transformOrigin: '68px 46px' }} transform={isSad ? 'rotate(-18 68 50)' : ''}>
              <path d="M54 64 L48 22 C48 17, 55 16, 59 20 L86 44 Z" fill={meta.pattern === 'calico' ? '#ea580c' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M59 56 L55 29 L78 46 Z" fill={meta.earInner} opacity="0.92" />
              <path d="M59 50 Q66 48 70 52" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
            </g>
            {/* Right Ear */}
            <g transform={isSad ? 'rotate(18 142 50)' : ''}>
              <path d="M156 64 L162 22 C162 17, 155 16, 151 20 L124 44 Z" fill={meta.pattern === 'calico' ? '#1f1b24' : `url(#fur-${uid})`} stroke={meta.furDark} strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M151 56 L155 29 L132 46 Z" fill={meta.earInner} opacity="0.92" />
              <path d="M151 50 Q144 48 140 52" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
            </g>

            {/* Main Soft Round Cat Head */}
            <ellipse cx="105" cy="80" rx="56" ry="47" fill={`url(#head-${uid})`} stroke={meta.furDark} strokeWidth="1.6" />

            {/* Fluffy Cheek Tufts */}
            <path d="M50 82 Q38 84 44 96 Q51 98 58 94" fill={meta.furBase} stroke={meta.furDark} strokeWidth="1.2" />
            <path d="M160 82 Q172 84 166 96 Q159 98 152 94" fill={meta.furBase} stroke={meta.furDark} strokeWidth="1.2" />

            {/* Breed Forehead Patterns */}
            {meta.pattern === 'tabby' && (
              <g stroke={meta.stripeColor} strokeWidth="3.8" strokeLinecap="round" fill="none" opacity="0.88">
                <path d="M93 46 Q97 38 102 51" />
                <path d="M105 41 L105 53" />
                <path d="M117 46 Q113 38 108 51" />
                <path d="M56 71 L69 73" />
                <path d="M55 80 L67 80" />
                <path d="M154 71 L141 73" />
                <path d="M155 80 L143 80" />
              </g>
            )}
            {meta.pattern === 'calico' && (
              <>
                <ellipse cx="73" cy="54" rx="21" ry="16" fill="#ea580c" opacity="0.93" />
                <ellipse cx="141" cy="60" rx="18" ry="18" fill="#1f1b24" opacity="0.93" />
              </>
            )}
            {meta.pattern === 'tuxedo' && (
              <path d="M78 98 Q105 78 132 98 Q126 126 105 128 Q84 126 78 98 Z" fill="#f8fafc" />
            )}
            {meta.pattern === 'blue' && (
              <ellipse cx="105" cy="49" rx="28" ry="11" fill={meta.furLight} opacity="0.34" />
            )}
            {meta.pattern === 'chocolate' && (
              <g stroke={meta.stripeColor} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.52">
                <path d="M96 44 L98 53" />
                <path d="M105 42 L105 54" />
                <path d="M114 44 L112 53" />
              </g>
            )}

            {/* Dirty forehead smudge */}
            {isDirty && (
              <ellipse cx="132" cy="52" rx="9" ry="5" fill="#57534e" opacity="0.6" />
            )}

            {/* Soft Rosy Cheeks */}
            <ellipse cx="68" cy="91" rx="11" ry="6.2" fill="#fb7185" opacity={action === 'pet' || isHappy ? 0.56 : 0.3} />
            <ellipse cx="142" cy="91" rx="11" ry="6.2" fill="#fb7185" opacity={action === 'pet' || isHappy ? 0.56 : 0.3} />

            {/* Expressive Sparkling Cat Eyes */}
            {eyesClosed ? (
              <g fill="none" stroke="#1e1b4b" strokeWidth="3.6" strokeLinecap="round">
                {action === 'pet' ? (
                  <>
                    <path d="M68 80 Q79 69 90 80" />
                    <path d="M120 80 Q131 69 142 80" />
                  </>
                ) : (
                  <>
                    <path d="M68 78 Q79 88 90 78" />
                    <path d="M120 78 Q131 88 142 78" />
                  </>
                )}
              </g>
            ) : (
              <g>
                {/* Left Eye */}
                <ellipse cx="79" cy="77" rx="13.5" ry={isSleepy ? 8.5 : 14.5} fill={`url(#eye-${uid})`} stroke="#0f172a" strokeWidth="1.3" />
                <ellipse cx="79" cy="78.5" rx={isHappy ? 7.8 : 6} ry={isSleepy ? 5 : isHappy ? 10.5 : 9.8} fill="#090418" />
                <circle cx="74" cy="71" r="4.5" fill="#ffffff" />
                <circle cx="84.5" cy="83.5" r="2.2" fill="#ffffff" opacity="0.92" />
                {isHappy && <circle cx="78" cy="76" r="1.3" fill="#fef08a" opacity="0.9" />}
                {/* Right Eye */}
                <ellipse cx="131" cy="77" rx="13.5" ry={isSleepy ? 8.5 : 14.5} fill={`url(#eye-${uid})`} stroke="#0f172a" strokeWidth="1.3" />
                <ellipse cx="131" cy="78.5" rx={isHappy ? 7.8 : 6} ry={isSleepy ? 5 : isHappy ? 10.5 : 9.8} fill="#090418" />
                <circle cx="126" cy="71" r="4.5" fill="#ffffff" />
                <circle cx="136.5" cy="83.5" r="2.2" fill="#ffffff" opacity="0.92" />
                {isHappy && <circle cx="130" cy="76" r="1.3" fill="#fef08a" opacity="0.9" />}

                {/* Half-closed sleepy eyelids */}
                {isSleepy && (
                  <>
                    <path d="M65 73 Q79 67 93 73 L93 66 Q79 60 65 66 Z" fill={meta.furBase} />
                    <path d="M117 73 Q131 67 145 73 L145 66 Q131 60 117 66 Z" fill={meta.furBase} />
                  </>
                )}

                {/* Sad/pleading brows */}
                {isSad && (
                  <>
                    <path d="M66 64 Q76 71 88 68" stroke={meta.furDark} strokeWidth="3.6" strokeLinecap="round" fill="none" />
                    <path d="M144 64 Q134 71 122 68" stroke={meta.furDark} strokeWidth="3.6" strokeLinecap="round" fill="none" />
                    {/* Tiny glistening teardrop */}
                    <ellipse cx="70" cy="88" rx="2.4" ry="3.8" fill="#7dd3fc" opacity="0.88" />
                  </>
                )}
              </g>
            )}

            {/* Soft Muzzle Puff */}
            <ellipse cx="96" cy="94" rx="10.5" ry="8" fill={meta.bellyColor} opacity="0.88" />
            <ellipse cx="114" cy="94" rx="10.5" ry="8" fill={meta.bellyColor} opacity="0.88" />

            {/* Cute Glossy Triangular Pink Nose */}
            <path d="M98 87.5 Q105 83.5 112 87.5 Q107.5 94.5 105 95.5 Q102.5 94.5 98 87.5 Z" fill={meta.noseColor} />
            <ellipse cx="102.5" cy="86.8" rx="2.7" ry="1.2" fill="#ffffff" opacity="0.72" />

            {/* Expressive Mouth */}
            {action === 'yawn' ? (
              <g>
                <ellipse cx="105" cy="102" rx="10" ry="12" fill="#9f1239" />
                <ellipse cx="105" cy="108" rx="6" ry="4" fill="#fb7185" />
              </g>
            ) : action === 'eat' ? (
              <g>
                <ellipse cx="105" cy="100" rx="7" ry="5.5" fill="#be123c" />
                <ellipse cx="105" cy="102.5" rx="4.5" ry="2.6" fill="#fda4af" />
              </g>
            ) : action === 'lick' ? (
              <g>
                <path d="M91 96 Q98 103 105 96 Q112 103 119 96" fill="none" stroke="#451a03" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M107 98 Q115 104 114 96" fill="#fb7185" stroke="#be123c" strokeWidth="1" />
              </g>
            ) : isSad ? (
              <path d="M94 102 Q105 94 116 102" fill="none" stroke="#451a03" strokeWidth="2.7" strokeLinecap="round" />
            ) : (
              <path d="M91 96 Q98 103 105 96 Q112 103 119 96" fill="none" stroke="#451a03" strokeWidth="2.7" strokeLinecap="round" />
            )}

            {/* Delicate Whiskers */}
            <g stroke={meta.id === 'putih' ? '#94a3b8' : '#fef3c7'} strokeWidth="1.7" strokeLinecap="round" opacity="0.86">
              <line x1="66" y1="88" x2="32" y2="82" />
              <line x1="64" y1="94" x2="30" y2="95" />
              <line x1="66" y1="100" x2="37" y2="106" />
              <line x1="144" y1="88" x2="178" y2="82" />
              <line x1="146" y1="94" x2="180" y2="95" />
              <line x1="144" y1="100" x2="173" y2="106" />
            </g>

            {/* Accessory: Pita Pink */}
            {accessory === 'pita' && (
              <g transform="translate(139, 39) rotate(22)">
                <path d="M0 0 L-18 -11 L-16 11 Z" fill="#ec4899" stroke="#fce7f3" strokeWidth="1.5" />
                <path d="M0 0 L18 -11 L16 11 Z" fill="#ec4899" stroke="#fce7f3" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="5.5" fill="#fde047" stroke="#be185d" strokeWidth="1.3" />
              </g>
            )}

            {/* Accessory: Topi Rajut / Mini Top Hat */}
            {accessory === 'topi' && !foamHat && (
              <g transform="translate(105, 30) rotate(-8)">
                <ellipse cx="0" cy="8" rx="31" ry="7.5" fill="#312e81" stroke="#c4b5fd" strokeWidth="1.5" />
                <rect x="-20" y="-22" width="40" height="30" rx="8" fill="#4f46e5" stroke="#e0e7ff" strokeWidth="1.5" />
                <rect x="-20" y="-2" width="40" height="7" fill="#facc15" />
                <path d="M0 -15 L2.5 -9.5 L8 -9.5 L3.5 -6 L4.5 0 L0 -3.5 L-4.5 0 L-3.5 -6 L-8 -9.5 L-2.5 -9.5 Z" fill="#fef08a" />
              </g>
            )}

            {/* Accessory: Kacamata Lucu */}
            {accessory === 'kacamata' && (
              <g>
                <circle cx="79" cy="77" r="17.5" fill="#38bdf8" fillOpacity="0.22" stroke="#ec4899" strokeWidth="4.2" />
                <circle cx="131" cy="77" r="17.5" fill="#38bdf8" fillOpacity="0.22" stroke="#ec4899" strokeWidth="4.2" />
                <path d="M96.5 76 Q105 70 113.5 76" fill="none" stroke="#ec4899" strokeWidth="4.2" />
                <line x1="48" y1="73" x2="62" y2="76" stroke="#ec4899" strokeWidth="3.6" strokeLinecap="round" />
                <line x1="148" y1="76" x2="162" y2="73" stroke="#ec4899" strokeWidth="3.6" strokeLinecap="round" />
                <path d="M68 68 L79 79" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.58" />
                <path d="M120 68 L131 79" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.58" />
              </g>
            )}

            {/* Stacked Soap Foam Hat for Bath Scene */}
            {foamHat && (
              <g filter={`url(#soft-glow-${uid})`}>
                <circle cx="78" cy="36" r="16" fill={`url(#foam-${uid})`} stroke="#bae6fd" strokeWidth="1" />
                <circle cx="105" cy="24" r="22" fill={`url(#foam-${uid})`} stroke="#bae6fd" strokeWidth="1" />
                <circle cx="132" cy="35" r="16" fill={`url(#foam-${uid})`} stroke="#bae6fd" strokeWidth="1" />
                <circle cx="96" cy="14" r="11" fill="#ffffff" />
                <circle cx="116" cy="17" r="9.5" fill="#e0f2fe" />
                <circle cx="106" cy="6" r="7" fill="#ffffff" />
              </g>
            )}
          </g>
        </g>

        {/* Orbiting tiny flies when dirty! */}
        {isDirty && (
          <g transform="translate(105, 58)">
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
