// Lightweight Web Audio API sound & chill cosmic background music engine.
// Never uses external MP3 URLs and respects browser autoplay unlock policies.

class MabarAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private isMusicPlaying = false;
  private musicMuted = false;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock(): void {
    this.ensureContext();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick(): void {
    this.playTone(540, 0.06, 'triangle', 0.09, 0, 720);
  }

  playDiceRoll(): void {
    for (let i = 0; i < 6; i++) {
      this.playTone(220 + Math.random() * 240, 0.055, 'square', 0.045, i * 0.065, 160);
    }
    this.playTone(520, 0.14, 'triangle', 0.09, 0.42, 680);
  }

  playPawnHop(): void {
    this.playTone(340, 0.09, 'sine', 0.11, 0, 590);
  }

  playCapture(): void {
    this.playTone(620, 0.1, 'sawtooth', 0.07, 0, 260);
    this.playTone(440, 0.14, 'sawtooth', 0.07, 0.08, 170);
    this.playTone(760, 0.16, 'triangle', 0.1, 0.16, 980);
  }

  playCard(): void {
    this.playTone(460, 0.07, 'triangle', 0.08, 0, 820);
  }

  playYourTurn(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.1, 0.11);
  }

  playCoin(): void {
    this.playTone(987.77, 0.12, 'sine', 0.11, 0);
    this.playTone(1318.51, 0.28, 'sine', 0.12, 0.09);
  }

  playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.52, 0.64];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.5 : 0.16, 'triangle', 0.13, times[i]);
    });
  }

  playChatPop(): void {
    this.playTone(680, 0.07, 'sine', 0.06, 0, 920);
  }

  playError(): void {
    this.playTone(220, 0.14, 'sawtooth', 0.06, 0, 160);
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicMuted = !enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  private musicMaster: GainNode | null = null;
  private musicDelay: DelayNode | null = null;
  private musicNoiseBuf: AudioBuffer | null = null;

  private ensureMusicBus(ctx: AudioContext): { master: GainNode; delay: DelayNode } {
    if (!this.musicMaster) {
      const master = ctx.createGain();
      master.gain.value = 0.72;
      const warmLP = ctx.createBiquadFilter();
      warmLP.type = 'lowpass';
      warmLP.frequency.value = 3400;
      master.connect(warmLP);
      warmLP.connect(ctx.destination);
      this.musicMaster = master;
    }
    if (!this.musicDelay) {
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const fb = ctx.createGain();
      fb.gain.value = 0.28;
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1800;
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      delay.connect(this.musicMaster);
      this.musicDelay = delay;
    }
    return { master: this.musicMaster, delay: this.musicDelay };
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.musicNoiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.musicNoiseBuf = buf;
    }
    return this.musicNoiseBuf;
  }

  private playWarmEP(ctx: AudioContext, dest: AudioNode, freq: number, time: number, dur: number, vol: number): void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 1.003, time); // subtle cozy chorus detune

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(1450, time);
    filt.frequency.exponentialRampToValueAtTime(620, time + dur);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.045);
    gain.gain.exponentialRampToValueAtTime(vol * 0.45, time + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc1.connect(filt);
    osc2.connect(filt);
    filt.connect(gain);
    gain.connect(dest);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.04);
    osc2.stop(time + dur + 0.04);
  }

  private playSoftBass(ctx: AudioContext, dest: AudioNode, freq: number, time: number, dur: number): void {
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(320, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.11, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filt);
    filt.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  private playKick(ctx: AudioContext, dest: AudioNode, time: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.14);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.13, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.19);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.21);
  }

  private playHat(ctx: AudioContext, dest: AudioNode, time: number, accent = false): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.026 : 0.015, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + (accent ? 0.065 : 0.04));
    src.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.075);
  }

  private playRim(ctx: AudioContext, dest: AudioNode, time: number): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 2.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.032, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.06);
  }

  private playPluck(ctx: AudioContext, dest: AudioNode, delayBus: AudioNode, freq: number, time: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const send = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.048, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.48);
    send.gain.value = 0.45;
    osc.connect(gain);
    gain.connect(dest);
    gain.connect(send);
    send.connect(delayBus);
    osc.start(time);
    osc.stop(time + 0.5);
  }

  startMusic(): void {
    if (this.musicMuted || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isMusicPlaying = true;
    const { master, delay } = this.ensureMusicBus(ctx);

    // Cozy Neo-Soul / Lo-Fi Chill progression (88 BPM feel, 8th-note swing!)
    // Fmaj7 -> Em7 -> Dm7 -> Cmaj9
    const bars: Array<{ bass: number; chord: number[] }> = [
      { bass: 87.31, chord: [220.0, 261.63, 329.63, 392.0] },   // Fmaj9
      { bass: 82.41, chord: [196.0, 246.94, 293.66, 392.0] },  // Em7
      { bass: 73.42, chord: [174.61, 220.0, 261.63, 329.63] }, // Dm9
      { bass: 65.41, chord: [196.0, 246.94, 293.66, 329.63] }, // Cmaj9
    ];

    // Playful pentatonic melody with lots of breathing room (0 = rest)
    const melody: number[][] = [
      [523.25, 0, 587.33, 659.25, 0, 523.25, 0, 440.0],
      [493.88, 0, 0, 587.33, 523.25, 0, 392.0, 0],
      [440.0, 0, 523.25, 0, 587.33, 659.25, 0, 523.25],
      [659.25, 0, 587.33, 523.25, 0, 0, 392.0, 0],
    ];

    const stepMs = 315; // ~95 BPM chilled swing eighth-note pulse

    const tick = () => {
      if (!this.isMusicPlaying || this.musicMuted) return;
      const barIdx = Math.floor(this.musicStep / 8) % bars.length;
      const beat = this.musicStep % 8;
      const bar = bars[barIdx];
      // Human lo-fi swing offset on off-beat eighth notes
      const swing = beat % 2 === 1 ? 0.042 : 0;
      const t = ctx.currentTime + 0.02 + swing;

      // Soft Rhodes chord hit on beat 0 and subtle warm restrike on beat 4
      if (beat === 0) {
        bar.chord.forEach((f, idx) => {
          this.playWarmEP(ctx, master, f, t + idx * 0.022, 1.95, 0.027);
        });
      } else if (beat === 5) {
        bar.chord.slice(1).forEach((f, idx) => {
          this.playWarmEP(ctx, master, f, t + idx * 0.018, 0.9, 0.016);
        });
      }

      // Groovy bassline
      if (beat === 0) {
        this.playSoftBass(ctx, master, bar.bass, t, 0.65);
      } else if (beat === 3) {
        this.playSoftBass(ctx, master, bar.bass * 1.5, t, 0.28);
      } else if (beat === 6) {
        this.playSoftBass(ctx, master, bar.bass * 1.0, t, 0.36);
      }

      // Muted cozy lo-fi drum groove
      if (beat === 0 || beat === 4) {
        this.playKick(ctx, master, t);
      } else if (beat === 2 || beat === 6) {
        this.playRim(ctx, master, t);
      }
      this.playHat(ctx, master, t, beat % 2 === 0);

      // Airy kalimba melody note with stereo-feeling delay
      const note = melody[barIdx][beat];
      if (note > 0) {
        this.playPluck(ctx, master, delay, note, t);
      }

      this.musicStep = (this.musicStep + 1) % 32;
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  stopMusic(): void {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new MabarAudioEngine();
