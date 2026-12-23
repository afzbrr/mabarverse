import React, { useEffect, useMemo, useState } from 'react';
import { Crown, Medal, Search, Trophy, Users, Wifi, X } from 'lucide-react';
import { PlayerDoc } from '../types/game';
import {
  formatRelativeTime,
  isPlayerEffectivelyOnline,
  subscribeToLeaderboardPlayers,
} from '../lib/playerService';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { SpinningCoin } from './CoinIcon';

interface OwnerPanelModalProps {
  onClose: () => void;
}

type LeaderboardTab = 'all' | 'online' | 'coins';

export const OwnerPanelModal: React.FC<OwnerPanelModalProps> = ({ onClose }) => {
  const [players, setPlayers] = useState<PlayerDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<LeaderboardTab>('all');
  const [search, setSearch] = useState('');
  const [, setTick] = useState(0);

  // Live Firestore subscription (Owner Faiz is filtered out inside service)
  useEffect(() => {
    const unsub = subscribeToLeaderboardPlayers((list) => {
      setPlayers(list);
      setLoading(false);
    });
    // Refresh relative online statuses every 15s
    const timer = window.setInterval(() => setTick((n) => n + 1), 15_000);
    return () => {
      unsub();
      window.clearInterval(timer);
    };
  }, []);

  const filteredList = useMemo(() => {
    const clean = search.trim().toLowerCase().replace(/^@+/, '');
    const base = clean
      ? players.filter(
          (p) =>
            p.name.toLowerCase().includes(clean) ||
            (p.username ?? '').toLowerCase().includes(clean)
        )
      : players;

    if (tab === 'online') {
      return base
        .filter((p) => isPlayerEffectivelyOnline(p))
        .sort((a, b) => (b.lastActive ?? 0) - (a.lastActive ?? 0));
    }

    if (tab === 'coins') {
      return [...base].sort((a, b) => (b.coins ?? 0) - (a.coins ?? 0));
    }

    // 'all': newest registered first (fallback to lastActive)
    return [...base].sort((a, b) => {
      const aTime =
        a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
          ? (a.createdAt as { toMillis: () => number }).toMillis()
          : a.lastActive ?? 0;
      const bTime =
        b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
          ? (b.createdAt as { toMillis: () => number }).toMillis()
          : b.lastActive ?? 0;
      return bTime - aTime;
    });
  }, [players, tab, search]);

  const onlineCount = useMemo(
    () => players.filter((p) => isPlayerEffectivelyOnline(p)).length,
    [players]
  );

  const renderRankBadge = (idx: number) => {
    if (idx === 0) {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-200 to-amber-500 shadow-[0_0_14px_rgba(251,191,36,0.75)]">
          <Crown className="h-4.5 w-4.5 fill-amber-950 text-amber-950" />
        </span>
      );
    }
    if (idx === 1) {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-400 shadow-[0_0_12px_rgba(226,232,240,0.5)]">
          <Medal className="h-4.5 w-4.5 text-slate-900" />
        </span>
      );
    }
    if (idx === 2) {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-300 to-amber-700 shadow-[0_0_12px_rgba(217,119,6,0.5)]">
          <Medal className="h-4.5 w-4.5 text-amber-950" />
        </span>
      );
    }
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 font-display text-xs font-bold text-amber-100 tabular-nums">
        #{idx + 1}
      </span>
    );
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-3 py-4 backdrop-blur-md">
      <div className="animate-pop-in relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#231405]/95 via-[#180a30]/96 to-[#0c051c]/98 p-4 shadow-[0_0_48px_rgba(245,158,11,0.35)] sm:p-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel owner"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-amber-400/20 text-amber-100 hover:bg-amber-400/35"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Golden Header */}
        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 shadow-[0_4px_0_#78350f,0_0_20px_rgba(251,191,36,0.7)]">
            <Crown className="h-6 w-6 fill-amber-950 text-amber-950" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-yellow-200">
              Panel Owner
            </h2>
            <p className="text-xs font-medium text-amber-100/75">
              Total {players.length} pemain · {onlineCount} sedang online
            </p>
          </div>
        </div>

        {/* 3 Leaderboard Tabs */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-amber-300/25 bg-black/35 p-1">
          {(
            [
              { id: 'all' as const, label: 'Semua Pemain', icon: Users },
              { id: 'online' as const, label: 'Pemain Aktif', icon: Wifi },
              { id: 'coins' as const, label: 'Coin Terbanyak', icon: Trophy },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTab(item.id);
                }}
                className={`flex min-h-[42px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-bold transition sm:flex-row sm:gap-1.5 sm:text-xs ${
                  active
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 shadow-md'
                    : 'text-amber-100/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-200/70" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari @username atau nama..."
            className="w-full rounded-2xl border border-amber-300/30 bg-[#0d061d]/85 py-2.5 pl-10 pr-4 text-sm font-semibold text-white placeholder-amber-100/40 outline-none focus:border-amber-300"
          />
        </div>

        {/* Realtime Player List */}
        <div className="thin-scroll mt-3 flex-1 space-y-2 overflow-y-auto pr-0.5">
          {loading ? (
            <div className="py-12 text-center text-sm font-semibold text-amber-100/75">
              Memuat data pemain...
            </div>
          ) : filteredList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-amber-300/25 py-12 text-center text-xs font-medium text-amber-100/70">
              {tab === 'online'
                ? 'Belum ada pemain yang sedang online saat ini.'
                : 'Tidak ada pemain yang cocok dengan pencarian.'}
            </div>
          ) : (
            filteredList.map((p, idx) => {
              const online = isPlayerEffectivelyOnline(p);
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2.5 rounded-2xl border px-3 py-2.5 transition ${
                    tab === 'coins' && idx === 0
                      ? 'border-yellow-300/65 bg-amber-500/20'
                      : 'border-amber-300/15 bg-white/5'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {tab === 'coins' && renderRankBadge(idx)}

                    <div className="relative shrink-0">
                      <PlayerAvatar
                        gender={p.gender}
                        avatarId={p.avatarId}
                        color={p.avatarColor}
                        size={42}
                      />
                      {tab === 'online' && (
                        <span
                          className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-[#12072b] bg-emerald-400 shadow-[0_0_8px_#34d399]"
                          title="Online"
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display text-sm font-bold text-white">
                          {p.name}
                        </span>
                        {tab !== 'online' && online && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                        )}
                      </div>
                      <p className="truncate text-[11px] font-medium text-amber-100/65">
                        {p.username && (
                          <span className="mr-1.5 font-semibold text-cyan-300/90">
                            @{p.username} ·
                          </span>
                        )}
                        {online ? 'Online sekarang' : `Aktif ${formatRelativeTime(p.lastActive)}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 rounded-xl border border-yellow-300/30 bg-black/35 px-2.5 py-1">
                    <SpinningCoin size={14} />
                    <span className="font-display text-xs font-bold text-yellow-200 tabular-nums sm:text-sm">
                      {p.coins.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
