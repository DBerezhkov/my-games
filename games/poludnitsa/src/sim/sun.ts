/** Солнце и тень. Один и тот же набор тел отвечает и врагу «на свету ли точка», и картинке: по нему же рисуется край тени на земле */
export type Vec = { x: number; y: number; z: number }
export type Box = [x0: number, y0: number, z0: number, x1: number, y1: number, z1: number]
/** box - ящик, ball - вписанный в ящик эллипсоид, roof - двускатная крыша, конёк вдоль ridge */
export interface Caster { id: string; k: 'box' | 'ball' | 'roof'; b: Box; ridge?: 'x' | 'z'; /** каким становится к полудню; если не задано, усыхает в ноль */ noon?: Box; off?: boolean; /** ящик прямо сейчас */ e: Box }
export const NOON = 12, ONE = 13, DAWN = 7, DUSK = 20
/** котангенс высоты: во сколько раз тень длиннее предмета */
export const long = (h: number) => 0.17 + 0.278 * Math.abs(h - 12.5) ** 1.45
/** направление на солнце. Восток +x, юг +z */
export function sunAt(h: number): Vec { const a = (h - 12.5) / 5.5 * 1.484, c = long(h), n = Math.hypot(c, 1); return { x: -Math.sin(a) * c / n, y: 1 / n, z: Math.cos(a) * c / n } }
/** сколько тени осталось у вещей: 1 обычный день, 0 полдень */
export const dry = (h: number) => { const k = h < NOON ? (NOON - h) / 0.6 : h < ONE ? 0 : (h - ONE) / 0.5, q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q) }
/** ящики под нынешний час */
export function settle(l: Caster[], h: number) { const k = dry(h); for (const c of l) { const b = c.b, n = c.noon; if (k >= 1) { c.e = b; continue } if (n) { c.e = b.map((v, i) => n[i] + (v - n[i]) * k) as Box; continue } const x = (b[0] + b[3]) / 2, z = (b[2] + b[5]) / 2, y = c.k === 'ball' ? (b[1] + b[4]) / 2 : b[1]; c.e = [x + (b[0] - x) * k, y + (b[1] - y) * k, z + (b[2] - z) * k, x + (b[3] - x) * k, y + (b[4] - y) * k, z + (b[5] - z) * k] } }
/** упрётся ли луч из точки к солнцу в тело */
export function hits(c: Caster, x: number, y: number, z: number, d: Vec) {
  const b = c.e; if (b[3] - b[0] < 0.02 || b[4] - b[1] < 0.02) return false
  if (c.k === 'ball') { const rx = (b[3] - b[0]) / 2, ry = (b[4] - b[1]) / 2, rz = (b[5] - b[2]) / 2, ox = (x - b[0]) / rx - 1, oy = (y - b[1]) / ry - 1, oz = (z - b[2]) / rz - 1, dx = d.x / rx, dy = d.y / ry, dz = d.z / rz, A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - 1, D = B * B - A * C; return D > 0 && -B + Math.sqrt(D) > 0 }
  let t0 = 0, t1 = 1e9; const slab = (o: number, v: number, lo: number, hi: number) => { if (Math.abs(v) < 1e-9) return o >= lo && o <= hi; const p = (lo - o) / v, q = (hi - o) / v; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); return t0 < t1 }
  if (!slab(x, d.x, b[0], b[3]) || !slab(y, d.y, b[1], b[4]) || !slab(z, d.z, b[2], b[5])) return false
  if (c.k === 'roof') { const H = b[4] - b[1], ax = c.ridge === 'x', W = (ax ? b[5] - b[2] : b[3] - b[0]) / 2, m = ax ? (b[2] + b[5]) / 2 : (b[0] + b[3]) / 2, o = (ax ? z : x) - m, v = ax ? d.z : d.x; for (const s of [1, -1]) { const n = s * v / W + d.y / H, p = 1 - (s * o / W + (y - b[1]) / H); if (Math.abs(n) < 1e-9) { if (p < 0) return false } else if (n > 0) t1 = Math.min(t1, p / n); else t0 = Math.max(t0, p / n) } }
  return t0 < t1 - 1e-6
}
/** прямоугольник на земле, куда может упасть тень */
export function reach(c: Caster, d: Vec): [number, number, number, number] { const b = c.e, u = d.x / d.y, v = d.z / d.y, X = [b[0] - u * b[1], b[0] - u * b[4], b[3] - u * b[1], b[3] - u * b[4]], Z = [b[2] - v * b[1], b[2] - v * b[4], b[5] - v * b[1], b[5] - v * b[4]]; return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)] }
/** облако: овал тени едет по земле */
export interface Cloud { x: number; z: number; rx: number; rz: number }
/** облака идут одно за другим с запада, к полудню небо пустое. t - секунды партии */
export function clouds(t: number, h: number, seed: number): Cloud[] {
  const out: Cloud[] = [], every = 80, sp = 1.5; for (let i = Math.floor((t - 95) / every); i <= Math.floor(t / every); i++) { if (i < 0) continue; const q = Math.abs(Math.sin((i + 1) * 12.9898 + seed % 1000)), u = (t - i * every) * sp - 14, k = Math.max(0, Math.min(1, h < 12.5 ? (11.5 - h) * 3 : (h - 13.6) * 3)); if (k > 0.05) out.push({ x: u, z: 14 + q * 44 + u * 0.08, rx: (6 + q * 3.5) * k, rz: (4.5 + (1 - q) * 3) * k }) }
  return out
}
export const under = (c: Cloud, x: number, z: number) => ((x - c.x) / c.rx) ** 2 + ((z - c.z) / c.rz) ** 2 < 1
