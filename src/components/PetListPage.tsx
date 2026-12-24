import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Droplets,
  Heart,
  KeyRound,
  MoreVertical,
  Pencil,
  Plus,
  Smile,
  Trash2,
  Users,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { MAX_PETS_PER_PLAYER, PetDoc } from '../types/pet';
import {
  cancelReleaseRequest,
  computeLivePetStats,
  getCoParentName,
  getPetUrgency,
  renamePet,
  requestOrReleasePet,
} from '../lib/petService';
import { catSoundEngine } from '../lib/catSound';
import { soundEngine } from '../lib/sound';
import { CatCharacter } from './CatCharacter';
import { PlayerAvatar } from './PlayerAvatar';
import { AppleEmoji } from './AppleEmoji';
import { BottomDock } from './BottomDock';

interface PetListPageProps {
  pets: PetDoc[];
  profile: PlayerProfile;
  attentionCount: number;
  onSelectPet: (petId: string) => void;
  onAddNewPet: () => void;
  onJoinCode: () => void;
  onGoHome: () => void;
  onGoProfile: () => void;
}

export const PetListPage: React.FC<PetListPageProps> = ({
  pets,
  profile,
  attentionCount,
  onSelectPet,
  onAddNewPet,
  onJoinCode,
  onGoHome,
  onGoProfile,
}) => {
  const [sortByUrgent, setSortByUrgent] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<PetDoc | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [releaseTarget, setReleaseTarget] = useState<PetDoc | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200);
  };

  const sortedPets = useMemo(() => {
    const arr = [...pets];
    if (sortByUrgent) {
      arr.sort((a, b) => {
        const ua = getPetUrgency(a);
        const ub = getPetUrgency(b);
        if (ua.needsAttention !== ub.needsAttention) return ua.needsAttention ? -1 : 1;
        return ua.minStat - ub.minStat;
      });
    } else {
      arr.sort((a, b) => (b.level ?? 1) - (a.level ?? 1));
    }
    return arr;
  }, [pets, sortByUrgent]);

  const atLimit = !profile.isOwner && pets.length >= MAX_PETS_PER_PLAYER;

  const handleAddClick = () => {
    soundEngine.unlock();
    if (atLimit) {
      soundEngine.playError();
      showNotice('Pet kamu sudah banyak, rawat yang ada dulu ya');
      return;
    }
    soundEngine.playClick();
    onAddNewPet();
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget) return;
    setBusy(true);
    const res = await renamePet({ petId: renameTarget.id, profile, newName: renameValue });
    setBusy(false);
    if (!res.ok) {
      soundEngine.playError();
      showNotice(res.error || 'Gagal ganti nama pet.');
      return;
    }
    soundEngine.playClick();
    showNotice(`Nama pet diganti jadi ${renameValue.trim()}!`);
    setRenameTarget(null);
  };

  const handleConfirmRelease = async () => {
    if (!releaseTarget) return;
    setBusy(true);
    const res = await requestOrReleasePet({ petId: releaseTarget.id, profile });
    setBusy(false);
    if (!res.ok) {
      soundEngine.playError();
      showNotice(res.error);
      return;
    }
    if (res.status === 'waiting_partner') {
      soundEngine.playClick();
      showNotice(`Menunggu persetujuan ${res.partnerName} untuk melepas ${releaseTarget.name}`);
    } else {
      soundEngine.playClick();
      showNotice(`${releaseTarget.name} telah dilepas.`);
    }
    setReleaseTarget(null);
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-3.5 pb-28 pt-3 sm:px-6 sm:pt-5">
      {/* Header Summary */}
      <header className="glass-3d flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-3">
        <div>
          <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
            Petku <AppleEmoji emoji="🐾" size={20} />
          </h1>
          <p className="text-xs font-medium text-purple-200/85">
            Kamu punya <strong className="text-white tabular-nums">{pets.length}</strong> pet
            {!profile.isOwner && (
              <span className="text-purple-300/75 tabular-nums"> / {MAX_PETS_PER_PLAYER}</span>
            )}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {attentionCount > 0 ? (
              <span className="font-bold text-rose-300 tabular-nums">
                {attentionCount} butuh dirawat
              </span>
            ) : (
              <span className="font-semibold text-emerald-300">Semua sehat &amp; senang</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSortByUrgent((v) => !v);
            }}
            className={`btn-3d flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
              sortByUrgent ? 'btn-3d-primary text-white' : 'btn-3d-dark text-purple-100'
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortByUrgent ? 'Butuh Rawat' : 'Level'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onJoinCode();
            }}
            className="btn-3d btn-3d-cyan flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Gabung Kode
          </button>
        </div>
      </header>

      {/* Notice Toast */}
      {toast && (
        <div className="animate-pop-in mt-3 rounded-2xl border border-amber-300/50 bg-[#231144]/95 px-4 py-2.5 text-center text-xs font-bold text-yellow-100 shadow-lg">
          {toast}
        </div>
      )}

      {/* Pet Cards Grid */}
      <section className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {sortedPets.map((pet) => {
          const stats = computeLivePetStats(pet);
          const urgency = getPetUrgency(pet);
          const coParent = getCoParentName(pet, profile.id);
          const mood: 'happy' | 'normal' | 'sad' | 'sleepy' = pet.isSleeping
            ? 'sleepy'
            : stats.hunger < 30 || stats.cleanliness < 30 || stats.happiness < 30
              ? 'sad'
              : stats.energy < 25
                ? 'sleepy'
                : 'happy';
          const releaseVotes = Array.isArray(pet.releaseVotes) ? pet.releaseVotes : [];
          const hasPartnerVote = releaseVotes.length > 0 && pet.parentIds.length > 1;
          const menuOpen = openMenuId === pet.id;

          return (
            <div
              key={pet.id}
              className={`glass-3d relative flex flex-col overflow-visible rounded-3xl p-2.5 transition-transform duration-200 hover:-translate-y-0.5 ${
                urgency.needsAttention ? 'ring-2 ring-rose-400/70' : ''
              }`}
            >
              {/* Red Urgency Exclamation Badge */}
              {urgency.needsAttention && urgency.label && (
                <div className="absolute -top-2 left-2.5 z-20 flex items-center gap-1 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-[0_2px_10px_rgba(244,63,94,0.65)]">
                  <AlertCircle className="h-3 w-3" />
                  <span>{urgency.label}</span>
                </div>
              )}

              {/* Three-Dots Menu Button */}
              <div className="absolute right-2 top-2 z-20">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playClick();
                    setOpenMenuId(menuOpen ? null : pet.id);
                  }}
                  aria-label={`Kelola ${pet.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-purple-100 backdrop-blur-sm hover:bg-black/65"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                {menuOpen && (
                  <div className="glass-3d animate-pop-in absolute right-0 top-9 z-30 w-36 overflow-hidden rounded-2xl p-1 shadow-2xl">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(null);
                        setRenameValue(pet.name);
                        setRenameTarget(pet);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold text-white hover:bg-white/10"
                    >
                      <Pencil className="h-3.5 w-3.5 text-cyan-300" />
                      Ganti Nama
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(null);
                        setReleaseTarget(pet);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Lepas Pet
                    </button>
                  </div>
                )}
              </div>

              {/* Clickable Card Body -> Open Pet Room */}
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  soundEngine.unlock();
                  catSoundEngine.playMeow();
                  onSelectPet(pet.id);
                }}
                className="flex w-full flex-col items-center text-center focus-visible:outline-none"
              >
                {/* Mini Cozy Backdrop with Living Cat */}
                <div className="relative flex h-32 w-full items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#4f3a6e] via-[#3d2c54] to-[#6b4430] pb-1.5 sm:h-36">
                  {/* Soft floor highlight */}
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#3a2216] to-transparent" />
                  <CatCharacter
                    breed={pet.breed}
                    accessory={pet.equippedAccessory}
                    action={pet.isSleeping ? 'sleep' : 'idle'}
                    mood={mood}
                    isDirty={stats.cleanliness < 35}
                    tempoSeed={pet.id}
                    size={pet.isSleeping ? 116 : 112}
                  />
                </div>

                {/* Name + Level + Hearts */}
                <div className="mt-2 w-full px-1">
                  <h2 className="truncate font-display text-base font-bold text-white">
                    {pet.name}
                  </h2>
                  <p className="mt-0.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-purple-200/85 tabular-nums">
                    <span className="text-amber-300">Lv.{pet.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 text-pink-300">
                      <Heart className="h-3 w-3 fill-pink-400 text-pink-400" />
                      {pet.affection}
                    </span>
                  </p>

                  {/* Parent avatars + co-parent tag */}
                  <div className="mt-1 flex items-center justify-center gap-1">
                    <div className="flex -space-x-1.5">
                      {Object.values(pet.parents ?? {}).map((par) => (
                        <PlayerAvatar
                          key={par.id}
                          gender={par.gender}
                          avatarId={par.id === profile.id ? profile.avatarId : par.avatarId}
                          color={par.id === profile.id ? profile.avatarColor : par.avatarColor}
                          isOwner={par.isOwner}
                          size={18}
                        />
                      ))}
                    </div>
                    {coParent ? (
                      <p className="inline-flex max-w-[96px] items-center gap-0.5 truncate text-[10px] font-bold text-cyan-200">
                        <Users className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{coParent}</span>
                      </p>
                    ) : pet.careMode !== 'solo' ? (
                      <p className="text-[10px] font-semibold text-cyan-300/80">
                        {pet.inviteCode}
                      </p>
                    ) : (
                      <span className="text-[10px] font-semibold text-purple-200/75">
                        {profile.name}
                      </span>
                    )}
                  </div>

                  {/* Pending release consent note */}
                  {hasPartnerVote && (
                    <p className="mt-1 text-[10px] font-bold text-amber-300">
                      Menunggu izin lepas
                    </p>
                  )}

                  {/* Compact 4 Status Icons */}
                  <div className="mt-2 grid grid-cols-4 gap-1 border-t border-white/10 pt-2">
                    {[
                      { icon: Utensils, val: stats.hunger, color: 'text-orange-300' },
                      { icon: Smile, val: stats.happiness, color: 'text-pink-300' },
                      { icon: Droplets, val: stats.cleanliness, color: 'text-cyan-300' },
                      { icon: Zap, val: stats.energy, color: 'text-emerald-300' },
                    ].map((st, i) => {
                      const Icon = st.icon;
                      const low = st.val < 35;
                      return (
                        <div key={i} className="flex flex-col items-center">
                          <Icon className={`h-3.5 w-3.5 ${low ? 'text-rose-400' : st.color}`} />
                          <span className={`text-[9px] font-bold tabular-nums ${low ? 'text-rose-300' : 'text-purple-100/80'}`}>
                            {Math.round(st.val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </button>
            </div>
          );
        })}

        {/* Last Card: + Tambah Pet */}
        <button
          type="button"
          onClick={handleAddClick}
          className={`flex min-h-[228px] flex-col items-center justify-center gap-2.5 rounded-3xl border-2 border-dashed p-4 text-center transition ${
            atLimit
              ? 'border-purple-400/25 bg-black/20 text-purple-300/60'
              : 'border-pink-400/55 bg-fuchsia-500/10 text-white hover:border-pink-300 hover:bg-fuchsia-500/20'
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-indigo-600 shadow-[0_5px_0_#3b0764]">
            <Plus className="h-7 w-7 text-white" />
          </span>
          <span className="font-display text-sm font-bold">Tambah Pet</span>
          <span className="text-[11px] font-medium text-purple-200/75">
            {atLimit
              ? `Maksimal ${MAX_PETS_PER_PLAYER} pet`
              : 'Adopsi kucing baru'}
          </span>
        </button>
      </section>

      {/* Rename Modal */}
      {renameTarget && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in relative w-full max-w-sm rounded-3xl p-5">
            <button
              type="button"
              onClick={() => setRenameTarget(null)}
              aria-label="Tutup"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-purple-200"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="font-display text-lg font-bold text-white">Ganti Nama Pet</h2>
            <form onSubmit={handleRenameSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                maxLength={15}
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-pink-400"
              />
              <button
                type="submit"
                disabled={busy}
                className="btn-3d btn-3d-green min-h-[46px] w-full rounded-2xl font-display text-sm font-bold text-white disabled:opacity-50"
              >
                {busy ? 'Menyimpan...' : 'Simpan Nama'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Release Confirmation Modal (Co-parent mutual consent protected!) */}
      {releaseTarget && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in relative w-full max-w-sm rounded-3xl p-5 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
              <Trash2 className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              Yakin mau lepas {releaseTarget.name}?
            </h2>
            <p className="mt-1.5 text-xs text-purple-200/85">
              Pet ini akan hilang selamanya.
            </p>

            {releaseTarget.parentIds.length > 1 && (
              <div className="mt-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-100">
                Pet ini dirawat bareng{' '}
                <strong>{getCoParentName(releaseTarget, profile.id)}</strong>. Keduanya harus
                setuju untuk melepas pet ini.
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  if ((releaseTarget.releaseVotes ?? []).includes(profile.id)) {
                    await cancelReleaseRequest({ petId: releaseTarget.id, profile });
                  }
                  setReleaseTarget(null);
                }}
                className="btn-3d btn-3d-dark min-h-[46px] rounded-2xl font-display text-sm font-bold text-white"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirmRelease()}
                className="btn-3d min-h-[46px] rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 font-display text-sm font-bold text-white shadow-[0_5px_0_#881337] disabled:opacity-50"
              >
                {busy
                  ? 'Memproses...'
                  : releaseTarget.parentIds.length > 1 &&
                      !(releaseTarget.releaseVotes ?? []).includes(profile.id) &&
                      (releaseTarget.releaseVotes ?? []).length > 0
                    ? 'Setuju Lepas'
                    : 'Ya Lepas'}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomDock
        active="pet"
        petNeedsAttention={attentionCount > 0}
        petAttentionCount={attentionCount}
        onGoHome={onGoHome}
        onGoPet={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onGoProfile={onGoProfile}
      />
    </div>
  );
};
