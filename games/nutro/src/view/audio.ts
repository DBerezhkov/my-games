/** Звук: файлы из public/snd, объёмное положение, глухота через камень */
const FILES = 'rock0 rock1 rock2 rock3 wet0 wet1 wet2 bone0 bone1 bone2 foot0 foot1 foot2 click0 click1 click2 alert away stir hunt scream sniff pump0 pump1 crank pick drop put paper clay bandage nope stone throw hold gasp mybreath heart drip0 drip1 drip2 radio fuse boom dive sting cave fire lake chase'.split(' ')
/** тексты реплик: и список файлов, и субтитры */
export const LINES: Record<string, string> = { intro: 'Верёвка! Кто трогал верёвку?', r1: 'Приём. Это Костя. Не отвечай. Они слышат.', r2: 'Ищи клеть. Рудный двор, за штреком. Ей нужны рукоять и шкворень.', r3: 'Молодец. Молодец. Иди дальше.', r4: 'Он тебя нюхал? Меня тоже нюхал.', r5: 'Есть короче. Сухой ход. Я тут. Я держу верёвку. Иди на голос.', r6: 'Приём. Это Костя. Приём. Это Костя. Молодец.', l0: 'Помоги.', l1: 'Кто здесь?', l2: 'Мы тут. Сюда.', l3: 'Не бросай меня.', l4: 'Костя?', o0: 'Тёплый.', o1: 'Не дыши.', eat: 'Сытый будет.', wake1: 'Пальчики сладкие.', wake2: 'Теперь не убежит.', wake3: 'Ещё остался.', dry: 'Молодец. Иди сюда. Ближе.', last: 'Приём. Это я. Приём.' }
interface P { x: number; y: number; z: number }
interface Loop { g: GainNode; f: BiquadFilterNode; p: PannerNode | null; s: AudioBufferSourceNode }
export class Audio3 {
  ctx: AudioContext | null = null; private raw = new Map<string, ArrayBuffer>(); private buf = new Map<string, AudioBuffer>(); private main!: GainNode; private loops = new Map<string, Loop>(); private live = new Set<AudioBufferSourceNode>(); volume = 0.8; private ready: Promise<unknown> | null = null
  /** скачиваем заранее, раскодировать можно только после клика */
  async load(tick: (k: number) => void) { const ext = typeof document !== 'undefined' && document.createElement('audio').canPlayType?.('audio/ogg; codecs=vorbis') === '' ? 'm4a' : 'ogg' // старые iPhone не читают ogg
    const all = [...FILES, ...Object.keys(LINES).map(k => 'v_' + k)]; let n = 0; await Promise.all(all.map(async f => { try { const r = await fetch(`snd/${f}.${ext}`); if (r.ok) this.raw.set(f, await r.arrayBuffer()) } catch { /* без этого звука играть можно */ } tick(++n / all.length) })) }
  start() {
    if (this.ctx) { void this.ctx.resume(); return this.ready } if (typeof AudioContext === 'undefined') return null
    const c = this.ctx = new AudioContext(); this.main = c.createGain(); this.main.gain.value = this.volume; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; this.main.connect(k).connect(c.destination)
    return this.ready = Promise.all([...this.raw].map(async ([n, b]) => { try { this.buf.set(n, await c.decodeAudioData(b)) } catch { /* формат не читается: будет тишина, не ошибка */ } })).then(() => this.raw.clear())
  }
  set(v: number) { this.volume = v; if (this.ctx) this.main.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05) }
  pause(on: boolean) { if (this.ctx) void (on ? this.ctx.suspend() : this.ctx.resume()) }
  stopAll() { for (const s of this.live) try { s.stop() } catch { /* уже молчит */ } this.live.clear() }
  private pan(p: P) { const n = this.ctx!.createPanner(); n.panningModel = 'HRTF'; n.distanceModel = 'inverse'; n.refDistance = 1.7; n.rolloffFactor = 1.25; this.move(n, p); return n }
  private move(n: PannerNode, p: P) { if (n.positionX) { n.positionX.value = p.x; n.positionY.value = p.y; n.positionZ.value = p.z } else n.setPosition(p.x, p.y, p.z) }
  /** muff 0..1 - насколько глушит стена */
  play(name: string, vol = 1, at?: P, muff = 0, rate = 1) {
    const c = this.ctx, b = this.buf.get(name); if (!c || !b || c.state !== 'running') return
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol * (1 - muff * 0.45); let o: AudioNode = s
    if (muff > 0) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 5200 * Math.pow(0.12, muff); o.connect(f); o = f } o.connect(g); if (at) g.connect(this.pan(at)).connect(this.main); else g.connect(this.main)
    s.start(); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect() }
  }
  /** звук по кругу: громкость плавно ведём каждый кадр */
  loop(name: string, vol: number, at?: P, muff = 0, rate = 1, id = name) {
    const c = this.ctx, b = this.buf.get(name); if (!c || !b) return; let l = this.loops.get(id)
    if (!l) { if (vol <= 0.001) return; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), p = at ? this.pan(at) : null; s.buffer = b; s.loop = true; g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 16000; s.connect(f).connect(g); if (p) g.connect(p).connect(this.main); else g.connect(this.main); s.start(); l = { g, f, p, s }; this.loops.set(id, l) }
    const t = c.currentTime; l.g.gain.setTargetAtTime(vol, t, vol > 0 ? 0.25 : 0.12); l.f.frequency.setTargetAtTime(muff > 0 ? 5200 * Math.pow(0.12, muff) : 16000, t, 0.15); l.s.playbackRate.setTargetAtTime(rate, t, 0.2); if (at && l.p) this.move(l.p, at)
  }
  hush() { if (this.ctx) for (const l of this.loops.values()) l.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12) }
  ear(p: P, yaw: number) { const l = this.ctx?.listener; if (!l) return; const x = -Math.sin(yaw), z = -Math.cos(yaw); if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = x; l.forwardY.value = 0; l.forwardZ.value = z; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0 } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(x, 0, z, 0, 1, 0) } }
}
