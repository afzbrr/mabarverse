import React, { useRef, useState } from 'react';
import { GameCatalogItem } from '../types/game';
import { soundEngine } from '../lib/sound';
import { Gamepad2, Lock } from 'lucide-react';

interface GameCard3DProps {
  game: GameCatalogItem;
  onSelect: (game: GameCatalogItem) => void;
}

export const GameCard3D: React.FC<GameCard3DProps> = ({ game, onSelect }) => {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, glowX: 50, glowY: 50 });
  const [imgFailed, setImgFailed] = useState(false);

  const handleMove = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (clientX - rect.left) / rect.width;
    const py = (clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      glowX: px * 100,
      glowY: py * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, glowX: 50, glowY: 50 });

  return (
    <button
      ref={cardRef}
      type="button"
      onPointerMove={(e) => handleMove(e.clientX, e.clientY)}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      onClick={() => {
        soundEngine.unlock();
        soundEngine.playClick();
        onSelect(game);
      }}
      className="card-3d-shell group relative flex w-full flex-col overflow-hidden rounded-3xl bg-[#1a0c38] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
    >
      {/* Dynamic spotlight sheen */}
      <span
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(255,255,255,0.22), transparent 55%)`,
        }}
      />

      {/* Colorful raised 3D illustration top */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#120729]">
        {!imgFailed ? (
          <img
            src={game.image}
            alt={`Ilustrasi 3D game ${game.name}`}
            loading="eager"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${game.accentFrom}, ${game.accentTo})`,
            }}
          >
            <Gamepad2 className="h-14 w-14 text-white/90" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1a0c38] via-[#1a0c38]/40 to-transparent" />
      </div>

      {/* Bottom raised label area */}
      <div className="relative z-10 flex flex-col gap-1.5 px-3 pb-3 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:px-4 sm:pb-4">
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-bold text-white sm:text-lg">
            {game.name}
          </h3>
          <p className="truncate text-[10px] font-medium text-purple-200/80 sm:text-xs">
            {game.subtitle}
          </p>
        </div>

        <span
          className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-display text-[10px] font-bold sm:rounded-xl sm:px-2.5 sm:py-1.5 sm:text-[11px] ${
            game.available
              ? 'bg-gradient-to-b from-emerald-400 to-green-600 text-white shadow-[0_2px_0_#14532d]'
              : 'bg-white/10 text-purple-200/90'
          }`}
        >
          {!game.available && <Lock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />}
          {game.stageLabel}
        </span>
      </div>
    </button>
  );
};
