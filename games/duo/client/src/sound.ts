// Звуки синтезируются на месте. Микрофон не нужен. Любой важный звук обязан быть продублирован текстом.
import type { Amb } from "../../shared/view.ts";
type Opts = { amb: number; fx: number };
let ac: AudioContext | null = null, ambGain: GainNode, fxGain: GainNode, noiseBuf: AudioBuffer;
let opts: Opts = { amb: 0.5, fx: 0.7 };
let mode: Amb = "none";
let timers: number[] = [], nodes: AudioScheduledSourceNode[] = [];

export function unlock() {
  if (ac) return void ac.resume();
  ac = new AudioContext();
  ambGain = ac.createGain(); fxGain = ac.createGain(); for (const g of [ambGain, fxGain]) g.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  volumes(opts); ambience(mode, true);
}
const ambLevel = () => opts.amb * 0.5;
export function volumes(o: Opts) { opts = o; if (ac) { ambGain.gain.value = ambLevel(); fxGain.gain.value = o.fx; } }

const tone = (f: number, len: number, v: number, type: OscillatorType = "sine", at = 0, to?: number, out: AudioNode = fxGain) => {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
};
const noise = (f: number, len: number, v: number, at = 0, q = 1, out: AudioNode = fxGain) => {
  if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len);
};
const thud = (at = 0, out: AudioNode = fxGain) => { tone(95, 0.28, 0.5, "sine", at, 45, out); noise(220, 0.12, 0.25, at, 1, out); };
const key = (f: number, at = 0) => { tone(f, 1.8, 0.28, "triangle", at); tone(f * 2, 0.9, 0.08, "sine", at); };
const NOTES = [329.63, 392, 440, 523.25];
let note = 0;

const FX: Record<string, () => void> = {
  click: () => noise(2600, 0.05, 0.4, 0, 3), relay: () => { noise(1800, 0.04, 0.5, 0, 4); noise(900, 0.07, 0.3, 0.07, 4); }, clank: () => { tone(420, 0.35, 0.18, "square", 0, 260); noise(1200, 0.2, 0.35, 0, 2); },
  coin: () => { tone(2400, 0.4, 0.14); tone(3150, 0.5, 0.1, "sine", 0.06); noise(3500, 0.06, 0.2, 0.3, 4); }, paper: () => { noise(4200, 0.22, 0.18, 0, 0.7); noise(3000, 0.18, 0.14, 0.16, 0.7); }, stamp: () => thud(),
  flash: () => { tone(5200, 0.5, 0.05, "sine", 0, 900); noise(5000, 0.12, 0.3); }, horn: () => { tone(146, 1.5, 0.2, "sawtooth"); tone(146, 1.5, 0.2, "sawtooth", 2.2); }, tape: () => { noise(1400, 0.5, 0.15, 0, 0.6); tone(220, 0.4, 0.05, "sine", 0.1, 260); },
  knock: () => [0, 0.5, 1].forEach((t) => thud(t)), knock2: () => [0.1, 0.42].forEach((t) => thud(t)), thud: () => noise(160, 0.25, 0.2), crack: () => { noise(900, 0.18, 0.6, 0, 2); noise(500, 0.2, 0.4, 0.12, 2); }, step: () => noise(600, 0.25, 0.3, 0, 0.8),
  drone: () => tone(58, 2.6, 0.35, "sine", 0, 52), piano: () => key(NOTES[note++ % 3]), piano4: () => { NOTES.forEach((f, i) => key(f, i * 0.55)); note = 0; },
  tongue: () => { noise(1900, 0.03, 0.7, 0, 5); tone(1250, 0.05, 0.25, "sine", 0.005, 620); },
  bell: () => key(660), bark: () => [0, 0.28].forEach((t) => { tone(420, 0.12, 0.3, "sawtooth", t, 180); noise(700, 0.1, 0.3, t, 1.5); }), applause: () => { for (let i = 0; i < 40; i++) noise(1500 + Math.random() * 1500, 0.05, 0.18, Math.random() * 2.2, 1); }, wrong: () => tone(180, 0.3, 0.15, "triangle", 0, 120), ok: () => { key(523); key(784, 0.12); }, tick: () => noise(3200, 0.03, 0.4, 0, 6), whoosh: () => noise(700, 0.6, 0.25, 0, 0.5), glass: () => { tone(2900, 0.5, 0.1); tone(4100, 0.35, 0.06, "sine", 0.03); }, radio: () => { noise(2000, 0.6, 0.2, 0, 0.4); tone(980, 0.3, 0.05, "sine", 0.2); },
};
export const play = (n: string) => { if (ac) FX[n]?.(); };

function stopAmb() { timers.forEach(clearTimeout); timers = []; nodes.forEach((n) => { try { n.stop(); } catch { /* уже остановлен */ } }); nodes = []; }
export function ambience(kind: Amb, force = false) {
  if (!force && mode === kind) return;
  mode = kind; if (!ac) return; stopAmb(); volumes(opts);
  const loop = (type: BiquadFilterType, f: number, v: number, sway = 0) => {
    const s = ac!.createBufferSource(), b = ac!.createBiquadFilter(), g = ac!.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; g.gain.value = v; s.connect(b).connect(g).connect(ambGain); s.start(); nodes.push(s);
    if (sway) { const o = ac!.createOscillator(), d = ac!.createGain(); o.frequency.value = sway; d.gain.value = v * 0.6; o.connect(d).connect(g.gain); o.start(); nodes.push(o); }
  };
  const every = (f: () => void, min: number, rnd: number) => { const go = () => { f(); timers.push(window.setTimeout(go, min + Math.random() * rnd)); }; timers.push(window.setTimeout(go, min)); };
  if (kind === "rain") loop("lowpass", 900, 0.1);
  if (kind === "wind") loop("bandpass", 420, 0.16, 0.13);
  if (kind === "sea") loop("lowpass", 520, 0.14, 0.09);
  if (kind === "hum") { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 100; g.gain.value = 0.03; o.connect(g).connect(ambGain); o.start(); nodes.push(o); }
  if (kind === "night") { loop("lowpass", 260, 0.05); every(() => tone(4300, 0.12, 0.012, "sine", 0, undefined, ambGain), 1800, 4000); }
  if (kind === "hall") { loop("bandpass", 500, 0.05, 0.2); every(() => noise(900, 0.15, 0.05, 0, 1, ambGain), 5000, 9000); }
  if (kind === "clock") every(() => noise(3000, 0.03, 0.12, 0, 6, ambGain), 1000, 0);
}
