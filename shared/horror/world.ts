/** Мир на плоскости: стены-прямоугольники, скольжение, видимость, поиск пути. Высота нужна только для взгляда поверх низкого */
export interface Wall { x0: number; z0: number; x1: number; z1: number; /** верх, м */ h?: number; /** ходить нельзя, но видно насквозь */ see?: boolean; /** убрана: открытая дверь */ off?: boolean; id?: string }
export interface Spot { x: number; z: number }
export const hyp = Math.hypot
export const turn = (a: number, b: number, k: number) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + Math.max(-k, Math.min(k, d)) }
export class Rng {
  constructor(public s: number) {}
  next() { this.s = (this.s + 0x6d2b79f5) | 0; let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  int(n: number) { return Math.floor(this.next() * n) }
  pick<T>(l: readonly T[]) { return l[this.int(l.length)] }
  shuffle<T>(l: readonly T[]) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a }
}
const B = 2 // сторона ячейки, по которой ищем близкие стены
export class World {
  readonly nx: number; readonly nz: number; private bx: number; private buckets: Wall[][] = []; private free: Uint8Array; private near: Uint8Array; private dirty = true
  /** w, d - размер в метрах, начало в углу (0, 0). r - полуширина тех, кто ходит по пути */
  constructor(readonly w: number, readonly d: number, readonly walls: Wall[], readonly r = 0.3, readonly cell = 0.25) {
    this.nx = Math.ceil(w / cell); this.nz = Math.ceil(d / cell); this.free = new Uint8Array(this.nx * this.nz); this.near = new Uint8Array(this.nx * this.nz); this.bx = Math.ceil(w / B) + 1; this.index()
  }
  /** после добавления или удаления стен. Для off хватает touch() */
  index() { this.buckets = Array.from({ length: this.bx * (Math.ceil(this.d / B) + 1) }, () => []); for (const q of this.walls) for (let j = this.b(q.z0 - 1, this.d); j <= this.b(q.z1 + 1, this.d); j++) for (let i = this.b(q.x0 - 1, this.w); i <= this.b(q.x1 + 1, this.w); i++) this.buckets[j * this.bx + i].push(q); this.dirty = true }
  touch() { this.dirty = true }
  private b(v: number, max: number) { return Math.max(0, Math.min(Math.ceil(max / B), Math.floor(v / B))) }
  /** влезет ли круг радиуса r (до метра) */
  fits(x: number, z: number, r: number) { if (x < r || z < r || x > this.w - r || z > this.d - r) return false; for (const q of this.buckets[this.b(z, this.d) * this.bx + this.b(x, this.w)]) if (!q.off) { const dx = Math.max(q.x0 - x, 0, x - q.x1), dz = Math.max(q.z0 - z, 0, z - q.z1); if (dx * dx + dz * dz < r * r) return false } return true }
  slide(o: Spot, dx: number, dz: number, r: number) {
    const n = Math.max(1, Math.ceil(hyp(dx, dz) / 0.08)), a = dx / n, b = dz / n
    for (let i = 0; i < n; i++) { if (this.fits(o.x + a, o.z + b, r)) { o.x += a; o.z += b; continue } if (Math.abs(a) > 1e-6 && this.fits(o.x + a, o.z, r)) { o.x += a; continue } if (Math.abs(b) > 1e-6 && this.fits(o.x, o.z + b, r)) { o.z += b; continue }
      let go = false; for (const t of [0.6, -0.6, 1.1, -1.1]) { const c = Math.cos(t), s = Math.sin(t), x = o.x + (a * c - b * s) * c, z = o.z + (a * s + b * c) * c; if (this.fits(x, z, r)) { o.x = x; o.z = z; go = true; break } } if (!go) return }
  }
  /** видно ли по прямой на высоте eye */
  sight(ax: number, az: number, bx: number, bz: number, eye = 1.2) {
    const dx = bx - ax, dz = bz - az, L = hyp(dx, dz), n = Math.max(1, Math.ceil(L / B * 2)), seen = new Set<Wall>()
    for (let i = 0; i <= n; i++) for (const q of this.buckets[this.b(az + dz * i / n, this.d) * this.bx + this.b(ax + dx * i / n, this.w)]) { if (q.off || q.see || (q.h ?? 3) < eye || seen.has(q)) continue; seen.add(q)
      let t0 = 0, t1 = 1; if (Math.abs(dx) < 1e-9) { if (ax < q.x0 || ax > q.x1) continue } else { const u = (q.x0 - ax) / dx, v = (q.x1 - ax) / dx; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)) }
      if (Math.abs(dz) < 1e-9) { if (az < q.z0 || az > q.z1) continue } else { const u = (q.z0 - az) / dz, v = (q.z1 - az) / dz; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)) } if (t0 <= t1) return false }
    return true
  }
  private grid() { if (!this.dirty) return; this.dirty = false; for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const x = (i + 0.5) * this.cell, z = (j + 0.5) * this.cell, k = j * this.nx + i; this.free[k] = this.fits(x, z, this.r) ? 1 : 0; this.near[k] = this.free[k] && !this.fits(x, z, Math.min(1, this.r + 0.25)) ? 1 : 0 } }
  at(k: number): Spot { return { x: (k % this.nx + 0.5) * this.cell, z: (Math.floor(k / this.nx) + 0.5) * this.cell } }
  /** ближайшая проходимая клетка, -1 если в пределах max метров такой нет */
  snap(x: number, z: number, max = 2) { this.grid(); const i0 = Math.floor(x / this.cell), j0 = Math.floor(z / this.cell), m = Math.ceil(max / this.cell); let best = -1, bd = 1e9; for (let j = Math.max(0, j0 - m); j <= Math.min(this.nz - 1, j0 + m); j++) for (let i = Math.max(0, i0 - m); i <= Math.min(this.nx - 1, i0 + m); i++) { const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd && this.free[j * this.nx + i]) { bd = d; best = j * this.nx + i } } return best }
  /** путь точками или null. cost - надбавка за клетку: обходить свет, лёд, следы */
  path(ax: number, az: number, bx: number, bz: number, cost?: (x: number, z: number) => number): Spot[] | null {
    const a = this.snap(ax, az), b = this.snap(bx, bz); if (a < 0 || b < 0) return null; const N = this.nx * this.nz, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), hk: number[] = [], hv: number[] = [], bxi = b % this.nx, bzi = Math.floor(b / this.nx)
    const push = (k: number, v: number) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const p = (i - 1) >> 1; if (hv[p] <= v) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p } hk[i] = k; hv[i] = v }, pop = () => { const r = hk[0], k = hk.pop()!, v = hv.pop()!; if (hk.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hk.length) break; if (c + 1 < hk.length && hv[c + 1] < hv[c]) c++; if (hv[c] >= v) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c } hk[i] = k; hv[i] = v } return r }
    g[a] = 0; push(a, 0); while (hk.length) { const k = pop(); if (done[k]) continue; done[k] = 1; if (k === b) break; const i = k % this.nx, j = Math.floor(k / this.nx)
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const u = i + di, v = j + dj; if (u < 0 || v < 0 || u >= this.nx || v >= this.nz) continue; const q = v * this.nx + u; if (!this.free[q] || done[q] || (di && dj && (!this.free[j * this.nx + u] || !this.free[v * this.nx + i]))) continue; const c = g[k] + (di && dj ? 1.414 : 1) * (this.near[q] ? 1.6 : 1) + (cost ? cost((u + 0.5) * this.cell, (v + 0.5) * this.cell) : 0); if (c < g[q]) { g[q] = c; from[q] = k; const X = Math.abs(u - bxi), Z = Math.abs(v - bzi); push(q, c + Math.max(X, Z) + 0.414 * Math.min(X, Z)) } } }
    if (a !== b && from[b] < 0) return null; const out: Spot[] = []; for (let k = b; k !== a && k >= 0; k = from[k]) out.push(this.at(k)); return out.reverse()
  }
  /** прямой проход для того, кто ходит */
  clear(ax: number, az: number, bx: number, bz: number) { const n = Math.ceil(hyp(bx - ax, bz - az) / 0.15); for (let i = 0; i <= n; i++) if (!this.fits(ax + (bx - ax) * i / Math.max(1, n), az + (bz - az) * i / Math.max(1, n), this.r * 0.9)) return false; return true }
}
/** Тот, кто ходит по пути сам: враг, спутник. go() двигает, true - пришёл или пути нет */
export class Mover implements Spot {
  yaw = 0; speed = 0; path: Spot[] = []; private goal = ''; step = 0; stuck = false
  constructor(public x: number, public z: number) {}
  go(w: World, x: number, z: number, v: number, dt: number, cost?: (x: number, z: number) => number, foot?: (v: number) => void, stride = 0.8) {
    const key = `${Math.round(x * 2)} ${Math.round(z * 2)}`; if (key !== this.goal) { this.goal = key; const p = w.path(this.x, this.z, x, z, cost); this.stuck = !p; this.path = p ?? [] } while (this.path.length && hyp(this.path[0].x - this.x, this.path[0].z - this.z) < 0.25) this.path.shift()
    if (!this.path.length) { this.speed = 0; return true } let i = cost ? 0 : Math.min(4, this.path.length - 1); while (i > 0 && !w.clear(this.x, this.z, this.path[i].x, this.path[i].z)) i--; if (i) this.path.splice(0, i); const q = this.path[0], d = hyp(q.x - this.x, q.z - this.z); this.speed += (v - this.speed) * Math.min(1, dt * 6); const m = Math.min(d, this.speed * dt)
    this.x += (q.x - this.x) / d * m; this.z += (q.z - this.z) / d * m; this.yaw = turn(this.yaw, Math.atan2(q.x - this.x, q.z - this.z), dt * 8); this.step += m; if (this.step > stride) { this.step = 0; foot?.(this.speed) } return false
  }
  /** забыть цель: стены изменились или пора искать путь заново */
  forget() { this.goal = ''; this.path = [] }
}
