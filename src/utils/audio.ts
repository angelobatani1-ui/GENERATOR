const NOTE_FREQS: Record<string, number> = {
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  'C#3': 138.59,
  D3: 146.83,
  'D#3': 155.56,
  E3: 164.81,
  F3: 174.61,
  'F#3': 185.0,
  G3: 196.0,
  'G#3': 207.65,
  A3: 220.0,
  'A#3': 233.08,
  B3: 246.94,
  C4: 261.63,
  'C#4': 277.18,
  D4: 293.66,
  'D#4': 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  'G#4': 415.3,
  A4: 440.0,
  'A#4': 466.16,
  B4: 493.88,
  C5: 523.25,
  'C#5': 554.37,
  D5: 587.33,
};

interface BgmTrackDefinition {
  stepSec: number;
  notes: string[];
}

const BGM_MELODIES: Record<string, BgmTrackDefinition> = {
  retro_space: {
    stepSec: 0.16,
    notes: [
      'A3', 'C4', 'E4', 'A4', 'G4', 'E4', 'C4', 'E4',
      'F3', 'A3', 'C4', 'F4', 'E4', 'C4', 'A3', 'C4',
      'D3', 'F3', 'A3', 'D4', 'C4', 'A3', 'F3', 'A3',
      'E3', 'G#3', 'B3', 'E4', 'D4', 'B3', 'G#3', 'B3',
    ],
  },
  adventure_8bit: {
    stepSec: 0.17,
    notes: [
      'C4', '-', 'G4', '-', 'A4', 'B4', 'C5', '-',
      'G4', '-', 'E4', '-', 'F4', 'G4', 'A4', '-',
      'D4', '-', 'F4', '-', 'E4', 'F4', 'G4', '-',
      'C4', '-', 'D4', 'E4', 'D4', '-', 'C4', '-',
    ],
  },
  fast_action: {
    stepSec: 0.12,
    notes: [
      'D4', 'D4', 'F4', 'G4', 'A4', 'G4', 'F4', 'D4',
      'C4', 'D4', 'F4', 'D4', 'C4', 'A3', 'C4', 'D4',
      'D4', 'D4', 'F4', 'G4', 'A4', 'C5', 'A4', 'G4',
      'F4', 'G4', 'A4', 'F4', 'E4', 'C4', 'D4', '-',
    ],
  },
  night_mystery: {
    stepSec: 0.22,
    notes: [
      'E3', 'B3', 'E4', 'G4', 'F#4', 'D4', 'B3', '-',
      'C3', 'G3', 'C4', 'E4', 'D4', 'B3', 'G3', '-',
      'A2', 'E3', 'A3', 'C4', 'B3', 'G3', 'E3', '-',
      'B2', 'F#3', 'B3', 'D4', 'D#4', 'B3', 'F#3', '-',
    ],
  },
};

class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmInterval: number | null = null;
  private bgmStep: number = 0;
  private currentBgmTrack: string = 'none';
  private currentBgmVolume: number = 0.15;
  private bgmMasterGain: GainNode | null = null;

  constructor() {
    // Lazy init on first user interaction
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stopBGM();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock() {
    this.initContext();
  }

  public playAction(type: string, pitch: number = 1.0) {
    if (this.muted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    switch (type) {

      case 'powerup':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(900 * pitch, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
        break;

      case 'teleport':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(150 * pitch, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;

      case 'beep':
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200 * pitch, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        break;

      case 'blaster':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(80 * pitch, now + 0.18);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
        break;

      case 'whistle':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400 * pitch, now);
        osc.frequency.linearRampToValueAtTime(800 * pitch, now + 0.1);
        osc.frequency.linearRampToValueAtTime(500 * pitch, now + 0.2);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'motor':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(80 * pitch, now);
        osc.frequency.linearRampToValueAtTime(150 * pitch, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;

      case 'laser':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(110 * pitch, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
        break;

      case 'gun':
        osc.type = 'square';
        osc.frequency.setValueAtTime(300 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'jump':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150 * pitch, now);
        osc.frequency.linearRampToValueAtTime(450 * pitch, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;

      case 'sword':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600 * pitch, now);
        osc.frequency.linearRampToValueAtTime(200 * pitch, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      default:
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440 * pitch, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
    }
  }

  public playImpact(type: string, pitch: number = 1.0) {
    if (this.muted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    switch (type) {
      case 'crash':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
        break;

      case 'coin_drop':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(980 * pitch, now);
        osc.frequency.setValueAtTime(1320 * pitch, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'glass_break':
        osc.type = 'square';
        osc.frequency.setValueAtTime(900 * pitch, now);
        osc.frequency.linearRampToValueAtTime(300 * pitch, now + 0.15);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;

      case 'boing':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220 * pitch, now);
        osc.frequency.linearRampToValueAtTime(440 * pitch, now + 0.1);
        osc.frequency.linearRampToValueAtTime(250 * pitch, now + 0.2);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'laser_hit':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(500 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'explosion':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.3);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;

      case 'metallic':
        osc.type = 'square';
        osc.frequency.setValueAtTime(520 * pitch, now);
        osc.frequency.setValueAtTime(340 * pitch, now + 0.05);
        osc.frequency.setValueAtTime(680 * pitch, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;

      case 'quack':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300 * pitch, now);
        osc.frequency.linearRampToValueAtTime(200 * pitch, now + 0.2);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'electric':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800 * pitch, now);
        osc.frequency.setValueAtTime(200 * pitch, now + 0.08);
        osc.frequency.setValueAtTime(900 * pitch, now + 0.16);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
        break;

      default:
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200 * pitch, now);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
    }
  }

  public playBGM(track: string = 'none', volume: number = 0.15) {
    if (this.muted || !track || track === 'none' || volume <= 0) {
      this.stopBGM();
      return;
    }

    this.initContext();
    if (!this.ctx) return;

    const safeVol = Math.max(0, Math.min(1, volume));

    if (this.currentBgmTrack === track && this.bgmInterval !== null) {
      this.currentBgmVolume = safeVol;
      if (this.bgmMasterGain) {
        this.bgmMasterGain.gain.setValueAtTime(safeVol * 0.22, this.ctx.currentTime);
      }
      return;
    }

    this.stopBGM();

    const melody = BGM_MELODIES[track];
    if (!melody) return;

    this.currentBgmTrack = track;
    this.currentBgmVolume = safeVol;
    this.bgmStep = 0;

    this.bgmMasterGain = this.ctx.createGain();
    this.bgmMasterGain.gain.setValueAtTime(safeVol * 0.22, this.ctx.currentTime);
    this.bgmMasterGain.connect(this.ctx.destination);

    const stepMs = Math.round(melody.stepSec * 1000);
    const tick = () => {
      if (!this.ctx || this.muted || this.currentBgmTrack === 'none' || this.currentBgmVolume <= 0) {
        this.stopBGM();
        return;
      }

      const noteName = melody.notes[this.bgmStep % melody.notes.length];
      this.bgmStep++;

      if (noteName && noteName !== '-' && NOTE_FREQS[noteName]) {
        const freq = NOTE_FREQS[noteName];
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const dur = melody.stepSec * 0.85;
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.28, now + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        osc.connect(noteGain);
        if (this.bgmMasterGain) {
          noteGain.connect(this.bgmMasterGain);
        }

        osc.start(now);
        osc.stop(now + dur);
      }
    };

    tick();
    this.bgmInterval = window.setInterval(tick, stepMs);
  }

  public stopBGM() {
    if (this.bgmInterval !== null) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    this.currentBgmTrack = 'none';
    this.bgmStep = 0;
    if (this.bgmMasterGain && this.ctx) {
      try {
        this.bgmMasterGain.gain.setValueAtTime(0, this.ctx.currentTime);
        this.bgmMasterGain.disconnect();
      } catch {}
      this.bgmMasterGain = null;
    }
  }
}

export const soundManager = new SoundManager();
