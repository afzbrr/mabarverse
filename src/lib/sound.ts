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
  private musicEcho: DelayNode | null = null;
  private musicNoiseBuf: AudioBuffer | null = null;
  private nextNoteTime = 0;
  private musicLoopCount = 0;

  private ensureMusicBus(ctx: AudioContext): { master: GainNode; echo: DelayNode } {
    if (!this.musicMaster) {
      const master = ctx.createGain();
      master.gain.value = 0.0001;

      const warmLP = ctx.createBiquadFilter();
      warmLP.type = 'lowpass';
      warmLP.frequency.value = 4200;
      warmLP.Q.value = 0.5;

      master.connect(warmLP);
      warmLP.connect(ctx.destination);
      this.musicMaster = master;
    }

    if (!this.musicEcho) {
      const delay = ctx.createDelay(0.6);
      delay.delayTime.value = 0.288; // gentle 8th-note echo at 104 BPM

      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1750;

      const fb = ctx.createGain();
      fb.gain.value = 0.18;

      const wet = ctx.createGain();
      wet.gain.value = 0.28;

      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(wet);
      wet.connect(this.musicMaster);

      this.musicEcho = delay;
    }

    return { master: this.musicMaster, echo: this.musicEcho };
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.musicNoiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.12);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.musicNoiseBuf = buf;
    }
    return this.musicNoiseBuf;
  }

  // Smooth pure-sine electric piano tone (lightweight, zero harshness, zero clicks)
  private playKeyTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    time: number,
    dur: number,
    vol: number
  ): void {
    const start = Math.max(ctx.currentTime + 0.005, time);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.022);
    gain.gain.exponentialRampToValueAtTime(vol * 0.45, start + Math.min(0.28, dur * 0.45));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  // Warm velvety bass (single pure sine)
  private playSmoothBass(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    time: number,
    dur: number,
    vol = 0.16
  ): void {
    const start = Math.max(ctx.currentTime + 0.005, time);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  // Soft warm triangle melody lead with subtle damped echo
  private playLeadNote(
    ctx: AudioContext,
    dest: AudioNode,
    echo: AudioNode,
    freq: number,
    time: number,
    dur: number,
    vol = 0.075
  ): void {
    const start = Math.max(ctx.currentTime + 0.005, time);
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const send = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, start);
    lp.frequency.exponentialRampToValueAtTime(1100, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(vol * 0.5, start + Math.min(0.18, dur * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    send.gain.value = 0.24;

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(dest);
    gain.connect(send);
    send.connect(echo);

    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  // Gentle soft kick
  private playKick(ctx: AudioContext, dest: AudioNode, time: number, vol = 0.16): void {
    const start = Math.max(ctx.currentTime + 0.005, time);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(116, start);
    osc.frequency.exponentialRampToValueAtTime(46, start + 0.11);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + 0.25);
  }

  // Soft brushed hi-hat / shaker
  private playSoftHat(ctx: AudioContext, dest: AudioNode, time: number, vol = 0.016): void {
    const start = Math.max(ctx.currentTime + 0.005, time);
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.065);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    src.start(start);
    src.stop(start + 0.08);
  }

  // Soft mellow rimshot on backbeat
  private playSoftRim(ctx: AudioContext, dest: AudioNode, time: number, vol = 0.04): void {
    const start = Math.max(ctx.currentTime + 0.005, time);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, start);
    osc.frequency.exponentialRampToValueAtTime(190, start + 0.045);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.075);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + 0.09);
  }

  startMusic(): void {
    if (this.musicMuted || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isMusicPlaying = true;
    const { master, echo } = this.ensureMusicBus(ctx);

    // Smooth cozy fade-in with generous headroom so it never clips or crackles
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.linearRampToValueAtTime(0.36, now + 0.55);

    // Sunny 8-Bar City-Pop / Royal Road progression at 104 BPM (lightweight 8th-note grid)
    // Fmaj7 -> G6 -> Em7 -> Am7 -> Dm7 -> G9 -> Cmaj7 -> C7
    const bars: Array<{ bass: number; fifth: number; chord: number[] }> = [
      { bass: 87.31, fifth: 130.81, chord: [261.63, 329.63, 392.0] },  // Fmaj7 (upper)
      { bass: 98.0, fifth: 146.83, chord: [246.94, 293.66, 329.63] },  // G6
      { bass: 82.41, fifth: 123.47, chord: [246.94, 293.66, 392.0] },  // Em7
      { bass: 110.0, fifth: 164.81, chord: [261.63, 329.63, 392.0] },  // Am7
      { bass: 73.42, fifth: 110.0, chord: [220.0, 261.63, 329.63] },   // Dm7
      { bass: 98.0, fifth: 146.83, chord: [220.0, 246.94, 349.23] },   // G9
      { bass: 65.41, fifth: 98.0, chord: [246.94, 293.66, 329.63] },   // Cmaj9
      { bass: 65.41, fifth: 98.0, chord: [233.08, 293.66, 329.63] },   // C9 turnaround
    ];

    const C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99, A5 = 880.0, B5 = 987.77, C6 = 1046.5;

    // 8 steps per bar (8th notes) — catchy, relaxed, crystal clear
    const melodyA: number[][] = [
      [0, E5, G5, A5, G5, E5, C5, D5],
      [0, D5, E5, F5, E5, D5, B5 * 0.5, 0],
      [E5, 0, G5, B5, A5, G5, E5, D5],
      [C5, D5, E5, G5, E5, 0, C5, D5],
      [E5, F5, A5, G5, F5, E5, D5, 0],
      [0, D5, F5, G5, A5, G5, F5, E5],
      [G5, 0, E5, D5, C5, D5, E5, G5],
      [A5, G5, E5, C5, 0, D5, E5, 0],
    ];

    const melodyB: number[][] = [
      [G5, A5, C6, B5, A5, G5, E5, 0],
      [0, F5, G5, A5, G5, F5, D5, E5],
      [G5, 0, B5, A5, G5, E5, D5, E5],
      [A5, G5, E5, C5, D5, E5, 0, 0],
      [F5, A5, C6, A5, G5, F5, E5, D5],
      [0, E5, G5, A5, B5, A5, G5, F5],
      [E5, G5, C6, B5, G5, E5, D5, 0],
      [C5, D5, E5, G5, A5, G5, E5, 0],
    ];

    const eighthSec = 60 / 104 / 2; // ~0.2885s per 8th note (half the CPU of 16th)
    const scheduleAhead = 0.35;

    this.nextNoteTime = ctx.currentTime + 0.08;

    const scheduleStep = (step: number, rawTime: number) => {
      const barIdx = Math.floor(step / 8) % bars.length;
      const s = step % 8;
      const bar = bars[barIdx];
      const swing = s % 2 === 1 ? 0.018 : 0;
      const t = rawTime + swing;
      const isB = this.musicLoopCount % 2 === 1;

      // Soft warm electric piano chords on beat 1 & gentle offbeat comp on step 4
      if (s === 0) {
        bar.chord.forEach((f, idx) => {
          this.playKeyTone(ctx, master, f, t + idx * 0.018, eighthSec * 5.2, 0.042);
        });
      } else if (s === 4) {
        bar.chord.forEach((f, idx) => {
          this.playKeyTone(ctx, master, f, t + idx * 0.014, eighthSec * 2.8, 0.03);
        });
      }

      // Smooth groovy bassline
      if (s === 0) {
        this.playSmoothBass(ctx, master, bar.bass, t, eighthSec * 2.6, 0.16);
      } else if (s === 3) {
        this.playSmoothBass(ctx, master, bar.fifth, t, eighthSec * 1.4, 0.12);
      } else if (s === 5) {
        this.playSmoothBass(ctx, master, bar.bass, t, eighthSec * 1.8, 0.13);
      }

      // Relaxed, crisp soft percussion
      if (s === 0 || s === 4) {
        this.playKick(ctx, master, t, s === 0 ? 0.17 : 0.13);
      }
      if (s === 2 || s === 6) {
        this.playSoftRim(ctx, master, t, 0.042);
      }
      if (s % 2 === 1) {
        this.playSoftHat(ctx, master, t, 0.016);
      } else {
        this.playSoftHat(ctx, master, t, 0.009);
      }

      // Catchy warm lead melody
      const mel = isB ? melodyB : melodyA;
      const note = mel[barIdx][s];
      if (note > 0) {
        this.playLeadNote(ctx, master, echo, note, t, eighthSec * 1.9, 0.072);
      }
    };

    const scheduler = () => {
      if (!this.isMusicPlaying || this.musicMuted) return;
      if (ctx.state === 'suspended') return;

      // Guard against tab-switch bursts so notes never pile up or crackle
      if (ctx.currentTime - this.nextNoteTime > 0.5) {
        this.nextNoteTime = ctx.currentTime + 0.08;
      }

      let count = 0;
      while (this.nextNoteTime < ctx.currentTime + scheduleAhead && count < 4) {
        scheduleStep(this.musicStep, this.nextNoteTime);
        this.nextNoteTime += eighthSec;
        this.musicStep = (this.musicStep + 1) % (bars.length * 8);
        if (this.musicStep === 0) {
          this.musicLoopCount += 1;
        }
        count += 1;
      }
    };

    scheduler();
    this.musicTimer = window.setInterval(scheduler, 100);
  }

  stopMusic(): void {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicMaster && this.ctx) {
      const now = this.ctx.currentTime;
      this.musicMaster.gain.cancelScheduledValues(now);
      this.musicMaster.gain.setValueAtTime(Math.max(0.0001, this.musicMaster.gain.value), now);
      this.musicMaster.gain.linearRampToValueAtTime(0.0001, now + 0.22);
    }
  }
}

export const soundEngine = new MabarAudioEngine();
