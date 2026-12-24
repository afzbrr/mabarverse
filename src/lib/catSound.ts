// Formant-synthesized cute cat sounds via Web Audio API (zero external audio files).
// Uses multi-harmonic excitation + dual parallel vocal-tract bandpass filters (F1/F2)
// so meows, purrs, chirps, bites, water, and toy bells sound genuinely warm & cat-like.

const SOUND_PREF_KEY = 'mabarverse_pet_sound_v1';

export type MeowVariant = 'short' | 'hungry' | 'mew' | 'auto';

function loadSoundPref(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_PREF_KEY);
    if (raw === 'off') return false;
    return true;
  } catch {
    return true;
  }
}

function saveSoundPref(val: boolean): void {
  try {
    localStorage.setItem(SOUND_PREF_KEY, val ? 'on' : 'off');
  } catch {
    // ignore storage errors
  }
}

class CatSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = loadSoundPref();
  private lastMeowAt = 0;
  private lastAmbientAt = 0;
  private purrNodes: { stop: () => void } | null = null;
  private purrTimer: number | null = null;

  private ensureCtx(): { ctx: AudioContext; out: AudioNode } | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Gentle master chain: lowpass softens digital edges + soft limiter prevents startling spikes
      const lpf = this.ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 3400;
      lpf.Q.value = 0.6;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;

      this.masterGain.connect(lpf);
      lpf.connect(comp);
      comp.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return { ctx: this.ctx, out: this.masterGain ?? this.ctx.destination };
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setEnabled(val: boolean): void {
    this.enabled = val;
    saveSoundPref(val);
    if (!val) {
      this.stopPurr();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  // Soft vocal-tract formant meow: rose-fall contour + vibrato + dual vowel filters (m-e-a-o-w)
  playMeow(variant: MeowVariant = 'auto', force = false): void {
    const nowMs = Date.now();
    if (!force && nowMs - this.lastMeowAt < 650) return;
    this.lastMeowAt = nowMs;

    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;

    const pick: Exclude<MeowVariant, 'auto'> =
      variant === 'auto'
        ? (['short', 'mew', 'hungry'] as const)[Math.floor(Math.random() * 3)]
        : variant;

    const pitchJitter = 0.92 + Math.random() * 0.16;
    const durJitter = 0.9 + Math.random() * 0.22;

    const cfg =
      pick === 'mew'
        ? {
            dur: 0.34 * durJitter,
            fStart: 690 * pitchJitter,
            fPeak: 1080 * pitchJitter,
            fMid: 960 * pitchJitter,
            fEnd: 740 * pitchJitter,
            f1Start: 700,
            f1Peak: 1050,
            f1End: 650,
            f2Start: 1850,
            f2Peak: 2450,
            f2End: 1550,
            vol: 0.13,
            vibDepth: 11,
            breathVol: 0.018,
          }
        : pick === 'hungry'
          ? {
              dur: 0.78 * durJitter,
              fStart: 420 * pitchJitter,
              fPeak: 760 * pitchJitter,
              fMid: 650 * pitchJitter,
              fEnd: 375 * pitchJitter,
              f1Start: 460,
              f1Peak: 940,
              f1End: 410,
              f2Start: 1200,
              f2Peak: 2050,
              f2End: 920,
              vol: 0.15,
              vibDepth: 14,
              breathVol: 0.022,
            }
          : {
              dur: 0.48 * durJitter,
              fStart: 495 * pitchJitter,
              fPeak: 865 * pitchJitter,
              fMid: 720 * pitchJitter,
              fEnd: 470 * pitchJitter,
              f1Start: 520,
              f1Peak: 980,
              f1End: 480,
              f2Start: 1380,
              f2Peak: 2180,
              f2End: 1080,
              vol: 0.145,
              vibDepth: 10,
              breathVol: 0.02,
            };

    // Harmonic excitation (soft sawtooth + detuned triangle gives warm feline vocal chord grain)
    const srcA = ctx.createOscillator();
    const srcB = ctx.createOscillator();
    srcA.type = 'sawtooth';
    srcB.type = 'triangle';

    // Gentle pitch contour
    const tPeak = now + cfg.dur * 0.24;
    const tMid = now + cfg.dur * 0.56;
    const tEnd = now + cfg.dur;

    [srcA, srcB].forEach((osc, i) => {
      const mul = i === 0 ? 1 : 2.003; // subtle second harmonic shimmer
      osc.frequency.setValueAtTime(cfg.fStart * mul, now);
      osc.frequency.exponentialRampToValueAtTime(cfg.fPeak * mul, tPeak);
      osc.frequency.exponentialRampToValueAtTime(cfg.fMid * mul, tMid);
      osc.frequency.exponentialRampToValueAtTime(cfg.fEnd * mul, tEnd);
    });

    // Natural mid-meow vibrato
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = 6.2 + Math.random() * 1.4;
    vibGain.gain.setValueAtTime(0.5, now);
    vibGain.gain.linearRampToValueAtTime(cfg.vibDepth, tPeak + 0.05);
    vibGain.gain.linearRampToValueAtTime(2, tEnd);
    vib.connect(vibGain);
    vibGain.connect(srcA.frequency);
    vibGain.connect(srcB.frequency);

    // Pre-mix excitation
    const excGain = ctx.createGain();
    excGain.gain.value = 0.6;
    const bGain = ctx.createGain();
    bGain.gain.value = 0.35;
    srcA.connect(excGain);
    srcB.connect(bGain);
    bGain.connect(excGain);

    // Add soft breathy air ("h" / kitten fuzz)
    const breath = ctx.createBufferSource();
    breath.buffer = this.createNoiseBuffer(ctx, cfg.dur + 0.06);
    const breathFilter = ctx.createBiquadFilter();
    breathFilter.type = 'bandpass';
    breathFilter.frequency.setValueAtTime(1600, now);
    breathFilter.frequency.exponentialRampToValueAtTime(2200, tPeak);
    breathFilter.Q.value = 1.6;
    const breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0.0001, now);
    breathGain.gain.linearRampToValueAtTime(cfg.breathVol, now + 0.05);
    breathGain.gain.exponentialRampToValueAtTime(0.0001, tEnd);
    breath.connect(breathFilter);
    breathFilter.connect(breathGain);

    // Dual parallel vocal tract formant filters (F1 = vowel openness, F2 = brightness "i->a->o")
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 3.2;
    f1.frequency.setValueAtTime(cfg.f1Start, now);
    f1.frequency.exponentialRampToValueAtTime(cfg.f1Peak, tPeak);
    f1.frequency.exponentialRampToValueAtTime(cfg.f1End, tEnd);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 4.2;
    f2.frequency.setValueAtTime(cfg.f2Start, now);
    f2.frequency.exponentialRampToValueAtTime(cfg.f2Peak, tPeak);
    f2.frequency.exponentialRampToValueAtTime(cfg.f2End, tEnd);

    const f1Gain = ctx.createGain();
    f1Gain.gain.value = 0.78;
    const f2Gain = ctx.createGain();
    f2Gain.gain.value = 0.34;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(cfg.vol, now + 0.055);
    env.gain.setValueAtTime(cfg.vol * 0.92, tPeak);
    env.gain.exponentialRampToValueAtTime(cfg.vol * 0.65, tMid);
    env.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.03);

    excGain.connect(f1);
    excGain.connect(f2);
    f1.connect(f1Gain);
    f2.connect(f2Gain);
    f1Gain.connect(env);
    f2Gain.connect(env);
    breathGain.connect(env);
    env.connect(out);

    srcA.start(now);
    srcB.start(now);
    vib.start(now);
    breath.start(now);
    const stopAt = tEnd + 0.06;
    srcA.stop(stopAt);
    srcB.stop(stopAt);
    vib.stop(stopAt);
    breath.stop(stopAt);
  }

  // Soft ambient meow sparingly used so the cat feels alive without being noisy
  playAmbientMeow(): void {
    const nowMs = Date.now();
    if (nowMs - this.lastAmbientAt < 18000) return;
    this.lastAmbientAt = nowMs;
    this.playMeow(Math.random() > 0.45 ? 'mew' : 'short');
  }

  // Warm rhythmic purring loop — feels like a tiny cozy motor against your chest
  startPurr(): void {
    if (this.purrNodes) return;
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 2.0);
    noise.loop = true;

    const tone = ctx.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = 26;

    const band = ctx.createBiquadFilter();
    band.type = 'lowpass';
    band.frequency.value = 140;
    band.Q.value = 1.4;

    // 25Hz purr flutter
    const flutter = ctx.createOscillator();
    flutter.type = 'sine';
    flutter.frequency.value = 25.5;
    const flutterGain = ctx.createGain();
    flutterGain.gain.value = 0.045;

    // Slow inhale/exhale breathing cycle (~0.45Hz)
    const breathLfo = ctx.createOscillator();
    breathLfo.type = 'sine';
    breathLfo.frequency.value = 0.48;
    const breathGain = ctx.createGain();
    breathGain.gain.value = 0.032;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.25);

    const toneGain = ctx.createGain();
    toneGain.gain.value = 0.14;

    noise.connect(band);
    tone.connect(toneGain);
    toneGain.connect(band);
    band.connect(env);
    flutter.connect(flutterGain);
    flutterGain.connect(env.gain);
    breathLfo.connect(breathGain);
    breathGain.connect(env.gain);
    env.connect(out);

    noise.start(now);
    tone.start(now);
    flutter.start(now);
    breathLfo.start(now);

    this.purrNodes = {
      stop: () => {
        try {
          const t = ctx.currentTime;
          env.gain.cancelScheduledValues(t);
          env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
          const stopAt = t + 0.38;
          noise.stop(stopAt);
          tone.stop(stopAt);
          flutter.stop(stopAt);
          breathLfo.stop(stopAt);
        } catch {
          // ignore already stopped
        }
      },
    };
  }

  stopPurr(): void {
    if (this.purrTimer !== null) {
      window.clearTimeout(this.purrTimer);
      this.purrTimer = null;
    }
    if (this.purrNodes) {
      this.purrNodes.stop();
      this.purrNodes = null;
    }
  }

  playPurr(durationMs = 1350): void {
    this.startPurr();
    if (this.purrTimer !== null) window.clearTimeout(this.purrTimer);
    this.purrTimer = window.setTimeout(() => {
      this.stopPurr();
    }, durationMs);
  }

  // Cute rising "mrrp!" trill / greeting chirp
  playTrill(): void {
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;
    const p = 0.94 + Math.random() * 0.14;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340 * p, now);
    osc.frequency.exponentialRampToValueAtTime(790 * p, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(920 * p, now + 0.32);

    // Fast rolled-R flutter
    const trill = ctx.createOscillator();
    const trillGain = ctx.createGain();
    trill.type = 'sine';
    trill.frequency.value = 30;
    trillGain.gain.setValueAtTime(42, now);
    trillGain.gain.exponentialRampToValueAtTime(14, now + 0.28);
    trill.connect(trillGain);
    trillGain.connect(osc.frequency);

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(620, now);
    f1.frequency.exponentialRampToValueAtTime(1450, now + 0.28);
    f1.Q.value = 2.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(f1);
    f1.connect(gain);
    gain.connect(out);

    osc.start(now);
    trill.start(now);
    osc.stop(now + 0.38);
    trill.stop(now + 0.38);
  }

  playStartled(): void {
    this.playTrill();
  }

  // Soft crunchy nibbles + tiny wet lip-lick between bites
  playEat(): void {
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.24 + Math.random() * 0.04;
      // Soft crunch burst
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 0.09);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(750 + Math.random() * 350, t);
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(t);

      // Little soft lip smack
      if (i % 2 === 1) {
        const lt = t + 0.1;
        const lOsc = ctx.createOscillator();
        const lGain = ctx.createGain();
        lOsc.type = 'sine';
        lOsc.frequency.setValueAtTime(420, lt);
        lOsc.frequency.exponentialRampToValueAtTime(920, lt + 0.055);
        lGain.gain.setValueAtTime(0.0001, lt);
        lGain.gain.linearRampToValueAtTime(0.032, lt + 0.01);
        lGain.gain.exponentialRampToValueAtTime(0.0001, lt + 0.065);
        lOsc.connect(lGain);
        lGain.connect(out);
        lOsc.start(lt);
        lOsc.stop(lt + 0.07);
      }
    }
  }

  // Gentle water splash + playful bubble bloop
  playSplash(): void {
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 0.24);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.exponentialRampToValueAtTime(460, now + 0.22);
    bp.Q.value = 1.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now);

    this.playBubblePop(0.04);
  }

  playBubblePop(delaySec = 0): void {
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const t = ctx.currentTime + delaySec;
    const base = 360 + Math.random() * 240;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 2.4, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  // Soft rhythmic sleep breathing exhale
  playSleepBreath(): void {
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 1.4);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, now);
    lp.frequency.exponentialRampToValueAtTime(190, now + 1.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.025, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    src.connect(lp);
    lp.connect(g);
    g.connect(out);
    src.start(now);
  }

  // Delicate tiny toy bell chime
  playToyBell(): void {
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;

    [1980, 2970].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq + Math.random() * 40, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.045 : 0.022, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (i === 0 ? 0.28 : 0.16));
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  // Soft playful springy "poing" when pouncing at a toy
  playPounce(): void {
    const handle = this.ensureCtx();
    if (!handle) return;
    const { ctx, out } = handle;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.22);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.26);
    this.playToyBell();
  }
}

export const catSoundEngine = new CatSoundEngine();
