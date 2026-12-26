import { BOARDS, CLOCK, doors as DD, DRAWINGS, floorY, GATE, GRATE, hides, HOUSE, inStair, KeyId, levelAt, LY, NOTES, outside, PANEL, Point, ROCK, roomAt, rooms, SAFE, solids, spots, TEA, TRAPS, TV, WINCH, Zone } from './map'
import { cell, doorAt, path, pos, snap, walkable } from './nav'

export type ItemId = KeyId | 'crowbar' | 'cutters' | 'gateKey' | 'fuse' | 'crank' | 'pills' | 'alarm' | 'bear'
export const NAMES: Record<ItemId, string> = { houseKey: 'Ключ от дома', cellarKey: 'Ключ от погреба', shedKey: 'Ключ от сарая', gateKey: 'Ключ от калитки', crowbar: 'Гвоздодёр', cutters: 'Кусачки', fuse: 'Пробка для щитка', crank: 'Ручка лебёдки', pills: 'Снотворное', alarm: 'Будильник', bear: 'Плюшевый мишка' }
/** walk: без врагов, только для тестов и съёмки, в меню его нет */
export type Diff = 'walk' | 'norm' | 'hard'
/** first: с какой ночи начинается, ночей всего пять, капканы стоят со второй */
export const DIFF: Record<Diff, { name: string; text: string; speed: number; ear: number; eye: number; round: number; first: number }> = {
  norm: { name: 'Сложно', text: 'Пять ночей. Она быстрая и чуткая', speed: 1.06, ear: 1.12, eye: 1.1, round: 160, first: 1 },
  hard: { name: 'Прям пиздец', text: 'Три ночи вместо пяти, капканы сразу', speed: 1.2, ear: 1.4, eye: 1.35, round: 115, first: 3 },
  walk: { name: '', text: '', speed: 0, ear: 0, eye: 0, round: 1e9, first: 1 },
}
export interface Input { mx: number; mf: number; run: boolean; crouch: boolean; hold: boolean; yaw: number; pitch: number }
export const noInput = (): Input => ({ mx: 0, mf: 0, run: false, crouch: false, hold: false, yaw: 0, pitch: 0 })
export interface Ev { t: string; x?: number; y?: number; z?: number; s?: string; n?: number }
export type GState = 'sit' | 'patrol' | 'look' | 'investigate' | 'chase' | 'search' | 'check' | 'track' | 'toBed' | 'tuck' | 'drink' | 'toSit' | 'sleep' | 'pull' | 'gone'
export interface Target { kind: 'door' | 'item' | 'hide' | 'note' | 'draw' | 'safe' | 'panel' | 'winch' | 'tea' | 'gate' | 'grate' | 'trap'; i: number; label: string; ok: boolean; x: number; y: number; z: number }
export interface Item { id: ItemId; l: number; x: number; y: number; z: number; st: 'lie' | 'hand' | 'used' | 'safe' | 'fly'; ring?: number }
export type End = 'gate' | 'river' | 'bear' | 'five'

export const S = { WALK: 2.6, RUN: 4.3, SNEAK: 1.35, REACH: 1.9, R: 0.25, LUNGS: 8 }
const hyp = Math.hypot, ang = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export class Rng { constructor(public s: number) {} next() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296 } int(n: number) { return Math.floor(this.next() * n) } pick<T>(a: T[]) { return a[this.int(a.length)] } }

export interface Save { v: 1; seed: number; rng: number; diff: Diff; night: number; items: Item[]; locked: boolean[]; boards: number; chain: boolean; gate: boolean; fuse: boolean; crank: boolean; winch: number; safe: boolean; seen: string[]; time: number; teaDone: boolean }

export class Game {
  rng: Rng; time = 0; night = 1; ev: Ev[] = []; end: End | null = null
  p = { l: 2, x: 24.45, z: 14.3, yaw: 0, pitch: 0, crouch: false, eye: 1.6, run: 1, tired: false, hide: -1, air: 1, choke: 0, hold: false, step: 0, trap: 0, torch: false, moving: false, hand: -1, cool: 0, hideYaw: 0 }
  g = { l: 1, x: ROCK.x, z: ROCK.z, yaw: 0, st: 'sit' as GState, t: 0, wait: 0, path: [] as number[], goal: -1, aware: 0, sing: true, lost: 0, seenAt: { l: 0, x: 0, z: 0 }, spot: -1, checks: [] as number[], heard: 0, speed: 0, step: 0, deep: false, track: -1, open: 0, drug: false, say: 0, behind: -1, through: false, pulled: false }
  doors = DD.map(d => ({ open: 0, want: false, soft: false, locked: !!d.key || !!d.bolt })); items: Item[] = []; code = ''
  boards = 3; chain = true; gateLock = true; fuse = false; crank = false; winch = 0; safe = false; seen = new Set<string>(); teaDone = false
  /** обход: сколько до боя часов, потом сколько идёт сам обход */
  round = { left: 0, on: false, t: 0, peek: 0 }; fury = 0
  tracks: { x: number; z: number; t: number; a: number }[] = []; traps: { l: number; x: number; z: number; shut: boolean }[] = []; nailed = -1
  private odd = { t: 50, left: [] as string[] }; tv = 0; rock = 0; private boardOn = -1; caught = 0
  constructor(public seed: number, public diff: Diff = 'norm', save?: Save) {
    this.rng = new Rng(seed); for (let i = 0; i < 5; i++) this.rng.next(); this.code = Array.from({ length: 4 }, () => String(1 + this.rng.int(9))).join('')
    if (save) { Object.assign(this, { night: save.night, boards: save.boards, chain: save.chain, gateLock: save.gate, fuse: save.fuse, crank: save.crank, winch: save.winch, safe: save.safe, time: save.time, teaDone: save.teaDone, items: save.items.map(i => ({ ...i })) }); this.diff = save.diff; this.seen = new Set(save.seen); save.locked.forEach((v, i) => { this.doors[i].locked = v }) } else { this.night = this.D.first; this.scatter() }
    if (save) this.rng.s = save.rng
    this.startNight()
  }
  save(): Save { return { v: 1, seed: this.seed, rng: this.rng.s, diff: this.diff, night: this.night, items: this.items.map(i => ({ ...i, st: i.st === 'hand' || i.st === 'fly' ? 'lie' : i.st, ring: undefined })), locked: this.doors.map(d => d.locked), boards: this.boards, chain: this.chain, gate: this.gateLock, fuse: this.fuse, crank: this.crank, winch: this.winch, safe: this.safe, seen: [...this.seen], time: this.time, teaDone: this.teaDone } }
  get D() { return DIFF[this.diff] }
  get locked() { return this.doors.map(d => d.locked) }
  emit(t: string, o: Partial<Ev> = {}) { this.ev.push({ t, ...o }) }
  private at(o: { l: number; x: number; z: number }, y = 1.2) { return { x: o.x, y: floorY(o.l, o.x, o.z) + y, z: o.z } }

  /** раскладка: ключ никогда не лежит за своей же дверью, в погребе и сарае всегда есть что искать */
  private scatter() {
    const free = spots.map((_, i) => i), take = (id: ItemId, z: Zone[]) => { const c = free.filter(i => z.includes(spots[i].zone)), i = this.rng.pick(c); free.splice(free.indexOf(i), 1); const s = spots[i]; this.items.push({ id, l: s.l, x: s.x, y: s.y, z: s.z, st: 'lie' }) }
    take('houseKey', ['house']); take('cellarKey', ['house']); take('shedKey', ['house', 'cellar'])
    const five: ItemId[] = ['crowbar', 'cutters', 'gateKey', 'fuse', 'crank'], zones: Zone[][] = [['cellar'], ['shed'], ['yard'], ['house'], ['house', 'yard', 'cellar']]
    for (const z of zones) take(five.splice(this.rng.int(five.length), 1)[0], z)
    take('pills', ['house']); take('alarm', ['house', 'yard']); this.items.push({ id: 'bear', ...SAFE, st: 'safe' })
  }
  private startNight() {
    const p = this.p, g = this.g, own = hides.findIndex(h => h.kind === 'own')
    Object.assign(p, { l: 2, x: hides[own].x, z: hides[own].z, yaw: hides[own].yaw, pitch: -0.1, crouch: false, eye: 0.86, run: 1, tired: false, hide: own, air: 1, choke: 0, trap: 0, hand: -1 })
    Object.assign(g, { l: 1, x: ROCK.x, z: ROCK.z, yaw: ROCK.yaw, st: this.diff === 'walk' ? 'gone' : 'sit', t: this.night === 1 ? 45 : 30, path: [], goal: -1, aware: 0, lost: 0, spot: -1, checks: [], deep: false, track: -1, drug: false, say: 8, pulled: false })
    this.round = { left: this.D.round, on: false, t: 0, peek: 0 }; this.fury = 0; this.caught = 0; this.tracks = []; this.tv = this.rock = 0
    for (const d of this.doors) { d.want = false; d.open = 0 }
    const n = this.diff === 'walk' ? 0 : [0, 0, 3, 5, 6, 8][this.night], t = [...TRAPS]; this.traps = Array.from({ length: n }, () => ({ ...t.splice(this.rng.int(t.length), 1)[0], shut: false }))
    this.nailed = this.night >= 3 ? hides.findIndex(h => h.id === ['wliving', 'wmine', 'wkit'][this.night - 3]) : -1
    this.odd = { t: 60 + this.rng.next() * 30, left: ['tv', 'rock', 'laugh', 'knock', 'behind', 'fall'] }
    this.emit('night', { n: this.night })
  }

  // ---------- слух и зрение
  noise(x: number, z: number, l: number, r: number) {
    const g = this.g, st = g.st; if (st === 'gone' || st === 'chase' || st === 'pull' || st === 'tuck' || st === 'drink') return
    const ear = this.D.ear * (this.fury > 0 ? 1.3 : 1) * (st === 'sleep' ? 0.15 : st === 'sit' ? 0.45 : 1), d = hyp(g.x - x, g.z - z) + 4.5 * Math.abs(g.l - l) + (outside(l, x, z) !== outside(g.l, g.x, g.z) ? 3 : 0)
    if (d > r * ear) return
    if (st === 'toBed' && d > r * ear * 0.5) return
    const k = this.go(l, x, z); if (!k) return
    if (st !== 'investigate' && st !== 'search' && st !== 'check') this.voice(this.rng.pick(['hear1', 'hear2', 'hear3', 'hear4']))
    if (st === 'sit' || st === 'sleep') g.wait = 1.2
    g.st = 'investigate'; g.deep = false; g.heard = 1; g.spot = -1
  }
  private voice(s: string, gap = 5) { if (this.g.say > 0 && gap > 0) return; this.g.say = gap || 4; this.emit('voice', { s }) }
  /** видно ли точку b из точки a */
  sight(la: number, ax: number, ay: number, az: number, lb: number, bx: number, by: number, bz: number) {
    if (la !== lb && !inStair(ax, az) && !inStair(bx, bz)) return false
    const dx = bx - ax, dy = by - ay, dz = bz - az
    for (const l of la === lb ? [la] : [la, lb]) {
      for (const s of solids[l]) if (hit(s.x0, s.x1, s.y0, s.y1, s.z0, s.z1)) return false
      for (let i = 0; i < DD.length; i++) { const d = DD[i]; if (d.l === l && this.doors[i].open < 0.4 && hit(d.x - (d.axis === 'x' ? 0.5 : 0.04), d.x + (d.axis === 'x' ? 0.5 : 0.04), LY[l], LY[l] + 2.1, d.z - (d.axis === 'z' ? 0.5 : 0.04), d.z + (d.axis === 'z' ? 0.5 : 0.04))) return false }
    }
    return true
    function hit(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
      let t0 = 0.001, t1 = 0.985
      for (const [o, d, a, b] of [[ax, dx, x0, x1], [ay, dy, y0, y1], [az, dz, z0, z1]]) { if (Math.abs(d) < 1e-9) { if (o < a || o > b) return false; continue } let u = (a - o) / d, v = (b - o) / d; if (u > v) [u, v] = [v, u]; if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return false }
      return true
    }
  }
  get dist() { return this.g.st === 'gone' ? 99 : hyp(this.g.x - this.p.x, this.g.z - this.p.z) + 4 * Math.abs(this.g.l - this.p.l) }
  private sees() {
    const p = this.p, g = this.g, d = hyp(g.x - p.x, g.z - p.z); if (p.hide >= 0 && hides[p.hide].kind !== 'own') return 0
    const range = (p.crouch ? 6 : 10) * this.D.eye * (p.torch ? 1.5 : 1) * (outside(p.l, p.x, p.z) ? 1.4 : 1) * (g.st === 'chase' ? 1.5 : 1); if (d > range) return 0
    const off = Math.abs(ang(Math.atan2(p.x - g.x, p.z - g.z) - g.yaw)); if (off > 1.05 && d > (p.crouch ? 0.8 : 1.3)) return 0
    const gy = floorY(g.l, g.x, g.z) + 1.5, py = floorY(p.l, p.x, p.z) + (p.hide >= 0 ? 0.86 : p.eye); return this.sight(g.l, g.x, gy, g.z, p.l, p.x, py, p.z) ? 1 - 0.8 * d / range : 0
  }

  // ---------- игрок
  step(dt: number, inp: Input) {
    if (this.end) return
    this.time += dt; const p = this.p; p.yaw = inp.yaw; p.pitch = inp.pitch; p.cool = Math.max(0, p.cool - dt)
    if (this.caught > 0) { this.caught -= dt; if (this.caught <= 0) this.next(); return }
    for (let i = 0; i < this.doors.length; i++) { const d = this.doors[i], v = d.soft ? 1.1 : 2.6; d.open += Math.sign((d.want ? 1 : 0) - d.open) * Math.min(Math.abs((d.want ? 1 : 0) - d.open), dt * v) }
    this.breath(dt, inp); this.walk(dt, inp); this.things(dt); if (this.g.st !== 'gone') { this.granny(dt); this.rounds(dt); this.oddities(dt) }
    for (let i = this.tracks.length - 1; i >= 0; i--) if (this.time - this.tracks[i].t > 90) { this.tracks.splice(0, i + 1); if (this.g.track >= 0) this.g.track = Math.max(0, this.g.track - i - 1); break }
  }
  private breath(dt: number, inp: Input) {
    const p = this.p, own = p.hide >= 0 && hides[p.hide].kind === 'own'; p.choke = Math.max(0, p.choke - dt)
    const was = p.hold; p.hold = inp.hold && p.hide >= 0 && (own || (p.choke <= 0 && p.air > 0)); if (p.hold && !was && !own) this.emit('hold')
    if (own) { p.air = 1; return }
    if (p.hold) { p.air -= dt / S.LUNGS; if (p.air <= 0) { p.air = 0; p.choke = 2; p.hold = false; this.emit('gasp'); this.noise(p.x, p.z, p.l, 5) } } else p.air = Math.min(1, p.air + dt * 0.3)
  }
  private walk(dt: number, inp: Input) {
    const p = this.p; p.moving = false
    if (p.hide >= 0) { p.eye += (hides[p.hide].y - p.eye) * Math.min(1, dt * 6); p.run = Math.min(1, p.run + dt * 0.2); return }
    p.crouch = inp.crouch; p.eye += ((p.crouch ? 0.85 : 1.6) - p.eye) * Math.min(1, dt * 9)
    if (p.trap > 0) return
    let { mx, mf } = inp; const m = hyp(mx, mf); if (m > 1) { mx /= m; mf /= m }
    const run = inp.run && !p.crouch && m > 0.1 && !p.tired; if (run) { p.run -= dt / 5.5; if (p.run <= 0) { p.run = 0; p.tired = true; this.emit('gasp') } } else { p.run = Math.min(1, p.run + dt / (m > 0.1 ? 9 : 6)); if (p.run > 0.35) p.tired = false }
    if (m < 0.05) return
    const v = (p.crouch ? S.SNEAK : run ? S.RUN : S.WALK) * dt, s = Math.sin(p.yaw), c = Math.cos(p.yaw), ox = p.x, oz = p.z
    p.x += (mx * c - mf * s) * v; p.z += (-mx * s - mf * c) * v; p.l = levelAt(p.l, p.x, p.z); this.push(p)
    const d = hyp(p.x - ox, p.z - oz); p.moving = d > v * 0.2; p.step += d
    const out = outside(p.l, p.x, p.z), len = run ? 1.15 : p.crouch ? 0.6 : 0.8
    if (p.step > len) {
      p.step = 0; this.emit('step', { n: p.crouch ? 0.25 : run ? 1 : 0.6, s: out ? 'snow' : 'step' }); this.noise(p.x, p.z, p.l, (run ? 11 : p.crouch ? 0.9 : 4.6) * (out ? 0.8 : 1))
      if (out) this.tracks.push({ x: p.x, z: p.z, t: this.time, a: Math.atan2(p.x - ox, p.z - oz) })
    }
    const b = BOARDS.findIndex(q => q.l === p.l && hyp(q.x - p.x, q.z - p.z) < 0.42)
    if (b >= 0 && b !== this.boardOn) { this.emit('board', { ...this.at(p, 0), n: p.crouch ? 0.3 : 1 }); this.noise(p.x, p.z, p.l, p.crouch ? 2.5 : 10) } this.boardOn = b
    const t = this.traps.find(q => !q.shut && q.l === p.l && hyp(q.x - p.x, q.z - p.z) < 0.3); if (t) { t.shut = true; p.trap = 7; this.emit('trap', this.at(p, 0)); this.noise(p.x, p.z, p.l, 18) }
    if (p.l === 0 && this.winch >= 1 && p.x > GRATE.x - 0.6 && Math.abs(p.z - GRATE.z) < 0.6) this.finish('river')
  }
  private push(p: { l: number; x: number; z: number }) {
    for (let it = 0; it < 3; it++) {
      const f = (x0: number, x1: number, z0: number, z1: number) => { const cx = Math.max(x0, Math.min(p.x, x1)), cz = Math.max(z0, Math.min(p.z, z1)), dx = p.x - cx, dz = p.z - cz, d = hyp(dx, dz); if (d >= S.R) return; if (d > 1e-6) { p.x = cx + dx / d * S.R; p.z = cz + dz / d * S.R } else { const a = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z], i = a.indexOf(Math.min(...a)); if (i === 0) p.x = x0 - S.R; else if (i === 1) p.x = x1 + S.R; else if (i === 2) p.z = z0 - S.R; else p.z = z1 + S.R } }
      for (const s of solids[p.l]) f(s.x0, s.x1, s.z0, s.z1)
      DD.forEach((d, i) => { if (d.l === p.l && this.doors[i].open < 0.55) f(d.x - (d.axis === 'x' ? 0.5 : 0.05), d.x + (d.axis === 'x' ? 0.5 : 0.05), d.z - (d.axis === 'z' ? 0.5 : 0.05), d.z + (d.axis === 'z' ? 0.5 : 0.05)) })
    }
  }
  nailedHide() { return this.nailed >= 0 ? hides[this.nailed] : null }
  hand(): Item | null { return this.p.hand >= 0 ? this.items[this.p.hand] : null }
  has(id: ItemId) { return this.hand()?.id === id }

  /** на что смотрит игрок */
  look(): Target | null {
    const p = this.p, ey = floorY(p.l, p.x, p.z) + p.eye, c = Math.cos(p.pitch), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pitch), dz = -Math.cos(p.yaw) * c
    if (p.trap > 0) return { kind: 'trap', i: 0, label: 'Разжать капкан', ok: true, x: p.x, y: 0, z: p.z }
    if (p.hide >= 0) return { kind: 'hide', i: p.hide, label: hides[p.hide].kind === 'own' ? 'Встать' : 'Вылезти', ok: true, x: p.x, y: ey, z: p.z }
    let best: Target | null = null, bs = 0.80
    const near = (a: Point, w = 0) => a.l === p.l && hyp(a.x - p.x, a.z - p.z) < S.REACH + w
    const add = (kind: Target['kind'], i: number, x: number, y: number, z: number, label: string, ok: boolean, w = 0, test = true) => {
      const ax = x - p.x, ay = y - ey, az = z - p.z, d = hyp(ax, ay, az); if (d > S.REACH + 0.5 + w || d < 0.01) return
      const k = (ax * dx + ay * dy + az * dz) / d + (d < 0.7 ? 0.15 : 0) + w * 0.05; if (k <= bs) return
      // рукой дотягиваемся и из приседа: преграды считаем от роста стоя
      if (test) { const t = Math.max(0, d - 0.35) / d, hy = floorY(p.l, p.x, p.z) + 1.6, by = y - hy; if (!this.sight(p.l, p.x, hy, p.z, p.l, p.x + ax * t, hy + by * t, p.z + az * t)) return }
      bs = k; best = { kind, i, label, ok, x, y, z }
    }
    DD.forEach((d, i) => { if (!near(d as unknown as Point)) return; const s = this.doors[i], ins = d.bolt && p.z > d.z, key = d.key && this.has(d.key); const y = Math.max(LY[d.l] + 0.6, Math.min(LY[d.l] + 1.8, ey + dy * 1.2)); add('door', i, d.x, y, d.z, s.locked ? d.bolt ? ins ? 'Заперто снаружи' : 'Отодвинуть засов' : key ? 'Отпереть' : `Заперто. Нужен ${NAMES[d.key!].toLowerCase()}` : s.want ? 'Закрыть' : 'Открыть', !s.locked || !!key || (!!d.bolt && !ins), 0, false) })
    this.items.forEach((q, i) => { if (q.st === 'lie' && near(q)) add('item', i, q.x, q.y + 0.04, q.z, this.hand() ? `Взять: ${NAMES[q.id]} (в руках: ${NAMES[this.hand()!.id]})` : `Взять: ${NAMES[q.id]}`, true, 0.3) })
    hides.forEach((h, i) => { if (h.l !== p.l || hyp(h.sx - p.x, h.sz - p.z) > 1.35) return; add('hide', i, h.x, LY[h.l] + (h.kind === 'ward' ? Math.max(0.5, Math.min(1.8, ey + dy)) : 0.45), h.z, i === this.nailed ? 'Заколочено' : h.kind === 'own' ? 'Лечь в кровать' : h.kind === 'under' ? 'Залезть под кровать' : `Спрятаться: ${h.name}`, i !== this.nailed, 0, false) })
    NOTES.forEach((n, i) => { if (near(n)) add('note', i, n.x, n.y, n.z, 'Прочитать', true, 0.3) }); DRAWINGS.forEach((n, i) => { if (near(n)) add('draw', i, n.x, n.y, n.z, 'Посмотреть рисунок', true, 0.3) })
    if (near(SAFE) && !this.safe) add('safe', 0, SAFE.x, SAFE.y, SAFE.z, 'Набрать код', true)
    if (near(PANEL)) add('panel', 0, PANEL.x, PANEL.y, PANEL.z, this.fuse ? 'Щиток работает' : this.has('fuse') ? 'Вкрутить пробку' : 'Щиток. Нет пробки', !this.fuse && this.has('fuse'))
    if (near(WINCH) && this.winch < 1) add('winch', 0, WINCH.x, WINCH.y, WINCH.z, !this.crank ? this.has('crank') ? 'Надеть ручку' : 'Лебёдка. Нет ручки' : !this.fuse ? 'Не крутится: нет тока' : 'Крутить (держать)', this.crank ? this.fuse : this.has('crank'))
    if (near(GRATE as unknown as Point)) add('grate', 0, GRATE.x, LY[0] + 1, GRATE.z, this.winch >= 1 ? 'Уйти старым ходом' : 'Решётка. Её держит лебёдка', this.winch >= 1)
    if (this.has('pills') && near(TEA, 0.4)) add('tea', 0, TEA.x, TEA.y, TEA.z, 'Подсыпать в чай', true, 0.4)
    if (near(GATE, 0.4)) add('gate', 0, GATE.x + Math.max(-0.8, Math.min(0.8, p.x - GATE.x)), GATE.y, GATE.z, this.boards ? this.has('crowbar') ? 'Отодрать доску' : 'Заколочено. Нужен гвоздодёр' : this.chain ? this.has('cutters') ? 'Перекусить цепь' : 'Цепь. Нужны кусачки' : this.gateLock ? this.has('gateKey') ? 'Отпереть калитку' : 'Замок. Нужен ключ от калитки' : 'Уйти', this.boards ? this.has('crowbar') : this.chain ? this.has('cutters') : this.gateLock ? this.has('gateKey') : true)
    return best
  }
  private use() { const h = this.hand(); if (h) h.st = 'used'; this.p.hand = -1 }
  /** нажали E. Возвращает, что показать на весь экран */
  act(): { note?: number; draw?: number; safe?: boolean } | null {
    const p = this.p, t = this.look(); if (!t || this.end || this.caught > 0 || p.cool > 0) return null
    p.cool = 0.18
    if (t.kind === 'trap') { p.trap--; this.emit('nope'); if (p.trap <= 0) p.trap = 0; return null }
    if (!t.ok) { this.emit('nope', { x: t.x, y: t.y, z: t.z }); this.emit('msg', { s: t.label }); if (t.kind === 'door') this.noise(p.x, p.z, p.l, 4); return null }
    const here = { x: t.x, y: t.y, z: t.z }
    switch (t.kind) {
      case 'door': { const d = this.doors[t.i], def = DD[t.i]; if (d.locked) { d.locked = false; if (def.key) this.use(); this.emit('lock', here); this.noise(p.x, p.z, p.l, 5); this.emit('msg', { s: { front: 'Дверь открыта. Во дворе остаются следы.', cellar: 'Погреб открыт.', shed: 'Сарай открыт.', back: 'Чёрный ход открыт.' }[def.id] ?? 'Открыто.' }); p.cool = 0.5 } else this.swing(t.i, !d.want, p.crouch); break }
      case 'item': this.drop(false); this.items[t.i].st = 'hand'; p.hand = t.i; this.emit('pick', { s: this.items[t.i].id }); break
      case 'hide': this.toggleHide(t.i); break
      case 'note': this.seen.add('n' + t.i); this.emit('paper'); return { note: t.i }
      case 'draw': this.seen.add('d' + t.i); this.emit('paper'); return { draw: t.i }
      case 'safe': return { safe: true }
      case 'panel': this.fuse = true; this.use(); this.emit('lock', here); this.emit('msg', { s: 'Загудело. Ток есть.' }); break
      case 'winch': if (!this.crank) { this.crank = true; this.use(); this.emit('lock', here) } break
      case 'grate': this.finish('river'); break
      case 'tea': this.use(); this.g.drug = true; this.emit('pick', { s: 'pills' }); this.emit('msg', { s: 'Скоро она захочет чаю.' }); break
      case 'gate': p.cool = 0.9; if (this.boards) { this.boards--; this.emit('wood', here); this.noise(p.x, p.z, p.l, 13); if (!this.boards) this.use() } else if (this.chain) { this.chain = false; this.use(); this.emit('chain', here); this.noise(p.x, p.z, p.l, 11) } else if (this.gateLock) { this.gateLock = false; this.use(); this.emit('lock', here); this.emit('msg', { s: 'Калитка открыта. Бегите!' }) } else this.finish('gate')
    }
    return null
  }
  /** E держат на лебёдке */
  holdAct(dt: number) { const p = this.p; if (!this.crank || !this.fuse || this.winch >= 1) return; const t = this.look(); if (t?.kind !== 'winch') return; const w = Math.floor(this.winch * 14); this.winch = Math.min(1, this.winch + dt / 14); if (Math.floor(this.winch * 14) !== w) { this.emit('crank', { ...WINCH }); this.noise(p.x, p.z, p.l, 15) } if (this.winch >= 1) this.emit('msg', { s: 'Решётка поднята.' }) }
  tryCode(c: string) { if (c !== this.code) { this.emit('nope', { ...SAFE }); this.noise(this.p.x, this.p.z, this.p.l, 5); return false } this.safe = true; const b = this.items.find(i => i.id === 'bear')!; b.st = 'lie'; b.x = SAFE.x - 0.05; b.y = LY[2] + 0.77; this.emit('lock', { ...SAFE }); this.emit('msg', { s: 'В сейфе плюшевый мишка. Ему сорок лет.' }); return true }
  private swing(i: number, open: boolean, soft: boolean, by = 0) { const d = this.doors[i], q = DD[i]; if (d.want === open) return; d.want = open; d.soft = soft; this.emit(soft ? 'doorsoft' : open ? 'door0' : 'door1', { x: q.x, y: LY[q.l] + 1.2, z: q.z }); if (!by) this.noise(q.x, q.z, q.l, soft ? 1.6 : 6.5) }
  /** бросить: дальше летит, если throw */
  drop(far = true) {
    const p = this.p, h = this.hand(); if (!h || p.hide >= 0) return
    const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); let x = p.x, z = p.z, l = p.l
    for (let i = 0; i < (far ? 45 : 4); i++) { const nx = x + s * 0.12, nz = z + c * 0.12, nl = levelAt(l, nx, nz), k = cell(nl, nx, nz), dr = doorAt(k); if (!walkable(k) || (dr >= 0 && this.doors[dr].open < 0.5)) break; x = nx; z = nz; l = nl }
    Object.assign(h, { l, x, z, y: floorY(l, x, z) + 0.03, st: 'lie' }); p.hand = -1
    if (h.id === 'alarm') { h.ring = 10; this.emit('msg', { s: 'Зазвонит через десять секунд.' }) }
    this.emit(far ? 'throw' : 'drop', { s: h.id, x, y: h.y, z }); if (far) { this.emit('thud', { x, y: h.y, z }); this.noise(x, z, l, 13) } else this.noise(x, z, l, 3)
  }
  private toggleHide(i: number) {
    const p = this.p, h = hides[i], g = this.g
    if (p.hide >= 0) { p.x = h.sx; p.z = h.sz; p.l = h.l; p.hide = -1; p.hold = false; this.push(p); this.emit(h.kind === 'ward' ? 'ward' : 'rustle', this.at(p)); this.noise(p.x, p.z, p.l, h.kind === 'ward' ? 3 : 1.5); return }
    if (g.st === 'chase' && g.lost < 1.1) { g.pulled = true; g.spot = i } // видела, куда залез
    p.hideYaw = h.yaw; p.hide = i; p.x = h.x; p.z = h.z; p.l = h.l; p.moving = false; p.trap = 0; this.emit(h.kind === 'ward' ? 'ward' : 'rustle', this.at(p)); this.emit('turn', { n: h.yaw })
    if (!g.pulled) this.noise(p.x, p.z, p.l, h.kind === 'ward' ? 3 : 1.5)
  }
  private things(dt: number) {
    for (const i of this.items) if (i.ring !== undefined && i.st === 'lie') { const a = i.ring; i.ring -= dt; if (Math.floor(a) !== Math.floor(i.ring)) { if (i.ring > 0) { if (Math.floor(i.ring) % 3 === 2) this.emit('ticking', { x: i.x, y: i.y, z: i.z }) } else { if (a > 0) this.emit('alarm', { x: i.x, y: i.y, z: i.z }); this.noise(i.x, i.z, i.l, 26) } } if (i.ring < -8) { i.ring = undefined; i.st = 'used' } }
    if (this.tv > 0) { const a = this.tv; this.tv -= dt; if (Math.floor(a / 3) !== Math.floor(this.tv / 3)) this.noise(TV.x + 0.8, TV.z, 1, 12) } if (this.rock > 0) this.rock -= dt
  }

  // ---------- бабушка
  private go(l: number, x: number, z: number) { const g = this.g, k = snap(l, x, z, 8), a = snap(g.l, g.x, g.z, 8), p = path(a, k, this.locked); if (!p) return false; g.path = p; g.goal = k; return true }
  /** идти по найденному пути, true - дошла */
  private follow(dt: number, v: number) {
    const g = this.g, night = 1 + (this.night - 1) * 0.035; v *= this.D.speed * night * (this.fury > 0 ? 1.18 : 1); g.speed = 0
    if (g.open > 0) { g.open -= dt; return false }
    if (!g.path.length) return true
    // закрытая дверь впереди
    for (let i = 0; i < Math.min(4, g.path.length); i++) { const d = doorAt(g.path[i]); if (d >= 0) { if (!this.doors[d].want) { this.swing(d, true, false, 1); g.open = 0.45; g.behind = d; g.through = false; return false } break } }
    let go = v * dt; const ox = g.x, oz = g.z
    while (go > 0 && g.path.length) {
      // срезаем угол, пока прямая проходима
      let n = 0; while (n + 1 < Math.min(g.path.length, 9) && this.passable(g.path[n]) && this.passable(g.path[n + 1]) && this.straight(g.path[n + 1])) n++
      g.path.splice(0, n); const q = pos(g.path[0]), dx = q.x - g.x, dz = q.z - g.z, d = hyp(dx, dz)
      if (d <= go) { g.x = q.x; g.z = q.z; g.l = q.l; g.path.shift(); go -= Math.max(d, 1e-4) } else { g.x += dx / d * go; g.z += dz / d * go; g.l = levelAt(g.l, g.x, g.z); go = 0 }
    }
    const m = hyp(g.x - ox, g.z - oz); g.speed = m / dt; g.step += m; if (m > 1e-5) { const w = Math.atan2(g.x - ox, g.z - oz); g.yaw += ang(w - g.yaw) * Math.min(1, dt * 7) }
    if (g.step > (v > 3 ? 0.95 : 0.62)) { g.step = 0; this.emit('gstep', { ...this.at(g, 0), n: v > 3 ? 1 : 0.6, s: outside(g.l, g.x, g.z) ? 'snow' : 'gstep' }) }
    if (g.behind >= 0 && g.st === 'patrol') { const d = DD[g.behind], far = hyp(d.x - g.x, d.z - g.z); if (far < 0.4) g.through = true; if (g.through && far > 1.3) { if (hyp(d.x - this.p.x, d.z - this.p.z) > 1) this.swing(g.behind, false, false, 1); g.behind = -1 } }
    return !g.path.length
  }
  private passable(k: number) { const d = doorAt(k); return d < 0 || this.doors[d].want }
  private straight(k: number) { const g = this.g, q = pos(k); if (q.l !== g.l || inStair(q.x, q.z) || inStair(g.x, g.z)) return false; const n = Math.ceil(hyp(q.x - g.x, q.z - g.z) / 0.12); for (let i = 1; i <= n; i++) if (!walkable(cell(g.l, g.x + (q.x - g.x) * i / n, g.z + (q.z - g.z) * i / n))) return false; return true }
  private face(x: number, z: number, dt: number) { const g = this.g; g.yaw += ang(Math.atan2(x - g.x, z - g.z) - g.yaw) * Math.min(1, dt * 5) }
  private patrol() {
    const g = this.g, p = this.p; g.st = 'patrol'; g.aware = Math.min(g.aware, 0.4)
    if (g.drug && this.go(TEA.l, TEA.sx, TEA.sz)) { g.st = 'drink'; g.wait = 3; return }
    const list = rooms.map(r => { let w = r.zone === 'yard' ? 0.35 : r.zone === 'shed' ? 0.2 : r.zone === 'cellar' ? 0.5 : 1; const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, d = hyp(cx - p.x, cz - p.z) + 5 * Math.abs(r.l - p.l); if (d < 10) w += 0.35 * this.night; if (r === roomAt(g.l, g.x, g.z)) w = 0; return w })
    for (let n = 0; n < 6; n++) { let q = this.rng.next() * list.reduce((a, b) => a + b, 0), i = 0; while (i < rooms.length - 1 && (q -= list[i]) > 0) i++; const r = rooms[i], x = r.x0 + 0.6 + this.rng.next() * (r.x1 - r.x0 - 1.2), z = r.z0 + 0.6 + this.rng.next() * (r.z1 - r.z0 - 1.2); if (this.go(r.l, x, z)) return; list[i] = 0 }
    g.path = []
  }
  private startSearch() {
    const g = this.g; g.st = 'search'; const c = hides.map((h, i) => ({ i, d: hyp(h.sx - g.x, h.sz - g.z), h })).filter(q => q.h.l === g.l && q.d < 8 && q.h.kind !== 'own' && q.i !== this.nailed).sort((a, b) => a.d - b.d)
    g.checks = c.filter(q => this.rng.next() < 0.42 + this.night * 0.07 + (q.i === this.p.hide ? 0.18 : 0)).slice(0, 3).map(q => q.i); g.wait = 2.2; g.t = 14
  }
  private chase() { const g = this.g; if (g.st !== 'chase') { this.voice(this.rng.pick(['see1', 'see2', 'see3', 'see4']), 0); this.emit('spotted') } g.st = 'chase'; g.lost = 0; g.t = 0; g.aware = 1; g.pulled = false; g.open = Math.min(g.open, 0.2) }
  private granny(dt: number) {
    const g = this.g, p = this.p, st = g.st; g.say -= dt; this.fury = Math.max(0, this.fury - dt); g.speed = 0; g.heard = Math.max(0, g.heard - dt * 0.3)
    const awake = !['sit', 'sleep', 'tuck', 'pull', 'drink'].includes(st), own = p.hide >= 0 && hides[p.hide].kind === 'own', v = awake && (!own || st === 'chase') ? this.sees() : 0
    if (st !== 'chase') { g.aware = v > 0 ? Math.min(1, g.aware + dt * (0.22 + v * 1.7) * this.D.eye * (this.fury > 0 ? 1.6 : 1)) : Math.max(0, g.aware - dt * 0.35); if (g.aware >= 1) { this.chase(); return } }
    g.sing = this.night < 5 && (g.st === 'patrol' || g.st === 'look') && g.aware < 0.35
    switch (st) {
      case 'sit': g.x = ROCK.x; g.z = ROCK.z; g.yaw = ROCK.yaw; g.t -= dt; if (g.t <= 0) this.patrol(); break
      case 'sleep': g.t -= dt; if (g.t <= 0) { g.deep = false; this.patrol() } break
      case 'patrol': if (v > 0.05) this.face(p.x, p.z, dt); if (g.aware > 0.4) break; if (this.follow(dt, 1.25)) { g.st = 'look'; g.t = 1.5 + this.rng.next() * 3 } break
      case 'look': g.t -= dt; g.yaw += Math.sin(this.time * 0.9) * dt * 0.9; if (g.t <= 0) this.patrol(); break
      case 'toSit': if (this.follow(dt, 1.35)) { g.st = 'sit'; g.t = 50 } break
      case 'drink': if (this.follow(dt, 1.4)) { this.face(TEA.x, TEA.z, dt); g.wait -= dt; if (g.wait <= 0) { g.drug = false; g.st = 'sleep'; g.deep = true; g.t = 80; this.voice('tea', 0); this.emit('msg', { s: 'Она уснула прямо у стола.' }) } } break
      case 'investigate': if (g.wait > 0) { g.wait -= dt; break } if (this.follow(dt, 2.4)) this.startSearch(); break
      case 'track': { const t = this.tracks[g.track]; if (!t) { this.startSearch(); break } if (this.follow(dt, 2.5)) { let n = g.track + 1; while (n < this.tracks.length && hyp(this.tracks[n].x - g.x, this.tracks[n].z - g.z) < 1.4) n++; g.track = n; const q = this.tracks[n]; if (!q || !this.go(1, q.x, q.z)) { g.track = -1; const e = this.tracks[this.tracks.length - 1]; if (e && !outside(p.l, p.x, p.z) && hyp(p.x - e.x, p.z - e.z) < 7 && this.go(p.l, e.x + (p.x - e.x) * 0.5, e.z + (p.z - e.z) * 0.5)) g.st = 'investigate'; else this.startSearch() } } break }
      case 'search': g.t -= dt; if (g.wait > 0) { g.wait -= dt; g.yaw += dt * 1.6 * Math.sin(this.time * 1.7); break } if (g.checks.length) { const i = g.checks.shift()!, h = hides[i]; if (this.go(h.l, h.sx, h.sz)) { g.st = 'check'; g.spot = i; g.t = -1; g.wait = 0 } } else { if (this.rng.next() < 0.5) this.voice(this.rng.pick(['lost2', 'lost3'])); this.patrol() } break
      case 'check': { const h = hides[g.spot]; if (g.t < 0) { if (this.follow(dt, 1.7)) { g.t = 4.6; this.emit('sniff', this.at(g)) } break } this.face(h.x, h.z, dt); g.t -= dt
        if (p.hide === g.spot) { if (!p.hold) g.wait += dt; if (g.wait > 1.1) { g.pulled = true; g.st = 'pull'; g.t = 0.5; this.voice('near1', 0); break } }
        if (g.t <= 0) { if (this.rng.next() < 0.35) this.voice('near2'); g.st = 'search'; g.wait = 0.8; g.spot = -1 } break }
      case 'pull': g.t -= dt; if (g.t <= 0) this.catch(); break
      case 'chase': {
        if (v > 0) { g.lost = 0; g.seenAt = { l: p.l, x: p.x, z: p.z } } else { g.lost += dt; if (g.lost < 1.3 && p.hide < 0) g.seenAt = { l: p.l, x: p.x, z: p.z } }
        const to = g.pulled && p.hide >= 0 ? { l: hides[p.hide].l, x: hides[p.hide].sx, z: hides[p.hide].sz } : g.seenAt; g.t -= dt; if (g.t <= 0) { g.t = 0.25; if (!this.go(to.l, to.x, to.z)) g.path = [] }
        const got = this.follow(dt, 3.65); if (g.pulled && p.hide >= 0 && got) { this.catch(); break } if (g.pulled && p.hide < 0) g.pulled = false
        if (got && v <= 0 && g.lost > 1.3) { this.voice(this.rng.pick(['lost1', 'lost2', 'lost3']), 0); this.emit('lost'); g.aware = 0.3; this.startSearch(); g.checks = g.checks.slice(0, 2) }
        break
      }
      case 'toBed': { const own = hides.findIndex(h => h.kind === 'own'), h = hides[own], done = this.follow(dt, 1.9)
        if (p.hide === own) { if (!p.hold && this.peek()) { this.round.peek += dt; if (this.round.peek > 1.6) { this.voice('open', 0); g.st = 'pull'; g.t = 1; break } } }
        if (done) { if (p.hide === own) { this.face(h.x, h.z, dt); if (this.has('bear')) { this.voice('alyosha', 0); this.finish('bear'); break } g.st = 'tuck'; g.t = 7; this.round.peek = Math.min(this.round.peek, 0.8); this.voice(this.rng.pick(['bed1', 'bed2', 'bed3']), 0); this.emit('gbreath', this.at(g)) } else { this.voice('empty', 0); this.round = { left: this.D.round, on: false, t: 0, peek: 0 }; this.fury = 40; this.emit('fury'); if (!this.go(p.l, p.x + (this.rng.next() - 0.5) * 8, p.z + (this.rng.next() - 0.5) * 8)) this.startSearch(); else g.st = 'investigate' } } break }
      case 'tuck': { const h = hides[p.hide]; if (!h || h.kind !== 'own') { this.chase(); break } this.face(h.x, h.z, dt); g.t -= dt; if (!p.hold) { this.round.peek += dt; if (this.round.peek > 1.6) { this.voice('open', 0); g.st = 'pull'; g.t = 0.9; break } } if (g.t <= 0) { this.round = { left: this.D.round, on: false, t: 0, peek: 0 }; this.emit('calm'); if (this.go(1, ROCK.x + 0.9, ROCK.z)) g.st = 'toSit'; else this.patrol() } break }
    }
    // следы на снегу
    if (g.st === 'patrol' || (g.st === 'search' && g.wait <= 0)) if (outside(g.l, g.x, g.z)) { let b = -1; this.tracks.forEach((t, i) => { if (this.time - t.t < 60 && hyp(t.x - g.x, t.z - g.z) < 2.6) b = i }); if (b >= 0 && b < this.tracks.length - 3 && this.go(1, this.tracks[b].x, this.tracks[b].z)) { g.st = 'track'; g.track = b; this.voice('tracks') } }
    if (!g.pulled && p.hide < 0 && g.st === 'chase' && g.l === p.l && hyp(g.x - p.x, g.z - p.z) < 0.95 && v > 0) this.catch()
    else if (p.hide >= 0 && own && g.st === 'chase' && hyp(g.x - p.x, g.z - p.z) < 1.5) this.catch()
  }
  /** она в комнате и видит кровать */
  private peek() { const g = this.g, p = this.p; return g.l === p.l && hyp(g.x - p.x, g.z - p.z) < 6 && this.sight(g.l, g.x, LY[g.l] + 1.5, g.z, p.l, p.x, LY[p.l] + 0.86, p.z) }
  private rounds(dt: number) {
    const r = this.round, g = this.g; if (r.on) { r.t += dt; if (g.st === 'patrol' || g.st === 'look' || ((g.st === 'search' || g.st === 'investigate') && r.t > 45)) if (r.t > 24) { const h = hides.find(q => q.kind === 'own')!; if (this.go(h.l, h.sx, h.sz)) g.st = 'toBed' } return }
    r.left -= dt; if (r.left <= 0 && !['chase', 'pull', 'sleep', 'check', 'tuck'].includes(g.st)) { r.on = true; r.t = 0; r.peek = 0; this.emit('clock', { ...CLOCK }); this.g.say = 0; this.emit('round'); if (g.st === 'sit') this.patrol() }
  }
  private oddities(dt: number) {
    const o = this.odd, p = this.p; o.t -= dt; if (o.t > 0) return; o.t = 5; if (!o.left.length || ['chase', 'check', 'pull', 'tuck', 'toBed'].includes(this.g.st) || p.hide >= 0 || this.round.on) return
    const k = this.rng.pick(o.left), near = (l: number, x: number, z: number, d: number) => p.l === l && hyp(x - p.x, z - p.z) < d; let e: Partial<Ev> | null = null
    if (k === 'tv' && p.l === 1 && !near(1, TV.x, TV.z, 3)) { this.tv = 11; e = { ...TV } } if (k === 'rock' && this.g.st !== 'sit' && near(1, ROCK.x, ROCK.z, 8)) { this.rock = 7; e = { x: ROCK.x, y: 0.5, z: ROCK.z } }
    if (k === 'laugh' && p.l === 2 && !near(2, 11.5, 15.5, 4)) e = { x: 11.5, y: 3.8, z: 15.5 }; if (k === 'knock' && p.x > HOUSE.x0 && p.x < HOUSE.x1 && !outside(p.l, p.x, p.z)) e = { x: p.x + Math.sin(p.yaw) * 4, y: LY[p.l] + 1.4, z: p.z + Math.cos(p.yaw) * 4 }
    if (k === 'behind' && this.dist > 9) e = { x: p.x + Math.sin(p.yaw) * 0.7, y: floorY(p.l, p.x, p.z) + 1.5, z: p.z + Math.cos(p.yaw) * 0.7 }; if (k === 'fall' && near(2, 15.3, 15.6, 7)) e = { x: 15.3, y: 4.5, z: 15.6 }
    if (e) { o.left.splice(o.left.indexOf(k), 1); o.t = 55 + this.rng.next() * 50; this.emit('odd', { s: k, ...e }) }
  }
  private catch() { if (this.caught > 0 || this.end) return; const p = this.p, h = this.hand(); if (h) { h.st = 'lie'; h.l = p.l; const k = pos(snap(p.l, p.x, p.z, 8)); h.x = k.x; h.z = k.z; h.y = floorY(h.l, h.x, h.z) + 0.03; p.hand = -1 } this.caught = 3.4; this.g.st = 'pull'; this.g.t = 99; this.emit('catch') }
  private next() { this.night++; if (this.night > 5) { this.finish('five'); return } this.startNight() }
  private finish(e: End) { if (!this.end) { this.end = e; this.emit('end', { s: e }) } }
}
