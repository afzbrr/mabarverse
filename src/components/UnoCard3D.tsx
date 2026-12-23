import React from 'react';
import { Ban, RefreshCw, Sparkles } from 'lucide-react';
import { UnoCard } from '../types/game';
import { UNO_COLOR_META } from '../lib/uno';

interface UnoCard3DProps {
  card: UnoCard;
  size?: 'sm' | 'md' | 'lg';
  playable?: boolean;
  dimmed?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
  className?: string;
}

export const UnoCard3D: React.FC<UnoCard3DProps> = ({
  card,
  size = 'md',
  playable = false,
  dimmed = false,
  onClick,
  style,
  className = '',
}) => {
  const dims =
    size === 'sm'
      ? 'w-11 h-16 rounded-xl text-base'
      : size === 'lg'
        ? 'w-20 h-28 rounded-2xl text-3xl'
        : 'w-16 h-24 sm:w-[74px] sm:h-[108px] rounded-2xl text-2xl';

  const isWild = card.color === 'wild';
  const meta = card.color !== 'wild' ? UNO_COLOR_META[card.color] : null;

  const renderGlyph = (compact?: boolean) => {
    const iconCls = compact ? 'w-3 h-3' : size === 'sm' ? 'w-5 h-5' : 'w-8 h-8';
    switch (card.value) {
      case 'skip':
        return <Ban className={iconCls} strokeWidth={3} />;
      case 'reverse':
        return <RefreshCw className={iconCls} strokeWidth={3} />;
      case 'draw2':
        return <span className={compact ? 'text-[10px] font-black' : 'font-black'}>+2</span>;
      case 'wild':
        return <Sparkles className={iconCls} />;
      case 'wild4':
        return <span className={compact ? 'text-[10px] font-black' : 'font-black'}>+4</span>;
      default:
        return <span className="font-black leading-none">{card.value}</span>;
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick || dimmed}
      style={style}
      className={`relative flex shrink-0 select-none items-center justify-center border-[3px] border-white p-1 transition-all duration-200 focus-visible:outline-none ${dims} ${
        playable
          ? '-translate-y-3 shadow-[0_12px_0_rgba(0,0,0,0.45),0_0_24px_rgba(253,224,71,0.85)] ring-2 ring-yellow-300 cursor-pointer hover:-translate-y-5'
          : dimmed
            ? 'opacity-45 grayscale-[25%] shadow-[0_6px_0_rgba(0,0,0,0.5)] cursor-not-allowed'
            : 'shadow-[0_8px_0_rgba(0,0,0,0.45),0_12px_20px_rgba(0,0,0,0.45)]'
      } ${className}`}
    >
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[10px]"
        style={{
          background: isWild
            ? 'conic-gradient(from 45deg, #ef4444 0 25%, #3b82f6 25% 50%, #22c55e 50% 75%, #eab308 75% 100%)'
            : `linear-gradient(160deg, ${meta!.glow} 0%, ${meta!.bg} 55%, ${meta!.dark} 100%)`,
        }}
      >
        {/* Inner tilted white oval */}
        <div className="flex h-[78%] w-[86%] -rotate-12 items-center justify-center rounded-[999px] bg-white/95 shadow-inner">
          <span
            className="rotate-12 font-display drop-shadow-sm"
            style={{
              color: isWild ? '#1e1b4b' : meta!.dark,
            }}
          >
            {renderGlyph(false)}
          </span>
        </div>

        {/* Corner mini symbols */}
        <span className="pointer-events-none absolute left-1 top-0.5 font-display text-[10px] font-bold text-white drop-shadow">
          {renderGlyph(true)}
        </span>
        <span className="pointer-events-none absolute bottom-0.5 right-1 rotate-180 font-display text-[10px] font-bold text-white drop-shadow">
          {renderGlyph(true)}
        </span>
      </div>
    </button>
  );
};

export const UnoCardBack: React.FC<{ count?: number; small?: boolean }> = ({ count, small }) => (
  <div
    className={`relative flex items-center justify-center rounded-xl border-2 border-white/80 bg-gradient-to-br from-[#1f103f] via-[#4c1d95] to-[#0b041c] shadow-[0_4px_0_rgba(0,0,0,0.65)] ${
      small ? 'h-8 w-6 rounded-md' : 'h-24 w-16 sm:h-28 sm:w-20 rounded-2xl'
    }`}
  >
    <div className="flex h-[74%] w-[80%] -rotate-12 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-fuchsia-600 shadow-inner">
      <span
        className={`rotate-12 font-display font-bold text-yellow-200 ${
          small ? 'text-[6px]' : 'text-xs sm:text-sm'
        }`}
      >
        UNO
      </span>
    </div>
    {typeof count === 'number' && (
      <span className="absolute -bottom-2 -right-2 flex h-6 min-w-[24px] items-center justify-center rounded-full border-2 border-white bg-pink-600 px-1 font-display text-xs font-bold text-white tabular-nums">
        {count}
      </span>
    )}
  </div>
);
