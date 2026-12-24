import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Body, BoxOpts, rayBox, Col, Look } from './world'
import { mat, signMat } from './mats'
import type { Core } from './core'

export type Gen = Generator<number | (() => boolean) | null | void, void, void>
export interface Theme { floor: string; wall: string; ceil: string; sky: number; ground: number; amb: number; fog: number; far?: number; bg?: number; hum?: number; look?: Look }
export interface Cp { x: number; y: number; f: number; yaw?: number; w?: number; d?: number }
export interface SceneDef {
  id: string; title: string; at: [number, number, number]; cp: Cp
  /** контрольная ломаная: [x, f, 'едем'?] в координатах сцены */
  route: [number, number, string?][]
  build(s: Scene): void
}
export interface LevelDef { n: number; title: string; theme: Theme; scenes: SceneDef[]; start?: Cp; build?(L: Level): void; end: [number, number, number, number, number]
  /** во сколько раз комната на экране длиннее и шире, чем в расчётах */
  wide?: number }

interface Room { x0: number; x1: number; f0: number; f1: number; y0: number; y1: number; axis: 'f' | 'x'; h: number; floor?: string | null; wall?: string | null; ceil?: string | null }
export interface RoomOpts { y?: number; y2?: number; axis?: 'f' | 'x'; h?: number; floor?: string | null; wall?: string | null; ceil?: string | null }
export interface Lamp { pos: THREE.Vector3; color: number; int: number; dist: number; on: number; body?: Body }
export interface Use { x: number; y: number; f: number; r: number; fn: () => void; when?: () => boolean; hint: boolean; body?: Body }

export function* tween(t: number, fn: (k: number) => void, ease = (k: number) => k): Gen {
  let s = 0
  while (s < t) { yield null; s += Level.DT; fn(ease(Math.min(1, s / t))) }
  fn(ease(1))
}
export const easeIn = (k: number) => k * k, easeOut = (k: number) => 1 - (1 - k) * (1 - k), smooth = (k: number) => k * k * (3 - 2 * k)

interface Task { g: Gen; wait: number; cond: (() => boolean) | null }

export class Level {
  static DT = 1 / 120
  root = new THREE.Group()
  st = new Body()
  bodies: Body[] = [this.st]
  rooms: Room[] = []
  lamps: Lamp[] = []
  uses: Use[] = []
  scenes: Scene[] = []
  tasks: Task[] = []
  ticks: ((dt: number) => void)[] = []
  frames: ((dt: number) => void)[] = []
  time = 0
  constructor(public core: Core, public def: LevelDef, public cp: number) {
    this.st.look = def.theme.look ?? null; this.st.k = def.wide ?? 1; this.root.scale.set(this.st.k, 1, this.st.k)
    def.scenes.forEach((d, i) => this.scenes.push(new Scene(this, d, i)))
    this.scenes.forEach(s => s.def.build(s))
    def.build?.(this)
    this.walls()
    for (const b of this.bodies) this.finish(b)
  }
  private finish(b: Body) { b.finalize(g => mergeGeometries(g)); this.root.add(b.group); b.group.position.copy(b.pos); b.group.quaternion.copy(b.quat) }
  tick(dt: number) {
    this.time += dt
    for (const f of this.ticks) f(dt)
    for (const t of [...this.tasks]) {
      if (t.wait > 0) { t.wait -= dt; if (t.wait > 1e-9) continue }
      if (t.cond) { if (!t.cond()) continue; t.cond = null }
      const r = t.g.next()
      if (r.done) this.tasks.splice(this.tasks.indexOf(t), 1)
      else if (typeof r.value === 'number') t.wait = r.value
      else if (typeof r.value === 'function') t.cond = r.value
    }
    for (const b of this.bodies) b.sync()
  }
  /** подтягивает картинку между тактами */
  render(a: number) {
    for (const b of this.bodies) {
      if (b === this.st) continue
      b.group.position.lerpVectors(b.prevPos, b.pos, a); b.group.quaternion.slerpQuaternions(b.prevQuat, b.quat, a)
    }
  }
  /** видно ли b из a (без учёта стекла) */
  clear(a: THREE.Vector3, b: THREE.Vector3, skip?: Body) { return this.blocker(a, b, skip) === null }
  blocker(a: THREE.Vector3, b: THREE.Vector3, skip?: Body): Col | null {
    for (const o of this.bodies) {
      if (!o.solid || o === skip) continue
      for (const c of o.cols) if (c.on && c.o.tag !== 'glass' && rayBox(c, a, b) < 0.999) return c
    }
    return null
  }
  /** стены вокруг объединения комнат; стыки открываются сами */
  private walls() {
    const T = 0.3, th = this.def.theme, R = this.rooms
    const fl = (r: Room, x: number, f: number) => r.y0 === r.y1 ? r.y0 : r.y0 + (r.y1 - r.y0) * (r.axis === 'f' ? (f - r.f0) / (r.f1 - r.f0) : (x - r.x0) / (r.x1 - r.x0))
    for (const r of R) {
      const lo = Math.min(r.y0, r.y1), top = Math.max(r.y0, r.y1) + r.h
      const F = r.floor === undefined ? th.floor : r.floor, W = r.wall === undefined ? th.wall : r.wall, C = r.ceil === undefined ? th.ceil : r.ceil
      if (F) {
        if (r.y0 === r.y1) this.st.box(r.x0, r.x1, lo - T, lo, r.f0, r.f1, F)
        else {
          const run = r.axis === 'f' ? r.f1 - r.f0 : r.x1 - r.x0, rise = r.y1 - r.y0, len = Math.hypot(run, rise), a = Math.atan2(rise, run)
          const cx = (r.x0 + r.x1) / 2, cf = (r.f0 + r.f1) / 2, cy = (r.y0 + r.y1) / 2 - T / 2 * Math.cos(a), sx = T / 2 * Math.sin(a)
          if (r.axis === 'f') this.st.box(r.x0, r.x1, cy - T / 2, cy + T / 2, cf + sx - len / 2, cf + sx + len / 2, F, { pitch: a })
          else this.st.box(cx + sx - len / 2, cx + sx + len / 2, cy - T / 2, cy + T / 2, r.f0, r.f1, F, { roll: a })
        }
      }
      if (C) this.st.box(r.x0 - T, r.x1 + T, top, top + T, r.f0 - T, r.f1 + T, C)
      for (const side of [0, 1, 2, 3]) {
        const ax = side < 2, at = side === 0 ? r.x0 : side === 1 ? r.x1 : side === 2 ? r.f0 : r.f1, sg = side % 2 ? 1 : -1
        const a0 = ax ? r.f0 : r.x0, a1 = ax ? r.f1 : r.x1, probe = at + sg * 0.02
        const others = R.filter(o => o !== r && (ax ? o.x0 < probe && o.x1 > probe && o.f0 < a1 && o.f1 > a0 : o.f0 < probe && o.f1 > probe && o.x0 < a1 && o.x1 > a0)
          && Math.min(o.y0, o.y1) < top - 0.01 && Math.max(o.y0, o.y1) + o.h > lo + 0.01)
        const cuts = [a0, a1, ...others.flatMap(o => ax ? [o.f0, o.f1] : [o.x0, o.x1])].filter(v => v >= a0 && v <= a1).sort((p, q) => p - q)
        const put = (u0: number, u1: number, y0: number, y1: number) => {
          if (y1 - y0 < 0.02 || !W) return
          const e0 = at, e1 = at + sg * T
          if (ax) this.st.box(Math.min(e0, e1), Math.max(e0, e1), y0, y1, u0, u1, W); else this.st.box(u0, u1, y0, y1, Math.min(e0, e1), Math.max(e0, e1), W)
        }
        let run: [number, number] | null = null
        for (let i = 0; i + 1 < cuts.length; i++) {
          const u0 = cuts[i], u1 = cuts[i + 1]; if (u1 - u0 < 1e-6) continue
          const m = (u0 + u1) / 2, open = others.filter(o => ax ? o.f0 < m && o.f1 > m : o.x0 < m && o.x1 > m)
          if (!open.length) { if (run) run[1] = u1; else run = [u0, u1]; continue }
          if (run) { put(run[0] - 0, run[1], lo - T, top); run = null }
          const X = ax ? at : m, G = ax ? m : at
          put(u0, u1, lo - T, Math.min(...open.map(o => fl(o, X, G))) - (open.every(o => o.y0 === o.y1 && o.floor !== null) ? T : 0.001)) // торец ровного пола соседа стоит в той же плоскости
          put(u0, u1, Math.max(...open.map(o => Math.max(o.y0, o.y1) + o.h)), top)
        }
        if (run) put(run[0], run[1], lo - T, top)
      }
    }
  }
  dispose() {
    this.tasks = []; this.ticks = []; this.frames = []
    this.root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m as unknown as { dispose?: () => void }).dispose?.() } if ((o as THREE.Light).isLight) (o as THREE.Light).dispose() })
    this.root.removeFromParent()
  }
}

export class Scene {
  ox: number; oy: number; of: number
  /** ловушка уже пройдена, механизмы стоят в конечном положении */
  done: boolean
  /** попытка начата с точки этой сцены */
  resumed: boolean
  passed = false
  /** подписи ловушек по порядку */
  whys: string[] = []
  /** места, где наказывают за прыжок: подпись, от, до */
  hops: [string, number, number][] = []
  /** глаза на стенах, нужны проверкам */
  eyes: { update(dt: number): void; angle: number }[] = []
  constructor(public L: Level, public def: SceneDef, public i: number) {
    [this.ox, this.oy, this.of] = def.at
    this.done = i < L.cp; this.resumed = i === L.cp && L.core.resumed
  }
  get P() { return this.L.core.player }
  get x() { return this.P.pos.x - this.ox }
  get y() { return this.P.pos.y - this.oy }
  get f() { return -this.P.pos.z - this.of }
  get t() { return this.L.time }
  w(x: number, y: number, f: number) { return new THREE.Vector3(this.ox + x, this.oy + y, -(this.of + f)) }
  inside(x0: number, x1: number, f0: number, f1: number, y0 = -1, y1 = 4) { return this.x > x0 && this.x < x1 && this.f > f0 && this.f < f1 && this.y > y0 && this.y < y1 }
  /** стоит ли игрок на теле */
  on(b: Body) { return this.P.ground?.body === b }
  onTag(tag: string) { return this.P.ground?.o.tag === tag }
  body(x = 0, y = 0, f = 0) { const b = new Body(this.ox, this.oy, this.of); b.look = this.L.st.look; b.k = this.L.st.k; b.x = x; b.y = y; b.f = f; this.L.bodies.push(b); return b }
  box(x0: number, x1: number, y0: number, y1: number, f0: number, f1: number, m = 'concrete', o: BoxOpts = {}) {
    return this.L.st.box(this.ox + x0, this.ox + x1, this.oy + y0, this.oy + y1, this.of + f0, this.of + f1, m, o)
  }
  cyl(x: number, y: number, f: number, r: number, len: number, axis: 'x' | 'y' | 'f' = 'y', m = 'metal', seg = 10) { this.L.st.cyl(this.ox + x, this.oy + y, this.of + f, r, len, axis, m, seg) }
  room(x0: number, x1: number, f0: number, f1: number, o: RoomOpts = {}) {
    const y = o.y ?? 0
    this.L.rooms.push({ x0: this.ox + x0, x1: this.ox + x1, f0: this.of + f0, f1: this.of + f1, y0: this.oy + y, y1: this.oy + (o.y2 ?? y), axis: o.axis ?? 'f', h: o.h ?? 2.9, floor: o.floor, wall: o.wall, ceil: o.ceil })
  }
  /** коридор по ломаной [x, f, y]; наклон получается сам */
  path(pts: [number, number, number?][], w = 2.4, o: RoomOpts = {}, lamps = true) {
    const h = w / 2
    pts.forEach(([x, f, y = 0], i) => {
      this.room(x - h, x + h, f - h, f + h, { ...o, y })
      if (!i) return
      const [px, pf, py = 0] = pts[i - 1]
      if (px === x) { const up = f > pf, a = Math.min(f, pf) + h, b = Math.max(f, pf) - h; if (b > a + 1e-6) this.room(x - h, x + h, a, b, { ...o, y: up ? py : y, y2: up ? y : py, axis: 'f' }) }
      else { const up = x > px, a = Math.min(x, px) + h, b = Math.max(x, px) - h; if (b > a + 1e-6) this.room(a, b, f - h, f + h, { ...o, y: up ? py : y, y2: up ? y : py, axis: 'x' }) }
      if (lamps) this.lamp((x + px) / 2, Math.max(y, py) + (o.h ?? 2.9) - 0.12, (f + pf) / 2)
    })
  }
  lamp(x: number, y: number, f: number, color = 0xffe2b0, int = 14, dist = 13, o: { mesh?: boolean; body?: Body } = {}): Lamp {
    const l: Lamp = { pos: o.body ? new THREE.Vector3(x, y, -f) : this.w(x, y, f), color, int, dist, on: 1, body: o.body }
    this.L.lamps.push(l)
    if (o.mesh !== false) {
      const t: { box: Body['box'] } = o.body ?? { box: this.box.bind(this) as Body['box'] }
      t.box(x - 0.22, x + 0.22, y, y + 0.1, f - 0.22, f + 0.22, 'lamp', { ghost: true })
    }
    return l
  }
  sign(text: string, x: number, y: number, f: number, w: number, h: number, face: 'b' | 'f' | 'l' | 'r' | 'up' = 'b', o: { bg?: string; fg?: string; body?: Body; draw?: (g: CanvasRenderingContext2D, w: number, h: number) => void; id?: string; turn?: number } = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat(text, w, h, o.bg, o.fg, o.draw, o.id))
    if (o.body) { m.position.set(x, y, -f); o.body.group.add(m) } else { m.position.copy(this.w(x, y, f)); this.L.root.add(m) }
    m.rotation.order = 'YXZ'
    m.rotation.y = { b: 0, f: Math.PI, l: -Math.PI / 2, r: Math.PI / 2, up: 0 }[face]
    if (this.L.st.k > 1 && face !== 'up') m.scale.set(1.5 / this.L.st.k, 1.5, 1) // вывески крупнее, но не вытянуты
    if (face === 'up') { m.rotation.x = -Math.PI / 2; m.rotation.y = o.turn ?? 0 }
    return m
  }
  private mat(m: string) { return mat(this.L.st.look?.name(m) ?? m) }
  mesh(g: THREE.BufferGeometry, m: string, x = 0, y = 0, f = 0) { const q = new THREE.Mesh(g, this.mat(m)); q.position.copy(this.w(x, y, f)); this.L.root.add(q); return q }
  /** жёлтая эмалированная кружка */
  mug(x: number, y: number, f: number, body?: Body, k = 1) {
    const g = new THREE.Group()
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * k, 0.06 * k, 0.13 * k, 12), this.mat('yellow')); c.position.y = 0.065 * k
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.07 * k, 0.009 * k, 5, 14), this.mat('blue')); r.rotation.x = Math.PI / 2; r.position.y = 0.13 * k
    const e = new THREE.Mesh(new THREE.TorusGeometry(0.04 * k, 0.011 * k, 5, 10), this.mat('yellow')); e.position.set(0.085 * k, 0.065 * k, 0)
    g.add(c, r, e); g.scale.y = this.L.st.k
    if (body) { g.position.set(x, y, -f); body.group.add(g) } else { g.position.copy(this.w(x, y, f)); this.L.root.add(g) }
    return g
  }
  /** камера на тележке за армированным стеклом, поворачивается за игроком */
  spy(x: number, y: number, f: number) {
    const g = new THREE.Group()
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.6), mat('black')); b.position.y = 1.3
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.25, 10), mat('brass')); l.rotation.x = Math.PI / 2; l.position.set(0, 1.3, -0.4)
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.3, 1.15, 5), mat('dark')); s.position.y = 0.57
    g.add(b, l, s); g.position.copy(this.w(x, y, f)); this.L.root.add(g)
    this.L.frames.push(dt => { const d = Math.atan2(-(this.P.pos.x - g.position.x), -(this.P.pos.z - g.position.z)); let e = d - g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); g.rotation.y += e * Math.min(1, dt * 1.6) })
    return g
  }
  use(x: number, y: number, f: number, fn: () => void, o: { r?: number; when?: () => boolean; hint?: boolean; body?: Body } = {}) {
    this.L.uses.push({ x: this.ox + x, y: this.oy + y, f: this.of + f, r: o.r ?? 1.9, fn, when: o.when, hint: o.hint ?? true, body: o.body })
  }
  sfx(name: string, x = this.x, y = this.y + 1, f = this.f) { this.L.core.sound.play(name, this.w(x, y, f)) }
  run(g: () => Gen) { this.L.tasks.push({ g: g(), wait: 0, cond: null }) }
  tick(fn: (dt: number) => void) { this.L.ticks.push(fn) }
  die(why: string) { this.L.core.die(why) }
  /** смертельный объём, внутри - уже видимая яма, огонь или лопасти */
  killZone(x0: number, x1: number, y0: number, y1: number, f0: number, f1: number, why: string) { this.tick(() => { if (this.inside(x0, x1, f0, f1, y0, y1)) this.die(why) }) }
  /** табличка, знак «осторожно», номер павильона у входа; k меньше 1 для узких коридоров */
  intro(x: number, y: number, f: number, k = 1) {
    this.sign('ДНЕЙ БЕЗ АВАРИЙ: 0', x, y, f, 2.4 * k, 0.5 * k, 'b', { bg: '#1f6b48', fg: '#f0f4ea' })
    this.sign(String(this.L.def.n), x + 1.6 * k, y, f, 0.5 * k, 0.5 * k, 'b')
    this.sign('', x - 1.6 * k, y, f, 0.55 * k, 0.55 * k, 'b', { id: 'danger', bg: '#f0c020', draw: (g, w, h) => { g.lineWidth = 16; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w / 2, 42); g.lineTo(w - 38, h - 48); g.lineTo(38, h - 48); g.closePath(); g.stroke(); g.fillRect(w / 2 - 9, 98, 18, 56); g.fillRect(w / 2 - 9, 168, 18, 18) } })
    this.sfx('clack', x, y, f)
  }
  exitSign(x: number, y: number, f: number, man = false, face: 'b' | 'f' | 'l' | 'r' = 'b') {
    return this.sign('', x, y, f, 1, 0.45, face, { bg: '#0b7a4a', fg: '#f2f4ee', id: man ? 'man' : 'noman', draw: (g, w, h) => {
      g.fillStyle = '#f2f4ee'; g.fillRect(w * 0.66, 40, 110, h - 80)
      if (man) { g.lineCap = 'round'; g.strokeStyle = '#f2f4ee'; g.lineWidth = 24; g.beginPath(); g.arc(w * 0.4, 62, 9, 0, 7); g.stroke(); const L = (...p: number[]) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke() }; const c = w * 0.38; L(c, 100, c - 16, 150, c + 34, 175, c + 24, 215); L(c - 16, 150, c - 44, 190, c - 84, 192); L(c, 104, c + 44, 128); L(c, 104, c - 44, 112, c - 56, 144) }
    } })
  }
}
