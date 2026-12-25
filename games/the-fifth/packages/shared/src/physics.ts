/** Движение кругов по плоскости XZ, лучи обзора, проходимость. Общая математика клиента и сервера. */
import { GATE, H, MAP, PIER, PROP, WATER, propRect, type Rect } from './map'
export type Solid = Rect & { see: boolean, door?: number, win?: number, gate?: boolean }
type Tree = { x: number, z: number, r: number }
/** Живое состояние преград: открытые двери, ворота. */
export type Doors = { open: (door: number) => boolean, gate: boolean }
const S = 4, NX = 31, NZ = 25
const grid: Solid[][] = Array.from({ length: NX * NZ }, () => []), tgrid: Tree[][] = Array.from({ length: NX * NZ }, () => [])
export const solids: Solid[] = [
  ...MAP.walls.map(w => ({ x0: w.x0, x1: w.x1, z0: w.z0, z1: w.z1, see: true })), ...MAP.doors.map(d => ({ x0: d.x0, x1: d.x1, z0: d.z0, z1: d.z1, see: true, door: d.id })), ...MAP.windows.map(d => ({ x0: d.x0, x1: d.x1, z0: d.z0, z1: d.z1, see: false, win: d.id })),
  ...MAP.props.filter(p => PROP[p.kind].solid).map(p => ({ ...propRect(p), see: !!PROP[p.kind].see })), { ...GATE, see: false, gate: true },
]
const cell = (x: number, z: number) => Math.max(0, Math.min(NX - 1, Math.floor(x / S))) + NX * Math.max(0, Math.min(NZ - 1, Math.floor(z / S)))
for (const s of solids) for (let i = Math.floor(s.x0 / S - 0.2); i <= Math.floor(s.x1 / S + 0.2); i++) for (let j = Math.floor(s.z0 / S - 0.2); j <= Math.floor(s.z1 / S + 0.2); j++) if (i >= 0 && i < NX && j >= 0 && j < NZ) grid[i + NX * j]!.push(s)
for (const t of MAP.trees) for (let i = Math.floor((t.x - 1) / S); i <= Math.floor((t.x + 1) / S); i++) for (let j = Math.floor((t.z - 1) / S); j <= Math.floor((t.z + 1) / S); j++) if (i >= 0 && i < NX && j >= 0 && j < NZ) tgrid[i + NX * j]!.push(t)
export const passes = (s: Solid, d: Doors) => (s.door !== undefined && d.open(s.door)) || (s.gate === true && d.gate)

/** Выталкивает круг из всех преград. Возвращает true, если что-то задело. */
export function resolve(p: { x: number, z: number }, r: number, d: Doors): boolean {
  let hit = false
  for (let k = 0; k < 4; k++) {
    let moved = false; const c = cell(p.x, p.z)
    for (const s of grid[c]!) {
      if (passes(s, d)) continue; const nx = Math.max(s.x0, Math.min(s.x1, p.x)), nz = Math.max(s.z0, Math.min(s.z1, p.z)); let dx = p.x - nx, dz = p.z - nz, q = dx * dx + dz * dz
      if (q >= r * r) continue
      if (q < 1e-9) { const a = p.x - s.x0, b = s.x1 - p.x, e = p.z - s.z0, f = s.z1 - p.z, m = Math.min(a, b, e, f); if (m === a) p.x = s.x0 - r; else if (m === b) p.x = s.x1 + r; else if (m === e) p.z = s.z0 - r; else p.z = s.z1 + r }
      else { q = Math.sqrt(q); dx /= q; dz /= q; p.x = nx + dx * (r + 1e-4); p.z = nz + dz * (r + 1e-4) }
      moved = hit = true
    }
    for (const t of tgrid[c]!) { const dx = p.x - t.x, dz = p.z - t.z, q = Math.hypot(dx, dz), m = r + t.r; if (q < m) { p.x = t.x + (q ? dx / q : 1) * (m + 1e-4); p.z = t.z + (q ? dz / q : 0) * (m + 1e-4); moved = hit = true } }
    if (bounds(p, r, d)) moved = hit = true
    if (!moved) break
  }
  return hit
}
function bounds(p: { x: number, z: number }, r: number, d: Doors) {
  const x = p.x, z = p.z; p.z = Math.max(r, Math.min(H - r, p.z)); const gap = d.gate && p.z > GATE.z0 + r && p.z < GATE.z1 - r; if (!gap) p.x = Math.max(r, p.x); else p.x = Math.max(-3, p.x)
  const pier = p.z > PIER.z0 + r - 0.02 && p.z < PIER.z1 - r + 0.02
  if (p.x > WATER - r && !pier) { if (x > WATER && p.z > PIER.z0 - 1 && p.z < PIER.z1 + 1) p.z = Math.max(PIER.z0 + r, Math.min(PIER.z1 - r, p.z)); else p.x = WATER - r }
  p.x = Math.min(PIER.x1 - r, p.x); return p.x !== x || p.z !== z
}
/** Сдвигает круг на вектор с подшагами, чтобы рывок не пролетал сквозь стены. */
export function slide(p: { x: number, z: number }, dx: number, dz: number, r: number, d: Doors): boolean { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15)); let hit = false; for (let i = 0; i < n; i++) { p.x += dx / n; p.z += dz / n; if (resolve(p, r, d)) hit = true } return hit }

function cross(s: Rect, x: number, z: number, dx: number, dz: number): number { // доля отрезка до входа в прямоугольник или 2
  let t0 = 0, t1 = 1; for (const [o, v, a, b] of [[x, dx, s.x0, s.x1], [z, dz, s.z0, s.z1]] as const) { if (Math.abs(v) < 1e-9) { if (o < a || o > b) return 2; continue } let p = (a - o) / v, q = (b - o) / v; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) return 2 } return t0 }
/** Доля пути луча до первой преграды для глаз (1, если путь чист). skip: дверь, которую не учитываем. */
export function ray(x: number, z: number, tx: number, tz: number, d: Doors, skip = -1, body = false): number {
  const dx = tx - x, dz = tz - z; let best = 1, i = Math.floor(x / S), j = Math.floor(z / S); const ei = Math.floor(tx / S), ej = Math.floor(tz / S), si = Math.sign(dx), sj = Math.sign(dz)
  let mx = si ? ((si > 0 ? i + 1 : i) * S - x) / dx : 9, mz = sj ? ((sj > 0 ? j + 1 : j) * S - z) / dz : 9; const ax = si ? S / Math.abs(dx) : 9, az = sj ? S / Math.abs(dz) : 9
  for (let k = 0; k < 80; k++) {
    if (i >= 0 && i < NX && j >= 0 && j < NZ) for (const s of grid[i + NX * j]!) { if ((!s.see && !(body && (s.win !== undefined || s.gate))) || (s.door !== undefined && s.door === skip) || passes(s, d)) continue; const t = cross(s, x, z, dx, dz); if (t < best) best = t }
    if ((i === ei && j === ej) || Math.min(mx, mz) > best) break; if (mx < mz) { mx += ax; i += si } else { mz += az; j += sj }
  }
  return best
}
export const sees = (x: number, z: number, tx: number, tz: number, d: Doors, skip = -1) => ray(x, z, tx, tz, d, skip) >= 0.999
/** Видна ли фигура: центр или один из краёв. */
export function seesBody(x: number, z: number, tx: number, tz: number, d: Doors, r = 0.28) { if (sees(x, z, tx, tz, d)) return true; const q = Math.hypot(tx - x, tz - z) || 1, ox = -(tz - z) / q * r, oz = (tx - x) / q * r; return sees(x, z, tx + ox, tz + oz, d) || sees(x, z, tx - ox, tz - oz, d) }
/** Достаёт ли рука или удар: стены и окна мешают. */
export const reaches = (x: number, z: number, tx: number, tz: number, d: Doors, skip = -1) => ray(x, z, tx, tz, d, skip, true) >= 0.999

// Сетка проходимости с шагом 0,5 м: все двери открываются, окна не считаются путём
export const G = 0.5, GX = 232, GZ = 192
let walk: Uint8Array | null = null
export function walkable() { if (walk) return walk; walk = new Uint8Array(GX * GZ); const free: Doors = { open: () => true, gate: false }; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const p = { x: (i + 0.5) * G, z: (j + 0.5) * G }, x = p.x, z = p.z; resolve(p, 0.36, free); walk[i + GX * j] = Math.hypot(p.x - x, p.z - z) < 0.12 ? 1 : 0 } return walk }
export const cellOf = (x: number, z: number) => Math.max(0, Math.min(GX - 1, Math.floor(x / G))) + GX * Math.max(0, Math.min(GZ - 1, Math.floor(z / G)))
/** Расстояния пешком от точки до всех клеток, м. -1: не дойти. */
export function flood(x: number, z: number): Float32Array {
  const w = walkable(), out = new Float32Array(GX * GZ).fill(-1), q: number[] = [], c = near(x, z); if (c < 0) return out; out[c] = 0; q.push(c)
  for (let h = 0; h < q.length; h++) { const n = q[h]!, i = n % GX; for (const [m, ok] of [[n - 1, i > 0], [n + 1, i < GX - 1], [n - GX, n >= GX], [n + GX, n < GX * (GZ - 1)]] as const) if (ok && w[m] && out[m]! < 0) { out[m] = out[n]! + G; q.push(m) } }
  return out
}
/** Ближайшая проходимая клетка в пределах reach. */
export function near(x: number, z: number, reach = 1.6): number { const w = walkable(), n = Math.ceil(reach / G), ci = Math.floor(x / G), cj = Math.floor(z / G); let best = -1, bd = reach; for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) { if (i < 0 || j < 0 || i >= GX || j >= GZ || !w[i + GX * j]) continue; const d = Math.hypot((i + 0.5) * G - x, (j + 0.5) * G - z); if (d < bd) { bd = d; best = i + GX * j } } return best }
export const cellPos = (c: number) => ({ x: (c % GX + 0.5) * G, z: (Math.floor(c / GX) + 0.5) * G })
