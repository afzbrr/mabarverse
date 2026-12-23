import React from 'react';
import { Home, PawPrint, User } from 'lucide-react';
import { soundEngine } from '../lib/sound';

interface BottomDockProps {
  active: 'home' | 'pet' | 'profile';
  petNeedsAttention?: boolean;
  petAttentionCount?: number;
  onGoHome: () => void;
  onGoPet: () => void;
  onGoProfile: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  active,
  petNeedsAttention = false,
  petAttentionCount = 0,
  onGoHome,
  onGoPet,
  onGoProfile,
}) => {
  const badgeCount = petAttentionCount > 0 ? petAttentionCount : petNeedsAttention ? 1 : 0;
  const itemClass = (isActive: boolean) =>
    `relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 font-display text-[11px] font-bold transition-all ${
      isActive
        ? 'bg-gradient-to-b from-fuchsia-500/85 to-indigo-600/85 text-white shadow-[0_3px_0_#3b0764]'
        : 'text-purple-200 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <nav
      aria-label="Navigasi utama"
      className="glass-3d fixed inset-x-3 bottom-2.5 z-30 mx-auto grid max-w-md grid-cols-3 items-stretch gap-1.5 rounded-2xl p-1.5"
    >
      <button
        type="button"
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          onGoHome();
        }}
        className={itemClass(active === 'home')}
      >
        <Home className="h-5 w-5" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          onGoPet();
        }}
        className={itemClass(active === 'pet')}
      >
        <span className="relative inline-flex items-center justify-center">
          <PawPrint className="h-5 w-5" />
          {badgeCount > 0 && (
            <span
              className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-[#14082c] bg-rose-500 px-1 font-display text-[9px] font-bold leading-none text-white tabular-nums"
              aria-label={`${badgeCount} pet butuh perhatian`}
            >
              {badgeCount > 9 ? '9+' : badgeCount}
            </span>
          )}
        </span>
        <span>Rawat Pet</span>
      </button>

      <button
        type="button"
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          onGoProfile();
        }}
        className={itemClass(active === 'profile')}
      >
        <User className="h-5 w-5" />
        <span>Profil</span>
      </button>
    </nav>
  );
};
