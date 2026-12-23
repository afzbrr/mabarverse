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

  startMusic(): void {
    if (this.musicMuted || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isMusicPlaying = true;
    // Soft ambient space synth chord progression (Am7 - Fmaj7 - Cmaj7 - G6)
    const chords: number[][] = [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 261.63, 329.63, 493.88],
      [196.0, 246.94, 293.66, 329.63],
    ];
    const sparkle = [523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 523.25, 440.0];

    const tick = () => {
      if (!this.isMusicPlaying || this.musicMuted) return;
      const chordIdx = Math.floor(this.musicStep / 4) % chords.length;
      const subStep = this.musicStep % 4;
      if (subStep === 0) {
        const chord = chords[chordIdx];
        chord.forEach((freq) => {
          this.playTone(freq, 1.8, 'sine', 0.02, 0);
        });
      }
      const melFreq = sparkle[this.musicStep % sparkle.length];
      this.playTone(melFreq, 0.38, 'triangle', 0.018, 0.1);
      this.musicStep = (this.musicStep + 1) % 32;
    };

    tick();
    this.musicTimer = window.setInterval(tick, 520);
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
