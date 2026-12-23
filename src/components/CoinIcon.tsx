import React, { useMemo } from 'react';

export const SpinningCoin: React.FC<{ size?: number; className?: string }> = ({
  size = 22,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ perspective: 200, width: size, height: size }}
    >
      <span
        className="animate-coin-spin relative inline-flex h-full w-full items-center justify-center rounded-full border-2 border-yellow-200 bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-600 shadow-[0_0_10px_rgba(251,191,36,0.75),0_2px_0_#92400e]"
      >
        <span
          className="font-display font-bold leading-none text-amber-950"
          style={{ fontSize: Math.max(9, size * 0.52) }}
        >
          $
        </span>
      </span>
    </span>
  );
};

interface CoinBurstOverlayProps {
  label: string;
  onDone: () => void;
}

export const CoinBurstOverlay: React.FC<CoinBurstOverlayProps> = ({ label, onDone }) => {
  const coins = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 95 + (i % 4) * 38;
      return {
        id: i,
        dx: `${Math.cos(angle) * dist}px`,
        dy: `${Math.sin(angle) * dist - 40}px`,
        delay: `${(i % 5) * 0.05}s`,
        size: 22 + (i % 3) * 6,
      };
    });
  }, []);

  React.useEffect(() => {
    const t = window.setTimeout(onDone, 1600);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center">
      <div className="relative flex items-center justify-center">
        {coins.map((c) => (
          <span
            key={c.id}
            className="animate-coin-fly absolute rounded-full border-2 border-yellow-200 bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-600 shadow-[0_0_12px_rgba(251,191,36,0.85)] flex items-center justify-center font-display font-bold text-amber-950"
            style={
              {
                width: c.size,
                height: c.size,
                fontSize: c.size * 0.5,
                '--dx': c.dx,
                '--dy': c.dy,
                animationDelay: c.delay,
              } as React.CSSProperties
            }
          >
            $
          </span>
        ))}
        <div className="animate-pop-in rounded-2xl border border-yellow-300/80 bg-[#1a0b38]/92 px-6 py-3 text-center shadow-[0_0_32px_rgba(251,191,36,0.65)] backdrop-blur-md">
          <p className="font-display text-2xl font-bold text-yellow-300 drop-shadow-[0_2px_6px_rgba(245,158,11,0.8)] sm:text-3xl">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
};
