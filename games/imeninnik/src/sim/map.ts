/** Дом, сад и подвал: комнаты, стены, двери, мебель, тайники, места вещей и записок. x вправо, z вниз по плану, y вверх, метры */
import { type Spot, type Wall, World } from '../../../../shared/horror/world'
export const W = 45, D = 36, DEEP = -2.7
export type RoomId = 'kids' | 'gran' | 'bath' | 'pantry' | 'service' | 'corr' | 'kitchen' | 'living' | 'hall' | 'study' | 'stairs' | 'boiler' | 'archive' | 'feast' | 'exit' | 'garden'
export interface Room { id: RoomId; name: string; x0: number; z0: number; x1: number; z1: number; wall: string; floor: string; /** размер рисунка на стене и на полу */ rep: [number, number] }
export const rooms: Room[] = [
  { id: 'kids', name: 'Детская', x0: 4, z0: 4, x1: 9, z1: 11, wall: 'nursery', floor: 'parquet', rep: [1.6, 2] }, { id: 'gran', name: 'Комната бабушки', x0: 9, z0: 4, x1: 14, z1: 11, wall: 'roses', floor: 'parquet', rep: [1.4, 2] },
  { id: 'bath', name: 'Ванная', x0: 14, z0: 7, x1: 17, z1: 11, wall: 'whitetile', floor: 'checker', rep: [1.2, 1.6] }, { id: 'pantry', name: 'Кладовая', x0: 17, z0: 4, x1: 21.5, z1: 11, wall: 'plaster', floor: 'pine', rep: [2.4, 1.4] },
  { id: 'service', name: 'Служебная', x0: 21.5, z0: 4, x1: 26, z1: 11, wall: 'plaster', floor: 'checker', rep: [2.4, 1.6] }, { id: 'corr', name: 'Коридор', x0: 4, z0: 11, x1: 26, z1: 13, wall: 'damask', floor: 'parquet', rep: [1.5, 2] },
  { id: 'kitchen', name: 'Кухня', x0: 4, z0: 13, x1: 9.5, z1: 20, wall: 'roses', floor: 'checker', rep: [1.4, 1.6] }, { id: 'living', name: 'Гостиная', x0: 9.5, z0: 13, x1: 19, z1: 20, wall: 'damask', floor: 'parquet', rep: [1.5, 2] },
  { id: 'hall', name: 'Прихожая', x0: 19, z0: 13, x1: 22.5, z1: 20, wall: 'damask', floor: 'checker', rep: [1.5, 1.6] }, { id: 'study', name: 'Кабинет', x0: 22.5, z0: 13, x1: 26, z1: 20, wall: 'greenwall', floor: 'carpet', rep: [1.2, 1.5] },
  { id: 'stairs', name: 'Лестница', x0: 26, z0: 5, x1: 31, z1: 6.6, wall: 'plaster', floor: 'concrete', rep: [2.4, 1.5] }, { id: 'boiler', name: 'Котельная', x0: 31, z0: 4, x1: 37, z1: 11, wall: 'concrete', floor: 'concrete', rep: [2.4, 2] },
  { id: 'archive', name: 'Годы', x0: 37, z0: 4, x1: 43, z1: 11, wall: 'plaster', floor: 'concrete', rep: [2.4, 2] }, { id: 'feast', name: 'Малая столовая', x0: 33, z0: 11, x1: 43, z1: 20, wall: 'nursery', floor: 'pine', rep: [1.6, 1.4] },
  { id: 'exit', name: 'Лестница в сад', x0: 34, z0: 20, x1: 35.6, z1: 25, wall: 'concrete', floor: 'concrete', rep: [2.4, 2] }, { id: 'garden', name: 'Сад', x0: 2, z0: 20, x1: 36, z1: 34, wall: 'facade', floor: 'grass', rep: [2, 2] },
]
export const R = Object.fromEntries(rooms.map(r => [r.id, r])) as Record<RoomId, Room>
export const roomAt = (x: number, z: number) => rooms.find(r => r.id !== 'garden' && x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) ?? R.garden
/** куда зайцу нельзя */
export const PRIVATE = new Set<RoomId>(['pantry', 'service', 'study', 'stairs', 'boiler', 'archive', 'feast', 'exit', 'garden'])
export const floorY = (x: number, z: number) => x >= 26 && x < 31 && z < 11 ? -(x - 26) / 5 * -DEEP : x >= 31 && z < 20 ? DEEP : x > 33.9 && x < 35.7 && z >= 20 && z < 25 ? DEEP * (1 - (z - 20) / 5) : 0
export const CEIL = 2.9
export type DoorId = 'study' | 'pantry' | 'hatch' | 'back' | 'front' | 'yard' | 'gate'
/** линия стены вдоль x или вдоль z: где стоит, откуда, докуда, проёмы. h - высота забора, если это не дом */
export interface Line { ax: 'x' | 'z'; at: number; a: number; b: number; gaps?: { a: number; b: number; id?: DoorId; /** широкая арка без двери */ arch?: boolean }[]; h?: number }
export const lines: Line[] = [
  { ax: 'x', at: 4, a: 4, b: 26 }, { ax: 'x', at: 7, a: 14, b: 17 },
  { ax: 'x', at: 11, a: 4, b: 26, gaps: [{ a: 6, b: 6.95 }, { a: 11, b: 11.95 }, { a: 15, b: 15.95 }, { a: 23.3, b: 24.25 }] },
  { ax: 'x', at: 13, a: 4, b: 26, gaps: [{ a: 7, b: 7.95 }, { a: 13, b: 15.6, arch: true }, { a: 20, b: 21.6, arch: true }, { a: 24, b: 24.95, id: 'study' }] },
  { ax: 'x', at: 20, a: 4, b: 26, gaps: [{ a: 6, b: 6.95, id: 'back' }, { a: 20.3, b: 21.3, id: 'front' }] },
  { ax: 'z', at: 4, a: 4, b: 20 }, { ax: 'z', at: 26, a: 4, b: 20, gaps: [{ a: 5.1, b: 6.5, arch: true }] },
  { ax: 'z', at: 9, a: 4, b: 11, gaps: [{ a: 5.1, b: 6.05 }] }, { ax: 'z', at: 14, a: 4, b: 11 }, { ax: 'z', at: 17, a: 4, b: 11, gaps: [{ a: 8.4, b: 9.25, id: 'hatch' }] },
  { ax: 'z', at: 21.5, a: 4, b: 11, gaps: [{ a: 8, b: 8.95, id: 'pantry' }] }, { ax: 'z', at: 9.5, a: 13, b: 20, gaps: [{ a: 16, b: 16.95 }] },
  { ax: 'z', at: 19, a: 13, b: 20, gaps: [{ a: 15, b: 16.2, arch: true }] }, { ax: 'z', at: 22.5, a: 13, b: 20 },
  { ax: 'x', at: 5, a: 26, b: 31 }, { ax: 'x', at: 6.6, a: 26, b: 31 },
  { ax: 'x', at: 4, a: 31, b: 43 }, { ax: 'z', at: 31, a: 4, b: 11, gaps: [{ a: 5.1, b: 6.5, arch: true }] }, { ax: 'z', at: 37, a: 4, b: 11, gaps: [{ a: 7.6, b: 8.6 }] }, { ax: 'z', at: 43, a: 4, b: 20 },
  { ax: 'x', at: 11, a: 31, b: 43, gaps: [{ a: 34.4, b: 35.4 }, { a: 39.6, b: 40.6 }] }, { ax: 'z', at: 33, a: 11, b: 20 }, { ax: 'x', at: 20, a: 33, b: 43, gaps: [{ a: 34.2, b: 35.4, arch: true }] },
  { ax: 'z', at: 34, a: 20, b: 25 }, { ax: 'z', at: 35.6, a: 20, b: 25 }, { ax: 'x', at: 25, a: 34, b: 35.6, gaps: [{ a: 34.25, b: 35.35, id: 'yard' }] },
  { ax: 'z', at: 2, a: 20, b: 34, h: 2.3 }, { ax: 'z', at: 36, a: 20, b: 34, h: 2.3 }, { ax: 'x', at: 34, a: 2, b: 36, h: 2.3, gaps: [{ a: 20, b: 23.6, id: 'gate' }] }, { ax: 'x', at: 20, a: 2, b: 4, h: 2.3 }, { ax: 'x', at: 20, a: 26, b: 34, h: 2.3 }, { ax: 'x', at: 20, a: 35.6, b: 36, h: 2.3 },
]
export const T = 0.1 // половина толщины стены
/** мебель: имя в things.bin, где стоит, на сколько четвертей повёрнута (0 - передом к +z, 1 - к +x) */
export interface Prop { n: string; x: number; z: number; q?: number; /** точный угол поверх четвертей */ yaw?: number; y?: number; s?: number; tint?: number }
/** ширина, глубина, высота; у чего нет размера, то не мешает ходить */
export const SIZE: Record<string, [number, number, number]> = {
  ptable: [3.4, 1.2, 0.76], chair: [0.4, 0.4, 0.95], sofa: [2, 0.85, 0.85], armchair: [0.8, 0.8, 0.95], fireplace: [1.7, 0.4, 1.2], radiola: [1.1, 0.42, 0.85], gifts: [1.2, 0.8, 0.7], counter: [2.4, 0.6, 0.9], stove: [0.6, 0.6, 0.9], fridge: [0.7, 0.7, 1.7], ktable: [1.4, 0.85, 0.76],
  bed: [1, 2, 0.6], kbed: [1, 2, 0.6], wardrobe: [1.25, 0.6, 2.05], toybox: [0.9, 0.5, 0.45], horse: [0.35, 0.95, 0.9], kdesk: [1, 0.5, 0.6], commode: [1.05, 0.48, 0.85], sewing: [0.95, 0.5, 0.75], bath: [1.7, 0.75, 0.6], basin: [0.55, 0.45, 0.85], toilet: [0.4, 0.65, 0.8], washer: [0.6, 0.6, 0.85],
  shelf: [1.5, 0.4, 1.95], desk: [1.5, 0.75, 0.76], bookcase: [1.2, 0.35, 2.1], coatrack: [1.6, 0.35, 1.9], bench: [1, 0.4, 0.45], boiler: [1.1, 0.8, 1.8], lowtable: [6, 0.8, 0.5], laundry: [1.4, 0.55, 1.7], crates: [1, 0.8, 0.9], van: [1.9, 4.4, 2.1], hedge: [3, 0.8, 1.35], tree: [0.45, 0.45, 5], lantern: [0.2, 0.2, 2.5], swing: [2.2, 0.5, 2.1], kidchair: [0.3, 0.3, 0.55],
}
/** с полок берут вещи, поэтому взгляд их не упирается в стенку мебели */
const LOOKOVER: Record<string, number> = { shelf: 1.1, bookcase: 1, armchair: 0.4 }
const hooks = ['hare', 'bear', 'clown', 'hen'] as const
export type SuitId = typeof hooks[number]
export const suits: { id: SuitId; x: number; z: number }[] = [{ id: 'hare', x: 17.75, z: 4.42 }, { id: 'bear', x: 18.65, z: 4.42 }, { id: 'clown', x: 20.35, z: 4.42 }, { id: 'hen', x: 21.05, z: 4.42 }]
export const props: Prop[] = [
  // гостиная
  { n: 'ptable', x: 14.3, z: 17 }, { n: 'chair', x: 14.3, z: 18.05, q: 2 }, { n: 'chair', x: 13.1, z: 18.05, q: 2 }, { n: 'chair', x: 15.5, z: 18.05, q: 2 }, { n: 'sofa', x: 11.2, z: 19.4, q: 2 }, { n: 'radiola', x: 9.85, z: 14.4, q: 1 }, { n: 'fireplace', x: 18.68, z: 18, q: 3 }, { n: 'gifts', x: 10.3, z: 18.05, q: 1 }, { n: 'armchair', x: 18.2, z: 14, q: 3 },
  // кухня
  { n: 'counter', x: 4.42, z: 14.6, q: 1 }, { n: 'stove', x: 4.42, z: 16.15, q: 1 }, { n: 'fridge', x: 4.47, z: 17.1, q: 1 }, { n: 'ktable', x: 7.1, z: 17.7 }, { n: 'chair', x: 8.1, z: 17.75, q: 3 }, { n: 'shelf', x: 9.17, z: 14.5, q: 3 }, { n: 'chair', x: 4.6, z: 19.4, q: 1 },
  // детская
  { n: 'kbed', x: 4.65, z: 5.2 }, { n: 'wardrobe', x: 7.6, z: 4.42 }, { n: 'kdesk', x: 8.62, z: 8, q: 3 }, { n: 'toybox', x: 4.38, z: 8.6, q: 1 }, { n: 'horse', x: 6.2, z: 7.1, yaw: 0.6 },
  // бабушка
  { n: 'bed', x: 13.35, z: 5.2 }, { n: 'wardrobe', x: 11.3, z: 4.42 }, { n: 'commode', x: 9.36, z: 8.2, q: 1 }, { n: 'sewing', x: 13.62, z: 8.4, q: 3 }, { n: 'armchair', x: 13.4, z: 10.2, q: 3 },
  // ванная
  { n: 'bath', x: 15, z: 7.5 }, { n: 'basin', x: 14.35, z: 9.4, q: 1 }, { n: 'toilet', x: 16.55, z: 10.3, q: 3 },
  // кладовая и служебная
  { n: 'shelf', x: 17.35, z: 6.6, q: 1 }, { n: 'shelf', x: 19.3, z: 10.67, q: 2 }, { n: 'shelf', x: 22.7, z: 4.33 }, { n: 'washer', x: 24.2, z: 4.42 }, { n: 'laundry', x: 25.6, z: 9.5, q: 3 }, { n: 'crates', x: 22.1, z: 10.3, q: 1 },
  // прихожая и кабинет
  { n: 'coatrack', x: 19.32, z: 17.8, q: 1 }, { n: 'bench', x: 22.17, z: 14.6, q: 3 }, { n: 'desk', x: 24.4, z: 17.6, q: 2 }, { n: 'chair', x: 24.4, z: 18.6, q: 2 }, { n: 'bookcase', x: 25.7, z: 14.9, q: 3 }, { n: 'bookcase', x: 22.8, z: 15.6, q: 1 }, { n: 'armchair', x: 23.1, z: 19.4, q: 1 },
  // подвал
  { n: 'boiler', x: 34, z: 4.55 }, { n: 'shelf', x: 31.35, z: 9, q: 1 }, { n: 'crates', x: 36.4, z: 9.6, q: 3 }, { n: 'shelf', x: 38.4, z: 4.33 }, { n: 'shelf', x: 40.1, z: 4.33 }, { n: 'shelf', x: 41.8, z: 4.33 }, { n: 'shelf', x: 42.67, z: 7, q: 3 }, { n: 'shelf', x: 42.67, z: 8.8, q: 3 },
  { n: 'lowtable', x: 38.4, z: 15.6 }, ...Array.from({ length: 16 }, (_, i) => ({ n: 'kidchair', x: 35.75 + (i % 8) * 0.757, z: i < 8 ? 14.85 : 16.35, q: i < 8 ? 0 : 2 })), { n: 'crates', x: 42.3, z: 19.3, q: 2 },
  // сад
  { n: 'van', x: 21.8, z: 28.6 }, { n: 'hedge', x: 17.8, z: 24.5, q: 1 }, { n: 'hedge', x: 17.8, z: 27.7, q: 1 }, { n: 'hedge', x: 25.8, z: 24.5, q: 1 }, { n: 'hedge', x: 25.8, z: 27.7, q: 1 }, { n: 'hedge', x: 8, z: 24.5 }, { n: 'hedge', x: 12, z: 24.5 }, { n: 'hedge', x: 10, z: 28.5 }, { n: 'hedge', x: 13.4, z: 28.5 }, { n: 'hedge', x: 30.5, z: 27 },
  { n: 'tree', x: 5, z: 28 }, { n: 'tree', x: 14.5, z: 31.6 }, { n: 'tree', x: 29.5, z: 22.5 }, { n: 'tree', x: 31.5, z: 31 }, { n: 'tree', x: 8, z: 32 }, { n: 'swing', x: 28.6, z: 30.5 }, { n: 'lantern', x: 19.2, z: 21.6 }, { n: 'lantern', x: 22.6, z: 21.6 }, { n: 'lantern', x: 19.2, z: 32.8 }, { n: 'lantern', x: 24.4, z: 32.8 }, { n: 'lantern', x: 8.4, z: 21.4 }, { n: 'lantern', x: 32.6, z: 25.8 },
]
export const isLong = (p: Prop) => ((p.q ?? 0) & 1) === 1
export function walls(open: Set<DoorId> | 'all'): Wall[] {
  const out: Wall[] = []
  for (const l of lines) { const cuts = [...(l.gaps ?? [])].sort((a, b) => a.a - b.a); let p = l.a - T; const seg = (a: number, b: number, o: Partial<Wall> = {}) => { if (b - a > 0.01) out.push(l.ax === 'x' ? { x0: a, x1: b, z0: l.at - T, z1: l.at + T, h: l.h, ...o } : { z0: a, z1: b, x0: l.at - T, x1: l.at + T, h: l.h, ...o }) }; for (const g of cuts) { seg(p, g.a); if (g.id) seg(g.a, g.b, { id: g.id, off: open === 'all' || open.has(g.id), see: g.id === 'gate', h: 3 }); p = g.b } seg(p, l.b + T) }
  for (const p of props) { const s = SIZE[p.n]; if (!s) continue; const a = p.yaw !== undefined ? Math.max(s[0], s[1]) * 0.8 : isLong(p) ? s[1] : s[0], b = p.yaw !== undefined ? a : isLong(p) ? s[0] : s[1]; out.push({ x0: p.x - a / 2, x1: p.x + a / 2, z0: p.z - b / 2, z1: p.z + b / 2, h: LOOKOVER[p.n] ?? s[2] }) }
  for (const s of suits) out.push({ x0: s.x - 0.3, x1: s.x + 0.3, z0: 4.1, z1: 4.65, h: 1 })
  return out
}
export const makeWorld = (open: Set<DoorId> | 'all') => new World(W, D, walls(open), 0.3)
/** Тайники: где стоишь, чтобы залезть, где сидишь внутри, куда смотришь */
export interface Hide { id: string; name: string; at: Spot; in: Spot; yaw: number; low?: boolean }
export const hides: Hide[] = [
  { id: 'kwar', name: 'Шкаф', at: { x: 7.6, z: 5.15 }, in: { x: 7.6, z: 4.5 }, yaw: Math.PI }, { id: 'kbed', name: 'Под кровать', at: { x: 5.55, z: 5.6 }, in: { x: 4.75, z: 5.4 }, yaw: -Math.PI / 2, low: true }, { id: 'gwar', name: 'Шкаф', at: { x: 11.3, z: 5.15 }, in: { x: 11.3, z: 4.5 }, yaw: Math.PI },
  { id: 'bath', name: 'За занавеску в ванну', at: { x: 15, z: 8.25 }, in: { x: 15, z: 7.5 }, yaw: Math.PI, low: true }, { id: 'curt', name: 'За штору', at: { x: 17.2, z: 19.1 }, in: { x: 17.2, z: 19.62 }, yaw: 0 }, { id: 'coat', name: 'Под пальто', at: { x: 19.95, z: 17.8 }, in: { x: 19.4, z: 17.8 }, yaw: -Math.PI / 2 },
  { id: 'ktab', name: 'Под стол', at: { x: 7.1, z: 16.85 }, in: { x: 7.1, z: 17.6 }, yaw: 0, low: true }, { id: 'suit', name: 'На пустой крюк, между костюмами', at: { x: 19.5, z: 5.15 }, in: { x: 19.5, z: 4.5 }, yaw: Math.PI }, { id: 'wash', name: 'За бельё', at: { x: 24.95, z: 9.5 }, in: { x: 25.6, z: 9.5 }, yaw: Math.PI / 2 },
  { id: 'boil', name: 'За ящики', at: { x: 35.65, z: 9.6 }, in: { x: 36.45, z: 9.6 }, yaw: Math.PI / 2, low: true },
]
/** где на тайнике точка для прицела */
export const hideAt = (h: Hide) => ({ x: h.at.x * 0.6 + h.in.x * 0.4, y: floorY(h.in.x, h.in.z) + (h.low ? 0.75 : 1.25), z: h.at.z * 0.6 + h.in.z * 0.4 })
export type ItemId = 'study' | 'pantry' | 'car' | 'gate' | 'shears' | 'drops' | 'candle'
/** Куда может лечь каждая вещь: x, y от пола комнаты, z */
export const spots: Record<ItemId, [number, number, number][]> = {
  study: [[4.42, 0.92, 13.7], [22.17, 0.47, 14.95], [9.36, 0.87, 7.95], [9.2, 1.17, 14.5]], pantry: [[8.62, 0.62, 7.65], [4.38, 0.47, 8.45], [16.8, 0.82, 10.3], [13.62, 0.77, 8.1]], car: [[23.95, 0.78, 17.65], [24.95, 0.78, 17.55], [22.83, 1.1, 15.6]],
  gate: [[4.38, 0.47, 8.85], [31.38, 1.17, 9], [18.2, 0.48, 14], [19.3, 1.17, 10.65]], shears: [[13.62, 0.77, 8.1], [9.36, 0.87, 8.45], [4.42, 0.92, 15.5]], drops: [[14.17, 1.12, 9.4], [9.36, 0.87, 8.2], [13.4, 0.48, 10.2]], candle: [[38.4, 1.17, 4.36], [41.8, 1.17, 4.36], [42.64, 1.17, 8.8]],
}
export const notesAt: [number, number, number][] = [[22.17, 0.47, 14.35], [12.55, 1.5, 12.87], [5.8, 1.17, 10.86], [14.13, 1.5, 9.0], [9.36, 0.87, 8.6], [24.45, 0.78, 17.5], [18.7, 1.17, 10.64], [40.1, 1.2, 4.42], [38.4, 0.52, 15.6], [8.62, 0.62, 8.25], [9.9, 1.55, 11.13]]
export const CAKE_K: Spot = { x: 7.1, z: 17.7 }, CAKE_L: Spot = { x: 14.3, z: 16.75 }, CAR = { x: 20.85, y: 1.1, z: 29.9 }, GLASS = { x: 24.75, y: 0.84, z: 17.85 }, DOORS: Record<DoorId, { x: number; y: number; z: number }> = { study: { x: 24.47, y: 1.05, z: 13 }, pantry: { x: 21.5, y: 1.05, z: 8.47 }, hatch: { x: 17, y: 1.05, z: 8.82 }, back: { x: 6.47, y: 1.05, z: 20 }, front: { x: 20.8, y: 1.05, z: 20 }, yard: { x: 34.8, y: 1.05, z: 25 }, gate: { x: 21.8, y: 1.1, z: 34 } }
export const START: Spot = { x: 20.8, z: 18.9 }, STAGE: Spot = { x: 14.3, z: 14.9 }
/** где стоят, когда все в гостиной */
export const SEAT: Record<string, Spot & { yaw: number; sit?: boolean }> = { boy: { x: 14.3, z: 18.05, yaw: Math.PI, sit: true }, aunt: { x: 13.1, z: 18.05, yaw: Math.PI, sit: true }, uncle: { x: 15.5, z: 18.05, yaw: Math.PI, sit: true }, mother: { x: 12, z: 16.6, yaw: 2.4 }, father: { x: 16.7, z: 16.7, yaw: -2.4 }, gran: { x: 17.2, z: 15.6, yaw: -1.9 } }
/** лицом к стене, пока идут прятки */
export const TURNED: Record<string, Spot & { yaw: number }> = { mother: { x: 11.2, z: 13.5, yaw: Math.PI }, father: { x: 17.2, z: 13.5, yaw: Math.PI }, gran: { x: 16.2, z: 13.5, yaw: Math.PI }, aunt: { x: 12.2, z: 13.5, yaw: Math.PI }, uncle: { x: 9.95, z: 15.5, yaw: -Math.PI / 2 }, boy: { x: 14.3, z: 15.4, yaw: 0 } }
export const ROUTE: Record<string, Spot[]> = {
  mother: [{ x: 5.4, z: 14.6 }, { x: 12, z: 15.2 }, { x: 5, z: 12 }, { x: 16.2, z: 12 }, { x: 6.8, z: 9.4 }, { x: 8.7, z: 18.9 }], father: [{ x: 20.8, z: 17 }, { x: 22, z: 12 }, { x: 16.8, z: 15 }, { x: 24.2, z: 15.6 }, { x: 24.8, z: 9 }, { x: 20.8, z: 23 }], gran: [{ x: 11.4, z: 8 }, { x: 10, z: 12 }, { x: 16.8, z: 17.6 }, { x: 14.6, z: 12 }, { x: 11.6, z: 15 }],
  boy: [{ x: 6.5, z: 9.6 }, { x: 13, z: 12 }, { x: 18, z: 12 }, { x: 8.6, z: 15 }, { x: 20.8, z: 15 }, { x: 11.4, z: 9.6 }],
}
