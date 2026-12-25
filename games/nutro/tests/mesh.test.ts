import { expect, it } from 'vitest'
import { floorY, roofY, wallAt } from '../src/sim/map'
import { rock } from '../src/view/cave'
const air = (x: number, y: number, z: number) => Math.min(y - floorY(x, z), roofY(x, z) - y, wallAt(x, z))
it('каждая грань камня смотрит внутрь пещеры, нормали с ней согласны, чисел-пустышек нет', () => {
  const n: Record<string, number[]> = { x: [0, 0], y: [0, 0], z: [0, 0] }; let odd = 0, all = 0, bad = 0
  for (const g of rock()) { for (const a of [g.pos, g.nor, g.col, g.uv, g.uv1]) for (const v of a) if (!Number.isFinite(v)) bad++
    for (let i = 0; i < g.pos.length; i += 9) { const p = g.pos.slice(i, i + 9), u = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], v = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...f); if (l < 1e-5) continue; const [a, b, c] = f.map(q => q / l), x = (p[0] + p[3] + p[6]) / 3, y = (p[1] + p[4] + p[7]) / 3, z = (p[2] + p[5] + p[8]) / 3, e = 0.35, k = Math.abs(b) > 0.7 ? 'y' : Math.abs(a) > Math.abs(c) ? 'x' : 'z'; n[k][air(x + a * e, y + b * e, z + c * e) > air(x - a * e, y - b * e, z - c * e) ? 0 : 1]++; all++; if (g.nor[i] * a + g.nor[i + 1] * b + g.nor[i + 2] * c < 0) odd++ } }
  expect(bad).toBe(0); for (const k of 'xyz') expect(n[k][1] / n[k][0], `${k}: ${n[k]}`).toBeLessThan(0.05); expect(odd / all).toBeLessThan(0.01)
})
