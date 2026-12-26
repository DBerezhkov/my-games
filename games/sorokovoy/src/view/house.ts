/** Квартира: стены с обоями своей комнаты, полы, потолки, наличники, мебель, мелочи на стенах */
import type { Stage } from '../../../../shared/horror/stage'
import { DOORS, FURN, H, mirrors, NOOKS, roomAt, ROOMS, SEGS, T, WINS } from '../sim/map'
const Q = Math.PI / 2, FLOOR: Record<string, number> = { parquet: 1.6, concrete: 2, floortile: 1.4, pine: 1.5, lino: 1.6, snow: 2 }, WALL: Record<string, number> = { wallroom: 1.5, wallbed: 1.4, wallstudy: 1.2, wallkid: 1.3, wallkitchen: 1.3, wallhall: 1.6, walldark: 2, stairs: 2, tiles: 1.1, stain: 1.8 }, PAINT: Record<string, number> = { walldark: 1.75, stairs: 1.65, tiles: 1.95, wallkitchen: 9 }, DARK = 0xd8d4cc
export const WY0 = 0.85, WY1 = 2.4
/** мелочи: вещь, место, высота, поворот */
export const DECOR: [string, number, number, number, number?, number?][] = [
  ['rug', 3.1, 0, 3.5], ['carpet', 0.215, 1.55, 2.55, Q], ['picture', 5.985, 1.6, 5.1, -Q], ['wedding', 13.985, 1.6, 4.9, -Q], ['wedding', 9.785, 2.35, 3.8, -Q], ['calendar', 12.62, 1.55, 9.6, Q], ['calendar', 6.985, 1.6, 6.185, Math.PI], ['mapwall', 6.215, 1.65, 5.2 - 2.6, Q], ['mapwall', 15.4, 1.75, 6.185, Math.PI], ['kidshelf', 17.785, 1.2, 4.4, -Q], ['utensils', 14, 1.6, 12.98, Math.PI], ['cistern', 9.8, 0, 11.39, Math.PI], ['pipes', 6.86, 0, 10.9, Q], ['pipes', 9.26, 0, 11.3, Q], ['pipes', 17.7, 0, 12.0, -Q], ['marksboard', 12.385, 0, 8.45, -Q], ['stool', 12.35, 0, 7.75, 0.4], ['picture', 11.985 + 1, 1.7, 6.185, Math.PI], ['newspaper', 7.2, 1.5, 11.52 - 0.14, Math.PI], ['wedding', 8.9, 1.6, 6.415], ['picture', 13.3, 1.65, 7.985, Math.PI], ['mapwall', 6.585, 1.7, 11.4, -Q], ['book', 13.4, 0.861, 5.9, 0.4], ['book', 0.9, 0.42, 2.0, 0.7],
]
export function house(s: Stage) {
  for (const r of ROOMS) { if (r.id === 'balcony') continue; const x0 = r.x0 - T, x1 = r.x1 + T, z0 = r.z0 - T, z1 = r.z1 + T; s.quad([x0, 0, z0], [0, 0, z1 - z0], [x1 - x0, 0, 0], r.floor, FLOOR[r.floor] ?? 2, 0xffffff, 0.45); s.quad([x0, H, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], 'whitewash', 2.4, r.id === 'pantry' ? 0x908878 : 0xffffff, 0.6) }
  for (const x of [3.7, 8.2, 12.7]) s.quad([x, 0.006, 6.75], [0, 0, 0.9], [4.45, 0, 0], 'runner', 1.1, 0xffffff, 0.45)
  // пороги под проёмами между полом комнат не видны: полы заходят на половину стены. Балкон отдельно
  s.quad([1.3, 0, -0.1], [0, 0, 1.4], [4.6, 0, 0], 'snow', 1.6)
  const outside = (x: number, z: number) => x < 0.1 || x > 17.9 || z < 1.3 || (z > 13.1 && !(x > 8.3 && x < 11.1 && z < 15.2))
  for (const w of SEGS) {
    const ax = w.x1 - w.x0 > w.z1 - w.z0 && w.z1 - w.z0 < 0.25, p = ax ? (w.z0 + w.z1) / 2 : (w.x0 + w.x1) / 2, a0 = ax ? w.x0 : w.z0, a1 = ax ? w.x1 : w.z1
    for (const sd of [-1, 1]) {
      const at = (t: number): [number, number] => ax ? [t, p + sd * (T + 0.05)] : [p + sd * (T + 0.05), t], cuts = new Set([a0, a1]); for (const r of ROOMS) for (const c of ax ? [r.x0 - T, r.x1 + T] : [r.z0 - T, r.z1 + T]) if (c > a0 + 0.02 && c < a1 - 0.02) cuts.add(c); const L = [...cuts].sort((a, b) => a - b)
      for (let i = 0; i + 1 < L.length; i++) {
        const mid = (L[i] + L[i + 1]) / 2, [mx, mz] = at(mid), bal = mz < 1.3 && mx > 1.3 && mx < 5.8, out = outside(mx, mz) && !bal; if (out) continue; const R = roomAt(mx, mz), mat = bal ? 'brick' : R.wall, top = bal ? 9 : PAINT[mat] ?? 9
        const put = (b0: number, b1: number, y0: number, y1: number) => { const f = (h0: number, h1: number, m: string, tint: number) => { if (h1 - h0 < 0.01 || b1 - b0 < 0.01) return; const q = p + sd * T; const A = ax ? [b0, h0, q] : [q, h0, b0], along = ax ? [b1 - b0, 0, 0] : [0, 0, b1 - b0], up = [0, h1 - h0, 0], front = ax ? sd > 0 : sd < 0; s.quad(A, front ? along : up, front ? up : along, m, m === 'whitewash' ? 2.4 : WALL[m] ?? 2, tint, 0.4) }; f(y0, Math.min(y1, top), mat, 0xffffff); f(Math.max(y0, top), y1, 'whitewash', 0xe8e4da) }
        const win = WINS.find(q => q.along === (ax ? 'x' : 'z') && Math.abs((ax ? q.z : q.x) - p) < 0.2 && (ax ? q.x : q.z) > L[i] && (ax ? q.x : q.z) < L[i + 1] && !bal); if (win) { const c = ax ? win.x : win.z, b0 = c - win.w / 2, b1 = c + win.w / 2; put(L[i], b0, 0, H); put(b1, L[i + 1], 0, H); put(b0, b1, 0, WY0); put(b0, b1, WY1, H) } else put(L[i], L[i + 1], 0, H)
        if (!bal && !['stair', 'black', 'bath', 'wc'].includes(R.id)) { const q = p + sd * T, e = q + sd * 0.018; if (ax) s.box(L[i], 0, Math.min(q, e), L[i + 1], 0.09, Math.max(q, e), 'oak', 0.9, 0xc0a890, 'y' + (sd > 0 ? 'z' : 'Z')); else s.box(Math.min(q, e), 0, L[i], Math.max(q, e), 0.09, L[i + 1], 'oak', 0.9, 0xc0a890, 'y' + (sd > 0 ? 'x' : 'X')) }
      }
    }
    // торцы в широких проёмах
    for (const e of [a0, a1]) if (a1 - a0 > 0.25 && DOORS.some(d => d.bare && d.along === (ax ? 'x' : 'z') && Math.abs((ax ? d.z : d.x) - p) < 0.01 && Math.abs(Math.abs((ax ? d.x : d.z) - e) - d.w / 2) < 0.01)) { const f = e === a1; if (ax) s.box(e, 0, p - T, e, H, p + T, 'whitewash', 2.4, DARK, 'yYzZ' + (f ? 'x' : 'X')); else s.box(p - T, 0, e, p + T, H, e, 'whitewash', 2.4, DARK, 'yYxX' + (f ? 'z' : 'Z')) }
  }
  for (const d of DOORS) {
    const h = d.h ?? 2.2, ax = d.along === 'x', w = d.w / 2; if (h < H - 0.05) for (const sd of [-1, 1]) { const mx = ax ? d.x : d.x + sd * 0.2, mz = ax ? d.z + sd * 0.2 : d.z, bal = mz < 1.3, R = roomAt(mx, mz), m = bal ? 'brick' : PAINT[R.wall] && PAINT[R.wall] < 2.3 ? 'whitewash' : R.wall, q = (ax ? d.z : d.x) + sd * T, A = ax ? [d.x - w, h, q] : [q, h, d.z - w], al = ax ? [d.w, 0, 0] : [0, 0, d.w], up = [0, H - h, 0], front = ax ? sd > 0 : sd < 0; s.quad(A, front ? al : up, front ? up : al, m, m === 'whitewash' ? 2.4 : WALL[m] ?? 2, m === 'whitewash' ? 0xe8e4da : 0xffffff, 0.4) }
    if (d.bare) { if (h < H - 0.05) s.quad(ax ? [d.x - w, h, d.z - T] : [d.x - T, h, d.z - w], ax ? [d.w, 0, 0] : [2 * T, 0, 0], ax ? [0, 0, 2 * T] : [0, 0, d.w], 'whitewash', 2.4, DARK) } else s.place({ name: 'casing', x: d.x, z: d.z, yaw: ax ? 0 : Q, scale: [d.w / 1.05, h / 2.2, 1] })
  }
  for (const w of WINS) { const ax = w.along === 'x', yaw = ax ? 0 : -Q, x = ax ? w.x : w.x + 0, z = w.z; s.place({ name: w.w > 1.55 ? 'window1' : 'window0', x, y: WY0, z: z, yaw }); s.place({ name: w.id === 'w4' ? 'curtaink' : w.w > 1.55 ? 'curtain1' : 'curtain0', x: x - (ax ? 0 : 0.02), y: 2.66, z: z + (ax ? 0.02 : 0), yaw, tint: { w1: 0xb8d0a8, w2: 0xd8c8e0, w3: 0xb0c8e0 }[w.id] }) }
  const LAMP = new Set(['chandelier', 'floorlamp']); for (const f of FURN) if (!LAMP.has(f.n)) { const v = (f as { v?: string }).v; s.place({ name: v ?? f.n, x: f.x, y: f.y, z: f.z, yaw: f.yaw, tint: f.tint, scale: f.scale }) }
  for (const [n, x, y, z, yaw] of DECOR) s.place({ name: n, x, y, z, yaw })
  for (const m of mirrors()) if (m.kind === 'wall' && m.id !== 'm3') s.place({ name: 'frame_' + m.id, x: m.x - m.nx * 0.012, y: (m.y0 + m.y1) / 2, z: m.z - m.nz * 0.012, yaw: Math.atan2(m.nx, m.nz) })
  // чёрная лестница: ступени вниз, во тьму, и марш наверх
  s.place({ name: 'flight', x: 10.0, z: 14.75, yaw: 0, scale: [0.95, 1, 0.8] }); s.place({ name: 'balcony', x: 3.55, z: 0.12 })
  s.box(1.3, 0, -0.05, 5.85, 0.06, 0.02, 'concrete'); for (const x of [1.4, 5.7]) s.place({ name: 'balcony', x, z: 0.68, yaw: Q, scale: [0.28, 1, 1] })
  void NOOKS
}
