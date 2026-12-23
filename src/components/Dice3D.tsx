import React from 'react';

interface Dice3DProps {
  value: number;
  rolling?: boolean;
  size?: number;
  disabled?: boolean;
  glowColor?: string;
  onClick?: () => void;
}

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

// Rotations to show each face straight toward the viewer
const FACE_ROTATIONS: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(-90deg) rotateY(0deg)',
  3: 'rotateX(0deg) rotateY(-90deg)',
  4: 'rotateX(0deg) rotateY(90deg)',
  5: 'rotateX(90deg) rotateY(0deg)',
  6: 'rotateX(0deg) rotateY(180deg)',
};

const DiceFacePips: React.FC<{ face: number }> = ({ face }) => {
  const active = PIP_LAYOUTS[face] ?? [4];
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className="flex items-center justify-center">
          {active.includes(i) && (
            <span className={`dice-pip ${face === 1 ? 'dice-pip-red scale-125' : ''}`} />
          )}
        </span>
      ))}
    </>
  );
};

export const Dice3D: React.FC<Dice3DProps> = ({
  value,
  rolling = false,
  size = 64,
  disabled = false,
  glowColor = '#ec4899',
  onClick,
}) => {
  const half = size / 2;
  const clamped = Math.min(6, Math.max(1, value || 1));

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || rolling}
      aria-label={`Lempar dadu, angka saat ini ${clamped}`}
      className={`dice-scene relative flex items-center justify-center rounded-2xl p-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
        disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer active:scale-95'
      }`}
      style={{
        width: size + 20,
        height: size + 20,
        filter: !disabled ? `drop-shadow(0 8px 18px ${glowColor}70)` : undefined,
      }}
    >
      {/* Floor shadow beneath 3D cube */}
      <span
        className="pointer-events-none absolute bottom-1 h-2.5 w-[72%] rounded-full bg-black/55 blur-[4px]"
        aria-hidden="true"
      />
      <div
        className={`dice-cube ${rolling ? 'animate-dice-roll' : ''}`}
        style={{
          width: size,
          height: size,
          transform: rolling ? undefined : FACE_ROTATIONS[clamped],
        }}
      >
        <div className="dice-face" style={{ transform: `translateZ(${half}px)` }}>
          <DiceFacePips face={1} />
        </div>
        <div className="dice-face" style={{ transform: `rotateY(180deg) translateZ(${half}px)` }}>
          <DiceFacePips face={6} />
        </div>
        <div className="dice-face" style={{ transform: `rotateY(90deg) translateZ(${half}px)` }}>
          <DiceFacePips face={3} />
        </div>
        <div className="dice-face" style={{ transform: `rotateY(-90deg) translateZ(${half}px)` }}>
          <DiceFacePips face={4} />
        </div>
        <div className="dice-face" style={{ transform: `rotateX(90deg) translateZ(${half}px)` }}>
          <DiceFacePips face={2} />
        </div>
        <div className="dice-face" style={{ transform: `rotateX(-90deg) translateZ(${half}px)` }}>
          <DiceFacePips face={5} />
        </div>
      </div>
    </button>
  );
};
