/** Участок метеостанции: дома, река, тропы, ели, вещи. x на восток, z на юг, метры. Тут только числа, без графики */
import { hyp, Rng, type Spot, type Wall, World } from '../../../../shared/horror/world'
export const W = 132, D = 104, T = 0.12
export type Side = 'n' | 's' | 'w' | 'e'
export interface Hole { side: Side; at: number; w: number }
export interface House { id: string; name: string; x0: number; z0: number; x1: number; z1: number; doors: (Hole & { id: string; bolt?: boolean })[]; windows: Hole[]; /** внутренняя стена поперёк x с проёмом */ part?: { x: number; gap: number } }
export const HOUSES: House[] = [
  { id: 'home', name: 'Дом', x0: 40, z0: 44, x1: 52, z1: 52, doors: [{ id: 'homeS', side: 's', at: 44.25, w: 1.2, bolt: true }, { id: 'homeN', side: 'n', at: 44.25, w: 1.2, bolt: true }], windows: [{ side: 'w', at: 47.5, w: 1.4 }, { side: 's', at: 50, w: 1.4 }, { side: 's', at: 41.8, w: 1.1 }, { side: 'n', at: 50, w: 1.2 }], part: { x: 48, gap: 48.25 } },
  { id: 'dies', name: 'Дизельная', x0: 58, z0: 54, x1: 65, z1: 60, doors: [{ id: 'diesW', side: 'w', at: 57.25, w: 1.2, bolt: true }, { id: 'diesE', side: 'e', at: 57.25, w: 1.2, bolt: true }], windows: [{ side: 's', at: 63.4, w: 1 }] },
  { id: 'sklad', name: 'Склад', x0: 36, z0: 71, x1: 42, z1: 76, doors: [{ id: 'sklad', side: 'n', at: 39.25, w: 1.2 }], windows: [] },
  { id: 'bath', name: 'Баня', x0: 72, z0: 36, x1: 77, z1: 41, doors: [{ id: 'bath', side: 's', at: 74.25, w: 1.2 }], windows: [{ side: 'w', at: 38.5, w: 0.7 }] },
  { id: 'cabin', name: 'Зимовьё', x0: 113, z0: 47, x1: 118, z1: 52, doors: [{ id: 'cabin', side: 'w', at: 50.25, w: 1.2 }], windows: [{ side: 's', at: 115.5, w: 0.9 }] },
]
export const SITE = { x0: 20, z0: 58, x1: 32, z1: 70, gateE: 64.25, gateN: 26.25, w: 1.8 }, PAD = { x: 60, z: 84, r: 8 }, MAST = { x: 24, z: 20 }
export const river = (z: number) => 97 + 3 * Math.sin(z / 14), BANK = 5, BRIDGE = { z0: 29, z1: 31, x0: 93, x1: 106 }, FORD = { z0: 72.6, z1: 76.4 }
/** тропы: между узлами ходят быстро, вокруг глубокий снег */
export const PATHS: [number, number][][] = [
  [[44.25, 52], [44.25, 54.5], [39, 58.5], [34, 64.25], [30, 64.25], [26.25, 61.5], [26.25, 56], [20, 44], [20.5, 32], [25.5, 23.5], [34, 31], [44.25, 41.5], [44.25, 44]],
  [[44.25, 41.5], [52, 39], [62, 42.5], [74.25, 43.2], [83, 37], [92, 30], [107, 30], [110, 38], [110.5, 50.25], [109, 60], [102, 74.5], [87, 74.5]], [[110.5, 50.25], [113, 50.25]], [[74.25, 43.2], [74.25, 41]],
  [[87, 74.5], [79, 66], [67, 57.25], [65, 57.25]], [[58, 57.25], [51, 55.6], [44.25, 54.5]], [[87, 74.5], [79, 80], [69, 84], [60, 84], [50, 82], [45.5, 74], [39.25, 69], [34, 64.25]], [[39.25, 69], [39.25, 71]],
]
const segD = (x: number, z: number, a: readonly number[], b: readonly number[]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hyp(x - a[0] - dx * t, z - a[1] - dz * t) }
export const pathD = (x: number, z: number) => { let d = 1e9; for (const p of PATHS) for (let i = 1; i < p.length; i++) d = Math.min(d, segD(x, z, p[i - 1], p[i])); return d }
export const houseAt = (x: number, z: number, m = 0) => HOUSES.find(h => x > h.x0 - m && x < h.x1 + m && z > h.z0 - m && z < h.z1 + m)
// ---------- высота: сетка, по которой рисуем и ставим ноги, поэтому следы не тонут
export const G = 2 / 3, HX = Math.round(W / G) + 1, HZ = Math.round(D / G) + 1
const sm = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
function raw(x: number, z: number) {
  let y = 0.3 * Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11) + 0.12 * Math.sin(x * 0.51 + z * 0.33) + 0.08 * Math.sin(z * 0.83 - x * 0.37); y += 2.4 * Math.exp(-((x - MAST.x) ** 2 + (z - MAST.z) ** 2) / 220) + 1.2 * sm(108, 126, x)
  let flat = 1; for (const h of HOUSES) flat = Math.min(flat, sm(0.6, 5, Math.max(h.x0 - x, x - h.x1, h.z0 - z, z - h.z1))); flat = Math.min(flat, sm(8, 13, hyp(x - PAD.x, z - PAD.z)), sm(0, 5, Math.max(SITE.x0 - x, x - SITE.x1, SITE.z0 - z, z - SITE.z1))); y *= flat
  if (!houseAt(x, z, 0.4)) y += 0.16 * sm(1, 1.9, pathD(x, z)) - 0.02; const d = Math.abs(x - river(z)), near = sm(12, 6, d); y = y * (1 - near) + 0.1 * near; return y * sm(BANK - 0.4, BANK + 2.2, d) - 1.1 * (1 - sm(BANK - 0.4, BANK + 2.2, d))
}
export const HEIGHT = new Float32Array(HX * HZ); for (let j = 0; j < HZ; j++) for (let i = 0; i < HX; i++) HEIGHT[j * HX + i] = raw(i * G, j * G)
/** поверхность снега: ровно та, что нарисована треугольниками */
export function snowY(x: number, z: number) { const u = Math.max(0, Math.min(HX - 1.001, x / G)), v = Math.max(0, Math.min(HZ - 1.001, z / G)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * HX + i, h00 = HEIGHT[k], h10 = HEIGHT[k + 1], h01 = HEIGHT[k + HX], h11 = HEIGHT[k + HX + 1]; return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b) }
export const onBridge = (x: number, z: number) => z > BRIDGE.z0 - 0.1 && z < BRIDGE.z1 + 0.1 && x > BRIDGE.x0 && x < BRIDGE.x1
export const FLOOR = 0.14
export const floorY = (x: number, z: number) => houseAt(x, z, 0.1) ? FLOOR : onBridge(x, z) ? 0.2 : snowY(x, z)
/** 0 глубокий снег, 1 тропа, 2 пол, 3 лёд */
export function ground(x: number, z: number) { if (houseAt(x, z)) return 2; if (onBridge(x, z)) return 2; if (Math.abs(x - river(z)) < BANK) return 3; return near(x, z) ? 1 : 0 }
const NG = new Uint8Array(W * 2 * D * 2); for (let j = 0; j < D * 2; j++) for (let i = 0; i < W * 2; i++) { const x = i / 2 + 0.25, z = j / 2 + 0.25; NG[j * W * 2 + i] = pathD(x, z) < 1.5 || hyp(x - PAD.x, z - PAD.z) < PAD.r + 1 || (x > SITE.x0 && x < SITE.x1 && z > SITE.z0 && z < SITE.z1) || !!houseAt(x, z, 1.4) || hyp(x - MAST.x, z - MAST.z) < 4.5 ? 1 : 0 }
const near = (x: number, z: number) => x > 0 && z > 0 && x < W && z < D && NG[Math.floor(z * 2) * W * 2 + Math.floor(x * 2)] === 1
// ---------- вещи, у которых стоят
export interface Tree extends Spot { s: number; k: number }
export const TREES: Tree[] = []
{ const r = new Rng(41); for (let n = 0; n < 9000 && TREES.length < 760; n++) { const x = 0.8 + r.next() * (W - 1.6), z = 0.8 + r.next() * (D - 1.6), edge = Math.min(x, z, W - x, D - z) < 7, s = 0.6 + r.next() * 0.55, gap = edge ? 1.9 : 2.7; if (pathD(x, z) < 1.4 + 2 * s || houseAt(x, z, 2.4) || hyp(x - PAD.x, z - PAD.z) < 12 || hyp(x - MAST.x, z - MAST.z) < 7 || (x > SITE.x0 - 3 && x < SITE.x1 + 3 && z > SITE.z0 - 3 && z < SITE.z1 + 3) || Math.abs(x - river(z)) < BANK + 1.6 || (x > 36 && x < 56 && z > 52 && z < 60) || TREES.some(t => hyp(t.x - x, t.z - z) < gap)) continue; TREES.push({ x, z, s, k: r.int(3) }) } }
export type Item = 'can' | 'ins' | 'ski'
export interface Place { x: number; y: number; z: number; r?: number }
export const BED = { x: 41.2, y: 0.7, z: 50.7, r: 0.45 }, STAND = { x: 42.75, z: 49.75 }
export const JOBS: Record<string, Place> = { booth: { x: 24.75, y: 1.5, z: 66, r: 0.4 }, gauge: { x: 28.75, y: 1.25, z: 60.75, r: 0.25 }, diesel: { x: 61.5, y: 1.15, z: 55.5, r: 0.45 }, radio: { x: 51.2, y: 1.15, z: 47, r: 0.4 }, hydro: { x: 93.3, y: -0.3, z: 74.5, r: 0.35 }, winch: { x: 26, y: 3.2, z: 21.4, r: 0.35 }, fire0: { x: 54, y: 0.8, z: 81, r: 0.35 }, fire1: { x: 66, y: 0.8, z: 80, r: 0.35 }, fire2: { x: 60, y: 0.8, z: 91, r: 0.35 }, ski: { x: river(101), y: -0.8, z: 101, r: 0.9 }, bed: BED, board: { x: 60, y: 1.5, z: 85.8, r: 1.2 } }
JOBS.winch.y = snowY(26, 21.4) + 0.95; JOBS.hydro.y = snowY(93.3, 74.5) + 0.6; JOBS.gauge.y = snowY(28.75, 60.75) + 1.2; JOBS.booth.y = snowY(24.75, 66) + 1.6
export const PLANK: Place[] = [{ x: 93.6, y: 0.35, z: 30, r: 0.5 }, { x: 105.4, y: 0.35, z: 30, r: 0.5 }]
export const SLOTS: Record<string, Place> = { sklad: { x: 41, y: 0.45, z: 74.6 }, bath: { x: 73.1, y: 0.6, z: 37.3 }, cabin: { x: 116.8, y: 0.45, z: 48.2 }, dies: { x: 59.2, y: 0.45, z: 59.2 } }
/** куда ведут дорогу к вещи */
export const NOTES_AT: Place[] = [{ x: 46.6, y: 1.0, z: 49.6 }, { x: 48.25, y: 1.6, z: 46.4 }, { x: 31.7, y: 1.2, z: 62.9 }, { x: 60.4, y: 1.55, z: 59.75 }, { x: 116.9, y: 0.95, z: 50.7 }, { x: 76.6, y: 1.4, z: 38.6 }, { x: 36.4, y: 1.2, z: 73.6 }, { x: 45.9, y: 1.0, z: 49.8 }]
// ---------- стены
export function walls(): Wall[] {
  const l: Wall[] = [], add = (x0: number, z0: number, x1: number, z1: number, o: Partial<Wall> = {}) => { l.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), ...o }) }
  for (const h of HOUSES) for (const side of ['n', 's', 'w', 'e'] as Side[]) { const flat = side === 'n' || side === 's', c = side === 'n' ? h.z0 : side === 's' ? h.z1 : side === 'w' ? h.x0 : h.x1, a = flat ? h.x0 : h.z0, b = flat ? h.x1 : h.z1, put = (p: number, q: number, o: Partial<Wall> = {}) => flat ? add(p, c - T, q, c + T, o) : add(c - T, p, c + T, q, o), cuts = [...h.doors.filter(d => d.side === side).map(d => ({ ...d, o: { id: d.id } as Partial<Wall> })), ...h.windows.filter(d => d.side === side).map(d => ({ ...d, o: { see: true } as Partial<Wall> }))].sort((p, q) => p.at - q.at); let at = a - T; for (const d of cuts) { put(at, d.at - d.w / 2); put(d.at - d.w / 2, d.at + d.w / 2, d.o); at = d.at + d.w / 2 } put(at, b + T) }
  const home = HOUSES[0], P = home.part!; add(P.x - 0.06, home.z0, P.x + 0.06, P.gap - 0.6); add(P.x - 0.06, P.gap + 0.6, P.x + 0.06, home.z1)
  const S = SITE, f = { see: true, h: 1.1 }; add(S.x0, S.z0, S.gateN - S.w / 2, S.z0 + 0.1, f); add(S.gateN + S.w / 2, S.z0, S.x1, S.z0 + 0.1, f); add(S.x1 - 0.1, S.z0, S.x1, S.gateE - S.w / 2, f); add(S.x1 - 0.1, S.gateE + S.w / 2, S.x1, S.z1, f); add(S.x0, S.z1 - 0.1, S.x1, S.z1, f); add(S.x0, S.z0, S.x0 + 0.1, S.z1, f)
  for (let z = 0; z < D; z++) for (const s of [-1, 1]) { if (z + 1 > FORD.z0 && z < FORD.z1) continue; if (z + 1 > BRIDGE.z0 - 0.5 && z < BRIDGE.z1 + 0.5) continue; const x = river(z + 0.5) + s * (BANK + 0.2); add(x - 0.35, z, x + 0.35, z + 1, { see: true, h: 0.4 }) }
  for (const z of [BRIDGE.z0 - 0.45, BRIDGE.z1 + 0.3]) add(BRIDGE.x0 - 0.8, z, BRIDGE.x1 + 0.8, z + 0.15, { see: true, h: 1 }); add(98.6, 29, 100.4, 31, { see: true, h: 0.3, id: 'plank', off: true })
  for (const t of TREES) add(t.x - 0.2 * t.s, t.z - 0.2 * t.s, t.x + 0.2 * t.s, t.z + 0.2 * t.s, { h: 7 }); const solid = (p: Place, a: number, b: number, h: number) => add(p.x - a, p.z - b, p.x + a, p.z + b, { see: true, h })
  const J = JOBS; solid(J.booth, 0.32, 0.32, 2); solid(J.gauge, 0.14, 0.14, 1.3); add(60.1, 54.2, 62.9, 55.5, { h: 1.2, see: true }); add(50.7, 45.2, 51.88, 48.4, { h: 0.8, see: true }); solid(J.winch, 0.3, 0.3, 1); solid(J.fire0, 0.3, 0.3, 0.9); solid(J.fire1, 0.3, 0.3, 0.9); solid(J.fire2, 0.3, 0.3, 0.9); add(MAST.x - 0.4, MAST.z - 0.4, MAST.x + 0.4, MAST.z + 0.4, { h: 0.5, see: true })
  add(40.12, 49.6, 41.6, 51.88, { h: 0.6, see: true }); add(40.12, 44.12, 41.5, 45.6, { h: 2 }); add(45.6, 48.9, 47.2, 50.3, { h: 0.8, see: true }) // койка, печь, стол
  add(46.9, 44.15, 47.94, 44.9, { h: 1.9 }); add(36.1, 74.9, 40, 75.9, { h: 2 }); add(72.1, 39, 72.9, 40.8, { h: 1.6 }); add(75.9, 36.1, 76.9, 38, { h: 0.5, see: true }); add(116.3, 49.9, 117.6, 51.2, { h: 0.8, see: true }); add(113.2, 47.1, 114.3, 48.2, { h: 1.6 }); add(60.6, 59.1, 62.4, 59.9, { h: 0.9, see: true }); return l
}
export const world = () => new World(W, D, walls(), 0.27, 0.5)
export const doorAt = (id: string) => { for (const h of HOUSES) for (const d of h.doors) if (d.id === id) { const c = d.side === 'n' ? h.z0 : d.side === 's' ? h.z1 : d.side === 'w' ? h.x0 : h.x1, flat = d.side === 'n' || d.side === 's'; return { x: flat ? d.at : c, z: flat ? c : d.at, flat, h, d } } throw new Error(id) }
export const DOORS = HOUSES.flatMap(h => h.doors.map(d => d.id))
export const placeName = (x: number, z: number) => { const h = houseAt(x, z); if (h) return h.name; if (Math.abs(x - river(z)) < BANK + 1) return onBridge(x, z) ? 'Мостик' : 'Река'; if (hyp(x - MAST.x, z - MAST.z) < 8) return 'Мачта'; if (hyp(x - PAD.x, z - PAD.z) < 10) return 'Площадка для вертолёта'; if (x > SITE.x0 && x < SITE.x1 && z > SITE.z0 && z < SITE.z1) return 'Метеоплощадка'; return '' }
