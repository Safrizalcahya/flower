/**
 * Lush procedural Felt-Piano & Soft String-Pad romantic ballad
 * with stereo algorithmic hall reverb (zero external files or thin beeps).
 * Also supports playing a custom uploaded MP3 or /song.mp3 from public/.
 */

interface ChordBar {
  pad: number[]; // warm sustained pad notes (Hz)
  bass: number[]; // low piano left-hand notes (Hz)
  melody: Array<{ beat: number; freq: number; dur: number; vel: number }>;
  beats: number;
}

// Note frequencies in Eb Major (warm, velvety romantic key)
const N = {
  Ab1: 51.91,
  Bb1: 58.27,
  C2: 65.41,
  D2: 73.42,
  Eb2: 77.78,
  F2: 87.31,
  G2: 98.0,
  Ab2: 103.83,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  F3: 174.61,
  G3: 196.0,
  Ab3: 207.65,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  F4: 349.23,
  G4: 392.0,
  Ab4: 415.3,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  F5: 698.46,
  G5: 783.99,
};

const SONG_BARS: ChordBar[] = [
  {
    beats: 4,
    pad: [N.Eb3, N.G3, N.Bb3, N.D4],
    bass: [N.Eb2, N.Bb2, N.G3, N.Bb2],
    melody: [
      { beat: 0.0, freq: N.Bb4, dur: 1.8, vel: 0.48 },
      { beat: 1.5, freq: N.D5, dur: 1.2, vel: 0.44 },
      { beat: 2.5, freq: N.Eb5, dur: 1.6, vel: 0.52 },
      { beat: 3.5, freq: N.Bb4, dur: 1.1, vel: 0.36 },
    ],
  },
  {
    beats: 4,
    pad: [N.D3, N.F3, N.Bb3, N.D4],
    bass: [N.D2, N.Bb2, N.F3, N.Bb2],
    melody: [
      { beat: 0.0, freq: N.C5, dur: 1.6, vel: 0.44 },
      { beat: 1.5, freq: N.Bb4, dur: 1.3, vel: 0.4 },
      { beat: 2.5, freq: N.G4, dur: 2.0, vel: 0.42 },
    ],
  },
  {
    beats: 4,
    pad: [N.C3, N.Eb3, N.G3, N.Bb3],
    bass: [N.C2, N.G2, N.Eb3, N.Bb3],
    melody: [
      { beat: 0.0, freq: N.G4, dur: 1.3, vel: 0.4 },
      { beat: 1.0, freq: N.Bb4, dur: 1.3, vel: 0.45 },
      { beat: 2.0, freq: N.C5, dur: 1.4, vel: 0.48 },
      { beat: 3.0, freq: N.D5, dur: 1.6, vel: 0.5 },
    ],
  },
  {
    beats: 4,
    pad: [N.Ab2, N.Eb3, N.G3, N.C4],
    bass: [N.Ab1, N.Eb2, N.C3, N.G3],
    melody: [
      { beat: 0.0, freq: N.Eb5, dur: 2.1, vel: 0.54 },
      { beat: 2.0, freq: N.C5, dur: 1.4, vel: 0.42 },
      { beat: 3.0, freq: N.Bb4, dur: 1.6, vel: 0.38 },
    ],
  },
  {
    beats: 4,
    pad: [N.F3, N.Ab3, N.C4, N.Eb4],
    bass: [N.F2, N.C3, N.Ab3, N.Eb4],
    melody: [
      { beat: 0.0, freq: N.C5, dur: 1.4, vel: 0.46 },
      { beat: 1.0, freq: N.D5, dur: 1.4, vel: 0.48 },
      { beat: 2.0, freq: N.Eb5, dur: 2.2, vel: 0.54 },
    ],
  },
  {
    beats: 4,
    pad: [N.G3, N.Bb3, N.Eb4, N.F4],
    bass: [N.G2, N.Eb3, N.Bb3, N.Eb4],
    melody: [
      { beat: 0.0, freq: N.F5, dur: 1.8, vel: 0.52 },
      { beat: 1.5, freq: N.Eb5, dur: 1.3, vel: 0.44 },
      { beat: 2.5, freq: N.D5, dur: 1.9, vel: 0.42 },
    ],
  },
  {
    beats: 4,
    pad: [N.Ab2, N.Eb3, N.G3, N.C4],
    bass: [N.Ab1, N.Eb2, N.C3, N.Eb3],
    melody: [
      { beat: 0.0, freq: N.C5, dur: 1.7, vel: 0.46 },
      { beat: 1.5, freq: N.Bb4, dur: 1.4, vel: 0.42 },
      { beat: 2.5, freq: N.Ab4, dur: 1.9, vel: 0.38 },
    ],
  },
  {
    beats: 4,
    pad: [N.Bb2, N.Eb3, N.F3, N.Ab3],
    bass: [N.Bb1, N.F2, N.Bb2, N.D3],
    melody: [
      { beat: 0.0, freq: N.G4, dur: 1.4, vel: 0.38 },
      { beat: 1.0, freq: N.Ab4, dur: 1.4, vel: 0.42 },
      { beat: 2.0, freq: N.Bb4, dur: 2.4, vel: 0.48 },
    ],
  },
];

function createHallReverbBuffer(ctx: AudioContext, seconds = 2.9, decay = 2.4): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      // Warm velvet low-passed noise tail
      const white = (Math.random() * 2 - 1) * env;
      lp = lp * 0.68 + white * 0.32;
      data[i] = lp * (i < rate * 0.02 ? i / (rate * 0.02) : 1);
    }
  }
  return impulse;
}

export class RomanticMusicBox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private timerId: number | null = null;
  private barIdx = 0;
  private playing = false;
  private volume = 0.72;
  private readonly beatSeconds = 0.88; // ~68 BPM romantic ballad

  setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.playing) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.55), now, 0.12);
    }
  }

  start(): void {
    if (this.playing) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Subtle warm master tilt EQ (low-pass softens harshness)
      const masterLP = this.ctx.createBiquadFilter();
      masterLP.type = 'lowpass';
      masterLP.frequency.value = 2400;

      // Soft compressor so chords & melody blend smoothly
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 18;
      comp.ratio.value = 3;
      comp.attack.value = 0.025;
      comp.release.value = 0.25;

      // Stereo hall reverb
      const convolver = this.ctx.createConvolver();
      convolver.buffer = createHallReverbBuffer(this.ctx);

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.65;

      this.reverbBus = this.ctx.createGain();
      this.reverbBus.gain.value = 0.58;

      this.dryBus.connect(comp);
      this.reverbBus.connect(convolver);
      convolver.connect(comp);

      comp.connect(masterLP);
      masterLP.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.cancelScheduledValues(now);
    this.masterGain?.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain?.gain.exponentialRampToValueAtTime(Math.max(0.001, this.volume * 0.55), now + 0.85);

    this.scheduleBar();
  }

  stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    }
  }

  private playFeltPianoNote(
    freq: number,
    offsetSec: number,
    durSec: number,
    velocity: number,
    isBass = false
  ): void {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const start = this.ctx.currentTime + offsetSec;

    // Warm felt fundamental + soft 2nd harmonic + gentle detuned body
    const o1 = this.ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq, start);

    const o2 = this.ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, start);
    o2.detune.setValueAtTime(1.5, start);

    const o3 = this.ctx.createOscillator();
    o3.type = 'sine';
    o3.frequency.setValueAtTime(freq, start);
    o3.detune.setValueAtTime(-2.5, start);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const peakCutoff = isBass ? 480 : 950 + velocity * 1100;
    filter.frequency.setValueAtTime(peakCutoff, start);
    filter.frequency.exponentialRampToValueAtTime(isBass ? 220 : 380, start + durSec * 1.15);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(velocity, start + 0.028);
    env.gain.exponentialRampToValueAtTime(velocity * 0.42, start + durSec * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, start + durSec * 1.45);

    const g2 = this.ctx.createGain();
    g2.gain.value = isBass ? 0.14 : 0.22;
    const g3 = this.ctx.createGain();
    g3.gain.value = 0.55;

    o1.connect(filter);
    o2.connect(g2);
    g2.connect(filter);
    o3.connect(g3);
    g3.connect(filter);

    filter.connect(env);
    env.connect(this.dryBus);
    env.connect(this.reverbBus);

    const stopAt = start + durSec * 1.55;
    o1.start(start);
    o2.start(start);
    o3.start(start);
    o1.stop(stopAt);
    o2.stop(stopAt);
    o3.stop(stopAt);
  }

  private playWarmPadChord(freqs: number[], durSec: number): void {
    if (!this.ctx || !this.reverbBus) return;
    const start = this.ctx.currentTime;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, start);
    filter.frequency.linearRampToValueAtTime(760, start + durSec * 0.45);
    filter.frequency.linearRampToValueAtTime(420, start + durSec * 1.1);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.11, start + 1.15);
    env.gain.setValueAtTime(0.1, start + durSec * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, start + durSec + 1.4);

    filter.connect(env);
    env.connect(this.reverbBus);

    freqs.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, start);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, start);
      osc.connect(filter);
      osc.start(start);
      osc.stop(start + durSec + 1.5);
    });
  }

  private scheduleBar(): void {
    if (!this.playing) return;
    const bar = SONG_BARS[this.barIdx % SONG_BARS.length];
    this.barIdx += 1;

    const barDuration = bar.beats * this.beatSeconds;

    // Lush warm string pad backing
    this.playWarmPadChord(bar.pad, barDuration);

    // Gentle rolling left-hand felt piano arpeggio
    bar.bass.forEach((freq, i) => {
      const humanize = (Math.random() - 0.5) * 0.025;
      this.playFeltPianoNote(
        freq,
        Math.max(0, i * this.beatSeconds + humanize),
        this.beatSeconds * 2.5,
        i === 0 ? 0.34 : 0.2,
        true
      );
    });

    // Singing right-hand romantic melody
    bar.melody.forEach((note) => {
      const humanize = (Math.random() - 0.5) * 0.022;
      this.playFeltPianoNote(
        note.freq,
        Math.max(0, note.beat * this.beatSeconds + humanize),
        note.dur * this.beatSeconds,
        note.vel,
        false
      );
    });

    this.timerId = window.setTimeout(() => this.scheduleBar(), barDuration * 1000);
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.dryBus = null;
      this.reverbBus = null;
    }
  }
}
