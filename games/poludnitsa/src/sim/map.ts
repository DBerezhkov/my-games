/** Хутор. Восток +x, юг +z, метры. Дом посередине, рожь с трёх сторон, дорога на востоке */
import type { Wall } from '../../../../shared/horror/world'
import type { Box, Caster } from './sun'
export const W = 84, D = 70, YARD = 76
export const HOUSE = { x0: 30, z0: 24, x1: 42, z1: 32, h: 2.8, top: 5.3 }, T = 0.3
export const DOOR = { x: 35.35, z: 24.15, w: 1.1 }
export type WinId = 'ke' | 's1' | 's2' | 'bs' | 'bw'
/** окно: середина проёма, куда смотрит наружу, комната */
export interface Win { id: WinId; x: number; z: number; nx: number; nz: number; name: string; room: Rect }
export interface Rect { x0: number; z0: number; x1: number; z1: number }
const K: Rect = { x0: 37.08, z0: 24.3, x1: 41.7, z1: 27.92 }, P: Rect = { x0: 34.48, z0: 28.08, x1: 41.7, z1: 31.7 }, B: Rect = { x0: 30.3, z0: 28.08, x1: 34.32, z1: 31.7 }
export const ROOMS = { kitchen: K, parlor: P, bed: B, store: { x0: 30.3, z0: 24.3, x1: 33.52, z1: 27.92 }, hall: { x0: 33.68, z0: 24.3, x1: 36.92, z1: 27.92 } }
export const WINS: Win[] = [{ id: 'ke', x: 41.85, z: 25.6, nx: 1, nz: 0, name: 'на кухне', room: K }, { id: 's1', x: 36.4, z: 31.85, nx: 0, nz: 1, name: 'в горнице у двери', room: P }, { id: 's2', x: 39.9, z: 31.85, nx: 0, nz: 1, name: 'в горнице у икон', room: P }, { id: 'bs', x: 32.1, z: 31.85, nx: 0, nz: 1, name: 'в спальне на юг', room: B }, { id: 'bw', x: 30.15, z: 29.9, nx: -1, nz: 0, name: 'в спальне на запад', room: B }]
export const WW = 1.1, SILL = 0.9, LINT = 2.05
export const inside = (x: number, z: number) => x > HOUSE.x0 && x < HOUSE.x1 && z > HOUSE.z0 && z < HOUSE.z1
export const within = (r: Rect, x: number, z: number, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m
/** погреб лежит в стороне от карты: спуск переносит */
export const CELLAR: Rect = { x0: 78.6, z0: 5, x1: 82.4, z1: 8.4 }, HATCH = { x: 31.3, z: 25.3 }, LADDER = { x: 79.1, z: 5.5 }, DEEP = -20
export const inCellar = (x: number) => x > 77
export const BARN = { x0: 12, z0: 33, x1: 21, z1: 41, h: 3, top: 5.2 }
export const MILL = { x: 48, z: 57 }, SCARE = { x: 58.6, z: 51.4 }, WELL = { x: 24.5, z: 21.5 }, PUMP = { x: 25.9, z: 20.4 }, CAR = { x: 70.4, z: 28.4 }, GATE = { x: 63, z0: 26.4, z1: 29.8 }, START = { x: 68.6, z: 30.2 }
export const POPLARS = [12, 16.2, 20.4, 24.6, 31.8, 36, 40.2, 44.4].map((z, i) => ({ x: 61.4 + (i % 3) * 0.2, z, h: 8.6 + (i * 7 % 4) * 0.35, r: 1.45 }))
export const APPLES = [[27, 36.6], [32.2, 36.2], [37.6, 36.8], [43.2, 36.2], [25, 42.4], [30.4, 42.2], [36, 42], [41.6, 42.6], [47.4, 40.4], [55.6, 40.6]].map(([x, z], i) => ({ x, z, r: 1.75 + (i * 5 % 3) * 0.15 }))
export const STACKS = [[47.2, 20.2], [52.4, 32.6], [19.6, 16], [10.6, 24.6], [51, 45], [55.2, 25.4]].map(([x, z]) => ({ x, z, r: 1.6, h: 3 }))
export const CART = { x: 34.2, z: 17.4 }, PRIVY = { x: 45.6, z: 12.6 }
/** где завивается рожь: из этих мест выбираются по зерну */
export const KNOTS = [[15, 53], [24.5, 60], [33, 52], [38.5, 62], [55, 63.6], [5, 33], [28, 6.5], [51, 6.6]].map(([x, z]) => ({ x, z }))
export const RYE: Rect[] = [{ x0: 2, z0: 47, x1: 61, z1: 67 }, { x0: 2, z0: 12, x1: 8, z1: 47 }, { x0: 2, z0: 2.4, x1: 58, z1: 10.4 }]
const bare = [{ ...MILL, r: 3.4 }, { ...SCARE, r: 1.2 }]
export const inRye = (x: number, z: number) => RYE.some(r => within(r, x, z)) && !bare.some(b => Math.hypot(b.x - x, b.z - z) < b.r)
// ---------- что стоит на месте: имя вещи, поворот, размер по осям и высота для столкновений
export interface Prop { n: string; x: number; z: number; yaw?: number; w: number; d: number; h: number; y?: number; free?: boolean; scale?: number }
const Q = Math.PI / 2
export const PROPS: Prop[] = [
  { n: 'stove', x: 37.98, z: 27.1, yaw: Math.PI, w: 1.8, d: 1.62, h: 2.2 }, { n: 'ktable', x: 41.25, z: 27.3, yaw: -Q, w: 0.7, d: 1.1, h: 0.8 }, { n: 'kshelf', x: 39.6, z: 24.5, w: 1.5, d: 0.36, h: 1.7 }, { n: 'kstool', x: 40.5, z: 27.45, w: 0.36, d: 0.36, h: 0.46 },
  { n: 'table', x: 38.2, z: 29.9, w: 1.6, d: 0.86, h: 0.78 }, { n: 'bench', x: 38.2, z: 30.65, w: 1.5, d: 0.3, h: 0.46 }, { n: 'chair', x: 36.95, z: 29.8, yaw: Q, w: 0.44, d: 0.44, h: 0.5 }, { n: 'buffet', x: 37.6, z: 28.36, w: 1.3, d: 0.5, h: 1.9 }, { n: 'wheel', x: 35.1, z: 31.1, yaw: 0.7, w: 0.7, d: 0.7, h: 1 }, { n: 'iconshelf', x: 41.42, z: 31.42, y: 1.55, yaw: -2.356, w: 0, d: 0, h: 0, free: true }, { n: 'clock', x: 34.5, z: 30.6, y: 1.7, yaw: Q, w: 0, d: 0, h: 0, free: true },
  { n: 'komod', x: 31.7, z: 28.36, w: 1.1, d: 0.5, h: 0.95 }, { n: 'chest', x: 30.8, z: 31.38, yaw: Math.PI, w: 0.95, d: 0.52, h: 0.6 }, { n: 'bed', x: 33.78, z: 30.7, w: 0.96, d: 1.9, h: 0.6 },
  { n: 'shelf', x: 32.2, z: 27.72, yaw: Math.PI, w: 1.5, d: 0.36, h: 1.8 }, { n: 'sacks', x: 30.75, z: 27.3, w: 0.8, d: 0.9, h: 0.7 }, { n: 'tub', x: 33.1, z: 24.75, w: 0.6, d: 0.6, h: 0.65 },
  { n: 'hallbench', x: 36.68, z: 26.9, yaw: -Q, w: 0.4, d: 1.4, h: 0.46 }, { n: 'boots', x: 33.95, z: 27.55, w: 0, d: 0, h: 0, free: true }, { n: 'hooks', x: 34.3, z: 24.33, y: 1.65, w: 0, d: 0, h: 0, free: true },
  { n: 'cshelf', x: 82.1, z: 6.8, yaw: -Q, w: 0.5, d: 1.8, h: 1.8 }, { n: 'barrel', x: 79.1, z: 8, w: 0.6, d: 0.6, h: 0.9 }, { n: 'cbed', x: 80.8, z: 8.1, w: 1.6, d: 0.6, h: 0.4 }, { n: 'cladder', x: 79, z: 5.12, w: 0, d: 0, h: 0, free: true },
  { n: 'well', x: WELL.x, z: WELL.z, w: 1.3, d: 1.3, h: 0.9 }, { n: 'pump', x: PUMP.x, z: PUMP.z, w: 0.7, d: 0.5, h: 0.8 }, { n: 'cart', x: CART.x, z: CART.z, w: 2.7, d: 1.4, h: 1.05 }, { n: 'privy', x: PRIVY.x, z: PRIVY.z, w: 1.2, d: 1.2, h: 2.4 },
  { n: 'barnbench', x: 16.6, z: 40.4, yaw: Math.PI, w: 2, d: 0.7, h: 0.9 }, { n: 'barrel', x: 20.2, z: 40.3, w: 0.6, d: 0.6, h: 0.9 }, { n: 'plough', x: 13.4, z: 37.4, yaw: 0.5, w: 0.8, d: 1.4, h: 0.6 }, { n: 'hay', x: 13.3, z: 39.9, w: 2, d: 1.6, h: 1.1 }, { n: 'sacks', x: 12.8, z: 34.1, w: 0.8, d: 0.9, h: 0.7 }, { n: 'ladder', x: 18.4, z: 40.75, w: 0, d: 0, h: 0, free: true },
  { n: 'car', x: CAR.x, z: CAR.z, w: 1.7, d: 4.1, h: 1.4 }, { n: 'scarecrow', x: SCARE.x, z: SCARE.z, yaw: -0.7, w: 0.3, d: 0.3, h: 1.9 }, { n: 'mill', scale: 2, x: MILL.x, z: MILL.z, w: 3.6, d: 3.6, h: 7 }, { n: 'yardbench', x: 38.6, z: 23.6, w: 1.5, d: 0.36, h: 0.46 },
]
// ---------- стены
const q = (x0: number, z0: number, x1: number, z1: number, h = 3, id?: string): Wall => ({ x0, z0, x1, z1, h, id })
const H = HOUSE, half = WW / 2
/** куски стены с проёмами вдоль оси */
const cuts = (a: number, b: number, holes: number[], w: number) => { const out: [number, number][] = []; let p = a; for (const c of [...holes].sort((u, v) => u - v)) { out.push([p, c - w / 2]); p = c + w / 2 } out.push([p, b]); return out }
/** [x0, z0, x1, z1] глухих кусков дома на всю высоту */
export const SOLID: [number, number, number, number][] = [
  ...cuts(H.x0, H.x1, [DOOR.x], DOOR.w).map(([a, b]) => [a, H.z0, b, H.z0 + T] as [number, number, number, number]), ...cuts(H.x0, H.x1, WINS.filter(w => w.nz).map(w => w.x), WW).map(([a, b]) => [a, H.z1 - T, b, H.z1] as [number, number, number, number]),
  ...cuts(H.z0 + T, H.z1 - T, [WINS[4].z], WW).map(([a, b]) => [H.x0, a, H.x0 + T, b] as [number, number, number, number]), ...cuts(H.z0 + T, H.z1 - T, [WINS[0].z], WW).map(([a, b]) => [H.x1 - T, a, H.x1, b] as [number, number, number, number]),
]
/** перегородки. Проёмы: кладовая-сени, сени-кухня, сени-горница, кухня-горница, спальня-горница */
export const INNER: [number, number, number, number][] = [
  ...cuts(H.z0 + T, 28, [26.6], 1).map(([a, b]) => [33.52, a, 33.68, b] as [number, number, number, number]), ...cuts(H.z0 + T, 28, [25.1], 1).map(([a, b]) => [36.92, a, 37.08, b] as [number, number, number, number]),
  ...cuts(H.x0 + T, H.x1 - T, [35.6, 40.3], 1).map(([a, b]) => [a, 27.92, b, 28.08] as [number, number, number, number]), ...cuts(28.08, H.z1 - T, [29], 1).map(([a, b]) => [34.32, a, 34.48, b] as [number, number, number, number]),
]
const winWall = (w: Win): Wall => w.nx ? q(w.x - T / 2, w.z - half, w.x + T / 2, w.z + half, SILL, 'win:' + w.id) : q(w.x - half, w.z - T / 2, w.x + half, w.z + T / 2, SILL, 'win:' + w.id)
/** сарай: ворота на восток, калитка на север */
export const BARNS: [number, number, number, number][] = (() => { const b = BARN, t = 0.16; return [[b.x0, b.z0, 15.6, b.z0 + t], [17, b.z0, b.x1, b.z0 + t], [b.x0, b.z1 - t, b.x1, b.z1], [b.x0, b.z0, b.x0 + t, b.z1], [b.x1 - t, b.z0, b.x1, 35.8], [b.x1 - t, 38.4, b.x1, b.z1]] })()
export const FENCE: [number, number, number, number][] = [[10, 46.2, 21, 46.3], [25, 46.2, 37, 46.3], [41, 46.2, 52, 46.3], [56, 46.2, 63, 46.3], [63, 3, 63.1, GATE.z0], [63, GATE.z1, 63.1, 46.3], [9, 11.4, 9.1, 22], [9, 28, 9.1, 46.3], [9, 11.4, 25, 11.5], [31, 11.4, 48, 11.5], [54, 11.4, 63, 11.5]]
export const walls = (): Wall[] => {
  const l: Wall[] = [q(0, 0, 1.6, D), q(0, 0, W, 2), q(0, 67.4, YARD, D), q(75.4, 0, 77, D), q(63.1, 46.3, 77, D, 1), ...SOLID.map(a => q(...a)), ...INNER.map(a => q(...a)), ...WINS.map(winWall), q(DOOR.x - DOOR.w / 2, DOOR.z - T / 2, DOOR.x + DOOR.w / 2, DOOR.z + T / 2, 3, 'door'), ...BARNS.map(a => q(...a)), ...FENCE.map(a => q(...a, 1.05))]
  const C = CELLAR; l.push(q(77, C.z0 - 0.5, C.x0, C.z1 + 0.5), q(C.x1, C.z0 - 0.5, W, C.z1 + 0.5), q(77, C.z0 - 1, W, C.z0), q(77, C.z1, W, C.z1 + 1))
  for (const p of PROPS) if (!p.free) l.push(q(p.x - p.w / 2, p.z - p.d / 2, p.x + p.w / 2, p.z + p.d / 2, p.h)); for (const p of POPLARS) l.push(q(p.x - 0.22, p.z - 0.22, p.x + 0.22, p.z + 0.22)); for (const p of APPLES) l.push(q(p.x - 0.16, p.z - 0.16, p.x + 0.16, p.z + 0.16, 1.5)); for (const p of STACKS) l.push(q(p.x - 1.15, p.z - 1.15, p.x + 1.15, p.z + 1.15, 2.4))
  return l
}
// ---------- что бросает тень
export function casters(): Caster[] {
  const l: Caster[] = [], b = (id: string, k: Caster['k'], e: Box, noon?: Box, ridge?: 'x' | 'z') => { l.push({ id, k, b: e, e, noon, ridge }) }, solid = (id: string, e: Box) => b(id, 'box', e, e)
  for (const a of SOLID) solid('wall', [a[0], 0, a[1], a[2], H.h, a[3]]); for (const a of INNER) solid('inner', [a[0], 0, a[1], a[2], H.h, a[3]])
  for (const w of WINS) { const x = w.nx ? T / 2 : half, z = w.nx ? half : T / 2; solid('sill', [w.x - x, 0, w.z - z, w.x + x, SILL, w.z + z]); solid('lint', [w.x - x, LINT, w.z - z, w.x + x, H.h, w.z + z]); const m = (SILL + LINT) / 2, bx = w.nx ? 0.03 : half, bz = w.nx ? half : 0.03; solid(`b0:${w.id}`, [w.x - bx, SILL, w.z - bz, w.x + bx, m, w.z + bz]); solid(`b1:${w.id}`, [w.x - bx, m, w.z - bz, w.x + bx, LINT, w.z + bz]) }
  solid('lint', [DOOR.x - DOOR.w / 2, 2.05, H.z0, DOOR.x + DOOR.w / 2, H.h, H.z0 + T]); solid('door', [DOOR.x - DOOR.w / 2, 0, DOOR.z - 0.04, DOOR.x + DOOR.w / 2, 2.05, DOOR.z + 0.04]); solid('ceil', [H.x0, H.h - 0.12, H.z0, H.x1, H.h, H.z1]); b('roof', 'roof', [H.x0 - 0.5, H.h - 0.25, H.z0 - 0.55, H.x1 + 0.5, H.top, H.z1 + 0.55], [H.x0, H.h, H.z0, H.x1, H.top, H.z1], 'x')
  for (const a of BARNS) b('barn', 'box', [a[0], 0, a[1], a[2], BARN.h, a[3]]); b('barn', 'roof', [BARN.x0 - 0.4, BARN.h - 0.1, BARN.z0 - 0.4, BARN.x1 + 0.4, BARN.top, BARN.z1 + 0.4], undefined, 'x')
  for (const p of POPLARS) { b('trunk', 'box', [p.x - 0.16, 0, p.z - 0.16, p.x + 0.16, 3, p.z + 0.16]); b('poplar', 'ball', [p.x - p.r, 0.7, p.z - p.r, p.x + p.r, p.h + 0.8, p.z + p.r]) }
  for (const p of APPLES) { b('trunk', 'box', [p.x - 0.13, 0, p.z - 0.13, p.x + 0.13, 2, p.z + 0.13]); b('apple', 'ball', [p.x - p.r, 1.3, p.z - p.r, p.x + p.r, 3.9, p.z + p.r]) }
  for (const p of STACKS) b('stack', 'ball', [p.x - p.r, -p.h * 0.75, p.z - p.r, p.x + p.r, p.h, p.z + p.r])
  b('cart', 'box', [CART.x - 1.3, 0.55, CART.z - 0.65, CART.x + 1.3, 1.1, CART.z + 0.65]); b('privy', 'box', [PRIVY.x - 0.62, 0, PRIVY.z - 0.62, PRIVY.x + 0.62, 2.35, PRIVY.z + 0.62]); b('well', 'box', [WELL.x - 0.65, 0, WELL.z - 0.65, WELL.x + 0.65, 0.85, WELL.z + 0.65]); b('well', 'roof', [WELL.x - 0.95, 1.9, WELL.z - 0.95, WELL.x + 0.95, 2.6, WELL.z + 0.95], undefined, 'x')
  b('car', 'box', [CAR.x - 0.82, 0.25, CAR.z - 2, CAR.x + 0.82, 0.85, CAR.z + 2]); b('car', 'box', [CAR.x - 0.7, 0.85, CAR.z - 1.1, CAR.x + 0.7, 1.4, CAR.z + 1.2])
  b('mill', 'box', [MILL.x - 1.7, 0, MILL.z - 1.7, MILL.x + 1.7, 7, MILL.z + 1.7]); b('mill', 'roof', [MILL.x - 1.95, 7, MILL.z - 1.95, MILL.x + 1.95, 8.7, MILL.z + 1.95], undefined, 'x'); const sx = MILL.x + 2.25; b('sail', 'box', [sx - 0.05, 3.2, MILL.z - 0.45, sx + 0.05, 11, MILL.z + 0.45]); b('sail', 'box', [sx - 0.05, 6.65, MILL.z - 3.9, sx + 0.05, 7.55, MILL.z + 3.9])
  b('scare', 'box', [SCARE.x - 0.25, 0, SCARE.z - 0.25, SCARE.x + 0.25, 2, SCARE.z + 0.25]); for (const a of FENCE) b('fence', 'box', [a[0] - 0.02, 0, a[1] - 0.02, a[2] + 0.02, 0.95, a[3] + 0.02])
  return l
}
