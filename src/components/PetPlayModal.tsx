import React, { useEffect, useRef, useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { CatBreedId } from '../types/pet';
import { catSoundEngine } from '../lib/catSound';
import { soundEngine } from '../lib/sound';
import { CatCharacter } from './CatCharacter';
import { SpinningCoin } from './CoinIcon';
import { AppleEmoji } from './AppleEmoji';

interface PetPlayModalProps {
  petName: string;
  breed: CatBreedId;
  accessory?: string | null;
  onFinish: (result: {
    gameLabel: string;
    score: number;
    coinsEarned: number;
    happinessGain: number;
    energyCost: number;
  }) => void;
  onClose: () => void;
}

type MiniGameMode = 'select' | 'yarn' | 'wand' | 'result';

export const PetPlayModal: React.FC<PetPlayModalProps> = ({
  petName,
  breed,
  accessory,
  onFinish,
  onClose,
}) => {
  const [mode, setMode] = useState<MiniGameMode>('select');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [ballPos, setBallPos] = useState({ x: 50, y: 50 });
  const [wandPos, setWandPos] = useState({ x: 50, y: 35 });
  const [catX, setCatX] = useState(50);
  const [catJump, setCatJump] = useState(false);
  const [finalLabel, setFinalLabel] = useState('');
  const [earnedCoins, setEarnedCoins] = useState(0);
  const arenaRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);

  const finishGame = (gameLabel: string, finalScore: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const coins = Math.min(80, Math.max(15, finalScore * 8));
    setFinalLabel(gameLabel);
    setEarnedCoins(coins);
    setScore(finalScore);
    setMode('result');
    soundEngine.playWin();
    catSoundEngine.playTrill();
    onFinish({
      gameLabel,
      score: finalScore,
      coinsEarned: coins,
      happinessGain: Math.min(34, 14 + finalScore * 2),
      energyCost: 12,
    });
  };

  // Timer for both mini-games
  useEffect(() => {
    if (mode !== 'yarn' && mode !== 'wand') return;
    finishedRef.current = false;
    setTimeLeft(15);
    setScore(0);

    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode]);

  useEffect(() => {
    if ((mode === 'yarn' || mode === 'wand') && timeLeft === 0) {
      finishGame(mode === 'yarn' ? 'Bola Benang' : 'Pancing Kucing', score);
    }
  }, [timeLeft, mode, score]);

  // Moving yarn ball
  useEffect(() => {
    if (mode !== 'yarn') return;
    const mover = window.setInterval(() => {
      setBallPos({
        x: 16 + Math.random() * 68,
        y: 18 + Math.random() * 62,
      });
    }, 1050);
    return () => window.clearInterval(mover);
  }, [mode]);

  const handleTapBall = () => {
    catSoundEngine.playPounce();
    setCatJump(true);
    window.setTimeout(() => setCatJump(false), 380);
    setScore((s) => s + 1);
    setCatX(ballPos.x);
    setBallPos({
      x: 16 + Math.random() * 68,
      y: 18 + Math.random() * 62,
    });
  };

  const handleMoveWand = (clientX: number, clientY: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.max(12, Math.min(88, ((clientX - rect.left) / rect.width) * 100));
    const ny = Math.max(12, Math.min(72, ((clientY - rect.top) / rect.height) * 100));
    setWandPos({ x: nx, y: ny });

    // Cat follows wand & jumps to catch when close!
    setCatX((prev) => prev + (nx - prev) * 0.25);
    if (ny > 36 && !catJump) {
      catSoundEngine.playToyBell();
      setCatJump(true);
      setScore((s) => s + 1);
      window.setTimeout(() => setCatJump(false), 450);
    }
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-3 backdrop-blur-md">
      <div className="glass-3d animate-pop-in relative w-full max-w-sm rounded-3xl p-5 text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup mini game"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        {mode === 'select' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Main Bareng {petName}
            </h2>
            <p className="text-xs text-purple-200/80">
              Pilih mini game seru — nambah Senang & dapat hadiah coin!
            </p>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('yarn');
              }}
              className="btn-3d btn-3d-primary flex w-full items-center gap-3 rounded-2xl p-4 text-left text-white"
            >
              <AppleEmoji emoji="🧶" size={34} />
              <div>
                <p className="font-display text-base font-bold">Tangkap Bola Benang</p>
                <p className="text-xs text-purple-100/85">Tap bola yang bergerak cepat selama 15 detik!</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('wand');
              }}
              className="btn-3d btn-3d-cyan flex w-full items-center gap-3 rounded-2xl p-4 text-left text-white"
            >
              <AppleEmoji emoji="🪶" size={34} />
              <div>
                <p className="font-display text-base font-bold">Pancing Kucing</p>
                <p className="text-xs text-sky-100/85">Gerakkan bulu pancing biar {petName} melompat!</p>
              </div>
            </button>
          </div>
        )}

        {(mode === 'yarn' || mode === 'wand') && (
          <div>
            <div className="mb-2 flex items-center justify-between pr-9 text-xs font-bold text-white tabular-nums">
              <span className="rounded-xl bg-white/10 px-2.5 py-1">
                Skor: {score}
              </span>
              <span className="rounded-xl bg-pink-500/30 px-2.5 py-1 text-pink-100">
                {timeLeft} dtk
              </span>
            </div>

            <div
              ref={arenaRef}
              onPointerMove={(e) => {
                if (mode === 'wand') handleMoveWand(e.clientX, e.clientY);
              }}
              onPointerDown={(e) => {
                if (mode === 'wand') handleMoveWand(e.clientX, e.clientY);
              }}
              className="relative h-72 w-full touch-none select-none overflow-hidden rounded-3xl border border-purple-300/30 bg-gradient-to-b from-[#311d47] via-[#1f1535] to-[#170f26]"
            >
              {/* Moving Cat */}
              <div
                className="pointer-events-none absolute bottom-1 z-10 -translate-x-1/2 transition-all duration-200"
                style={{ left: `${catX}%` }}
              >
                <CatCharacter
                  breed={breed}
                  accessory={accessory}
                  action={catJump ? 'play' : 'idle'}
                  mood="happy"
                  size={104}
                />
              </div>

              {mode === 'yarn' && (
                <button
                  type="button"
                  onClick={handleTapBall}
                  aria-label="Tap bola benang"
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-pink-400 to-rose-600 p-2.5 shadow-[0_0_22px_rgba(244,63,94,0.8)] transition-all duration-300 active:scale-90"
                  style={{ left: `${ballPos.x}%`, top: `${ballPos.y}%` }}
                >
                  <AppleEmoji emoji="🧶" size={30} />
                </button>
              )}

              {mode === 'wand' && (
                <div
                  className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${wandPos.x}%`, top: `${wandPos.y}%` }}
                >
                  <div className="flex flex-col items-center">
                    <span className="h-10 w-0.5 bg-amber-200/80" />
                    <AppleEmoji emoji="🪶" size={32} />
                  </div>
                </div>
              )}

              <p className="pointer-events-none absolute inset-x-0 top-2 text-[11px] font-semibold text-purple-100/80">
                {mode === 'yarn' ? 'Tap bola benangnya!' : 'Geser bulu pancing mendekati kucing!'}
              </p>
            </div>
          </div>
        )}

        {mode === 'result' && (
          <div className="space-y-3 py-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-600 shadow-[0_5px_0_#78350f]">
              <Trophy className="h-7 w-7 text-amber-950" />
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Seru Banget!
            </h2>
            <p className="text-sm text-purple-200">
              Main <strong>{finalLabel}</strong> · Skor <strong>{score}</strong>
            </p>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-yellow-300/50 bg-amber-500/20 px-4 py-2">
              <SpinningCoin size={20} />
              <span className="font-display text-base font-bold text-yellow-200 tabular-nums">
                +{earnedCoins} Coin
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-3d btn-3d-green mt-3 min-h-[48px] w-full rounded-2xl py-3 font-display text-sm font-bold text-white"
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
