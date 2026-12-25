import * as THREE from 'three'
import { Core } from '../src/core/core'
import { Input, noInput } from '../src/core/player'
import { Scene } from '../src/core/level'
import { LEVELS } from '../src/levels'

export type G = Generator<void, void, void>
/** Бот жмёт те же кнопки, что и человек: 8 направлений, бег, прыжок, присед, E. */
export class Bot {
  core = new Core(LEVELS)
  inp: Input = noInput()
  deaths: string[] = []
  reached = new Set<string>()
  legs: number[] = []
  won = false
  constructor(id: string, fresh = false) {
    this.core.onDeath = w => this.deaths.push(w)
    this.core.onWin = () => { this.won = true }
    const [n, k] = id.split('.').map(Number)
    this.core.load(n, k - 1, !fresh)
    this.inp.yaw = this.core.player.yaw
  }
  i = -1
  /** сдвиг цели вместе с движущейся опорой */
  rel = () => 0
  find(tag: string) { return this.core.level.bodies.filter(b => b.cols[0]?.o.tag === tag) }
  /** сцена, в координатах которой идёт бот */
  get s(): Scene { return this.core.level.scenes[this.i < 0 ? this.core.cp : this.i] }
  get x() { return this.s.x } get y() { return this.s.y } get f() { return this.s.f }
  get p() { return this.core.player }
  face(x: number, f: number) { this.inp.yaw = Math.atan2(-(x - this.x), f - this.f) }
  look(x: number, y: number, f: number) { this.face(x, f); this.inp.pitch = Math.atan2(y - (this.y + this.p.eye), Math.hypot(x - this.x, f - this.f) * (this.core.level.def.wide ?? 1)) }
  private keys(x: number, f: number) {
    const a = Math.atan2(x - this.x, f - this.f) + this.inp.yaw, q = Math.round(a / (Math.PI / 4)) * (Math.PI / 4)
    this.inp.mx = Math.round(Math.sin(q) * 10) / 10; this.inp.mf = Math.round(Math.cos(q) * 10) / 10
    if (this.p.mod.inv) { this.inp.mx *= -1; this.inp.mf *= -1 }
  }
  stop() { this.inp.mx = this.inp.mf = 0; this.inp.run = false }
  *go(x0: number, f: number, o: { run?: boolean; tol?: number; t?: number; look?: () => [number, number, number]; keep?: boolean } = {}): G {
    let n = (o.t ?? 25) * 120, best = 1e9
    const L = this.core.level, from = this.core.respawns
    while (n-- > 0) {
      const x = x0 + this.rel()
      if (this.core.level !== L && this.core.respawns === from) return
      const d = Math.hypot(x - this.x, f - this.f)
      if (d < (o.tol ?? 0.12) || (d > best + 0.02 && d < 0.35)) break
      best = Math.min(best, d)
      if (o.look) this.look(...o.look()); else { this.face(x, f); this.inp.pitch = 0 }
      this.keys(x, f); this.inp.run = !!o.run; yield
    }
    if (n <= 0) throw new Error(`бот не дошёл до (${x0}, ${f}), стоит (${this.x.toFixed(2)}, ${this.y.toFixed(2)}, ${this.f.toFixed(2)}) сцена ${this.s.def.id}`)
    if (!o.keep) this.stop()
  }
  /** жмёт вперёд в сторону (dx, df), пока не выполнится условие */
  *walk(dx: number, df: number, c: () => boolean, t = 10): G { this.inp.yaw = Math.atan2(-dx, df); this.inp.mf = 1; yield* this.until(c, t); this.stop() }
  *wait(t: number): G { for (let i = 0; i < t * 120; i++) yield }
  *until(c: () => boolean, t = 20): G { let n = t * 120; while (!c()) { if (n-- < 0) throw new Error(`не дождался: ${c} (${this.x.toFixed(2)}, ${this.y.toFixed(2)}, ${this.f.toFixed(2)})`); yield } }
  *jump(): G { this.inp.jump = false; yield; this.inp.jump = true; yield; yield; this.inp.jump = false }
  *use(): G { this.inp.use = false; yield; yield; if (!this.core.useTarget) throw new Error('нечего нажать в ' + this.s.def.id); this.inp.use = true; yield; yield; this.inp.use = false }
  *route(a = 0, b = 99): G { const r = this.s.def.route, j = this.i; if (j < 0) this.i = this.core.cp; for (const [x, f] of r.slice(a, b)) yield* this.go(x, f, { tol: 0.25, keep: true }); this.stop(); this.i = j }
}
/** Верный путь, затем обычным шагом до следующей точки возврата или до конца этажа. */
export function good(id: string, script: (b: Bot) => G, o: { t?: number } = {}) {
  return play(id, function* (b) {
    const L = b.core.level, i = b.core.cp, n = L.scenes[i + 1]
    b.i = i; yield* script(b); if (b.won || b.core.level !== L) return
    if (n) { b.i = i + 1; yield* b.go(n.def.cp.x, n.def.cp.f, { tol: 0.4 }); b.i = i; yield* b.until(() => b.core.cp === i + 1) }
    else if (L.def.n < LEVELS.length) { b.i = 0; const e = L.def.end; yield* b.go((e[0] + e[1]) / 2, (e[2] + e[3]) / 2, { tol: 0.3 }); yield* b.until(() => b.core.level !== L, 3) }
  }, o)
}
/** Гоняет сценарий до конца, до гибели или до истечения времени. */
export function play(id: string, script: (b: Bot) => G, o: { t?: number; fresh?: boolean; stopOnDeath?: boolean } = {}) {
  const b = new Bot(id, o.fresh), g = script(b)
  for (let i = 0; i < (o.t ?? 90) * 120; i++) {
    if (g.next().done) break
    b.core.tick(b.inp)
    if (b.deaths.length && o.stopOnDeath !== false) break
  }
  return b
}
export const routeLength = (r: [number, number, string?][]) => r.reduce((a, [x, f, t], i) => (i && !t ? a + Math.hypot(x - r[i - 1][0], f - r[i - 1][1]) : a), 0)
export { THREE }
