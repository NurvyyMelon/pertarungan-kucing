// Pure Web Audio API 8-bit Chiptune Synthesizer (100% offline, zero external audio assets!)

type TrackName = 'none' | 'menu' | 'battle' | 'boss';

class ChiptuneAudio {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private bgmEnabled = true;
  private currentTrack: TrackName = 'none';
  private bgmTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setSettings(bgm: boolean, sfx: boolean) {
    this.bgmEnabled = bgm;
    this.sfxEnabled = sfx;
    if (!bgm) {
      this.stopBgmTimer();
    } else if (this.currentTrack !== 'none') {
      this.startBgmLoop();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  private playNoise(duration: number, volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playClick() {
    if (!this.sfxEnabled) return;
    this.playTone(660, 0.055, 'square', 0.06);
    this.playTone(880, 0.05, 'square', 0.05, 0.03);
  }

  public playSpawn() {
    if (!this.sfxEnabled) return;
    this.playTone(392, 0.06, 'square', 0.07, 0, 587);
    this.playTone(784, 0.08, 'triangle', 0.07, 0.05);
  }

  public playUpgrade() {
    if (!this.sfxEnabled) return;
    [523, 659, 784, 1046].forEach((f, i) => {
      this.playTone(f, 0.09, 'square', 0.065, i * 0.055);
    });
  }

  public playHit(heavy = false) {
    if (!this.sfxEnabled) return;
    if (heavy) {
      this.playNoise(0.09, 0.09);
      this.playTone(150, 0.09, 'sawtooth', 0.07, 0, 55);
    } else {
      this.playNoise(0.045, 0.045);
      this.playTone(220, 0.045, 'square', 0.035, 0, 110);
    }
  }

  public playCrit() {
    if (!this.sfxEnabled) return;
    this.playTone(987, 0.07, 'square', 0.08);
    this.playTone(1318, 0.14, 'square', 0.08, 0.05);
    this.playNoise(0.1, 0.08, 0.02);
  }

  public playKnockback() {
    if (!this.sfxEnabled) return;
    this.playTone(260, 0.14, 'triangle', 0.08, 0, 520);
  }

  public playDeath() {
    if (!this.sfxEnabled) return;
    this.playTone(320, 0.12, 'square', 0.05, 0, 90);
  }

  public playCannon() {
    if (!this.sfxEnabled) return;
    this.playNoise(0.45, 0.14);
    this.playTone(880, 0.42, 'sawtooth', 0.1, 0, 110);
    this.playTone(440, 0.45, 'square', 0.08, 0.04, 65);
  }

  public playBossWave() {
    if (!this.sfxEnabled) return;
    this.playNoise(0.35, 0.13);
    this.playTone(196, 0.25, 'sawtooth', 0.11, 0, 75);
    this.playTone(146, 0.4, 'sawtooth', 0.11, 0.22, 55);
  }

  public playVictory() {
    if (!this.sfxEnabled) return;
    const notes = [523, 659, 784, 659, 784, 1046];
    const times = [0, 0.1, 0.2, 0.32, 0.42, 0.56];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.35 : 0.11, 'square', 0.08, times[i]);
    });
  }

  public playDefeat() {
    if (!this.sfxEnabled) return;
    const notes = [392, 370, 349, 293];
    notes.forEach((n, i) => {
      this.playTone(n, 0.2, 'sawtooth', 0.07, i * 0.17);
    });
  }

  public playGachaRoll(isUber = false) {
    if (!this.sfxEnabled) return;
    const notes = isUber ? [523, 659, 784, 1046, 1318, 1567] : [440, 554, 659, 880];
    notes.forEach((n, i) => {
      this.playTone(n, 0.14, 'square', 0.075, i * 0.07);
    });
  }

  public playTrack(track: TrackName) {
    if (this.currentTrack === track && this.bgmTimer !== null) return;
    this.currentTrack = track;
    this.stepIndex = 0;
    this.stopBgmTimer();
    if (track !== 'none' && this.bgmEnabled) {
      this.startBgmLoop();
    }
  }

  private stopBgmTimer() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startBgmLoop() {
    this.stopBgmTimer();
    if (!this.bgmEnabled || this.currentTrack === 'none') return;

    // Catchy pentatonic / heroic 8-bit melodies (Hz, 0 = rest)
    const menuLead = [
      523, 0, 659, 784, 880, 0, 784, 659,
      587, 0, 659, 523, 440, 0, 392, 0,
      523, 659, 784, 1046, 880, 784, 659, 587,
      523, 0, 392, 0, 523, 0, 0, 0,
    ];
    const menuBass = [
      131, 0, 196, 0, 175, 0, 196, 0,
      147, 0, 196, 0, 131, 0, 196, 0,
    ];

    const battleLead = [
      330, 330, 392, 440, 523, 0, 440, 392,
      330, 294, 330, 392, 294, 0, 247, 0,
      330, 392, 440, 523, 659, 587, 523, 440,
      494, 440, 392, 330, 392, 0, 330, 0,
    ];
    const battleBass = [
      110, 110, 165, 110, 131, 131, 165, 131,
      147, 147, 196, 147, 123, 123, 165, 123,
    ];

    const bossLead = [
      220, 0, 233, 220, 262, 0, 233, 220,
      196, 220, 233, 262, 330, 0, 294, 0,
      440, 0, 415, 392, 349, 330, 294, 262,
      233, 262, 294, 233, 220, 0, 165, 0,
    ];
    const bossBass = [
      82, 82, 110, 82, 87, 87, 116, 87,
      98, 98, 131, 98, 82, 110, 98, 82,
    ];

    const tempoMs =
      this.currentTrack === 'boss' ? 145 : this.currentTrack === 'battle' ? 165 : 210;

    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const lead =
        this.currentTrack === 'boss'
          ? bossLead
          : this.currentTrack === 'battle'
            ? battleLead
            : menuLead;
      const bass =
        this.currentTrack === 'boss'
          ? bossBass
          : this.currentTrack === 'battle'
            ? battleBass
            : menuBass;

      const lNote = lead[this.stepIndex % lead.length];
      const bNote = bass[this.stepIndex % bass.length];

      if (lNote > 0) {
        this.playTone(lNote, (tempoMs / 1000) * 0.85, 'square', 0.028);
      }
      if (bNote > 0) {
        this.playTone(bNote, (tempoMs / 1000) * 0.9, 'triangle', 0.042);
      }
      this.stepIndex++;
    }, tempoMs);
  }
}

export const audio = new ChiptuneAudio();
