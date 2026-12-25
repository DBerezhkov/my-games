/** Пещера 64 x 64 м. Высота одна на точку: пол, свод и расстояние до стены лежат в сетке 25 см */
export const W = 64, C = 0.25, N = W / C, WATER = -2.35
export interface Room { id: string; name: string; x: number; z: number; r: number; f: number; h: number }
export const rooms: Room[] = [
  { id: 'pantry', name: 'Кладовая', x: 10, z: 10, r: 4.6, f: 0, h: 3.4 }, { id: 'bend', name: 'Колено', x: 10.5, z: 20.5, r: 2.3, f: -0.3, h: 2.5 }, { id: 'clay', name: 'Глиняная яма', x: 5.8, z: 28, r: 3, f: -1, h: 2.4 },
  { id: 'hall', name: 'Котёл', x: 28, z: 28, r: 9, f: -1, h: 6.4 }, { id: 'nest', name: 'Лежбище', x: 28, z: 9.5, r: 5.4, f: 0.6, h: 2.7 }, { id: 'bones', name: 'Костница', x: 45, z: 9, r: 4.4, f: 0.4, h: 2.9 },
  { id: 'shaft', name: 'Колодец', x: 56, z: 13, r: 4.2, f: 0, h: 8.4 }, { id: 'paint', name: 'Ладони', x: 50, z: 26, r: 3.7, f: -0.5, h: 3.2 }, { id: 'mine', name: 'Штрек', x: 51, z: 41, r: 4.6, f: -1, h: 3.1 },
  { id: 'lift', name: 'Рудный двор', x: 57, z: 54, r: 4.6, f: -1, h: 4.6 }, { id: 'store', name: 'Пороховая', x: 40, z: 56, r: 3.9, f: -1, h: 2.8 }, { id: 'lake', name: 'Озеро', x: 23, z: 50, r: 8, f: -2.5, h: 4.6 },
  { id: 'sifon', name: 'Сифон', x: 9, z: 57, r: 3.6, f: -2.1, h: 2.9 }, { id: 'dry', name: 'Сухой ход', x: 6.5, z: 41, r: 2.9, f: -0.6, h: 2.5 },
]
export const room = (id: string) => rooms.find(r => r.id === id)!
/** ход: откуда, куда, полуширина, высота, изгибы */
export const tunnels: [string, string, number, number, [number, number][]][] = [
  ['pantry', 'bend', 1.35, 2.4, [[7.5, 15.5]]], ['pantry', 'nest', 0.95, 1.3, [[16, 7.5], [20.5, 11]]], ['bend', 'clay', 1.15, 2.2, [[6, 23]]], ['bend', 'hall', 1.5, 2.5, [[14.5, 22], [18, 26]]], ['nest', 'hall', 1.55, 2.5, [[31, 16.5]]],
  ['nest', 'bones', 1.15, 2.2, [[36, 12.5], [39.5, 8]]], ['bones', 'shaft', 1.35, 2.4, [[51, 7]]], ['shaft', 'paint', 1.25, 2.3, [[57.5, 20]]], ['paint', 'hall', 1.6, 2.7, [[43, 24], [39, 28.5]]], ['paint', 'mine', 1.4, 2.4, [[54, 33]]],
  ['mine', 'lift', 1.7, 2.6, [[57, 46.5]]], ['mine', 'store', 0.95, 1.3, [[45, 46], [44, 51]]], ['lift', 'store', 1.3, 2.3, [[49, 58]]], ['store', 'lake', 1.35, 2.4, [[33.5, 57.5], [31, 53]]], ['lake', 'hall', 1.6, 2.7, [[26, 41], [23.5, 37.5]]],
  ['lake', 'sifon', 1.25, 2.3, [[14, 53]]], ['clay', 'dry', 1.15, 2.2, [[8.5, 34]]], ['dry', 'lake', 0.95, 1.3, [[12, 44], [15, 47.5]]],
]
/** каменные столбы до свода */
export const pillars = [{ x: 24.5, z: 25, r: 0.95 }, { x: 32, z: 24.6, r: 0.8 }, { x: 32.6, z: 31.6, r: 1.1 }, { x: 25, z: 32.6, r: 0.75 }, { x: 20, z: 47.5, r: 0.8 }, { x: 27, z: 51.8, r: 0.9 }, { x: 47, z: 10.5, r: 0.55 }, { x: 53, z: 39.5, r: 0.5 }]
/** то, что стоит на полу: обойти можно, видно и слышно поверх */
export const FIRE = { x: 28, z: 28 }, CAGE = { x: 58.6, z: 55.4 }, POOL = { x: 7.6, z: 58.2 }, HOLE = { x: 4.7, z: 42.2 }, CLAY = { x: 4.6, z: 28.9 }, HOOK = { x: 10, z: 10 }, KOSTYA = { x: 45.2, z: 6.6 }, POST = pillars[2]
export const solids = [{ ...FIRE, r: 1 }, { ...CAGE, r: 1.15 }, { x: 8, z: 8.2, r: 0.3 }, { x: 12.4, z: 11.4, r: 0.3 }, { x: 26, z: 7.2, r: 0.75 }, { x: 30.4, z: 8, r: 0.75 }, { x: 28.6, z: 12.6, r: 0.75 }, { x: 56.6, z: 12.4, r: 0.55 }]
export const SLEEP = solids.slice(4, 7)

const hash = (i: number, j: number) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
export function noise(x: number, y: number) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), l = (p: number, q: number, t: number) => p + (q - p) * t; return l(l(hash(i, j), hash(i + 1, j), a), l(hash(i, j + 1), hash(i + 1, j + 1), a), b) * 2 - 1 }
/** wall - метров до камня (меньше нуля внутри), low - пол, top - свод */
export const wall = new Float32Array(N * N), low = new Float32Array(N * N), top = new Float32Array(N * N), place = new Int8Array(N * N), free = new Uint8Array(N * N), near = new Uint8Array(N * N)
{
  const segs: { ax: number; az: number; bx: number; bz: number; f0: number; f1: number; w: number; h: number }[] = []
  for (const [a, b, w, h, mid] of tunnels) { const A = room(a), B = room(b), p: [number, number][] = [[A.x, A.z], ...mid, [B.x, B.z]], len = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), sum = len.reduce((s, q) => s + q, 0); let at = 0; const fl = (t: number) => { const k = Math.max(0, Math.min(1, (t * sum - A.r) / Math.max(1, sum - A.r - B.r))); return A.f + (B.f - A.f) * k }; p.slice(1).forEach((q, i) => { segs.push({ ax: p[i][0], az: p[i][1], bx: q[0], bz: q[1], f0: fl(at / sum), f1: fl((at + len[i]) / sum), w, h }); at += len[i] }) }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const X = (i + 0.5) * C, Z = (j + 0.5) * C, x = X + noise(X * 0.45, Z * 0.45 + 9) * 0.55 + noise(X * 1.3 + 40, Z * 1.3) * 0.16, z = Z + noise(X * 0.45 + 70, Z * 0.45) * 0.55 + noise(X * 1.3, Z * 1.3 + 50) * 0.16, k = j * N + i
    let d = -9, sw = 0, sf = 0, sh = 0, best = -1e9, pl = -1; const add = (q: number, f: number, h: number) => { if (q > d) d = q; const w = Math.exp(Math.min(q, 4) * 3); sw += w; sf += w * f; sh += w * h }
    rooms.forEach((r, n) => { const q = r.r - Math.hypot(x - r.x, z - r.z); add(q, r.f, r.h); if (q > best) { best = q; pl = n } })
    for (const s of segs) { const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz))); add(s.w - Math.hypot(x - s.ax - dx * t, z - s.az - dz * t), s.f0 + (s.f1 - s.f0) * t, s.h) }
    for (const p of pillars) d = Math.min(d, Math.hypot(X - p.x, Z - p.z) - p.r)
    d = Math.min(d, X - 1, Z - 1, W - 1 - X, W - 1 - Z); wall[k] = d; low[k] = sf / sw + noise(X * 0.8, Z * 0.8) * 0.07; const t = Math.max(0, Math.min(1, d / 1.05)); top[k] = low[k] + sh / sw * (1 - (1 - t) ** 3.2) ** (1 / 3.2) + (d > 0 ? noise(X * 0.6 + 20, Z * 0.6) * 0.14 * t : 0); place[k] = best > -0.6 ? pl : -1
  }
  for (let k = 0; k < N * N; k++) { const x = (k % N + 0.5) * C, z = (Math.floor(k / N) + 0.5) * C, s = Math.min(...solids.map(q => Math.hypot(x - q.x, z - q.z) - q.r)); free[k] = wall[k] > 0.38 && s > 0.3 && top[k] - low[k] > 0.95 ? 1 : 0; near[k] = wall[k] < 0.75 || s < 0.6 ? 1 : 0 }
}
const at = (a: Float32Array, x: number, z: number) => { const u = Math.max(0, Math.min(N - 1.001, x / C - 0.5)), v = Math.max(0, Math.min(N - 1.001, z / C - 0.5)), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, k = j * N + i; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + N] * (1 - p) + a[k + N + 1] * p) * q }
export const wallAt = (x: number, z: number) => at(wall, x, z), floorY = (x: number, z: number) => at(low, x, z), roofY = (x: number, z: number) => at(top, x, z)
export const cell = (x: number, z: number) => Math.max(0, Math.min(N - 1, Math.floor(z / C))) * N + Math.max(0, Math.min(N - 1, Math.floor(x / C))), pos = (k: number) => ({ x: (k % N + 0.5) * C, z: (Math.floor(k / N) + 0.5) * C })
export const roomAt = (x: number, z: number) => { const p = place[cell(x, z)]; return p < 0 ? null : rooms[p] }
export const wet = (x: number, z: number) => floorY(x, z) < WATER - 0.03
/** можно ли стоять: до камня и вещей не ближе r */
export const fits = (x: number, z: number, r: number) => wallAt(x, z) > r && !solids.some(s => (x - s.x) ** 2 + (z - s.z) ** 2 < (s.r + r) ** 2)
/** прямая видимость между точками */
export function sight(x0: number, z0: number, x1: number, z1: number) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 0.2); for (let i = 1; i < n; i++) if (wallAt(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n) < 0.04) return false; return true }
/** точка у стены: от середины зала в сторону a, не доходя gap до камня */
export function edge(id: string, a: number, gap = 0.8) { const r = room(id); let d = 0.4; while (d < 12 && wallAt(r.x + Math.sin(a) * (d + 0.1), r.z + Math.cos(a) * (d + 0.1)) > gap) d += 0.1; const x = r.x + Math.sin(a) * d, z = r.z + Math.cos(a) * d; return { x, z, y: floorY(x, z) + 0.06, a } }

const gs = new Float32Array(N * N), seen = new Uint32Array(N * N), done = new Uint32Array(N * N), from = new Int32Array(N * N), DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]; let stamp = 0
export function snap(x: number, z: number, max = 8) { const i = Math.floor(x / C), j = Math.floor(z / C); let b = -1, bd = 1e9; for (let q = -max; q <= max; q++) for (let p = -max; p <= max; p++) { const a = i + p, c = j + q; if (a < 0 || c < 0 || a >= N || c >= N) continue; const d = p * p + q * q; if (free[c * N + a] && d < bd) { bd = d; b = c * N + a } } return b }
export function path(a: number, b: number): number[] | null {
  if (a < 0 || b < 0 || !free[b]) return null; if (a === b) return []; stamp++; const heap: number[] = [], pri: number[] = [], bx = b % N, bz = Math.floor(b / N), h = (k: number) => Math.hypot(k % N - bx, Math.floor(k / N) - bz)
  const push = (k: number, p: number) => { let i = heap.length; heap.push(k); pri.push(p); while (i) { const q = (i - 1) >> 1; if (pri[q] <= p) break; heap[i] = heap[q]; pri[i] = pri[q]; i = q } heap[i] = k; pri[i] = p }
  const pop = () => { const r = heap[0], k = heap.pop()!, p = pri.pop()!, n = heap.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && pri[c + 1] < pri[c]) c++; if (pri[c] >= p) break; heap[i] = heap[c]; pri[i] = pri[c]; i = c } heap[i] = k; pri[i] = p } return r }
  gs[a] = 0; seen[a] = stamp; push(a, h(a))
  while (heap.length) { const k = pop(); if (done[k] === stamp) continue; done[k] = stamp; if (k === b) { const o: number[] = []; for (let q = k; q !== a; q = from[q]) o.push(q); return o.reverse() }
    const i = k % N, j = Math.floor(k / N); for (const [dx, dz, c] of DIR) { const n = (j + dz) * N + i + dx; if (!free[n] || done[n] === stamp || (dx && dz && (!free[j * N + i + dx] || !free[(j + dz) * N + i]))) continue; const g = gs[k] + c + (near[n] ? 0.8 : 0); if (seen[n] !== stamp || g < gs[n]) { seen[n] = stamp; gs[n] = g; from[n] = k; push(n, g + h(n)) } } }
  return null
}

/** места, где могут лежать вещи */
export const spots = ([['bend', 2.2], ['clay', 0.4], ['clay', 2.4], ['hall', 0.7], ['hall', 2.6], ['hall', 4.6], ['nest', 0.9], ['nest', 5.2], ['bones', 1.2], ['bones', 5.0], ['shaft', 1.2], ['shaft', 4.2], ['paint', 0.5], ['paint', 2.6], ['mine', 1.8], ['mine', 4.9], ['store', 0.3], ['store', 3.3], ['store', 5.6], ['lake', 0.9], ['lake', 2.4], ['lake', 4.4], ['sifon', 1.4], ['dry', 1.2], ['dry', 3.0]] as [string, number][]).map(([r, a]) => ({ room: r, ...edge(r, a) }))
export const NOTES: { title: string; text: string; room: string; a: number }[] = [
  { room: 'pantry', a: 3.9, title: 'Дневник группы', text: '2 мая. Спустились вчетвером: Костя, Марат, Лена и я.\n\nНа третьем уступе Лена сказала, что внизу кто-то щёлкает языком. Посмеялись.\n\n3 мая. Верёвку перерезали. Не камень, не перетёрлась. Срез ровный.' },
  { room: 'bend', a: 0.6, title: 'Лист из блокнота', text: 'Они слепые. Совсем, глаза заросли.\n\nМарат побежал, и его взяли сразу. Лена стояла столбом и не дышала. Он обнюхал ей лицо и ушёл.\n\nПотом она заплакала.' },
  { room: 'mine', a: 3.0, title: 'Журнал смены, 1931', text: '11 октября. Обвал в верхнем штреке. Нас сорок один. Стучим по трубам.\n\n16 октября. Сверху стучали в ответ.\n\n19 октября. Перестали стучать. Слышно, как заваливают ствол. Нас списали.' },
  { room: 'store', a: 1.8, title: 'Журнал смены, продолжение', text: '2 ноября. Тянули спички. Короткая у Гриши Салова.\n\n9 ноября. Тянули спички.\n\nЯнварь. Больше не тянем. Просто берём того, кто слабее. У Дуси родился мальчик. Сытый.' },
  { room: 'paint', a: 5.2, title: 'Нацарапано на стене', text: 'НАС СТАЛО БОЛЬШЕ\nСВЕТ НЕ НУЖЕН\nВЕРХНИЕ САМИ ПРИХОДЯТ\n\nНИЖЕ, ДРУГОЙ РУКОЙ:\n\nСТОЛБ В КОТЛЕ ДЕРЖИТ ВСЮ ГОРУ' },
  { room: 'lift', a: 4.4, title: 'Инструкция к клети', text: 'Клеть поднимать вдвоём: один на рукояти, второй при шкворне.\n\nБез шкворня барабан срывает.\n\nПриписано карандашом: не чините. Они тоже хотят наверх.' },
]
export const notes = NOTES.map(n => edge(n.room, n.a, 0.7))
/** костры и тлеющие огни: x, z, сила, радиус, цвет */
export const lights: [number, number, number, number, [number, number, number]][] = [[FIRE.x, FIRE.z, 5.2, 14, [1, 0.42, 0.13]], [10, 5.9, 0.9, 6, [1, 0.45, 0.16]], [56, 13, 2.6, 9, [0.42, 0.56, 0.8]], [59.5, 51.5, 1.1, 7, [1, 0.62, 0.3]], [48, 27.6, 0.7, 5, [1, 0.4, 0.14]], [25, 52, 0.7, 9, [0.2, 0.75, 0.6]], [8.6, 58.6, 0.6, 5, [0.2, 0.75, 0.6]], [39, 57.8, 0.6, 5, [1, 0.5, 0.2]], [28, 6, 0.4, 5, [1, 0.35, 0.12]]]
