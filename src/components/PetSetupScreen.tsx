import React, { useState } from 'react';
import { ArrowLeft, Heart, KeyRound, PawPrint, User, Users } from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { CAT_BREEDS, CatBreedId, PetCareMode } from '../types/pet';
import { createPet, joinPetByInviteCode } from '../lib/petService';
import { catSoundEngine } from '../lib/catSound';
import { soundEngine } from '../lib/sound';
import { CatCharacter } from './CatCharacter';
import { AppleEmoji } from './AppleEmoji';
import { BottomDock } from './BottomDock';

interface PetSetupScreenProps {
  profile: PlayerProfile;
  petAttentionCount: number;
  initialMode?: 'adopt' | 'join';
  onBackToList?: () => void;
  onPetReady: (petId: string) => void;
  onGoHome: () => void;
  onGoProfile: () => void;
}

export const PetSetupScreen: React.FC<PetSetupScreenProps> = ({
  profile,
  petAttentionCount,
  initialMode = 'adopt',
  onBackToList,
  onPetReady,
  onGoHome,
  onGoProfile,
}) => {
  const [mode, setMode] = useState<'adopt' | 'join'>(initialMode);
  const [breed, setBreed] = useState<CatBreedId>('oren');
  const [petName, setPetName] = useState('');
  const [careMode, setCareMode] = useState<PetCareMode>('solo');
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedBreed = CAT_BREEDS.find((b) => b.id === breed) ?? CAT_BREEDS[0];

  const handleAdopt = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.unlock();
    const clean = petName.trim();
    if (clean.length < 1) {
      soundEngine.playError();
      setErrorMsg('Kasih nama kucingmu dulu ya (maks 15 huruf)!');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    const res = await createPet({
      profile,
      name: clean,
      breed,
      careMode,
    });
    setSubmitting(false);

    if (!res.ok) {
      soundEngine.playError();
      setErrorMsg(res.error);
      return;
    }
    catSoundEngine.playMeow();
    soundEngine.playCoin();
    onPetReady(res.pet.id);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.unlock();
    setSubmitting(true);
    setErrorMsg(null);
    const res = await joinPetByInviteCode({ rawCode: inviteCode, profile });
    setSubmitting(false);

    if (!res.ok) {
      soundEngine.playError();
      setErrorMsg(res.error);
      return;
    }
    catSoundEngine.playTrill();
    soundEngine.playWin();
    onPetReady(res.pet.id);
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col px-3.5 pb-28 pt-3 sm:px-6 sm:pt-5">
      <header className="glass-3d relative rounded-2xl px-4 py-3 text-center">
        {onBackToList && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToList();
            }}
            aria-label="Kembali ke Petku"
            className="btn-3d btn-3d-dark absolute left-3 top-1/2 flex h-9 -translate-y-1/2 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Petku</span>
          </button>
        )}
        <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
          {mode === 'join' ? 'Gabung Pet' : 'Adopsi Pet'} <AppleEmoji emoji="🐱" size={22} />
        </h1>
        <p className="mt-0.5 text-xs text-purple-200/80">
          Adopsi kucing lucumu sendiri atau rawat bareng teman/pasangan!
        </p>
      </header>

      {/* Switcher */}
      <div className="glass-3d mt-3.5 grid grid-cols-2 gap-1.5 rounded-2xl p-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setMode('adopt');
            setErrorMsg(null);
          }}
          className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl font-display text-xs font-bold transition sm:text-sm ${
            mode === 'adopt' ? 'bg-gradient-to-b from-fuchsia-500 to-indigo-600 text-white' : 'text-purple-200 hover:bg-white/10'
          }`}
        >
          <PawPrint className="h-4 w-4" />
          Adopsi Baru
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setMode('join');
            setErrorMsg(null);
          }}
          className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl font-display text-xs font-bold transition sm:text-sm ${
            mode === 'join' ? 'bg-gradient-to-b from-fuchsia-500 to-indigo-600 text-white' : 'text-purple-200 hover:bg-white/10'
          }`}
        >
          <KeyRound className="h-4 w-4" />
          Gabung Kode
        </button>
      </div>

      {mode === 'adopt' ? (
        <form onSubmit={handleAdopt} className="glass-3d animate-pop-in mt-3.5 space-y-4 rounded-3xl p-4 sm:p-5">
          {/* Big Live Preview */}
          <div className="relative flex flex-col items-center rounded-2xl border border-amber-200/25 bg-gradient-to-b from-[#3b2848]/70 via-[#2a1d38]/80 to-[#1f162a]/90 px-4 pb-3 pt-4">
            <CatCharacter breed={breed} size={156} mood="happy" />
            <p className="mt-1 font-display text-lg font-bold text-amber-100">
              Kucing {selectedBreed.name}
            </p>
            <p className="text-xs text-purple-200/80">{selectedBreed.desc}</p>
          </div>

          {/* 6 Breeds 3D Selector */}
          <div>
            <span className="mb-2 block text-xs font-bold text-purple-200">
              Pilih Jenis Kucing (6 Pilihan)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CAT_BREEDS.map((b) => {
                const active = breed === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      catSoundEngine.playMeow();
                      setBreed(b.id);
                    }}
                    className={`flex flex-col items-center rounded-2xl border p-2 transition-all ${
                      active
                        ? 'scale-[1.03] border-pink-400 bg-gradient-to-b from-fuchsia-500/30 to-indigo-600/30 shadow-[0_0_16px_rgba(236,72,153,0.45)]'
                        : 'border-purple-400/20 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <CatCharacter breed={b.id} size={62} />
                    <span className="mt-0.5 font-display text-[11px] font-bold text-white">
                      {b.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pet Name */}
          <label className="block">
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-purple-200">
              <span>Nama Kucing</span>
              <span className="text-purple-300/75 tabular-nums">{petName.length}/15</span>
            </div>
            <input
              type="text"
              maxLength={15}
              value={petName}
              onChange={(e) => {
                setPetName(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Contoh: Mochi, Milo, Boba..."
              className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 px-4 py-3 text-sm font-semibold text-white placeholder-purple-300/45 outline-none focus:border-pink-400"
            />
          </label>

          {/* Care Mode */}
          <div>
            <span className="mb-2 block text-xs font-bold text-purple-200">
              Cara Merawat
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'solo' as const, label: 'Rawat Sendiri', icon: User },
                  { id: 'friend' as const, label: 'Sama Teman', icon: Users },
                  { id: 'partner' as const, label: 'Sama Pasangan', icon: Heart },
                ] as const
              ).map((m) => {
                const active = careMode === m.id;
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setCareMode(m.id);
                    }}
                    className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition ${
                      active
                        ? 'border-pink-400 bg-pink-500/25 text-white'
                        : 'border-purple-400/20 bg-white/5 text-purple-200/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className={`h-4.5 w-4.5 ${active ? 'text-pink-300' : ''}`} />
                    <span className="font-display text-[11px] font-bold leading-tight">
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>
            {careMode !== 'solo' && (
              <p className="mt-2 text-center text-[11px] font-medium text-cyan-200">
                Setelah adopsi, kamu dapat kode undangan 6 karakter buat dibagiin!
              </p>
            )}
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-3d btn-3d-primary min-h-[50px] w-full rounded-2xl py-3 font-display text-base font-bold text-white disabled:opacity-50"
          >
            {submitting ? 'Menyiapkan...' : 'Adopsi Sekarang!'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleJoin} className="glass-3d animate-pop-in mt-3.5 space-y-4 rounded-3xl p-5">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-600 shadow-[0_5px_0_#1e1b4b]">
              <KeyRound className="h-7 w-7 text-white" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              Gabung Rawat Pet Bersama
            </h2>
            <p className="mt-1 text-xs text-purple-200/80">
              Masukkan kode undangan 6 karakter dari teman atau pasanganmu.
            </p>
          </div>

          <input
            type="text"
            maxLength={6}
            value={inviteCode}
            onChange={(e) => {
              setInviteCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
              setErrorMsg(null);
            }}
            placeholder="AB12CD"
            className="w-full rounded-2xl border border-cyan-300/45 bg-[#0e0624]/90 px-4 py-3.5 text-center font-display text-2xl font-bold tracking-[0.28em] text-white placeholder-purple-300/35 outline-none focus:border-cyan-300"
          />

          {errorMsg && (
            <p className="rounded-xl bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || inviteCode.length !== 6}
            className="btn-3d btn-3d-cyan min-h-[50px] w-full rounded-2xl py-3 font-display text-base font-bold text-white disabled:opacity-50"
          >
            {submitting ? 'Bergabung...' : 'Gabung Rawat Pet'}
          </button>
        </form>
      )}

      <BottomDock
        active="pet"
        petNeedsAttention={petAttentionCount > 0}
        petAttentionCount={petAttentionCount}
        onGoHome={onGoHome}
        onGoPet={() => (onBackToList ? onBackToList() : window.scrollTo({ top: 0, behavior: 'smooth' }))}
        onGoProfile={onGoProfile}
      />
    </div>
  );
};
