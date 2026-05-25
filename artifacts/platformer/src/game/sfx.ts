/**
 * Procedural sound effects — Web Audio API only.
 * One persistent AudioContext for all SFX, separate from the music context.
 */

let sfxCtx: AudioContext | null = null;
let sfxMaster: GainNode | null = null;

function ctx(): AudioContext {
  if (!sfxCtx || sfxCtx.state === "closed") {
    sfxCtx   = new AudioContext();
    sfxMaster = sfxCtx.createGain();
    sfxMaster.gain.value = 0.7;
    sfxMaster.connect(sfxCtx.destination);
  }
  sfxCtx.resume();
  return sfxCtx;
}
function dest(): AudioNode { ctx(); return sfxMaster!; }

// ─── Tiny helpers ─────────────────────────────────────────────────────────────

function tone(
  freq: number, endFreq: number, type: OscillatorType,
  gain: number, startAt: number, dur: number,
  attack = 0.005, detuneC = 0
) {
  const c = ctx(); const d = dest();
  const osc = c.createOscillator();
  const g   = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + dur);
  if (detuneC) osc.detune.value = detuneC;
  g.gain.setValueAtTime(0, startAt);
  g.gain.linearRampToValueAtTime(gain, startAt + attack);
  g.gain.exponentialRampToValueAtTime(0.001, startAt + dur);
  osc.connect(g); g.connect(d);
  osc.start(startAt); osc.stop(startAt + dur + 0.01);
}

function noise(
  gain: number, startAt: number, dur: number,
  filterType: BiquadFilterType = "bandpass", filterFreq = 2000, filterQ = 1
) {
  const c = ctx(); const d = dest();
  const bufSize = Math.floor(c.sampleRate * (dur + 0.05));
  const buf  = c.createBuffer(1, bufSize, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const flt = c.createBiquadFilter(); flt.type = filterType; flt.frequency.value = filterFreq; flt.Q.value = filterQ;
  const g   = c.createGain();
  g.gain.setValueAtTime(gain, startAt);
  g.gain.exponentialRampToValueAtTime(0.001, startAt + dur);
  src.connect(flt); flt.connect(g); g.connect(d);
  src.start(startAt); src.stop(startAt + dur + 0.05);
}

// ─── Sound effects ────────────────────────────────────────────────────────────

/** Normal jump — light upward sine sweep */
export function sfxJump() {
  const t = ctx().currentTime;
  tone(220, 480, "sine", 0.28, t, 0.14, 0.004);
  tone(220, 480, "sine", 0.08, t, 0.14, 0.004, 5); // slight chorus
}

/** Double jump — higher sparkly two-note arpeggio */
export function sfxDoubleJump() {
  const t = ctx().currentTime;
  tone(520, 780, "triangle", 0.22, t,        0.10, 0.004);
  tone(780, 1040,"triangle", 0.16, t + 0.07, 0.10, 0.004);
  noise(0.05, t, 0.12, "highpass", 6000, 0.5);
}

/** Wall jump — scrape tick + jump sweep */
export function sfxWallJump() {
  const t = ctx().currentTime;
  noise(0.18, t, 0.04, "bandpass", 1800, 3);
  tone(300, 560, "sine", 0.22, t + 0.03, 0.12, 0.004);
}

/** Dash — sharp whoosh */
export function sfxDash() {
  const t = ctx().currentTime;
  noise(0.30, t, 0.09, "highpass", 2400, 0.8);
  tone(180, 700, "sine", 0.18, t, 0.10, 0.003);
}

/** Slam activate — heavy downward bass dive */
export function sfxSlam() {
  const t = ctx().currentTime;
  tone(320, 55, "sine", 0.50, t, 0.18, 0.003);
  noise(0.12, t, 0.10, "lowpass", 400, 1);
}

/** Slam land — big boom impact */
export function sfxSlamLand() {
  const t = ctx().currentTime;
  tone(130, 28, "sine", 0.65, t, 0.28, 0.002);
  noise(0.28, t, 0.18, "lowpass", 320, 0.8);
  tone(65,  20, "sine", 0.30, t, 0.22, 0.002); // sub rumble
}

/** Shield absorb — electric ping + crack */
export function sfxShieldAbsorb() {
  const t = ctx().currentTime;
  tone(1040, 900, "triangle", 0.20, t,       0.18, 0.003);
  tone(1560, 1200,"triangle", 0.12, t,       0.14, 0.003);
  noise(0.15, t, 0.08, "bandpass", 3200, 2);
}

/** Coin collect — bright chime */
export function sfxCoin() {
  const t = ctx().currentTime;
  tone(1047, 1047, "sine", 0.22, t,       0.10, 0.003); // C6
  tone(1319, 1319, "sine", 0.16, t + 0.06, 0.10, 0.003); // E6
}

/** Hit / death — low buzzy thud */
export function sfxHit() {
  const t = ctx().currentTime;
  tone(140, 55, "sawtooth", 0.38, t, 0.16, 0.003);
  noise(0.22, t, 0.12, "lowpass", 900, 1);
}

/** Checkpoint activated — soft 3-note ascending chime */
export function sfxCheckpoint() {
  const t = ctx().currentTime;
  tone(523,  523,  "sine", 0.18, t,       0.14, 0.005); // C5
  tone(659,  659,  "sine", 0.16, t + 0.10, 0.14, 0.005); // E5
  tone(784,  784,  "sine", 0.14, t + 0.20, 0.18, 0.005); // G5
}

/** Set SFX master volume (0–1 scale factor; default max is 0.7) */
export function setSfxVolume(scale: number) {
  if (sfxMaster) {
    sfxMaster.gain.value = Math.max(0, Math.min(1, scale)) * 0.7;
  }
}

/** Level complete — upward fanfare */
export function sfxComplete() {
  const t = ctx().currentTime;
  const notes = [523, 659, 784, 1047]; // C E G C
  notes.forEach((f, i) => {
    tone(f, f, "sine", 0.22 - i * 0.02, t + i * 0.12, 0.20, 0.005);
  });
}

/** Holy beam fire — deep sub boom + bright angelic shimmer.
 *  Used by the Void Reaper cutscene when the player unleashes the killing blow. */
export function sfxHolyBeam() {
  const t = ctx().currentTime;
  // Sub bass boom — earth-shaking foundation
  tone(70,  22, "sine",     0.85, t,        0.65, 0.005);
  tone(45,  18, "sine",     0.55, t,        0.85, 0.008);
  // Mid impact thump
  tone(180, 60, "sine",     0.45, t,        0.30, 0.003);
  // Low rumble noise tail
  noise(0.35, t,         0.55, "lowpass", 240, 0.7);
  // Bright angelic shimmer — high triangle chord ringing out
  tone(1047, 1047, "triangle", 0.18, t + 0.04, 0.60, 0.015);
  tone(1568, 1568, "triangle", 0.14, t + 0.08, 0.55, 0.020);
  tone(2093, 2093, "triangle", 0.10, t + 0.12, 0.50, 0.025);
  // White shimmer tail
  noise(0.10, t + 0.04, 0.55, "highpass", 5000, 0.7);
}
