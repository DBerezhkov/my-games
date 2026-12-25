/** Лагерь «Тихая вода». Одно описание для сервера и для рендера. X на восток, Z на юг, 1 единица = 1 м. */
import { rng } from './rng'
export type Rect = { x0: number, z0: number, x1: number, z1: number }
export type Side = 'N' | 'S' | 'W' | 'E'
export type Wall = Rect & { b: number, side: Side | 'in' }
export type Door = Rect & { id: number, b: number, x: number, z: number, axis: 'x' | 'z', open: boolean, barricade: boolean }
export type Win = Rect & { id: number, b: number, x: number, z: number, axis: 'x' | 'z' }
export type Building = Rect & { id: string, i: number, x: number, z: number, floor: 'wood' | 'concrete' | 'wet', roof: number, light: [number, number][] }
export type PropKind = keyof typeof PROP
/** w вдоль X, d вдоль Z при q = 0. solid держит тело, see закрывает обзор. */
export const PROP = {
  bunk: { w: 0.95, d: 2, h: 1.8, solid: 1, see: 0 }, table: { w: 3.2, d: 0.9, h: 0.78, solid: 1, see: 0 }, bench: { w: 3.2, d: 0.35, h: 0.45, solid: 1, see: 0 },
  counter: { w: 3, d: 0.7, h: 0.95, solid: 1, see: 0 }, stove: { w: 1.4, d: 0.8, h: 0.95, solid: 1, see: 0 }, shelf: { w: 1.8, d: 0.45, h: 1.9, solid: 1, see: 1 },
  cabinet: { w: 0.9, d: 0.5, h: 1.75, solid: 1, see: 0 }, crate: { w: 0.8, d: 0.6, h: 0.6, solid: 1, see: 0 }, fridge: { w: 0.8, d: 0.7, h: 1.8, solid: 1, see: 0 }, trunk: { w: 0.9, d: 0.5, h: 0.5, solid: 1, see: 0 },
  locker: { w: 0.9, d: 0.65, h: 2, solid: 1, see: 0 }, desk: { w: 1.5, d: 0.7, h: 0.76, solid: 1, see: 0 }, medbed: { w: 0.85, d: 2, h: 0.7, solid: 1, see: 0 }, screen: { w: 1.8, d: 0.2, h: 1.8, solid: 1, see: 1 },
  barrel: { w: 0.62, d: 0.62, h: 0.9, solid: 1, see: 0 }, workbench: { w: 2.2, d: 0.7, h: 0.9, solid: 1, see: 0 }, basin: { w: 0.6, d: 0.6, h: 0.2, solid: 0, see: 0 }, tires: { w: 0.8, d: 0.8, h: 0.8, solid: 1, see: 0 },
  car: { w: 4.6, d: 1.95, h: 1.5, solid: 1, see: 0 }, boat: { w: 4, d: 1.6, h: 0.8, solid: 0, see: 0 }, bus: { w: 8.4, d: 2.5, h: 2.7, solid: 1, see: 1 },
  pump: { w: 2.4, d: 1.3, h: 1.5, solid: 1, see: 0 }, pipes: { w: 4, d: 0.5, h: 2.2, solid: 1, see: 0 }, panel: { w: 2.2, d: 0.35, h: 2, solid: 1, see: 0 }, transformer: { w: 1.7, d: 1.3, h: 1.9, solid: 1, see: 1 },
  radio: { w: 1.7, d: 0.75, h: 1.3, solid: 1, see: 0 }, tower: { w: 1.6, d: 1.6, h: 9, solid: 1, see: 0 }, watertank: { w: 2.8, d: 2.8, h: 4, solid: 1, see: 1 },
  woodpile: { w: 2.6, d: 0.9, h: 1.7, solid: 1, see: 1 }, rock: { w: 2.2, d: 1.7, h: 1.3, solid: 1, see: 0 }, boulder: { w: 3.2, d: 2.6, h: 2.3, solid: 1, see: 1 }, fire: { w: 1.5, d: 1.5, h: 0.5, solid: 1, see: 0 }, log: { w: 2, d: 0.45, h: 0.42, solid: 1, see: 0 },
  board: { w: 2, d: 0.25, h: 2, solid: 1, see: 0 }, canopy: { w: 5, d: 3.6, h: 2.8, solid: 0, see: 0 }, bell: { w: 0.4, d: 0.4, h: 2.1, solid: 1, see: 0 }, lamppost: { w: 0.24, d: 0.24, h: 4, solid: 1, see: 0 },
  picnic: { w: 2, d: 1.6, h: 0.78, solid: 1, see: 0 }, flag: { w: 0.2, d: 0.2, h: 6, solid: 1, see: 0 }, canoe: { w: 4, d: 0.9, h: 0.9, solid: 1, see: 0 }, outhouse: { w: 1.4, d: 1.4, h: 2.4, solid: 1, see: 1 },
  chair: { w: 0.45, d: 0.45, h: 0.9, solid: 0, see: 0 }, rug: { w: 2.4, d: 1.6, h: 0.02, solid: 0, see: 0 }, garland: { w: 8, d: 0.1, h: 2.4, solid: 0, see: 0 }, lever: { w: 0.4, d: 0.3, h: 1.2, solid: 0, see: 0 }, keypad: { w: 0.3, d: 0.12, h: 1.5, solid: 0, see: 0 }, checklamp: { w: 0.4, d: 0.5, h: 2.1, solid: 0, see: 0 },
} as const
export type Prop = { kind: PropKind, x: number, z: number, q: number }
export type Zone = 'kpp' | 'garage' | 'radio' | 'med' | 'mess' | 'power' | 'cabinA' | 'cabinB' | 'pump' | 'yard'
export type Box = { id: number, x: number, z: number, zone: Zone, kind: PropKind, q: number }
export type Spot = { x: number, z: number }
export type Light = { x: number, z: number, r: number, b: number, color: number, k: number }

export const W = 120, H = 96, WATER = 105, T = 0.12
export const PIER: Rect = { x0: 96, z0: 62, x1: 114, z1: 66 }
export const GATE: Rect = { x0: -0.2, z0: 12, x1: 0.2, z1: 18 }
export const FIRE = { x: 48, z: 62, r: 4 }

const walls: Wall[] = [], doors: Door[] = [], windows: Win[] = [], buildings: Building[] = [], props: Prop[] = [], boxes: Box[] = [], lockers: (Spot & { id: number, b: number, q: number })[] = []
type Hole = { at: number, side: Side, open?: boolean, bar?: boolean }
const DOOR = 0.8, WIN = 0.75
function house(id: Zone, x: number, z: number, w: number, d: number, floor: Building['floor'], roof: number, ds: Hole[], ws: Hole[], light: [number, number][]) {
  const b: Building = { id, i: buildings.length, x, z, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, floor, roof, light }; buildings.push(b)
  for (const side of ['N', 'S', 'W', 'E'] as Side[]) {
    const alongX = side === 'N' || side === 'S', c = side === 'N' ? b.z0 : side === 'S' ? b.z1 : side === 'W' ? b.x0 : b.x1, a0 = alongX ? b.x0 - T : b.z0 + T, a1 = alongX ? b.x1 + T : b.z1 - T
    line(b.i, side, alongX ? 'x' : 'z', c, a0, a1, ds.filter(h => h.side === side), ws.filter(h => h.side === side))
  }
  return b
}
function line(b: number, side: Wall['side'], axis: 'x' | 'z', c: number, a0: number, a1: number, ds: Hole[], ws: Hole[], gaps: number[] = []) {
  const r = (p: number, q: number): Rect => axis === 'x' ? { x0: p, x1: q, z0: c - T, z1: c + T } : { x0: c - T, x1: c + T, z0: p, z1: q }, at = (p: number) => axis === 'x' ? { x: p, z: c } : { x: c, z: p }
  const hs = [...ds.map(h => ({ p: h.at, r: DOOR, f: () => doors.push({ ...r(h.at - DOOR, h.at + DOOR), ...at(h.at), id: doors.length, b, axis, open: !!h.open, barricade: !!h.bar }) })), ...ws.map(h => ({ p: h.at, r: WIN, f: () => windows.push({ ...r(h.at - WIN, h.at + WIN), ...at(h.at), id: windows.length, b, axis }) })), ...gaps.map(g => ({ p: g, r: 1, f: () => 0 }))].sort((p, q) => p.p - q.p)
  let a = a0; for (const h of hs) { if (h.p - h.r > a) walls.push({ ...r(a, h.p - h.r), b, side }); h.f(); a = h.p + h.r } if (a1 > a) walls.push({ ...r(a, a1), b, side })
}
const p = (kind: PropKind, x: number, z: number, q = 0) => { props.push({ kind, x, z, q }) }
const box = (zone: Zone, kind: PropKind, x: number, z: number, q = 0) => { boxes.push({ id: boxes.length, x, z, zone, kind, q }); p(kind, x, z, q) }
const hide = (b: number, x: number, z: number, q = 0) => { lockers.push({ id: lockers.length, x, z, b, q }); p('locker', x, z, q) }

// КПП: рычаг ворот, кодовый замок, окно для побега
house('kpp', 13, 15, 12, 9, 'concrete', 0, [{ side: 'S', at: 10 }, { side: 'E', at: 14.5, bar: true }], [{ side: 'W', at: 17.5 }, { side: 'N', at: 15.5 }], [[13, 15]])
p('desk', 9, 11.1); p('chair', 9, 12.1, 2); p('keypad', 7.25, 14.6, 1); p('lever', 7.4, 13); p('checklamp', 13.4, 10.75); p('shelf', 18.65, 11.7, 1); box('kpp', 'cabinet', 11.6, 10.9); box('kpp', 'trunk', 18.4, 18.8); box('kpp', 'crate', 14.2, 19); hide(0, 17.9, 17.4, 1)
// Гараж
house('garage', 35, 16, 17, 12, 'concrete', 1, [{ side: 'S', at: 31, open: true }, { side: 'E', at: 13.5 }], [{ side: 'W', at: 18 }, { side: 'N', at: 39 }, { side: 'S', at: 39.5 }], [[31, 16], [39, 16]])
p('workbench', 30, 10.6); p('tires', 27.2, 20.9); p('tires', 28.2, 21.2); p('shelf', 34.6, 10.4); p('basin', 37.3, 17.2); p('barrel', 42.8, 21.2); p('barrel', 42.1, 20.7); p('workbench', 35.6, 15.4, 1); box('garage', 'cabinet', 27, 11.6, 1); box('garage', 'crate', 27.2, 14.2); box('garage', 'trunk', 42.9, 16.6, 1); box('garage', 'crate', 36, 21.3); box('garage', 'cabinet', 42.2, 10.5); hide(1, 37.1, 10.6)
p('car', 35, 26)
// Радиорубка
house('radio', 75, 13, 12, 9, 'wood', 2, [{ side: 'S', at: 72.5 }, { side: 'E', at: 11.5 }], [{ side: 'W', at: 13 }, { side: 'N', at: 78 }], [[75, 13]])
p('radio', 74.5, 9.1); p('chair', 74.5, 10.1, 2); p('desk', 78.5, 16.9, 2); p('shelf', 69.5, 9.6, 1); box('radio', 'cabinet', 71.6, 8.9); box('radio', 'trunk', 80.4, 15.4, 1); box('radio', 'cabinet', 75.6, 17.1, 2); p('rug', 75, 13); hide(2, 80.4, 9.4, 3)
p('tower', 84.5, 7.5)
// Медпункт: ширма и сквозной коридор
house('med', 19, 48, 14, 10, 'wood', 0, [{ side: 'E', at: 46 }, { side: 'W', at: 50, bar: true }], [{ side: 'N', at: 17.1 }, { side: 'S', at: 22 }], [[16, 48], [22.5, 48]])
line(3, 'in', 'z', 19.4, 43.1, 52.9, [], [], [47.6]); p('medbed', 13.2, 44.4); p('medbed', 14.9, 44.4); p('screen', 14.4, 46.3); p('desk', 24.9, 43.8); p('medbed', 22.4, 44.4); p('screen', 16.6, 51.6, 1); box('med', 'cabinet', 18.75, 43.5); box('med', 'cabinet', 25.3, 49, 3); box('med', 'trunk', 20.4, 52.3); box('med', 'cabinet', 13.6, 52.5, 2); box('med', 'crate', 20.2, 43.7); hide(3, 18.8, 51.9, 3)
// Столовая: центральная петля, кухня, проверочная лампа
house('mess', 56, 46, 24, 16, 'wood', 1, [{ side: 'W', at: 43 }, { side: 'E', at: 49, bar: true }, { side: 'S', at: 51, open: true }, { side: 'N', at: 63.5 }], [{ side: 'N', at: 49 }, { side: 'N', at: 56.5 }, { side: 'S', at: 57.5 }, { side: 'W', at: 50 }, { side: 'E', at: 41.5 }, { side: 'S', at: 65 }], [[49.5, 43], [55.5, 43], [49.5, 50], [55.5, 50], [64.5, 46]])
line(4, 'in', 'z', 61, 38.1, 53.9, [], [], [41, 51.5]); p('table', 50, 42); p('bench', 50, 41.1); p('bench', 50, 42.9); p('table', 55.6, 42); p('bench', 55.6, 41.1); p('bench', 55.6, 42.9); p('table', 49.4, 48); p('bench', 49.4, 47.1); p('bench', 49.4, 48.9); p('table', 55, 48); p('bench', 55, 47.1); p('bench', 55, 48.9); p('garland', 53, 45); p('checklamp', 53.4, 38.25)
p('stove', 65.5, 38.6); p('counter', 64.3, 46.2, 1); p('counter', 62.6, 46.2, 1); box('mess', 'fridge', 67.4, 38.6); box('mess', 'cabinet', 61.5, 45.6, 1); box('mess', 'cabinet', 67.5, 45, 3); box('mess', 'crate', 62, 53.3); box('mess', 'trunk', 45, 38.6); box('mess', 'cabinet', 44.6, 53.2, 1); hide(4, 59.9, 53.4, 2); hide(4, 67.3, 53.2, 3)
// Электрощитовая: две рукоятки, мокрый пол, лампа
house('power', 85, 43, 13, 10, 'wet', 3, [{ side: 'W', at: 45.5 }, { side: 'S', at: 88.5, bar: true }], [{ side: 'E', at: 42.5 }, { side: 'N', at: 81 }], [[85, 43]])
p('panel', 86, 38.35); p('transformer', 90.2, 39.2); p('checklamp', 83.3, 38.25); box('power', 'cabinet', 79, 40.4, 1); box('power', 'crate', 80, 47.4); box('power', 'trunk', 91, 46.6, 1); hide(5, 79.1, 42, 1)
// Домики
house('cabinA', 31, 75, 13, 10, 'wood', 0, [{ side: 'E', at: 73 }, { side: 'S', at: 27.5 }], [{ side: 'N', at: 31 }, { side: 'W', at: 73.5 }], [[31, 75]])
p('bunk', 25.2, 71.3); p('bunk', 27, 71.3); p('bunk', 35, 78.7); p('bunk', 36.8, 78.7); p('desk', 34.6, 70.6); p('chair', 34.6, 71.5, 2); p('rug', 31, 75.2); box('cabinA', 'cabinet', 28.7, 70.6); box('cabinA', 'trunk', 33.4, 79.5); box('cabinA', 'trunk', 25.1, 76.5, 1); box('cabinA', 'crate', 37, 75.8); hide(6, 30.6, 79.4, 2)
house('cabinB', 53, 78, 13, 10, 'wood', 2, [{ side: 'W', at: 76 }, { side: 'N', at: 56.5 }], [{ side: 'S', at: 53 }, { side: 'E', at: 80 }], [[53, 78]])
p('bunk', 47.2, 81.7); p('bunk', 49, 81.7); p('bunk', 58.8, 74.4); p('desk', 50.6, 73.6); p('chair', 50.6, 74.5, 2); p('rug', 53, 78); box('cabinB', 'cabinet', 48.4, 73.6); box('cabinB', 'trunk', 51, 82.4); box('cabinB', 'crate', 58.8, 82.4); box('cabinB', 'trunk', 58.9, 77.6, 1); hide(7, 55.6, 82.4, 2)
// Насосная: красные трубы и маховики
house('pump', 83, 79, 15, 10, 'concrete', 3, [{ side: 'W', at: 77 }, { side: 'N', at: 87.5 }], [{ side: 'S', at: 79 }, { side: 'E', at: 80 }], [[80, 79], [87, 79]])
p('pump', 82, 77.5); p('pump', 86.4, 80.6); p('pipes', 81.6, 74.4); p('barrel', 90, 83.4); p('barrel', 89.3, 83.4); box('pump', 'cabinet', 76, 81.6, 1); box('pump', 'crate', 77.5, 74.7); box('pump', 'crate', 84, 83.4); box('pump', 'trunk', 90, 75.9, 1); box('pump', 'cabinet', 86.6, 83.5, 2); hide(8, 76.1, 83.2, 1)
// Причал и двор
p('canopy', 99, 63); p('bell', 101.8, 62.3); p('boat', 110.5, 67.3); p('board', 95, 60.6); p('canoe', 97.5, 57.5, 1); p('canoe', 99.2, 57.6, 1)
p('fire', FIRE.x, FIRE.z); p('log', 48, 65); p('log', 45.4, 60.4, 1); p('log', 50.6, 60.6, 1); p('log', 48, 59.3); p('board', 42.8, 57.6); p('flag', 40.5, 60)
p('bus', 19, 29); p('watertank', 64, 24); p('woodpile', 41, 71.5); p('woodpile', 60.8, 66.5, 1); p('woodpile', 47, 33.5); p('outhouse', 39, 52); p('outhouse', 40.6, 52); p('picnic', 60, 59.5); p('picnic', 69.5, 58.8, 1); p('boulder', 73, 68); p('boulder', 29, 60.5); p('rock', 12, 63); p('rock', 66, 82.5); p('rock', 98, 78); p('rock', 92, 27); p('boulder', 52.5, 22.5); p('boulder', 95, 48); p('canoe', 68.6, 73.5); p('woodpile', 77.5, 52.5); p('woodpile', 30.8, 41.5); p('barrel', 45, 24); p('barrel', 45.7, 24.6); p('rock', 14, 80); p('boulder', 44.5, 88)
box('yard', 'crate', 63.8, 27.2); box('yard', 'trunk', 41.4, 57.2); box('yard', 'crate', 97, 65.3); box('yard', 'crate', 24.4, 30.9); box('yard', 'trunk', 77.4, 56); box('yard', 'crate', 41.8, 73)
for (const [x, z] of [[22, 21.5], [46.5, 28], [66, 34], [40, 47], [71, 50], [74, 62], [92, 60], [40.5, 66], [62.5, 71], [73, 77], [28, 56], [84, 24], [104, 61.8]] as const) p('lamppost', x, z)

/** Дороги: широкая гравийная шумит, узкая тропа тихая. */
export const ROADS: { w: number, quiet: boolean, pts: [number, number][] }[] = [
  { w: 4, quiet: false, pts: [[0, 15], [4, 16], [6, 22.5], [22, 23.5], [35, 29.5], [46, 31], [66, 32], [72.5, 21]] },
  { w: 3.2, quiet: false, pts: [[46, 31], [41, 38], [41, 45], [42, 56], [48, 62], [60, 57.5], [73, 55], [88, 58], [97, 64]] },
  { w: 3, quiet: false, pts: [[73, 55], [73.5, 47], [76, 45.5]] }, { w: 3, quiet: false, pts: [[28, 46], [34, 47.5], [41, 47]] },
  { w: 3, quiet: false, pts: [[48, 62], [42, 68], [40, 73]] }, { w: 3, quiet: false, pts: [[60, 57.5], [64, 66], [71, 76.5], [74, 77]] }, { w: 2.6, quiet: false, pts: [[48, 62], [52, 68], [56.5, 72]] },
  { w: 1.5, quiet: true, pts: [[3, 22], [6, 36], [8.5, 50], [10, 66], [20, 82], [27.5, 82.5], [42, 84], [44, 77]] }, { w: 1.5, quiet: true, pts: [[82, 11.5], [90, 18], [96, 34], [95, 53], [94, 62], [92.5, 72], [88, 72.5]] },
  { w: 1.5, quiet: true, pts: [[31, 7], [48, 7], [66, 6.5]] }, { w: 1.5, quiet: true, pts: [[72, 78], [68, 87], [80, 88], [94, 86], [96, 72]] }, { w: 1.5, quiet: true, pts: [[70.5, 34], [71, 45], [70, 56]] },
]
export const PUDDLES: { x: number, z: number, r: number }[] = [{ x: 26, z: 25, r: 1.7 }, { x: 42, z: 41, r: 1.4 }, { x: 66, z: 57, r: 1.6 }, { x: 90, z: 59.5, r: 1.8 }, { x: 72, z: 26, r: 1.5 }, { x: 45, z: 69.5, r: 1.3 }, { x: 101, z: 69, r: 2 }, { x: 73, z: 72, r: 1.4 }, { x: 14, z: 37, r: 1.9 }]
export const segDist = (x: number, z: number, a: readonly [number, number], b: readonly [number, number]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) }
export const roadAt = (x: number, z: number) => { let q = 0; for (const r of ROADS) for (let i = 1; i < r.pts.length; i++) if (segDist(x, z, r.pts[i - 1]!, r.pts[i]!) < r.w / 2) { if (!r.quiet) return 2; q = 1 } return q }

export const size = (k: PropKind, q: number) => { const s = PROP[k]; return q % 2 ? { w: s.d, d: s.w } : { w: s.w, d: s.d } }
export const propRect = (o: Prop): Rect => { const s = size(o.kind, o.q); return { x0: o.x - s.w / 2, x1: o.x + s.w / 2, z0: o.z - s.d / 2, z1: o.z + s.d / 2 } }
export const inside = (r: Rect, x: number, z: number, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m
export const houseAt = (x: number, z: number) => buildings.find(b => inside(b, x, z)) ?? null

const trees: { x: number, z: number, r: number, s: number, k: number }[] = []
{ const r = rng(5), keep = props.map(propRect); for (let i = 0; i < 2600 && trees.length < 290; i++) { const x = 1 + r() * 101, z = 1 + r() * 94, edge = Math.min(x, z, 96 - z), s = 0.8 + r() * 0.55
  if (r() > (edge < 9 ? 1 : 0.3) || buildings.some(b => inside(b, x, z, 2.6)) || keep.some(q => inside(q, x, z, 1.6)) || Math.hypot(x - FIRE.x, z - FIRE.z) < 8 || (x < 7 && z > 9 && z < 24) || trees.some(t => Math.hypot(t.x - x, t.z - z) < 2.5)) continue
  let near = false; for (const o of ROADS) for (let j = 1; j < o.pts.length; j++) if (segDist(x, z, o.pts[j - 1]!, o.pts[j]!) < o.w / 2 + 1.1) near = true
  if (!near && x < 101) trees.push({ x, z, r: 0.26 * s, s, k: Math.floor(r() * 4) }) } }

export const MAP = { walls, doors, windows, buildings, props, boxes, lockers, trees }
export const lights: Light[] = [
  ...buildings.flatMap(b => b.light.map(([x, z]) => ({ x, z, r: b.id === 'mess' ? 7.5 : 8.5, b: b.i, color: 0xffbc72, k: 1 }))),
  ...props.filter(o => o.kind === 'lamppost').map(o => ({ x: o.x, z: o.z, r: 7.5, b: -1, color: 0xffbc72, k: 0.8 })), { x: 99, z: 63.6, r: 5, b: -1, color: 0xffbc72, k: 0.9 },
]
/** Проверочные лампы: где висит и центр освещённого пола. */
export const CHECK = [{ x: 13.4, z: 10.75, ax: 13.4, az: 13.4 }, { x: 53.4, z: 38.25, ax: 53.4, az: 40.6 }, { x: 83.3, z: 38.25, ax: 84.2, az: 41 }]
/** Интерактивные якоря: где стоит человек, пользуясь механизмом. */
export const ANCHOR = { panel: { x: 86, z: 39.1 }, keypad: { x: 7.7, z: 14.6 }, lever: { x: 7.8, z: 13 }, car: { x: 35, z: 27.6 }, boat: { x: 110.5, z: 65.6 }, chain: { x: 107.2, z: 65.6 } }
export const SPAWN: Spot[] = [{ x: 46.6, z: 63.8 }, { x: 49.6, z: 63.8 }, { x: 46.2, z: 62 }, { x: 50.4, z: 62.4 }]
export const LAIR: Spot[] = [{ x: 35, z: 7.5 }, { x: 75, z: 6 }]
export type Surface = 'wood' | 'gravel' | 'water' | 'grass' | 'concrete'
export function surfaceAt(x: number, z: number): Surface {
  const b = houseAt(x, z); if (b) return b.floor === 'wood' ? 'wood' : b.floor === 'wet' ? 'water' : 'concrete'; if (inside(PIER, x, z)) return 'wood'
  if (PUDDLES.some(p => Math.hypot(p.x - x, p.z - z) < p.r)) return 'water'; return roadAt(x, z) === 2 ? 'gravel' : 'grass'
}
