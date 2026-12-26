/** Льдина: клетки по метру. Лёд бывает толстый, тонкий, треснувший, сверху снег или чисто. Вода между ними ломает путь, и мы следим, чтобы путь был всегда */
import { hyp, Rng, type Spot, type Wall, World } from '../../../../shared/horror/world'
export const N = 96, C = N / 2
export const WATER = 0, ICE = 1, THIN = 2, CRACKED = 3, PLANK = 4
/** имя хозяина, лицо 0..2 */
export const MEN: [string, number][] = [['Ваша палатка', -1], ['Лёха', 1], ['Штаб', -1], ['Гена', 0], ['Вера', 2], ['Рамиль', 1], ['Палыч', 0], ['Коля', 0]]
export interface Tent extends Spot { i: number; /** четверть оборота: куда смотрит вход */ rot: number }
export interface Hole extends Spot { tent: number }
export interface Flag extends Spot { up: number }
export const HALF = 1.9
/** из палатки в мир. Местный вход на +z, рыбак сидит спиной к нему */
export function local(t: Tent, x: number, z: number): Spot { const c = [1, 0, -1, 0][t.rot], s = [0, 1, 0, -1][t.rot]; return { x: t.x + x * c + z * s, z: t.z - x * s + z * c } }
export const tentYaw = (t: Tent) => t.rot * Math.PI / 2
/** что стоит в палатке: место и размеры */
export const IN = { man: [0, -0.35], hole: [0, -1.15], stove: [-1.4, 0.95], box: [1.4, 0.9], bag: [1.45, -0.75], bed: [-1.35, -0.75], door: [0, 2.7], cut: [0, -1.15] } as const
export const cell = (x: number, z: number) => Math.max(0, Math.min(N - 1, Math.floor(z))) * N + Math.max(0, Math.min(N - 1, Math.floor(x)))
/** плавный шум 0..1 */
export function noise(seed: number, size: number) { const r = new Rng(seed), M = 40, g = Float32Array.from({ length: M * M }, () => r.next()), at = (i: number, j: number) => g[((j % M + M) % M) * M + (i % M + M) % M]; return (x: number, z: number) => { let v = 0, a = 0.6, k = 1 / size; for (let o = 0; o < 2; o++) { const X = x * k + o * 7.3, Z = z * k + o * 3.1, i = Math.floor(X), j = Math.floor(Z), u = X - i, w = Z - j, U = u * u * (3 - 2 * u), W = w * w * (3 - 2 * w); v += a * ((at(i, j) * (1 - U) + at(i + 1, j) * U) * (1 - W) + (at(i, j + 1) * (1 - U) + at(i + 1, j + 1) * U) * W); a = 0.4; k *= 2.3 } return v } }
/** мир, в котором вода не держит */
class Floor extends World {
  constructor(walls: Wall[], private m: Floe) { super(N, N, walls, 0.3, 0.5) }
  fits(x: number, z: number, r: number) { return (!this.m || this.m.kind[cell(x, z)] !== WATER) && super.fits(x, z, r) }
  dry(x: number, z: number, r: number) { return super.fits(x, z, r) }
}
export class Floe {
  kind = new Uint8Array(N * N); snow = new Uint8Array(N * N); solid = new Uint8Array(N * N); /** берег льдины на старте */ land = new Uint8Array(N * N); /** клетки палаток: сюда не бьют */ home = new Uint8Array(N * N)
  tents: Tent[] = []; holes: Hole[] = []; flags: Flag[] = []; ridges: (Spot & { k: number; yaw: number; s: number })[] = []; crates: Spot[] = []; lamp: Spot = { x: 0, z: 0 }; sled: Spot = { x: 0, z: 0 }; buran: Spot = { x: 0, z: 0 }; body: Spot & { yaw: number } = { x: 0, z: 0, yaw: 0 }; exit: Spot = { x: 0, z: 0 }; /** куда плывём */ way = 0; boat: Spot = { x: 0, z: 0 }; walls: Wall[] = []; w!: Floor; /** растёт при каждой перемене, по нему вид перестраивает лёд */ rev = 1; dirty = new Set<number>()
  constructor(public seed: number) { for (let k = 0; k < 60; k++) if (this.make(new Rng(seed * 61 + k * 7919 + 5))) return; throw new Error('льдина не вышла ' + seed) }
  set(k: number, kind: number, snow = 0) { if (this.kind[k] === kind && this.snow[k] === snow) return; const wet = this.kind[k] === WATER || kind === WATER; this.kind[k] = kind; this.snow[k] = snow; this.dirty.add(k); this.rev++; if (wet) this.w?.touch() }
  at(x: number, z: number) { return this.kind[cell(x, z)] }
  /** видно ли снизу того, кто стоит здесь */
  clear(x: number, z: number) { const k = cell(x, z); return this.kind[k] !== WATER && !this.snow[k] && !this.home[k] }
  tent(x: number, z: number) { return this.tents.find(t => Math.abs(t.x - x) < HALF && Math.abs(t.z - z) < HALF) ?? null }
  private make(r: Rng) {
    const { kind, snow, land, home } = this; for (const a of [kind, snow, land, home, this.solid]) a.fill(0); this.tents = []; this.holes = []; this.flags = []; this.ridges = []; this.crates = []; this.walls = []
    const edge = noise(r.int(1e9), 9), drift = noise(r.int(1e9), 7.5), weak = noise(r.int(1e9), 5), rad = (x: number, z: number) => { const a = Math.atan2(z - C, x - C); return 38.5 + 8 * edge(20 + Math.cos(a) * 14, 20 + Math.sin(a) * 14) }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i + 0.5, z = j + 0.5, k = j * N + i, d = hyp(x - C, z - C); if (d > rad(x, z)) continue; land[k] = 1; snow[k] = drift(x, z) > 0.505 ? 1 : 0; kind[k] = !snow[k] && weak(x, z) > 0.62 ? THIN : ICE }
    // палатки: своя у одного края, выход у другого
    const a0 = r.next() * Math.PI * 2; this.way = a0 + Math.PI + (r.next() - 0.5) * 1.3; const place = (x: number, z: number) => { const t: Tent = { x: Math.round(x), z: Math.round(z), i: this.tents.length, rot: 0 }, dx = C - t.x + (r.next() - 0.5) * 20, dz = C - t.z + (r.next() - 0.5) * 20; t.rot = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 1 : 3) : dz > 0 ? 0 : 2; this.tents.push(t) }, far = (x: number, z: number, m: number) => this.tents.every(t => hyp(t.x - x, t.z - z) > m)
    place(C + Math.cos(a0) * 27, C + Math.sin(a0) * 27); const T0 = this.tents[0]
    { let ok = false; for (let k = 0; k < 80 && !ok; k++) { const a = r.next() * 6.283, d = 20 + r.next() * 4, x = T0.x + Math.cos(a) * d, z = T0.z + Math.sin(a) * d; if (hyp(x - C, z - C) < 30) { place(x, z); ok = true } } if (!ok) return false }
    this.buran = { x: 0, z: 0 }; for (let k = 0; k < 200 && !this.buran.x; k++) { const x = C + (r.next() - 0.5) * 26, z = C + (r.next() - 0.5) * 26; if (far(x, z, 13)) this.buran = { x: Math.round(x), z: Math.round(z) } } if (!this.buran.x) return false
    for (let k = 0; k < 900 && this.tents.length < 8; k++) { const a = r.next() * 6.283, d = Math.sqrt(r.next()) * 32, x = C + Math.cos(a) * d, z = C + Math.sin(a) * d; if (far(x, z, 16) && hyp(x - this.buran.x, z - this.buran.z) > 13) place(x, z) } if (this.tents.length < 8) return false
    for (const t of this.tents) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const k = cell(t.x + i + 0.01, t.z + j + 0.01), d = hyp(i + 0.5, j + 0.5); if (d < 4.4) { kind[k] = ICE; snow[k] = 1; land[k] = 1 } if (Math.abs(i + 0.5) < 2 && Math.abs(j + 0.5) < 2) home[k] = 1 }
    // чистое окно вокруг снегохода и поляна с лампой перед своей палаткой
    const patch = (p: Spot, R: number, f: (d: number, k: number) => void) => { for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R); i <= R; i++) { const x = p.x + i, z = p.z + j, d = hyp(i, j); if (d <= R && x > 1 && z > 1 && x < N - 1 && z < N - 1) f(d, cell(x, z)) } }
    patch(this.buran, 5.6, (_d, k) => { if (!home[k]) { kind[k] = ICE; snow[k] = 0; land[k] = 1 } }); const lp = local(T0, 0.5, 11); this.lamp = { x: Math.floor(lp.x) + 0.5, z: Math.floor(lp.z) + 0.5 }; patch(this.lamp, 5, (d, k) => { kind[k] = ICE; land[k] = 1; snow[k] = d > 3.6 ? 1 : 0 }); for (let i = 2; i < 7; i++) for (const s of [-1, 0, 1]) { const q = local(T0, s, i); kind[cell(q.x, q.z)] = ICE; snow[cell(q.x, q.z)] = 1; land[cell(q.x, q.z)] = 1 }
    // разводья: две ломаные полосы воды с перемычками
    for (let n = 0; n < 3; n++) { let a = r.next() * 6.283, x = C + (r.next() - 0.5) * 30, z = C + (r.next() - 0.5) * 30; const L = 16 + r.int(12); for (let i = 0; i < L; i++) { const k = cell(x, z); if (far(x, z, 5.5) && hyp(x - this.buran.x, z - this.buran.z) > 6.5 && hyp(x - this.lamp.x, z - this.lamp.z) > 6 && land[k]) { kind[k] = WATER; snow[k] = 0; const q = cell(x + Math.cos(a + 1.57), z + Math.sin(a + 1.57)); if (land[q] && far(x, z, 6.5)) { kind[q] = WATER; snow[q] = 0 } } a += (r.next() - 0.5) * 0.7; x += Math.cos(a) * 0.9; z += Math.sin(a) * 0.9; if (hyp(x - C, z - C) > 36) break } }
    // край, у которого встанет катер
    let d = 0; for (let q = 20; q < 47; q += 0.5) if (kind[cell(C + Math.cos(this.way) * q, C + Math.sin(this.way) * q)] !== WATER) d = q; const E = this.exit = { x: Math.floor(C + Math.cos(this.way) * (d - 0.8)) + 0.5, z: Math.floor(C + Math.sin(this.way) * (d - 0.8)) + 0.5 }; if (!far(E.x, E.z, 5.5) || hyp(E.x - T0.x, E.z - T0.z) < 38) return false; patch(E, 2.2, (_q, k) => { if (land[k] && kind[k]) kind[k] = ICE }); this.boat = { x: C + Math.cos(this.way) * (d + 2.1), z: C + Math.sin(this.way) * (d + 2.1) }
    // стены палаток и вещи в них
    const W = this.walls, rect = (t: Tent, x0: number, z0: number, x1: number, z1: number, h: number) => { const a = local(t, x0, z0), b = local(t, x1, z1); W.push({ x0: Math.min(a.x, b.x), z0: Math.min(a.z, b.z), x1: Math.max(a.x, b.x), z1: Math.max(a.z, b.z), h }) }
    for (const t of this.tents) { const H = HALF; rect(t, -H, -H, H, -H + 0.08, 2.1); rect(t, -H, -H, -H + 0.08, H, 2.1); rect(t, H - 0.08, -H, H, H, 2.1); rect(t, -H, H - 0.08, -0.6, H, 2.1); rect(t, 0.6, H - 0.08, H, H, 2.1); rect(t, IN.stove[0] - 0.25, IN.stove[1] - 0.25, IN.stove[0] + 0.25, IN.stove[1] + 0.25, 0.7); rect(t, IN.box[0] - 0.28, IN.box[1] - 0.22, IN.box[0] + 0.28, IN.box[1] + 0.22, 0.4); rect(t, -0.2, -0.55, 0.2, -0.1, 0.5); const h = local(t, IN.hole[0], IN.hole[1]); this.holes.push({ ...h, tent: t.i }) }
    { const b = this.buran; W.push({ x0: b.x - 0.45, z0: b.z - 1.35, x1: b.x + 0.45, z1: b.z + 1.35, h: 0.9 }) }
    const open = (m: number, f: (x: number, z: number, k: number) => boolean): Spot | null => { for (let i = 0; i < 400; i++) { const x = Math.floor(C + (r.next() - 0.5) * 76) + 0.5, z = Math.floor(C + (r.next() - 0.5) * 76) + 0.5, k = cell(x, z); if (kind[k] === ICE && far(x, z, m) && hyp(x - this.buran.x, z - this.buran.z) > 6 && hyp(x - this.lamp.x, z - this.lamp.z) > 5.5 && hyp(x - E.x, z - E.z) > 4 && f(x, z, k)) return { x, z } } return null }
    for (let i = 0; i < 26; i++) { const p = open(5, (x, z, k) => !!snow[k] && this.ridges.every(q => hyp(q.x - x, q.z - z) > 3)); if (!p) continue; const s = 0.8 + r.next() * 0.6; this.ridges.push({ ...p, k: r.int(3), yaw: r.next() * 6.283, s }); W.push({ x0: p.x - 0.55 * s, z0: p.z - 0.55 * s, x1: p.x + 0.55 * s, z1: p.z + 0.55 * s, h: 1.1 * s }) }
    for (let i = 0; i < 15; i++) { const p = open(5.5, (x, z) => this.flags.every(q => hyp(q.x - x, q.z - z) > 9)); if (!p) continue; this.flags.push({ ...p, up: 0 }); this.holes.push({ ...p, tent: -1 }) } if (this.flags.length < 8) return false
    for (let i = 0; i < 4; i++) { const p = open(6, (x, z, k) => !!snow[k] && this.crates.every(q => hyp(q.x - x, q.z - z) > 14)); if (!p) return false; this.crates.push(p); W.push({ x0: p.x - 0.28, z0: p.z - 0.22, x1: p.x + 0.28, z1: p.z + 0.22, h: 0.4 }) }
    { const p = open(5, (x, z, k) => !!snow[k] && hyp(x - this.tents[2].x, z - this.tents[2].z) < 14), q = open(4.6, (x, z, k) => !!snow[k] && hyp(x - this.tents[1].x, z - this.tents[1].z) < 14); if (!p || !q) return false; this.body = { ...p, yaw: r.next() * 6.283 }; this.sled = q }
    this.w = new Floor(W, this); for (let k = 0; k < N * N; k++) this.solid[k] = this.w.dry(k % N + 0.5, Math.floor(k / N) + 0.5, 0.35) ? 0 : 1; for (const t of this.tents) for (const x of [-0.5, 0.5]) for (const z of [0.5, 1.5, 2.5]) { const q = local(t, x, z); this.solid[cell(q.x, q.z)] = 0 } const s = local(T0, 0.9, 0.2), g = this.goals(); this.keep(s, g); for (const q of g) if (!this.w.path(s.x, s.z, q.x, q.z)) return false
    this.rev++; this.dirty.clear(); return true
  }
  /** куда всегда должна быть дорога */
  goals(): Spot[] { return [...this.tents.map(t => local(t, 0, 2.7)), this.exit, { x: this.buran.x - 1.5, z: this.buran.z }, { x: this.body.x + 1, z: this.body.z }] }
  /** ломаем лёд кругом. Возвращаем сломанные клетки */
  smash(x: number, z: number, R: number, keepSnow: () => boolean): number[] {
    const out: number[] = []; for (let j = Math.floor(z - R - 2); j <= z + R + 2; j++) for (let i = Math.floor(x - R - 2); i <= x + R + 2; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const k = j * N + i, d = hyp(i + 0.5 - x, j + 0.5 - z); if (this.kind[k] === WATER || this.home[k]) continue; if (d < R || (d < R + 0.8 && this.kind[k] >= THIN)) { this.set(k, WATER); out.push(k) } else if (d < R + 1.5) this.set(k, this.kind[k] === PLANK ? PLANK : CRACKED, this.snow[k] && keepSnow() ? 1 : 0) } return out
  }
  /** если до чего-то больше не дойти, оставляем на воде обломки льда */
  keep(from: Spot, goals = this.goals()) {
    const M = N * N, a = cell(from.x, from.z), d = new Float32Array(M).fill(1e9), prev = new Int32Array(M).fill(-1), buckets: number[][] = [[a]]; d[a] = 0
    for (let c = 0; c < buckets.length; c++) for (let q = buckets[c] ?? [], h = 0; h < q.length; h++) { const k = q[h]; if (d[k] !== c) continue; const i = k % N, j = (k - i) / N; for (const [u, v] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (u < 1 || v < 1 || u >= N - 1 || v >= N - 1) continue; const n = v * N + u; if (this.solid[n] && !goals.some(g => cell(g.x, g.z) === n)) continue; const e = c + (this.kind[n] === WATER ? 1 : 0); if (e < d[n]) { d[n] = e; prev[n] = k; (buckets[e] ??= []).push(n) } } }
    const fix: number[] = []; for (const g of goals) for (let k = cell(g.x, g.z); k >= 0 && k !== a; k = prev[k]) if (this.kind[k] === WATER) { this.set(k, CRACKED); fix.push(k) } return fix
  }
  /** ближайшая твёрдая клетка: сюда вылезают из воды */
  shore(x: number, z: number): Spot { let best: Spot = { x, z }, bd = 1e9; for (let k = 0; k < N * N; k++) if (this.kind[k] !== WATER && !this.solid[k]) { const q = { x: k % N + 0.5, z: Math.floor(k / N) + 0.5 }, d = hyp(q.x - x, q.z - z); if (d < bd) { bd = d; best = q } } return best }
}
