import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  Crown,
  Frame,
  Gift,
  Pencil,
  Send,
  Trophy,
  Gamepad2,
  Coins,
  Music,
  VolumeX,
} from 'lucide-react';
import { PlayerProfile, TransferDoc } from '../types/game';
import { CLAIM_AMOUNT, formatRemainingTime, getClaimRemainingMs } from '../lib/storage';
import { formatRelativeTime } from '../lib/playerService';
import { soundEngine } from '../lib/sound';
import { MabarLogo } from './MabarLogo';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { SpinningCoin } from './CoinIcon';
import { BottomDock } from './BottomDock';
import { AppleEmoji } from './AppleEmoji';
import { BorderPickerModal } from './BorderPickerModal';

interface ProfilePageProps {
  profile: PlayerProfile;
  transfers: TransferDoc[];
  petAttentionCount: number;
  onGoHome: () => void;
  onGoPet: () => void;
  onEditProfile: () => void;
  onSaveBorder: (nextAvatarId: string) => void;
  onOpenTransfer: () => void;
  onOpenOwnerPanel: () => void;
  onClaimCoins: () => void;
  onToggleMusic: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  transfers,
  petAttentionCount,
  onGoHome,
  onGoPet,
  onEditProfile,
  onSaveBorder,
  onOpenTransfer,
  onOpenOwnerPanel,
  onClaimCoins,
  onToggleMusic,
}) => {
  const [remainingMs, setRemainingMs] = useState(() => getClaimRemainingMs(profile));
  const [copiedUser, setCopiedUser] = useState(false);
  const [showBorderModal, setShowBorderModal] = useState(false);

  useEffect(() => {
    setRemainingMs(getClaimRemainingMs(profile));
    const timer = window.setInterval(() => setRemainingMs(getClaimRemainingMs(profile)), 1000);
    return () => window.clearInterval(timer);
  }, [profile]);

  const handleCopyUsername = () => {
    if (!profile.username) return;
    soundEngine.unlock();
    soundEngine.playClick();
    navigator.clipboard?.writeText(`@${profile.username}`).catch(() => {});
    setCopiedUser(true);
    window.setTimeout(() => setCopiedUser(false), 1800);
  };

  const gamesPlayed = profile.gamesPlayed ?? 0;
  const gamesWon = profile.gamesWon ?? 0;
  const highestCoins = Math.max(profile.highestCoins ?? 0, profile.coins);

  return (
    <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-2xl flex-col px-3.5 pb-28 pt-2.5 sm:px-6 sm:pt-5">
      {/* Compact Header */}
      <header className="glass-3d sticky top-2 z-30 flex items-center justify-between rounded-2xl px-3 py-2 sm:px-5 sm:py-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            onGoHome();
          }}
          aria-label="Kembali ke Home"
        >
          <MabarLogo size="sm" />
        </button>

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
      </header>

      {/* Hero Profile Card */}
      <section className="glass-3d animate-pop-in relative mt-4 overflow-hidden rounded-3xl px-5 pb-6 pt-9 text-center">
        {/* Ambient Glow Behind Avatar */}
        <div
          className="pointer-events-none absolute left-1/2 top-4 h-44 w-44 -translate-x-1/2 rounded-full blur-3xl opacity-55"
          style={{ background: profile.isOwner ? '#f59e0b' : profile.avatarColor }}
          aria-hidden="true"
        />

        {/* Large 3D Avatar with Handcrafted 3D Border + Labeled Bottom-Right "Border" Button */}
        <div className="relative mx-auto mt-3 inline-flex items-center justify-center pb-3 pt-4">
          <PlayerAvatar
            gender={profile.gender}
            avatarId={profile.avatarId}
            color={profile.avatarColor}
            isOwner={profile.isOwner}
            size={118}
            live
          />
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              setShowBorderModal(true);
            }}
            aria-label="Buka pilihan border profil"
            className={`btn-3d absolute -bottom-1 -right-12 z-40 inline-flex items-center gap-1.5 rounded-full border-2 border-[#12072b] px-3 py-1.5 font-display text-xs font-extrabold shadow-xl sm:-right-14 sm:px-3.5 ${
              profile.isOwner
                ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-amber-950'
                : 'bg-gradient-to-r from-sky-400 to-blue-600 text-white'
            }`}
          >
            <Frame className="h-3.5 w-3.5" />
            <span>Border</span>
          </button>
        </div>

        {/* Name, Owner Badge, Username, Gender */}
        <div className="relative mt-4 flex flex-col items-center gap-1.5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              {profile.name}
            </h1>
            {profile.isOwner && <OwnerBadge />}
          </div>
          {profile.username && (
            <button
              type="button"
              onClick={handleCopyUsername}
              title="Salin username"
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/35 bg-cyan-500/10 px-3 py-0.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <span>@{profile.username}</span>
              {copiedUser ? (
                <Check className="h-3 w-3 text-emerald-300" />
              ) : (
                <Copy className="h-3 w-3 opacity-80" />
              )}
            </button>
          )}
          <p className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-white/5 px-3 py-0.5 text-xs font-semibold text-purple-200">
            <AppleEmoji emoji={profile.gender === 'female' ? '👧' : '👦'} size={14} />
            {profile.gender === 'female' ? 'Perempuan' : 'Laki-laki'}
          </p>
        </div>

        {/* Big Coin Balance Showcase */}
        <div className="relative mx-auto mt-5 flex max-w-xs items-center justify-center gap-3 rounded-2xl border border-yellow-300/45 bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 px-5 py-3.5 shadow-[inset_0_1px_14px_rgba(253,224,71,0.18)]">
          <SpinningCoin size={36} />
          <div className="text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-yellow-200/80">
              Saldo Coin
            </p>
            <p className="font-display text-2xl font-bold text-yellow-100 tabular-nums leading-tight sm:text-3xl">
              {profile.isOwner ? 'Tidak Terbatas' : profile.coins.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        {/* 3 Stats Cards */}
        <div className="relative mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-purple-300/20 bg-white/5 p-3">
            <Gamepad2 className="mx-auto h-5 w-5 text-cyan-300" />
            <p className="mt-1 font-display text-lg font-bold text-white tabular-nums sm:text-xl">
              {gamesPlayed.toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] font-semibold text-purple-200/80 sm:text-xs">
              Total Main
            </p>
          </div>

          <div className="rounded-2xl border border-purple-300/20 bg-white/5 p-3">
            <Trophy className="mx-auto h-5 w-5 text-yellow-300" />
            <p className="mt-1 font-display text-lg font-bold text-white tabular-nums sm:text-xl">
              {gamesWon.toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] font-semibold text-purple-200/80 sm:text-xs">
              Total Menang
            </p>
          </div>

          <div className="rounded-2xl border border-purple-300/20 bg-white/5 p-3">
            <Coins className="mx-auto h-5 w-5 text-pink-300" />
            <p className="mt-1 font-display text-lg font-bold text-white tabular-nums sm:text-xl">
              {profile.isOwner ? '∞' : highestCoins.toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] font-semibold text-purple-200/80 sm:text-xs">
              Coin Tertinggi
            </p>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="relative mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenTransfer();
            }}
            className="btn-3d btn-3d-green flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display text-base font-bold text-white"
          >
            <Send className="h-5 w-5" />
            Transfer Coin
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onEditProfile();
            }}
            className="btn-3d btn-3d-primary flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display text-base font-bold text-white"
          >
            <Pencil className="h-5 w-5" />
            Edit Profil
          </button>
        </div>

        {/* Free Coin Claim (non-owner only) */}
        {!profile.isOwner && (
          <button
            type="button"
            disabled={remainingMs > 0}
            onClick={() => {
              soundEngine.unlock();
              onClaimCoins();
            }}
            className={`btn-3d relative mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-sm font-bold ${
              remainingMs > 0
                ? 'btn-3d-dark cursor-not-allowed text-purple-300 opacity-75'
                : 'btn-3d-gold'
            }`}
          >
            <Gift className="h-4 w-4" />
            {remainingMs > 0
              ? `Klaim Coin Gratis lagi dalam ${formatRemainingTime(remainingMs)}`
              : `Klaim Coin Gratis +${CLAIM_AMOUNT}`}
          </button>
        )}

        {/* Golden Owner Panel Button — ONLY rendered for verified Owner Faiz! */}
        {profile.isOwner && (
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenOwnerPanel();
            }}
            className="btn-3d btn-3d-gold relative mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold shadow-[0_6px_0_#78350f,0_0_26px_rgba(251,191,36,0.55)]"
          >
            <Crown className="h-5 w-5 fill-amber-950 text-amber-950" />
            Panel Owner
          </button>
        )}
      </section>

      {/* Transfer History */}
      <section className="glass-3d mt-4 rounded-3xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-white">
            Riwayat Transfer
          </h2>
          <span className="text-xs font-semibold text-purple-300/80 tabular-nums">
            {transfers.length} transaksi
          </span>
        </div>

        {transfers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-purple-400/25 py-8 text-center text-xs font-medium text-purple-200/70">
            Belum ada riwayat transfer coin. Yuk kirim coin ke teman!{' '}
            <AppleEmoji emoji="💸" size={16} />
          </div>
        ) : (
          <div className="space-y-2.5">
            {transfers.slice(0, 30).map((tr) => {
              const incoming = tr.toId === profile.id;
              const partnerName = incoming ? tr.fromName : tr.toName;
              const partnerGender = incoming ? tr.fromGender : tr.toGender;
              const partnerAvatarId = incoming ? tr.fromAvatarId : tr.toAvatarId;
              const partnerAvatarColor = incoming ? tr.fromAvatarColor : tr.toAvatarColor;
              const partnerIsOwner = incoming ? tr.fromIsOwner : false;

              return (
                <div
                  key={tr.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-purple-300/15 bg-white/5 px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <PlayerAvatar
                      gender={partnerGender}
                      avatarId={partnerAvatarId}
                      color={partnerAvatarColor}
                      isOwner={partnerIsOwner}
                      size={40}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {incoming ? (
                          <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                        )}
                        <p className="truncate font-display text-sm font-bold text-white">
                          {incoming ? `Dari ${partnerName}` : `Ke ${partnerName}`}
                        </p>
                        {partnerIsOwner && <OwnerBadge compact />}
                      </div>
                      <p className="text-[11px] font-medium text-purple-200/70">
                        {formatRelativeTime(tr.createdAtMs)}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`shrink-0 font-display text-sm font-bold tabular-nums ${
                      incoming ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {incoming ? '+' : '-'}
                    {tr.amount.toLocaleString('id-ID')}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <BottomDock
        active="profile"
        petNeedsAttention={petAttentionCount > 0}
        petAttentionCount={petAttentionCount}
        onGoHome={onGoHome}
        onGoPet={onGoPet}
        onGoProfile={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {showBorderModal && (
        <BorderPickerModal
          profile={profile}
          onClose={() => setShowBorderModal(false)}
          onSaveBorder={(nextAvatarId) => onSaveBorder(nextAvatarId)}
        />
      )}
    </div>
  );
};
