import * as THREE from 'three'
import { FIRE, floorY, lights, noise, roofY, W, wallAt } from '../sim/map'
/** Камень как объёмная сетка: поле "воздух / камень" -> поверхность (surface nets), куски по 16 м */
const ST = 0.3, Y0 = -3.6, NY = 42, NG = Math.floor(W / ST)
export interface Geo { pos: number[]; nor: number[]; col: number[]; uv: number[]; uv1: number[]; idx?: number[] }
export const geo = (): Geo => ({ pos: [], nor: [], col: [], uv: [], uv1: [] })
export const toMesh = (g: Geo, m: THREE.Material) => { const b = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', g.pos, 3], ['normal', g.nor, 3], ['color', g.col, 3], ['uv', g.uv, 2], ['uv1', g.uv1, 2]] as [string, number[], number][]) b.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); if (g.idx) b.setIndex(g.idx); b.computeBoundingSphere(); return new THREE.Mesh(b, m) }
const n3 = (x: number, y: number, z: number) => (noise(x + y * 0.7, z - y * 0.4) + noise(z + 31 - y * 0.5, y * 1.1 + x * 0.6)) * 0.5
/** свет лежит картой сверху: нижняя половина для пола, верхняя для свода */
export const lightUV = (x: number, z: number, up: boolean): [number, number] => [x / W, z / W * 0.5 + (up ? 0.5 : 0)]
const mid = (x: number, z: number) => (floorY(x, z) + roofY(x, z)) / 2
export function rock(): Geo[] {
  const S = NG + 1, F = new Float32Array(S * S * (NY + 1)), at = (i: number, j: number, k: number) => (k * S + j) * S + i
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = i * ST, z = j * ST, d = wallAt(x, z), a = floorY(x, z), b = roofY(x, z)
    for (let k = 0; k <= NY; k++) { const y = Y0 + k * ST; let f = d < -0.7 ? -0.5 : Math.min(y - a, b - y); if (f > -0.7 && f < 0.7) { const u = Math.max(0, Math.min(1, (y - a) / 0.7)); const w = n3(x * 1.15, y * 1.15, z * 1.15) * 0.26 * u + n3(x * 3.1, y * 3.1, z * 3.1) * 0.07 * (0.35 + u); f += w * (w < 0 ? 0.45 * Math.min(1, (b - a) / 3) : 1) /* внутрь прохода камень почти не выпирает: там голова игрока */ } if (d < 0) f = Math.min(f, d * 0.8); F[at(i, j, k)] = f }
  }
  const id = new Int32Array(F.length).fill(-1), V: number[] = [], Q: number[] = []
  for (let k = 0; k < NY; k++) for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
    let sx = 0, sy = 0, sz = 0, n = 0, m = 0; for (let c = 0; c < 8; c++) if (F[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))] > 0) m |= 1 << c; if (m === 0 || m === 255) continue
    for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) if (!(c & b)) { const e = c | b; if ((m >> c & 1) === (m >> e & 1)) continue; const p = F[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))], q = F[at(i + (e & 1), j + (e >> 1 & 1), k + (e >> 2))], t = p / (p - q); sx += (c & 1) + (b === 1 ? t : 0); sz += (c >> 1 & 1) + (b === 2 ? t : 0); sy += (c >> 2) + (b === 4 ? t : 0); n++ }
    id[at(i, j, k)] = V.length / 3; V.push((i + sx / n) * ST, Y0 + (k + sy / n) * ST, (j + sz / n) * ST)
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? Q.push(a, c, b, a, d, c) : Q.push(a, b, c, a, c, d) }
  for (let k = 1; k < NY; k++) for (let j = 1; j < NG; j++) for (let i = 1; i < NG; i++) {
    const s = F[at(i, j, k)] > 0; if (s !== F[at(i + 1, j, k)] > 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s)
    if (s !== F[at(i, j + 1, k)] > 0) quad(id[at(i - 1, j, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i - 1, j, k)], s)
    if (s !== F[at(i, j, k + 1)] > 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s)
  }
  const nor = new Float32Array(V.length); for (let t = 0; t < Q.length; t += 3) { const [a, b, c] = [Q[t] * 3, Q[t + 1] * 3, Q[t + 2] * 3], ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { nor[q] += x; nor[q + 1] += y; nor[q + 2] += z } }
  for (let q = 0; q < nor.length; q += 3) { const l = Math.hypot(nor[q], nor[q + 1], nor[q + 2]) || 1; nor[q] /= l; nor[q + 1] /= l; nor[q + 2] /= l }
  const col = new Float32Array(V.length); for (let q = 0; q < V.length; q += 3) { const [r, g, b] = tint(V[q], V[q + 1], V[q + 2], nor[q + 1]); col[q] = r; col[q + 1] = g; col[q + 2] = b }
  const out = Array.from({ length: 16 }, geo)
  for (let t = 0; t < Q.length; t += 3) {
    const v = [Q[t], Q[t + 1], Q[t + 2]], cx = (V[v[0] * 3] + V[v[1] * 3] + V[v[2] * 3]) / 3, cy = (V[v[0] * 3 + 1] + V[v[1] * 3 + 1] + V[v[2] * 3 + 1]) / 3, cz = (V[v[0] * 3 + 2] + V[v[1] * 3 + 2] + V[v[2] * 3 + 2]) / 3, g = out[Math.min(3, Math.floor(cz / 16)) * 4 + Math.min(3, Math.floor(cx / 16))]
    const ax = Math.abs(nor[v[0] * 3]), ay = Math.abs(nor[v[0] * 3 + 1]), az = Math.abs(nor[v[0] * 3 + 2]), up = cy > mid(cx, cz)
    for (const q of v) { const x = V[q * 3], y = V[q * 3 + 1], z = V[q * 3 + 2]; g.pos.push(x, y, z); g.nor.push(nor[q * 3], nor[q * 3 + 1], nor[q * 3 + 2]); g.col.push(col[q * 3], col[q * 3 + 1], col[q * 3 + 2]); const k = 0.36; ay > ax && ay > az ? g.uv.push(x * k, z * k) : ax > az ? g.uv.push(z * k, y * k) : g.uv.push(x * k, y * k); g.uv1.push(...lightUV(x, z, up)) }
  }
  return out.filter(g => g.pos.length)
}
function tint(x: number, y: number, z: number, ny: number): [number, number, number] {
  const fl = Math.max(0, Math.min(1, (ny - 0.55) * 3)), n = noise(x * 0.5, z * 0.5 + y) * 0.5 + 0.5, d = Math.max(0, wallAt(x, z)), h = y - floorY(x, z); const v = noise(x * 0.23 + y * 0.6, z * 0.23 - y * 0.5), band = 0.88 + 0.12 * Math.sin(y * 5.5 + noise(x * 0.4, z * 0.4) * 5), k0 = band * (0.86 + 0.28 * v); let r = (0.50 + 0.12 * n) * k0, g = (0.46 + 0.07 * n) * k0, b = (0.43 + 0.05 * (1 - n)) * k0
  const cl = 0.6 + 0.4 * noise(x * 0.9, z * 0.9); r += (0.42 * cl - r) * fl * 0.8; g += (0.31 * cl - g) * fl * 0.8; b += (0.22 * cl - b) * fl * 0.8 // глина на полу
  const ao = (0.55 + 0.45 * Math.min(1, d / 0.9)) * (0.7 + 0.3 * Math.min(1, Math.abs(h) / 0.5 + (fl ? d : 0))); let k = ao; const f = Math.hypot(x - FIRE.x, z - FIRE.z); if (f < 7 && h > 1.5) k *= 0.45 + 0.55 * f / 7 // копоть
  const clay = Math.hypot(x - 5.2, z - 28.4) < 3 ? 1 : 0, red = Math.max(0, Math.max(blood(x, z, 10, 10, 4), blood(x, z, 28, 28, 6))) * fl; r *= k; g *= k; b *= k; if (clay) { r *= 1.05; g *= 0.8; b *= 0.6 } return [r * (1 - 0.35 * red), g * (1 - 0.8 * red), b * (1 - 0.8 * red)]
}
const blood = (x: number, z: number, cx: number, cz: number, r: number) => { const d = Math.hypot(x - cx, z - cz); return d > r ? 0 : Math.max(0, Math.min(1, (noise(x * 1.4 + 5, z * 1.4) + 0.25) * 2)) * (1 - d / r) }

// ---------- свет
const LN = 512; export const map = new Float32Array(LN * LN * 2 * 4)
const lampY = [0.6, 0.5, 5, 1.9, 1.2, 2.2, 1.4, 1, 0.5]
/** считается один раз: от каждого огня до каждой точки, если стена не мешает */
export function bake() {
  map.fill(0); for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) {
    const x = (i + 0.5) / LN * W, z = (j + 0.5) / LN * W, d = wallAt(x, z), o = (j * LN + i) * 4, u = o + LN * LN * 4; map[o + 3] = map[u + 3] = 1; if (d < -1) continue; const f = floorY(x, z), h = Math.max(0.6, roofY(x, z) - f), base = 0.010; for (let c = 0; c < 3; c++) map[o + c] = map[u + c] = base * [0.8, 0.95, 1.25][c]
    lights.forEach(([lx, lz, p, r, col], n) => { const dx = x - lx, dz = z - lz, q = Math.hypot(dx, dz); if (q > r) return; const s = Math.ceil(q / 0.22); let vis = 1; for (let k = 1; k < s; k++) { const t = k / s; if (q * (1 - t) < 0.75) break; const w = wallAt(lx + dx * t, lz + dz * t); if (w < 0.04) { vis = 0; break } if (w < 0.25) vis = Math.min(vis, 0.45 + w * 2.2) } if (!vis) return
      const y = lampY[n], fall = (1 - (q / r) ** 2) ** 2 * p * vis, a = q * q + y * y, b = q * q + (h - Math.min(y, h - 0.3)) ** 2, side = d < 0.9 ? 0.75 : 0.4, lo = fall / (1 + a * 0.55) * (0.35 + side * 0.6 + y / Math.sqrt(a) * 0.5), hi = fall / (1 + b * 0.55) * 0.95; for (let c = 0; c < 3; c++) { map[o + c] += lo * col[c]; map[u + c] += hi * col[c] } })
  }
}
export function lightTexture() { const h = new Uint16Array(map.length); for (let i = 0; i < map.length; i++) h[i] = THREE.DataUtils.toHalfFloat(map[i]); const t = new THREE.DataTexture(h, LN, LN * 2, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.channel = 1; t.needsUpdate = true; return t }
export function probe(x: number, z: number, o: number[]) { const i = Math.max(0, Math.min(LN - 1, Math.floor(x / W * LN))), j = Math.max(0, Math.min(LN - 1, Math.floor(z / W * LN))), a = (j * LN + i) * 4, b = a + LN * LN * 4; for (let c = 0; c < 3; c++) o[c] = map[a + c] * 0.65 + map[b + c] * 0.35; return o }
