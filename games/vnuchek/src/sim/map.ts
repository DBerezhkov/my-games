/** Дом и двор. x - вправо, z - к калитке (юг), y - вверх. Уровни: 0 погреб, 1 первый этаж и двор, 2 второй этаж */
export const W = 34, D = 32, LY = [-3, 0, 3], HOUSE = { x0: 8, x1: 26, z0: 6, z1: 19 }
export interface Box { l: number; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; m: string; /** рисунок натянуть целиком на верх */ fit?: boolean; /** не бросает тень */ thin?: boolean; /** не видна: вместо неё стоит вылепленная вещь с этим номером, а тень от коробки остаётся */ ghost?: number }
export interface Solid { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }
export interface Shape { l: number; kind: 'cyl' | 'ball' | 'quad'; x: number; y: number; z: number; r: number; r2?: number; h: number; m: string; rx?: number; ry?: number; rz?: number; w?: number; uv?: [number, number, number, number]; ghost?: number }
/** вылепленная вещь из things.bin; swap меняет материал, lit добавляет своего света */
export interface Model { name: string; l: number; x: number; y: number; z: number; yaw: number; s?: [number, number, number]; swap?: Record<string, string>; lit?: [number, number, number] }
export interface Lamp { l: number; x: number; y: number; z: number; c: [number, number, number]; p: number; r: number }
export type KeyId = 'houseKey' | 'cellarKey' | 'shedKey'
export interface DoorDef { id: string; l: number; x: number; z: number; /** вдоль какой оси стоит полотно */ axis: 'x' | 'z'; key?: KeyId; bolt?: boolean; w: number; swing: 1 | -1 }
export interface Hide { id: string; l: number; x: number; z: number; y: number; yaw: number; sx: number; sz: number; kind: 'ward' | 'under' | 'own'; name: string }
export interface Room { id: string; l: number; x0: number; x1: number; z0: number; z1: number; zone: Zone; out?: boolean }
export type Zone = 'house' | 'cellar' | 'yard' | 'shed'
export interface Spot { l: number; x: number; y: number; z: number; zone: Zone }
export interface Point { l: number; x: number; y: number; z: number }

export const models: Model[] = [], boxes: Box[] = [], solids: Solid[][] = [[], [], []], shapes: Shape[] = [], lamps: Lamp[] = [], hides: Hide[] = [], spots: Spot[] = [], glow: Point[] = []
/** окна: где светится стекло */
export const panes: { l: number; x: number; y: number; z: number; axis: 'x' | 'z'; w: number; h: number; out: 1 | -1 }[] = []

/** лестницы стоят друг над другом: из прихожей наверх и под ней в погреб */
export const ST = { x0: 15.08, x1: 16.3, low: 14.5, high: 9.5, wall: 12, flipUp: 12.5, flipDown: 11.5 }
export const inStair = (x: number, z: number) => x > ST.x0 - 0.05 && x < ST.x1 + 0.05 && z > ST.high && z < ST.low
/** на лестнице этаж меняется сам */
export function levelAt(l: number, x: number, z: number) {
  if (!inStair(x, z)) return l
  if (l === 1) return z < ST.wall ? (z > ST.flipDown ? 0 : 1) : z < ST.flipUp ? 2 : 1
  if (l === 0) return z < ST.flipDown ? 1 : 0
  return z > ST.flipUp ? 1 : 2
}
export function floorY(l: number, x: number, z: number) {
  if (!inStair(x, z)) return LY[l]
  const t = (ST.low - z) / (ST.low - ST.high)
  return l === 2 || (l === 1 && z >= ST.wall) ? t * 3 : -3 + t * 3
}
export const outside = (l: number, x: number, z: number) => l === 1 && !(x > HOUSE.x0 && x < HOUSE.x1 && z > HOUSE.z0 && z < HOUSE.z1) && !(x > 1.5 && x < 7 && z > 19.5 && z < 25) && !(x > 28 && x < 33 && z > 9 && z < 15)

export const rooms: Room[] = [
  { id: 'hall', l: 1, x0: 16.6, x1: 19, z0: 6, z1: 19, zone: 'house' }, { id: 'living', l: 1, x0: 8, x1: 15, z0: 12, z1: 19, zone: 'house' }, { id: 'gbed', l: 1, x0: 8, x1: 15, z0: 6, z1: 12, zone: 'house' },
  { id: 'kitchen', l: 1, x0: 19, x1: 26, z0: 12, z1: 19, zone: 'house' }, { id: 'bath', l: 1, x0: 19, x1: 22.5, z0: 6, z1: 12, zone: 'house' }, { id: 'pantry', l: 1, x0: 22.5, x1: 26, z0: 6, z1: 12, zone: 'house' },
  { id: 'corridor', l: 2, x0: 16.5, x1: 19, z0: 6, z1: 19, zone: 'house' }, { id: 'mine', l: 2, x0: 19, x1: 26, z0: 12, z1: 19, zone: 'house' }, { id: 'kids', l: 2, x0: 8, x1: 15, z0: 12, z1: 19, zone: 'house' },
  { id: 'sewing', l: 2, x0: 8, x1: 15, z0: 6, z1: 12, zone: 'house' }, { id: 'study', l: 2, x0: 19, x1: 26, z0: 6, z1: 12, zone: 'house' },
  { id: 'cellar', l: 0, x0: 13, x1: 22, z0: 14.6, z1: 19, zone: 'cellar' }, { id: 'coal', l: 0, x0: 16.4, x1: 22, z0: 9, z1: 14.6, zone: 'cellar' },
  { id: 'yardS', l: 1, x0: 8, x1: 27, z0: 20.5, z1: 31, zone: 'yard', out: true }, { id: 'yardW', l: 1, x0: 0.6, x1: 7.6, z0: 1, z1: 19, zone: 'yard', out: true }, { id: 'yardN', l: 1, x0: 8, x1: 33, z0: 0.6, z1: 5.5, zone: 'yard', out: true }, { id: 'yardE', l: 1, x0: 26.5, x1: 33, z0: 16, z1: 31, zone: 'yard', out: true },
  { id: 'shed', l: 1, x0: 1.5, x1: 7, z0: 19.5, z1: 25, zone: 'shed' }, { id: 'banya', l: 1, x0: 28, x1: 33, z0: 9, z1: 15, zone: 'yard' },
]
export const roomAt = (l: number, x: number, z: number) => rooms.find(r => r.l === l && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1)

export const doors: DoorDef[] = [
  { id: 'front', l: 1, x: 17.5, z: 19, axis: 'x', key: 'houseKey', w: 1, swing: -1 }, { id: 'back', l: 1, x: 24.5, z: 6, axis: 'x', bolt: true, w: 1, swing: 1 },
  { id: 'living', l: 1, x: 15, z: 17, axis: 'z', w: 1, swing: -1 }, { id: 'lgbed', l: 1, x: 10, z: 12, axis: 'x', w: 1, swing: -1 }, { id: 'gbed', l: 1, x: 15, z: 7.5, axis: 'z', w: 1, swing: -1 },
  { id: 'kitchen', l: 1, x: 19, z: 17, axis: 'z', w: 1, swing: 1 }, { id: 'pantry', l: 1, x: 24.5, z: 12, axis: 'x', w: 1, swing: -1 }, { id: 'bath', l: 1, x: 19, z: 7.5, axis: 'z', w: 1, swing: 1 }, { id: 'bpantry', l: 1, x: 22.5, z: 9, axis: 'z', w: 1, swing: 1 },
  { id: 'cellar', l: 1, x: 15.7, z: 9.5, axis: 'x', key: 'cellarKey', w: 1, swing: -1 },
  { id: 'mine', l: 2, x: 19, z: 17, axis: 'z', w: 1, swing: 1 }, { id: 'kids', l: 2, x: 15, z: 17, axis: 'z', w: 1, swing: -1 }, { id: 'sewing', l: 2, x: 15, z: 7.5, axis: 'z', w: 1, swing: -1 }, { id: 'ksewing', l: 2, x: 10.5, z: 12, axis: 'x', w: 1, swing: -1 },
  { id: 'study', l: 2, x: 19, z: 7.5, axis: 'z', w: 1, swing: 1 }, { id: 'smine', l: 2, x: 24, z: 12, axis: 'x', w: 1, swing: -1 },
  { id: 'shed', l: 1, x: 7, z: 22, axis: 'z', key: 'shedKey', w: 1, swing: -1 }, { id: 'banya', l: 1, x: 28, z: 12, axis: 'z', w: 1, swing: 1 },
]

let ghost = -1
/** поставить вещь; y от пола этажа, rot четвертями или углом в радианах через turn */
export function thing(name: string, l: number, x: number, z: number, rot = 0, y = 0, o: Partial<Model> & { turn?: number } = {}) { const { turn = 0, ...m } = o; models.push({ name, l, x, y: LY[l] + y, z, yaw: rot * Math.PI / 2 + turn, ...m }) }
/** вещь вместо коробок: f по-старому ставит тень и препятствия, но сами коробки не рисуются */
function real(name: string, l: number, x: number, z: number, rot: number, f: () => void, y = 0, o: Parameters<typeof thing>[6] = {}) { ghost = models.length; thing(name, l, x, z, rot, y, o); f(); ghost = -1 }
export function box(l: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: string, o: Partial<Box> = {}) { boxes.push({ l, x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: LY[l] + y0, y1: LY[l] + y1, z0: Math.min(z0, z1), z1: Math.max(z0, z1), m, ...(ghost < 0 ? {} : { ghost }), ...o }) }
export function solid(l: number, x0: number, x1: number, z0: number, z1: number, y0 = 0, y1 = 2.8) { solids[l].push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0: LY[l] + y0, y1: LY[l] + y1 }) }
const shape = (l: number, kind: Shape['kind'], x: number, y: number, z: number, r: number, h: number, m: string, o: Partial<Shape> = {}) => { shapes.push({ l, kind, x, y: LY[l] + y, z, r, h, m, ...(ghost < 0 || m === 'flame' ? {} : { ghost }), ...o }) }
const lamp = (l: number, x: number, y: number, z: number, c: Lamp['c'], p: number, r = 6.5) => { lamps.push({ l, x, y: LY[l] + y, z, c, p, r }) }
const spot = (l: number, x: number, y: number, z: number, zone: Zone = 'house') => { spots.push({ l, x, y: LY[l] + y, z, zone }) }
export const WARM: Lamp['c'] = [1, 0.62, 0.3], SICK: Lamp['c'] = [0.72, 0.85, 0.5], MOON: Lamp['c'] = [0.42, 0.58, 1], RED: Lamp['c'] = [1, 0.2, 0.1]

// ---------- стены
const TH = 0.08, HI = 2.8
interface Win { at: number; w?: number; lo?: number; hi?: number }
/** стена вдоль оси: a - материал со стороны меньших координат, b - больших. Двери берутся из списка сами */
function wall(l: number, axis: 'x' | 'z', c: number, from: number, to: number, a: string, b: string, wins: Win[] = [], hi = HI, out: 0 | 1 | -1 = 0) {
  const holes: { s: number; e: number; lo: number; hi: number }[] = []
  for (const d of doors) if (d.l === l && d.axis === axis && Math.abs((axis === 'x' ? d.z : d.x) - c) < 0.01) { const p = axis === 'x' ? d.x : d.z; if (p > from && p < to) holes.push({ s: p - d.w / 2, e: p + d.w / 2, lo: 0, hi: 2.1 }) }
  for (const w of wins) { const k = (w.w ?? 1.2) / 2; holes.push({ s: w.at - k, e: w.at + k, lo: w.lo ?? 0.95, hi: w.hi ?? 2.15 }) }
  holes.sort((p, q) => p.s - q.s)
  const put = (s: number, e: number, y0: number, y1: number) => {
    if (e - s < 0.01 || y1 - y0 < 0.01) return
    if (axis === 'x') { box(l, s, e, y0, y1, c - TH, c, a); box(l, s, e, y0, y1, c, c + TH, b) } else { box(l, c - TH, c, y0, y1, s, e, a); box(l, c, c + TH, y0, y1, s, e, b) }
  }
  const sol = (s: number, e: number) => { if (e - s > 0.01) axis === 'x' ? solid(l, s, e, c - TH, c + TH, 0, hi) : solid(l, c - TH, c + TH, s, e, 0, hi) }
  let p = from, sp = from
  for (const h of holes) {
    put(p, h.s, 0, hi); if (h.lo > 0) put(h.s, h.e, 0, h.lo); put(h.s, h.e, h.hi, hi); p = h.e
    if (h.lo === 0) { sol(sp, h.s); sp = h.e }
    else {
      const m = (h.s + h.e) / 2, w = h.e - h.s; panes.push({ l, x: axis === 'x' ? m : c, y: LY[l] + (h.lo + h.hi) / 2, z: axis === 'x' ? c : m, axis, w, h: h.hi - h.lo, out: out || 1 })
      // рама и заколоченные доски
      const f = (s: number, e: number, y0: number, y1: number, k: number, mm = 'pale') => axis === 'x' ? box(l, s, e, y0, y1, c - k, c + k, mm) : box(l, c - k, c + k, y0, y1, s, e, mm)
      f(m - 0.025, m + 0.025, h.lo, h.hi, 0.03); f(h.s, h.e, (h.lo + h.hi) / 2 + 0.15, (h.lo + h.hi) / 2 + 0.19, 0.03); f(h.s - 0.06, h.e + 0.06, h.lo - 0.05, h.lo, 0.14)
      const ins = -(out || 1) * 0.12; for (const y of [h.lo + 0.22, h.lo + 0.78]) axis === 'x' ? box(l, h.s - 0.15, h.e + 0.15, y, y + 0.16, c + ins - 0.02, c + ins + 0.02, 'grey') : box(l, c + ins - 0.02, c + ins + 0.02, y, y + 0.16, h.s - 0.15, h.e + 0.15, 'grey')
    }
  }
  put(p, to, 0, hi); sol(sp, to)
}
const slab = (l: number, x0: number, x1: number, z0: number, z1: number, m: string, y = 0) => box(l, x0, x1, y - 0.1, y, z0, z1, m)
const ceil = (l: number, x0: number, x1: number, z0: number, z1: number, m = 'ceil', y = HI) => box(l, x0, x1, y, y + 0.1, z0, z1, m)

// полы и потолки
slab(1, 8, 15, 6, 19, 'floor'); slab(1, 19, 26, 12, 19, 'floor'); slab(1, 19, 22.5, 6, 12, 'tile'); slab(1, 22.5, 26, 6, 12, 'floor'); slab(1, 15, 19, 14.5, 19, 'floor'); slab(1, 16.3, 19, 6, 14.5, 'floor'); slab(1, 15, 16.3, 6, 9.5, 'floor')
slab(2, 8, 15, 6, 19, 'floor'); slab(2, 19, 26, 6, 19, 'floor'); slab(2, 15, 19, 14.5, 19, 'floor'); slab(2, 16.3, 19, 6, 14.5, 'floor'); slab(2, 15, 16.3, 6, 9.5, 'floor')
for (const l of [1, 2]) { ceil(l, 8, 15, 6, 19); ceil(l, 19, 26, 6, 19) }
ceil(2, 15, 19, 6, 19); ceil(1, 15, 19, 14.5, 19); ceil(1, 16.3, 19, 6, 14.5); ceil(1, 15, 16.3, 6, 9.5)
slab(0, 13, 22, 9, 19, 'concrete'); ceil(0, 13, 15, 9, 19, 'grey', 2.7); ceil(0, 16.3, 22, 9, 19, 'grey', 2.7); ceil(0, 15, 16.3, 14.5, 19, 'grey', 2.7)
// снег кусками вокруг построек, под домом его нет
for (const [x0, x1, z0, z1] of [[0, 34, 0, 6], [0, 8, 6, 19], [26, 34, 6, 19], [0, 34, 19, 32]]) slab(1, x0, x1, z0, z1, 'snow', -0.02)
// наружные стены
const o = 'log'
wall(1, 'x', 6, 8, 15, o, 'floral', [{ at: 11.5 }], HI, -1); wall(1, 'x', 6, 15, 19, o, 'green', [], HI, -1); wall(1, 'x', 6, 19, 22.5, o, 'tile', [{ at: 21, w: 0.7, lo: 1.4 }], HI, -1); wall(1, 'x', 6, 22.5, 26, o, 'plaster', [], HI, -1)
wall(1, 'x', 19, 8, 15, 'stripe', o, [{ at: 10 }, { at: 13 }], HI, 1); wall(1, 'x', 19, 15, 19, 'green', o, [], HI, 1); wall(1, 'x', 19, 19, 26, 'plaster', o, [{ at: 21.5 }, { at: 24.3 }], HI, 1)
wall(1, 'z', 8, 6, 12, o, 'floral', [{ at: 9 }], HI, -1); wall(1, 'z', 8, 12, 19, o, 'stripe', [{ at: 15.5 }], HI, -1); wall(1, 'z', 26, 6, 12, 'plaster', o, [], HI, 1); wall(1, 'z', 26, 12, 19, 'plaster', o, [{ at: 15.5 }], HI, 1)
wall(2, 'x', 6, 8, 15, o, 'stripe', [{ at: 11.5 }], HI, -1); wall(2, 'x', 6, 15, 19, o, 'green', [{ at: 17.4 }], HI, -1); wall(2, 'x', 6, 19, 26, o, 'plaster', [{ at: 22.5 }], HI, -1)
wall(2, 'x', 19, 8, 15, 'blueroom', o, [{ at: 11.5 }], HI, 1); wall(2, 'x', 19, 15, 19, 'green', o, [{ at: 17.4 }], HI, 1); wall(2, 'x', 19, 19, 26, 'floral', o, [{ at: 23.6 }], HI, 1)
wall(2, 'z', 8, 6, 12, o, 'stripe', [{ at: 9 }], HI, -1); wall(2, 'z', 8, 12, 19, o, 'blueroom', [{ at: 15 }], HI, -1); wall(2, 'z', 26, 6, 12, 'plaster', o, [{ at: 9 }], HI, 1); wall(2, 'z', 26, 12, 19, 'floral', o, [{ at: 17.6, w: 1 }], HI, 1)
// внутренние
wall(1, 'x', 12, 8, 15, 'floral', 'stripe'); wall(1, 'z', 15, 6, 12, 'floral', 'green'); wall(1, 'z', 15, 12, 19, 'stripe', 'green'); wall(1, 'z', 19, 6, 12, 'green', 'tile'); wall(1, 'z', 19, 12, 19, 'green', 'plaster')
wall(1, 'x', 12, 19, 22.5, 'tile', 'plaster'); wall(1, 'x', 12, 22.5, 26, 'plaster', 'plaster'); wall(1, 'z', 22.5, 6, 12, 'tile', 'plaster')
wall(2, 'x', 12, 8, 15, 'stripe', 'blueroom'); wall(2, 'z', 15, 6, 12, 'stripe', 'green'); wall(2, 'z', 15, 12, 19, 'blueroom', 'green'); wall(2, 'z', 19, 6, 12, 'green', 'plaster'); wall(2, 'z', 19, 12, 19, 'green', 'floral'); wall(2, 'x', 12, 19, 26, 'plaster', 'floral')
// погреб
wall(0, 'x', 9, 13, 22, 'brick', 'brick', [], 2.7); wall(0, 'x', 19, 13, 22, 'brick', 'brick', [], 2.7); wall(0, 'z', 13, 9, 19, 'brick', 'brick', [], 2.7); wall(0, 'z', 22, 9, 19, 'brick', 'brick', [], 2.7)
box(0, 15, 15.08, 0, 2.7, 9.5, 14.5, 'brick'); solid(0, 14.98, 15.08, 9.5, 14.5); box(0, 16.3, 16.42, 0, 2.7, 9.08, 14.5, 'brick'); solid(0, 16.3, 16.42, 9.08, 14.5)
box(0, 16.42, 19.3, 0, 2.7, 14.5, 14.62, 'brick'); solid(0, 16.42, 19.3, 14.5, 14.62); box(0, 20.7, 22, 0, 2.7, 14.5, 14.62, 'brick'); solid(0, 20.7, 22, 14.5, 14.62); box(0, 19.3, 20.7, 2.15, 2.7, 14.5, 14.62, 'brick')
// лестницы: ступени, бока, перила
for (let i = 0; i < 15; i++) {
  const z1 = ST.low - i / 3, z0 = z1 - 1 / 3, y = (i + 1) * 0.2
  box(1, ST.x0, ST.x1, y - 0.2, y - 0.03, z0 + 0.02, z1, 'wood'); box(1, ST.x0, ST.x1, y - 0.03, y, z0, z1 + 0.03, 'floor')
  box(0, ST.x0, ST.x1, y - 0.2, y, z0, z1, 'concrete')
}
box(1, 16.3, 16.42, 0, 2.9, 9.42, 12.5, 'green'); for (let i = 0; i < 6; i++) { box(1, 16.3, 16.42, 0, 0.35 + (5 - i) * 0.2, 12.5 + i / 3, 12.5 + (i + 1) / 3, 'green'); box(1, 16.33, 16.38, 0.35 + (5 - i) * 0.2, 1.25 + (5 - i) * 0.2, 12.62 + i / 3, 12.67 + i / 3, 'wood') }
solid(1, 16.3, 16.42, 9.42, 14.5); solid(1, 15, 16.3, 11.95, 12.05); solid(1, 16.25, 16.47, 14.4, 14.6, 0, 1.3); box(1, 16.28, 16.44, 0, 1.3, 14.42, 14.58, 'wood')
box(1, 15, 16.42, 2.1, 2.9, 9.42, 9.58, 'green') // над дверью погреба
for (let z = 9.6; z < 14.5; z += 0.35) box(2, 16.34, 16.38, 0, 0.9, z, z + 0.04, 'wood'); box(2, 16.31, 16.41, 0.9, 0.98, 9.5, 14.55, 'wood'); solid(2, 16.3, 16.42, 9.5, 14.6, 0, 0.95)
for (let x = 15.2; x < 16.3; x += 0.35) box(2, x, x + 0.04, 0, 0.9, 14.5, 14.54, 'wood'); box(2, 15.08, 16.41, 0.9, 0.98, 14.47, 14.57, 'wood'); solid(2, 15, 16.42, 14.45, 14.6, 0, 0.95)

// ---------- мебель: детали в своих координатах, поворот четвертями (перёд смотрит на +z)
type Put = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: string, o?: Partial<Box>) => void
interface Prop { put: Put; sol: (x0: number, x1: number, z0: number, z1: number, y1: number) => void; at: (x: number, z: number) => [number, number]; sh: (k: Shape['kind'], x: number, y: number, z: number, r: number, h: number, m: string, o?: Partial<Shape>) => void; yaw: number }
function prop(l: number, x: number, z: number, rot: number, f: (p: Prop) => void) {
  const c = [1, 0, -1, 0][rot], s = [0, 1, 0, -1][rot], at = (u: number, v: number): [number, number] => [x + u * c + v * s, z - u * s + v * c]
  f({
    at, yaw: rot * Math.PI / 2, put: (x0, x1, y0, y1, z0, z1, m, o) => { const a = at(x0, z0), b = at(x1, z1); box(l, a[0], b[0], y0, y1, a[1], b[1], m, o) },
    sol: (x0, x1, z0, z1, y1) => { const a = at(x0, z0), b = at(x1, z1); solid(l, a[0], b[0], a[1], b[1], 0, y1) },
    sh: (k, u, y, v, r, h, m, o) => { const a = at(u, v); shape(l, k, a[0], y, a[1], r, h, m, { ...o, ry: (o?.ry ?? 0) + rot * Math.PI / 2 }) },
  })
}
const legs = (p: Prop, w: number, d: number, h: number, m: string, t = 0.06) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.put(a * w - (a > 0 ? t : 0), a * w + (a < 0 ? t : 0), 0, h, b * d - (b > 0 ? t : 0), b * d + (b < 0 ? t : 0), m) }
/** взгляд наружу: у игры yaw=0 смотрит в -z */
const outYaw = (rot: number) => rot * Math.PI / 2 + Math.PI
function wardrobe(l: number, x: number, z: number, rot: number, id: string, name = 'шкаф') {
  real(['wliving', 'wkit'].includes(id) ? 'buffet' : ['wcellar', 'wcoal', 'wshed', 'wbanya'].includes(id) ? 'locker' : 'wardrobe', l, x, z, rot, () => prop(l, x, z, rot, p => {
    p.put(-0.65, 0.65, 0, 0.1, -0.3, 0.28, 'wood'); p.put(-0.65, 0.65, 1.95, 2.05, -0.32, 0.33, 'wood'); p.put(-0.65, -0.6, 0.1, 1.95, -0.3, 0.28, 'wood'); p.put(0.6, 0.65, 0.1, 1.95, -0.3, 0.28, 'wood'); p.put(-0.6, 0.6, 0.1, 1.95, -0.3, -0.27, 'wood')
    p.put(-0.6, -0.02, 0.1, 1.95, 0.25, 0.29, 'wood'); p.put(0.02, 0.6, 0.1, 1.95, 0.25, 0.29, 'wood'); p.put(-0.52, -0.1, 1.1, 1.85, 0.29, 0.305, 'pale'); p.put(0.1, 0.52, 1.1, 1.85, 0.29, 0.305, 'pale'); p.sh('ball', -0.06, 1.0, 0.31, 0.025, 0, 'brass'); p.sh('ball', 0.06, 1.0, 0.31, 0.025, 0, 'brass')
    p.sol(-0.65, 0.65, -0.32, 0.3, 2.05); const a = p.at(0, 0.02), s = p.at(0, 0.75); hides.push({ id, l, x: a[0], z: a[1], y: 1.45, yaw: outYaw(rot), sx: s[0], sz: s[1], kind: 'ward', name })
  }))
}
function bed(l: number, x: number, z: number, rot: number, id: string, m: string, own = false) { // изголовье в -z
  real('bed', l, x, z, rot, () => prop(l, x, z, rot, p => {
    legs(p, 0.5, 1, 0.4, 'metal', 0.05); p.put(-0.5, 0.5, 0.36, 0.42, -1, 1, 'metal'); p.put(-0.48, 0.48, 0.42, 0.56, -0.97, 0.97, 'linen'); p.put(-0.51, 0.51, 0.45, 0.6, -0.45, 0.99, m); p.put(-0.36, 0.36, 0.56, 0.68, -0.92, -0.52, 'linen')
    for (const e of [-1, 1]) { const h = e < 0 ? 1.05 : 0.8; p.put(-0.5, 0.5, h - 0.05, h, e * 0.99 - 0.02, e * 0.99 + 0.02, 'metal'); for (let i = -3; i <= 3; i++) p.put(i * 0.15 - 0.01, i * 0.15 + 0.01, 0.42, h, e * 0.99 - 0.01, e * 0.99 + 0.01, 'metal'); p.put(-0.52, -0.47, 0, h, e * 0.99 - 0.025, e * 0.99 + 0.025, 'metal'); p.put(0.47, 0.52, 0, h, e * 0.99 - 0.025, e * 0.99 + 0.025, 'metal') }
    p.sol(-0.52, 0.52, -1.02, 1.02, 0.65); const side = own ? 1 : 1, a = p.at(0, own ? -0.7 : 0.1), s = p.at(side * 0.95, own ? -0.1 : 0.1)
    hides.push({ id, l, x: a[0], z: a[1], y: own ? 0.86 : 0.22, yaw: own ? outYaw(rot) : outYaw(rot) - Math.PI / 2, sx: s[0], sz: s[1], kind: own ? 'own' : 'under', name: own ? 'своя кровать' : 'под кроватью' })
  }), 0, m === 'sofa' ? { swap: { patch: 'velour' } } : {})
}
const TABLE: Record<string, string> = { '0.45 0.3 0.76': 'table_s', '0.5 0.28 0.5': 'table_kid', '0.8 0.35 0.76': 'table_sew', '0.8 0.42 0.76': 'table_desk', '0.55 0.35 0.5': 'table_low', '0.4 0.28 0.76': 'table_bed', '0.75 0.5 0.76': 'table_kit', '1 0.35 0.85': 'table_shed' }, DRESSER: Record<string, string> = { '0.6 0.9': 'dresser60', '0.5 0.75': 'dresser50', '0.45 0.9': 'dresser45', '0.4 0.8': 'dresser40', '0.6 0.85': 'dresser_l', '0.55 0.9': 'dresser55' }
const table = (l: number, x: number, z: number, rot: number, w: number, d: number, h = 0.76, m = 'wood', cl?: string) => real(TABLE[`${w} ${d} ${h}`], l, x, z, rot, () => prop(l, x, z, rot, p => { legs(p, w - 0.05, d - 0.05, h - 0.04, m); p.put(-w, w, h - 0.05, h, -d, d, m); p.put(-w + 0.06, w - 0.06, h - 0.13, h - 0.05, -d + 0.06, d - 0.06, m); if (cl) { p.put(-w - 0.01, w + 0.01, h, h + 0.006, -d - 0.01, d + 0.01, cl); p.put(-w - 0.012, w + 0.012, h - 0.22, h, d + 0.004, d + 0.01, cl) } p.sol(-w, w, -d, d, h) }))
const chair = (l: number, x: number, z: number, rot: number, m = 'wood') => real('chair', l, x, z, rot, () => prop(l, x, z, rot, p => { legs(p, 0.2, 0.2, 0.44, m, 0.04); p.put(-0.22, 0.22, 0.44, 0.48, -0.21, 0.21, m); p.put(-0.22, -0.18, 0.48, 0.95, -0.21, -0.17, m); p.put(0.18, 0.22, 0.48, 0.95, -0.21, -0.17, m); p.put(-0.18, 0.18, 0.62, 0.7, -0.2, -0.18, m); p.put(-0.18, 0.18, 0.84, 0.94, -0.2, -0.18, m); p.sol(-0.22, 0.22, -0.21, 0.21, 0.6) }))
const dresser = (l: number, x: number, z: number, rot: number, w = 0.55, h = 0.9, m = 'wood') => real(DRESSER[`${w} ${h}`], l, x, z, rot, () => prop(l, x, z, rot, p => { p.put(-w, w, 0.06, h - 0.04, -0.24, 0.22, m); p.put(-w - 0.03, w + 0.03, h - 0.04, h, -0.25, 0.26, m); for (let i = 0; i < 3; i++) { const y = 0.1 + i * (h - 0.18) / 3, k = (h - 0.18) / 3 - 0.03; p.put(-w + 0.04, w - 0.04, y, y + k, 0.22, 0.24, 'pale'); p.sh('ball', -w / 2, y + k / 2, 0.25, 0.018, 0, 'brass'); p.sh('ball', w / 2, y + k / 2, 0.25, 0.018, 0, 'brass') } p.sol(-w, w, -0.25, 0.25, h) }))
const shelf = (l: number, x: number, z: number, rot: number, w = 0.6, jars = true, m = 'grey') => {
  real(m === 'wood' ? 'shelf_books' : 'shelf' + Math.round(w * 100), l, x, z, rot, () => prop(l, x, z, rot, p => { for (const s of [-w, w - 0.04]) p.put(s, s + 0.04, 0, 1.9, -0.18, 0.18, m); for (const y of [0.12, 0.62, 1.12, 1.62]) p.put(-w, w, y, y + 0.035, -0.18, 0.18, m); p.sol(-w, w, -0.18, 0.18, 1.9) }))
  if (jars) prop(l, x, z, rot, p => { for (const y of [0.12, 0.62, 1.62]) for (let i = 0; i < Math.floor(w * 6); i++) if ((i * 7 + Math.round(x * 3 + y * 9)) % 4) { const a = p.at(-w + 0.14 + i * 0.165, ((i * 5) % 3 - 1) * 0.04); thing(['jar', 'jarred', 'jargreen'][(i + Math.round(y * 10)) % 3], l, a[0], a[1], rot, y + 0.035, { turn: i * 1.7 }) } })
}
const crates = (l: number, x: number, z: number, n = 3) => prop(l, x, z, 0, p => {
  real('crate_a', l, x, z, 0, () => { p.put(-0.4, 0.4, 0, 0.6, -0.35, 0.35, 'pale') }); if (n > 1) real('crate_b', l, x + 0.685, z, 0, () => { p.put(0.42, 0.95, 0, 0.45, -0.3, 0.3, 'pale') }); if (n > 2) real('crate_c', l, x - 0.02, z, 0, () => { p.put(-0.28, 0.24, 0.6, 1.0, -0.25, 0.25, 'pale') }, 0.6)
  p.sol(-0.4, n > 1 ? 0.95 : 0.4, -0.35, 0.35, n > 2 ? 1 : 0.6)
})
const barrel = (l: number, x: number, z: number) => { real('barrel', l, x, z, 0, () => { box(l, x - 0.22, x + 0.22, 0, 0.88, z - 0.22, z + 0.22, 'wood') }, 0, { turn: x * 7 }); solid(l, x - 0.28, x + 0.28, z - 0.28, z + 0.28, 0, 0.9) }
const rug = (l: number, x: number, z: number, w: number, d: number, y = 0.012) => box(l, x - w, x + w, y - 0.01, y, z - d, z + d, 'rug', { fit: true, thin: true })
/** картинка на стене: rot - куда смотрит */
const frame = (l: number, x: number, y: number, z: number, rot: number, w: number, h: number, m: string, uv?: Shape['uv']) => { thing('frame', l, x, z, rot, y, { s: [w / 0.16, h / 0.16, 1] }); prop(l, x, z, rot, p => { p.sh('quad', 0, y, 0.012, w, h, m, { uv }) }) }
const photo = (l: number, x: number, y: number, z: number, rot: number, i: number, k = 0.13) => frame(l, x, y, z, rot, k, k, 'photos', [(i % 4) / 4, 1 - Math.floor(i / 4) / 2 - 0.5, (i % 4) / 4 + 0.25, 1 - Math.floor(i / 4) / 2])
const bulb = (l: number, x: number, z: number, p: number, c = WARM, y = 2.25, r = 6.5, soft = false) => { shape(l, 'cyl', x, (y + 2.8) / 2 + 0.05, z, 0.006, 2.75 - y, 'black'); thing(soft ? 'abazhur' : 'shade', l, x, z, 0, y + (soft ? 0.02 : 0.06), { lit: soft ? [0.5, 0.26, 0.1] : [0.03, 0.02, 0.01] }); shape(l, 'ball', x, y, z, 0.045, 0, 'bulb'); glow.push({ l, x, y: LY[l] + y, z }); lamp(l, x, y - 0.06, z, c, p, r) }
const candle = (l: number, x: number, y: number, z: number, p = 0.5) => { thing('candle', l, x, z, 0, y, { lit: [0.1, 0.05, 0.015], turn: x * 3 }); shape(l, 'ball', x, y + 0.125, z, 0.012, 0, 'flame'); glow.push({ l, x, y: LY[l] + y + 0.13, z }); lamp(l, x, y + 0.2, z, WARM, p, 4) }

// ваша комната
bed(2, 25.4, 14.1, 0, 'own', 'quilt', true); // стоять слева от кровати
{ const h = hides[hides.length - 1]; h.sx = 24.45; h.sz = 14.3 }
wardrobe(2, 20.6, 18.6, 2, 'wmine'); dresser(2, 21.3, 12.36, 0, 0.6); chair(2, 25.4, 15.75, 3); rug(2, 22.6, 15.4, 1.3, 1.0); candle(2, 21.1, 0.9, 12.35, 0.75); table(2, 22.9, 18.55, 2, 0.45, 0.3); spot(2, 21.6, 0.9, 12.4); spot(2, 22.9, 0.76, 18.5)
// детская
bed(2, 8.65, 17.9, 0, 'ukids', 'quilt'); { const h = hides[hides.length - 1]; h.yaw = -Math.PI / 2 }
wardrobe(2, 14.2, 12.42, 0, 'wkids'); dresser(2, 8.36, 14, 1, 0.5, 0.75, 'pale'); rug(2, 11.5, 15.4, 1.1, 1.1); table(2, 12.4, 18.6, 2, 0.5, 0.28, 0.5, 'pale'); crates(2, 13.7, 14.6, 1); spot(2, 8.4, 0.75, 14.2); spot(2, 12.2, 0.5, 18.6); spot(2, 13.7, 0.6, 14.6)
real('horse', 2, 11.9, 13.1, 1, () => prop(2, 11.9, 13.1, 1, p => { p.put(-0.42, 0.42, 0.52, 0.72, -0.1, 0.1, 'pale'); p.put(0.3, 0.55, 0.7, 1.05, -0.07, 0.07, 'pale'); legs(p, 0.36, 0.13, 0.52, 'wood', 0.05); for (const s of [-0.14, 0.14]) p.put(-0.55, 0.55, 0, 0.05, s - 0.02, s + 0.02, 'wood'); p.sol(-0.5, 0.5, -0.17, 0.17, 0.9) })) // лошадка
for (const [x, z, n, a] of [[11.26, 14.76, 'cube', 0.3], [11.56, 14.96, 'cube2', 1.1], [11.36, 15.16, 'cube', 2]] as const) thing(n, 2, x, z, 0, 0.012, { turn: a }); thing('ball', 2, 12.6, 16.4, 0, 0.01); thing('doll', 2, 8.85, 17.5, 1, 0.6)
bulb(2, 11.5, 15.5, 0.55, [1, 0.55, 0.35])
// швейная
wardrobe(2, 8.42, 10.6, 1, 'wsew'); table(2, 11.4, 6.6, 0, 0.8, 0.35); real('sewing', 2, 11.6, 6.6, 0, () => prop(2, 11.6, 6.6, 0, p => { p.put(-0.2, 0.2, 0.76, 0.8, -0.08, 0.08, 'black'); p.put(-0.2, -0.13, 0.8, 1.02, -0.04, 0.04, 'black'); p.put(-0.2, 0.18, 0.98, 1.06, -0.04, 0.04, 'black'); p.put(0.12, 0.17, 0.84, 1, -0.03, 0.03, 'black'); p.sh('cyl', -0.24, 0.94, 0, 0.09, 0.03, 'metal', { rz: Math.PI / 2 }) }), 0.76); chair(2, 11.4, 7.35, 2)
for (const [x, z] of [[13.6, 11.2], [12.7, 11.4], [8.6, 7.2]]) { thing('dummy', 2, x, z, 0, 0, { turn: x * 5 }); solid(2, x - 0.17, x + 0.17, z - 0.17, z + 0.17, 0, 1.6) }
shelf(2, 13.6, 6.32, 0, 0.7, false); for (let i = 0; i < 5; i++) thing('roll' + i % 3, 2, 13.1 + i * 0.24, 6.32, 0, 0.655); thing('iron_old', 2, 12.05, 6.62, 1, 0.76, { turn: 0.4 }); spot(2, 10.9, 0.76, 6.6); spot(2, 13.6, 1.155, 6.36); bulb(2, 11.4, 8.4, 0.75, SICK)
// кабинет
table(2, 22.4, 8.4, 0, 0.8, 0.42); chair(2, 22.4, 7.6, 0); wardrobe(2, 25.58, 10.8, 3, 'wstudy'); shelf(2, 20.6, 6.32, 0, 0.8, false, 'wood'); for (const y of [0.155, 0.655, 1.155]) thing(y > 0.5 && y < 1 ? 'books2' : 'books', 2, 20.6, 6.32, 0, y); for (const x of [20.1, 20.5, 21.1]) thing('bookpile', 2, x, 6.34, 0, 1.655, { turn: x * 4 }); thing('bookpile', 2, 23.02, 8.6, 0, 0.76); thing('picture', 2, 21.5, 11.92, 2, 1.55)
crates(2, 20.3, 11.4, 1); rug(2, 22.4, 9.4, 1.2, 0.9); candle(2, 21.8, 0.76, 8.3, 0.6); spot(2, 22.7, 0.76, 8.4); spot(2, 20.3, 0.6, 11.4)
real('safe', 2, 25.6, 7.2, 3, () => prop(2, 25.6, 7.2, 3, p => { p.put(-0.35, 0.35, 0, 0.75, -0.3, 0.3, 'metal'); p.put(-0.3, 0.3, 0.06, 0.69, 0.3, 0.325, 'metal'); p.sh('cyl', 0.1, 0.4, 0.34, 0.06, 0.03, 'brass', { rx: Math.PI / 2 }); p.put(-0.2, -0.16, 0.3, 0.46, 0.325, 0.36, 'brass'); p.sol(-0.35, 0.35, -0.3, 0.33, 0.75) })) // сейф
// коридор второго этажа
dresser(2, 18.72, 10.6, 3, 0.45); candle(2, 18.72, 0.9, 10.4, 0.9); spot(2, 18.7, 0.9, 10.85); rug(2, 17.7, 16.2, 0.7, 1.6); for (let i = 0; i < 4; i++) photo(2, 15.1, 1.6, 15.1 + i * 0.4, 1, i + 1, 0.11)
bulb(2, 17.4, 8, 0.45, WARM)
// прихожая
real('clock', 1, 18.7, 13.2, 3, () => prop(1, 18.7, 13.2, 3, p => { p.put(-0.25, 0.25, 0, 0.3, -0.18, 0.18, 'wood'); p.put(-0.2, 0.2, 0.3, 1.5, -0.15, 0.13, 'wood'); p.put(-0.26, 0.26, 1.5, 2.0, -0.18, 0.18, 'wood'); p.put(-0.3, 0.3, 2.0, 2.08, -0.2, 0.2, 'wood'); p.sh('cyl', 0, 1.75, 0.185, 0.19, 0.012, 'dial', { rx: Math.PI / 2 }); p.put(-0.012, 0.012, 1.75, 1.9, 0.192, 0.197, 'black'); p.put(-0.01, 0.1, 1.74, 1.76, 0.192, 0.197, 'black'); p.sh('cyl', 0.03, 0.7, 0.14, 0.07, 0.012, 'brass', { rx: Math.PI / 2 }); p.sol(-0.26, 0.26, -0.18, 0.18, 2.05) })) // часы
export const CLOCK: Point = { l: 1, x: 18.6, y: 1.7, z: 13.2 }
wardrobe(1, 15.5, 18.3, 1, 'whall'); { const h = hides[hides.length - 1]; h.name = 'шкаф с шубами' }
dresser(1, 18.7, 11, 3, 0.4, 0.8); spot(1, 18.7, 0.8, 11); rug(1, 17.5, 16.6, 0.7, 1.6); bulb(1, 17.5, 16.3, 0.95); thing('boots', 1, 18.72, 18.05, 3); thing('boots', 1, 18.74, 18.4, 3, 0, { turn: 0.2, s: [0.85, 0.85, 0.85] }); thing('slippers', 1, 18.72, 18.72, 3); thing('coats', 1, 18.92, 15.3, 3, 1.72)
// зал
real('sofa', 1, 11.95, 12.45, 0, () => prop(1, 11.95, 12.45, 0, p => { p.put(-0.95, 0.95, 0.08, 0.42, -0.3, 0.42, 'sofa'); p.put(-0.95, 0.95, 0.42, 0.9, -0.34, -0.12, 'sofa'); for (const s of [-1, 1]) p.put(s * 0.95 - 0.1, s * 0.95 + 0.1, 0.08, 0.62, -0.34, 0.42, 'sofa'); p.sol(-1.05, 1.05, -0.36, 0.42, 0.9) }))
rug(1, 11.5, 15.2, 1.7, 1.2); box(1, 10.75, 13.15, 1.15, 2.35, 12.08, 12.095, 'rug', { fit: true, thin: true }); table(1, 11.6, 14.6, 0, 0.55, 0.35, 0.5); spot(1, 11.4, 0.5, 14.6)
real('tv', 1, 8.45, 16.8, 1, () => prop(1, 8.45, 16.8, 1, p => { legs(p, 0.45, 0.22, 0.5, 'wood'); p.put(-0.5, 0.5, 0.5, 0.55, -0.25, 0.25, 'wood'); p.put(-0.38, 0.38, 0.55, 1.12, -0.24, 0.16, 'wood'); p.put(-0.33, 0.33, 0.6, 1.07, 0.16, 0.18, 'black'); p.sol(-0.5, 0.5, -0.25, 0.25, 1.1) })) // телевизор
export const TV: Point = { l: 1, x: 8.64, y: 0.84, z: 16.8 }
wardrobe(1, 14.55, 13.6, 3, 'wliving', 'сервант'); dresser(1, 12.2, 18.6, 2, 0.6, 0.85); spot(1, 12.5, 0.85, 18.55); bulb(1, 11.6, 15.8, 0.8, WARM, 2.25, 6.5, true); thing('radio', 1, 11.93, 18.62, 2, 0.852); thing('lace', 1, 11.93, 18.6, 0, 0.85); thing('vase', 1, 12.62, 18.7, 0, 0.85)
for (let i = 0; i < 8; i++) photo(1, 14.9, 1.35 + (i % 2) * 0.42, 14.75 + Math.floor(i / 2) * 0.4, 3, i, 0.14)
/** кресло-качалка, где она дремлет; рисует его игра, оно качается */
export const ROCK = { l: 1, x: 9.6, z: 14.1, yaw: 2.4 }; solid(1, 9.2, 10, 13.7, 14.5, 0, 0.7)
// спальня бабы Зины
bed(1, 8.65, 10.8, 0, 'ugbed', 'sofa'); { const h = hides[hides.length - 1]; h.sx = 9.65; h.yaw = -Math.PI / 2; h.sz = 10.6 }
wardrobe(1, 13, 6.42, 0, 'wgbed'); dresser(1, 14.6, 10.4, 3, 0.55); spot(1, 14.55, 0.9, 10.2); table(1, 9.9, 6.55, 0, 0.4, 0.28); spot(1, 9.8, 0.76, 6.6); real('chest', 1, 12.4, 11.6, 2, () => prop(1, 12.4, 11.6, 2, p => { p.put(-0.45, 0.45, 0, 0.5, -0.27, 0.27, 'wood'); p.put(-0.46, 0.46, 0.5, 0.56, -0.28, 0.28, 'metal'); p.sol(-0.46, 0.46, -0.28, 0.28, 0.56) })); spot(1, 12.4, 0.56, 11.6)
thing('icon', 1, 8.085, 6.85, 1, 2.2); thing('icon', 1, 8.45, 6.085, 0, 2.2); thing('deer', 1, 8.085, 10.85, 1, 1.5); prop(1, 8.25, 6.25, 0, p => { p.put(-0.15, 0.25, 1.85, 1.88, -0.15, 0.2, 'wood') }); shape(1, 'ball', 8.3, 1.93, 6.35, 0.03, 0, 'redlamp'); glow.push({ l: 1, x: 8.3, y: 1.93, z: 6.35 }); lamp(1, 8.45, 1.95, 6.5, RED, 0.42, 6); rug(1, 11.3, 9, 1.2, 0.9)
// кухня
real('stove', 1, 25.3, 14, 3, () => prop(1, 25.3, 14, 3, p => { p.put(-0.8, 0.8, 0, 0.95, -0.6, 0.6, 'plaster'); p.put(-0.8, 0.8, 0.95, 2.78, -0.6, 0.05, 'plaster'); p.put(-0.25, 0.25, 0.3, 0.7, 0.6, 0.62, 'metal'); p.put(-0.4, 0.4, 0.95, 0.965, 0.1, 0.55, 'metal'); p.sh('quad', 0, 0.36, 0.59, 0.2, 0.02, 'flame'); p.sol(-0.8, 0.8, -0.6, 0.62, 2.7) })); lamp(1, 24.4, 0.5, 14, [1, 0.4, 0.12], 0.4, 4.5)
table(1, 22.4, 15.4, 0, 0.75, 0.5, 0.76, 'wood', 'linen'); chair(1, 21.4, 15.4, 1); chair(1, 23.4, 15.6, 3); chair(1, 22.2, 16.2, 2); real('samovar', 1, 22.6, 15.3, 0, () => prop(1, 22.6, 15.3, 0, p => { p.sh('cyl', 0, 0.95, 0, 0.13, 0.28, 'brass', { r2: 0.1 }); p.sh('cyl', 0, 1.14, 0, 0.07, 0.1, 'brass'); p.sh('cyl', 0, 0.79, 0, 0.07, 0.06, 'brass'); p.sh('cyl', 0, 1.23, 0, 0.055, 0.09, 'linen', { r2: 0.07 }) }), 0.767) // самовар
export const TEA: Point & { sx: number; sz: number } = { l: 1, x: 22.15, y: 0.8, z: 15.55, sx: 22.6, sz: 14.5 }
thing('cup', 1, TEA.x, TEA.z, 0, 0.767)
real('counter', 1, 21.9, 18.55, 2, () => prop(1, 21.9, 18.55, 2, p => { p.put(-1.1, 1.1, 0, 0.85, -0.3, 0.28, 'pale'); p.put(-1.12, 1.12, 0.85, 0.89, -0.32, 0.31, 'metal'); for (let i = 0; i < 4; i++) p.put(-1.06 + i * 0.54, -0.58 + i * 0.54, 0.1, 0.8, 0.28, 0.3, 'grey'); p.sol(-1.1, 1.1, -0.32, 0.31, 0.89) })); spot(1, 21.4, 0.89, 18.55); spot(1, 22.6, 0.89, 18.55)
wardrobe(1, 25.58, 17.6, 3, 'wkit', 'буфет'); bulb(1, 22.4, 15.4, 0.95, WARM, 2.25, 6.5, true); thing('utensils', 1, 19.08, 13.6, 1, 1.62); thing('broom', 1, 19.2, 12.3)
// ванная
real('tub', 1, 21.7, 10.95, 1, () => prop(1, 21.7, 10.95, 1, p => { p.put(-0.85, 0.85, 0.12, 0.6, -0.38, -0.32, 'linen'); p.put(-0.85, 0.85, 0.12, 0.6, 0.32, 0.38, 'linen'); p.put(-0.85, -0.79, 0.12, 0.6, -0.32, 0.32, 'linen'); p.put(0.79, 0.85, 0.12, 0.6, -0.32, 0.32, 'linen'); p.put(-0.8, 0.8, 0.12, 0.42, -0.33, 0.33, 'darkwater'); p.sol(-0.85, 0.85, -0.38, 0.38, 0.6) }))
real('toilet', 1, 19.6, 11.3, 1, () => prop(1, 19.6, 11.3, 1, p => { p.sh('cyl', 0, 0.2, 0.05, 0.13, 0.4, 'linen', { r2: 0.18 }); p.put(-0.2, 0.2, 0.4, 0.44, -0.15, 0.3, 'pale'); p.put(-0.2, 0.2, 0.44, 0.85, -0.3, -0.15, 'linen'); p.sol(-0.2, 0.2, -0.3, 0.3, 0.6) })); real('sink', 1, 20.3, 6.35, 0, () => prop(1, 20.3, 6.35, 0, p => { p.put(-0.3, 0.3, 0.72, 0.85, -0.22, 0.22, 'linen'); p.sh('cyl', 0, 0.36, 0, 0.07, 0.72, 'linen'); p.sol(-0.3, 0.3, -0.25, 0.22, 0.85) })); bulb(1, 20.6, 8.6, 0.6, SICK); spot(1, 20.45, 0.765, 6.4); wardrobe(1, 22.08, 6.78, 3, 'wbath', 'бельевой шкаф')
// кладовая
shelf(1, 25.75, 8.6, 3, 1.2); shelf(1, 25.75, 11, 3, 0.7); crates(1, 23.1, 11.3, 1); barrel(1, 22.95, 7); spot(1, 25.72, 1.155, 8.4); spot(1, 23.1, 0.6, 11.3); bulb(1, 24.3, 9, 0.4, SICK)
thing('bucket', 1, 22.2, 9.85); thing('saw', 1, 1.6, 23.6, 1, 1.6); thing('axe', 1, 4.62, 9.3, 0, 0, { turn: 1.2 }); thing('basin', 1, 31.95, 12.7, 0, 0.446)
// погреб
shelf(0, 13.3, 12, 1, 1.2); shelf(0, 13.3, 17, 1, 0.9); barrel(0, 13.45, 18.55); barrel(0, 14.1, 18.6); barrel(0, 21.4, 18.4); crates(0, 18, 18.5, 3); wardrobe(0, 13.9, 9.5, 0, 'wcellar', 'старый шкаф'); real('coalpile', 0, 18, 9.8, 0, () => prop(0, 18, 9.8, 0, p => { p.put(-1.3, 1.3, 0, 0.35, -0.7, 0.5, 'coal'); p.put(-1.0, 0.8, 0.35, 0.65, -0.7, 0.1, 'coal'); p.put(-0.6, 0.5, 0.65, 0.85, -0.7, -0.3, 'coal'); p.sol(-1.3, 1.3, -0.72, 0.5, 0.7) })); wardrobe(0, 16.86, 13, 1, 'wcoal', 'угольный шкаф')
spot(0, 13.35, 1.155, 12, 'cellar'); spot(0, 13.35, 1.155, 17, 'cellar'); spot(0, 18, 1, 18.5, 'cellar'); spot(0, 14.1, 0.865, 18.6, 'cellar'); bulb(0, 18.5, 16.8, 0.65, SICK, 2.1); candle(0, 18.3, 0.65, 9.6, 0.45)
/** решётка старого хода, лебёдка и щиток */
export const GRATE = { l: 0, x: 22, z: 11, w: 1.2 }, WINCH: Point = { l: 0, x: 21.7, y: -1.95, z: 13 }, PANEL: Point = { l: 0, x: 21.8, y: -1.5, z: 16.4 }, SAFE: Point = { l: 2, x: 25.3, y: 3.42, z: 7.2 }
real('winch', 0, 21.75, 13, 3, () => prop(0, 21.75, 13, 3, p => { p.put(-0.3, 0.3, 0, 0.9, -0.2, 0.1, 'metal'); p.sh('cyl', 0, 1.05, -0.05, 0.13, 0.5, 'metal', { rz: Math.PI / 2 }); p.sol(-0.32, 0.32, -0.25, 0.2, 1.1) })); real('fusebox', 0, 21.9, 16.4, 3, () => prop(0, 21.9, 16.4, 3, p => { p.put(-0.2, 0.2, 1.25, 1.75, 0, 0.1, 'metal') }))
box(0, 21.9, 21.93, 2.0, 2.12, 11 - 0.75, 11 + 0.75, 'metal'); for (const s of [-0.7, 0.62]) box(0, 21.86, 21.93, 0, 2.05, 11 + s, 11 + s + 0.08, 'metal'); box(0, 21.905, 21.915, 0, 2, 10.4, 11.6, 'void')

// ---------- двор
const fence = (axis: 'x' | 'z', c: number, a: number, b: number) => { for (let p = a; p < b; p += 2) { const e = Math.min(b, p + 2), h = 1.95 + ((p * 7) % 5) * 0.03; axis === 'x' ? box(1, p + 0.02, e - 0.02, 0, h, c - 0.03, c + 0.03, 'grey') : box(1, c - 0.03, c + 0.03, 0, h, p + 0.02, e - 0.02, 'grey'); axis === 'x' ? box(1, p, e, h, h + 0.06, c - 0.05, c + 0.05, 'snow') : box(1, c - 0.05, c + 0.05, h, h + 0.06, p, e, 'snow') } axis === 'x' ? solid(1, a, b, c - 0.1, c + 0.1) : solid(1, c - 0.1, c + 0.1, a, b) }
fence('x', 0.4, 0.4, 33.6); fence('x', 31.6, 0.4, 16.4); fence('x', 31.6, 18.6, 33.6); fence('z', 0.4, 0.4, 31.6); fence('z', 33.6, 0.4, 31.6)
export const GATE: Point = { l: 1, x: 17.5, y: 1.1, z: 31.6 }
for (const s of [-1, 1]) { box(1, 17.5 + s * 1.1 - 0.12, 17.5 + s * 1.1 + 0.12, 0, 2.5, 31.48, 31.72, 'wood'); box(1, 17.5 + s * 0.53 - 0.5, 17.5 + s * 0.53 + 0.5, 0.08, 2.1, 31.57, 31.63, 'grey') } box(1, 16.2, 18.8, 2.5, 2.62, 31.4, 31.8, 'snow'); solid(1, 16.4, 18.6, 31.5, 31.7)
function hut(x0: number, x1: number, z0: number, z1: number, m: string, inn: string, door: 'w' | 'e') {
  slab(1, x0, x1, z0, z1, 'grey', 0.0); wall(1, 'x', z0, x0, x1, m, inn, [], 2.5); wall(1, 'x', z1, x0, x1, inn, m, [], 2.5); wall(1, 'z', x0, z0, z1, m, inn, door === 'w' ? [] : [{ at: (z0 + z1) / 2, w: 0.7, lo: 1.2, hi: 1.8 }], 2.5, -1); wall(1, 'z', x1, z0, z1, inn, m, door === 'e' ? [] : [{ at: (z0 + z1) / 2, w: 0.7, lo: 1.2, hi: 1.8 }], 2.5, 1)
  box(1, x0 - 0.3, x1 + 0.3, 2.5, 2.6, z0 - 0.3, z1 + 0.3, 'grey'); box(1, x0 - 0.35, x1 + 0.35, 2.6, 2.85, z0 - 0.35, z1 + 0.35, 'snow')
}
hut(1.5, 7, 19.5, 25, 'grey', 'grey', 'e'); hut(28, 33, 9, 15, 'log', 'pale', 'w')
table(1, 2.1, 21.6, 1, 1, 0.35, 0.85); shelf(1, 4.4, 19.85, 0, 1.1, false); wardrobe(1, 5.8, 24.55, 2, 'wshed'); crates(1, 2.6, 24.3, 3); spot(1, 2.1, 0.85, 21.2, 'shed'); spot(1, 4.4, 1.155, 19.9, 'shed'); spot(1, 2.6, 1, 24.3, 'shed'); candle(1, 2.1, 0.85, 22.2, 0.5)
real('sauna_stove', 1, 32.4, 10, 3, () => prop(1, 32.4, 10, 3, p => { p.put(-0.7, 0.7, 0, 1, -0.45, 0.45, 'brick'); p.put(-0.25, 0.25, 1, 2.5, -0.35, 0.1, 'brick'); p.put(-0.22, 0.22, 0.25, 0.6, 0.45, 0.47, 'metal'); p.sh('quad', 0, 0.3, 0.474, 0.17, 0.02, 'flame'); p.sol(-0.7, 0.7, -0.45, 0.47, 2.5) })); lamp(1, 31.6, 0.45, 10, [1, 0.42, 0.14], 0.7, 5.5); real('sauna_bench', 1, 32.3, 13.4, 3, () => prop(1, 32.3, 13.4, 3, p => { p.put(-1.3, 1.3, 0.4, 0.46, -0.2, 0.5, 'pale'); p.put(-1.3, 1.3, 0.9, 0.96, -0.55, 0, 'pale'); p.put(-1.3, -1.2, 0, 0.9, -0.5, 0.4, 'pale'); p.put(1.2, 1.3, 0, 0.9, -0.5, 0.4, 'pale'); p.sol(-1.3, 1.3, -0.55, 0.5, 0.96) })); barrel(1, 28.6, 14.4); wardrobe(1, 29.6, 9.42, 0, 'wbanya', 'предбанник'); spot(1, 31.95, 0.46, 13.9, 'yard'); spot(1, 28.6, 0.865, 14.4, 'yard')
// колодец
real('well', 1, 28.5, 24, 0, () => { box(1, 27.95, 29.05, 0, 0.85, 23.45, 24.55, 'concrete'); box(1, 27.6, 29.4, 1.8, 1.9, 23.4, 24.6, 'snow') }); solid(1, 27.95, 29.05, 23.45, 24.55, 0, 0.9); real('crate_b', 1, 29.55, 24, 0, () => { box(1, 29.3, 29.8, 0, 0.5, 23.7, 24.3, 'pale') }, 0, { s: [1, 1.11, 1] }); solid(1, 29.3, 29.8, 23.7, 24.3, 0, 0.5); spot(1, 29.55, 0.5, 24, 'yard')
// бельё: простыни закрывают обзор
for (const z of [24, 26.4]) { for (const x of [20.4, 26]) { box(1, x - 0.05, x + 0.05, 0, 2, z - 0.05, z + 0.05, 'wood') } box(1, 20.4, 26, 1.9, 1.91, z - 0.005, z + 0.005, 'black', { thin: true }); for (const [a, b] of z === 24 ? [[20.8, 22.2], [23.6, 25.2]] : [[21.6, 23.2], [23.8, 25.4]]) { real(b - a < 1.5 ? 'sheet14' : 'sheet16', 1, (a + b) / 2, z, 0, () => { box(1, a, b, 0.35, 1.9, z - 0.01, z + 0.01, 'linen') }); solid(1, a, b, z - 0.04, z + 0.04, 0.35, 1.9) } }
// поленница, будка, яблони, баба снежная
for (const [x, z] of [[4, 8.2], [4, 9.8]]) { real('woodpile', 1, x, z, 0, () => { box(1, x - 0.46, x + 0.46, 0, 1.15, z - 0.72, z + 0.72, 'log') }); solid(1, x - 0.5, x + 0.5, z - 0.75, z + 0.75, 0, 1.2) } spot(1, 4, 1.22, 8.2, 'yard')
real('doghouse', 1, 11.5, 22, 0, () => prop(1, 11.5, 22, 0, p => { p.put(-0.5, 0.5, 0, 0.8, -0.6, 0.55, 'grey'); p.put(-0.62, 0.62, 0.8, 0.95, -0.7, 0.72, 'snow'); p.put(-0.2, 0.2, 0.05, 0.55, 0.55, 0.56, 'void'); p.sol(-0.55, 0.55, -0.65, 0.6, 0.95) })); spot(1, 11.5, 1.215, 22.1, 'yard')
export const TREES: [number, number, number][] = [[4, 14.5, 1], [10, 27.6, 1.15], [13.8, 24.8, 0.9], [31.2, 20, 1.1], [6, 3.2, 1], [15, 2.8, 1.2], [29, 3.4, 1], [30.8, 28.6, 0.95]]
for (const [x, z, k] of TREES) { thing('tree' + Math.round(x + z) % 3, 1, x, z, 0, 0, { turn: x, s: [k, k, k] }); solid(1, x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 1.8) }
thing('snowman', 1, 14.6, 28.6); solid(1, 14.2, 15, 28.2, 29, 0, 1.5)
// крыльцо: навес и фонарь
box(1, 16.3, 18.7, 2.35, 2.45, 19.08, 20.6, 'grey'); box(1, 16.2, 18.8, 2.45, 2.62, 19.08, 20.7, 'snow'); for (const x of [16.4, 18.6]) { box(1, x - 0.06, x + 0.06, 0, 2.35, 20.4, 20.52, 'wood'); solid(1, x - 0.06, x + 0.06, 20.4, 20.52) } lamp(1, 17.5, 2.15, 19.6, WARM, 1.1, 9); shape(1, 'ball', 17.5, 2.24, 19.6, 0.06, 0, 'bulb'); glow.push({ l: 1, x: 17.5, y: 2.24, z: 19.6 })
box(1, 24, 25, 0, 0.02, 5.4, 6, 'pale', { thin: true })

// фронтоны под крышу
for (let i = 0; i < 10; i++) { const y = 2.9 + i * 0.31, k = i * 0.68; for (const x of [8, 26]) box(2, x - 0.08, x + 0.08, y, y + 0.31, 6 + k, 19 - k, 'log') }
/** скаты крыши: [z и y у карниза, z и y у конька] */
export const ROOF = { x0: 7.3, x1: 26.7, eaves: [5.2, 19.8], ye: LY[2] + 2.62, ridge: 12.5, yr: LY[2] + 6.15 }

/** скрипучие половицы */
export const BOARDS: { l: number; x: number; z: number }[] = [{ l: 2, x: 17.6, z: 13 }, { l: 2, x: 17.4, z: 15.6 }, { l: 2, x: 20.2, z: 16.2 }, { l: 2, x: 11.8, z: 16.8 }, { l: 2, x: 12, z: 9.2 }, { l: 2, x: 21.6, z: 9.9 }, { l: 1, x: 17.4, z: 8.6 }, { l: 1, x: 17.8, z: 14.8 }, { l: 1, x: 12.8, z: 16.6 }, { l: 1, x: 20.6, z: 13.6 }, { l: 1, x: 11.2, z: 9.8 }, { l: 1, x: 24, z: 10.2 }]
export const TRAPS: { l: number; x: number; z: number }[] = [{ l: 1, x: 17.6, z: 12.4 }, { l: 2, x: 17.9, z: 7.4 }, { l: 1, x: 10.9, z: 17.3 }, { l: 2, x: 13, z: 15.5 }, { l: 1, x: 23.8, z: 16.8 }, { l: 1, x: 13.2, z: 8.6 }, { l: 2, x: 22.6, z: 16.9 }, { l: 0, x: 19.8, z: 15.6 }]

/** рисунки Алёши: на каждом цифра кода */
export const DRAWINGS: Point[] = [{ l: 2, x: 8.3, y: 3.76, z: 13.7 }, { l: 1, x: 23, y: 0.77, z: 15.7 }, { l: 1, x: 14.62, y: 0.91, z: 10.75 }, { l: 1, x: 32, y: 0.97, z: 12.6 }]
export const NOTES: (Point & { title: string; text: string })[] = [
  { l: 2, x: 21, y: 3.91, z: 12.5, title: 'Записка под свечой', text: 'Если ты это читаешь, ты лежишь в моей кровати.\n\nПока она поёт, она не знает, где ты. Замолчала: значит, услышала.\n\nКогда бьют часы, беги в кровать, ложись и закрой глаза. Не открывай, пока не уйдёт. Она любит, когда внучек спит. После этого она сама дремлет в кресле.\n\nЯ продержался четыре ночи.\n\nСергей, водитель' },
  { l: 1, x: 18.65, y: 0.81, z: 10.75, title: 'Листок из календаря', text: '14 января 1987.\n\nАлёша ночью вышел во двор искать мишку. Калитку не закрыли. Я уснула в кресле и не слыхала.\n\nСледочки до реки. Дальше льда нету.\n\nБольше не сплю. Больше ни одной двери не оставлю открытой.' },
  { l: 1, x: 11.85, y: 0.51, z: 14.5, title: 'На обороте фотографии', text: 'Внучек первый. Алёша. Шесть лет.\nВнучек второй. Плакал.\nВнучек третий. Всё просил телефон.\nВнучек четвёртый. Хороший, тихий.\nВнучек пятый.\nВнучек шестой.\nВнучек седьмой. Сергей. Бегал много.\n\nВосьмую рамку купила. Пустая пока.' },
  { l: 2, x: 22.1, y: 3.77, z: 8.55, title: 'Тетрадь деда', text: 'Мишку я нашёл на льду, у самой промоины. Зине не сказал. Не смог. Запер в сейф.\n\nКод знают только Алёшкины рисунки: он их сам пронумеровал, а цифру на каждом вывел большую. Четыре рисунка: в детской, на кухне, у Зины в спальне и в бане.\n\nЕсли она когда-нибудь увидит мишку, может, уснёт наконец.' },
  { l: 1, x: 25.7, y: 1.17, z: 9, title: 'Огрызок газеты', text: 'На полях карандашом:\n\nПод домом старый ход к реке, ещё прадед копал. Решётку держит лебёдка. Дед снял с неё ручку и выкрутил пробку из щитка, чтобы Алёшка не лазил.\n\nГремит она на весь дом. Крутить надо, когда бабка спит.' },
  { l: 1, x: 2.05, y: 0.87, z: 20.9, title: 'Нацарапано на доске', text: 'Она ходит по следам. На снегу не спрячешься.\n\nНо ходит медленно. По кругу вокруг дома можно водить её хоть до утра. Только ноги мёрзнут.' },
]
