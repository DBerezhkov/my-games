import * as THREE from 'three'
/** Все звуки синтезируются: [тип, частота от, частота до, длительность, громкость, шум 0..1] */
const S: Record<string, [OscillatorType, number, number, number, number, number][]> = {
  click: [['square', 1800, 500, 0.03, 0.25, 0.5]],
  clack: [['square', 700, 90, 0.07, 0.4, 0.6]],
  relay: [['square', 2400, 900, 0.025, 0.5, 0.3], ['square', 900, 200, 0.05, 0.4, 0.5]],
  bang: [['sine', 120, 32, 0.5, 1, 0.55]],
  boom: [['sine', 75, 22, 0.9, 1.2, 0.5]],
  thud: [['sine', 110, 45, 0.18, 0.7, 0.35]],
  rip: [['sawtooth', 900, 120, 0.4, 0.5, 0.95]],
  crack: [['square', 3200, 1200, 0.05, 0.4, 0.8]],
  ding: [['sine', 1320, 1318, 1.2, 0.4, 0], ['sine', 2640, 2636, 0.7, 0.15, 0]],
  bell: [['triangle', 980, 975, 0.8, 0.4, 0], ['sine', 1960, 1950, 0.5, 0.2, 0]],
  whoosh: [['sine', 200, 90, 0.7, 0.2, 0.98]],
  hiss: [['sine', 400, 300, 0.9, 0.05, 1]],
  squeal: [['sawtooth', 1500, 700, 0.5, 0.25, 0.2]],
  motor: [['sawtooth', 60, 95, 0.9, 0.35, 0.3]],
  clap: [['square', 1500, 300, 0.045, 0.9, 0.7]],
  step: [['sine', 110, 60, 0.05, 0.16, 0.6]],
  glassstep: [['sine', 1500, 900, 0.05, 0.12, 0.2]],
  metalstep: [['triangle', 420, 200, 0.06, 0.14, 0.4]],
  drum: [['sine', 150, 80, 0.2, 0.5, 0.05]],
  tick: [['square', 2600, 2200, 0.012, 0.3, 0.2]],
  spring: [['triangle', 160, 640, 0.35, 0.5, 0.05]],
  rumble: [['sine', 48, 40, 1.4, 0.8, 0.5]],
  chirp: [['sine', 3200, 4300, 0.09, 0.12, 0], ['sine', 4100, 3300, 0.12, 0.1, 0]],
  honk: [['sawtooth', 330, 325, 0.5, 0.4, 0.05]],
}
export type Sfx = keyof typeof S | string
export class Sound {
  ctx: AudioContext | null = null
  master: GainNode | null = null
  noise: AudioBuffer | null = null
  live = new Set<AudioScheduledSourceNode>()
  log: string[] = []
  volume = 0.7
  onBoom: (p: THREE.Vector3) => void = () => {}
  private hum: GainNode | null = null
  start() {
    if (this.ctx || typeof AudioContext === 'undefined') { this.ctx?.resume(); return }
    const c = this.ctx = new AudioContext()
    this.master = c.createGain(); this.master.gain.value = this.volume; this.master.connect(c.destination)
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.hum = c.createGain(); this.hum.gain.value = 0.05; this.hum.connect(this.master)
    for (const f of [50, 75.3, 100.4]) { const o = c.createOscillator(); o.frequency.value = f; o.connect(this.hum); o.start() }
  }
  setVolume(v: number) { this.volume = v; if (this.master) this.master.gain.value = v }
  private voiced: AudioBufferSourceNode | null = null; private takes = 0
  /** голос ведущего: один за раз, остальные звуки не глушит, рестарт комнаты его не обрывает */
  async voice(url: string, vol: number) {
    const c = this.ctx, n = ++this.takes; try { this.voiced?.stop() } catch { /* уже замолчал */ } this.voiced = null; if (!c || vol <= 0) return
    try { const b = await c.decodeAudioData(await (await fetch(url)).arrayBuffer()); if (n !== this.takes) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(this.master!); s.start(); this.voiced = s } catch { /* файла нет или он не читается: остаётся текст */ }
  }
  suspend(p: boolean) { if (this.ctx) { if (p) this.ctx.suspend(); else this.ctx.resume() } }
  listener(p: THREE.Vector3, d: THREE.Vector3) {
    const l = this.ctx?.listener; if (!l || !l.positionX) return
    l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z
    l.forwardX.value = d.x; l.forwardY.value = d.y; l.forwardZ.value = d.z
  }
  play(name: Sfx, p?: THREE.Vector3) {
    if (p && name === 'boom') this.onBoom(p)
    if (!this.ctx) { this.log.push(name); if (this.log.length > 400) this.log.shift(); return }
    const c = this.ctx, t = c.currentTime, out = c.createGain()
    let end: AudioNode = this.master!
    if (p) { const pan = c.createPanner(); pan.panningModel = 'equalpower'; pan.refDistance = 4; pan.rolloffFactor = 0.8; pan.positionX.value = p.x; pan.positionY.value = p.y; pan.positionZ.value = p.z; pan.connect(end); end = pan }
    out.connect(end)
    for (const [type, f0, f1, dur, vol, nz] of S[name] ?? S.click) {
      const env = (v: number) => { const g = c.createGain(); g.gain.setValueAtTime(Math.max(0.0001, v), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(out); return g }
      if (nz < 1) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(env(vol * (1 - nz))); this.go(o, t, dur) }
      if (nz > 0) { const n = c.createBufferSource(); n.buffer = this.noise; n.loop = true; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(f0 * 4, t); fl.frequency.exponentialRampToValueAtTime(Math.max(60, f1 * 2), t + dur); n.connect(fl); fl.connect(env(vol * nz)); this.go(n, t, dur) }
    }
  }
  private go(n: AudioScheduledSourceNode, t: number, dur: number) { n.start(t); n.stop(t + dur); this.live.add(n); n.onended = () => this.live.delete(n) }
  /** при новой попытке старые звуки обрываются */
  stopAll() { for (const n of this.live) { try { n.stop() } catch { /* уже остановлен */ } } this.live.clear() }
}
