import type { Things } from '../../../../shared/things'
import { boxes, Box, HOUSE, lamps, LY, models, MOON, outside, ROOF, Shape, shapes, floorY } from '../sim/map'
/** Свет считается один раз при загрузке: для каждого кусочка стены видно, какие лампы и луна до него достают. В игре он бесплатный */
export interface Quad { l: number; m: string; o: V; u: V; v: V; n: V; w: number; h: number; fit: boolean; cx: number; cy: number; cw: number; ch: number; self: Box | null }
type V = [number, number, number]
const RES = 0.25, AW = 1024
const occ = boxes.filter(b => !b.thin && b.m !== 'void'), MD: V = (() => { const v: V = [-0.42, 0.72, 0.55], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l] })()
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function crosses(b: Box, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number) {
  let t0 = 1e-3, t1 = max, u: number, v: number, k: number
  if (Math.abs(dx) < 1e-9) { if (ox < b.x0 || ox > b.x1) return false } else { k = 1 / dx; u = (b.x0 - ox) * k; v = (b.x1 - ox) * k; if (u > v) { const q = u; u = v; v = q } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return false }
  if (Math.abs(dy) < 1e-9) { if (oy < b.y0 || oy > b.y1) return false } else { k = 1 / dy; u = (b.y0 - oy) * k; v = (b.y1 - oy) * k; if (u > v) { const q = u; u = v; v = q } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return false }
  if (Math.abs(dz) < 1e-9) { if (oz < b.z0 || oz > b.z1) return false } else { k = 1 / dz; u = (b.z0 - oz) * k; v = (b.z1 - oz) * k; if (u > v) { const q = u; u = v; v = q } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return false }
  return true
}
const inBox = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => occ.filter(b => b.x0 < x1 && b.x1 > x0 && b.y0 < y1 && b.y1 > y0 && b.z0 < z1 && b.z1 > z0)
const roofHit = (x: number, y: number, z: number) => { const t = (9.2 - y) / MD[1]; void t; const R = ROOF; if (x < R.x0 || x > R.x1 || z < R.eaves[0] || z > R.eaves[1]) return false; const k = z < R.ridge ? (z - R.eaves[0]) / (R.ridge - R.eaves[0]) : (R.eaves[1] - z) / (R.eaves[1] - R.ridge); return y < R.ye + (R.yr - R.ye) * k - 0.05 }
/** пересекает ли луч к луне крышу дома */
function underRoof(x: number, y: number, z: number) { let was = roofHit(x, y, z); for (let t = 0.5; t < 14; t += 0.5) { const now = roofHit(x + MD[0] * t, y + MD[1] * t, z + MD[2] * t); if (now !== was) { const q = y + MD[1] * t; if (q > ROOF.ye - 0.6) return true } was = now; if (y + MD[1] * t > 9.6) break } return false }
const HEMI: V[] = Array.from({ length: 10 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 10), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)] })

interface Near { ao: Box[]; lamp: { i: number; b: Box[] }[]; moon: Box[] | null }
function gather(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, n: V | null, ao: boolean): Near {
  const e = 0.05, L: Near['lamp'] = []
  lamps.forEach((q, i) => {
    const d = Math.hypot(Math.max(x0 - q.x, 0, q.x - x1), Math.max(y0 - q.y, 0, q.y - y1), Math.max(z0 - q.z, 0, q.z - z1)); if (d > q.r) return
    if (n) { const s = n[0] > 0.9 ? q.x - x0 : n[0] < -0.9 ? x1 - q.x : n[1] > 0.9 ? q.y - y0 : n[1] < -0.9 ? y1 - q.y : n[2] > 0.9 ? q.z - z0 : n[2] < -0.9 ? z1 - q.z : 1; if (s <= 0) return }
    L.push({ i, b: inBox(Math.min(x0, q.x) - e, Math.max(x1, q.x) + e, Math.min(y0, q.y) - e, Math.max(y1, q.y) + e, Math.min(z0, q.z) - e, Math.max(z1, q.z) + e) })
  })
  let moon: Box[] | null = null
  if (!n || dot(n, MD) > 0.02) { const t = (6.6 - y0) / MD[1]; moon = t > 0 ? inBox(Math.min(x0, x0 + MD[0] * t) - e, Math.max(x1, x1 + MD[0] * t) + e, y0 - e, 9, Math.min(z0, z0 + MD[2] * t) - e, Math.max(z1, z1 + MD[2] * t) + e) : [] }
  return { ao: ao ? inBox(x0 - 1.2, x1 + 1.2, y0 - 1.2, y1 + 1.2, z0 - 1.2, z1 + 1.2) : [], lamp: L, moon }
}
const E: V = [0, 0, 0]
/** освещённость точки: n - нормаль или null для мелких предметов */
function light(x: number, y: number, z: number, n: V | null, N: Near, out: boolean): V {
  let ao = 1
  if (n && N.ao.length) {
    const a: V = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], b: V = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], c: V = [n[1] * b[2] - n[2] * b[1], n[2] * b[0] - n[0] * b[2], n[0] * b[1] - n[1] * b[0]]; let h = 0
    for (const q of HEMI) { const dx = b[0] * q[0] + c[0] * q[1] + n[0] * q[2], dy = b[1] * q[0] + c[1] * q[1] + n[1] * q[2], dz = b[2] * q[0] + c[2] * q[1] + n[2] * q[2]; for (const k of N.ao) if (crosses(k, x, y, z, dx, dy, dz, 1.1)) { h++; break } }
    ao = 1 - 0.85 * h / HEMI.length
  }
  const amb = out ? 0.12 : 0.036; E[0] = amb * 0.62 * ao; E[1] = amb * 0.74 * ao; E[2] = amb * ao
  for (const { i, b } of N.lamp) {
    const q = lamps[i]; let sum = 0
    for (let s = 0; s < 2; s++) {
      const dx = q.x + (s ? 0.09 : -0.09) - x, dy = q.y + (s ? 0.05 : -0.05) - y, dz = q.z + (s ? -0.09 : 0.09) - z, d = Math.hypot(dx, dy, dz); if (d > q.r) continue
      const c = n ? (dx * n[0] + dy * n[1] + dz * n[2]) / d : 0.5; if (c <= 0) continue
      let hid = false; for (const k of b) if (crosses(k, x, y, z, dx, dy, dz, 0.985)) { hid = true; break } if (hid) continue
      const f = 1 - (d / q.r) ** 2; sum += c * f * f / (d * d * 0.55 + 0.35)
    }
    const v = sum * 0.5 * q.p * (0.35 + 0.65 * ao); E[0] += q.c[0] * v; E[1] += q.c[1] * v; E[2] += q.c[2] * v
  }
  if (N.moon) { const c = n ? dot(n, MD) : 0.6; if (c > 0 && !underRoof(x, y, z)) { let hid = false; for (const k of N.moon) if (crosses(k, x, y, z, MD[0], MD[1], MD[2], 40)) { hid = true; break } if (!hid) for (let i = 0; i < 3; i++) E[i] += MOON[i] * c * 0.42 } }
  return E
}
/** свет в точке для движущихся вещей */
export function probe(l: number, x: number, y: number, z: number): V { const e = light(x, y, z, null, gather(x, x, y, y, z, z, null, false), outside(l, x, z)); return [e[0], e[1], e[2]] }

export function quads(): Quad[] {
  const Q: Quad[] = [], add = (l: number, m: string, o: V, u: V, v: V, fit: boolean, self: Box | null, res = RES) => { const w = Math.hypot(...u), h = Math.hypot(...v); if (w < 1e-4 || h < 1e-4) return; const n: V = [(u[1] * v[2] - u[2] * v[1]) / w / h, (u[2] * v[0] - u[0] * v[2]) / w / h, (u[0] * v[1] - u[1] * v[0]) / w / h]; Q.push({ l, m, o, u, v, n, w, h, fit, self, cx: 0, cy: 0, cw: Math.max(1, Math.round(w / res)) + 1, ch: Math.max(1, Math.round(h / res)) + 1 }) }
  for (const b of boxes) {
    if (b.ghost !== undefined) continue
    const X = b.x1 - b.x0, Y = b.y1 - b.y0, Z = b.z1 - b.z0, f = !!b.fit
    add(b.l, b.m, [b.x0, b.y1, b.z1], [X, 0, 0], [0, 0, -Z], f, b)
    if (b.y0 > LY[b.l] + 0.01 && !(b.m === 'snow' && Y < 0.12)) add(b.l, b.m, [b.x0, b.y0, b.z0], [X, 0, 0], [0, 0, Z], f, b)
    if (Y > 0.011) { add(b.l, b.m, [b.x0, b.y0, b.z1], [X, 0, 0], [0, Y, 0], f, b); add(b.l, b.m, [b.x1, b.y0, b.z0], [-X, 0, 0], [0, Y, 0], f, b); add(b.l, b.m, [b.x1, b.y0, b.z1], [0, 0, -Z], [0, Y, 0], f, b); add(b.l, b.m, [b.x0, b.y0, b.z0], [0, 0, Z], [0, Y, 0], f, b) }
  }
  const R = ROOF, X = R.x1 - R.x0, H = R.yr - R.ye
  add(2, 'snow', [R.x0, R.ye, R.eaves[1]], [X, 0, 0], [0, H, R.ridge - R.eaves[1]], false, null, 0.5); add(2, 'snow', [R.x1, R.ye, R.eaves[0]], [-X, 0, 0], [0, H, R.ridge - R.eaves[0]], false, null, 0.5)
  add(2, 'grey', [R.x0, R.ye - 0.12, R.eaves[1]], [X, 0, 0], [0, 0.12, 0], false, null, 0.5); add(2, 'grey', [R.x1, R.ye - 0.12, R.eaves[0]], [-X, 0, 0], [0, 0.12, 0], false, null, 0.5)
  return Q
}
export interface Atlas { w: number; h: number; data: Float32Array; things: Placed[]; quads: Quad[]; shapes: { s: Shape; cx: number; cy: number }[] }
export const SW = 8, SH = 5
export function pack(): Atlas {
  const Q = quads(), S = shapes.filter(s => s.ghost === undefined).map(s => ({ s, cx: 0, cy: 0, cw: SW, ch: SH })), all = [...Q, ...S].sort((a, b) => b.ch - a.ch || b.cw - a.cw); let x = 0, y = 0, row = 0
  for (const q of all) { const w = q.cw + 2, h = q.ch + 2; if (x + w > AW) { x = 0; y += row; row = 0 } q.cx = x + 1; q.cy = y + 1; x += w; row = Math.max(row, h) }
  const h = Math.ceil((y + row) / 64) * 64; return { w: AW, h, data: new Float32Array(AW * h * 4), things: [], quads: Q, shapes: S }
}
/** вылепленные вещи одного материала в одной половине этажа; own помнит, где чьи точки */
export interface Placed { l: number; /** 0 и 1 - половины дома, 2 - двор */ cell: number; m: string; pos: Float32Array; nor: Float32Array; uv: Float32Array; col: Float32Array; glow: Float32Array; idx: Uint32Array; own: { i: number; from: number; to: number }[] }
export function place(T: Things): Placed[] {
  const G = new Map<string, { p: Things extends Map<string, (infer P)[]> ? P : never; i: number }[]>()
  models.forEach((o, i) => { const t = T.get(o.name); if (!t) throw new Error('нет вещи ' + o.name); for (const p of t) { const k = `${o.l}|${o.swap?.[p.m] ?? p.m}|${o.x < HOUSE.x0 || o.x > HOUSE.x1 || o.z < HOUSE.z0 || o.z > HOUSE.z1 ? 2 : o.x < 17 ? 0 : 1}`; if (!G.has(k)) G.set(k, []); G.get(k)!.push({ p, i }) } })
  return [...G].map(([k, L]) => {
    const n = L.reduce((s, q) => s + q.p.pos.length / 3, 0), t = L.reduce((s, q) => s + q.p.idx.length, 0), [l, m, c] = k.split('|'), g: Placed = { l: +l, m, cell: +c, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 2), col: new Float32Array(n * 3), glow: new Float32Array(n * 3), idx: new Uint32Array(t), own: [] }; let v = 0, e = 0
    for (const { p, i } of L) {
      const o = models[i], c = Math.cos(o.yaw), s = Math.sin(o.yaw), [a, b, d] = o.s ?? [1, 1, 1], q = p.pos.length / 3; g.uv.set(p.uv, v * 2); g.col.set(p.col, v * 3); for (let j = 0; j < p.idx.length; j++) g.idx[e++] = p.idx[j] + v
      for (let j = 0; j < q; j++) { const x = p.pos[j * 3] * a, y = p.pos[j * 3 + 1] * b, z = p.pos[j * 3 + 2] * d, w = (v + j) * 3; g.pos[w] = o.x + x * c + z * s; g.pos[w + 1] = o.y + y; g.pos[w + 2] = o.z - x * s + z * c; const nx = p.nor[j * 3], nz = p.nor[j * 3 + 2]; g.nor[w] = nx * c + nz * s; g.nor[w + 1] = p.nor[j * 3 + 1]; g.nor[w + 2] = -nx * s + nz * c }
      g.own.push({ i, from: v, to: v + q }); v += q
    }
    return g
  })
}
/** свет на вещах: в каждой точке, близкие точки с одной стороны считаются один раз; своя коробка себя не затеняет */
async function lit(P: Placed[], rest: () => Promise<void>) {
  const by = new Map<number, { g: Placed; from: number; to: number }[]>(); for (const g of P) for (const o of g.own) { if (!by.has(o.i)) by.set(o.i, []); by.get(o.i)!.push({ g, from: o.from, to: o.to }) }
  for (const [i, L] of by) {
    const o = models[i], out = outside(o.l, o.x, o.z), add = o.lit ?? [0, 0, 0], lo: V = [1e9, 1e9, 1e9], hi: V = [-1e9, -1e9, -1e9]; for (const { g, from, to } of L) for (let k = from * 3; k < to * 3; k++) { const v = g.pos[k], d = k % 3; if (v < lo[d]) lo[d] = v; if (v > hi[d]) hi[d] = v }
    const N = gather(lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], null, false), not = (b: Box) => b.ghost !== i; N.lamp.forEach(q => { q.b = q.b.filter(not) }); if (N.moon) N.moon = N.moon.filter(not); const memo = new Map<string, V>(); let c = 0
    for (const { g, from, to } of L) for (let k = from; k < to; k++) {
      const j = k * 3, n: V = [g.nor[j], g.nor[j + 1], g.nor[j + 2]], key = `${Math.round(g.pos[j] * 9)},${Math.round(g.pos[j + 1] * 9)},${Math.round(g.pos[j + 2] * 9)},${Math.round(n[0] * 2)},${Math.round(n[1] * 2)},${Math.round(n[2] * 2)}`; let e = memo.get(key)
      if (!e) { const q = light(g.pos[j] + n[0] * 0.02, g.pos[j + 1] + n[1] * 0.02, g.pos[j + 2] + n[2] * 0.02, n, N, out); memo.set(key, e = [q[0], q[1], q[2]]); if (++c % 64 === 0) await rest() }
      for (let d = 0; d < 3; d++) g.glow[j + d] = e[d] + add[d]
    }
    await rest()
  }
}
/** считает кусками, чтобы полоса загрузки двигалась */
export async function bake(a: Atlas, tick: (k: number) => Promise<void> | void, slice = 40) {
  const put = (x: number, y: number, e: V) => { const i = (y * a.w + x) * 4; a.data[i] = e[0]; a.data[i + 1] = e[1]; a.data[i + 2] = e[2]; a.data[i + 3] = 1 }
  const pad = (cx: number, cy: number, w: number, h: number) => { const c = (x: number, y: number, X: number, Y: number) => { const i = (y * a.w + x) * 4, j = (Y * a.w + X) * 4; for (let k = 0; k < 4; k++) a.data[j + k] = a.data[i + k] }; for (let x = 0; x < w; x++) { c(cx + x, cy, cx + x, cy - 1); c(cx + x, cy + h - 1, cx + x, cy + h) } for (let y = -1; y <= h; y++) { const s = Math.max(0, Math.min(h - 1, y)); c(cx, cy + s, cx - 1, cy + y); c(cx + w - 1, cy + s, cx + w, cy + y) } }
  let last = performance.now(); const n = a.quads.length + a.shapes.length; let k = 0; const T = 8
  const rest = async () => { if (performance.now() - last > slice) { await tick(k / n); last = performance.now() } }
  for (const q of a.quads) {
    for (let ty = 0; ty < q.ch; ty += T) for (let tx = 0; tx < q.cw; tx += T) {
      const ex = Math.min(q.cw, tx + T), ey = Math.min(q.ch, ty + T); let lo: V = [1e9, 1e9, 1e9], hi: V = [-1e9, -1e9, -1e9]; const pts: V[] = []
      for (let j = ty; j < ey; j++) for (let i = tx; i < ex; i++) {
        // чуть отступаем от краёв, иначе точка попадает внутрь соседней стены
        const s = Math.max(Math.min(0.03 / q.w, 0.4), Math.min(1 - Math.min(0.03 / q.w, 0.4), i / (q.cw - 1))), t = Math.max(Math.min(0.03 / q.h, 0.4), Math.min(1 - Math.min(0.03 / q.h, 0.4), j / (q.ch - 1)))
        const p: V = [0, 1, 2].map(d => q.o[d] + q.u[d] * s + q.v[d] * t + q.n[d] * 0.012) as V; pts.push(p); for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], p[d]); hi[d] = Math.max(hi[d], p[d]) }
      }
      const N = gather(lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], q.n, q.w * q.h > 0.02); let m = 0
      for (let j = ty; j < ey; j++) for (let i = tx; i < ex; i++) { const p = pts[m++], out = q.l === 2 ? p[1] > 5.95 || p[0] < 8 || p[0] > 26 || p[2] < 6 || p[2] > 19 : outside(q.l, p[0], p[2]) || (q.l === 1 && p[1] > 2.55 && !(p[0] > 8 && p[0] < 26 && p[2] > 6 && p[2] < 19)); put(q.cx + i, q.cy + j, light(p[0], p[1], p[2], q.n, N, out)) }
      await rest()
    }
    pad(q.cx, q.cy, q.cw, q.ch); k++
  }
  for (const q of a.shapes) {
    const s = q.s, r = Math.max(s.r, 0.02) + 0.02, N = gather(s.x - r, s.x + r, s.y - r, s.y + r, s.z - r, s.z + r, null, false), out = outside(s.l, s.x, s.z)
    for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const el = (j / (SH - 1) - 0.5) * Math.PI, az = i / (SW - 1) * 2 * Math.PI, nn: V = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)]; const y = Math.max(floorY(s.l, s.x, s.z) + 0.02, s.y + nn[1] * Math.max(r, s.kind === 'cyl' && !s.rx && !s.rz ? s.h / 2 + 0.02 : 0)); put(q.cx + i, q.cy + j, light(s.x + nn[0] * r, y, s.z + nn[2] * r, nn, N, out)) }
    pad(q.cx, q.cy, SW, SH); k++; await rest()
  }
  await lit(a.things, rest); await tick(1)
}
