import React, { useEffect, useState } from 'react';
import { Gift, Globe, Music, Send, VolumeX } from 'lucide-react';
import { GAME_CATALOG, GameCatalogItem, PlayerProfile } from '../types/game';
import { CLAIM_AMOUNT, formatRemainingTime, getClaimRemainingMs } from '../lib/storage';
import { soundEngine } from '../lib/sound';
import { MabarLogo } from './MabarLogo';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { SpinningCoin } from './CoinIcon';
import { GameCard3D } from './GameCard3D';
import { AppleEmoji } from './AppleEmoji';
import { BottomDock } from './BottomDock';

interface LobbyScreenProps {
  profile: PlayerProfile;
  petAttentionCount: number;
  globalChatUnread?: number;
  onSelectGame: (game: GameCatalogItem) => void;
  onOpenPet: () => void;
  onOpenProfile: () => void;
  onOpenTransfer: () => void;
  onOpenGlobalChat: () => void;
  onClaimCoins: () => void;
  onToggleMusic: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  profile,
  petAttentionCount,
  globalChatUnread = 0,
  onSelectGame,
  onOpenPet,
  onOpenProfile,
  onOpenTransfer,
  onOpenGlobalChat,
  onClaimCoins,
  onToggleMusic,
}) => {
  const [remainingMs, setRemainingMs] = useState(() => getClaimRemainingMs(profile));

  useEffect(() => {
    setRemainingMs(getClaimRemainingMs(profile));
    const timer = window.setInterval(() => {
      setRemainingMs(getClaimRemainingMs(profile));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [profile]);

  const showClaimButton = !profile.isOwner && profile.coins < 100;

  return (
    <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col px-3.5 pb-28 pt-2.5 sm:px-6 sm:pt-5">
      {/* Compact Glass Top Bar */}
      <header className="glass-3d sticky top-2 z-30 flex items-center justify-between gap-2 rounded-2xl px-2.5 py-2 sm:px-5 sm:py-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="min-w-0 shrink-0 focus-visible:outline-none"
          aria-label="Home MABARVERSE"
        >
          <MabarLogo size="sm" />
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Coin Balance (tappable to Transfer Coin) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenTransfer();
            }}
            aria-label="Transfer Coin"
            title="Transfer Coin"
            className="flex items-center gap-1.5 rounded-xl border border-yellow-300/35 bg-[#0f0626]/80 px-2.5 py-1.5 transition hover:border-emerald-400/70 hover:bg-emerald-500/15 sm:px-3"
          >
            <SpinningCoin size={18} />
            <span className="font-display text-xs font-bold text-yellow-200 tabular-nums sm:text-sm">
              {profile.isOwner ? '∞' : profile.coins.toLocaleString('id-ID')}
            </span>
          </button>

          {/* Music Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onToggleMusic();
            }}
            aria-label={profile.musicEnabled ? 'Matikan musik' : 'Nyalakan musik'}
            className="btn-3d btn-3d-dark flex h-10 w-10 items-center justify-center rounded-xl text-purple-100"
          >
            {profile.musicEnabled ? (
              <Music className="h-4 w-4 text-pink-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-purple-300/70" />
            )}
          </button>

          {/* Profile Trigger */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenProfile();
            }}
            aria-label="Buka halaman Profil"
            className="flex min-h-[40px] items-center gap-2 rounded-xl border border-purple-400/30 bg-white/5 pl-1 pr-1.5 py-0.5 transition hover:bg-white/10 sm:pr-2.5"
          >
            <PlayerAvatar
              gender={profile.gender}
              avatarId={profile.avatarId}
              color={profile.avatarColor}
              isOwner={profile.isOwner}
              size={32}
            />
            <div className="hidden text-left sm:block">
              <div className="flex items-center gap-1.5">
                <span className="max-w-[96px] truncate font-display text-xs font-bold text-white">
                  {profile.name}
                </span>
                {profile.isOwner && <OwnerBadge compact />}
              </div>
            </div>
          </button>
        </div>
      </header>

      {/* Mobile Profile Identity Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenProfile();
            }}
            className="rounded-full transition-transform hover:scale-105"
            aria-label="Lihat profil"
          >
            <PlayerAvatar
              gender={profile.gender}
              avatarId={profile.avatarId}
              color={profile.avatarColor}
              isOwner={profile.isOwner}
              size={52}
            />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                Halo, {profile.name}!
              </h1>
              {profile.isOwner && <OwnerBadge />}
            </div>
            <p className="text-xs font-medium text-purple-200/80 sm:text-sm">
              Pilih game, bikin room, langsung mabar bareng teman{' '}
              <AppleEmoji emoji="🎮" size={16} />
            </p>
          </div>
        </div>

        {/* Quick Actions: Transfer Coin + Chat Global + Claim Coin when low */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenTransfer();
            }}
            className="btn-3d btn-3d-green flex min-h-[40px] items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-xs font-bold text-white sm:text-sm"
          >
            <Send className="h-3.5 w-3.5" />
            Transfer Coin
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenGlobalChat();
            }}
            aria-label="Buka Chat Global"
            className="btn-3d btn-3d-cyan relative flex min-h-[40px] items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-xs font-bold text-white sm:text-sm"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Chat Global</span>
            {globalChatUnread > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-[#12072b] bg-rose-500 px-1 font-display text-[10px] font-bold text-white shadow-md tabular-nums">
                {globalChatUnread > 99 ? '99+' : globalChatUnread}
              </span>
            )}
          </button>

          {showClaimButton && (
            <button
              type="button"
              disabled={remainingMs > 0}
              onClick={() => {
                soundEngine.unlock();
                onClaimCoins();
              }}
              className={`btn-3d flex min-h-[40px] items-center gap-2 rounded-2xl px-4 py-2 font-display text-xs font-bold sm:text-sm ${
                remainingMs > 0
                  ? 'btn-3d-dark opacity-70 cursor-not-allowed text-purple-200'
                  : 'btn-3d-gold'
              }`}
            >
              <Gift className="h-4 w-4" />
              {remainingMs > 0
                ? `Klaim lagi ${formatRemainingTime(remainingMs)}`
                : `Klaim +${CLAIM_AMOUNT}`}
            </button>
          )}
        </div>
      </div>

      {/* 3D Game Cards 2-Column Grid */}
      <section className="mt-5">
        <div className="mb-3 px-1">
          <h2 className="font-display text-sm font-bold text-purple-100 sm:text-base">
            Daftar Game
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-3">
          {GAME_CATALOG.map((game) => (
            <GameCard3D key={game.id} game={game} onSelect={onSelectGame} />
          ))}
        </div>
      </section>

      <footer className="mt-8 text-center text-xs font-medium text-purple-300/60">
        MABARVERSE · Satu Room, Semua Game
      </footer>

      <BottomDock
        active="home"
        petNeedsAttention={petAttentionCount > 0}
        petAttentionCount={petAttentionCount}
        onGoHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onGoPet={onOpenPet}
        onGoProfile={onOpenProfile}
      />
    </div>
  );
};
