import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { PetActionKind, PetDoc } from '../types/pet';
import { CatCharacter } from './CatCharacter';
import { AppleEmoji } from './AppleEmoji';

type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

interface RoomWaypoint {
  id: string;
  xPct: number; // % from left
  bottomPct: number; // % from bottom
  scale: number;
  label?: string;
}

const WAYPOINTS: Record<string, RoomWaypoint> = {
  center_rug: { id: 'center_rug', xPct: 50, bottomPct: 16, scale: 1.0 },
  window_spot: { id: 'window_spot', xPct: 37, bottomPct: 31, scale: 0.8 },
  cat_tree: { id: 'cat_tree', xPct: 17, bottomPct: 43, scale: 0.72 },
  sofa: { id: 'sofa', xPct: 60, bottomPct: 34, scale: 0.78 },
  bed: { id: 'bed', xPct: 81, bottomPct: 20, scale: 0.86 },
  yarn_ball: { id: 'yarn_ball', xPct: 67, bottomPct: 12, scale: 0.94 },
  food_bowl: { id: 'food_bowl', xPct: 28, bottomPct: 11, scale: 0.95 },
};

const WANDER_SPOTS = ['center_rug', 'window_spot', 'cat_tree', 'sofa', 'bed', 'yarn_ball'] as const;

interface PetRoomSceneProps {
  pet: PetDoc;
  liveStats: { hunger: number; happiness: number; cleanliness: number; energy: number };
  mood: 'happy' | 'normal' | 'sad' | 'sleepy';
  displayAction: PetActionKind;
  eatingFoodEmoji: string | null;
  foodBowlLevel: number; // 0..100 visible food level inside 3D bowl
  toastText: string | null;
  hearts: Array<{ id: number; x: number; y?: number }>;
  onTapCat: () => void;
  onStartledCat?: () => void;
  onPetHoldStart?: () => void;
  onPetHoldEnd?: () => void;
  children?: React.ReactNode;
}

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 16) return 'day';
  if (hour >= 16 && hour < 19) return 'evening';
  return 'night';
}

const ROOM_PALETTES: Record<
  TimeOfDay,
  {
    wallTop: string;
    wallMid: string;
    wallLow: string;
    pawTint: string;
    floorTop: string;
    floorBot: string;
    plankLine: string;
    skyTop: string;
    skyMid: string;
    skyBot: string;
    rayColor: string;
    rayOpacity: number;
    ambientTint: string;
    curtainMain: string;
    curtainShadow: string;
    lampOn: boolean;
  }
> = {
  morning: {
    wallTop: '#5b4269',
    wallMid: '#6f4e70',
    wallLow: '#4f3854',
    pawTint: '#fde68a',
    floorTop: '#9c6644',
    floorBot: '#5c3824',
    plankLine: '#402415',
    skyTop: '#7dd3fc',
    skyMid: '#fed7aa',
    skyBot: '#fef3c7',
    rayColor: '#fde68a',
    rayOpacity: 0.22,
    ambientTint: 'rgba(255, 226, 173, 0.08)',
    curtainMain: '#f9a8d4',
    curtainShadow: '#be185d',
    lampOn: false,
  },
  day: {
    wallTop: '#4c467a',
    wallMid: '#5a528c',
    wallLow: '#413b69',
    pawTint: '#e9d5ff',
    floorTop: '#a47148',
    floorBot: '#5e3c25',
    plankLine: '#3d2415',
    skyTop: '#38bdf8',
    skyMid: '#bae6fd',
    skyBot: '#ecfeff',
    rayColor: '#ffffff',
    rayOpacity: 0.17,
    ambientTint: 'rgba(255, 255, 255, 0.03)',
    curtainMain: '#e9d5ff',
    curtainShadow: '#9333ea',
    lampOn: false,
  },
  evening: {
    wallTop: '#4a3154',
    wallMid: '#5e3b52',
    wallLow: '#3a2538',
    pawTint: '#fdba74',
    floorTop: '#8b5539',
    floorBot: '#4c2b1b',
    plankLine: '#311a0f',
    skyTop: '#4338ca',
    skyMid: '#f472b6',
    skyBot: '#fdba74',
    rayColor: '#fb923c',
    rayOpacity: 0.22,
    ambientTint: 'rgba(251, 146, 60, 0.1)',
    curtainMain: '#fbcfe8',
    curtainShadow: '#9d174d',
    lampOn: true,
  },
  night: {
    wallTop: '#1f183d',
    wallMid: '#281f4c',
    wallLow: '#1a1333',
    pawTint: '#818cf8',
    floorTop: '#4e3328',
    floorBot: '#291a16',
    plankLine: '#1a0f0d',
    skyTop: '#05041a',
    skyMid: '#13113c',
    skyBot: '#2e1d5e',
    rayColor: '#a5b4fc',
    rayOpacity: 0.1,
    ambientTint: 'rgba(15, 10, 48, 0.24)',
    curtainMain: '#7e22ce',
    curtainShadow: '#3b0764',
    lampOn: true,
  },
};

export const PetRoomScene: React.FC<PetRoomSceneProps> = ({
  pet,
  liveStats,
  mood,
  displayAction,
  eatingFoodEmoji,
  foodBowlLevel,
  toastText,
  hearts,
  onTapCat,
  onStartledCat,
  onPetHoldStart,
  onPetHoldEnd,
  children,
}) => {
  const uid = useId().replace(/:/g, '');
  const now = new Date();
  const timeOfDay = getTimeOfDay(now.getHours());
  const pal = ROOM_PALETTES[timeOfDay];

  // Clock hand angles for real analog wall clock
  const hourAngle = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
  const minAngle = now.getMinutes() * 6;

  // Parallax + Look-at finger tracking (-1..1)
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [curiousTilt, setCuriousTilt] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const lastTapAtRef = useRef(0);

  // Autonomous roaming state
  const [spotId, setSpotId] = useState<string>('center_rug');
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [isWalking, setIsWalking] = useState(false);
  const [sleepSpinning, setSleepSpinning] = useState(false);
  const [speechBubble, setSpeechBubble] = useState<string>('Meong~');

  const currentSpot = WAYPOINTS[spotId] ?? WAYPOINTS.center_rug;
  const isDirty = liveStats.cleanliness < 35;

  // Update cat target immediately for explicit care actions
  useEffect(() => {
    if (pet.isSleeping) {
      if (spotId !== 'bed') {
        setFacing(WAYPOINTS.bed.xPct < currentSpot.xPct ? 'left' : 'right');
        setIsWalking(true);
        setSpotId('bed');
        setSleepSpinning(false);
        const t = window.setTimeout(() => {
          setIsWalking(false);
          setSleepSpinning(true);
          window.setTimeout(() => setSleepSpinning(false), 650);
        }, 1200);
        return () => window.clearTimeout(t);
      }
      setIsWalking(false);
      return;
    }

    if (displayAction === 'eat' || eatingFoodEmoji) {
      if (spotId !== 'food_bowl') {
        setFacing(WAYPOINTS.food_bowl.xPct < currentSpot.xPct ? 'left' : 'right');
        setIsWalking(true);
        setSpotId('food_bowl');
        const t = window.setTimeout(() => setIsWalking(false), 900);
        return () => window.clearTimeout(t);
      }
      return;
    }

    if (displayAction === 'play') {
      setFacing(WAYPOINTS.yarn_ball.xPct < currentSpot.xPct ? 'left' : 'right');
      setSpotId('yarn_ball');
      return;
    }
  }, [pet.isSleeping, displayAction, eatingFoodEmoji]);

  // Autonomous gentle roaming when idle & awake
  useEffect(() => {
    if (pet.isSleeping || displayAction !== 'idle' || eatingFoodEmoji) return;
    const t = window.setInterval(() => {
      // Slightly prefer food bowl when hungry
      const pool =
        liveStats.hunger < 38
          ? ['food_bowl', 'food_bowl', 'center_rug', 'window_spot']
          : [...WANDER_SPOTS];
      const candidates = pool.filter((id) => id !== spotId);
      const nextId = candidates[Math.floor(Math.random() * candidates.length)] ?? 'center_rug';
      const nextWp = WAYPOINTS[nextId];
      setFacing(nextWp.xPct < currentSpot.xPct ? 'left' : 'right');
      setIsWalking(true);
      setSpotId(nextId);
      window.setTimeout(() => setIsWalking(false), 1600);
    }, 6800);
    return () => window.clearInterval(t);
  }, [pet.isSleeping, displayAction, eatingFoodEmoji, spotId, liveStats.hunger, currentSpot.xPct]);

  // Rotating cute speech bubbles reflecting status & pet name
  useEffect(() => {
    const pickLine = () => {
      if (pet.isSleeping) return 'Zzz... mimpi ikan~';
      if (displayAction === 'eat') return 'Nyam nyam! Enak banget!';
      if (displayAction === 'pet') return `Purrr~ ${pet.name} sayang!`;
      if (displayAction === 'bath') return 'Wangi & seger!';
      if (displayAction === 'play' || displayAction === 'stalk') return 'Hup! Mau menerkam!';
      if (displayAction === 'startled') return 'Mrrp! Kaget tau!';
      if (displayAction === 'stretch') return 'Ngg... enak banget~';
      if (displayAction === 'scratch') return 'Gatel dikit telinganya~';
      if (liveStats.hunger < 30) return `Laper nih... kasih ${pet.name} makan`;
      if (liveStats.cleanliness < 35) return `${pet.name} lengket, mandiin dong~`;
      if (liveStats.energy < 25) return 'Hoammm... ngantuk banget';
      if (liveStats.happiness < 35) return `Bosen... main sama ${pet.name} yuk`;
      if (spotId === 'window_spot') return 'Burungnya lucu ya di luar!';
      if (spotId === 'cat_tree') return `${pet.name} paling tinggi!`;
      if (spotId === 'yarn_ball') return 'Hup! Bola benang kena!';
      const idleLines = [
        'Meong~',
        `${pet.name} senang!`,
        `Elus ${pet.name} dong~`,
        'Nyaman banget di sini!',
        'Miau! Lagi apa kamu?',
      ];
      return idleLines[Math.floor(Math.random() * idleLines.length)];
    };

    setSpeechBubble(pickLine());
    const t = window.setInterval(() => {
      setSpeechBubble(pickLine());
    }, 5200);
    return () => window.clearInterval(t);
  }, [pet.name, pet.isSleeping, displayAction, liveStats.hunger, liveStats.cleanliness, liveStats.energy, liveStats.happiness, spotId]);

  // Ambient floating dust motes (deterministic positions)
  const dustMotes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: 16 + ((i * 19) % 68),
        top: 18 + ((i * 23) % 60),
        size: 2.5 + (i % 3) * 1.6,
        dur: 5.5 + (i % 4) * 1.7,
        delay: -(i * 0.9),
      })),
    []
  );

  // Parallax layer shift helpers
  const pBack = `translate3d(${parallax.x * -7}px, ${parallax.y * -4}px, 0)`;
  const pMid = `translate3d(${parallax.x * -14}px, ${parallax.y * -7}px, 0)`;
  const pFront = `translate3d(${parallax.x * -24}px, ${parallax.y * -10}px, 0)`;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));
    setParallax({ x: clampedX, y: clampedY });
  };

  const handlePointerLeave = () => {
    dragStartRef.current = null;
    setParallax({ x: 0, y: 0 });
  };

  const showYarnBounce = spotId === 'yarn_ball' && !pet.isSleeping;
  const hasLushPlant = pet.activeDecor.includes('tanaman');
  const hasCloudRug = pet.activeDecor.includes('karpet');
  const hasExtraScratcher = pet.activeDecor.includes('garukan');
  const hasFairyLights = pet.activeDecor.includes('lampu');

  return (
    <div
      className="relative flex w-full flex-1 flex-col overflow-hidden rounded-[28px] border border-purple-200/30 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)] select-none"
      style={{ minHeight: 'min(62dvh, 510px)' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerUp={() => {
        dragStartRef.current = null;
      }}
    >
      {/* LAYER 1: BACK WALL, WALLPAPER, WINDOW, CLOCK, SHELF (slowest parallax) */}
      <div
        className="pointer-events-none absolute -inset-4 transition-transform duration-300 ease-out"
        style={{ transform: pBack }}
      >
        <svg viewBox="0 0 420 520" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.wallTop} />
              <stop offset="55%" stopColor={pal.wallMid} />
              <stop offset="100%" stopColor={pal.wallLow} />
            </linearGradient>
            <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.skyTop} />
              <stop offset="55%" stopColor={pal.skyMid} />
              <stop offset="100%" stopColor={pal.skyBot} />
            </linearGradient>
            <linearGradient id={`floor-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.floorTop} />
              <stop offset="100%" stopColor={pal.floorBot} />
            </linearGradient>
            <radialGradient id={`lampGlow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity={pet.isSleeping ? '0.28' : pal.lampOn ? '0.68' : '0.22'} />
              <stop offset="45%" stopColor="#fbbf24" stopOpacity={pet.isSleeping ? '0.1' : pal.lampOn ? '0.24' : '0.06'} />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
            {/* Subtle Paw-Print Wallpaper Pattern */}
            <pattern id={`pawWall-${uid}`} width="44" height="44" patternUnits="userSpaceOnUse">
              <g fill={pal.pawTint} opacity="0.065">
                <circle cx="14" cy="18" r="3.2" />
                <circle cx="10" cy="13" r="1.4" />
                <circle cx="14" cy="11.5" r="1.4" />
                <circle cx="18" cy="13" r="1.4" />
                <circle cx="34" cy="37" r="2.8" />
                <circle cx="30.5" cy="32.5" r="1.2" />
                <circle cx="34" cy="31.2" r="1.2" />
                <circle cx="37.5" cy="32.5" r="1.2" />
              </g>
            </pattern>
            <clipPath id={`winClip-${uid}`}>
              <rect x="108" y="88" width="138" height="148" rx="12" />
            </clipPath>
          </defs>

          {/* Back wall */}
          <rect x="0" y="0" width="420" height="335" fill={`url(#wall-${uid})`} />
          <rect x="0" y="0" width="420" height="335" fill={`url(#pawWall-${uid})`} />

          {/* Perspective left & right side walls for real 3D room depth */}
          <polygon points="0,0 44,44 44,330 0,378" fill="#000000" opacity="0.16" />
          <polygon points="420,0 376,44 376,330 420,378" fill="#000000" opacity="0.16" />
          <line x1="44" y1="44" x2="44" y2="330" stroke="#000000" strokeOpacity="0.22" strokeWidth="2" />
          <line x1="376" y1="44" x2="376" y2="330" stroke="#000000" strokeOpacity="0.22" strokeWidth="2" />

          {/* Soft ceiling cornice shadow */}
          <rect x="0" y="0" width="420" height="32" fill="#000000" opacity="0.16" />

          {/* Baseboard Molding */}
          <rect x="0" y="318" width="420" height="18" fill="#3b261d" />
          <rect x="0" y="316" width="420" height="4" fill="#d6b496" opacity="0.35" />

          {/* Textured Wooden Plank Floor with perspective */}
          <polygon points="0,335 420,335 420,520 0,520" fill={`url(#floor-${uid})`} />
          <g stroke={pal.plankLine} strokeOpacity="0.48" strokeWidth="1.5">
            {/* Perspective radiating plank seams */}
            <line x1="60" y1="335" x2="-40" y2="520" />
            <line x1="120" y1="335" x2="50" y2="520" />
            <line x1="180" y1="335" x2="145" y2="520" />
            <line x1="240" y1="335" x2="265" y2="520" />
            <line x1="300" y1="335" x2="380" y2="520" />
            <line x1="360" y1="335" x2="480" y2="520" />
            {/* Horizontal board joints */}
            <line x1="0" y1="366" x2="420" y2="366" strokeOpacity="0.26" />
            <line x1="0" y1="406" x2="420" y2="406" strokeOpacity="0.28" />
            <line x1="0" y1="454" x2="420" y2="454" strokeOpacity="0.3" />
          </g>
          {/* Subtle wood sheen */}
          <ellipse cx="210" cy="400" rx="185" ry="60" fill="#fde68a" opacity="0.06" />

          {/* LARGE DETAILED WINDOW */}
          <g>
            {/* Outer window shadow */}
            <rect x="103" y="84" width="148" height="160" rx="14" fill="#000000" opacity="0.28" />
            {/* Sky inside window */}
            <g clipPath={`url(#winClip-${uid})`}>
              <rect x="108" y="88" width="138" height="148" fill={`url(#sky-${uid})`} />

              {timeOfDay === 'night' ? (
                <>
                  {/* Crescent Moon */}
                  <circle cx="206" cy="122" r="18" fill="#fef08a" opacity="0.95" />
                  <circle cx="214" cy="116" r="16" fill={pal.skyTop} />
                  {/* Twinkling Stars */}
                  <circle cx="132" cy="112" r="2.2" fill="#ffffff" className="animate-twinkle" />
                  <circle cx="164" cy="106" r="1.6" fill="#fef08a" className="animate-twinkle" style={{ animationDelay: '0.8s' }} />
                  <circle cx="148" cy="144" r="1.8" fill="#ffffff" className="animate-twinkle" style={{ animationDelay: '1.5s' }} />
                  <circle cx="222" cy="158" r="1.4" fill="#ffffff" className="animate-twinkle" style={{ animationDelay: '0.4s' }} />
                </>
              ) : (
                <>
                  {/* Soft Glowing Sun */}
                  <circle cx="205" cy="126" r="32" fill="#fde047" opacity="0.24" />
                  <circle cx="205" cy="126" r="18" fill="#fef08a" opacity="0.95" />
                  {/* Drifting Clouds */}
                  <g className="animate-cloud-drift" opacity="0.88">
                    <ellipse cx="144" cy="138" rx="22" ry="10" fill="#ffffff" />
                    <ellipse cx="162" cy="136" rx="16" ry="9" fill="#ffffff" />
                    <ellipse cx="152" cy="129" rx="12" ry="8" fill="#ffffff" />
                  </g>
                  <g className="animate-cloud-drift" style={{ animationDelay: '-11s', animationDuration: '29s' }} opacity="0.65">
                    <ellipse cx="195" cy="166" rx="20" ry="8" fill="#ffffff" />
                    <ellipse cx="184" cy="160" rx="12" ry="7" fill="#ffffff" />
                  </g>
                </>
              )}

              {/* Distant cozy hills / skyline */}
              <path d="M98 238 Q138 194 182 218 Q214 198 258 238 Z" fill={timeOfDay === 'night' ? '#1e1b4b' : '#93c5fd'} opacity="0.6" />
              <path d="M96 244 Q152 212 200 228 Q230 218 258 244 Z" fill={timeOfDay === 'night' ? '#12102c' : '#64748b'} opacity="0.52" />
              {/* Tiny glowing house lights at night */}
              {timeOfDay === 'night' && (
                <g fill="#fde047" opacity="0.85">
                  <rect x="132" y="218" width="4" height="4" rx="1" />
                  <rect x="140" y="220" width="3" height="3" rx="0.5" />
                  <rect x="196" y="224" width="4" height="4" rx="1" />
                  <rect x="218" y="220" width="3" height="4" rx="0.5" />
                </g>
              )}
            </g>

            {/* Wooden Window Frame & Mullions */}
            <rect x="108" y="88" width="138" height="148" rx="12" fill="none" stroke="#f5e6d3" strokeWidth="8" />
            <rect x="108" y="88" width="138" height="148" rx="12" fill="none" stroke="#9a7b63" strokeWidth="2" />
            <line x1="177" y1="88" x2="177" y2="236" stroke="#f5e6d3" strokeWidth="6" />
            <line x1="108" y1="162" x2="246" y2="162" stroke="#f5e6d3" strokeWidth="6" />
            {/* Deep Window Sill */}
            <rect x="96" y="232" width="162" height="12" rx="4" fill="#f5e6d3" stroke="#9a7b63" strokeWidth="1.5" />

            {/* Soft Pleated Curtains */}
            <rect x="86" y="80" width="182" height="6" rx="3" fill="#b48a6b" />
            <path d="M90 86 Q116 142 104 246 L86 246 Q88 158 90 86 Z" fill={pal.curtainMain} opacity="0.92" />
            <path d="M96 86 Q112 142 96 246" stroke={pal.curtainShadow} strokeWidth="2" opacity="0.35" fill="none" />
            <path d="M264 86 Q238 142 250 246 L268 246 Q266 158 264 86 Z" fill={pal.curtainMain} opacity="0.92" />
            <path d="M258 86 Q242 142 258 246" stroke={pal.curtainShadow} strokeWidth="2" opacity="0.35" fill="none" />

            {/* Slanted Diagonal Sunbeam/Moonbeam hitting floor */}
            <polygon
              points="114,236 242,236 334,476 74,476"
              fill={pal.rayColor}
              opacity={pet.isSleeping ? pal.rayOpacity * 0.35 : pal.rayOpacity}
            />
          </g>

          {/* WORKING ANALOG WALL CLOCK */}
          <g transform="translate(310, 128)">
            <circle cx="0" cy="3" r="24" fill="#000000" opacity="0.22" />
            <circle cx="0" cy="0" r="24" fill="#f5e6d3" stroke="#9a7b63" strokeWidth="3.5" />
            <circle cx="0" cy="0" r="19" fill="#fffdf9" />
            {/* Ticks */}
            <line x1="0" y1="-16" x2="0" y2="-13" stroke="#475569" strokeWidth="2" />
            <line x1="0" y1="16" x2="0" y2="13" stroke="#475569" strokeWidth="2" />
            <line x1="-16" y1="0" x2="-13" y2="0" stroke="#475569" strokeWidth="2" />
            <line x1="16" y1="0" x2="13" y2="0" stroke="#475569" strokeWidth="2" />
            {/* Hour Hand */}
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-10"
              stroke="#1e293b"
              strokeWidth="2.6"
              strokeLinecap="round"
              transform={`rotate(${hourAngle})`}
            />
            {/* Minute Hand */}
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-14"
              stroke="#ec4899"
              strokeWidth="1.8"
              strokeLinecap="round"
              transform={`rotate(${minAngle})`}
            />
            <circle cx="0" cy="0" r="2.6" fill="#334155" />
          </g>

          {/* Glowing Wall Stars */}
          <g fill="#fef08a" opacity="0.88">
            <path d="M72 130 L74 136 L80 136 L75 140 L77 146 L72 142 L67 146 L69 140 L64 136 L70 136 Z" className="animate-twinkle" />
            <path d="M352 104 L353.5 108 L358 108 L354.5 111 L356 115 L352 112.5 L348 115 L349.5 111 L346 108 L350.5 108 Z" className="animate-twinkle" style={{ animationDelay: '1.1s' }} />
            <path d="M276 82 L277 85 L280 85 L278 87 L279 90 L276 88 L273 90 L274 87 L272 85 L275 85 Z" className="animate-twinkle" style={{ animationDelay: '0.5s' }} />
          </g>

          {/* Floating Wooden Wall Shelf with Photos & Tiny Toys */}
          <g transform="translate(274, 188)">
            {/* Shadow */}
            <rect x="2" y="16" width="90" height="8" rx="3" fill="#000000" opacity="0.22" />
            {/* Shelf Board */}
            <rect x="0" y="10" width="92" height="9" rx="3" fill="#a47148" stroke="#6c4529" strokeWidth="1.2" />
            {/* Framed Mini Cat Photo */}
            <rect x="8" y="-20" width="26" height="30" rx="3" fill="#fef3c7" stroke="#7c5335" strokeWidth="2.5" />
            <circle cx="21" cy="-6" r="6" fill="#f59e42" />
            <polygon points="16,-10 17,-16 21,-11" fill="#f59e42" />
            <polygon points="26,-10 25,-16 21,-11" fill="#f59e42" />
            {/* Tiny Succulent */}
            <rect x="44" y="-2" width="14" height="12" rx="2" fill="#e07a5f" />
            <ellipse cx="47" cy="-5" rx="5" ry="7" fill="#34d399" transform="rotate(-20 47 -5)" />
            <ellipse cx="55" cy="-5" rx="5" ry="7" fill="#10b981" transform="rotate(20 55 -5)" />
            {/* Little Books */}
            <rect x="65" y="-12" width="7" height="22" rx="1.5" fill="#ec4899" />
            <rect x="73" y="-16" width="8" height="26" rx="1.5" fill="#38bdf8" />
          </g>

          {/* Optional Fairy Lights string (Shop Decor!) */}
          {hasFairyLights && (
            <g>
              <path d="M24 58 Q115 92 210 64 Q305 92 396 58" fill="none" stroke="#fde68a" strokeWidth="1.4" opacity="0.6" />
              {[48, 86, 128, 170, 210, 250, 292, 334, 372].map((cx, i) => {
                const cy = i % 2 === 0 ? 70 : 79;
                return (
                  <g key={cx}>
                    <circle cx={cx} cy={cy} r="9" fill="#fde047" opacity="0.24" className="animate-fairy-glow" style={{ animationDelay: `${i * 0.22}s` }} />
                    <circle cx={cx} cy={cy} r="3.8" fill="#fef08a" />
                  </g>
                );
              })}
            </g>
          )}

          {/* Floor Lamp Glow (cast on wall & floor) */}
          <circle cx="352" cy="252" r="95" fill={`url(#lampGlow-${uid})`} />
        </svg>
      </div>

      {/* LAYER 2: MID FURNITURE (Cat tree, Mini sofa, Lamp, Plant, Donut bed, Rug) */}
      <div
        className="pointer-events-none absolute -inset-2 transition-transform duration-300 ease-out"
        style={{ transform: pMid }}
      >
        <svg viewBox="0 0 420 520" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          {/* MULTI-TIER CAT TREE (LEFT) */}
          <g transform="translate(18, 178)">
            <ellipse cx="48" cy="186" rx="46" ry="11" fill="#000000" opacity="0.32" />
            {/* Base */}
            <rect x="6" y="170" width="84" height="16" rx="6" fill="#d6c2b0" stroke="#7c5e49" strokeWidth="1.5" />
            {/* Sisal Posts */}
            <rect x="20" y="92" width="12" height="80" rx="3" fill="#c9a273" stroke="#8c6239" strokeWidth="1.2" />
            <rect x="64" y="48" width="12" height="124" rx="3" fill="#c9a273" stroke="#8c6239" strokeWidth="1.2" />
            {/* Sisal rope lines */}
            <g stroke="#9b7245" strokeWidth="1" opacity="0.7">
              <line x1="20" y1="108" x2="32" y2="108" />
              <line x1="20" y1="120" x2="32" y2="120" />
              <line x1="20" y1="132" x2="32" y2="132" />
              <line x1="64" y1="68" x2="76" y2="68" />
              <line x1="64" y1="80" x2="76" y2="80" />
              <line x1="64" y1="92" x2="76" y2="92" />
            </g>
            {/* Hideout Cubby Box */}
            <rect x="8" y="122" width="54" height="44" rx="8" fill="#e9d8ca" stroke="#8c6d56" strokeWidth="1.4" />
            <ellipse cx="35" cy="146" rx="14" ry="16" fill="#3b261d" />
            {/* Middle Plush Platform */}
            <ellipse cx="44" cy="92" rx="38" ry="10" fill="#f3e5d8" stroke="#8c6d56" strokeWidth="1.4" />
            {/* Top Lounge Platform */}
            <ellipse cx="66" cy="48" rx="34" ry="11" fill="#fde68a" stroke="#b45309" strokeWidth="1.3" opacity="0.92" />
            <ellipse cx="66" cy="46" rx="28" ry="7" fill="#fff7ed" opacity="0.9" />
            {/* Dangling Pom-Pom */}
            <line x1="50" y1="54" x2="50" y2="80" stroke="#f5f5f4" strokeWidth="1.3" />
            <circle cx="50" cy="82" r="5.5" fill="#f472b6" />
          </g>

          {/* COZY MINI SOFA (CENTER-RIGHT BACK) */}
          <g transform="translate(178, 286)">
            <ellipse cx="70" cy="64" rx="70" ry="12" fill="#000000" opacity="0.28" />
            {/* Wooden legs */}
            <rect x="14" y="54" width="7" height="10" rx="2" fill="#5c3824" />
            <rect x="119" y="54" width="7" height="10" rx="2" fill="#5c3824" />
            {/* Backrest */}
            <rect x="8" y="0" width="124" height="40" rx="14" fill="#c084fc" stroke="#6b21a8" strokeWidth="1.5" />
            {/* Armrests */}
            <rect x="2" y="18" width="22" height="36" rx="10" fill="#a855f7" stroke="#581c87" strokeWidth="1.4" />
            <rect x="116" y="18" width="22" height="36" rx="10" fill="#a855f7" stroke="#581c87" strokeWidth="1.4" />
            {/* Seat Cushion */}
            <rect x="18" y="28" width="104" height="28" rx="9" fill="#d8b4fe" stroke="#7e22ce" strokeWidth="1.4" />
            {/* Plush Throw Pillow */}
            <rect x="24" y="12" width="24" height="22" rx="7" fill="#fbcfe8" transform="rotate(-10 36 23)" stroke="#be185d" strokeWidth="1.1" />
            <rect x="96" y="14" width="22" height="20" rx="7" fill="#fde68a" transform="rotate(12 107 24)" stroke="#b45309" strokeWidth="1.1" />
          </g>

          {/* STANDING FLOOR LAMP (RIGHT BACK) */}
          <g transform="translate(332, 224)">
            <ellipse cx="20" cy="126" rx="20" ry="6" fill="#000000" opacity="0.32" />
            {/* Base & Pole */}
            <ellipse cx="20" cy="124" rx="15" ry="5" fill="#d97706" />
            <rect x="18" y="34" width="4" height="90" fill="#f59e0b" />
            {/* Lampshade */}
            <polygon points="4,36 36,36 30,6 10,6" fill={pal.lampOn ? '#fef3c7' : '#f5ebe0'} stroke="#d97706" strokeWidth="1.6" />
            {/* Warm inner bulb shimmer */}
            <ellipse cx="20" cy="36" rx="15" ry="4" fill="#fde047" opacity={pet.isSleeping ? '0.35' : pal.lampOn ? '0.92' : '0.45'} />
          </g>

          {/* POTTED PLANT (extra lush if 'tanaman' decor owned & active!) */}
          <g transform="translate(106, 266)">
            <ellipse cx="18" cy="70" rx="16" ry="5" fill="#000000" opacity="0.28" />
            {/* Terracotta Pot */}
            <polygon points="6,46 30,46 26,69 10,69" fill="#ea7a5b" stroke="#9a3412" strokeWidth="1.2" />
            <rect x="4" y="42" width="28" height="7" rx="2.5" fill="#f4977b" stroke="#9a3412" strokeWidth="1.2" />
            {/* Lush Leaves */}
            <path d="M18 44 Q4 26 8 10 Q20 18 18 44 Z" fill="#10b981" />
            <path d="M18 44 Q32 24 28 8 Q18 18 18 44 Z" fill="#34d399" />
            <path d="M18 44 Q18 18 18 2 Q26 16 18 44 Z" fill="#059669" />
            {hasLushPlant && (
              <>
                <path d="M18 40 Q-2 36 -4 18 Q10 22 18 40 Z" fill="#047857" />
                <path d="M18 40 Q38 36 40 16 Q26 20 18 40 Z" fill="#10b981" />
              </>
            )}
          </g>

          {/* EXTRA SCRATCHING POST (when 'garukan' active) */}
          {hasExtraScratcher && (
            <g transform="translate(362, 294)">
              <rect x="0" y="54" width="38" height="10" rx="4" fill="#d97706" />
              <rect x="12" y="10" width="14" height="46" rx="4" fill="#f5deb3" stroke="#92400e" strokeWidth="1.2" />
              <circle cx="19" cy="8" r="7" fill="#fb7185" />
            </g>
          )}

          {/* FLUFFY ROUND PATTERNED RUG (center floor) */}
          <g transform="translate(210, 412)">
            <ellipse cx="0" cy="4" rx="116" ry="38" fill="#000000" opacity="0.22" />
            {hasCloudRug ? (
              <g>
                <ellipse cx="0" cy="0" rx="114" ry="36" fill="#fff7ed" stroke="#f9a8d4" strokeWidth="3" strokeDasharray="10 6" />
                <ellipse cx="-44" cy="-12" rx="34" ry="18" fill="#ffffff" opacity="0.96" />
                <ellipse cx="44" cy="-12" rx="34" ry="18" fill="#ffffff" opacity="0.96" />
                <ellipse cx="0" cy="-2" rx="74" ry="22" fill="#fce7f3" opacity="0.65" />
              </g>
            ) : (
              <g>
                {/* Scalloped fluffy outer edge */}
                <ellipse cx="0" cy="0" rx="112" ry="35" fill="#f5e6d3" stroke="#e2c2a2" strokeWidth="4" strokeDasharray="12 5" />
                <ellipse cx="0" cy="0" rx="92" ry="28" fill="#f9a8d4" opacity="0.52" />
                <ellipse cx="0" cy="0" rx="68" ry="20" fill="#fde68a" opacity="0.65" />
                {/* Cute central woven paw pattern */}
                <g fill="#be185d" opacity="0.26" transform="translate(0, 2) scale(1.1, 0.52)">
                  <circle cx="0" cy="8" r="14" />
                  <circle cx="-18" cy="-10" r="7" />
                  <circle cx="-6" cy="-18" r="7" />
                  <circle cx="6" cy="-18" r="7" />
                  <circle cx="18" cy="-10" r="7" />
                </g>
              </g>
            )}
          </g>

          {/* PLUSH DONUT CAT BED (RIGHT) */}
          <g transform="translate(332, 386)">
            <ellipse cx="0" cy="18" rx="54" ry="17" fill="#000000" opacity="0.34" />
            {/* Thick plush outer donut rim */}
            <ellipse cx="0" cy="6" rx="52" ry="24" fill="#fb7185" stroke="#be123c" strokeWidth="1.6" />
            <ellipse cx="0" cy="2" rx="48" ry="18" fill="#fda4af" />
            {/* Cozy inner cushion */}
            <ellipse cx="0" cy="5" rx="34" ry="13" fill="#fff1f2" stroke="#f43f5e" strokeWidth="1" strokeDasharray="4 4" />
          </g>
        </svg>
      </div>

      {/* Ambient Floating Dust / Light Motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {dustMotes.map((m) => (
          <span
            key={m.id}
            className="animate-dust-float absolute rounded-full bg-yellow-100/80 shadow-[0_0_8px_#fef08a]"
            style={
              {
                left: `${m.left}%`,
                top: `${m.top}%`,
                width: `${m.size}px`,
                height: `${m.size}px`,
                '--dust-dur': `${m.dur}s`,
                '--dust-delay': `${m.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* LAYER 3: INTERACTIVE LIVING CAT (roams, climbs cat tree, sleeps in bed, eats at bowl!) */}
      <div
        className="absolute inset-0 z-20 transition-transform duration-300 ease-out"
        style={{ transform: pMid }}
      >
        <button
          type="button"
          onClick={() => {
            const nowMs = Date.now();
            if (nowMs - lastTapAtRef.current < 320 && !pet.isSleeping) {
              lastTapAtRef.current = 0;
              onStartledCat?.();
              return;
            }
            lastTapAtRef.current = nowMs;
            onTapCat();
          }}
          onPointerDown={() => {
            if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
            holdTimerRef.current = window.setTimeout(() => {
              setCuriousTilt(true);
              onPetHoldStart?.();
            }, 340);
          }}
          onPointerUp={() => {
            if (holdTimerRef.current !== null) {
              window.clearTimeout(holdTimerRef.current);
              holdTimerRef.current = null;
            }
            if (curiousTilt) {
              setCuriousTilt(false);
              onPetHoldEnd?.();
            }
          }}
          onPointerLeave={() => {
            if (holdTimerRef.current !== null) {
              window.clearTimeout(holdTimerRef.current);
              holdTimerRef.current = null;
            }
            if (curiousTilt) {
              setCuriousTilt(false);
              onPetHoldEnd?.();
            }
          }}
          aria-label={`Elus ${pet.name}`}
          className="absolute -translate-x-1/2 cursor-pointer transition-transform focus-visible:outline-none"
          style={{
            left: `${currentSpot.xPct}%`,
            bottom: `${currentSpot.bottomPct}%`,
            transform: `translateX(-50%) scale(${currentSpot.scale}) ${sleepSpinning ? 'rotate(360deg)' : ''}`,
            transitionDuration: isWalking ? '1450ms' : '620ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            transitionProperty: 'left, bottom, transform',
          }}
        >
          {/* Rotating Cute Speech Bubble */}
          <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl border border-white/50 bg-[#1a0b36]/88 px-3 py-1 text-[11px] font-bold text-white shadow-lg backdrop-blur-md">
            {toastText || speechBubble}
            <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-white/40 bg-[#1a0b36]/88" />
          </div>

          <CatCharacter
            breed={pet.breed}
            accessory={pet.equippedAccessory}
            action={displayAction}
            mood={mood}
            facing={facing}
            isWalking={isWalking}
            isDirty={isDirty}
            lookTarget={parallax}
            curiousTilt={curiousTilt}
            tempoSeed={pet.id}
            size={182}
          />
        </button>

        {/* Floating Hearts when petted */}
        {hearts.map((h) => (
          <span
            key={h.id}
            className="animate-cat-heart pointer-events-none absolute z-30"
            style={{
              left: `${Math.min(86, Math.max(12, currentSpot.xPct + (h.x - 50) * 0.45))}%`,
              bottom: `${currentSpot.bottomPct + 24}%`,
            }}
          >
            <AppleEmoji emoji="💖" size={24} />
          </span>
        ))}
      </div>

      {/* LAYER 4: FOREGROUND 3D BOWLS & FLOOR TOYS (fastest parallax!) */}
      <div
        className="pointer-events-none absolute -inset-1 z-25 transition-transform duration-300 ease-out"
        style={{ transform: pFront }}
      >
        <svg viewBox="0 0 420 520" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          {/* REAL 3D CERAMIC FOOD BOWL (left front) */}
          <g transform="translate(88, 444)">
            <ellipse cx="0" cy="14" rx="34" ry="10" fill="#000000" opacity="0.38" />
            {/* Sloped Ceramic Body */}
            <path d="M-28 0 L-32 14 C-32 22, 32 22, 32 14 L28 0 Z" fill="#f43f5e" stroke="#9f1239" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="28" ry="9" fill="#ffe4e6" stroke="#be123c" strokeWidth="1.5" />
            {/* Inner hollow */}
            <ellipse cx="0" cy="1" rx="23" ry="6.5" fill="#4c0519" opacity="0.35" />
            {/* Visible Food Mound (shrinks dynamically while eating!) */}
            {foodBowlLevel > 5 && (
              <g transform={`translate(0, ${2 - (foodBowlLevel / 100) * 3}) scale(${0.5 + (foodBowlLevel / 100) * 0.55})`}>
                <ellipse cx="0" cy="1" rx="21" ry="7" fill="#92400e" />
                <circle cx="-8" cy="-1" r="3.6" fill="#d97706" />
                <circle cx="0" cy="-3" r="4" fill="#b45309" />
                <circle cx="8" cy="-1" r="3.6" fill="#d97706" />
                <circle cx="-4" cy="2" r="3.2" fill="#f59e0b" />
                <circle cx="5" cy="2" r="3.2" fill="#b45309" />
              </g>
            )}
            {/* Cute mini paw printed on bowl */}
            <circle cx="0" cy="12" r="3.2" fill="#ffe4e6" opacity="0.9" />
            <circle cx="-4" cy="8.5" r="1.3" fill="#ffe4e6" opacity="0.9" />
            <circle cx="0" cy="7.5" r="1.3" fill="#ffe4e6" opacity="0.9" />
            <circle cx="4" cy="8.5" r="1.3" fill="#ffe4e6" opacity="0.9" />
          </g>

          {/* REAL 3D WATER BOWL (next to food bowl) */}
          <g transform="translate(152, 450)">
            <ellipse cx="0" cy="11" rx="26" ry="8" fill="#000000" opacity="0.32" />
            <path d="M-21 0 L-24 11 C-24 17, 24 17, 24 11 L21 0 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.4" />
            <ellipse cx="0" cy="0" rx="21" ry="7" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" />
            {/* Shimmering water surface */}
            <ellipse cx="0" cy="1" rx="17" ry="4.8" fill="#7dd3fc" className="animate-water-ripple" />
            <ellipse cx="-5" cy="0" rx="6" ry="1.5" fill="#ffffff" opacity="0.72" />
          </g>

          {/* YARN BALL (right front — rolls when cat plays!) */}
          <g transform="translate(284, 446)">
            <g className={showYarnBounce ? 'animate-yarn-roll' : ''}>
              <ellipse cx="0" cy="12" rx="16" ry="5" fill="#000000" opacity="0.3" />
              <circle cx="0" cy="0" r="13" fill="#ec4899" stroke="#9d174d" strokeWidth="1.3" />
              <path d="M-9 -6 Q2 -12 10 -2 M-11 2 Q0 10 11 4 M-6 -11 Q-4 2 4 11" stroke="#fbcfe8" strokeWidth="1.6" fill="none" />
              <path d="M12 4 Q26 12 36 6 Q42 2 46 8" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" fill="none" />
            </g>
          </g>

          {/* CUTE TOY MOUSE (right side floor) */}
          <g transform="translate(342, 460)">
            <ellipse cx="0" cy="7" rx="14" ry="4" fill="#000000" opacity="0.28" />
            <path d="M12 2 Q22 -4 26 2" stroke="#fda4af" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <ellipse cx="0" cy="1" rx="12" ry="7" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
            <circle cx="-7" cy="-5" r="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
            <circle cx="-7" cy="-5" r="2" fill="#fda4af" />
            <circle cx="-12" cy="1" r="2" fill="#fb7185" />
            <circle cx="-8" cy="-1" r="1.1" fill="#0f172a" />
          </g>
        </svg>

        {/* Active Eating Food Emoji Floating Above Bowl */}
        {eatingFoodEmoji && (
          <div className="animate-bounce absolute bottom-[12%] left-[21%]">
            <AppleEmoji emoji={eatingFoodEmoji} size={26} />
          </div>
        )}
      </div>

      {/* Sleep / Night Dimming Overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-700"
        style={{
          background: pet.isSleeping
            ? 'rgba(7, 4, 24, 0.44)'
            : pal.ambientTint,
        }}
      />

      {/* Overlaid Glass HUD Slots (Back button, Compact Status Bars, Corner Name) */}
      <div className="relative z-40 flex h-full w-full flex-col justify-between p-2.5 sm:p-3.5">
        {children}
      </div>
    </div>
  );
};
