import { D, doors, levelAt, solids, W } from './map'
/** Сетка 25 см на три уровня. Путь ищется A*, запертые двери закрыты */
export const C = 0.25, NX = W / C, NZ = D / C, NN = NX * NZ
const R = 0.27, free = new Uint8Array(NN * 3), doorOf = new Int8Array(NN * 3).fill(-1), near = new Uint8Array(NN * 3)
for (let l = 0; l < 3; l++) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = (i + 0.5) * C, z = (j + 0.5) * C, gap = (r: number) => !solids[l].some(s => { const dx = Math.max(s.x0 - x, 0, x - s.x1), dz = Math.max(s.z0 - z, 0, z - s.z1); return dx * dx + dz * dz < r * r })
  const k = l * NN + j * NX + i, inn = l === 1 ? x > 0.5 && x < 33.5 && z > 0.5 && z < 31.5 : l === 0 ? x > 13 && x < 22 && z > 9 && z < 19 : x > 8 && x < 26 && z > 6 && z < 19
  if (inn && gap(R)) free[k] = 1
  if (free[k] && !gap(0.5)) near[k] = 1
  doors.forEach((d, n) => { if (d.l === l && Math.abs(x - d.x) < (d.axis === 'x' ? 0.5 : 0.3) && Math.abs(z - d.z) < (d.axis === 'z' ? 0.5 : 0.3)) doorOf[k] = n })
}
export const cell = (l: number, x: number, z: number) => l * NN + Math.floor(z / C) * NX + Math.floor(x / C)
export const pos = (k: number) => { const l = Math.floor(k / NN), q = k % NN; return { l, x: ((q % NX) + 0.5) * C, z: (Math.floor(q / NX) + 0.5) * C } }
export const walkable = (k: number) => free[k] === 1
export const doorAt = (k: number) => doorOf[k]
/** ближайшая проходимая клетка */
export function snap(l: number, x: number, z: number, max = 6) {
  const i = Math.floor(x / C), j = Math.floor(z / C); let best = -1, bd = 1e9
  for (let dj = -max; dj <= max; dj++) for (let di = -max; di <= max; di++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; const k = l * NN + b * NX + a, d = di * di + dj * dj; if (free[k] && d < bd) { bd = d; best = k } }
  return best
}
const gs = new Float32Array(NN * 3), seen = new Uint32Array(NN * 3), from = new Int32Array(NN * 3), done = new Uint32Array(NN * 3); let stamp = 0
const DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]
/** locked[n] - дверь n заперта. Возвращает клетки от следующей до цели, null - пути нет */
export function path(a: number, b: number, locked: boolean[]): number[] | null {
  if (a < 0 || b < 0 || !free[b]) return null
  if (a === b) return []
  stamp++; const heap: number[] = [], pri: number[] = [], bl = Math.floor(b / NN), bx = b % NN % NX, bz = Math.floor(b % NN / NX)
  const h = (k: number) => { const l = Math.floor(k / NN), x = k % NN % NX, z = Math.floor(k % NN / NX); if (l === bl) return Math.hypot(x - bx, z - bz); return Math.hypot(x - 62, z - 48) * 0.7 }
  const push = (k: number, p: number) => { let i = heap.length; heap.push(k); pri.push(p); while (i) { const q = (i - 1) >> 1; if (pri[q] <= p) break; heap[i] = heap[q]; pri[i] = pri[q]; i = q } heap[i] = k; pri[i] = p }
  const pop = () => { const r = heap[0], k = heap.pop()!, p = pri.pop()!; const n = heap.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && pri[c + 1] < pri[c]) c++; if (pri[c] >= p) break; heap[i] = heap[c]; pri[i] = pri[c]; i = c } heap[i] = k; pri[i] = p } return r }
  gs[a] = 0; seen[a] = stamp; from[a] = -1; push(a, h(a))
  while (heap.length) {
    const k = pop(); if (done[k] === stamp) continue; done[k] = stamp
    if (k === b) { const out: number[] = []; for (let q = k; q !== a; q = from[q]) out.push(q); return out.reverse() }
    const l = Math.floor(k / NN), q = k % NN, i = q % NX, j = Math.floor(q / NX)
    for (const [dx, dz, c] of DIR) {
      const x = i + dx, z = j + dz; if (x < 0 || z < 0 || x >= NX || z >= NZ) continue
      if (dx && dz && (!free[l * NN + j * NX + x] || !free[l * NN + z * NX + i])) continue
      const nl = levelAt(l, (x + 0.5) * C, (z + 0.5) * C), n = nl * NN + z * NX + x
      if (!free[n] || done[n] === stamp) continue
      const d = doorOf[n]; if (d >= 0 && locked[d]) continue
      const g = gs[k] + c + (near[n] ? 0.6 : 0); if (seen[n] !== stamp || g < gs[n]) { seen[n] = stamp; gs[n] = g; from[n] = k; push(n, g + h(n)) }
    }
  }
  return null
}
export const length = (p: number[] | null) => p ? p.length * C : Infinity
