/**
 * Procedural game music — Web Audio API only, no audio files.
 *
 * Three tracks:
 *  "menu"    – BPM 68, Cmaj7→Am7→Fmaj7→G7, slow warm pads
 *  "calm"    – BPM 92, Am→F→C→Em, walking bass + brighter pads (levels 1-3)
 *  "intense" – BPM 150, Em→C→G→D, driving synth-bass arpeggio + kick + fast lead (levels 4-6)
 */

// ─── Helpers ─────────────────────────────────────────────────────────────────

function hz(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

type TrackId = "menu" | "calm" | "intense" | "boss";

// ─── Shared audio graph state ─────────────────────────────────────────────────

let ctx:        AudioContext     | null = null;
let masterGain: GainNode         | null = null;
let delayNode:  DelayNode        | null = null;

let musicVolumeScale = 1.0;

let playing     = false;
let stopped     = false;
let currentTrack: TrackId | null = null;
let loopTimer:  ReturnType<typeof setTimeout> | null = null;
let chordIndex  = 0;
let scheduleAhead = 0;

// ─── Audio graph builder ─────────────────────────────────────────────────────

function buildGraph(track: TrackId) {
  ctx = new AudioContext();

  masterGain = ctx.createGain();
  masterGain.gain.value = 0;

  const warmFilter = ctx.createBiquadFilter();
  warmFilter.type = "lowpass";
  warmFilter.frequency.value =
    track === "intense" ? 6500 :
    track === "boss"    ? 3200 : 4200;
  warmFilter.Q.value = track === "intense" ? 0.8 : 0.4;

  // Delay/echo — long cathedral reverb for the boss track
  delayNode = ctx.createDelay(1.6);
  delayNode.delayTime.value =
    track === "menu"    ? 0.66 :
    track === "calm"    ? 0.33 :
    track === "boss"    ? 0.85 : 0.20;

  const feedback = ctx.createGain();
  feedback.gain.value =
    track === "intense" ? 0.18 :
    track === "boss"    ? 0.52 : 0.28;

  const wetGain = ctx.createGain();
  wetGain.gain.value =
    track === "intense" ? 0.12 :
    track === "boss"    ? 0.45 : 0.20;

  delayNode.connect(feedback);
  feedback.connect(delayNode);
  delayNode.connect(wetGain);
  wetGain.connect(masterGain);

  masterGain.connect(warmFilter);
  warmFilter.connect(ctx.destination);
}

// ─── Low-level note helper ────────────────────────────────────────────────────

function playNote(
  freq: number, type: OscillatorType, gain: number,
  at: number, dur: number, attack: number, release: number,
  dest: AudioNode, detuneC = 0
) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g   = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  if (detuneC) osc.detune.value = detuneC;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + attack);
  g.gain.setValueAtTime(gain, at + dur - release);
  g.gain.linearRampToValueAtTime(0, at + dur);
  osc.connect(g); g.connect(dest);
  osc.start(at); osc.stop(at + dur);
}

// ─── Kick drum ────────────────────────────────────────────────────────────────

function playKick(at: number) {
  if (!ctx || !masterGain) return;
  const osc = ctx.createOscillator();
  const g   = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(140, at);
  osc.frequency.exponentialRampToValueAtTime(38, at + 0.10);
  g.gain.setValueAtTime(0.55, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
  osc.connect(g); g.connect(masterGain);
  osc.start(at); osc.stop(at + 0.25);
}

// ─── Hi-hat (filtered noise burst) ───────────────────────────────────────────

function playHihat(at: number, open: boolean) {
  if (!ctx || !masterGain) return;
  const bufSize = ctx.sampleRate * (open ? 0.14 : 0.04);
  const buffer  = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data    = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const hpf = ctx.createBiquadFilter();
  hpf.type = "highpass"; hpf.frequency.value = 7000;

  const g = ctx.createGain();
  g.gain.setValueAtTime(open ? 0.09 : 0.06, at);
  g.gain.linearRampToValueAtTime(0, at + (open ? 0.14 : 0.05));

  src.connect(hpf); hpf.connect(g); g.connect(masterGain);
  src.start(at); src.stop(at + 0.15);
}

// ─── Snare ───────────────────────────────────────────────────────────────────

function playSnare(at: number) {
  if (!ctx || !masterGain) return;
  // Tonal body
  const osc = ctx.createOscillator();
  const og  = ctx.createGain();
  osc.type = "triangle"; osc.frequency.value = 200;
  og.gain.setValueAtTime(0.25, at);
  og.gain.exponentialRampToValueAtTime(0.001, at + 0.14);
  osc.connect(og); og.connect(masterGain);
  osc.start(at); osc.stop(at + 0.15);
  // Noise snap
  const bufSize = Math.floor(ctx.sampleRate * 0.1);
  const buf  = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const d    = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) d[i] = Math.random() * 2 - 1;
  const ns  = ctx.createBufferSource(); ns.buffer = buf;
  const bpf = ctx.createBiquadFilter(); bpf.type = "bandpass"; bpf.frequency.value = 2400; bpf.Q.value = 0.5;
  const ng  = ctx.createGain();
  ng.gain.setValueAtTime(0.18, at);
  ng.gain.exponentialRampToValueAtTime(0.001, at + 0.12);
  ns.connect(bpf); bpf.connect(ng); ng.connect(masterGain);
  ns.start(at); ns.stop(at + 0.15);
}

// ══════════════════════════════════════════════════════════════════════════════
// TRACK 1 — MENU  (BPM 68, Cmaj7→Am7→Fmaj7→G7, warm chill pads)
// ══════════════════════════════════════════════════════════════════════════════

const MENU_BPM       = 68;
const MENU_BEAT      = 60 / MENU_BPM;
const MENU_CHORD_DUR = MENU_BEAT * 4;

const MENU_CHORDS: number[][] = [
  [36, 48, 52, 55, 59],  // Cmaj7
  [33, 45, 48, 52, 55],  // Am7
  [29, 41, 45, 48, 52],  // Fmaj7
  [31, 43, 47, 50, 53],  // G7
];
const MENU_MELODY: number[][] = [
  [72, 76, 79, 71],
  [69, 72, 76, 67],
  [65, 69, 72, 76],
  [67, 71, 74, 77],
];

function scheduleMenuChord(ci: number, at: number) {
  if (!ctx || !masterGain || !delayNode) return;
  const chord = MENU_CHORDS[ci % MENU_CHORDS.length];
  const mel   = MENU_MELODY[ci  % MENU_MELODY.length];
  const dur   = MENU_CHORD_DUR + 0.6;

  // Bass
  playNote(hz(chord[0]),      "sine", 0.28, at, dur, 0.05, 0.8, masterGain);
  playNote(hz(chord[0] + 12), "sine", 0.10, at, dur, 0.10, 0.8, masterGain);

  // Pad
  for (let i = 1; i < chord.length; i++) {
    const f = hz(chord[i]);
    const dc = (i % 2 === 0 ? 1 : -1) * 3;
    playNote(f, "sine",     0.12, at, dur, 0.9, 1.0, masterGain,  dc);
    playNote(f, "sine",     0.08, at, dur, 0.9, 1.0, delayNode,   dc);
    playNote(f, "triangle", 0.06, at, dur, 1.1, 1.0, masterGain, -dc);
  }

  // Sparse melody
  for (let b = 0; b < 4; b++) {
    if (b === 0 || b === 2) {
      const t = at + b * MENU_BEAT;
      playNote(hz(mel[b]),     "sine", 0.07, t, MENU_BEAT * 1.6, 0.04, 0.3, masterGain);
      playNote(hz(mel[b]),     "sine", 0.03, t, MENU_BEAT * 1.6, 0.08, 0.4, delayNode);
    }
    if (b === 3) {
      playNote(hz(mel[b]) * 2, "sine", 0.025, at + b * MENU_BEAT, MENU_BEAT * 0.8, 0.02, 0.2, delayNode);
    }
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// TRACK 2 — CALM LEVELS  (BPM 92, Am→F→C→Em, walking bass, brighter pads)
// ══════════════════════════════════════════════════════════════════════════════

const CALM_BPM       = 92;
const CALM_BEAT      = 60 / CALM_BPM;
const CALM_CHORD_DUR = CALM_BEAT * 4;

//             [bass, pad notes…]
const CALM_CHORDS: number[][] = [
  [45, 57, 60, 64, 67],  // Am7  – A2 | A3 C4 E4 G4
  [41, 53, 57, 60, 64],  // Fmaj7– F2 | F3 A3 C4 E4
  [36, 48, 52, 55, 60],  // Cmaj7– C2 | C3 E3 G3 C4
  [40, 52, 55, 59, 64],  // Em7  – E2 | E3 G3 B3 E4
];
const CALM_MELODY: number[][] = [
  [69, 72, 76, 79],   // Am7  – A4 C5 E5 G5
  [65, 69, 72, 76],   // Fmaj7– F4 A4 C5 E5
  [72, 76, 79, 84],   // Cmaj7– C5 E5 G5 C6
  [64, 67, 71, 76],   // Em7  – E4 G4 B4 E5
];

function scheduleCalmChord(ci: number, at: number) {
  if (!ctx || !masterGain || !delayNode) return;
  const chord = CALM_CHORDS[ci % CALM_CHORDS.length];
  const mel   = CALM_MELODY[ci  % CALM_MELODY.length];
  const dur   = CALM_CHORD_DUR + 0.3;

  // Walking bass: root on beat 1, fifth on beat 3
  const bassFreq = hz(chord[0]);
  playNote(bassFreq,      "sine", 0.32, at,                    CALM_BEAT * 0.8, 0.02, 0.15, masterGain);
  playNote(bassFreq * 1.5,"sine", 0.18, at + CALM_BEAT * 2,   CALM_BEAT * 0.8, 0.02, 0.15, masterGain);

  // Brighter pads (square+sine blend)
  for (let i = 1; i < chord.length; i++) {
    const f  = hz(chord[i]);
    const dc = (i % 2 === 0 ? 1 : -1) * 4;
    playNote(f, "sine",   0.10, at, dur, 0.35, 0.6, masterGain, dc);
    playNote(f, "square", 0.03, at, dur, 0.40, 0.6, masterGain, dc);
    playNote(f, "sine",   0.06, at, dur, 0.35, 0.6, delayNode, -dc);
  }

  // Melody: all 4 beats, short notes
  for (let b = 0; b < 4; b++) {
    const t = at + b * CALM_BEAT;
    playNote(hz(mel[b]),    "sine",     0.09, t, CALM_BEAT * 1.3, 0.03, 0.20, masterGain);
    if (b % 2 === 1)
      playNote(hz(mel[b]) * 2, "sine", 0.02, t, CALM_BEAT * 0.5, 0.01, 0.10, delayNode);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// TRACK 3 — INTENSE LEVELS  (BPM 150, Em→C→G→D, synth arpeggio + drums + lead)
// ══════════════════════════════════════════════════════════════════════════════

const INT_BPM       = 150;
const INT_BEAT      = 60 / INT_BPM;        // 0.4 s
const INT_CHORD_DUR = INT_BEAT * 4;        // 1.6 s per chord

//              [bass root, chord tones…]
const INT_CHORDS: number[][] = [
  [40, 52, 55, 59, 64],  // Em  – E2 | E3 G3 B3 E4
  [36, 48, 52, 55, 60],  // C   – C2 | C3 E3 G3 C4
  [43, 55, 59, 62, 67],  // G   – G2 | G3 B3 D4 G4
  [38, 50, 54, 57, 62],  // D   – D2 | D3 F#3 A3 D4
];

// E minor pentatonic lead melody (played fast over each chord)
const INT_LEAD: number[][] = [
  [76, 79, 81, 83, 79, 76, 74, 71], // Em  – E5 G5 A5 B5 G5 E5 D5 B4
  [72, 76, 79, 81, 79, 76, 72, 69], // C   – C5 E5 G5 A5 G5 E5 C5 A4
  [79, 83, 86, 83, 79, 74, 71, 67], // G   – G5 B5 D6 B5 G5 D5 B4 G4
  [74, 78, 81, 83, 81, 78, 74, 71], // D   – D5 F#5 A5 B5 A5 F#5 D5 B4
];

// Bass arpeggio pattern: root, 5th, root+oct, 5th+oct (8 x 16th notes per chord)
function scheduleIntenseChord(ci: number, at: number) {
  if (!ctx || !masterGain || !delayNode) return;
  const chord = INT_CHORDS[ci % INT_CHORDS.length];
  const lead  = INT_LEAD[ci  % INT_LEAD.length];

  const sixteenth = INT_BEAT / 2;

  // ── Bass arpeggio (8 × 16th notes, sawtooth with slight attack) ──
  const bassRoot  = hz(chord[0]);
  const bassFifth = bassRoot * 1.498; // perfect fifth ratio
  const arpPat    = [bassRoot, bassFifth, bassRoot*2, bassFifth*1.5, bassRoot*2, bassFifth, bassRoot, bassFifth*0.75];
  for (let i = 0; i < 8; i++) {
    const t = at + i * sixteenth;
    playNote(arpPat[i % arpPat.length], "sawtooth", 0.18, t, sixteenth * 0.85, 0.01, 0.05, masterGain);
  }

  // ── Pad (power-chord, hard saw, shorter attack) ──
  for (let i = 1; i < Math.min(chord.length, 4); i++) {
    const f = hz(chord[i]);
    playNote(f, "sawtooth", 0.06, at, INT_CHORD_DUR + 0.1, 0.03, 0.15, masterGain, i % 2 === 0 ? 5 : -5);
  }

  // ── Lead melody (8 × 16th notes, bright sine + slight detune) ──
  for (let i = 0; i < lead.length; i++) {
    const t = at + i * sixteenth;
    const f = hz(lead[i]);
    playNote(f,       "sine",      0.11, t, sixteenth * 0.8, 0.01, 0.06, masterGain);
    playNote(f * 0.5, "sawtooth",  0.04, t, sixteenth * 0.8, 0.01, 0.06, masterGain, 7);
    if (i % 4 === 0)
      playNote(f,     "sine",      0.04, t, sixteenth * 1.2, 0.01, 0.10, delayNode);
  }

  // ── Kick on beats 1 and 3 ──
  playKick(at);
  playKick(at + INT_BEAT * 2);

  // ── Snare on beats 2 and 4 ──
  playSnare(at + INT_BEAT);
  playSnare(at + INT_BEAT * 3);

  // ── Hi-hats: closed on every 8th, open on beats 2 and 4 ──
  for (let i = 0; i < 8; i++) {
    const t    = at + i * sixteenth;
    const open = i === 2 || i === 6;
    playHihat(t, open);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// TRACK 4 — BOSS  (BPM 64, Dm→Bb→Gm→A, Dark-Souls-style choir + timpani + dread)
// ══════════════════════════════════════════════════════════════════════════════

const BOSS_BPM       = 64;
const BOSS_BEAT      = 60 / BOSS_BPM;       // ~0.94 s
const BOSS_CHORD_DUR = BOSS_BEAT * 4;       // ~3.75 s per chord

//              [bass root, choir tones…]
const BOSS_CHORDS: number[][] = [
  [38, 50, 53, 57, 62],  // Dm  – D2 | D3 F3 A3 D4
  [34, 46, 50, 53, 58],  // Bb  – Bb1 | Bb2 D3 F3 Bb3
  [31, 43, 50, 55, 58],  // Gm  – G1 | G2 D3 G3 Bb3 — opens up
  [33, 45, 49, 52, 57],  // A   – A1 | A2 C#3 E3 A3 — tension dominant
];

// Sparse ominous "horn" melody — minor pentatonic with chromatic creeps
const BOSS_HORN: number[][] = [
  [62, -1, 65, -1, 67, -1, 65, -1],   // Dm
  [58, -1, 61, -1, 65, -1, 63, -1],   // Bb
  [55, -1, 58, -1, 62, -1, 60, -1],   // Gm
  [57, -1, 60, -1, 64, -1, 61, -1],   // A
];

// Timpani / war-drum boom — heavy detuned kick
function playBossDrum(at: number, accent = 1) {
  if (!ctx || !masterGain) return;
  const osc = ctx.createOscillator();
  const g   = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(110, at);
  osc.frequency.exponentialRampToValueAtTime(28, at + 0.32);
  g.gain.setValueAtTime(0.72 * accent, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + 0.65);
  osc.connect(g); g.connect(masterGain);
  osc.start(at); osc.stop(at + 0.7);

  // Body thump — short noise burst lowpassed
  const bufSize = Math.floor(ctx.sampleRate * 0.18);
  const buf  = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const d    = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
  const ns  = ctx.createBufferSource(); ns.buffer = buf;
  const lpf = ctx.createBiquadFilter(); lpf.type = "lowpass"; lpf.frequency.value = 240;
  const ng  = ctx.createGain();
  ng.gain.setValueAtTime(0.42 * accent, at);
  ng.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
  ns.connect(lpf); lpf.connect(ng); ng.connect(masterGain);
  ns.start(at); ns.stop(at + 0.25);
}

function scheduleBossChord(ci: number, at: number) {
  if (!ctx || !masterGain || !delayNode) return;
  const chord = BOSS_CHORDS[ci % BOSS_CHORDS.length];
  const horn  = BOSS_HORN [ci % BOSS_HORN.length];
  const dur   = BOSS_CHORD_DUR + 1.2; // long sustain that bleeds into next chord

  // ── Sub-bass drone (sine + slight detune) — relentless dread ──
  const bassFreq = hz(chord[0]);
  playNote(bassFreq,         "sine",     0.38, at, dur, 0.6, 1.5, masterGain);
  playNote(bassFreq * 2,     "triangle", 0.12, at, dur, 0.8, 1.5, masterGain, 4);
  // Octave-down rumble for chest-rattling sub presence
  playNote(bassFreq * 0.5,   "sine",     0.22, at, dur, 0.8, 1.5, masterGain);

  // ── Choir pad — layered sawtooth + sine with detune for chorus, fed into reverb ──
  for (let i = 1; i < chord.length; i++) {
    const f = hz(chord[i]);
    const dc = (i % 2 === 0 ? 1 : -1) * 7;
    // Main saw choir (filtered to "ah" feel)
    playNote(f, "sawtooth", 0.08, at, dur, 1.4, 1.6, masterGain, dc);
    playNote(f, "sawtooth", 0.06, at, dur, 1.4, 1.6, masterGain, -dc);
    // Sine layer for body
    playNote(f, "sine",     0.10, at, dur, 1.2, 1.6, masterGain);
    // Reverb send (heavy wet for that cathedral feel)
    playNote(f, "sine",     0.08, at, dur, 1.0, 1.6, delayNode, dc);
    playNote(f, "sawtooth", 0.05, at, dur, 1.0, 1.6, delayNode, -dc);
  }

  // ── High shimmering dissonance — quiet but eerie (octave above top chord tone) ──
  const top = hz(chord[chord.length - 1]) * 2;
  playNote(top,           "sine", 0.030, at, dur, 1.8, 1.5, delayNode, 6);
  playNote(top * 1.0595,  "sine", 0.015, at, dur, 1.8, 1.5, delayNode, -6); // minor 2nd above — bite

  // ── Ominous horn melody on EVERY chord (no more silent stretches) ──
  // Even chords get the melody quieter so the loop still has dynamics.
  const hornGain = (ci % 2 === 1) ? 0.09 : 0.06;
  for (let b = 0; b < horn.length; b++) {
    if (horn[b] < 0) continue;
    const t = at + b * (BOSS_BEAT / 2);
    const f = hz(horn[b]);
    playNote(f,     "sawtooth", hornGain,        t, BOSS_BEAT * 0.9, 0.15, 0.4, masterGain, 3);
    playNote(f * 2, "sine",     hornGain * 0.5,  t, BOSS_BEAT * 0.9, 0.15, 0.4, masterGain);
    playNote(f,     "sawtooth", hornGain * 0.6,  t, BOSS_BEAT * 1.0, 0.15, 0.4, delayNode);
  }

  // ── Cello-like tremolo on 5th (8th-note pulses) — continuous rhythmic energy ──
  const fifth = hz(chord[0] + 19); // perfect 5th, one octave up
  for (let i = 0; i < 8; i++) {
    const t = at + i * (BOSS_BEAT / 2);
    playNote(fifth,       "sawtooth", 0.045, t, BOSS_BEAT * 0.45, 0.04, 0.10, masterGain, -4);
    playNote(fifth * 0.5, "sawtooth", 0.035, t, BOSS_BEAT * 0.45, 0.04, 0.10, masterGain, 4);
  }

  // ── War drum: heavy boom on every beat — relentless heartbeat ──
  playBossDrum(at,                    1.0);
  playBossDrum(at + BOSS_BEAT,        0.45);
  playBossDrum(at + BOSS_BEAT * 2,    0.75);
  playBossDrum(at + BOSS_BEAT * 3,    0.45);
  // Extra accent on the dominant (A) chord — builds tension into the loop turnaround
  if (ci % BOSS_CHORDS.length === BOSS_CHORDS.length - 1) {
    playBossDrum(at + BOSS_BEAT * 3.5, 0.9);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// Unified loop scheduler
// ══════════════════════════════════════════════════════════════════════════════

const LOOK_AHEAD = 0.15;

function getChordDur(track: TrackId) {
  return track === "menu"    ? MENU_CHORD_DUR :
         track === "calm"    ? CALM_CHORD_DUR :
         track === "boss"    ? BOSS_CHORD_DUR : INT_CHORD_DUR;
}

function scheduleNextChord(track: TrackId) {
  if (!ctx) return;
  if (track === "menu")    scheduleMenuChord(chordIndex, scheduleAhead);
  if (track === "calm")    scheduleCalmChord(chordIndex, scheduleAhead);
  if (track === "intense") scheduleIntenseChord(chordIndex, scheduleAhead);
  if (track === "boss")    scheduleBossChord(chordIndex, scheduleAhead);
  chordIndex++;
  scheduleAhead += getChordDur(track);
}

function scheduleLoop(track: TrackId) {
  if (stopped || !ctx || currentTrack !== track) return;
  const now = ctx.currentTime;
  while (scheduleAhead - now < LOOK_AHEAD * 3) {
    scheduleNextChord(track);
  }
  const nextCheck = Math.max(20, (scheduleAhead - now - LOOK_AHEAD * 2) * 1000);
  loopTimer = setTimeout(() => scheduleLoop(track), nextCheck);
}

// ══════════════════════════════════════════════════════════════════════════════
// Public API
// ══════════════════════════════════════════════════════════════════════════════

function beginTrack(track: TrackId, fadeInTime = 1.8) {
  playing      = true;
  stopped      = false;
  currentTrack = track;
  chordIndex   = 0;

  buildGraph(track);

  ctx!.resume().then(() => {
    if (stopped || currentTrack !== track) return;
    scheduleAhead = ctx!.currentTime + 0.05;
    masterGain!.gain.cancelScheduledValues(ctx!.currentTime);
    masterGain!.gain.setValueAtTime(0, ctx!.currentTime);
    const trackGain =
      track === "intense" ? 0.55 :
      track === "boss"    ? 0.58 : 0.40;
    masterGain!.gain.linearRampToValueAtTime(
      trackGain * musicVolumeScale,
      ctx!.currentTime + fadeInTime
    );
    scheduleLoop(track);
  });
}

function tearDown(fadeDur: number) {
  stopped = true;
  playing = false;
  if (loopTimer !== null) { clearTimeout(loopTimer); loopTimer = null; }
  if (ctx && masterGain) {
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0, now + fadeDur);
    const oldCtx = ctx;
    ctx = null; masterGain = null; delayNode = null;
    setTimeout(() => { try { oldCtx.close(); } catch {} }, (fadeDur + 0.4) * 1000);
  }
  currentTrack = null;
}

export function startMenuMusic() {
  if (playing && currentTrack === "menu") return;
  if (playing) { tearDown(0.6); setTimeout(() => beginTrack("menu", 1.8), 700); return; }
  beginTrack("menu", 1.8);
}

export function startLevelMusic(levelId: number) {
  // Void Castle boss (level -2) plays in silence for the creepy vibe
  if (levelId === -2) {
    if (playing) tearDown(0.8);
    return;
  }
  // Level 6 ("Nothing Ever Seems As It Is") starts calm — music shifts to intense when portal triggers
  const track: TrackId = (levelId <= 3 || levelId === 6) ? "calm" : "intense";
  if (playing && currentTrack === track) return;
  if (playing) { tearDown(0.5); setTimeout(() => beginTrack(track, 1.0), 600); return; }
  beginTrack(track, 1.0);
}

export function switchToIntenseMusic() {
  if (playing && currentTrack === "intense") return;
  if (playing) { tearDown(0.4); setTimeout(() => beginTrack("intense", 0.7), 500); return; }
  beginTrack("intense", 0.7);
}

export function startBossMusic() {
  if (playing && currentTrack === "boss") return;
  if (playing) { tearDown(0.8); setTimeout(() => beginTrack("boss", 2.2), 900); return; }
  beginTrack("boss", 2.2);
}

export function stopMusic(fadeDur = 1.5) {
  if (!playing && !ctx) return;
  tearDown(fadeDur);
}

/** Set music volume (0–1 scale factor; applied to the calibrated track gain) */
export function setMusicVolume(scale: number) {
  musicVolumeScale = Math.max(0, Math.min(1, scale));
  if (ctx && masterGain) {
    const target = (
      currentTrack === "intense" ? 0.55 :
      currentTrack === "boss"    ? 0.58 : 0.40
    ) * musicVolumeScale;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(target, ctx.currentTime);
  }
}
