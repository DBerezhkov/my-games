/** Пробный вид комнат без браузера: луч на пиксель по тем же граням и тому же свету. запуск: tools/look.sh <папка> */
import { readFileSync, writeFileSync } from 'node:fs'
import { bake, pack } from '../src/view/bake'
const dir = process.env.LOOK_DIR!, N = 128, tex = new Map<string, Uint8Array>()
const bin = new Uint8Array(readFileSync(dir + '/tex.bin')); (JSON.parse(readFileSync(dir + '/tex.json', 'utf8')) as string[]).forEach((n, i) => tex.set(n, bin.subarray(i * N * N * 3, (i + 1) * N * N * 3)))
const FLAT: Record<string, number[]> = { black: [12, 12, 12], brass: [120, 90, 40], void: [0, 0, 0], darkwater: [20, 26, 22] }
const a = pack(); await bake(a, () => {}, 1e9); const W = 340, H = 204
const V: [string, number[], number[]][] = JSON.parse(process.env.LOOK_VIEWS || '0') || [
  ['комната', [19.6, 4.6, 17.6], [25, 3.8, 13.5]], ['коридор', [17.6, 4.6, 18.4], [17.2, 4.2, 9]], ['детская', [14.4, 4.6, 16.8], [8.6, 3.8, 14]], ['прихожая', [17.9, 1.6, 18.3], [16.6, 1.2, 9]], ['зал', [14.4, 1.6, 18.2], [9.6, 0.8, 13]],
  ['кухня', [19.8, 1.6, 17.9], [24.5, 0.8, 13]], ['спальня', [14.3, 1.6, 7.6], [8.6, 1, 10]], ['погреб', [14.2, -1.4, 15.6], [21, -2, 17]], ['двор', [17.5, 1.6, 30], [16.5, 2.6, 18]], ['сарай', [6.4, 1.6, 22], [2, 1, 21.6]], ['баня', [28.8, 1.6, 12.6], [32.5, 0.9, 10.6]], ['кабинет', [19.6, 4.6, 7.6], [25, 3.7, 8.4]]]
const lin = (v: number) => (v / 255) ** 2.2, aces = (x: number) => Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)) ** (1 / 2.2)
const sheet = Buffer.alloc(W * 4 * H * 3 * 3)
V.slice(0, 12).forEach(([, o, t], n) => {
  const f = [t[0] - o[0], t[1] - o[1], t[2] - o[2]], l = Math.hypot(...f); f.forEach((_, i) => { f[i] /= l }); const rl = Math.hypot(f[0], f[2]), r = [-f[2] / rl, 0, f[0] / rl], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], k = Math.tan(36 * Math.PI / 180), Q = a.quads.filter(q => { const e = [0, 1, 2].map(i => o[i] - q.o[i]); if (e[0] * q.n[0] + e[1] * q.n[1] + e[2] * q.n[2] <= 0) return false; const c = [0, 1, 2].map(i => q.o[i] + q.u[i] / 2 + q.v[i] / 2 - o[i]), R = Math.hypot(q.w, q.h) / 2; return c[0] * f[0] + c[1] * f[1] + c[2] * f[2] > -R && Math.hypot(...c) - R < 30 && (o[1] < 0) === (q.l === 0) })
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = (x / W * 2 - 1) * k * W / H, py = (1 - y / H * 2) * k, d = [0, 1, 2].map(i => f[i] + r[i] * px + u[i] * py); let best = 40, hit: { q: (typeof a.quads)[0]; s: number; t: number } | null = null
    for (const q of Q) { const dn = d[0] * q.n[0] + d[1] * q.n[1] + d[2] * q.n[2]; if (dn > -1e-6) continue; const e = [q.o[0] - o[0], q.o[1] - o[1], q.o[2] - o[2]], tt = (e[0] * q.n[0] + e[1] * q.n[1] + e[2] * q.n[2]) / dn; if (tt < 0.05 || tt >= best) continue; const p = [d[0] * tt - e[0], d[1] * tt - e[1], d[2] * tt - e[2]], s = (p[0] * q.u[0] + p[1] * q.u[1] + p[2] * q.u[2]) / q.w / q.w, v = (p[0] * q.v[0] + p[1] * q.v[1] + p[2] * q.v[2]) / q.h / q.h; if (s < 0 || s > 1 || v < 0 || v > 1) continue; best = tt; hit = { q, s, t: v } }
    let c = [0.004, 0.005, 0.009]
    if (hit) {
      const { q, s, t } = hit, fx = s * (q.cw - 1), fy = t * (q.ch - 1), x0 = Math.floor(fx), y0 = Math.floor(fy), L = [0, 0, 0]; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const w = (dx ? fx - x0 : 1 - fx + x0) * (dy ? fy - y0 : 1 - fy + y0), i = ((q.cy + Math.min(q.ch - 1, y0 + dy)) * a.w + q.cx + Math.min(q.cw - 1, x0 + dx)) * 4; for (let m = 0; m < 3; m++) L[m] += a.data[i + m] * w }
      const P = [o[0] + d[0] * best, o[1] + d[1] * best, o[2] + d[2] * best], U = q.fit ? s : Math.abs(q.n[0]) > 0.7 ? P[2] / 2 : P[0] / 2, VV = q.fit ? t : Math.abs(q.n[1]) > 0.5 ? P[2] / 2 : -P[1] / 2, T = tex.get(q.m), ti = (((Math.floor(VV * N) % N) + N) % N * N + ((Math.floor(U * N) % N) + N) % N) * 3, al = T ? [T[ti], T[ti + 1], T[ti + 2]] : FLAT[q.m] ?? [255, 0, 255]; const fog = Math.exp(-((best * 0.05) ** 2)); c = c.map((b, i) => lin(al[i]) * L[i] * fog + b * (1 - fog))
    }
    const i = ((Math.floor(n / 4) * H + y) * W * 4 + (n % 4) * W + x) * 3; for (let m = 0; m < 3; m++) sheet[i + m] = aces(c[m] * 1.6 * 0.6) * 255
  }
})
writeFileSync(dir + '/look.ppm', Buffer.concat([Buffer.from(`P6 ${W * 4} ${H * 3} 255\n`), sheet]))
process.exit(0)
