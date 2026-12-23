import React, { useEffect, useId, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { CatBreedId } from '../types/pet';
import { catSoundEngine } from '../lib/catSound';
import { soundEngine } from '../lib/sound';
import { CatCharacter } from './CatCharacter';

interface PetBathOverlayProps {
  petName: string;
  breed: CatBreedId;
  accessory?: string | null;
  onComplete: () => void;
  onCancel: () => void;
}

interface FloatingBubble {
  id: number;
  x: number;
  y: number;
  size: number;
  popping?: boolean;
}

export const PetBathOverlay: React.FC<PetBathOverlayProps> = ({
  petName,
  breed,
  accessory,
  onComplete,
  onCancel,
}) => {
  const uid = useId().replace(/:/g, '');
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([]);
  const nextIdRef = useRef(1);
  const lastSoundRef = useRef(0);
  const scrubbingRef = useRef(false);

  // Ambient floating bubbles that players can pop with their finger!
  useEffect(() => {
    const seed: FloatingBubble[] = Array.from({ length: 5 }, (_, i) => ({
      id: nextIdRef.current++,
      x: 18 + i * 16,
      y: 24 + (i % 2) * 14,
      size: 24 + (i % 3) * 8,
    }));
    setBubbles(seed);
  }, []);

  const popBubble = (e: React.PointerEvent, bubbleId: number) => {
    e.stopPropagation();
    soundEngine.playClick();
    setBubbles((prev) =>
      prev.map((b) => (b.id === bubbleId ? { ...b, popping: true } : b))
    );
    window.setTimeout(() => {
      setBubbles((prev) => prev.filter((b) => b.id !== bubbleId));
    }, 260);
    if (!done) {
      setProgress((prev) => {
        const next = Math.min(100, prev + 2.5);
        if (next >= 100) {
          setDone(true);
          catSoundEngine.playTrill();
          window.setTimeout(onComplete, 1400);
        }
        return next;
      });
    }
  };

  const scrub = (clientX: number, clientY: number, rect: DOMRect) => {
    if (done) return;
    const now = Date.now();
    if (now - lastSoundRef.current > 240) {
      lastSoundRef.current = now;
      catSoundEngine.playSplash();
    }

    const relX = Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100));
    const relY = Math.max(12, Math.min(82, ((clientY - rect.top) / rect.height) * 100));
    const id = nextIdRef.current++;
    setBubbles((prev) => [
      ...prev.slice(-14),
      { id, x: relX, y: relY, size: 18 + (id % 4) * 7 },
    ]);

    setProgress((prev) => {
      const next = Math.min(100, prev + 3.4);
      if (next >= 100 && !done) {
        setDone(true);
        catSoundEngine.playTrill();
        window.setTimeout(onComplete, 1400);
      }
      return next;
    });
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/78 px-3 backdrop-blur-md">
      <div className="glass-3d animate-pop-in relative w-full max-w-sm rounded-3xl p-4 text-center sm:p-5">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Tutup mandi"
          className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="font-display text-xl font-bold text-cyan-200">
          {done ? `${petName} Wangi & Berkilau!` : `Mandiin ${petName}`}
        </h2>
        <p className="mt-0.5 text-xs text-purple-200/85">
          {done
            ? 'Bersih banget! Kucingmu goyangin badan~'
            : 'Gosok kucing atau pecahkan gelembung pakai jarimu!'}
        </p>

        {/* Progress Bar */}
        <div className="mt-3 flex items-center gap-2">
          <div className="h-3.5 flex-1 overflow-hidden rounded-full border border-cyan-300/45 bg-black/45 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-300 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="w-10 text-right font-display text-xs font-bold text-cyan-200 tabular-nums">
            {Math.round(progress)}%
          </span>
        </div>

        {/* Bathroom Scene with Real Clawfoot Tub & Faucet */}
        <div
          className="relative mx-auto mt-3 h-[300px] w-full touch-none select-none overflow-hidden rounded-3xl border-2 border-cyan-300/45 bg-gradient-to-b from-[#1e3a5f] via-[#155e75] to-[#0f3443]"
          onPointerDown={(e) => {
            scrubbingRef.current = true;
            scrub(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
          }}
          onPointerMove={(e) => {
            if (!scrubbingRef.current) return;
            scrub(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
          }}
          onPointerUp={() => {
            scrubbingRef.current = false;
          }}
          onPointerLeave={() => {
            scrubbingRef.current = false;
          }}
        >
          {/* Ceramic Tile Wall Pattern */}
          <svg viewBox="0 0 320 300" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id={`tile-${uid}`} width="32" height="32" patternUnits="userSpaceOnUse">
                <rect width="32" height="32" fill="none" stroke="#bae6fd" strokeOpacity="0.12" strokeWidth="1" />
              </pattern>
              <linearGradient id={`tubBody-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#e0f2fe" />
                <stop offset="100%" stopColor="#bae6fd" />
              </linearGradient>
              <linearGradient id={`faucet-${uid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="320" height="232" fill={`url(#tile-${uid})`} />
            {/* Bathroom Floor */}
            <rect x="0" y="232" width="320" height="68" fill="#0d2a3d" />
            <ellipse cx="160" cy="264" rx="130" ry="18" fill="#000000" opacity="0.38" />

            {/* Chrome Faucet & Running Water Arc (Right) */}
            <g transform="translate(262, 118)">
              <rect x="12" y="0" width="14" height="58" rx="4" fill={`url(#faucet-${uid})`} stroke="#64748b" strokeWidth="1" />
              <path d="M18 10 Q-10 -2 -14 26" fill="none" stroke={`url(#faucet-${uid})`} strokeWidth="9" strokeLinecap="round" />
              {/* Knobs */}
              <circle cx="8" cy="40" r="6" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.4" />
              <circle cx="28" cy="40" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
              {/* Flowing sparkling water stream */}
              {!done && (
                <path
                  d="M-14 26 Q-16 48 -14 68"
                  fill="none"
                  stroke="#7dd3fc"
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.82"
                  className="animate-water-ripple"
                />
              )}
            </g>

            {/* Clawfoot Tub Back Inner Lip */}
            <ellipse cx="158" cy="184" rx="116" ry="22" fill="#0284c7" stroke="#ffffff" strokeWidth="4" />
            {/* Rippling Water Surface inside tub */}
            <ellipse cx="158" cy="186" rx="106" ry="17" fill="#38bdf8" className="animate-water-ripple" />
          </svg>

          {/* Cat inside tub wearing stacked SOAP FOAM HAT! */}
          <div className="pointer-events-none relative z-10 flex h-full items-center justify-center pt-4">
            <CatCharacter
              breed={breed}
              accessory={accessory}
              action={done ? 'bath' : progress > 20 ? 'pet' : 'idle'}
              mood={done ? 'happy' : 'normal'}
              foamHat={progress > 8}
              size={168}
            />
          </div>

          {/* Clawfoot Tub Front Shell & Golden Legs */}
          <svg
            viewBox="0 0 320 300"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Ornate Golden Claw Feet */}
            <path d="M68 250 Q56 262 66 268 L84 268 Q82 256 78 248 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.4" />
            <path d="M248 250 Q260 262 250 268 L232 268 Q234 256 238 248 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.4" />

            {/* Front Curved Porcelain Tub Body */}
            <path
              d="M42 184 Q40 256 108 258 L208 258 Q276 256 274 184 Z"
              fill={`url(#tubBody-${uid})`}
              stroke="#93c5fd"
              strokeWidth="2.5"
            />
            {/* Thick Rounded Porcelain Rim */}
            <rect x="34" y="176" width="248" height="16" rx="8" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
            {/* Decorative highlight curve */}
            <path d="M66 212 Q100 242 180 244" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />

            {/* Fluffy Foam Billows sitting along rim */}
            <g fill="#ffffff" opacity="0.96">
              <circle cx="72" cy="178" r="16" />
              <circle cx="96" cy="174" r="19" />
              <circle cx="122" cy="179" r="15" />
              <circle cx="192" cy="178" r="16" />
              <circle cx="218" cy="173" r="18" />
              <circle cx="244" cy="178" r="15" />
            </g>
            {/* Rubber Duck */}
            <g transform="translate(232, 160)">
              <ellipse cx="0" cy="4" rx="11" ry="8" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
              <circle cx="-6" cy="-5" r="7" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
              <polygon points="-12,-5 -17,-3 -12,-1" fill="#f97316" />
              <circle cx="-8" cy="-7" r="1.3" fill="#0f172a" />
            </g>
          </svg>

          {/* Interactive Tap-to-Pop Soap Bubbles */}
          {bubbles.map((b) => (
            <button
              key={b.id}
              type="button"
              onPointerDown={(e) => popBubble(e, b.id)}
              aria-label="Pecahkan gelembung"
              className={`absolute z-30 cursor-pointer rounded-full border border-white/90 bg-white/35 shadow-[inset_0_3px_6px_rgba(255,255,255,0.95),0_0_10px_rgba(125,211,252,0.5)] ${
                b.popping ? 'animate-bubble-pop' : 'animate-float-slow'
              }`}
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: b.size,
                height: b.size,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <span className="absolute left-[22%] top-[20%] h-[24%] w-[24%] rounded-full bg-white/90" />
            </button>
          ))}

          {done && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
              <Sparkles className="h-16 w-16 animate-pulse text-yellow-200 drop-shadow-[0_0_18px_rgba(253,224,71,0.95)]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
