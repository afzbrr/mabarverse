import React, { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { AVATAR_COLORS, Gender } from '../types/game';
import { getDefaultAvatarId } from '../lib/avatarCatalog';
import { isReservedOwnerName, verifyOwnerPassword } from '../lib/ownerAuth';
import { isUsernameTaken, sanitizeUsername } from '../lib/playerService';
import { soundEngine } from '../lib/sound';
import { MabarLogo } from './MabarLogo';
import { PlayerAvatar } from './PlayerAvatar';
import { AvatarPicker } from './AvatarPicker';
import { SpinningCoin } from './CoinIcon';
import { AppleEmoji } from './AppleEmoji';

interface WelcomeScreenProps {
  onComplete: (params: {
    name: string;
    username?: string;
    gender: Gender;
    avatarId: string;
    avatarColor: string;
    isOwner: boolean;
  }) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [avatarId, setAvatarId] = useState<string>('cm1');
  const [avatarColor, setAvatarColor] = useState<string>(AVATAR_COLORS[0].hex);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerError, setOwnerError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleSelectGender = (g: Gender) => {
    soundEngine.unlock();
    soundEngine.playClick();
    setGender(g);
    setAvatarId(getDefaultAvatarId(g));
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.unlock();
    const trimmed = name.trim();
    const cleanUser = sanitizeUsername(username);
    if (trimmed.length < 2) {
      soundEngine.playError();
      setErrorMsg('Isi nama dulu minimal 2 huruf ya!');
      return;
    }
    if (!gender) {
      soundEngine.playError();
      setErrorMsg('Pilih karakter laki-laki atau perempuan dulu!');
      return;
    }
    if (username.trim().length > 0 && cleanUser.length < 3) {
      soundEngine.playError();
      setErrorMsg('Username minimal 3 huruf/angka (a-z, 0-9, _).');
      return;
    }

    if (cleanUser.length >= 3) {
      setChecking(true);
      const taken = await isUsernameTaken(cleanUser);
      setChecking(false);
      if (taken) {
        soundEngine.playError();
        setErrorMsg(`Username @${cleanUser} sudah dipakai, coba yang lain ya!`);
        return;
      }
    }

    if (isReservedOwnerName(trimmed)) {
      soundEngine.playClick();
      setOwnerPassword('');
      setOwnerError(null);
      setShowOwnerModal(true);
      return;
    }

    soundEngine.playCoin();
    onComplete({
      name: trimmed,
      username: cleanUser.length >= 3 ? cleanUser : undefined,
      gender,
      avatarId,
      avatarColor,
      isOwner: false,
    });
  };

  const handleVerifyOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender) return;
    setVerifying(true);
    setOwnerError(null);
    const ok = await verifyOwnerPassword(ownerPassword);
    setVerifying(false);

    if (ok) {
      const cleanUser = sanitizeUsername(username);
      soundEngine.playWin();
      setShowOwnerModal(false);
      onComplete({
        name: 'Faiz',
        username: cleanUser.length >= 3 ? cleanUser : 'faiz',
        gender,
        avatarId,
        avatarColor,
        isOwner: true,
      });
    } else {
      soundEngine.playError();
      setOwnerError('Sandi salah! Nama Faiz khusus Owner. Pakai nama lain ya.');
      setOwnerPassword('');
    }
  };

  return (
    <div className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 py-8">
      <div className="animate-float-slow mb-5 text-center">
        <MabarLogo size="lg" showTagline />
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-3d animate-pop-in w-full max-w-md rounded-3xl p-5 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Masuk Arena
            </h1>
            <p className="mt-0.5 text-xs text-purple-200/80 sm:text-sm">
              Atur profil sekali, langsung dapet bonus!
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-yellow-300/40 bg-amber-500/15 px-2.5 py-1.5">
            <SpinningCoin size={18} />
            <span className="font-display text-xs font-bold text-yellow-200 tabular-nums">
              +1.000
            </span>
          </div>
        </div>

        {/* Name Input */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-purple-200">
            Nama Panggilan
          </span>
          <input
            type="text"
            value={name}
            maxLength={20}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => {
              setName(e.target.value);
              setErrorMsg(null);
            }}
            placeholder="Contoh: Bima, salsa, Raka..."
            className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 px-4 py-3.5 text-base font-semibold text-white placeholder-purple-300/45 shadow-inner outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-500/35"
          />
        </label>

        {/* Optional Username Input */}
        <label className="mt-3.5 block">
          <span className="mb-1.5 flex items-center justify-between text-xs font-bold text-purple-200">
            <span>Username</span>
            <span className="text-[10px] font-medium text-purple-300/70">opsional</span>
          </span>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-sm font-bold text-pink-300">
              @
            </span>
            <input
              type="text"
              value={username}
              maxLength={16}
              onChange={(e) => {
                setUsername(sanitizeUsername(e.target.value));
                setErrorMsg(null);
              }}
              placeholder="bima_ganteng (kosong = otomatis)"
              className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 py-3 pl-8 pr-4 text-sm font-semibold text-white placeholder-purple-300/40 shadow-inner outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
            />
          </div>
          <span className="mt-1 block text-[11px] font-medium text-purple-300/70">
            Dipakai buat cari &amp; transfer coin lebih gampang.
          </span>
        </label>

        {/* Gender 2 Big 3D Selectable Cards */}
        <div className="mt-5">
          <span className="mb-2 block text-xs font-bold text-purple-200">
            Pilih Gender
          </span>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                {
                  id: 'male' as const,
                  label: 'Laki-laki',
                  defaultAv: 'cm1',
                  accent: 'from-sky-400/25 to-indigo-600/35 border-sky-400/80',
                  emoji: '👦',
                },
                {
                  id: 'female' as const,
                  label: 'Perempuan',
                  defaultAv: 'cf1',
                  accent: 'from-pink-400/25 to-purple-600/35 border-pink-400/80',
                  emoji: '👧',
                },
              ] as const
            ).map((opt) => {
              const active = gender === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectGender(opt.id)}
                  className={`btn-3d flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-3.5 transition-all ${
                    active
                      ? `bg-gradient-to-b ${opt.accent} shadow-[0_6px_0_#2e1065,0_0_24px_rgba(236,72,153,0.45)] -translate-y-0.5`
                      : 'border-purple-400/25 bg-[#12082c]/70 shadow-[0_5px_0_#0b041c] hover:border-purple-300/50'
                  }`}
                >
                  <PlayerAvatar
                    gender={opt.id}
                    avatarId={active ? avatarId : opt.defaultAv}
                    color={avatarColor}
                    size={58}
                  />
                  <span className="mt-2 inline-flex items-center gap-1.5 font-display text-sm font-bold text-white">
                    <AppleEmoji emoji={opt.emoji} size={17} />
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Upgraded 3D Character Picker (shows 8 avatars matching selected gender) */}
        {gender && (
          <div className="animate-fade-in mt-5 rounded-2xl border border-purple-400/25 bg-black/20 p-3">
            <AvatarPicker
              gender={gender}
              selectedAvatarId={avatarId}
              selectedColor={avatarColor}
              onSelectAvatar={setAvatarId}
              onSelectColor={setAvatarColor}
              compact
            />
          </div>
        )}

        {errorMsg && (
          <p className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-center text-xs font-semibold text-rose-200">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={checking}
          className="btn-3d btn-3d-primary mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-display text-lg font-bold text-white disabled:opacity-60"
        >
          <span>{checking ? 'Menyiapkan...' : 'Masuk'}</span>
          {!checking && <AppleEmoji emoji="🚀" size={20} />}
        </button>
      </form>

      {/* Owner Password Modal */}
      {showOwnerModal && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in relative w-full max-w-sm rounded-3xl p-6">
            <button
              type="button"
              onClick={() => {
                setShowOwnerModal(false);
                setName('');
              }}
              aria-label="Tutup"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 shadow-[0_6px_0_#78350f,0_0_24px_rgba(245,158,11,0.65)]">
              <Lock className="h-7 w-7 text-amber-950" />
            </div>

            <h2 className="text-center font-display text-xl font-bold text-yellow-200">
              Masukkan Sandi Owner
            </h2>
            <p className="mt-1 text-center text-xs text-purple-200/85">
              Nama <strong className="text-white">Faiz</strong> dilindungi khusus untuk pemilik MABARVERSE.
            </p>

            <form onSubmit={handleVerifyOwner} className="mt-4">
              <input
                type="password"
                autoFocus
                value={ownerPassword}
                onChange={(e) => {
                  setOwnerPassword(e.target.value);
                  setOwnerError(null);
                }}
                placeholder="Sandi rahasia owner..."
                className="w-full rounded-2xl border border-amber-300/45 bg-[#0e0624]/90 px-4 py-3 text-center text-sm font-semibold tracking-wider text-white outline-none focus:border-amber-300 focus:ring-2 focus:ring-amber-400/35"
              />

              {ownerError && (
                <p className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
                  {ownerError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifying || !ownerPassword}
                className="btn-3d btn-3d-gold mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display text-base font-bold disabled:opacity-55"
              >
                <ShieldCheck className="h-5 w-5" />
                {verifying ? 'Memeriksa...' : 'Verifikasi Owner'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowOwnerModal(false);
                  setName('');
                }}
                className="mt-2.5 w-full rounded-xl py-2 text-xs font-semibold text-purple-200/80 hover:text-white"
              >
                Ganti Nama Lain
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
