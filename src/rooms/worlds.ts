import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Theme } from '../core/level'
import { addMats } from '../core/mats'
import type { Room } from './kit'
import { all, blobs, fill, image, N, pbr, real, relief, rnd, seams, specks, type Style, surface } from './skins'
/** Десять миров по двадцать комнат. Мир меняет вид: стены, пол, свет, туман, обстановку и облик ловушек.
 * Во всех мирах одинаковы жёлтая дверь, зелёная табличка, интерфейс, ведущий и движение игрока. Размеры и время ловушек мир не трогает */
type Draw = (g: CanvasRenderingContext2D) => void
export type WorldId = 'lab' | 'retro' | 'plant' | 'neon' | 'ward' | 'toy' | 'space' | 'temple' | 'sim' | 'ruin'
interface World { id: WorldId; /** чем рисовать предметы */ st: Style; light: Pick<Theme, 'sky' | 'ground' | 'amb' | 'fog' | 'far'>; lamp: [color: number, power: number][]; sun: [number, number] }
export const WORLDS: World[] = [
  { id: 'lab', st: 'real', light: { sky: 0xc4d4e2, ground: 0x4a5258, amb: 0.62, fog: 0x141a1f, far: 48 }, lamp: [[0xdcecff, 6]], sun: [0xe4f0ff, 1] },
  { id: 'retro', st: 'toy', light: { sky: 0xfff0d8, ground: 0x9a7455, amb: 0.95, fog: 0x3a2a1e, far: 55 }, lamp: [[0xffe0b0, 3.6]], sun: [0xfff0d6, 1.4] },
  { id: 'plant', st: 'real', light: { sky: 0xc8a888, ground: 0x3a2c22, amb: 0.8, fog: 0x1c130d, far: 38 }, lamp: [[0xffb060, 10], [0xffc890, 8]], sun: [0xffc48a, 1.4] },
  { id: 'neon', st: 'neon', light: { sky: 0x9aa8ff, ground: 0x30204a, amb: 0.8, fog: 0x0a0818, far: 45 }, lamp: [[0x9a7cff, 9], [0x38c8ff, 9]], sun: [0x8f9cff, 0.7] },
  { id: 'ward', st: 'real', light: { sky: 0xb4c8b8, ground: 0x3c443a, amb: 0.75, fog: 0x101610, far: 36 }, lamp: [[0xd4f0d0, 9]], sun: [0xd8ecd4, 1.2] },
  { id: 'toy', st: 'toy', light: { sky: 0xffffff, ground: 0xc0a890, amb: 1.05, fog: 0x4a5a70, far: 70 }, lamp: [[0xfff1dc, 3.6]], sun: [0xfff4e4, 1.4] },
  { id: 'space', st: 'real', light: { sky: 0xb8d0ff, ground: 0x2a3040, amb: 0.6, fog: 0x080c16, far: 50 }, lamp: [[0xcfe2ff, 6], [0x8fbcff, 6]], sun: [0xdce8ff, 0.9] },
  { id: 'temple', st: 'real', light: { sky: 0xe0b888, ground: 0x4a3520, amb: 0.7, fog: 0x1a1008, far: 36 }, lamp: [[0xff9a3c, 9]], sun: [0xffc078, 1.3] },
  { id: 'sim', st: 'neon', light: { sky: 0x90ffd0, ground: 0x103028, amb: 0.75, fog: 0x030a08, far: 45 }, lamp: [[0x40ffb0, 8], [0x60c8ff, 8]], sun: [0xa8ffe0, 0.7] },
]
const RUIN: World = { id: 'ruin', st: 'real', light: { sky: 0xe0d0e8, ground: 0x40343c, amb: 0.9, fog: 0x140e18, far: 42 }, lamp: [], sun: [0xffe8f4, 1.2] }
const mix = (n: number, k: number) => WORLDS[(n * (k + 2) + k * 4) % WORLDS.length]
/** мир комнаты. Последний собирает стены, пол, потолок, свет и предметы из девяти прежних */
export const worldOf = (n: number): World => { const w = Math.min(9, Math.floor((n - 1) / 20)); return w < 9 ? WORLDS[w] : { ...RUIN, st: mix(n, 3).st, lamp: [mix(n, 0).lamp[0], mix(n, 1).lamp[0], mix(n, 2).lamp[0]] } }

// поверхности
const V: Record<Exclude<WorldId, 'neon' | 'toy' | 'ruin'>, { wall: string[]; floor: string[]; ceil: string }> = {
  lab: { wall: ['#9ba3a8', '#a9adad', '#8d999f', '#9aa6a4'], floor: ['#8a9599', '#7d898f', '#93978f', '#849195'], ceil: '#5c6367' },
  retro: { wall: ['#efe7d8', '#f3ead9', '#e8e2d6', '#f0e4cc'], floor: ['#c8743c', '#8a5a3c', '#d9a05a', '#7f8f6a'], ceil: '#f4eee2' },
  plant: { wall: ['#7a5c48', '#5f686a', '#80583a', '#655f4e'], floor: ['#6a6a66', '#5e6468', '#70655a', '#666c66'], ceil: '#3b332c' },
  ward: { wall: ['#9fb6a6', '#a8b4a0', '#9db2b6', '#b0b098'], floor: ['#a7a898', '#98a09a', '#a8a08c', '#9ca6a0'], ceil: '#8f9186' },
  space: { wall: ['#8a95a1', '#7f8d9c', '#92979d', '#848f98'], floor: ['#4a5460', '#525a62', '#46505e', '#545c60'], ceil: '#7c8894' },
  temple: { wall: ['#b39768', '#a88a60', '#b8a078', '#a48c6c'], floor: ['#97835e', '#8c7656', '#a08a64', '#8a7a5e'], ceil: '#5a4a34' },
  sim: { wall: ['#18e0a0', '#28b8ff', '#e040ff', '#b8ff40'], floor: ['#109878', '#1878c0', '#9030b0', '#80b830'], ceil: '#030806' },
}
const slabs = (h: number, w: number, c: string): Draw => g => { g.fillStyle = c; for (let r = 0; r * h < N; r++) { g.fillRect(0, r * h, N, w); for (let i = 0; i < 2; i++) g.fillRect(i * 256 + (r % 2) * 128, r * h, w, h) } }
/** облупленная краска: пятна с рваным краем и тенью по кромке. Своя случайность, чтобы цвет и рельеф совпали */
const peel = (inside: string, edge: string): Draw => g => { let q = 77; const rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 11; i++) { const x = 70 + rn() * (N - 140), y = 70 + rn() * (N - 140), r = 14 + rn() * 44, p = Array.from({ length: 16 }, (_, j) => { const a = j / 16 * Math.PI * 2, d = r * (0.55 + rn() * 0.75); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8] }); g.beginPath(); p.forEach(([a, b], j) => j ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = inside; g.fill(); g.lineWidth = 3; g.strokeStyle = edge; g.stroke() } }
const streaks = (c: string, n: number, a: number): Draw => g => { for (let i = 0; i < n; i++) { const x = rnd() * N, w = 2 + rnd() * 9; g.fillStyle = `rgba(${c},${a * rnd()})`; g.fillRect(x, 0, w, N) } }
const rivets = (step: number, r: number, c: string): Draw => g => { g.fillStyle = c; for (let x = 12; x < N; x += step) for (const y of [12, N / 2 + 12, N / 2 - 12, N - 12]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } }
/** знаки на камне */
const glyphs = (c: string): Draw => g => { g.strokeStyle = c; g.lineWidth = 6; for (let i = 0; i < 4; i++) { const x = 64 + i * 128, y = 192; g.beginPath(); if (i === 0) { g.arc(x, y, 26, 0, 7); g.moveTo(x - 9, y); g.arc(x - 9, y, 5, 0, 7) } else if (i === 1) { g.moveTo(x - 28, y + 24); g.lineTo(x, y - 26); g.lineTo(x + 28, y + 24); g.closePath() } else if (i === 2) { g.moveTo(x - 26, y - 14); g.lineTo(x - 9, y + 2); g.lineTo(x + 9, y - 14); g.lineTo(x + 26, y + 2); g.moveTo(x - 26, y + 22); g.lineTo(x + 26, y + 22) } else { g.rect(x - 22, y - 22, 44, 44); g.rect(x - 9, y - 9, 18, 18) } g.stroke() } }
/** битые клетки симуляции */
const glitch = (c: string, n: number): Draw => g => { let q = 31; const rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { g.globalAlpha = 0.25 + rn() * 0.6; g.fillStyle = rn() < 0.75 ? c : '#ffffff'; g.fillRect(Math.floor(rn() * 32) * 16, Math.floor(rn() * 32) * 16, 16 * (1 + Math.floor(rn() * 4)), 8) } g.globalAlpha = 1 }
/** материал мира: стена, пол или потолок; v - вариант цвета, меняется каждые пять комнат */
export function paper(id: WorldId, role: 'wall' | 'floor' | 'ceil', v: number): THREE.Material {
  if (id === 'neon' || id === 'toy' || id === 'ruin') return surface(id === 'ruin' ? 'neon' : id, role, v)
  const p = V[id], c = role === 'ceil' ? p.ceil : p[role][v % 4], wall = role === 'wall', floor = role === 'floor', grey = fill('#a0a0a0')
  if (id === 'lab') return floor || (wall && v % 2)
    ? real(all(fill(c), blobs(20, 30, 120, '40,60,70', 0.12), specks(4000, 0.09), seams(128, 128, 4, floor ? '#4d565b' : '#6b767c')), all(fill('#c0c0c0'), seams(128, 128, 6, '#303030')), 2.6, all(fill('#505050'), blobs(20, 30, 100, '170,170,170', 0.35), seams(128, 128, 4, '#e8e8e8')), 0, 0.7)
    : real(all(fill(c), blobs(50, 30, 150, '40,50,58', 0.13), blobs(30, 20, 100, '225,235,240', 0.12), specks(8000, 0.12), seams(N, 256, 5, '#4c565c')), all(grey, blobs(70, 6, 40, '60,60,60', 0.16), specks(8000, 0.22), blobs(20, 3, 8, '0,0,0', 0.8), seams(N, 256, 7, '#202020')), 2, fill('#d4d4d4'))
  if (id === 'retro') return wall
    ? pbr({ map: image(all(fill(c), seams(256, 256, 4, '#c9bda6'))), normalMap: relief(all(fill('#ffffff'), g => { for (let i = 0; i < 16; i++) { const s = Math.round(90 + 165 * Math.sin((i + 1) / 16 * Math.PI / 2)); g.strokeStyle = `rgb(${s},${s},${s})`; g.lineWidth = 2; for (const x of [0, 256]) for (const y of [0, 256]) g.strokeRect(x + i + 0.5, y + i + 0.5, 255 - i * 2, 255 - i * 2) } }), 3), roughness: 0.32, envMapIntensity: 0.5 })
    : floor ? pbr({ map: image(all(fill(c), g => { for (const x of [0, 256]) for (const y of [0, 256]) for (const [r, q] of [[118, '#f2dcae'], [92, c], [64, '#5a3524'], [34, '#f0a040']] as const) { g.fillStyle = q; g.beginPath(); g.arc(x + 128, y + 128, r, 0, 7); g.fill() } }, specks(9000, 0.08))), roughness: 0.75, envMapIntensity: 0.25 })
      : pbr({ color: c, roughness: 0.5, envMapIntensity: 0.4 })
  if (id === 'plant') return real(all(fill(c), blobs(46, 14, 90, '110,52,20', 0.34), blobs(20, 20, 90, '20,16,12', 0.3), streaks('60,26,8', wall ? 40 : 0, 0.35), specks(7000, 0.16), seams(floor ? 128 : 256, 256, 6, '#241a14'), rivets(64, 6, '#a08a78')), all(grey, blobs(60, 6, 50, '50,50,50', 0.25), specks(9000, 0.25), seams(floor ? 128 : 256, 256, 8, '#181818'), rivets(64, 7, '#ffffff')), 2.4, all(fill('#808080'), blobs(40, 14, 80, '230,230,230', 0.4)), 0.55, 0.9)
  if (id === 'ward') return wall
    ? real(all(fill(c), blobs(30, 30, 140, '60,64,40', 0.16), peel('#cfc6ae', '#5f6a5c'), streaks('70,60,30', 26, 0.25), specks(6000, 0.1)), all(fill('#b0b0b0'), peel('#707070', '#303030'), specks(7000, 0.2)), 2.4, fill('#b8b8b8'))
    : floor ? real(all(fill(c), g => { g.fillStyle = '#5f7268'; for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) if ((x + y) % 2) g.fillRect(x * 128, y * 128, 128, 128) }, blobs(30, 30, 130, '50,44,26', 0.26), specks(7000, 0.14), seams(128, 128, 4, '#3b4038')), all(fill('#c0c0c0'), seams(128, 128, 6, '#303030'), blobs(20, 8, 40, '90,90,90', 0.3)), 2.4, all(fill('#707070'), blobs(30, 20, 90, '230,230,230', 0.4)), 0, 0.5)
      : real(all(fill(c), seams(256, 256, 6, '#4c5048'), blobs(14, 30, 110, '96,72,30', 0.32), specks(6000, 0.12)), all(grey, seams(256, 256, 8, '#303030'), specks(8000, 0.25)), 1.8, fill('#e0e0e0'))
  if (id === 'space') return real(all(fill(c), seams(wall ? 256 : 128, 256, 6, '#28303a'), wall ? g => { g.fillStyle = '#3c4854'; for (let i = 0; i < 5; i++) g.fillRect(36, 60 + i * 16, 90, 6); g.fillStyle = '#d8842c'; g.fillRect(300, 420, 60, 10); g.fillStyle = '#7f8c98'; g.fillRect(296, 40, 176, 130) } : () => {}, blobs(14, 20, 90, '30,40,54', 0.14), specks(3000, 0.07)), all(fill('#b0b0b0'), seams(wall ? 256 : 128, 256, 8, '#202020'), wall ? g => { g.fillStyle = '#404040'; for (let i = 0; i < 5; i++) g.fillRect(36, 60 + i * 16, 90, 6); g.fillStyle = '#e0e0e0'; g.fillRect(296, 40, 176, 130) } : rivets(128, 5, '#ffffff')), 2.2, all(fill('#6a6a6a'), blobs(20, 20, 80, '180,180,180', 0.3)), 0.35, 0.8)
  if (id === 'temple') return real(all(fill(c), blobs(40, 20, 120, '70,45,18', 0.24), blobs(20, 20, 80, '235,215,165', 0.16), wall ? glyphs('rgba(70,46,20,.75)') : () => {}, blobs(floor ? 14 : 8, 20, 70, '70,90,40', 0.25), specks(9000, 0.18), slabs(floor ? 256 : 128, 7, '#46331c')), all(grey, blobs(80, 5, 34, '50,50,50', 0.28), specks(12000, 0.3), wall ? glyphs('#303030') : () => {}, slabs(floor ? 256 : 128, 11, '#101010')), 2.8, fill('#e4e4e4'), 0, 0.2)
  return role === 'ceil' ? pbr({ color: 0x040a08, roughness: 0.6 }) : pbr({ color: floor ? 0x0a1f1a : 0x081614, roughness: floor ? 0.3 : 0.5, metalness: 0.3, envMapIntensity: 0.4, emissive: 0xffffff, emissiveMap: image(all(fill('#020604'), seams(floor ? 128 : 64, floor ? 128 : 64, 2, c), wall ? glitch(c, 16) : () => {})) })
}

// обстановка: только картинка, выше головы или вплотную к стене, ловушек не прячет и не подсказывает
const star = () => image(g => { g.fillStyle = '#02040c'; g.fillRect(0, 0, N, N); let q = 5; const rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rn() * 0.7})`; const s = 1 + rn() * 3; g.fillRect(rn() * N, rn() * N, s, s) } const p = g.createRadialGradient(330, 330, 20, 370, 370, 150); p.addColorStop(0, '#7fc4ff'); p.addColorStop(0.7, '#2458a8'); p.addColorStop(1, '#0a1838'); g.fillStyle = p; g.beginPath(); g.arc(370, 370, 130, 0, 7); g.fill() })
addMats({
  'w:door': () => pbr({ color: 0xe0a010, roughness: 0.5, emissive: 0xd08a00, emissiveIntensity: 0.3 }), 'w:handle': () => pbr({ color: 0x2f2b27, roughness: 0.5, metalness: 0.4 }),
  'w:cold': () => new THREE.MeshBasicMaterial({ color: 0xe8f4ff }), 'w:blue': () => new THREE.MeshBasicMaterial({ color: 0x5aa8ff }), 'w:orange': () => pbr({ color: 0xe8762c, roughness: 0.35 }), 'w:brown': () => pbr({ color: 0x6b3f28, roughness: 0.4 }), 'w:sunny': () => pbr({ color: 0xf0b040, roughness: 0.35 }), 'w:warm': () => new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
  'w:pipe': () => pbr({ color: 0x8a5a3c, roughness: 0.45, metalness: 0.75, envMapIntensity: 0.9 }), 'w:pipe2': () => pbr({ color: 0x6f7a7c, roughness: 0.4, metalness: 0.8, envMapIntensity: 0.9 }), 'w:gear': () => pbr({ color: 0x4d443c, roughness: 0.5, metalness: 0.8 }), 'w:smoke': () => new THREE.MeshBasicMaterial({ color: 0xc8b8a4, transparent: true, opacity: 0.13, depthWrite: false }),
  'w:flame': () => new THREE.MeshBasicMaterial({ color: 0xffa030 }), 'w:core': () => new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), 'w:stone': () => paper('temple', 'floor', 2), 'w:stars': () => new THREE.MeshBasicMaterial({ map: star(), fog: false }), 'w:hull': () => pbr({ color: 0x5c6672, roughness: 0.4, metalness: 0.7, envMapIntensity: 0.8 }), 'w:void': () => new THREE.MeshBasicMaterial({ color: 0x010208, fog: false }),
  'w:lost': () => new THREE.MeshBasicMaterial({ map: image(g => { for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { g.fillStyle = (x + y) % 2 ? '#ff20e0' : '#08040a'; g.fillRect(x * 64, y * 64, 64, 64) } }), fog: false }), 'w:code': () => new THREE.MeshBasicMaterial({ color: 0x38ffb8, fog: false }),
  'w:t0': () => pbr({ color: 0xf0524f, roughness: 0.4 }), 'w:t1': () => pbr({ color: 0x4f9cf0, roughness: 0.4 }), 'w:t2': () => pbr({ color: 0xf2c230, roughness: 0.4 }), 'w:t3': () => pbr({ color: 0x58b86a, roughness: 0.4 }), 'w:duck': () => pbr({ color: 0xffd21a, roughness: 0.3, envMapIntensity: 0.6 }), 'w:beak': () => pbr({ color: 0xf07820, roughness: 0.4 }), 'w:eye': () => pbr({ color: 0x14110f, roughness: 0.2 }),
  'w:sheet': () => pbr({ color: 0xd9dcd2, roughness: 0.8 }), 'w:rail': () => pbr({ color: 0xaeb6b8, roughness: 0.3, metalness: 0.8, envMapIntensity: 0.9 }), 'w:cable': () => pbr({ color: 0x20211f, roughness: 0.8 }),
})
/** обставить комнату. Все детали одного материала склеиваются, движение только у нескольких мелочей */
export function furnish(r: Room, id: WorldId) {
  if (id === 'ruin') { furnish(r, mix(r.n, 1).id); if (r.n % 2) furnish(r, 'sim'); return }
  const { s, W, L, h } = r, k = s.L.st.k, st = s.L.st, e = r.o.exit, high = (e?.[3] ?? 0) > 0.5
  /** деталь в обычных пропорциях: по ширине и длине сцена растянута, здесь это снимаем */
  const put = (m: string, g: THREE.BufferGeometry, x: number, y: number, f: number) => st.geo(m, g.scale(1 / k, 1, 1 / k).translate(s.ox + x, s.oy + y, -(s.of + f)))
  const live = (m: string, g: THREE.BufferGeometry, x: number, y: number, f: number) => s.mesh(g.scale(1 / k, 1, 1 / k), m, x, y, f)
  const B = (w: number, q: number, d: number) => new THREE.BoxGeometry(w, q, d), C = (a: number, b: number, len: number, n = 14) => new THREE.CylinderGeometry(a, b, len, n)
  const len = L * k - 0.1, sides = ([-1, 1] as const).filter(v => !(high && e?.[2] === (v < 0 ? 'l' : 'r'))), every = (d: number, fn: (f: number, i: number) => void, f0 = d / 2) => { for (let f = f0, i = 0; f < L - 0.5; f += d, i++) fn(f, i) }
  if (id === 'lab') { for (const v of sides) { put('w:cold', B(0.05, 0.07, len), v * (W - 0.02), h - 0.35, L / 2); put('steel', B(0.24, 0.12, len), v * (W - 0.07), h - 0.6, L / 2); every(4, f => put('steel', B(0.1, 0.5, 0.9), v * (W - 0.03), 4.6, f)) } }
  if (id === 'retro') for (const v of sides) { put('w:brown', B(0.03, 0.5, len), v * (W - 0.01), 4.35, L / 2); put('w:orange', B(0.05, 0.3, len), v * (W - 0.015), 3.93, L / 2); put('w:sunny', B(0.05, 0.14, len), v * (W - 0.015), 3.68, L / 2); every(3.6, f => { put('w:orange', C(0.5, 0.5, 0.16, 24).rotateZ(Math.PI / 2), v * (W - 0.04), 5.3, f); put('w:warm', C(0.36, 0.36, 0.2, 24).rotateZ(Math.PI / 2), v * (W - 0.05), 5.3, f) }) }
  if (id === 'plant') {
    for (const v of sides) { put('w:pipe', C(0.2, 0.2, len).rotateX(Math.PI / 2), v * (W - 0.14), h - 0.55, L / 2); put('w:pipe2', C(0.12, 0.12, len).rotateX(Math.PI / 2), v * (W - 0.1), h - 1, L / 2); every(2.6, f => { put('w:gear', C(0.26, 0.26, 0.18).rotateX(Math.PI / 2), v * (W - 0.14), h - 0.55, f); put('w:gear', B(0.1, 0.9, 0.1), v * (W - 0.05), h - 0.6, f + 0.3) }) }
    const teeth = (v: number, f: number, R: number, y: number, w: number) => { const g = new THREE.Group(), a = new THREE.Mesh(C(R, R, 0.3, 28).rotateZ(Math.PI / 2)), hub = new THREE.Mesh(C(R * 0.3, R * 0.3, 0.42, 16).rotateZ(Math.PI / 2)); g.add(a, hub); for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(B(0.36, R * 0.55, 0.12)); t.position.set(0, Math.cos(i * Math.PI * 0.4) * R * 0.5, Math.sin(i * Math.PI * 0.4) * R * 0.5); t.rotation.x = i * Math.PI * 0.4; g.add(t) } for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(B(0.28, 0.24, 0.2)); t.position.set(0, Math.cos(i * Math.PI / 6) * R, Math.sin(i * Math.PI / 6) * R); t.rotation.x = i * Math.PI / 6; g.add(t) } const m = s.mesh(C(0.1, 0.1, 0.24).rotateZ(Math.PI / 2), 'w:pipe2', 0, h + 0.2, 0).material as THREE.Material; g.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = gear }); a.material = m; const wrap = new THREE.Group(); wrap.scale.set(1 / k, 1, 1 / k); wrap.position.copy(s.w(v * (W - 0.1), y, f)); wrap.add(g); s.L.root.add(wrap); let u = 0; s.L.frames.push(dt => { u += dt * w; g.rotation.x = u }) }
    const gear = s.mesh(B(0.01, 0.01, 0.01), 'w:gear', 0, h + 0.2, 0).material as THREE.Material, v = sides[0]; if (v) { teeth(v, L * 0.3, 0.62, 4.5, 0.7); teeth(v, L * 0.3 + 0.52, 0.38, 4.55, -1.1) }
    for (const [x, f, q] of [[0.7, 0.25, 0], [-0.6, 0.7, 1.3]]) { const m = Array.from({ length: 4 }, () => live('w:smoke', new THREE.SphereGeometry(0.45, 10, 8), x * W, h - 0.8, f * L)); let u = q; s.L.frames.push(dt => { u += dt; m.forEach((o, i) => { const a = (u * 0.35 + i / 4) % 1; o.position.y = s.oy + h - 1.5 + a * 1.4; o.scale.setScalar(0.4 + a * 1.1); o.visible = a < 0.95 }) }) }
  }
  if (id === 'neon') for (const v of sides) every(3.4, (f, i) => { const m = i % 2 ? 'neon:pink' : 'neon:trim'; for (const y of [4.2, 5.3]) put(m, B(0.05, 0.05, 1.6), v * (W - 0.03), y, f); for (const d of [-0.8, 0.8]) put(m, B(0.05, 1.1, 0.05), v * (W - 0.03), 4.75, f + d / k); put(m, B(0.05, 0.05, 1), v * (W - 0.03), 4.75, f) }) // пустые вывески
  if (id === 'ward') {
    for (const v of sides) { put('w:rail', C(0.03, 0.03, len, 8).rotateX(Math.PI / 2), v * (W - 0.4), 4.7, L / 2); every(2.8, (f, i) => { put('w:rail', B(0.8, 0.04, 0.04), v * (W - 0.2), 4.7, f); if (i % 2) put('w:sheet', B(0.03, 1.1, 1.3), v * (W - 0.4), 4.12, f) }) }
    every(3.1, (f, i) => { const x = (i % 2 ? 0.5 : -0.6) * W; put('w:cable', C(0.02, 0.02, 0.7 + i % 3 * 0.25, 6).rotateZ(0.12), x, h - 0.4, f); put('w:cable', C(0.02, 0.02, 0.5, 6).rotateX(0.3), x + 0.12, h - 0.3, f) })
  }
  if (id === 'toy') for (const v of sides) { put('w:t1', B(0.9, 0.12, len), v * (W - 0.22), 4.1, L / 2); every(2.1, (f, i) => { const q = 0.55 + (i * 7 % 4) * 0.13, x = v * (W - 0.24), y = 4.16; if (i % 4 === 3) put('w:t2', new THREE.SphereGeometry(q * 0.6, 18, 12), x, y + q * 0.6, f); else { put(`w:t${(i + (v > 0 ? 2 : 0)) % 4}`, B(q, q, q).rotateY(i * 0.4), x, y + q / 2, f); if (i % 4 === 1) put(`w:t${(i + 2) % 4}`, new THREE.ConeGeometry(q * 0.6, q * 0.8, 4).rotateY(i * 0.4 + 0.785), x, y + q * 1.4, f) } }) }
  if (id === 'space') for (const v of sides) { put('w:blue', B(0.05, 0.06, len), v * (W - 0.02), 3.5, L / 2); put('w:hull', B(0.3, 0.3, len), v * (W - 0.06), h - 0.15, L / 2); every(3, f => { put('w:hull', new THREE.TorusGeometry(0.78, 0.13, 10, 32).rotateY(Math.PI / 2), v * (W - 0.03), 4.7, f); put('w:stars', new THREE.CircleGeometry(0.74, 32).rotateY(-v * Math.PI / 2), v * (W - 0.025), 4.7, f) }) }
  if (id === 'temple') {
    for (const v of sides) every(3.4, f => put('w:stone', B(0.24, h, 0.7), v * (W - 0.03), h / 2, f + 1.7 < L - 1.2 ? f + 1.7 : f)) ; const fire: THREE.Mesh[] = []
    for (const v of sides) every(3.4, f => { put('w:gear', C(0.09, 0.05, 0.7, 8).rotateZ(v * 0.35), v * (W - 0.14), 3.75, f); fire.push(live('w:flame', new THREE.ConeGeometry(0.17, 0.6, 9), v * (W - 0.2), 4.35, f), live('w:core', new THREE.ConeGeometry(0.09, 0.32, 8), v * (W - 0.21), 4.25, f)) })
    let u = 0; s.L.frames.push(dt => { u += dt; fire.forEach((m, i) => { m.scale.y = 1 + 0.22 * Math.sin(u * 11 + i * 2.1) + 0.12 * Math.sin(u * 23 + i); m.rotation.z = 0.08 * Math.sin(u * 7 + i) }) })
  }
  if (id === 'sim') {
    for (const v of sides) every(4.2, (f, i) => { put('w:lost', B(0.03, 0.9 + i % 2 * 0.4, 1.3), v * (W - 0.01), 4.6 + (i % 3) * 0.3, f); put('w:code', B(0.05, 0.04, 1.7), v * (W - 0.02), 3.7, f + 0.8) })
    const m = Array.from({ length: 9 }, (_, i) => live(i % 3 ? 'w:code' : 'w:lost', B(0.16 + i % 3 * 0.08, 0.16 + i % 3 * 0.08, 0.16 + i % 3 * 0.08), ((i * 0.37) % 1 * 1.7 - 0.85) * W, h - 0.9 - i % 4 * 0.25, (i + 0.5) / 9 * L)); let u = 0
    s.L.frames.push(dt => { u += dt; m.forEach((o, i) => { const a = Math.floor(u * 6 + i * 5); o.visible = a % 7 !== 0; o.rotation.y = a % 4 * 0.4; o.position.y = s.oy + h - 0.9 - i % 4 * 0.25 + (a % 5 === 0 ? 0.12 : 0) }) })
  }
}

/** облик ловушки в мире: детали вписаны в тот самый брусок, который бьёт. false - обычный вид */
export function costume(id: WorldId, kind: 'side' | 'top' | 'long', put: (m: string, g: THREE.BufferGeometry) => void, [w, h, d]: [number, number, number], k: number): boolean {
  const B = (a: number, b: number, c: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(a, b, c).translate(x, y, z), wk = w * k, dk = d * k, fit = (m: string, g: THREE.BufferGeometry) => put(m, g.scale(1 / k, 1, 1 / k))
  if (id === 'ward' && kind !== 'long' && h >= 1.2 && wk >= 0.8) { // больничная койка: вылетает сбоку спинкой вперёд или падает сверху
    for (const s of [-1, 1]) { fit('w:rail', B(0.08, h * 0.84, dk, s * (wk / 2 - 0.04), h * 0.08, 0)); fit('w:sheet', B(0.05, h * 0.5, dk * 0.86, s * (wk / 2 - 0.1), h * 0.1, 0)); for (const z of [-1, 1]) fit('w:cable', new THREE.CylinderGeometry(h * 0.08, h * 0.08, 0.08, 14).rotateX(Math.PI / 2).translate(s * (wk / 2 - 0.16), -h * 0.42, z * (dk / 2 - 0.1))) }
    fit('w:rail', B(wk, 0.1, dk, 0, -h * 0.2, 0)); fit('w:sheet', B(wk * 0.94, h * 0.16, dk * 0.94, 0, -h * 0.09, 0)); fit('w:sheet', B(wk * 0.24, h * 0.1, dk * 0.6, -wk * 0.32, h * 0.03, 0)); return true
  }
  if (id === 'toy' && kind === 'top') { // резиновый утёнок
    const y = -h / 2, b = h * 0.48; fit('w:duck', new RoundedBoxGeometry(wk, b, dk, 5, Math.min(b, wk, dk) * 0.48).translate(0, y + b / 2, 0)); const r = Math.min(Math.min(wk, dk) * 0.36, h * 0.33), z = Math.min(dk * 0.16, dk / 2 - r)
    for (const q of [-1, 1]) fit('w:duck', new THREE.SphereGeometry(1, 16, 10).scale(wk * 0.09, b * 0.3, dk * 0.28).translate(q * wk * 0.4, y + b * 0.72, -dk * 0.08))
    fit('w:duck', new THREE.SphereGeometry(r, 22, 16).translate(0, y + h * 0.42 + r * 0.7, z)); fit('w:duck', new THREE.SphereGeometry(1, 20, 12).scale(wk * 0.4, h * 0.12, dk * 0.4).translate(0, y + b, 0)); fit('w:beak', new THREE.SphereGeometry(r * 0.45, 14, 10).scale(1.2, 0.45, 1).translate(0, y + h * 0.42 + r * 0.6, z + r)); for (const s of [-1, 1]) fit('w:eye', new THREE.SphereGeometry(r * 0.16, 12, 8).translate(s * r * 0.45, y + h * 0.42 + r, z + r * 0.78)); return true
  }
  if (id === 'temple' && h >= 1.2) { // каменные шары во всю ширину удара
    const across = Math.max(1, Math.round(wk / h)), deep = Math.max(1, Math.round(dk / h)); for (let i = 0; i < across; i++) for (let j = 0; j < deep; j++) { const g = new THREE.SphereGeometry(0.5, 26, 18), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const a = p.getX(q), b = p.getY(q), c = p.getZ(q), n = 1 + 0.035 * Math.sin(a * 17 + i) * Math.sin(b * 19) * Math.cos(c * 15); p.setXYZ(q, a * n, b * n, c * n) } fit('w:stone', g.scale(wk / across, h, dk / deep).translate((i + 0.5) * wk / across - wk / 2, 0, (j + 0.5) * dk / deep - dk / 2)) } return true
  }
  return false
}
