import React, { useState } from 'react';
import { ArrowRight, KeyRound, PlusCircle, Rocket, Users, X } from 'lucide-react';
import { BET_OPTIONS, GameCatalogItem, PlayerProfile } from '../types/game';
import { soundEngine } from '../lib/sound';
import { SpinningCoin } from './CoinIcon';
import { AppleEmoji } from './AppleEmoji';

interface RoomSetupModalProps {
  game: GameCatalogItem;
  profile: PlayerProfile;
  onClose: () => void;
  onCreateRoom: (params: { maxPlayers: number; bet: number }) => Promise<string | null>;
  onJoinRoom: (code: string) => Promise<string | null>;
  onPlayLudoInstead: () => void;
}

export const RoomSetupModal: React.FC<RoomSetupModalProps> = ({
  game,
  profile,
  onClose,
  onCreateRoom,
  onJoinRoom,
  onPlayLudoInstead,
}) => {
  const [mode, setMode] = useState<'choice' | 'create' | 'join'>('choice');
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [bet, setBet] = useState(0);
  const [roomCode, setRoomCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!game.available) {
    return (
      <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
        <div className="glass-3d animate-pop-in relative w-full max-w-sm overflow-hidden rounded-3xl p-6 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>

          <img
            src={game.image}
            alt={game.name}
            referrerPolicy="no-referrer"
            className="mx-auto mb-4 aspect-[4/3] w-48 rounded-2xl object-cover shadow-[0_8px_22px_rgba(0,0,0,0.6)] ring-1 ring-white/20"
          />
          <h2 className="font-display text-2xl font-bold text-white">{game.name}</h2>
          <p className="mt-1.5 text-sm text-purple-200/85">
            Hadir di <strong className="text-pink-300">{game.stageLabel}</strong>! Saat ini kita beresin{' '}
            <strong className="text-white">Ludo 3D</strong> dulu sampai mulus 100% antar 2 HP.
          </p>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPlayLudoInstead();
            }}
            className="btn-3d btn-3d-primary mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display text-base font-bold text-white"
          >
            <Rocket className="h-4 w-4" />
            Main Ludo Sekarang
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-2.5 w-full py-2 text-xs font-semibold text-purple-200/75 hover:text-white"
          >
            Kembali ke Lobby
          </button>
        </div>
      </div>
    );
  }

  const handleCreate = async () => {
    setBusy(true);
    setErrorMsg(null);
    const err = await onCreateRoom({ maxPlayers, bet });
    setBusy(false);
    if (err) {
      soundEngine.playError();
      setErrorMsg(err);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    const err = await onJoinRoom(roomCode);
    setBusy(false);
    if (err) {
      soundEngine.playError();
      setErrorMsg(err);
    }
  };

  const playerCounts = Array.from(
    { length: game.maxPlayers - game.minPlayers + 1 },
    (_, i) => game.minPlayers + i
  );

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
      <div className="glass-3d animate-pop-in relative w-full max-w-md rounded-3xl p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <img
            src={game.image}
            alt={game.name}
            referrerPolicy="no-referrer"
            className="h-14 w-16 rounded-2xl object-cover ring-1 ring-white/25"
          />
          <div>
            <h2 className="font-display text-2xl font-bold text-white">{game.name}</h2>
            <p className="text-xs text-purple-200/80">
              {mode === 'choice'
                ? 'Pilih buat room baru atau masuk pakai kode'
                : mode === 'create'
                  ? 'Atur jumlah pemain & taruhan coin'
                  : 'Masukkan kode room 6 karakter dari teman'}
            </p>
          </div>
        </div>

        {mode === 'choice' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setErrorMsg(null);
                setMode('create');
              }}
              className="btn-3d btn-3d-primary flex min-h-[118px] flex-col items-center justify-center gap-2 rounded-3xl p-5 text-white"
            >
              <PlusCircle className="h-8 w-8" />
              <span className="font-display text-lg font-bold">Buat Room</span>
              <span className="text-[11px] text-white/80">Jadi host & share kode</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setErrorMsg(null);
                setMode('join');
              }}
              className="btn-3d btn-3d-cyan flex min-h-[118px] flex-col items-center justify-center gap-2 rounded-3xl p-5 text-white"
            >
              <KeyRound className="h-8 w-8" />
              <span className="font-display text-lg font-bold">Masuk Room</span>
              <span className="text-[11px] text-white/80">Pakai kode 6 huruf/angka</span>
            </button>
          </div>
        )}

        {mode === 'create' && (
          <div className="space-y-4">
            <div>
              <span className="mb-2 flex items-center gap-1.5 text-xs font-bold text-purple-200">
                <Users className="h-3.5 w-3.5" /> Jumlah Pemain
              </span>
              <div className="grid grid-cols-3 gap-2">
                {playerCounts.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setMaxPlayers(n);
                    }}
                    className={`btn-3d rounded-2xl py-3 font-display text-sm font-bold ${
                      maxPlayers === n ? 'btn-3d-primary text-white' : 'btn-3d-dark text-purple-200'
                    }`}
                  >
                    {n} Pemain
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 flex items-center gap-1.5 text-xs font-bold text-purple-200">
                <SpinningCoin size={14} /> Taruhan Coin
                {profile.isOwner && (
                  <span className="ml-auto text-[11px] font-semibold text-amber-300">
                    Gratis khusus Owner
                  </span>
                )}
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {BET_OPTIONS.map((amt) => {
                  const cannotAfford = !profile.isOwner && profile.coins < amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      disabled={cannotAfford}
                      onClick={() => {
                        soundEngine.playClick();
                        setBet(amt);
                      }}
                      className={`btn-3d rounded-2xl py-2.5 font-display text-xs font-bold tabular-nums disabled:opacity-40 disabled:cursor-not-allowed ${
                        bet === amt ? 'btn-3d-gold' : 'btn-3d-dark text-purple-100'
                      }`}
                    >
                      {amt === 0 ? 'Gratis' : amt.toLocaleString('id-ID')}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleCreate}
              className="btn-3d btn-3d-green flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold text-white disabled:opacity-60"
            >
              <span>{busy ? 'Membuat Room...' : 'Buat Room Sekarang'}</span>
              <AppleEmoji emoji="🎲" size={18} />
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('choice');
                setErrorMsg(null);
              }}
              className="w-full py-1.5 text-xs font-semibold text-purple-200/75 hover:text-white"
            >
              Kembali
            </button>
          </div>
        )}

        {mode === 'join' && (
          <form onSubmit={handleJoin} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-purple-200">
                Kode Room (6 Karakter)
              </span>
              <input
                type="text"
                autoFocus
                maxLength={6}
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                  setErrorMsg(null);
                }}
                placeholder="AB12CD"
                className="w-full rounded-2xl border border-sky-400/45 bg-[#0e0624]/90 px-4 py-4 text-center font-display text-2xl font-bold tracking-[0.28em] text-white uppercase outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-400/35"
              />
            </label>

            {errorMsg && (
              <p className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || roomCode.length < 6}
              className="btn-3d btn-3d-cyan flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold text-white disabled:opacity-55"
            >
              <span>{busy ? 'Mencari Room...' : 'Gabung Room'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('choice');
                setErrorMsg(null);
              }}
              className="w-full py-1.5 text-xs font-semibold text-purple-200/75 hover:text-white"
            >
              Kembali
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
