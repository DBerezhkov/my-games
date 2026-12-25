// Звуки синтезируются на месте, файлами приходят только голоса героинь. Микрофон не нужен. Любой звук продублирован текстом.
type Opts = { amb: number; fx: number; vox: number; near: boolean };
let ac: AudioContext | null = null, ambGain: GainNode, fxGain: GainNode, voxGain: GainNode, noiseBuf: AudioBuffer;
let opts: Opts = { amb: 0.5, fx: 0.7, vox: 1, near: false };
let mode: { role: "A" | "B"; quiet: boolean } | null = null;
let timers: number[] = [], nodes: AudioScheduledSourceNode[] = [];

export function unlock() {
  if (ac) return void ac.resume();
  ac = new AudioContext();
  ambGain = ac.createGain(); fxGain = ac.createGain(); voxGain = ac.createGain(); for (const g of [ambGain, fxGain, voxGain]) g.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  volumes(opts); if (mode) ambience(mode.role, mode.quiet, true);
}
const ambLevel = () => (opts.near && mode?.role === "B" ? 0 : opts.amb * 0.5);
export function volumes(o: Opts) { opts = o; if (ac) { ambGain.gain.value = ambLevel(); fxGain.gain.value = o.fx; voxGain.gain.value = o.vox; } }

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
  silence: () => { stopAmb(); timers.push(window.setTimeout(() => mode && ambience(mode.role, true, true), 20000)); },
};
export const play = (n: string) => { if (n.startsWith("+/fourth/v/")) say(n.slice(1)); else if (n.startsWith("/fourth/v/")) hear(n); else if (ac) FX[n]?.(); };

// Реплики звучат по очереди и не перебивают друг друга.
let queue: string[] = [], speaking: AudioBufferSourceNode | null = null, busy = false;
async function drain() {
  if (busy || !ac) return;
  busy = true; duck(true);
  for (let url = queue.shift(); url; url = queue.shift()) {
    try {
      const buf = await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
      await new Promise<void>((end) => { const s = ac!.createBufferSource(); s.buffer = buf; s.connect(voxGain); s.onended = () => end(); speaking = s; s.start(); });
    } catch { /* нет файла или сети: остаётся текст */ }
    speaking = null;
  }
  busy = false; duck(false);
}
/** Поставить реплику в очередь. */
export const say = (url: string) => { if (ac) { queue.push(url); void drain(); } };
/** Переслушать одну реплику сразу, без очереди. */
export const hear = (url: string) => { queue = []; speaking?.stop(); say(url); };
/** Пропустить голос: текст остаётся на экране. */
export const skipVoice = () => { queue = []; speaking?.stop(); };
/** Пока говорят, фон тише. */
const duck = (on: boolean) => { if (ac) ambGain.gain.setTargetAtTime(on ? ambLevel() * 0.35 : ambLevel(), ac.currentTime, 0.15); };

function stopAmb() { timers.forEach(clearTimeout); timers = []; nodes.forEach((n) => { try { n.stop(); } catch { /* уже остановлен */ } }); nodes = []; }
export function ambience(role: "A" | "B", quiet: boolean, force = false) {
  if (!force && mode?.role === role && mode.quiet === quiet) return;
  mode = { role, quiet }; if (!ac) return; stopAmb(); volumes(opts);
  if (!quiet) { // дождь
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = "lowpass"; f.frequency.value = role === "A" ? 700 : 1100; g.gain.value = 0.1; s.connect(f).connect(g).connect(ambGain); s.start(); nodes.push(s);
  }
  if (role === "B") { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 100; g.gain.value = 0.03; o.connect(g).connect(ambGain); o.start(); nodes.push(o); } // лампа
  const hull = () => { thud(0, ambGain); if (role === "A") { tone(95, 0.5, 0.12, "sine", 0.28, 45, ambGain); tone(95, 0.6, 0.05, "sine", 0.56, 45, ambGain); } timers.push(window.setTimeout(hull, 7000 + Math.random() * 9000)); };
  timers.push(window.setTimeout(hull, 3000));
}
