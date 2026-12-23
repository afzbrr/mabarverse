import React, { useEffect, useState } from 'react';
import { Check, Search, Send, X } from 'lucide-react';
import { PlayerDoc, PlayerProfile } from '../types/game';
import {
  executeCoinTransfer,
  MIN_TRANSFER_AMOUNT,
  searchPlayersByName,
} from '../lib/playerService';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { SpinningCoin } from './CoinIcon';

interface TransferCoinModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onSuccess: (recipientName: string, amount: number) => void;
}

const QUICK_AMOUNTS = [50, 100, 500, 1000] as const;

export const TransferCoinModal: React.FC<TransferCoinModalProps> = ({
  profile,
  onClose,
  onSuccess,
}) => {
  const [queryText, setQueryText] = useState('');
  const [results, setResults] = useState<PlayerDoc[]>([]);
  const [searching, setSearching] = useState(true);
  const [selected, setSelected] = useState<PlayerDoc | null>(null);
  const [amountStr, setAmountStr] = useState('100');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSearching(true);
    const t = window.setTimeout(async () => {
      const list = await searchPlayersByName(queryText, profile.id);
      if (!cancelled) {
        setResults(list);
        setSearching(false);
      }
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [queryText, profile.id]);

  const parsedAmount = Math.floor(Number(amountStr) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.unlock();
    setErrorMsg(null);

    if (!selected) {
      soundEngine.playError();
      setErrorMsg('Pilih pemain tujuan dari daftar dulu!');
      return;
    }
    if (selected.id === profile.id) {
      soundEngine.playError();
      setErrorMsg('Tidak bisa transfer coin ke diri sendiri!');
      return;
    }
    if (parsedAmount < MIN_TRANSFER_AMOUNT) {
      soundEngine.playError();
      setErrorMsg(`Minimal transfer ${MIN_TRANSFER_AMOUNT} coin ya!`);
      return;
    }
    if (!profile.isOwner && parsedAmount > profile.coins) {
      soundEngine.playError();
      setErrorMsg(`Saldo kamu tidak cukup! Maksimal ${profile.coins.toLocaleString('id-ID')} coin.`);
      return;
    }

    setSending(true);
    const res = await executeCoinTransfer({
      fromProfile: profile,
      toPlayerId: selected.id,
      amount: parsedAmount,
    });
    setSending(false);

    if (!res.ok) {
      soundEngine.playError();
      setErrorMsg(res.error);
      return;
    }

    soundEngine.playCoin();
    onSuccess(selected.name, parsedAmount);
    onClose();
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-3 py-6 backdrop-blur-md">
      <div className="glass-3d animate-pop-in thin-scroll relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl p-5 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup transfer coin"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-[0_4px_0_#064e3b]">
            <Send className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-white">Transfer Coin</h2>
            <p className="flex items-center gap-1 text-xs font-semibold text-yellow-200">
              <SpinningCoin size={14} />
              Saldo: {profile.isOwner ? 'Tidak Terbatas (∞)' : profile.coins.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Player Search */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-purple-200">
              Cari Pemain Tujuan
            </span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/70" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => {
                  setQueryText(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="Ketik nama pemain..."
                className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 py-3 pl-10 pr-4 text-sm font-semibold text-white placeholder-purple-300/45 outline-none focus:border-emerald-400"
              />
            </div>

            {/* Search Results */}
            <div className="thin-scroll mt-2.5 max-h-44 space-y-1.5 overflow-y-auto rounded-2xl border border-purple-400/20 bg-black/25 p-2">
              {searching ? (
                <p className="py-5 text-center text-xs font-medium text-purple-200/70">
                  Mencari pemain...
                </p>
              ) : results.length === 0 ? (
                <p className="py-5 text-center text-xs font-medium text-purple-200/70">
                  Pemain tidak ditemukan.
                </p>
              ) : (
                results.map((p) => {
                  const isSel = selected?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelected(p);
                        setErrorMsg(null);
                      }}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${
                        isSel
                          ? 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                          : 'border-transparent bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PlayerAvatar
                          gender={p.gender}
                          avatarId={p.avatarId}
                          color={p.avatarColor}
                          isOwner={p.isOwner}
                          size={36}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-display text-sm font-bold text-white">
                              {p.name}
                            </span>
                            {p.isOwner && <OwnerBadge compact />}
                          </div>
                          <span className="text-[11px] font-medium text-purple-200/70">
                            {p.gender === 'female' ? 'Perempuan' : 'Laki-laki'}
                          </span>
                        </div>
                      </div>
                      {isSel && (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Preview */}
          {selected && (
            <div className="flex items-center justify-between rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2">
              <div className="flex items-center gap-2">
                <PlayerAvatar
                  gender={selected.gender}
                  avatarId={selected.avatarId}
                  color={selected.avatarColor}
                  isOwner={selected.isOwner}
                  size={34}
                />
                <span className="text-xs font-bold text-emerald-100">
                  Kirim ke <strong className="text-white">{selected.name}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-bold text-emerald-200 hover:text-white"
              >
                Ganti
              </button>
            </div>
          )}

          {/* Amount Input */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-purple-200">
              Jumlah Coin (Minimal {MIN_TRANSFER_AMOUNT})
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={MIN_TRANSFER_AMOUNT}
              value={amountStr}
              onChange={(e) => {
                setAmountStr(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Contoh: 500"
              className="w-full rounded-2xl border border-yellow-300/40 bg-[#0e0624]/85 px-4 py-3 font-display text-lg font-bold text-yellow-200 tabular-nums outline-none focus:border-yellow-300"
            />
            <div className="mt-2 grid grid-cols-4 gap-2">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setAmountStr(String(val));
                    setErrorMsg(null);
                  }}
                  className="btn-3d btn-3d-dark rounded-xl py-1.5 font-display text-xs font-bold text-yellow-200"
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={sending || !selected}
            className="btn-3d btn-3d-green flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold text-white disabled:opacity-50"
          >
            <Send className="h-5 w-5" />
            {sending ? 'Mengirim...' : 'Kirim Coin'}
          </button>
        </form>
      </div>
    </div>
  );
};
