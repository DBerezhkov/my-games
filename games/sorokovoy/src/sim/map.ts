/** Квартира 34, третий этаж. x вправо (восток), z вниз (юг), метры. Окна на север и восток, чёрный ход на юг */
import { hyp, type Wall, World } from '../../../../shared/horror/world'
export const W = 18, D = 15.4, H = 3.1, T = 0.1 // T - половина толщины стены
export interface Room { id: string; name: string; x0: number; z0: number; x1: number; z1: number; floor: string; wall: string }
export const ROOMS: Room[] = [
  { id: 'living', name: 'Гостиная', x0: 0.2, z0: 1.4, x1: 6, z1: 6.2, floor: 'parquet', wall: 'wallroom' }, { id: 'study', name: 'Кабинет', x0: 6.2, z0: 1.4, x1: 9.8, z1: 6.2, floor: 'parquet', wall: 'wallstudy' },
  { id: 'bed', name: 'Спальня', x0: 10, z0: 1.4, x1: 14, z1: 6.2, floor: 'parquet', wall: 'wallbed' }, { id: 'kid', name: 'Детская', x0: 14.2, z0: 1.4, x1: 17.8, z1: 6.2, floor: 'parquet', wall: 'wallkid' },
  { id: 'coats', name: 'Вешалка', x0: 0.2, z0: 6.4, x1: 3.2, z1: 8, floor: 'parquet', wall: 'wallhall' }, { id: 'corr', name: 'Коридор', x0: 3.4, z0: 6.4, x1: 17.8, z1: 8, floor: 'parquet', wall: 'walldark' },
  { id: 'hall', name: 'Прихожая', x0: 3.4, z0: 8, x1: 6.6, z1: 10.4, floor: 'parquet', wall: 'wallhall' }, { id: 'stair', name: 'Лестничная клетка', x0: 0.2, z0: 8.2, x1: 3.2, z1: 13, floor: 'concrete', wall: 'stairs' },
  { id: 'bath', name: 'Ванная', x0: 6.8, z0: 8.2, x1: 9, z1: 11.4, floor: 'floortile', wall: 'tiles' }, { id: 'wc', name: 'Туалет', x0: 9.2, z0: 8.2, x1: 10.4, z1: 11.4, floor: 'floortile', wall: 'walldark' },
  { id: 'pantry', name: 'Кладовка', x0: 10.6, z0: 8.2, x1: 12.4, z1: 11.4, floor: 'pine', wall: 'stain' }, { id: 'kitchen', name: 'Кухня', x0: 12.6, z0: 8.2, x1: 17.8, z1: 13, floor: 'lino', wall: 'wallkitchen' },
  { id: 'dark', name: 'Тёмная комната', x0: 3.4, z0: 10.6, x1: 6.6, z1: 13, floor: 'pine', wall: 'walldark' }, { id: 'back', name: 'Чёрный ход', x0: 6.8, z0: 11.6, x1: 12.4, z1: 13, floor: 'pine', wall: 'stairs' },
  { id: 'black', name: 'Чёрная лестница', x0: 8.4, z0: 13.2, x1: 11, z1: 15.1, floor: 'concrete', wall: 'stairs' }, { id: 'balcony', name: 'Балкон', x0: 1.5, z0: 0.1, x1: 5.6, z1: 1.2, floor: 'snow', wall: 'brick' },
]
export const roomAt = (x: number, z: number) => ROOMS.find(r => x >= r.x0 - 0.1 && x < r.x1 + 0.1 && z >= r.z0 - 0.1 && z < r.z1 + 0.1) ?? ROOMS[5]
export const room = (id: string) => ROOMS.find(r => r.id === id)!
export const inRoom = (id: string, x: number, z: number) => roomAt(x, z).id === id
/** Проём: середина, ширина, стена вдоль x или вдоль z. leaf - створка, которая закрывается */
export interface Door { id: string; x: number; z: number; w: number; along: 'x' | 'z'; leaf?: string; /** пустой широкий проём без двери */ bare?: boolean; h?: number }
export const DOORS: Door[] = [
  { id: 'balcony', x: 4.2, z: 1.3, w: 0.95, along: 'x', leaf: 'dooroak', h: 2.3 }, { id: 'living', x: 4.7, z: 6.3, w: 1.05, along: 'x' }, { id: 'study', x: 8, z: 6.3, w: 1.05, along: 'x' }, { id: 'bed', x: 11.2, z: 6.3, w: 1.05, along: 'x' }, { id: 'kid', x: 16.4, z: 6.3, w: 1.05, along: 'x' },
  { id: 'arch', x: 6.1, z: 3.9, w: 1.5, along: 'z', bare: true, h: 2.4 }, { id: 'walk', x: 14.1, z: 3.1, w: 1.05, along: 'z' }, { id: 'coats', x: 3.3, z: 7.2, w: 1.5, along: 'z', bare: true, h: 2.4 }, { id: 'front', x: 3.3, z: 9.2, w: 1.05, along: 'z', leaf: 'quilted', h: 2.2 },
  { id: 'open', x: 5, z: 8.1, w: 3.2, along: 'x', bare: true, h: 3.1 }, { id: 'bath', x: 7.9, z: 8.1, w: 1.05, along: 'x' }, { id: 'wc', x: 9.8, z: 8.1, w: 1.0, along: 'x' }, { id: 'pantry', x: 11.5, z: 8.1, w: 1.05, along: 'x', leaf: 'doorpantry' }, { id: 'kitchen', x: 14.6, z: 8.1, w: 1.05, along: 'x' },
  { id: 'dark', x: 5.9, z: 10.5, w: 1.05, along: 'x' }, { id: 'pass', x: 6.7, z: 12.3, w: 1.05, along: 'z' }, { id: 'back', x: 12.5, z: 12.3, w: 1.05, along: 'z' }, { id: 'black', x: 9.7, z: 13.1, w: 1.05, along: 'x', leaf: 'dooroak' },
]
export const door = (id: string) => DOORS.find(d => d.id === id)!
export interface Win { id: string; x: number; z: number; w: number; along: 'x' | 'z' }
export const WINS: Win[] = [{ id: 'w0', x: 1.9, z: 1.4, w: 1.5, along: 'x' }, { id: 'w1', x: 8, z: 1.4, w: 1.5, along: 'x' }, { id: 'w2', x: 12, z: 1.4, w: 1.6, along: 'x' }, { id: 'w3', x: 16, z: 1.4, w: 1.5, along: 'x' }, { id: 'w4', x: 17.8, z: 10.4, w: 1.6, along: 'z' }]
/** линии стен: [по x или z, где, от, до] */
const LINES: ['x' | 'z', number, number, number][] = [['x', 1.3, 0, W], ['x', 6.3, 0, W], ['x', 8.1, 0, W], ['x', 10.5, 3.3, 6.7], ['x', 11.5, 6.7, 12.5], ['x', 13.1, 0, W], ['z', 0.1, 1.2, 13.2], ['z', 17.9, 1.2, 13.2], ['z', 6.1, 1.2, 6.4], ['z', 9.9, 1.2, 6.4], ['z', 14.1, 1.2, 6.4], ['z', 3.3, 6.2, 13.2], ['z', 6.7, 8, 13.2], ['z', 9.1, 8, 11.6], ['z', 10.5, 8, 11.6], ['z', 12.5, 8, 13.2], ['z', 8.3, 13, 15.3], ['z', 11.1, 13, 15.3], ['x', 15.2, 8.2, 11.2]]
/** куски стен с вырезанными проёмами; из них же строится картинка */
export const SEGS: Wall[] = LINES.flatMap(([a, p, from, to]) => { const cut = DOORS.filter(d => d.along === a && Math.abs((a === 'x' ? d.z : d.x) - p) < 0.01).map(d => a === 'x' ? [d.x - d.w / 2, d.x + d.w / 2] : [d.z - d.w / 2, d.z + d.w / 2]).filter(c => c[0] >= from && c[1] <= to).sort((q, r) => q[0] - r[0]), out: Wall[] = []; let s = from; for (const [b, e] of [...cut, [to, to]]) { if (b > s + 0.001) out.push(a === 'x' ? { x0: s, x1: b, z0: p - T, z1: p + T, h: H } : { z0: s, z1: b, x0: p - T, x1: p + T, h: H }); s = e } return out })
/** Мебель: вещь, где стоит, поворот и сколько места занимает. s: [ширина, глубина, высота] до поворота; без s не мешает */
export interface Furn { n: string; x: number; z: number; yaw?: number; y?: number; s?: [number, number, number]; tint?: number; scale?: number }
const Q = Math.PI / 2, F = (n: string, x: number, z: number, yaw = 0, s?: [number, number, number], y = 0): Furn => ({ n, x, z, yaw, s, y })
export const FURN: Furn[] = [
  // гостиная
  F('table', 3.1, 3.5, 0, [1.7, 0.95, 0.75]), F('chair', 2.6, 2.75, 0.1, [0.42, 0.42, 0.5]), F('chair', 3.7, 2.72, -0.15, [0.42, 0.42, 0.5]), F('chair', 2.65, 4.3, Math.PI + 0.2, [0.42, 0.42, 0.5]), F('chair', 3.75, 4.32, Math.PI, [0.42, 0.42, 0.5]), F('sofa', 0.68, 2.55, Q, [2.0, 0.85, 0.8]), F('buffet', 1.9, 5.88, Math.PI, [1.34, 0.6, 2]), F('clock', 3.35, 5.98, Math.PI, [0.56, 0.4, 2.1]), F('tv', 5.55, 1.98, -0.5, [0.95, 0.5, 1.1]), F('ficus', 0.65, 5.75, 0, [0.4, 0.4, 0.6]), F('radiator', 1.9, 1.5), F('chandelier', 3.1, 3.5, 0, undefined, H),
  // кабинет
  F('desk', 8, 2.0, Math.PI, [1.5, 0.7, 0.78]), F('chair', 8.05, 2.75, Math.PI, [0.42, 0.42, 0.5]), F('armchair', 6.95, 5.4, 2.5, [0.8, 0.8, 0.9]), F('floorlamp', 6.45, 5.95, 0, [0.25, 0.25, 0.3]), F('bookcase', 9.62, 3.1, -Q, [1.3, 0.36, 2]), F('bookcase', 9.62, 4.45, -Q, [1.3, 0.36, 2]), F('sidetable', 6.45, 2.3, Q, [0.6, 0.4, 0.7]), F('radiator', 8, 1.5),
  // спальня
  F('wardrobe', 10.32, 3.7, Q, [1.3, 0.6, 2]), F('bed', 12.75, 2.95, 0, [1.5, 2.05, 0.6]), F('nightstand', 11.7, 1.85, 0, [0.45, 0.4, 0.6]), F('dresser', 13.2, 5.92, Math.PI, [1.0, 0.48, 0.85]), F('radiator', 12, 1.5),
  // детская
  F('kidbed', 17.32, 2.7, 0, [0.9, 1.8, 0.55]), F('kiddesk', 14.85, 1.8, 0, [1.0, 0.6, 0.7]), F('toybox', 17.4, 5.5, -Q, [0.8, 0.5, 0.45]), F('horse', 15, 5.3, 2.2, [0.7, 0.3, 0.8]), F('radiator', 16, 1.5),
  // вешалка и прихожая
  F('coats', 1.7, 6.42, 0, [2.2, 0.35, 1.9]), F('shoes', 1.7, 7.85, Math.PI, [1.4, 0.28, 0.35]), F('phonetable', 6.38, 9.6, -Q, [0.7, 0.4, 0.75]), F('fusebox', 6.58, 8.55, -Q),
  // коридор
  F('chest', 13, 6.62, 0, [0.95, 0.4, 0.5]), F('skis', 9.3, 6.58, 0), F('booklow', 6.35, 7.82, Math.PI, [1.0, 0.3, 0.9]),
  // ванная и туалет
  F('tub', 8.62, 10.1, Q, [1.7, 0.72, 0.6]), F('sink', 7.65, 11.14, Math.PI, [0.5, 0.45, 0.85]), F('washer', 7.12, 8.75, Q, [0.6, 0.55, 0.85]), F('toilet', 9.8, 11, Math.PI, [0.4, 0.6, 0.5]),
  // кладовка
  F('jarshelf', 10.8, 9.3, Q, [1.4, 0.36, 2]), F('mattress', 11.75, 10.95, 0, [1.2, 0.75, 0.2]), F('bucket', 12.2, 8.6, 0, [0.3, 0.3, 0.3]),
  // кухня
  F('stove', 15, 12.68, Math.PI, [0.6, 0.6, 0.86]), F('counter', 16.5, 12.7, Math.PI, [2.2, 0.55, 0.88]), F('hangshelf', 16.5, 12.85, Math.PI, undefined, 1.5), F('fridge', 13.05, 8.6, 0, [0.65, 0.65, 1.55]), F('ktable', 17.2, 10.4, Q, [1.1, 0.75, 0.75]), F('chair', 16.45, 10.1, Q, [0.42, 0.42, 0.5]), F('chair', 17.15, 11.35, Math.PI + 0.1, [0.42, 0.42, 0.5]), F('radiator', 17.7, 10.4, -Q),
  // тёмная комната
  F('labtable', 4.35, 10.92, 0, [1.7, 0.55, 0.8]), F('photoline', 4.6, 12.85, 0), F('boxes', 3.75, 12.85, 0.1, [0.5, 0.3, 0.5]),
  // чёрный ход
  F('boxes', 8.1, 11.8, 0, [0.5, 0.35, 0.5]), F('bags', 11.6, 11.78, 0, [0.7, 0.32, 0.6]), F('sledge', 10.55, 14.5, 0.3, [0.5, 0.9, 0.35]), F('rail', 8.75, 14.2, 0, [0.7, 1.7, 1]),
  // подъезд
  F('lift', 1.7, 12.95, Math.PI), F('mailbox', 0.22, 10.4, Q), F('flight', 1.1, 8.75, 0, [1.8, 1.0, 1.4]),
]
export const FRONT = { x: 3.3, z: 9.2 }, PANTRY = { x: 11.5, z: 8.1 }, ARMCHAIR = { x: 7.95, z: 4.7 }, TABLE = { x: 3.1, z: 3.5 }, START = { x: 2.2, z: 10.4 }
/** Зеркала: середина на стене, нормаль, полуширина, низ и верх. kind: зеркало под простынёй, переносное или просто стекло */
export interface Mirror { id: string; name: string; x: number; z: number; nx: number; nz: number; hw: number; y0: number; y1: number; kind: 'wall' | 'port' | 'glass' | 'water'; open: boolean; /** насколько снята простыня, для картинки */ k: number; /** сколько уже тянут */ work: number }
const M = (id: string, name: string, x: number, z: number, nx: number, nz: number, hw: number, y0: number, y1: number, kind: Mirror['kind'] = 'wall'): Mirror => ({ id, name, x, z, nx, nz, hw, y0, y1, kind, open: kind !== 'wall', k: 0, work: 0 })
export const mirrors = (): Mirror[] => [
  M('m0', 'зеркало в прихожей', 4.45, 10.36, 0, -1, 0.42, 0.5, 2.1), M('m1', 'зеркало в коридоре', 17.76, 7.2, -1, 0, 0.45, 0.45, 2.1), M('m2', 'зеркало в гостиной', 0.24, 4.4, 1, 0, 0.5, 0.6, 2.05), M('m3', 'зеркало в спальне', 10.605, 3.7, 1, 0, 0.3, 0.35, 1.8), M('m4', 'зеркало в ванной', 7.65, 11.36, 0, -1, 0.34, 1.1, 1.95), M('m5', 'зеркало в тёмной комнате', 3.44, 12.3, 1, 0, 0.35, 0.8, 1.95),
  M('port', 'складное зеркало', 15.4, 5.9, 0, -1, 0.24, 0.25, 1.15, 'port'),
  M('g0', 'тёмное окно', 1.9, 1.42, 0, 1, 0.75, 0.85, 2.4, 'glass'), M('g1', 'тёмное окно', 8, 1.42, 0, 1, 0.75, 0.85, 2.4, 'glass'), M('g2', 'тёмное окно', 12, 1.42, 0, 1, 0.8, 0.85, 2.4, 'glass'), M('g3', 'тёмное окно', 16, 1.42, 0, 1, 0.75, 0.85, 2.4, 'glass'), M('g4', 'тёмное окно', 17.78, 10.4, -1, 0, 0.8, 0.85, 2.4, 'glass'),
  M('g5', 'стекло серванта', 1.9, 5.79, 0, -1, 0.58, 0.95, 1.9, 'glass'), M('g6', 'экран телевизора', 5.55 - 0.13 * Math.sin(0.5) - 0.12 * Math.cos(0.5), 1.98 + 0.13 * Math.cos(0.5) - 0.12 * Math.sin(0.5), -Math.sin(0.5), Math.cos(0.5), 0.27, 0.64, 1.04, 'glass'), M('g7', 'вода в ванне', 8.62, 10.1, 0, 0, 0.3, 0.42, 0.42, 'water'),
]
export const KETTLE = { x: 15.12, y: 1.0, z: 12.6 }
/** простыни, под которыми нет зеркала: сюда встаёт второй. nx, nz - куда он лицом */
export const NOOKS = [{ x: 5.6, z: 5.75, nx: 0, nz: -1 }, { x: 9.35, z: 5.85, nx: 0, nz: -1 }, { x: 13.6, z: 1.85, nx: 0, nz: 1 }, { x: 14.6, z: 4.3, nx: 1, nz: 0 }, { x: 0.6, z: 7.2, nx: 1, nz: 0 }, { x: 13.05, z: 11.2, nx: 1, nz: 0 }, { x: 7.2, z: 12.6, nx: 1, nz: 0 }, { x: 6.2, z: 12.6, nx: 0, nz: -1 }]
/** лампы: гаснут, когда рядом второй */
export interface Lum { room: string; x: number; y: number; z: number; color: number; power: number; far: number }
export const LUMS: Lum[] = [
  { room: 'living', x: 3.1, y: 2.35, z: 3.5, color: 0xffc27a, power: 1.5, far: 7 }, { room: 'study', x: 8.45, y: 1.25, z: 2.05, color: 0x9fe0a0, power: 0.9, far: 5 }, { room: 'study', x: 6.45, y: 1.6, z: 5.8, color: 0xffb568, power: 0.7, far: 4.5 }, { room: 'bed', x: 11.7, y: 1.0, z: 1.9, color: 0xffb670, power: 0.9, far: 5.5 }, { room: 'kid', x: 14.6, y: 1.25, z: 1.85, color: 0xffd9a0, power: 0.8, far: 5.5 },
  { room: 'corr', x: 6.2, y: 2.75, z: 7.2, color: 0xffcf8e, power: 0.8, far: 6 }, { room: 'corr', x: 13.6, y: 2.75, z: 7.2, color: 0xffcf8e, power: 0.55, far: 5.5 }, { room: 'hall', x: 5, y: 2.6, z: 9.3, color: 0xffcf8e, power: 0.8, far: 5 }, { room: 'bath', x: 7.65, y: 2.25, z: 11.2, color: 0xe8f0d8, power: 0.85, far: 5 }, { room: 'wc', x: 9.8, y: 2.6, z: 9.6, color: 0xffd9a0, power: 0.5, far: 3.6 },
  { room: 'kitchen', x: 15.2, y: 2.35, z: 10.5, color: 0xffe0a8, power: 1.4, far: 6.5 }, { room: 'dark', x: 5.0, y: 2.0, z: 10.8, color: 0xff2010, power: 1.1, far: 5 }, { room: 'back', x: 9.7, y: 2.6, z: 12.3, color: 0xffc890, power: 0.45, far: 4.5 }, { room: 'black', x: 9.7, y: 2.6, z: 14.3, color: 0xc8d8ff, power: 0.35, far: 4 }, { room: 'stair', x: 1.7, y: 2.7, z: 10.6, color: 0xfff0c0, power: 0.9, far: 6 },
]
/** где могут лежать вещи: каждая партия выбирает по зерну. y - высота поверхности */
export interface Spot3 { x: number; y: number; z: number; in: string }
const P = (x: number, y: number, z: number, w: string): Spot3 => ({ x, y, z, in: w })
export const SPOTS: Record<string, Spot3[]> = {
  glass: [P(8.62, 0.78, 2.12, 'в кабинете на столе'), P(15.95, 0.89, 12.62, 'на кухне у плиты'), P(11.72, 0.6, 1.95, 'в спальне на тумбочке')],
  bread: [P(17.1, 0.76, 10.2, 'на кухонном столе'), P(16.6, 0.89, 12.62, 'на кухонной тумбе'), P(13.05, 1.56, 8.62, 'на холодильнике')],
  candle: [P(4.95, 0.8, 11.0, 'в тёмной комнате'), P(6.35, 0.92, 7.78, 'в коридоре на низком шкафу'), P(7.12, 0.86, 8.72, 'в ванной на стиральной машине')],
  portrait: [P(7.45, 0.78, 1.98, 'в кабинете на столе'), P(13.45, 0.86, 5.86, 'в спальне на комоде'), P(6.45, 0.71, 2.2, 'в кабинете у окна')],
  key: [P(2.45, 1.2, 6.62, 'в кармане пальто'), P(11.62, 0.6, 1.78, 'в спальне на тумбочке'), P(6.4, 0.76, 9.88, 'в прихожей у телефона')],
  tape2: [P(5.05, 0.8, 11.05, 'в тёмной комнате'), P(14.6, 0.71, 1.72, 'в детской на столе'), P(9.55, 0.62, 3.0, 'в кабинете на полке')],
  half: [P(13.1, 0.52, 6.62, 'в коридоре на сундуке'), P(12.95, 0.86, 5.86, 'в спальне на комоде'), P(6.5, 0.71, 2.45, 'в кабинете у окна')],
  mitten: [P(10.55, 0.38, 14.45, 'на чёрной лестнице, на санках')], mug: [P(15.2, 0.71, 1.8, 'в детской на столе'), P(17.38, 0.47, 5.45, 'в детской на ящике с игрушками'), P(17.25, 0.76, 10.75, 'на кухонном столе')],
}
export function build(): World {
  const walls: Wall[] = SEGS.map(s => ({ ...s })); for (const d of DOORS) if (d.leaf) walls.push(d.along === 'x' ? { x0: d.x - d.w / 2, x1: d.x + d.w / 2, z0: d.z - 0.06, z1: d.z + 0.06, h: H, id: d.id } : { z0: d.z - d.w / 2, z1: d.z + d.w / 2, x0: d.x - 0.06, x1: d.x + 0.06, h: H, id: d.id })
  for (const f of FURN) if (f.s) { const c = Math.abs(Math.cos(f.yaw ?? 0)), s = Math.abs(Math.sin(f.yaw ?? 0)), w = (f.s[0] * c + f.s[1] * s) / 2, d = (f.s[0] * s + f.s[1] * c) / 2; walls.push({ x0: f.x - w, x1: f.x + w, z0: f.z - d, z1: f.z + d, h: f.s[2] }) }
  walls.push({ x0: 1.4, x1: 5.7, z0: 0, z1: 0.15, h: 1.1 }, { x0: 1.3, x1: 1.5, z0: 0, z1: 1.3, h: 1.1 }, { x0: 5.6, x1: 5.8, z0: 0, z1: 1.3, h: 1.1 }); return new World(W, D, walls, 0.3, 0.2)
}
export const near = (a: { x: number; z: number }, x: number, z: number) => hyp(a.x - x, a.z - z)
