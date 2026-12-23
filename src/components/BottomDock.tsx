import React from 'react';
import { Home, User } from 'lucide-react';
import { soundEngine } from '../lib/sound';

interface BottomDockProps {
  active: 'home' | 'profile';
  onGoHome: () => void;
  onGoProfile: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  active,
  onGoHome,
  onGoProfile,
}) => {
  return (
    <nav
      aria-label="Navigasi utama"
      className="glass-3d fixed inset-x-3 bottom-2.5 z-30 mx-auto grid max-w-md grid-cols-2 gap-2 rounded-2xl p-1.5"
    >
      <button
        type="button"
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          onGoHome();
        }}
        className={`flex min-h-[50px] items-center justify-center gap-2 rounded-xl font-display text-sm font-bold transition-all ${
          active === 'home'
            ? 'bg-gradient-to-b from-fuchsia-500/85 to-indigo-600/85 text-white shadow-[0_3px_0_#3b0764,0_0_16px_rgba(236,72,153,0.45)]'
            : 'text-purple-200 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Home className="h-5 w-5" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          onGoProfile();
        }}
        className={`flex min-h-[50px] items-center justify-center gap-2 rounded-xl font-display text-sm font-bold transition-all ${
          active === 'profile'
            ? 'bg-gradient-to-b from-fuchsia-500/85 to-indigo-600/85 text-white shadow-[0_3px_0_#3b0764,0_0_16px_rgba(236,72,153,0.45)]'
            : 'text-purple-200 hover:bg-white/10 hover:text-white'
        }`}
      >
        <User className="h-5 w-5" />
        <span>Profil</span>
      </button>
    </nav>
  );
};
