import { Game, Kind, noInput } from '../src/sim/game'
import { floorY, path, pos, snap } from '../src/sim/map'
/** Играет обычными нажатиями: идёт по пути, наводит взгляд, жмёт E */
export class Bot {
  inp = noInput(); run = false; crouch = false; smart = false; pump = true; log: string[] = []
  constructor(public g: Game) { this.inp.yaw = g.p.yaw; while (g.p.wake > 0) this.tick() }
  tick(n = 1) { for (; n > 0; n--) { this.g.step(1 / 60, this.inp); for (const e of this.g.ev.splice(0)) this.log.push(e.t + (e.s ?? '')) } }
  /** осторожный игрок: рядом людоед - замер и не дышит; гонятся - отбежал и замер */
  private care() { const g = this.g; if (!this.smart) return false; const d = g.dist, near = g.hunters.some(h => Math.hypot(h.x - g.p.x, h.z - g.p.z) < (h.st === 'patrol' ? 3.6 : h.st === 'hunt' ? 9 : 5.5)); if (!near || g.caught > 0) { this.inp.hold = false; return false } this.inp.mf = 0; this.inp.run = false; this.inp.pump = false; this.inp.hold = d < 1.95 && g.p.air > 0.02; this.tick(); return true }
  goto(x: number, z: number, max = 120, stop = 0.25): boolean {
    const g = this.g, p = g.p, lives = g.lives; let r: number[] | null = null, t = 0, age = 99
    for (; t < max * 60 && !g.end; t++) { if (g.caught > 0 || p.wake > 0 || g.lives !== lives) { this.inp.mf = 0; while ((g.caught > 0 || p.wake > 0) && !g.end) this.tick(); return false } if (this.care()) { age = 99; continue }
      if (Math.hypot(x - p.x, z - p.z) < stop) break; if (age++ > 40) { r = path(snap(p.x, p.z, 6), snap(x, z, 10)); age = 0; if (!r) throw new Error(`нет пути к ${x} ${z}`) }
      while (r!.length && Math.hypot(pos(r![0]).x - p.x, pos(r![0]).z - p.z) < 0.35) r!.shift(); if (!r!.length) break; const q = pos(r![Math.min(1, r!.length - 1)]); this.inp.yaw = Math.atan2(p.x - q.x, p.z - q.z); this.inp.mf = 1; this.inp.run = this.run; this.inp.crouch = this.crouch; this.inp.pump = this.pump && p.charge < 0.25; this.tick() }
    this.inp.mf = 0; this.inp.run = false; this.tick(); return t < max * 60
  }
  aim(kind: Kind, i: number, o: { x: number; z: number }, y: number) { const p = this.g.p; for (const dy of [0, 0.15, -0.15, 0.4]) { const dx = o.x - p.x, dz = o.z - p.z; this.inp.yaw = Math.atan2(-dx, -dz); this.inp.pitch = Math.atan2(y + dy - floorY(p.x, p.z) - p.eye, Math.hypot(dx, dz)); this.tick(2); const t = this.g.look(); if (t && t.kind === kind && t.i === i) return t } return null }
  use(kind: Kind, i: number, o: { x: number; z: number }, y: number) { if (!this.goto(o.x, o.z)) return false; const t = this.aim(kind, i, o, y); if (!t) { if (this.g.caught <= 0 && !this.g.end) throw new Error(`не навестись: ${kind} ${i}, вижу ${JSON.stringify(this.g.look())}, стою ${this.g.p.x.toFixed(1)} ${this.g.p.z.toFixed(1)}, вещь ${o.x.toFixed(1)} ${o.z.toFixed(1)}`); return false } const r = this.g.act(); this.tick(); this.inp.pitch = 0; return t.ok ? r ?? true : false }
}
