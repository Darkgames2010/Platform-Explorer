/**
 * Procedural chill menu music — Web Audio API only, no files needed.
 *
 * Signal chain:
 *   oscillators → noteGain → [dry] ──────────────┐
 *                           → delay → wetGain ──→ masterGain → warmFilter → destination
 */

// ─── Helpers ─────────────────────────────────────────────────────────────────

function hz(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ─── Song data ───────────────────────────────────────────────────────────────

const BPM = 68;
const BEAT = 60 / BPM;          // ~0.882 s
const CHORD_DUR = BEAT * 4;     // 4 beats per chord (~3.53 s)

// Each entry: [bass midi, ...pad midi notes]
// Cmaj7 → Am7 → Fmaj7 → G7
const CHORDS: number[][] = [
  [36, 48, 52, 55, 59],  // Cmaj7 – C2 | C3 E3 G3 B3
  [33, 45, 48, 52, 55],  // Am7   – A2 | A2 C3 E3 G3
  [29, 41, 45, 48, 52],  // Fmaj7 – F1 | F2 A2 C3 E3
  [31, 43, 47, 50, 53],  // G7    – G1 | G2 B2 D3 F3
];

// Slow arpeggiated melody (one note per beat, played on beats 2 & 4 of each chord)
const MELODY: number[][] = [
  [72, 76, 79, 71],   // Cmaj7 – C5 E5 G5 B4
  [69, 72, 76, 67],   // Am7   – A4 C5 E5 G4
  [65, 69, 72, 76],   // Fmaj7 – F4 A4 C5 E5
  [67, 71, 74, 77],   // G7    – G4 B4 D5 F5
];

// ─── State ───────────────────────────────────────────────────────────────────

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let warmFilter: BiquadFilterNode | null = null;
let delayNode: DelayNode | null = null;
let wetGain: GainNode | null = null;

let playing = false;
let stopped = false;
let loopTimer: ReturnType<typeof setTimeout> | null = null;
let chordIndex = 0;
let scheduleAhead = 0; // AudioContext time when next chord starts

// ─── Audio graph setup ───────────────────────────────────────────────────────

function buildGraph() {
  ctx = new AudioContext();

  masterGain = ctx.createGain();
  masterGain.gain.value = 0; // start silent, fade in

  warmFilter = ctx.createBiquadFilter();
  warmFilter.type = "lowpass";
  warmFilter.frequency.value = 4200;
  warmFilter.Q.value = 0.4;

  // Delay / echo
  delayNode = ctx.createDelay(1.0);
  delayNode.delayTime.value = BEAT * 0.75; // ~dotted-quarter delay

  const feedbackGain = ctx.createGain();
  feedbackGain.gain.value = 0.28;

  wetGain = ctx.createGain();
  wetGain.gain.value = 0.22;

  // Routing: delay loop
  delayNode.connect(feedbackGain);
  feedbackGain.connect(delayNode);
  delayNode.connect(wetGain);
  wetGain.connect(masterGain);

  masterGain.connect(warmFilter);
  warmFilter.connect(ctx.destination);
}

// ─── Note helpers ────────────────────────────────────────────────────────────

function playOsc(
  freq: number,
  type: OscillatorType,
  gain: number,
  startAt: number,
  dur: number,
  attackT: number,
  releaseT: number,
  dest: AudioNode
) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();

  osc.type = type;
  osc.frequency.value = freq;

  g.gain.setValueAtTime(0, startAt);
  g.gain.linearRampToValueAtTime(gain, startAt + attackT);
  g.gain.setValueAtTime(gain, startAt + dur - releaseT);
  g.gain.linearRampToValueAtTime(0, startAt + dur);

  osc.connect(g);
  g.connect(dest);
  osc.start(startAt);
  osc.stop(startAt + dur);
}

// ─── Chord scheduler ─────────────────────────────────────────────────────────

function scheduleChord(chordIdx: number, startAt: number) {
  if (!ctx || !masterGain || !delayNode) return;

  const chord = CHORDS[chordIdx % CHORDS.length];
  const mel   = MELODY[chordIdx % MELODY.length];
  const dur   = CHORD_DUR + 0.6; // slight overlap for smooth transitions

  // --- Bass (sine, subtle)
  playOsc(hz(chord[0]), "sine", 0.28, startAt, dur, 0.05, 0.8, masterGain);
  // Octave-up sub
  playOsc(hz(chord[0] + 12), "sine", 0.10, startAt, dur, 0.1, 0.8, masterGain);

  // --- Pad voices (notes 1-4, two oscillators each: sine + triangle, slightly detuned)
  for (let i = 1; i < chord.length; i++) {
    const f = hz(chord[i]);
    const detuneAmount = (i % 2 === 0 ? 1 : -1) * 3; // cents
    // Sine voice
    const osc1 = ctx.createOscillator();
    const g1   = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.value = f;
    osc1.detune.value = detuneAmount;
    g1.gain.setValueAtTime(0, startAt);
    g1.gain.linearRampToValueAtTime(0.12, startAt + 0.9);
    g1.gain.setValueAtTime(0.12, startAt + dur - 1.0);
    g1.gain.linearRampToValueAtTime(0, startAt + dur);
    osc1.connect(g1);
    g1.connect(masterGain);
    g1.connect(delayNode);
    osc1.start(startAt); osc1.stop(startAt + dur);

    // Triangle voice (slight warmth)
    const osc2 = ctx.createOscillator();
    const g2   = ctx.createGain();
    osc2.type = "triangle";
    osc2.frequency.value = f;
    osc2.detune.value = -detuneAmount;
    g2.gain.setValueAtTime(0, startAt);
    g2.gain.linearRampToValueAtTime(0.06, startAt + 1.1);
    g2.gain.setValueAtTime(0.06, startAt + dur - 1.0);
    g2.gain.linearRampToValueAtTime(0, startAt + dur);
    osc2.connect(g2);
    g2.connect(masterGain);
    osc2.start(startAt); osc2.stop(startAt + dur);
  }

  // --- Melody arpeggio (notes on beats 1, 2, 3, 4 of the chord)
  for (let b = 0; b < 4; b++) {
    const t = startAt + b * BEAT;
    const f = hz(mel[b]);
    // Only play on beats 0 and 2 for a sparse, chill feel
    if (b === 0 || b === 2) {
      const noteDur = BEAT * 1.6;
      playOsc(f,         "sine",     0.07, t, noteDur, 0.04, 0.3, masterGain);
      playOsc(f,         "triangle", 0.03, t, noteDur, 0.08, 0.4, delayNode);
    }
    // Subtle high shimmer on beat 3
    if (b === 3) {
      playOsc(f * 2, "sine", 0.025, t, BEAT * 0.8, 0.02, 0.2, delayNode);
    }
  }
}

// ─── Loop scheduler (look-ahead) ─────────────────────────────────────────────

const LOOK_AHEAD = 0.15; // schedule this many seconds ahead

function scheduleLoop() {
  if (stopped || !ctx) return;

  const now = ctx.currentTime;

  // If we're close to when the next chord should start, schedule it
  if (scheduleAhead - now < LOOK_AHEAD * 2) {
    scheduleChord(chordIndex, scheduleAhead);
    chordIndex++;
    scheduleAhead += CHORD_DUR;
  }

  // Re-run slightly before the next chord boundary
  const nextCheck = Math.max(10, (scheduleAhead - now - LOOK_AHEAD) * 1000);
  loopTimer = setTimeout(scheduleLoop, nextCheck);
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function startMenuMusic() {
  if (playing) return;
  playing = true;
  stopped = false;
  chordIndex = 0;

  if (!ctx) buildGraph();

  ctx!.resume().then(() => {
    if (stopped) return;
    scheduleAhead = ctx!.currentTime + 0.1;

    // Fade in master volume
    masterGain!.gain.cancelScheduledValues(ctx!.currentTime);
    masterGain!.gain.setValueAtTime(0, ctx!.currentTime);
    masterGain!.gain.linearRampToValueAtTime(0.4, ctx!.currentTime + 2.0);

    scheduleLoop();
  });
}

export function stopMusic(fadeDur = 1.8) {
  if (!playing) return;
  playing = false;
  stopped = true;

  if (loopTimer !== null) { clearTimeout(loopTimer); loopTimer = null; }

  if (ctx && masterGain) {
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0, now + fadeDur);

    // Close the context after fade to free resources
    setTimeout(() => {
      if (!playing && ctx) {
        ctx.close();
        ctx = null; masterGain = null; warmFilter = null;
        delayNode = null; wetGain = null;
      }
    }, (fadeDur + 0.3) * 1000);
  }
}

export function setMusicVolume(v: number) {
  if (ctx && masterGain) {
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(v, ctx.currentTime);
  }
}
