import { aim, type Diff, type Ev, type GameLike, hyp, type Input, type Read, type Target, Walker } from './kit'
import { BARN, CAR, CART, casters, CELLAR, D, DEEP, DOOR, HATCH, inCellar, inRye, inside, KNOTS, LADDER, POPLARS, PUMP, type Rect, ROOMS, SCARE, SILL, START, W, WELL, walls, WINS, type Win, type WinId, within, YARD, HOUSE } from './map'
import { type Caster, clouds, type Cloud, hits, NOON, ONE, reach, settle, sunAt, under, type Vec } from './sun'
import { EDGE, FLAX, NOTES, WRONG } from './text'
import { Rng, turn, World } from '../../../../shared/horror/world'
export type Item = 'crow' | 'can' | 'papers' | 'mirror' | 'umbrella' | 'hammer' | 'serp' | 'key' | 'bucket'
export type Stage = 'day' | 'shut' | 'noon' | 'after'
export type Mood = 'none' | 'greet' | 'roam' | 'hunt' | 'edge' | 'lure' | 'tear' | 'talk' | 'gone' | 'stare' | 'pact'
interface Point { id: string; x: number; y: number; z: number; r?: number; label: string; ok: boolean; hold?: number; go?: () => Read | void }
export interface Save { v: 1; diff: Diff; seed: number; clock: number; time: number; x: number; z: number; yaw: number; heat: number; gulps: number; lives: number; has: Item[]; boards: Record<WinId, number>; stage: Stage; seen: string[]; done: string[]; knots: number[]; cloth: number; shots: number; told: number; slips: number; nextTear: number }
/** Всё, что отличает две сложности */
export const TUNE = { norm: { lives: 2, run: 5.1, wait: 9, tear: 7.2, gap: 0.45, notice: 1.3, cloth: 3, shots: 5, slips: 2, knots: 4, answer: 12, gulps: 3, lure: 6, heat: 1 / 68 }, hard: { lives: 2, run: 6.1, wait: 15, tear: 3.3, gap: 0.22, notice: 2.8, cloth: 2, shots: 3, slips: 1, knots: 5, answer: 8, gulps: 2, lure: 4.5, heat: 1 / 48 } } satisfies Record<Diff, unknown>
export const REACH = 0.95
const G = 0.5, NX = YARD / G, NZ = D / G, cellOf = (x: number, z: number) => Math.floor(z / G) * NX + Math.floor(x / G), cx = (k: number) => (k % NX + 0.5) * G, cz = (k: number) => (Math.floor(k / NX) + 0.5) * G
/** где можно рыться: дома и снаружи. Точка вынесена на лицевую сторону */
export const DIG = { chest: [30.8, 0.68, 31.05, 'Сундук'], komod: [31.7, 1, 28.64, 'Комод'], buffet: [37.6, 1.1, 28.66, 'Буфет'], kshelf: [39.6, 1.3, 24.74, 'Полка на кухне'], stove: [37.98, 0.95, 26.22, 'Печурка'], bench: [16.6, 0.98, 39.98, 'Верстак'], cart: [34.2, 1.15, 18.16, 'Телега'], sacks: [12.9, 0.78, 34.62, 'Мешки'], hay: [13.6, 1.15, 39.04, 'Сено'], barrel: [20.2, 0.98, 39.94, 'Бочка'], trunk: [CAR.x, 0.95, CAR.z + 2.12, 'Багажник'] } as const
export type Dig = keyof typeof DIG
type Find = Item | 'n4' | 'n5' | 'n8' | 'water' | ''
export class Game implements GameLike {
  w: World; p: Walker; ev: Ev[] = []; end: string | null = null; time = 0; seen = new Set<string>(['n0']); clock = 7; lives: number; heat = 0; gulps: number; has = new Set<Item>(); boards: Record<WinId, number> = { ke: 2, s1: 2, s2: 2, bs: 2, bw: 2 }; stage: Stage = 'day'
  /** разовые дела: keys (ключи на гвозде), met, fuel, pump, burned, water (в радиаторе), full (ведро), pact, buyers, dig:... */
  done = new Set<string>(); find = {} as Record<Dig, Find>; knots: number[] = []; door = false; cloth: number; up = false; shots: number; cool = 0; spot: { x: number; z: number; t: number } | null = null; caught = 0; private fell = false; T: typeof TUNE.norm
  /** солнце */
  sun: Vec = sunAt(7); cast: Caster[] = casters(); sky: Cloud[] = []; lit = new Uint8Array(NX * NZ); sunny = false; rects: { r: Rect; w: Win | null }[] = []; flood = 0; private openT: Partial<Record<WinId, number>> = {}; private sunT = 0; private gridT = 0; private spans: [number, number, number, number][] = []; private homes: Caster[]
  /** она */
  her = { x: 40, z: 60, yaw: 0, st: 'none' as Mood, t: 0, speed: 0, win: null as Win | null, tear: 0 }; private pass = new Uint8Array(NX * NZ); private okay = new Uint8Array(NX * NZ); private gate = new Map<number, string>(); private from = new Int32Array(NX * NZ); private queue = new Int32Array(NX * NZ); private size = 0; private route: number[] = []; private routeT = 0; private last = { x: 0, z: 0 }; private notice = 0; private dark = 0; private aimAt = { x: 0, z: 0 }; private step1 = 0; private sayT = 0; private whetT = 6; private grace = 0; private nextTear = 0; private island = 0
  /** разговор через дверь */
  told = 0; slips = 0; talk: { t: number; right: number; opts: string[]; speak: number } | null = null; prog = 0; private busy = ''; private rng: Rng; private wallT = 0
  constructor(public seed: number, public diff: Diff, s?: Save) {
    if (s) this.seed = seed = s.seed; this.T = TUNE[diff]; const T = this.T, r = this.rng = new Rng(seed); this.w = new World(W, D, walls()); this.lives = T.lives; this.gulps = T.gulps; this.cloth = T.cloth; this.shots = T.shots; this.p = new Walker(START.x, START.z); this.p.yaw = Math.PI / 2; this.homes = this.cast.filter(c => /wall|inner|sill|lint|b[01]:|door|ceil|roof/.test(c.id) && c.e[3] < 44 && c.e[0] > 28)
    const deal = (d: Dig[], f: Find[]) => { const l = r.shuffle(d); l.forEach((k, i) => { this.find[k] = f[i] ?? '' }) }; deal(['chest', 'komod', 'buffet', 'kshelf', 'stove'], ['papers', 'mirror', 'n4', 'n8', 'water']); deal(['bench', 'cart', 'sacks'], ['crow', 'n5', 'water']); deal(['hay', 'barrel', 'trunk'], ['can']); this.knots = r.shuffle(KNOTS.map((_, i) => i)).slice(0, T.knots)
    const open = new World(W, D, walls().filter(q => !q.id)); for (let k = 0; k < NX * NZ; k++) this.pass[k] = open.fits(cx(k), cz(k), 0.22) ? 1 : 0; for (const w of WINS) for (const a of [-0.25, 0.25]) for (const b of [-0.2, 0.2]) this.gate.set(cellOf(w.x + (w.nx ? b : a), w.z + (w.nx ? a : b)), w.id); for (const a of [-0.25, 0.25]) for (const b of [-0.1, 0.2]) this.gate.set(cellOf(DOOR.x + a, DOOR.z + b), 'door')
    if (s) { this.clock = s.clock; this.time = s.time; Object.assign(this.p, { x: s.x, z: s.z, yaw: s.yaw }); this.heat = s.heat; this.gulps = s.gulps; this.lives = s.lives; this.has = new Set(s.has); this.boards = { ...s.boards }; this.stage = s.stage; this.seen = new Set(s.seen); this.done = new Set(s.done); this.knots = [...s.knots]; this.cloth = s.cloth; this.shots = s.shots; this.told = s.told; this.slips = s.slips; this.nextTear = s.nextTear; if (this.done.has('met')) { this.her.st = this.done.has('pact') ? 'pact' : 'gone'; this.her.t = 6 } this.grace = 6; for (const w of WINS) if (!this.boards[w.id]) this.openT[w.id] = this.time }
    this.sync(); this.shine(); this.grid()
  }
  save(): Save { const p = this.p; return { v: 1, diff: this.diff, seed: this.seed, clock: this.clock, time: this.time, x: p.x, z: p.z, yaw: p.yaw, heat: Math.min(0.8, this.heat), gulps: this.gulps, lives: Math.max(1, this.lives - (this.caught > 0 ? 1 : 0)), has: [...this.has], boards: { ...this.boards }, stage: this.stage, seen: [...this.seen], done: [...this.done], knots: [...this.knots], cloth: this.cloth, shots: this.shots, told: this.told, slips: this.slips, nextTear: this.nextTear } }
  // ---------- солнце
  get floor() { return inCellar(this.p.x) ? DEEP : 0 }
  get home() { return inside(this.p.x, this.p.z) }
  get open() { return WINS.filter(w => !this.boards[w.id]).length }
  /** доски и дверь: для ходьбы, взгляда и тени */
  private sync() { for (const q of this.w.walls) { if (q.id === 'door') q.off = this.door; else if (q.id?.startsWith('win:')) q.h = this.boards[q.id.slice(4) as WinId] ? 3 : SILL } for (const c of this.cast) { if (c.id === 'door') c.off = this.door; else if (c.id[0] === 'b' && c.id[2] === ':') c.off = this.boards[c.id.slice(3) as WinId] <= +c.id[1] } this.w.touch(); this.gridT = 0 }
  private shine() { this.sun = sunAt(this.clock); settle(this.cast, this.clock); this.spans = this.cast.map(c => reach(c, this.sun)); this.sky = clouds(this.time, this.clock, this.seed)
    this.rects = []; if (this.stage === 'noon') { for (const w of WINS) if (!this.boards[w.id]) { const L = Math.min(4, 0.8 + (this.time - (this.openT[w.id] ?? 0)) * 0.13), a = this.rectOf(w, L); this.rects.push({ r: a, w }) } if (this.door) this.rects.push({ r: { x0: DOOR.x - 0.6, x1: DOOR.x + 0.6, z0: HOUSE.z0 + 0.3, z1: 27.9 }, w: null }) } }
  private rectOf(w: Win, L: number): Rect { const s = 0.6, R = w.room; return w.nx ? { x0: w.nx > 0 ? Math.max(R.x0, R.x1 - L) : R.x0, x1: w.nx > 0 ? R.x1 : Math.min(R.x1, R.x0 + L), z0: w.z - s, z1: w.z + s } : { x0: w.x - s, x1: w.x + s, z0: Math.max(R.z0, R.z1 - L), z1: R.z1 } }
  /** падает ли тень на точку. Облака не в счёт */
  shaded(x: number, y: number, z: number) { const d = this.sun; for (let i = 0; i < this.cast.length; i++) { const c = this.cast[i], s = this.spans[i]; if (c.off || (y < 0.1 && (x < s[0] || x > s[2] || z < s[1] || z > s[3]))) continue; if (hits(c, x, y, z, d)) return true } return false }
  private beam(x: number, y: number, z: number) { for (const c of this.homes) if (!c.off && hits(c, x, y, z, this.sun)) return false; return true }
  /** на свету ли место: на дворе по ногам, в доме ещё и по телу, потому что луч из окна идёт наискось */
  light(x: number, z: number) {
    if (inCellar(x)) return false; if (inside(x, z)) { if (this.flood > 12) return true; for (const q of this.rects) if (within(q.r, x, z)) return true; return this.stage !== 'noon' && (this.beam(x, 0.05, z) || this.beam(x, 0.9, z) || this.beam(x, 1.5, z)) }
    for (const c of this.sky) if (under(c, x, z)) return false; return !this.shaded(x, 0.05, z)
  }
  private grid() {
    const L = this.lit; L.fill(1); const mark = (x0: number, z0: number, x1: number, z1: number, f: (x: number, z: number) => boolean) => { for (let j = Math.max(0, Math.floor(z0 / G)); j <= Math.min(NZ - 1, Math.floor(z1 / G)); j++) for (let i = Math.max(0, Math.floor(x0 / G)); i <= Math.min(NX - 1, Math.floor(x1 / G)); i++) { const k = j * NX + i; if (L[k] && f((i + 0.5) * G, (j + 0.5) * G)) L[k] = 0 } }
    this.cast.forEach((c, i) => { if (!c.off) { const s = this.spans[i]; mark(s[0], s[1], s[2], s[3], (x, z) => hits(c, x, 0.05, z, this.sun)) } }); for (const c of this.sky) mark(c.x - c.rx, c.z - c.rz, c.x + c.rx, c.z + c.rz, (x, z) => under(c, x, z))
    const H = HOUSE, dark = !this.open && !this.door; for (let j = H.z0 / G; j < H.z1 / G; j++) for (let i = H.x0 / G; i < H.x1 / G; i++) L[j * NX + i] = !dark && this.light((i + 0.5) * G, (j + 0.5) * G) ? 1 : 0
    const O = this.okay, P = this.pass; for (let k = 0; k < O.length; k++) O[k] = P[k] & L[k]; for (const [k, g] of this.gate) if (g === 'door' ? !this.door : this.boards[g as WinId]) O[k] = 0
  }
  isLit(x: number, z: number) { return x > 0 && x < YARD && z > 0 && z < D && !!this.lit[cellOf(x, z)] }
  /** может ли она стоять в клетке */
  private can(k: number) { return this.okay[k] === 1 }
  // ---------- её путь: только по свету
  /** залить всё, куда она может дойти, и вернуть клетку, ближайшую к точке */
  private spread(x: number, z: number) {
    const F = this.from, Q = this.queue; F.fill(-1); let a = cellOf(this.her.x, this.her.z); if (!this.can(a)) { let bd = 9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = a + j * NX + i; if (k >= 0 && k < NX * NZ && this.can(k)) { const d = hyp(cx(k) - this.her.x, cz(k) - this.her.z); if (d < bd) { bd = d; a = k } } } if (bd === 9) { this.size = 0; return -1 } }
    let h = 0, n = 0, best = a, bd = 1e9; const O = this.okay, gx = x / G - 0.5, gz = z / G - 0.5; Q[n++] = a; F[a] = a
    while (h < n) {
      const k = Q[h++], i = k % NX, j = (k - i) / NX, d = (i - gx) ** 2 + (j - gz) ** 2; if (d < bd) { bd = d; best = k; if (d < 0.5) { n = 999; break } } if (i < 1 || j < 1 || i > NX - 2 || j > NZ - 2) continue
      const l = O[k - 1], r = O[k + 1], u = O[k - NX], v = O[k + NX]; if (l && F[k - 1] < 0) { F[k - 1] = k; Q[n++] = k - 1 } if (r && F[k + 1] < 0) { F[k + 1] = k; Q[n++] = k + 1 } if (u && F[k - NX] < 0) { F[k - NX] = k; Q[n++] = k - NX } if (v && F[k + NX] < 0) { F[k + NX] = k; Q[n++] = k + NX }
      let q = k - NX - 1; if (l && u && O[q] && F[q] < 0) { F[q] = k; Q[n++] = q } q = k - NX + 1; if (r && u && O[q] && F[q] < 0) { F[q] = k; Q[n++] = q } q = k + NX - 1; if (l && v && O[q] && F[q] < 0) { F[q] = k; Q[n++] = q } q = k + NX + 1; if (r && v && O[q] && F[q] < 0) { F[q] = k; Q[n++] = q }
    }
    this.size = n; return best
  }
  private straight(k: number) { const h = this.her, x = cx(k), z = cz(k), n = Math.ceil(hyp(x - h.x, z - h.z) / 0.3); for (let i = 1; i < n; i++) if (!this.can(cellOf(h.x + (x - h.x) * i / n, h.z + (z - h.z) * i / n))) return false; return true }
  /** идти к точке по свету. true - ближе не подойти */
  private walk(x: number, z: number, v: number, dt: number) {
    const h = this.her; if ((this.routeT -= dt) <= 0 || hyp(x - this.aimAt.x, z - this.aimAt.z) > 0.8) { this.routeT = this.her.st === 'hunt' ? 0.35 : 0.8; this.aimAt = { x, z }; const b = this.spread(x, z); this.route = []; if (b < 0) return true; for (let k = b; this.from[k] !== k; k = this.from[k]) this.route.push(k); this.route.reverse() }
    if (!this.route.length) { h.speed = 0; return true } let i = Math.min(this.route.length - 1, 24); while (i > 0 && !this.straight(this.route[i])) i--; if (i) this.route.splice(0, i); const k = this.route[0], tx = cx(k), tz = cz(k), d = hyp(tx - h.x, tz - h.z); if (d < 0.12) { this.route.shift(); return !this.route.length }
    h.speed += (v - h.speed) * Math.min(1, dt * 4); const m = Math.min(d, h.speed * dt); h.x += (tx - h.x) / d * m; h.z += (tz - h.z) / d * m; h.yaw = turn(h.yaw, Math.atan2(tx - h.x, tz - h.z), dt * 7); if ((this.step1 += m) > 1.1) { this.step1 = 0; this.ev.push({ t: 'sfx', s: 'robe', x: h.x, y: 0.5, z: h.z, n: 0.35 + h.speed * 0.09 }) } return false
  }
  private face(dt: number) { this.her.yaw = turn(this.her.yaw, Math.atan2(this.p.x - this.her.x, this.p.z - this.her.z), dt * 5) }
  get dist() { return hyp(this.p.x - this.her.x, this.p.z - this.her.z) }
  get near() { return !['none', 'gone', 'pact'].includes(this.her.st) }
  /** прячет ли рожь */
  get hid() { return this.p.crouch && inRye(this.p.x, this.p.z) }
  sees() { const p = this.p, h = this.her, d = this.dist; if (!this.near || this.caught || inCellar(p.x) || d > 50) return false; if (this.up ? d > 7 : !this.sunny) return false; if (this.hid && d > (p.moving ? 3.4 : 2)) return false; return this.w.sight(h.x, h.z, p.x, p.z, 1.3) }
  /** шум: на каком расстоянии она его слышит */
  noise(r: number) { const h = this.her; if (!this.near || this.dist > r || h.st === 'talk' || h.st === 'tear' || h.st === 'greet' || h.st === 'stare' || h.st === 'lure') return; this.last = { x: this.p.x, z: this.p.z }; if (h.st === 'roam' || h.st === 'edge') { h.st = 'edge'; h.t = Math.max(h.t, 6) } }
  private say(s: string, n = 1) { this.sayT = 7; this.ev.push({ t: 'say', s, n, x: this.her.x, y: 2, z: this.her.z }) }
  private msg(s: string) { this.ev.push({ t: 'msg', s }) }
  private goneFor(t: number) { this.her.st = 'gone'; this.her.t = t; this.her.win = null; this.notice = 0; this.ev.push({ t: 'vanish', x: this.her.x, y: 1, z: this.her.z }) }
  /** встать на свету в d0..d1 метрах от игрока. ahead - по возможности перед глазами */
  private rise(d0: number, d1: number, ahead = false, home = false) {
    const p = this.p, px = inCellar(p.x) ? HATCH.x : p.x, pz = inCellar(p.x) ? HATCH.z : p.z, h = this.her; let best = -1, bs = -1e9; for (let i = 0; i < 160; i++) { const a = this.rng.next() * 6.283, d = d0 + (d1 - d0) * this.rng.next(), x = px + Math.sin(a) * d, z = pz + Math.cos(a) * d; if (x < 2 || z < 2 || x > 74 || z > 67) continue; const k = cellOf(x, z); if (!this.can(k) || inside(x, z) !== home) continue; let s = this.rng.next(); const f = p.ahead, c = ((x - px) * f.x + (z - pz) * f.z) / d; if (ahead) s += c * 2 + (this.w.sight(p.x, p.z, x, z, 1.4) ? 3 : 0); if (this.can(k + 1) && this.can(k - 1) && this.can(k + NX) && this.can(k - NX)) s += 0.6; if (s > bs) { bs = s; best = k } }
    if (best < 0) return false; h.x = cx(best); h.z = cz(best); h.yaw = Math.atan2(px - h.x, pz - h.z); h.speed = 0; this.routeT = 0; this.route = []; this.dark = 0; this.island = 0; this.ev.push({ t: 'rise', x: h.x, y: 1.5, z: h.z }); return true
  }
  // ---------- её повадки
  private mind(dt: number) {
    const h = this.her, p = this.p, T = this.T, d = this.dist; h.t -= dt; this.sayT -= dt; if (h.st === 'none') { if ((p.x < 55 && !this.sunny && this.time > 12) || this.time > 80) { if (this.rise(6.5, 11, true)) { h.st = 'greet'; h.t = 8; this.done.add('met'); this.say('hi'); this.msg('Кузнечики замолчали. Она стоит у края тени и дальше не идёт.'); this.ev.push({ t: 'sting' }) } } return }
    if (h.st === 'pact') { if (h.t < 0) { h.t = 20; this.rise(18, 30) } this.face(dt); return }
    if (h.st === 'gone') { if (h.t > 0) return; const far = this.clock < 9 ? 20 : 15; if (this.rise(far, far + 14)) { h.st = 'roam'; h.t = 0 } else h.t = 1; return }
    // свет ушёл из-под ног: облако, доска, тень доползла
    this.dark = this.isLit(h.x, h.z) ? 0 : this.dark + dt; if (this.dark > 0.9 && h.st !== 'talk') { this.goneFor(5); return }
    if ((this.whetT -= dt) < 0) { this.whetT = 7 + this.rng.next() * 6; if (h.st === 'roam' || h.st === 'edge') this.ev.push({ t: 'sfx', s: 'whet', x: h.x, y: 1.2, z: h.z, n: 0.9 }) }
    if (h.st === 'greet' || h.st === 'stare') { this.face(dt); h.speed = 0; if (h.st === 'greet' && h.t < 0) { this.goneFor(9); return } if (h.t < 0 || (h.t < 5 && this.sunny && d < 2.5)) h.st = 'roam'; return }
    if (this.talk) { h.st = 'talk'; if (d > 1.6) this.walk(DOOR.x, HOUSE.z0 - 0.7, 6, dt); else this.face(dt); this.listen(dt); return } if (h.st === 'talk') h.st = 'roam'
    const sees = this.sees() && this.grace <= 0 && this.time > 110; this.notice = Math.max(0, Math.min(1, this.notice + (sees ? dt * T.notice * (d < 8 ? 2.6 : 1.5 - d / 60) : -dt * 0.5)))
    if (sees && (this.notice >= 1 || h.st === 'hunt') && (h.st !== 'lure' || d < 3)) { if (h.st !== 'hunt') { if (d < 26) this.ev.push({ t: 'hunt', x: h.x, y: 1.8, z: h.z }); if (this.up && this.sayT < 0) this.say('cloth') } h.st = 'hunt'; h.t = 1.2; this.last = { x: p.x, z: p.z } }
    const fast = T.run * (this.stage === 'noon' ? 1.1 : 1) * (1 - 0.05 * (T.knots - this.knots.length))
    if (h.st === 'hunt') {
      this.walk(this.last.x, this.last.z, fast, dt); if (d < REACH + (this.up ? 0.7 : 0) && this.w.sight(h.x, h.z, p.x, p.z, 1.3)) { if (this.up) { this.cloth--; h.st = 'edge'; h.t = 3; this.grace = 2.2; this.last = { x: p.x, z: p.z }; this.ev.push({ t: 'slash', x: p.x, y: 1.9, z: p.z }, { t: 'kick', n: 0.6 }); if (this.cloth <= 0) { this.up = false; this.has.delete('umbrella'); this.msg('Полотно располосовано. От зонта остались спицы.') } else this.msg('Серп прошёл по полотну.') } else { this.grab(); return } }
      if (h.t < 0) { h.st = 'edge'; h.t = T.wait; if (this.sayT < 0 && d < 14) this.say(EDGE[this.rng.int(4)]) } return
    }
    if (h.st === 'edge') { const there = this.walk(this.last.x, this.last.z, 3.4, dt); if (there) { this.face(dt); h.speed = 0; if (d < REACH && this.time > 110 && this.w.sight(h.x, h.z, p.x, p.z, 1.3)) { this.grab(); return } if (this.sayT < 0 && d < 9) this.say(EDGE[this.rng.int(4)]) } if (h.t < 0) { h.st = 'roam'; h.t = 0 } return }
    if (h.st === 'lure') { const s = this.spot; if (!s || h.t < 0) { h.st = 'roam'; h.t = 2; return } if (this.walk(s.x, s.z, fast, dt)) h.speed = 0; return }
    if (this.siege(dt)) return
    // бродит
    if (this.wallT <= 0 && this.walk(this.last.x, this.last.z, 1.7 + (this.clock - 7) * 0.08, dt)) { this.wallT = 2 + this.rng.next() * 4 } if (this.wallT > 0) { this.wallT -= dt; h.speed = 0; this.face(dt); if (this.wallT <= 0) { const near = this.clock < 9 ? 14 : this.diff === 'hard' ? 5 : 8; const a = this.rng.next() * 6.283, r = near + this.rng.next() * 11, q = inCellar(p.x) ? HATCH : p; this.last = { x: Math.max(3, Math.min(73, q.x + Math.sin(a) * r)), z: Math.max(3, Math.min(66, q.z + Math.cos(a) * r)) } } }
    this.island += (this.size > 0 && this.size < 160) || (d > 34 && !inCellar(p.x)) ? dt : -this.island; if (this.island > 7) this.goneFor(2.5)
  }
  /** рвёт доски: весь полдень, а после полудня время от времени */
  private siege(dt: number) {
    const h = this.her, noon = this.stage === 'noon'; if (!(this.home || inCellar(this.p.x)) || (!noon && ((this.stage !== 'after' && this.stage !== 'shut') || this.clock < this.nextTear)) || (this.grace > 0 && h.st !== 'tear')) { if (h.st === 'tear') { h.st = 'roam'; h.win = null } return false }
    if (!h.win || !this.boards[h.win.id]) { const l = WINS.filter(w => this.boards[w.id] && w !== h.win); const all = l.length ? l : WINS.filter(w => this.boards[w.id]); if (!all.length) { h.win = null; if (h.st === 'tear') h.st = 'roam'; return false } h.win = all.reduce((a, b) => this.cost(a) < this.cost(b) ? a : b); h.tear = 0; h.st = 'tear' }
    const w = h.win, x = w.x + w.nx * 0.85, z = w.z + w.nz * 0.85; if (hyp(h.x - x, h.z - z) > 0.6) { if (this.walk(x, z, 4.4, dt) && hyp(h.x - x, h.z - z) > 1.2) { if (noon) this.rise(8, 16); else { h.win = null; h.st = 'roam'; this.nextTear += 0.1 } } return true }
    h.speed = 0; h.yaw = turn(h.yaw, Math.atan2(-w.nx, -w.nz), dt * 6); const k = h.tear; h.tear += dt / (this.T.tear * (noon ? 1 - 0.5 * (this.clock - NOON) : this.done.has('burned') ? 1.1 - 0.12 * (this.clock - ONE) : 1.3)); if (Math.floor(k * 5) !== Math.floor(h.tear * 5)) this.ev.push({ t: 'sfx', s: 'tear', x: w.x, y: 1.5, z: w.z, n: 1 }, ...(hyp(w.x - this.p.x, w.z - this.p.z) < 3 ? [{ t: 'kick', n: 0.25 }] : []))
    if (h.tear >= 1) { this.boards[w.id]--; h.tear = 0; if (!this.boards[w.id]) this.openT[w.id] = this.time; this.sync(); this.ev.push({ t: 'sfx', s: 'crack', x: w.x, y: 1.4, z: w.z, n: 1.2 }, { t: 'board', s: w.id }); if (this.boards[w.id]) { if (this.rng.next() < 0.4) h.win = null } else { h.win = null; this.msg(`Она открыла окно ${w.name}.`); if (this.sayT < 0) this.say('house') } if (!noon) { this.nextTear = this.clock + this.T.gap * (this.done.has('burned') ? 0.4 : 1); h.win = null; h.st = 'roam' } }
    return true
  }
  /** слушает и всё равно ломает: рассказ приходится прерывать ради окон */
  private listen(dt: number) { const h = this.her, w = WINS.filter(q => this.boards[q.id]).sort((a, b) => hyp(a.x - DOOR.x, a.z - DOOR.z) - hyp(b.x - DOOR.x, b.z - DOOR.z))[0]; if (!w || (h.tear += dt / (this.T.tear * 3)) < 1) return; h.tear = 0; this.boards[w.id]--; if (!this.boards[w.id]) this.openT[w.id] = this.time; this.sync(); this.ev.push({ t: 'sfx', s: 'crack', x: w.x, y: 1.4, z: w.z, n: 1.2 }, { t: 'board', s: w.id }); if (!this.done.has('both')) { this.done.add('both'); this.msg('Слушает, а рука до окна дотягивается. Рассказ можно прервать и продолжить с того же места.') } }
  private cost(w: Win) { return hyp(w.x - this.her.x, w.z - this.her.z) + this.rng.next() * 9 }
  private grab() { this.caught = 0.001; this.fell = false; this.talk = null; this.ev.push({ t: 'catch', x: this.her.x, y: 1.7, z: this.her.z }) }
  private faint() { this.caught = 0.001; this.fell = true; this.talk = null; this.ev.push({ t: 'card', s: 'Солнечный удар', sub: 'Свет сначала белый, потом никакой.', n: 2.4 }) }
  private wake() {
    this.caught = 0; const p = this.p, noon = this.stage === 'noon'; if (--this.lives <= 0) { this.end = 'noon'; this.ev.push({ t: 'end', s: 'noon' }); return }
    this.heat = 0.35; this.up = false; this.done.delete('full'); this.flood = 0; this.grace = noon ? 14 : 5; this.busy = ''; this.prog = 0; this.goneFor(noon ? 12 : 9); p.run = 1; p.tired = false; this.door = false; this.sync()
    if (noon) { this.clock = Math.min(12.92, this.clock + 0.12); for (const w of WINS.slice(0, 3)) { this.boards[w.id] = Math.max(1, this.boards[w.id]) } this.sync(); p.x = 80.6; p.z = 6.6; p.yaw = Math.PI / 2; this.msg(`Вы в погребе. Наверху прибиты доски, гвозди вбиты вкривь, вашей рукой. ${this.left()}`) } else { this.clock = this.clock < NOON ? Math.min(11.75, this.clock + 0.35) : Math.min(19.4, this.clock + 0.35); p.x = 35.3; p.z = 26.9; p.yaw = 0; this.msg(`Вы в сенях, на полу. Как дошли, не помните. ${this.left()}`) }
    this.shine(); this.grid(); this.ev.push({ t: 'wake' }, { t: 'say', s: 'wake', n: 0.7 }, { t: 'save' })
  }
  private left() { return this.lives === 1 ? 'Второй раз она не отпустит.' : 'Рука обожжена полосой.' }
  // ---------- разговор через дверь
  private ask(first = false) { const r = this.rng, l = FLAX.slice(this.told + 1); const bad = r.shuffle([...(l.length ? r.shuffle(l).slice(0, 1) : []), ...r.shuffle(WRONG).slice(0, 2)]).slice(0, 2), opts = r.shuffle([FLAX[this.told], ...bad]); if (first) this.her.tear = 0; this.talk = { t: this.T.answer, right: opts.indexOf(FLAX[this.told]), opts, speak: 0 }; this.say(first ? 'flax' : this.told % 2 ? 'then' : 'next') }
  answer(i: number) {
    const k = this.talk; if (!k || k.speak > 0 || i >= k.opts.length) return; if (i !== k.right) { this.slip('wrong'); return } this.told++; this.ev.push({ t: 'told', n: this.told }); if (this.told >= FLAX.length) { k.speak = 99; return }
    // рассказ растягивается ровно до часа
    k.speak = Math.max(5, Math.min(16, (ONE - this.clock) * 200 / (FLAX.length - this.told + 1) - 3))
  }
  private slip(s: string) { this.slips++; this.say(s); this.ev.push({ t: 'kick', n: 0.5 }); const w = WINS.filter(q => this.boards[q.id])[0]; if (w) { this.boards[w.id]--; if (!this.boards[w.id]) this.openT[w.id] = this.time; this.sync(); this.ev.push({ t: 'sfx', s: 'crack', x: w.x, y: 1.4, z: w.z, n: 1.2 }, { t: 'board', s: w.id }) } this.talk = null; this.msg(this.slips > this.T.slips ? 'Больше она слушать не станет.' : 'Она ударила в окно. Можно начать с того же места.') }
  private chat(dt: number) { const k = this.talk; if (!k) return; if (this.door || hyp(this.p.x - DOOR.x, this.p.z - DOOR.z) > 2.4) { this.talk = null; return } if (this.dist > 6 && !k.speak) return; if (k.speak > 0) { if (k.speak < 90 && (k.speak -= dt) <= 0) this.ask() } else if ((k.t -= dt) <= 0) this.slip('silent') }
  // ---------- дела
  /** предмет игрока: солнечный зайчик */
  flash() {
    const p = this.p; if (!this.has.has('mirror') || this.caught) return; if (this.shots <= 0) { this.msg('Зеркало рассыпалось.'); return } if (this.cool > 0) { this.msg('Стекло жжёт пальцы, надо подождать.'); return } let sun = this.sunny; for (let a = 0; a < 6.3 && !sun; a += 0.7) sun = this.light(p.x + Math.sin(a) * 1.2, p.z + Math.cos(a) * 1.2) && this.w.sight(p.x, p.z, p.x + Math.sin(a) * 1.2, p.z + Math.cos(a) * 1.2, 1); if (!sun) { this.msg('Сюда солнце не достаёт. Подойдите к краю тени.'); return }
    const L = p.pitch < -0.03 ? Math.min(28, p.eye / Math.tan(-p.pitch)) : 28, f = p.ahead; let x = p.x, z = p.z; for (let i = 0; i < L / 0.3; i++) { if (!this.w.sight(p.x, p.z, x + f.x * 0.3, z + f.z * 0.3, 1)) break; x += f.x * 0.3; z += f.z * 0.3 }
    this.spot = { x, z, t: this.T.lure }; this.shots--; this.cool = 12; this.ev.push({ t: 'sfx', s: 'glint', n: 0.8 }, { t: 'flash', x, y: 0.1, z }); const h = this.her; if (this.near && !this.talk && !['greet', 'stare', 'tear'].includes(h.st) && hyp(h.x - x, h.z - z) < 40) { h.st = 'lure'; h.t = this.T.lure; this.notice = 0; if (this.sayT < 0) this.say('lure') } if (this.shots === 1) this.msg('Зеркало треснуло. Хватит ещё на раз.')
  }
  drink() { if (this.caught) return; if (this.gulps <= 0) { this.msg('Фляга пустая. Вода в колодце.'); return } if (this.heat < 0.1) { this.msg('Пока не хочется.'); return } this.gulps--; this.heat = Math.max(0, this.heat - 0.5); this.ev.push({ t: 'sfx', s: 'drink', n: 0.8 }) }
  shadeUp() { if (this.caught) return; if (!this.has.has('umbrella')) return; if (this.done.has('full')) { this.msg('Руки заняты ведром.'); return } this.up = !this.up; this.ev.push({ t: 'sfx', s: 'umbrella', n: 0.7 }) }
  private give(f: Find, from: string): Read | void {
    this.ev.push({ t: 'sfx', s: f[0] === 'n' ? 'paper' : 'pick', n: 0.8 }); if (!f) { this.msg(`${from}: пусто.`); return } if (f === 'water') { this.gulps = Math.min(this.T.gulps + 1, this.gulps + 1); this.msg('Бутылка воды, тёплая. Хватит на глоток.'); return } if (f[0] === 'n') return this.read(+f.slice(1)); this.has.add(f as Item)
    this.msg({ crow: 'Гвоздодёр. Теперь можно снять доски.', can: 'Канистра с бензином. Насос у колодца.', papers: 'Бумаги на дом, в клеёнке.', mirror: 'Зеркало. Поймать солнце и пустить зайчика: она пойдёт за ним.', umbrella: '', hammer: '', serp: '', key: '', bucket: '' }[f as Item]); this.ev.push({ t: 'save' })
  }
  private read(n: number): Read { this.seen.add('n' + n); this.ev.push({ t: 'sfx', s: 'paper', n: 0.8 }); if (n === 6 && this.stage === 'day') this.shut('Закрыть всё обратно, пока не полдень.'); return NOTES[n] }
  private shut(s: string) { if (this.stage !== 'day') return; this.stage = 'shut'; this.nextTear = this.clock + this.T.gap; this.msg(s); this.ev.push({ t: 'twist' }, { t: 'save' }) }
  /** всё, чего можно коснуться */
  points(): Point[] {
    const l: Point[] = [], p = this.p, S = this.stage, has = this.has, d = this.done, add = (id: string, x: number, y: number, z: number, label: string, ok: boolean, go?: () => Read | void, hold?: number, r = 0.18) => { if (Math.abs(x - p.x) < 3 && Math.abs(z - p.z) < 3) l.push({ id, x, y, z, label, ok, go, hold, r }) }, sfx = (s: string, n = 0.8) => { this.ev.push({ t: 'sfx', s, n }) }, spare = !this.open
    if (inCellar(p.x)) { add('ladder', LADDER.x, DEEP + 1.2, LADDER.z, 'Подняться', true, () => { p.x = HATCH.x + 0.9; p.z = HATCH.z + 0.3; sfx('hatch') }, undefined, 0.4); if (!this.seen.has('n6')) add('n6', 81.72, DEEP + 0.95, 6.6, 'Тетрадь', true, () => this.read(6)); add('kvas', 81.72, DEEP + 1.35, 7.3, this.heat > 0.05 ? 'Холодный квас' : 'Квас. Пить пока не хочется', this.heat > 0.05, () => { this.heat = 0; sfx('drink') }, 1); return l }
    for (const w of WINS) { const b = this.boards[w.id], x = w.x - w.nx * 0.2, z = w.z - w.nz * 0.2, in1 = this.home; if (!in1) continue; if (S === 'day') { if (b) add('w' + w.id, x, 1.45, z, has.has('crow') ? 'Оторвать доску' : 'Доски прибиты намертво. Нужен гвоздодёр', has.has('crow'), () => { this.boards[w.id]--; if (!this.boards[w.id]) this.openT[w.id] = this.time; this.sync(); this.ev.push({ t: 'sfx', s: 'crack', x, y: 1.4, z, n: 0.9 }, { t: 'board', s: w.id }); this.noise(16); if (!this.open || this.boards[w.id]) return; if (this.open === 1) this.msg('В комнату вошёл луч. Держитесь от него в стороне.'); this.ev.push({ t: 'save' }) }, 2.4, 0.35) } else if (b < 2) add('w' + w.id, x, 1.45, z, has.has('hammer') ? 'Прибить доску' : 'Доска под окном. Нужны молоток и гвозди', has.has('hammer'), () => { this.boards[w.id]++; this.sync(); this.ev.push({ t: 'sfx', s: 'nailed', x, y: 1.4, z, n: 1 }, { t: 'board', s: w.id }); this.noise(14); const h = this.her; if (h.win === w) { h.win = null; h.st = 'roam'; this.last = { x: h.x, z: h.z }; this.grace = 4.5; this.ev.push({ t: 'sfx', s: 'hiss', x: w.x, y: 1.8, z: w.z, n: 1 }) } }, 2.1, 0.35); else if (this.her.win === w && this.her.st === 'tear' && has.has('hammer')) add('w' + w.id, x, 1.45, z, 'Бить по доске, пока не отпустит', true, () => { const h = this.her; h.tear = 0; h.win = null; h.st = 'roam'; this.grace = 5; this.last = { x: h.x, z: h.z }; this.ev.push({ t: 'sfx', s: 'nailed', x, y: 1.4, z, n: 1 }, { t: 'sfx', s: 'hiss', x: w.x, y: 1.8, z: w.z, n: 1 }) }, 1.5, 0.35) }
    { const talkable = S === 'noon' && !this.door && this.slips <= this.T.slips && this.home; if (talkable && !this.talk) add('talk', DOOR.x - 0.28, 1.5, DOOR.z + 0.2, 'Заговорить с ней через дверь', true, () => { this.grace = 0; this.ask(true); this.msg('Отвечайте по порядку, как лён делают.') }, undefined, 0.22); add('door', DOOR.x + (talkable ? 0.35 : 0), 1.1, DOOR.z + (this.home ? 0.15 : -0.15), this.door ? 'Закрыть дверь' : 'Открыть дверь', true, () => { this.door = !this.door; this.sync(); this.ev.push({ t: 'sfx', s: 'door', x: DOOR.x, y: 1, z: DOOR.z, n: 0.8 }); if (!d.has('keys')) { d.add('keys'); this.msg('Ключи от машины вы повесили на дедов гвоздь в сенях.') } }, undefined, 0.3); if (!this.home && !this.seen.has('n1')) add('n1', DOOR.x - 0.3, 1.6, DOOR.z - 0.2, 'Записка на двери', true, () => this.read(1), undefined, 0.14) }
    if (!this.seen.has('n2')) add('n2', 38.4, 0.82, 29.65, 'Тетрадь', true, () => this.read(2)); if (!this.seen.has('n3')) add('n3', 36.6, 0.5, 26.6, 'Письмо из больницы', true, () => this.read(3))
    for (const [k, [x, y, z, name]] of Object.entries(DIG) as [Dig, typeof DIG[Dig]][]) if (!d.has('dig:' + k)) add('dig:' + k, x, y, z, `${name}: обыскать`, true, () => { d.add('dig:' + k); return this.give(this.find[k], name) }, 1.3, 0.3)
    if (!has.has('hammer')) add('hammer', 32.2, 1.1, 27.5, 'Молоток и гвозди', true, () => { has.add('hammer'); sfx('pick'); this.msg('Молоток и банка гвоздей.') }); if (!has.has('umbrella') && !d.has('umb')) add('umb', 34.3, 1.2, 24.45, 'Дедов зонт', true, () => { has.add('umbrella'); d.add('umb'); sfx('pick'); this.msg('Зонт обшит простынёй в два слоя. Издали под ним не видно, вблизи не спасёт.') }, undefined, 0.3)
    add('hatch', HATCH.x, 0.05, HATCH.z, 'Спуститься в погреб', true, () => { p.x = LADDER.x + 0.7; p.z = LADDER.z + 0.7; this.up = false; sfx('hatch') }, undefined, 0.45)
    if (!has.has('serp')) add('serp', 19.4, 1.5, BARN.z1 - 0.25, 'Серп', true, () => { has.add('serp'); sfx('pick'); this.seen.add('n7'); this.ev.push({ t: 'save' }); return NOTES[7] }, undefined, 0.25)
    if (!has.has('bucket')) add('bucket', WELL.x + 0.95, 0.3, WELL.z + 0.2, 'Ведро', true, () => { has.add('bucket'); sfx('zinc') }, undefined, 0.25); add('well', WELL.x, 1, WELL.z, this.gulps < this.T.gulps ? 'Набрать флягу' : 'Фляга полная', this.gulps < this.T.gulps, () => { this.gulps = this.T.gulps; this.heat = Math.max(0, this.heat - 0.25); sfx('water'); this.noise(7) }, 2.6, 0.5)
    if (!d.has('pump')) add('pump', PUMP.x, 0.86, PUMP.z, has.has('can') || d.has('fuel') ? 'Залить бензин и дёрнуть шнур' : 'Насос. Бак сухой, нужен бензин', has.has('can') || d.has('fuel'), () => { d.add('fuel'); has.delete('can'); d.add('pump'); this.ev.push({ t: 'sfx', s: 'start', x: PUMP.x, y: 0.6, z: PUMP.z, n: 1 }); this.noise(30); this.msg('Насос взял воду. Слышно его далеко.'); this.ev.push({ t: 'save' }) }, 3, 0.4); else add('tap', PUMP.x, 0.86, PUMP.z, !has.has('bucket') ? 'Кран. Нужно ведро' : d.has('full') ? 'Ведро полное' : d.has('water') ? 'Кран' : 'Набрать ведро для радиатора', has.has('bucket') && !d.has('full') && !d.has('water'), () => { d.add('full'); this.up = false; sfx('water') }, 1.6, 0.4)
    if (S === 'after' && has.has('papers') && !d.has('burned') && !d.has('pact')) add('burn', 37.98, 0.55, 26.24, 'Сжечь бумаги в печи. Дом останется, вы тоже', true, () => { d.add('burned'); has.delete('papers'); sfx('burn', 1); this.msg('Продавать больше нечего. Она слышала. Дожить до заката и держать окна.'); this.ev.push({ t: 'save' }) }, 2.5, 0.2)
    if (S !== 'noon') add('sit', 36.55, 0.55, 27.3, this.calm ? 'Сидеть на дедовой лавке' : 'Не сейчас: она рядом', this.calm, undefined, 1e9, 0.3)
    if (S === 'after') { if (!has.has('key')) { if (d.has('pact')) add('key', DOOR.x + 0.5, 0.1, DOOR.z - 0.8, 'Ключи от машины', true, () => { has.add('key'); sfx('keys') }, undefined, 0.3); else add('key', SCARE.x - 0.2, 1.35, SCARE.z - 0.15, 'Ключи от машины', true, () => { has.add('key'); sfx('keys'); this.msg('Ключи горячие, держать больно.'); this.noise(16); this.ev.push({ t: 'save' }) }, 1.4, 0.3) } else if (0) void 0
      if (has.has('serp') && !d.has('pact')) for (const k of this.knots) { const q = KNOTS[k]; add('knot' + k, q.x, 0.85, q.z, 'Срезать залом', true, () => { this.knots.splice(this.knots.indexOf(k), 1); this.ev.push({ t: 'sfx', s: 'reap', n: 1 }, { t: 'kick', n: 0.4 }); this.noise(60); this.last = { x: p.x, z: p.z }; if (this.knots.length) { this.say('reap'); this.msg(this.knots.length === 1 ? 'Остался последний залом.' : `Осталось заломов: ${this.knots.length}. Она знает, где вы.`); this.ev.push({ t: 'save' }) } else this.finish('reap') }, 2.6, 0.45) } }
    this.car(add, sfx); void spare; return l
  }
  private car(add: (id: string, x: number, y: number, z: number, label: string, ok: boolean, go?: () => Read | void, hold?: number, r?: number) => void, sfx: (s: string, n?: number) => void) {
    const d = this.done, has = this.has; if (!d.has('water')) add('hood', CAR.x, 0.95, CAR.z - 2.1, d.has('full') ? 'Залить воду в радиатор' : 'Радиатор сухой. Нужно ведро воды от насоса', d.has('full'), () => { d.delete('full'); d.add('water'); sfx('water'); this.msg('Радиатор полный.'); this.ev.push({ t: 'save' }) }, 2.4, 0.4)
    const why = this.stage !== 'after' ? (d.has('keys') ? 'Ключи на гвозде в сенях, а бумаг на дом всё нет' : 'Мотор вскипел, пусть стынет') : d.has('burned') ? 'Сторожа не уезжают' : !has.has('key') ? 'Заперта. Ключи у неё' : !d.has('water') ? 'Без воды мотор не довезёт' : !has.has('papers') && !d.has('pact') ? 'Бумаги остались в доме, а покупатели уже в пути' : ''; add('car', CAR.x - 0.85, 0.95, CAR.z + 0.1, why || 'Завести и уехать', !why, () => { sfx('car', 1); this.finish(d.has('pact') ? 'tale' : 'sold') }, 1.6, 0.4)
    if (d.has('buyers') && !d.has('burned')) add('buyers', 72.1, 1.1, 22, has.has('papers') ? 'Отдать бумаги покупателям' : 'Покупатели ждут бумаги', has.has('papers'), () => this.finish('sold'), undefined, 0.5)
  }
  /** можно ли сидеть и не следить: рядом никого и никто не ломает */
  get calm() { return this.stage !== 'noon' && this.her.st !== 'hunt' && this.her.st !== 'tear' && !this.sunny && this.clock < 19.99 && (this.stage === 'after' || this.clock < 11.4) }
  private pick(): Point | null { return aim(this.p, this.points(), this.w, 1.9, this.floor) }
  look(): Target | null { if (this.caught || this.end) return null; const q = this.pick(); return q ? { label: q.label, ok: q.ok, hold: !!q.hold } : null }
  act(): Read | void { if (this.caught || this.end) return; const q = this.pick(); if (!q) return; if (!q.ok) { this.ev.push({ t: 'sfx', s: 'nope', n: 0.5 }); return } if (!q.hold) return q.go!() }
  sitting = false
  private hands(dt: number, use: boolean) {
    this.sitting = false; if (!use || this.talk) { this.prog = 0; this.busy = ''; return } const q = this.pick(); if (!q?.ok || !q.hold) { this.prog = 0; this.busy = ''; return } if (q.id === 'sit') { this.sitting = true; this.busy = q.id; return } if (this.busy !== q.id) { this.busy = q.id; this.prog = 0; const s = q.id[0] === 'w' && this.stage === 'day' && q.id !== 'well' ? 'pry' : q.id[0] === 'w' && q.id !== 'well' ? 'hammer' : q.id === 'pump' ? 'cord' : q.id.startsWith('dig') ? 'rummage' : ''; if (s) this.ev.push({ t: 'sfx', s, n: 0.9 }) }
    this.prog += dt / q.hold; if (this.prog >= 1) { this.prog = 0; this.busy = '!'; const r = q.go!(); if (r) this.ev.push({ t: 'note', n: NOTES.indexOf(r) }) }
  }
  private finish(e: string) { this.end = e; this.ev.push({ t: 'end', s: e }) }
  /** что делать сейчас, одной строкой */
  goal(): string {
    const h = this.has, d = this.done, m = [] as string[]; if (this.stage === 'day') { if (!d.has('keys')) return 'Войти в дом'; if (!h.has('crow')) m.push('найти гвоздодёр'); else m.push(`снять доски: ${this.open} из 5`); if (!h.has('papers')) m.push('найти бумаги'); if (!d.has('pump')) m.push(h.has('can') ? 'завести насос' : 'найти бензин для насоса'); return m.length ? m.join(', ') : 'Войти в дом' }
    if (this.stage === 'shut') { const n = 5 - WINS.filter(w => this.boards[w.id] === 2).length; return !n && !this.door ? 'Окна закрыты. Ждать полудня в доме' : !h.has('hammer') ? 'Молоток в кладовой. Закрыть окна до полудня' : `Закрыть окна до полудня, осталось ${n}` } if (this.stage === 'noon') return this.talk ? 'Говорить до часа' : 'Продержаться до часа'
    if (d.has('pact')) return !h.has('key') ? 'Взять ключи у порога' : d.has('water') ? 'Уехать' : 'Залить воду в радиатор и уехать'; if (d.has('burned')) return 'Дожить до заката'; if (d.has('buyers')) return h.has('papers') ? 'Отдать бумаги покупателям у ворот' : 'Найти бумаги: покупатели приехали'
    if (!h.has('key')) m.push('снять ключи с чучела'); if (!d.has('water')) m.push(d.has('pump') ? 'залить воду в машину' : 'завести насос, залить воду в машину'); if (!h.has('papers')) m.push('найти бумаги'); return (m.length ? m.join(', ') : 'Уехать') + (h.has('serp') ? `. Или заломы: ${this.knots.length}` : '')
  }
  step(dt: number, inp: Input) {
    if (this.end) return; this.time += dt; const p = this.p; if (this.caught) { this.caught += dt; if (this.caught > (this.fell ? 2.2 : 2.1)) this.wake(); return }
    // часы: утро 100 с на час, полдень 200, вечер 62. На лавке день идёт быстрее
    const c0 = this.clock; this.clock += dt / (this.clock < NOON ? 100 : this.clock < ONE ? 200 : 62) * (this.sitting ? 7 : 1); this.grace -= dt; this.cool -= dt; if (this.spot && (this.spot.t -= dt) < 0) this.spot = null; this.hours(c0)
    if ((this.sunT -= dt) <= 0) { this.sunT = 0.25; this.shine() } if ((this.gridT -= dt) <= 0) { this.gridT = 0.7; if (this.near || this.her.st === 'gone' || this.her.st === 'none') this.grid() }
    const full = this.done.has('full'), slow = (this.heat > 0.7 ? 0.84 : 1) * (inRye(p.x, p.z) && !inp.crouch ? 0.8 : 1) * (this.up ? 0.82 : 1) * (full ? 0.86 : 1), rye = inRye(p.x, p.z); if (this.sitting) inp = { ...inp, mx: 0, mf: 0 }
    p.move(dt, this.up || full ? { ...inp, run: false } : inp, this.w, n => { const s = inCellar(p.x) ? 'earth' : this.home ? 'wood' : rye ? 'rye' : 'grass'; this.ev.push({ t: 'step', s, n }); this.noise(n > 0.9 ? 12 : n > 0.5 ? (rye ? 7 : 4) : rye ? 2.6 : 1) }, slow)
    const was = this.sunny; this.sunny = this.light(p.x, p.z); if (was !== this.sunny) this.ev.push({ t: this.sunny ? 'sun' : 'shade' }); const hot = this.sunny && !this.up ? this.T.heat * (this.stage === 'noon' ? 1.5 : this.clock > 17 ? 0.7 : 1) * (p.running ? 1.7 : 1) : this.up && this.sunny ? this.T.heat * 0.3 : this.home || inCellar(p.x) ? -1 / 25 : -1 / 45; const h0 = this.heat; this.heat = Math.max(0, this.heat + hot * dt); if (this.time < 110) this.heat = Math.min(0.8, this.heat); if (h0 < 0.7 && this.heat >= 0.7) this.msg('Голова гудит, ноги ватные. В тень или воды.'); if (this.heat >= 1) { this.faint(); return }
    this.flood = this.open === 5 && this.stage !== 'day' && this.stage !== 'shut' ? this.flood + dt * (this.sitting ? 3 : 1) : 0; if (this.flood > 0 && this.flood - dt * 3 <= 0) this.msg('Все пять окон открыты. Свет идёт по дому. В погреб или к молотку.'); if (this.flood > (this.stage === 'noon' ? 24 : 50) && (inCellar(p.x) || this.home)) { this.her.x = p.x + 0.7; this.her.z = p.z; this.grab(); return }
    this.chat(dt); this.hands(dt, inp.use); if (this.end) return; this.mind(dt); if (this.stage === 'day') this.turnAround()
  }
  private hours(c0: number) {
    const c = this.clock, at = (h: number) => c0 < h && c >= h; if (at(11.4)) { this.msg('Тени садятся. До полудня минуты.'); this.shut('Тени садятся на глазах. Закрыть окна, запереть дверь.') } if (at(NOON)) { this.stage = 'noon'; this.up = false; this.grace = 7; for (const w of WINS) this.openT[w.id] = this.time; this.ev.push({ t: 'bell' }, { t: 'say', s: 'noon', n: 0.9 }, { t: 'save' }); this.msg(this.home || inCellar(this.p.x) ? 'Полдень. Тени нет нигде. Она пойдёт по окнам.' : 'Полдень. Тени нет нигде. В дом!'); if (this.her.st === 'none') { this.done.add('met'); this.goneFor(3) } }
    if (at(ONE)) { this.stage = 'after'; this.rects = []; this.flood = 0; this.nextTear = c + this.T.gap; this.her.win = null; this.done.add('keys'); const won = this.talk && this.told >= 10; this.talk = null; if (won) { this.done.add('pact'); this.her.st = 'pact'; this.her.t = 6; this.say('pact'); this.msg('За дверью звякнуло. Она положила ключи на порог.') } else { this.say('keys'); this.msg('Час дня, тень вернулась. Гвоздь в сенях пустой: ключи блестят на чучеле, посреди ржи.') } this.ev.push({ t: 'one' }, { t: 'save' }) }
    if (at(19)) { this.done.add('buyers'); this.ev.push({ t: 'sfx', s: 'horn', x: 72, y: 1, z: 22, n: 1.4 }, { t: 'buyers' }, { t: 'save' }); if (!this.done.has('burned')) this.msg('У ворот сигналят. Покупатели приехали.') } if (c >= 20) this.finish(this.done.has('burned') ? 'keeper' : this.done.has('pact') ? 'tale' : 'sold')
  }
  /** третье открытое окно: она в доме */
  private turnAround() { if (this.open < 3 || !this.home || this.sunny || this.her.st === 'hunt') return; if (!this.rise(2.6, 7.5, true, true)) return; this.her.st = 'stare'; this.her.t = 7; this.grace = 5; this.say('thanks'); this.ev.push({ t: 'sting' }); this.shut('Она в доме. Доски держали её снаружи, а не деда внутри.') }
  muff(x: number, z: number) { const p = this.p; if (inCellar(p.x)) return 0.85; const a = inside(p.x, p.z), b = inside(x, z); return a === b ? 0 : this.w.sight(p.x, p.z, x, z, 1.3) ? 0.15 : 0.6 }
}
export { CELLAR, ROOMS, POPLARS, CART }
