import { Dummy } from '../core/dummy'
import { Scene } from '../core/level'
import { Body } from '../core/world'

interface Rec { x: number; y: number; f: number; yaw: number; crouch: boolean; speed: number; phase: number; air: boolean }
export const DELAY = 4
/** Белый дублёр: повторяет игрока с опозданием 4 с по игровому времени. */
export class Double {
  man = new Dummy('man', false)
  plate: Body
  rec: Rec[] = []
  on = false; now: Rec | null = null
  private rise = 0
  constructor(public s: Scene, start: () => boolean, end: () => boolean) {
    s.L.root.add(this.man.root); this.man.root.visible = false
    this.plate = s.body(0, -30, 0); this.plate.crusher = false; this.plate.solid = false
    this.plate.box(-0.65, 0.65, -0.05, 0, -0.6, 0.6, 'steel', { tag: 'back' })
    s.sfx('tick')
    let over = s.done
    s.tick(dt => {
      if (over) return
      if (!this.on) { if (start()) { this.on = true; this.rec = []; s.sfx('relay') } else return }
      if (end()) { this.clear(); over = true; return }
      const p = s.P
      this.rec.push({ x: s.x, y: s.y, f: s.f, yaw: p.yaw, crouch: p.crouch, speed: Math.hypot(p.vel.x, p.vel.z), phase: p.phase, air: !p.ground })
      const n = this.rec.length - 1 - Math.round(DELAY / dt)
      const r = this.now = n >= 0 ? this.rec[n] : null
      if (!r) return
      const riding = s.on(this.plate)
      this.rise = r.crouch ? 0.45 : riding ? this.rise - dt : 0
      const up = this.rise > 0
      this.plate.solid = this.plate.visible = up
      this.plate.x = r.x; this.plate.f = r.f; this.plate.y = up ? r.y + 1.05 : -30
      if (Math.floor(r.phase / 0.8) !== Math.floor((this.rec[n - 1]?.phase ?? 0) / 0.8)) s.sfx('step', r.x, r.y, r.f)
      const h = r.crouch ? 1.0 : 1.8
      if (Math.hypot(r.x - s.x, r.f - s.f) < 0.56 && s.y < r.y + h && s.y + p.h > r.y && !(up && s.y > r.y + 0.55)) s.die('склеились с дублёром')
    })
    s.L.frames.push(() => {
      const r = this.now; this.man.root.visible = !!r && this.on; if (!r) return
      this.man.root.position.copy(s.w(r.x, r.y, r.f)); this.man.root.rotation.y = r.yaw; this.man.pose({ crouch: r.crouch ? 1 : 0, phase: r.phase, speed: r.speed, air: r.air })
    })
  }
  clear() { this.on = false; this.now = null; this.plate.solid = this.plate.visible = false; this.plate.y = -30; this.s.sfx('whoosh') }
}
/** Белый человек за стеклом: повторяет позы заранее заданной сценкой. */
export function actor(s: Scene, x: number, y: number, f: number, fn: (t: number, m: Dummy) => void) {
  const m = new Dummy(); m.root.position.copy(s.w(x, y, f)); s.L.root.add(m.root); s.L.frames.push(() => fn(s.t, m)); return m
}
