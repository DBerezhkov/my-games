import type { Core } from './core/core'
import type { Input } from './core/player'
/** Плёнка комнаты: где был игрок в каждой попытке и что он нажимал в последней. Комнаты повторяются шаг в шаг, поэтому нажатий хватает, чтобы сыграть удачный дубль заново */
export const EVERY = 4 // место пишем каждый четвёртый шаг физики, 30 раз в секунду
const MAX_TAKES = 100, MAX_TICKS = 120 * 240
export interface Take { /** x, y, z, поворот, присед */ p: number[]; why: string }
export class Tape {
  takes: Take[] = []; keys: number[] = []; ok = true; held = true; fov = 37; resumed = false
  /** попыток вместе с удачной; повтор по R за попытку не считается */
  total = 1
  private n = 0
  constructor(public room: number) {}
  /** началась новая попытка */
  begin(c: Core) { this.takes.push({ p: [], why: '' }); if (this.takes.length > MAX_TAKES) this.takes.shift(); this.keys = []; this.n = 0; this.ok = true; this.held = c.useHeld; this.fov = c.halfFov; this.resumed = c.resumed }
  /** до шага физики */
  key(i: Input) { if (this.n >= MAX_TICKS) { this.ok = false; return } this.keys.push((i.mx + 1) | (i.mf + 1) << 2 | +i.run << 4 | +i.crouch << 5 | +i.jump << 6 | +i.use << 7, i.yaw, i.pitch) }
  /** после шага физики */
  spot(c: Core) { if (c.cheat) this.ok = false; if (this.n++ % EVERY || c.dying > 0 || this.n >= MAX_TICKS) return; const q = c.player; this.takes[this.takes.length - 1].p.push(q.pos.x, q.pos.y, q.pos.z, q.yaw, +q.crouch) }
  died(why: string) { this.total++; this.takes[this.takes.length - 1].why = why }
  get ticks() { return this.keys.length / 3 }
  input(t: number): Input { const k = this.keys[t * 3]; return { mx: (k & 3) - 1, mf: (k >> 2 & 3) - 1, run: !!(k & 16), crouch: !!(k & 32), jump: !!(k & 64), use: !!(k & 128), yaw: this.keys[t * 3 + 1], pitch: this.keys[t * 3 + 2] } }
}
