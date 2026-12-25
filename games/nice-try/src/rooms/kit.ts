import * as THREE from 'three'
import { easeIn, LevelDef, Scene, smooth, Theme, tween } from '../core/level'
import { Body } from '../core/world'
import type { Skin } from './skins'
import { costume, furnish } from './worlds'
import type { Twist } from './twists'

export type Rect = [number, number, number, number]
type P3 = [number, number, number]
type Cond = () => boolean
interface When { at?: Rect; when?: Cond; delay?: number }
export interface Opts { W?: number; L?: number; h?: number; exit?: [number, number, ('f' | 'b' | 'l' | 'r')?, number?]; floor?: string; start?: [number, number]; noSign?: boolean }
/** [наивно, как надо, номер ловушки если не по порядку]. Пустая наивная строка - прямо к выходу. */
export type Step = [string, string, number?]
export interface RoomDef { name: string; o: Opts; build: (r: Room) => void; steps: Step[]; twists?: Twist[]; traps?: number }
export const room = (name: string, o: Opts, build: (r: Room) => void, steps: Step[]): RoomDef => ({ name, o, build, steps })

const sub = (a: Rect, b: Rect): Rect[] => {
  if (b[0] >= a[1] || b[1] <= a[0] || b[2] >= a[3] || b[3] <= a[2]) return [a]
  const x0 = Math.max(a[0], b[0]), x1 = Math.min(a[1], b[1]), out: Rect[] = []
  if (b[2] > a[2]) out.push([a[0], a[1], a[2], b[2]]); if (b[3] < a[3]) out.push([a[0], a[1], b[3], a[3]])
  const f0 = Math.max(a[2], b[2]), f1 = Math.min(a[3], b[3])
  if (x0 > a[0]) out.push([a[0], x0, f0, f1]); if (x1 < a[1]) out.push([x1, a[1], f0, f1])
  return out
}

/** Набор подстав. Каждая принимает подпись, которую игрок увидит после гибели. */
export class Room {
  W: number; L: number; h: number; whys: string[] = []; hops: [string, number, number][] = []
  /** что лежит на полу и должно пропасть вместе с ним */
  private over: [number, number, () => void][] = []
  /** ловушки с двойным дном и подписи к их второму удару, идут после обычных */
  twists: Twist[] = []; private late: string[] = []
  get tail() { return this.late }
  private cuts: Rect[] = []; private falls: { r: Rect; why: string }[] = []
  fm: string
  /** мир комнаты, от него только вид */
  get world() { return (this.s.L.def.theme.look as Skin | undefined)?.world.id }
  constructor(public s: Scene, public o: Opts, public n: number) { this.W = o.W ?? 2.5; this.L = o.L ?? 14; this.h = o.h ?? 6.4; this.fm = o.floor ?? s.L.def.theme.floor }
  get x() { return this.s.x } get y() { return this.s.y } get f() { return this.s.f } get t() { return this.s.t } get p() { return this.s.P }
  get mod() { return this.p.mod }
  /** во всю ширину */
  F(f0: number, f1: number): Rect { return [-this.W, this.W, f0, f1] }
  z(r: Rect, y0 = -0.6, y1 = 3): Cond { return () => this.s.inside(r[0], r[1], r[2], r[3], y0, y1) }
  speed() { return Math.hypot(this.p.vel.x, this.p.vel.z) }
  /** угол взгляда до точки, градусы */
  gaze(x: number, y: number, f: number) { return this.p.sight(this.s.w(x, y, f), this.s.L.st.k) * 57.2958 }
  private reg(why: string) { this.whys.push(why); return why }
  private wait(o: When, def?: Rect): Cond { return o.when ?? this.z(o.at ?? def!) }
  sfx(n: string, x = this.x, f = this.f, y = 1) { this.s.sfx(n, x, y, f) }

  /** эта ловушка уже убивала: после первой гибели она выдаёт себя */
  seen(why: string) { return this.s.L.core.known.has(`${this.s.L.def.title}|${why}`) }
  /** трещины на месте, которое подвело; видны только со второй попытки */
  scar(why: string, r: Rect, m = 'black') {
    if (!this.seen(why)) return; const w = r[1] - r[0], d = r[3] - r[2]
    for (const [x, f, a, l] of [[0.3, 0.2, 0.5, 0.5], [0.5, 0.45, -0.7, 0.55], [0.68, 0.7, 0.35, 0.5], [0.4, 0.75, -1.2, 0.35], [0.75, 0.3, 1.2, 0.35]]) this.crack(r[0] + w * x, r[2] + d * f, a, l * Math.min(w, d), m)
  }
  private crack(x: number, f: number, a: number, l: number, m: string) { const g = new THREE.PlaneGeometry(0.035, l).rotateX(-Math.PI / 2).rotateY(a); g.translate(this.s.ox + x, 0.014, -(this.s.of + f)); this.s.L.st.geo(m, g) }
  /** щелчок и растущая тень перед ударом сверху */
  shade(r: Rect, c: Cond, t: number) {
    const x = (r[0] + r[1]) / 2, f = (r[2] + r[3]) / 2, N = 6, q = Array.from({ length: N }, (_, i) => { const k = (i + 1) / N, b = this.s.body(); b.box(x - (r[1] - r[0]) / 2 * k, x + (r[1] - r[0]) / 2 * k, 0, 0.004 + (N - i) * 0.001, f - (r[3] - r[2]) / 2 * k, f + (r[3] - r[2]) / 2 * k, 'shadow', { ghost: true }); b.visible = false; return b })
    this.s.run(function* (this: Room) { yield c; this.sfx('relay', x, f, 3); for (const b of q) { b.visible = true; yield t / N } yield 0.25; for (const b of q) b.visible = false }.bind(this))
  }
  reg2(why: string) { this.reg(why) }

  // пол
  hole(why: string, r: Rect) { this.reg(why); this.cuts.push(r); this.falls.push({ r, why }) }
  /** дыра без своей подписи */
  cut(r: Rect, why?: string) { this.cuts.push(r); if (why) this.falls.push({ r, why }) }
  pad(r: Rect, m = this.fm, y = 0) { this.cuts.push(r); this.s.box(r[0], r[1], y - 0.25, y, r[2], r[3], m) }
  paint(r: Rect, m: string) { this.s.box(r[0], r[1], 0, 0.006, r[2], r[3], m, { ghost: true }) }
  glass(r: Rect) { this.cuts.push(r); this.s.box(r[0], r[1], -0.08, 0, r[2], r[3], 'glass', { tag: 'glass' }) }
  /** плита как пол, держать не будет вовсе */
  ghost(why: string, r: Rect, m = this.fm) { this.hole(why, r); this.s.box(r[0], r[1], -0.25, 0, r[2], r[3], m, { ghost: true }) }
  /** двойное дно у ловушки, которая сейчас регистрируется */
  private twin() { return this.twists.find(t => t[1] === this.whys.length) }
  /** второй удар: подпись уходит в конец списка */
  private second(why: string, r: Rect, o: When & { m?: string; t?: number }) { const n = this.whys.length; this.shot(why, [(r[0] + r[1]) / 2, this.h + 1.1, (r[2] + r[3]) / 2], [(r[0] + r[1]) / 2, 1, (r[2] + r[3]) / 2], { t: 0.13, back: 0.6, snd: 'boom', m: 'hazard', ...o, sz: [r[1] - r[0], 2, r[3] - r[2]], ease: easeIn }); this.whys.length = n; this.late.push(why) }
  drop(why: string, r: Rect, o: When & { m?: string } = {}) {
    const tw = this.twin()
    if (tw?.[2] === 'D') { // шагом держит, под бегущим и прыгнувшим пропадает вместе с местом приземления
      why = tw[6]; const end = Math.min(this.L - 0.05, r[3] + 1.6), near = this.z([r[0], r[1], r[2] - 0.2, end]); r = [r[0], r[1], r[2], end]; o = { ...o, delay: 0.06, when: () => near() && (this.speed() > 4.2 || (!this.p.ground && this.y > 0.3)) }
    }
    if (tw?.[2] === 'L') { const over = this.z([r[0], r[1], r[2] - 0.3, r[3]], 0.2); this.late.push(tw[6]); const n = this.late.length; this.whys.push(why); this.second(tw[6], [-this.W, this.W, r[3] + 0.1, Math.min(this.L, r[3] + 2.3)], { when: () => over() && !this.p.ground, delay: 1.05 }); this.whys.pop(); this.late.length = n }
    this.hole(why, r); const b = this.s.body(); b.box(r[0], r[1], -0.25, 0, r[2], r[3], o.m ?? this.fm)
    const c = o.when || o.at ? this.wait(o) : () => this.s.on(b) || (!!this.p.ground && this.z(r, -0.1, 0.1)())
    this.s.run(function* (this: Room) { yield c; this.sfx('clack', (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, 0); yield o.delay ?? 0.1; b.solid = false; for (const [x, f, hide] of this.over) if (x > r[0] && x < r[1] && f > r[2] && f < r[3]) hide(); if (this.world === 'sim') { yield* this.erase(b, r); return } yield* tween(0.7, k => { b.y = -7 * k; b.pitch = k * 0.8 }, easeIn); b.visible = false }.bind(this))
    return b
  }
  /** симуляция не роняет пол, его «удаляют»: рамка выделения, мигание, пустота */
  private *erase(b: Body, r: Rect) {
    const q = this.s.body(); for (const [x0, x1, f0, f1] of [[r[0], r[1], r[2], r[2] + 0.04], [r[0], r[1], r[3] - 0.04, r[3]], [r[0], r[0] + 0.04, r[2], r[3]], [r[1] - 0.04, r[1], r[2], r[3]]]) q.box(x0, x1, 0, 0.012, f0, f1, 'w:code', { ghost: true })
    for (const v of [false, true, false, true, false]) { b.visible = v; yield 0.045 } this.sfx('click', (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, 0)
  }
  belt(r: Rect, v: [number, number]) { this.cuts.push(r); this.s.box(r[0], r[1], -0.25, 0, r[2], r[3], 'rubber', { belt: v }) }

  /** где большая плита остановится после удара: полметра торчит из потолка или боковой стены. null - прячется целиком */
  private rest(a: P3, b: P3, sz: P3): number | null {
    const [w, h, d] = sz, W = this.W, K = 0.25; if (Math.max(w, h, d) < 1) return null // мелочь вроде мячей прячется; по ширине на экране всё вдвое больше
    if (a[1] - h / 2 >= this.h - 0.3 && b[1] < a[1]) return (a[1] - (this.h - Math.min(0.5, h * 0.6) + h / 2)) / (a[1] - b[1])
    const s = a[0] + w / 2 <= -W + 0.1 ? -1 : a[0] - w / 2 >= W - 0.1 ? 1 : 0; if (!s || a[0] === b[0]) return null
    const e = this.o.exit, f = a[2] + (b[2] - a[2]) * 0.1; if (e && e[2] === (s < 0 ? 'l' : 'r') && Math.abs(e[1] - f) < d / 2 + 0.8) return null // не заслонять выход
    return (a[0] - s * (W - Math.min(K, w * 0.6) + w / 2)) / (a[0] - b[0])
  }
  /** одеть безымянную железку по миру: койка, утёнок, каменный шар. Удар остаётся тем же бруском */
  private wear(q: Body, a: P3, b: P3, sz: P3, m = 'rust') { return !!this.world && ['rust', 'hazard', 'steel', 'metal'].includes(m) && costume(this.world, a[1] !== b[1] ? 'top' : a[0] !== b[0] ? 'side' : 'long', (n, g) => q.geo(n, g), sz, this.s.L.st.k) }
  // то, что бьёт
  shot(why: string, a: P3, b: P3, o: When & { sz?: P3; t?: number; m?: string; stay?: boolean; show?: boolean; back?: number; ease?: (k: number) => number; snd?: string; again?: boolean } = {}) {
    const tw = this.twin(), at = o.at
    if (tw && at) {
      const [, , kind, x, f0, f1, text] = tw, back: Rect = [-this.W, this.W, Math.max(0.02, f0 - 2.3), f0 - 0.02]; this.twists = this.twists.filter(t => t !== tw)
      const leap = () => { this.second(text, [-this.W, this.W, f0, f1], { when: () => !this.p.ground && this.y > 0.35 && this.z(at)(), delay: 0.02, t: 0.1 }); this.late.pop() } // скачущих вслепую ловит тот же потолок
      leap(); if (kind === 'C') { this.second(text, back, { at, delay: 0.38, m: o.m }); this.late.pop(); this.whys.push(text); return this.s.body() }
      const delay = kind === 'A' ? (f1 - f0 + 0.35) / 5 + 0.1 : 0.45; o = { ...o, delay }; this.second(text, back, { at, delay, m: o.m })
      if (kind === 'S') { const w = this.W * 2 - 1.1, c = x > 0 ? -0.55 : 0.55; a = [c, a[1], a[2]]; b = [c, b[1], b[2]]; o.sz = [w, 2, f1 - f0] }
    }
    this.reg(why); const [w, h, d] = o.sz ?? [0.5, 0.5, 0.5], q = this.s.body(...a), c = this.wait(o, this.F(0, this.L)), k = q.box(-w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2, o.m ?? 'rust', { kill: why, hidden: this.wear(q, a, b, [w, h, d], o.m) })
    q.crusher = false; k.on = false; q.visible = !!o.show
    const go = (u: number) => { q.x = a[0] + (b[0] - a[0]) * u; q.y = a[1] + (b[1] - a[1]) * u; q.f = a[2] + (b[2] - a[2]) * u }
    const far = o.show ? null : this.rest(a, b, [w, h, d]); let from = 0
    this.s.run(function* (this: Room) {
      for (;;) {
        yield c; this.sfx('relay', a[0], a[2], a[1]); yield o.delay ?? 0
        q.visible = true; k.on = true; yield* tween(o.t ?? 0.5, u => go(from + (1 - from) * u), o.ease ?? (u => u)); this.sfx(o.snd ?? 'thud', b[0], b[2], b[1]); yield 0.06
        if (o.stay) { k.o.kill = undefined; return }
        k.on = false; if (far !== null && far > 0 && far < 1) { from = far; if (o.back) yield 0.3; yield* tween(o.back ?? 0.35, u => go(1 - (1 - far) * u)); if (!o.again) return; continue }
        if (o.back) { yield 0.3; yield* tween(o.back, u => go(1 - u)) } else yield 0.35
        q.visible = !!o.show; go(0); if (!o.again) return
      }
    }.bind(this))
    return q
  }
  /** кусок потолка */
  crush(why: string, r: Rect, o: When & { m?: string; t?: number; stay?: boolean; again?: boolean; show?: boolean } = {}) {
    const x = (r[0] + r[1]) / 2, f = (r[2] + r[3]) / 2
    return this.shot(why, [x, this.h + 1.1, f], [x, 1, f], { delay: 0.18, t: 0.13, back: 0.6, snd: 'boom', m: 'hazard', ...o, at: o.at ?? r, sz: [r[1] - r[0], 2, r[3] - r[2]], ease: easeIn })
  }
  spikes(why: string, r: Rect, o: When & { stay?: number; always?: boolean; cycle?: [number, number, number?]; again?: boolean } = {}) {
    this.reg(why); const b = this.s.body(0, -1, 0), k = b.box(r[0], r[1], 0, 0.55, r[2], r[3], 'steel', { kill: why, hidden: true }); k.on = false; b.crusher = false; b.visible = !!o.always
    for (let x = r[0] + 0.15; x < r[1]; x += 0.34) for (let f = r[2] + 0.15; f < r[3]; f += 0.34) { const g = new THREE.ConeGeometry(0.07, 0.6, 5); g.translate(x, 0.3, -f); b.geo('steel', g) }
    for (let x = r[0] + 0.15; x < r[1]; x += 0.68) for (let f = r[2] + 0.15; f < r[3]; f += 0.68) this.s.cyl(x, 0.002, f, 0.045, 0.004, 'y', 'black', 6)
    const up = (v: boolean) => { b.y = v ? 0 : -1; b.visible = k.on = v; if (v) this.sfx('spring', (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, 0) }
    if (o.always) { b.y = 0; k.on = true; return b }
    if (o.cycle) { const [on, off, ph = 0] = o.cycle; let was = false; this.s.tick(() => { const v = (this.t + ph) % (on + off) < on; if (v !== was) { was = v; up(v) } }); return b }
    const c = this.wait(o, r)
    this.s.run(function* (this: Room) { do { yield c; this.sfx('click', (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, 0); yield o.delay ?? 0.2; up(true); yield o.stay ?? 0.8; up(false) } while (o.again) }.bind(this))
    return b
  }
  /** потолок бьёт тех, кто скачет через комнату наугад: там, где честный путь идёт по полу */
  hop(why: string, f0: number, f1: number, y0 = 0) {
    const tw = this.twists; this.twists = []; this.crush(why, this.F(f0 - 0.4, f1 + 0.4), { when: () => this.f > f0 && this.f < f1 && !this.p.ground && this.y > y0 + 0.35 && this.y < y0 + 2.4, delay: 0.02, t: 0.1 }); this.whys.pop(); this.twists = tw; this.hops.push([why, f0, f1])
  }
  /** плита падает плашмя навстречу (dir = 1) или вдогонку (dir = -1) */
  slab(why: string, x: number, f: number, w: number, h: number, o: When & { dir?: number; m?: string; t?: number } = {}) {
    this.reg(why); const b = this.s.body(x, 0, f), d = o.dir ?? 1; b.crusher = false; const c = b.box(-w / 2, w / 2, 0, h, -0.06, 0.06, o.m ?? 'w:door', { kill: why }); c.on = false; const hard = this.s.body(x, 0, f); hard.box(-w / 2, w / 2, 0, h, -0.06, 0.06, 'dark', { hidden: true })
    this.s.run(function* (this: Room) { yield this.wait(o); this.sfx('squeal', x, f, 2); yield o.delay ?? 0.2; hard.solid = false; c.on = true; yield* tween(o.t ?? 0.4, k => { b.pitch = d * Math.PI / 2 * k }, easeIn); this.sfx('boom', x, f - h / 2, 0); yield 0.05; c.on = false; b.y = -0.05; this.over.push([x, f - d * h / 2, () => { b.visible = false }]) }.bind(this))
    return b
  }
  launch(why: string, r: Rect, o: { vy?: number; m?: string; when?: Cond } = {}) {
    this.reg(why); if (o.m) this.paint(r, o.m); let on = false
    if (this.world === 'space') { // шлюз в потолке вместо шипов
      this.s.box(r[0], r[1], this.h - 0.02, this.h, r[2], r[3], 'w:void', { ghost: true }); for (const q of [[r[0], r[1], r[2], r[2] + 0.1], [r[0], r[1], r[3] - 0.1, r[3]], [r[0], r[0] + 0.1, r[2], r[3]], [r[1] - 0.1, r[1], r[2], r[3]]]) this.s.box(q[0], q[1], this.h - 0.12, this.h, q[2], q[3], 'hazard', { ghost: true })
    } else for (let x = r[0] + 0.2; x < r[1]; x += 0.4) for (let f = r[2] + 0.2; f < r[3]; f += 0.4) { const g = new THREE.ConeGeometry(0.06, 0.35, 5); g.rotateX(Math.PI); g.translate(this.s.ox + x, this.h - 0.17, -(this.s.of + f)); this.s.L.st.geo('steel', g) }
    this.s.tick(() => { const p = this.p; if (!on && p.ground && this.z(r, -0.1, 0.4)() && (!o.when || o.when())) { on = true; p.pos.y += 0.03; p.ground = null; p.vel.y = o.vy ?? 14; this.sfx(this.world === 'space' ? 'whoosh' : 'spring') } if (on && p.ground) on = false; if (on && this.y > this.h - 2) this.s.die(why) })
  }
  fling(r: Rect, v: P3, o: { m?: string; when?: Cond } = {}) {
    if (o.m) this.paint(r, o.m); const p = this.p
    this.s.tick(() => { if (p.ground && this.z(r, -0.1, 0.4)() && (!o.when || o.when())) { p.pos.y += 0.03; p.ground = null; p.supportVel.set(0, 0, 0); p.vel.set(v[0], v[1], -v[2]); this.sfx('spring') } })
  }
  laser(why: string, r: Rect, y0: number, y1: number, o: { on?: Cond; hidden?: boolean } = {}) {
    this.reg(why); const b = this.s.body(); const c = b.box(r[0], r[1], y0, y1, r[2], r[3], 'redlamp', { kill: why, hidden: o.hidden }); b.crusher = false
    if (o.hidden) { const y = y0 > 0.9 && y0 < 2 ? this.h - 0.02 : y0; this.s.box(r[0], r[1], y, y + 0.02, r[2], r[3], 'glassedge', { ghost: true }) }
    if (o.on) this.s.tick(() => { b.visible = c.on = o.on!() }); return b
  }
  rule(why: string, fn: (dt: number) => boolean, cabin = false) { this.reg(why); this.s.tick(dt => { if ((cabin || this.f > -0.4) && fn(dt)) this.s.die(why) }) }
  /** стена гонится сзади */
  chase(why: string, o: When & { v?: number; to?: number; m?: string; from?: number }) {
    const a = o.from ?? -0.6, to = o.to ?? this.L - 0.3
    return this.shot(why, [0, 1.5, a], [0, 1.5, to], { ...o, sz: [this.W * 2 - 0.02, 2.96, 0.4], t: Math.abs(to - a) / (o.v ?? 4), m: o.m ?? 'hazard', stay: false })
  }

  // вторая сотня
  /** смертельный предмет по формуле: t секунд от запуска (без условия - от входа в комнату), null - спрятан */
  mover(why: string, sz: P3, at: (t: number, dt: number) => P3 | null, o: When & { m?: string; ball?: boolean; yaw?: (t: number) => number; same?: boolean } = {}) {
    if (!o.same) this.reg(why); const [w, h, d] = sz, b = this.s.body(0, -9, 0), k = b.box(-w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2, o.m ?? 'hazard', { kill: why, hidden: o.ball }); b.crusher = false; b.visible = k.on = false
    if (o.ball) b.geo(o.m ?? 'hazard', new THREE.SphereGeometry(0.5, 18, 12).scale(w, h, d))
    const c = o.when || o.at ? this.wait(o) : null; let t0 = c ? -1 : 0
    this.s.tick(dt => {
      if (t0 < 0) { if (!c!()) return; t0 = this.t + (o.delay ?? 0); this.sfx('relay') }
      const t = this.t - t0, q = t < 0 ? null : at(t, dt); b.visible = k.on = !!q; if (q) { [b.x, b.y, b.f] = q; if (o.yaw) b.yaw = o.yaw(t) }
    })
    return b
  }
  /** идёт прямо на игрока со скоростью v(), ноль - стоит */
  hunter(why: string, x: number, f: number, v: () => number, o: { sz?: P3; m?: string; same?: boolean; ball?: boolean } = {}) {
    const sz = o.sz ?? [0.6, 1, 0.6], q: P3 = [x, sz[1] / 2, f]
    return this.mover(why, sz, (_, dt) => { const d = Math.hypot(this.x - q[0], this.f - q[2]) || 1, k = Math.min(1, v() * dt / d); q[0] += (this.x - q[0]) * k; q[2] += (this.f - q[2]) * k; return q }, o)
  }
  /** кусок пола над ямой: держит, только пока верно условие */
  plat(r: Rect, on: Cond = () => true, m = this.fm, y = 0) { const b = this.s.body(); b.box(r[0], r[1], y - 0.25, y, r[2], r[3], m); b.crusher = false; this.s.tick(() => { b.solid = b.visible = on() }); return b }
  /** плот едет по формуле и везёт на себе */
  raft(w: number, d: number, at: (t: number, dt: number, b: Body) => P3, m = 'yellow') { const b = this.s.body(...at(0, 0, null as never)); b.box(-w / 2, w / 2, -0.25, 0, -d / 2, d / 2, m); b.crusher = false; this.s.tick(dt => { [b.x, b.y, b.f] = at(this.t, dt, b) }); return b }
  /** лампа: красная, пока опасно */
  signal(x: number, y: number, f: number, bad: Cond) { const [a, b] = ['redlamp', 'greenlamp'].map(m => { const q = this.s.body(x, y, f); q.box(-0.2, 0.2, -0.2, 0.2, -0.05, 0.05, m, { ghost: true }); return q }); this.s.tick(() => { a.visible = bad(); b.visible = !a.visible }) }

  // обстановка
  wall(r: Rect, o: { y0?: number; y1?: number; m?: string } = {}) { this.s.box(r[0], r[1], o.y0 ?? 0, o.y1 ?? this.h, r[2], r[3], o.m ?? this.s.L.def.theme.wall) }
  fakeWall(r: Rect, m?: string) { this.s.box(r[0], r[1], 0, this.h, r[2], r[3], m ?? this.s.L.def.theme.wall, { ghost: true }) }
  gate(r: Rect, open: Cond, o: { m?: string; t?: number } = {}) { const b = this.s.body(); b.box(r[0], r[1], 0, this.h, r[2], r[3], o.m ?? 'steel'); b.crusher = false; const h = this.h; this.s.run(function* () { yield open; b.solid = false; yield* tween(o.t ?? 0.4, k => { b.y = -(h + 0.3) * k }, smooth); b.visible = false }); return b }
  btn(x: number, y: number, f: number, fn: () => void, o: { m?: string; when?: Cond; post?: boolean; many?: boolean } = {}) {
    let used = false; if (o.post !== false) this.s.box(x - 0.15, x + 0.15, 0, y - 0.08, f - 0.15, f + 0.15, 'steel'); this.s.cyl(x, y, f, 0.09, 0.14, 'y', o.m ?? 'red', 12)
    this.s.use(x, y + 0.05, f, () => { used = !o.many; this.sfx('click', x, f, y); fn() }, { when: () => !used && (!o.when || o.when()) })
  }
  sign(t: string, x: number, y: number, f: number, w = 1.6, h = 0.45, face: 'b' | 'f' | 'l' | 'r' | 'up' = 'b', bg?: string, fg?: string) {
    if (face === 'b' && f > this.L - 0.3) { f = this.L - 0.27; y = Math.min(y, 2.3) } // не внутри ворот и не поверх знака выхода
    const m = this.s.sign(t, x, y, f, w, h, face, { bg, fg }); if (face === 'up') this.over.push([x, f, () => { m.visible = false }]); return m
  }
  door(x: number, f: number, side: 'f' | 'b' | 'l' | 'r', y = 0, deep = false) {
    const D = 1.3, H = Math.min(3.05, this.h - 0.05), o = deep ? { y: -7, h: H + 7, floor: 'dark' } : { y, h: Math.min(H, this.h - y - 0.05) }
    if (side === 'f') this.s.room(x - 0.7, x + 0.7, f, f + D, o); if (side === 'b') this.s.room(x - 0.7, x + 0.7, f - D, f, o); if (side === 'l') this.s.room(x - D, x, f - 0.7, f + 0.7, o); if (side === 'r') this.s.room(x, x + D, f - 0.7, f + 0.7, o)
    const c: Rect = side === 'f' ? [x - 0.7, x + 0.7, f, f + D] : side === 'b' ? [x - 0.7, x + 0.7, f - D, f] : side === 'l' ? [x - D, x, f - 0.7, f + 0.7] : [x, x + D, f - 0.7, f + 0.7]
    // фирменная жёлтая дверь: одинаковая у настоящего и у ложного выхода, створка приоткрыта внутрь, за ней тёплый свет. Створка не мешает пройти
    const g = 0.05, m = 'w:door', T = 1.05, X = Math.cos(T) * 0.5, F = Math.sin(T) * 0.5, leaf = (cx: number, cf: number, yaw: number) => { this.s.box(cx - 0.5, cx + 0.5, y + 0.02, y + 2.4, cf - 0.02, cf + 0.02, m, { ghost: true, yaw }) }, lit = (x0: number, x1: number, f0: number, f1: number) => this.s.box(x0, x1, y + 0.02, y + 2.5, f0, f1, 'w:warm', { ghost: true })
    if (side === 'f') { leaf(x - 0.66 + X, f + 0.04 + F, T); lit(x - 0.7, x + 0.7, f + D - 0.02, f + D) } if (side === 'b') { leaf(x - 0.66 + X, f - 0.04 - F, -T); lit(x - 0.7, x + 0.7, f - D, f - D + 0.02) }
    if (side === 'l') { leaf(x - 0.04 - F, f + 0.66 - X, T - Math.PI / 2 + Math.PI); lit(x - D, x - D + 0.02, f - 0.7, f + 0.7) } if (side === 'r') { leaf(x + 0.04 + F, f + 0.66 - X, Math.PI / 2 - T + Math.PI); lit(x + D - 0.02, x + D, f - 0.7, f + 0.7) }
    if (side === 'f' || side === 'b') this.s.box(x - 0.78, x + 0.78, y + 2.5, y + 2.6, f - (side === 'f' ? g : 0), f + (side === 'f' ? 0 : g), m, { ghost: true }); else this.s.box(x - (side === 'r' ? g : 0), x + (side === 'r' ? 0 : g), y + 2.5, y + 2.6, f - 0.78, f + 0.78, m, { ghost: true })
    if (side === 'f' || side === 'b') { const q = side === 'f' ? -g : 0; for (const k of [-0.78, 0.7]) this.s.box(x + k, x + k + 0.08, y, y + 2.5, f + q, f + q + g, m, { ghost: true }) } else { const q = side === 'r' ? -g : 0; for (const k of [-0.78, 0.7]) this.s.box(x + q, x + q + g, y, y + 2.5, f + k, f + k + 0.08, m, { ghost: true }) }
    return c
  }
  fakeExit(why: string, x: number, f: number, side: 'f' | 'b' | 'l' | 'r') { this.reg(why); const c = this.door(x, f, side, 0, true); this.s.box(c[0], c[1], -0.25, 0, c[2], c[3], this.fm, { ghost: true }); this.falls.push({ r: c, why }) }

  /** собирает стены, пол, выход */
  finish(): [number, number, number, number, number] {
    const { s, W, L, h } = this, y0 = -7
    s.room(-W, W, 0, L, { y: y0, h: h - y0, floor: 'dark' })
    const st = this.o.start ?? [0, 0]; s.room(st[0] - 0.9, st[0] + 0.9, -2, 0, { h: 2.7, floor: 'rubber' })
    let rs: Rect[] = [[-W, W, 0, L]]; for (const c of this.cuts) rs = rs.flatMap(a => sub(a, c)); for (const r of rs) s.box(r[0], r[1], -0.25, 0, r[2], r[3], this.fm)
    const e = this.o.exit ?? [0, L, 'f', 0], c = this.door(e[0], e[1], e[2] ?? 'f', e[3] ?? 0)
    if (!this.o.noSign) { const sd = e[2] ?? 'f', up = (e[3] ?? 0) + 3.7, y = Math.min(h - 0.36, up), z = y < up ? 0.32 : 0.06 /* под низким потолком вывеска висит перед козырьком двери */; s.exitSign(e[0] + (sd === 'l' ? 0.04 : sd === 'r' ? -0.04 : 0), y, e[1] + (sd === 'f' ? -z : sd === 'b' ? z : 0), this.n % 2 === 0, sd === 'f' ? 'b' : sd === 'b' ? 'f' : sd === 'l' ? 'r' : 'l') }
    const skin = s.L.def.theme.look as Skin | undefined; let i5 = 0
    for (let f = 2; f < L; f += 5) { const [c, q] = skin?.lamp(i5++) ?? [0xffe8c8, 13]; const l = s.lamp(this.n % 2 ? 0.0 : 0.8, h - 0.12, f, c, q, 13), i = i5; if (this.world === 'ward') s.tick(() => { const u = this.t * 1.7 + i * 2.3 + this.n; l.on = u % 5 < 0.5 && Math.floor(u * 14) % 2 ? 0.25 : 1 }) }
    if (this.world) furnish(this, this.world)
    if (skin?.world.id === 'neon') { // кромка под потолком; внизу её нет, чтобы не выдать тайные ходы
      const m = 'neon:pink', q = 0.04
      for (const x of [-W, W - 0.08]) s.box(x, x + 0.08, h - q, h, 0, L, m, { ghost: true }); for (const f of [0, L - 0.08]) s.box(-W, W, h - q, h, f, f + 0.08, m, { ghost: true })
      for (const x of [-W, W]) s.L.st.geo('neon:gp', new THREE.PlaneGeometry(2.4, L).rotateX(-Math.PI / 2).translate(s.ox + x, s.oy + h - 0.006, -(s.of + L / 2)))
    }
    s.sign(String(this.n), W - 0.02, 1.9, 0.8, 0.7, 0.4, 'l')
    s.tick(() => { if (this.y > -2.2) return; const hit = (e: number) => this.falls.find(z => this.x > z.r[0] - e && this.x < z.r[1] + e && this.f > z.r[2] - e && this.f < z.r[3] + e), q = hit(0) ?? hit(0.4); s.die(q?.why ?? 'Просто мимо пола.') })
    const sd = e[2] ?? 'f', i = 0.45
    return [c[0] + (sd === 'r' ? i : 0), c[1] - (sd === 'l' ? i : 0), c[2] + (sd === 'f' ? i : 0), c[3] - (sd === 'b' ? i : 0), e[3] ?? 0]
  }
}

/** шаги бота: заглянуть под ловушку и отскочить; перепрыгнуть с разбега */
export const bk = (f: number, x = 0, w = 1) => `g ${x} ${f + 0.15};g ${x} ${f - 0.7};w ${w}`
export const lp = (a: number, b: number, x = 0, x2 = x) => `r ${x} ${a - 0.3};J ${x2} ${b + 0.8}`

export function toLevel(d: RoomDef, n: number, theme: Theme): LevelDef {
  const st = d.o.start ?? [0, 0], cp = { x: st[0], y: 0, f: -1.1 }
  const def: LevelDef = { n, title: d.name, theme, wide: 2, end: [0, 0, 0, 0, 0], start: cp, scenes: [{ id: String(n), title: d.name, at: [0, 0, 0], cp, route: [], build(s) { const r = new Room(s, d.o, n); r.twists = [...d.twists ?? []]; d.build(r); def.end = r.finish(); r.whys.push(...r.tail); s.whys = r.whys; s.hops = r.hops } }] }
  return def
}
