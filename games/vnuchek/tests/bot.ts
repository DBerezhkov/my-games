import { Game, Ev, Input, ItemId, noInput, Target } from '../src/sim/game'
import { doors, hides, Point } from '../src/sim/map'
import { cell, doorAt, path, pos, snap } from '../src/sim/nav'
export const DT = 1 / 60
/** Играет обычными действиями: идёт, смотрит, жмёт E */
export class Bot {
  inp: Input = noInput(); log: Ev[] = []; crouch = false; run = false
  constructor(public g: Game) { this.inp.yaw = g.p.yaw }
  tick(n = 1) { for (let i = 0; i < n && !this.g.end; i++) { this.g.step(DT, this.inp); this.log.push(...this.g.ev.splice(0)) } }
  stop() { this.inp.mf = 0; this.inp.mx = 0 }
  face(x: number, y: number, z: number) { const p = this.g.p, dx = x - p.x, dz = z - p.z, ey = [-3, 0, 3][p.l] + p.eye; this.inp.yaw = Math.atan2(-dx, -dz); this.inp.pitch = Math.atan2(y - ey, Math.hypot(dx, dz)) }
  up() { if (this.g.p.hide >= 0) { this.g.act(); this.tick(20) } }
  /** true - дошёл */
  goto(l: number, x: number, z: number, max = 90, until?: () => boolean): boolean {
    this.up(); const g = this.g, k = snap(l, x, z, 8), night = g.night; let t = 0, way: number[] | null = null, age = 9
    for (;;) {
      if (g.end || g.caught > 0 || g.night !== night || t > max || until?.()) { this.stop(); return false }
      if (g.p.trap > 0) { this.stop(); g.act(); this.tick(12); t += 0.2; continue }
      if (!way || age > 1) { way = path(snap(g.p.l, g.p.x, g.p.z, 8), k, g.locked); age = 0; if (!way) { this.stop(); return false } }
      // пройденное отбрасываем
      while (way.length) { const q = pos(way[0]); if (q.l === g.p.l && Math.hypot(q.x - g.p.x, q.z - g.p.z) < 0.16) way.shift(); else break }
      if (!way.length) { this.stop(); this.tick(6); return true }
      let shut = false
      for (let i = 0; i < Math.min(5, way.length); i++) { const d = doorAt(way[i]); if (d >= 0 && !g.doors[d].want && Math.hypot(doors[d].x - g.p.x, doors[d].z - g.p.z) < 1.35) { this.stop(); this.face(doors[d].x, [-3, 0, 3][doors[d].l] + 1.2, doors[d].z); this.tick(12); const s = g.look(); if (s?.kind === 'door' && s.i === d) { g.act(); this.tick(this.crouch ? 50 : 14) } t += 0.6; shut = true; break } }
      if (shut) continue
      const q = pos(way[0]); this.face(q.x, 0, q.z); this.inp.pitch = 0; this.inp.mf = 1; this.inp.crouch = this.crouch; this.inp.run = this.run; this.tick(); t += DT; age += DT
    }
  }
  /** подойти и посмотреть так, чтобы под прицелом было нужное */
  aim(kind: Target['kind'], i: number, a: Point): Target | null { this.stop(); for (const dy of [0, 0.1, -0.1, 0.25]) for (const dx of [0, 0.1, -0.1, 0.2, -0.2]) { this.face(a.x + dx, a.y + dy, a.z + dx); this.tick(1); const t = this.g.look(); if (t?.kind === kind && t.i === i) return t } return null }
  get(id: ItemId) { const g = this.g, i = g.items.findIndex(q => q.id === id), q = g.items[i]; if (g.p.hand === i) return true; if (!this.goto(q.l, q.x, q.z)) return false; if (!this.aim('item', i, { ...q, y: q.y + 0.04 })) return false; this.tick(12); g.act(); this.tick(12); return g.p.hand === i }
  use(kind: Target['kind'], a: Point, i = 0) { if (!this.goto(a.l, a.x, a.z)) return false; const t = this.aim(kind, i, a); if (!t?.ok) return false; this.tick(70); this.g.act(); this.tick(12); return true }
  unlock(id: string, back = false) { const g = this.g, i = doors.findIndex(d => d.id === id), d = doors[i], k = d.axis === 'x' ? [0, 1] : [1, 0], s = ({ front: -1, cellar: -1, shed: 1, back: -1 } as Record<string, number>)[id] * (back ? -1 : 1); if (!this.goto(d.l, d.x + k[0] * s * 0.8, d.z + k[1] * s * 0.8)) return false; const y = d.l === 1 ? 1.2 : 0; const t = this.aim('door', i, { l: d.l, x: d.x, y, z: d.z }); if (!t?.ok) return false; g.act(); this.tick(40); return !g.doors[i].locked }
  hide(id: string) { const i = hides.findIndex(h => h.id === id), h = hides[i]; if (this.g.p.hide === i) return true; if (!this.goto(h.l, h.sx, h.sz)) return false; const t = this.aim('hide', i, { l: h.l, x: h.x, y: [-3, 0, 3][h.l] + (h.kind === 'ward' ? 1.2 : 0.45), z: h.z }); if (!t) return false; this.tick(12); this.g.act(); this.tick(12); return this.g.p.hide === i }
}
