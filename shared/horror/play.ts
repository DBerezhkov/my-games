import { hyp, type World } from './world'
/** Договор между игрой и оболочкой. Оболочка сама делает меню, паузу, настройки, управление, сохранение и надписи */
export type Diff = 'norm' | 'hard'
/** Событие игры. Оболочка сама понимает: step {s: звук шага, n: громкость}, msg {s}, zone {s: место}, say {s: реплика, n?, где?}, sfx {s: звук, n?, где?}, card {s: заголовок, sub, n: секунд}, kick {n: тряска}, save, catch (лицо врага во весь экран), wake (очнулся, взгляд по p.yaw), end {s: концовка}. Остальные уходят в Spec.on */
export interface Ev { t: string; x?: number; y?: number; z?: number; s?: string; sub?: string; n?: number }
/** что под прицелом. ok: false - нельзя, label объясняет почему. hold - надо держать */
export interface Target { label: string; ok: boolean; hold?: boolean }
export interface Read { title: string; text: string; img?: string; /** печатный лист, а не от руки */ print?: boolean }
export interface Input { mx: number; mf: number; run: boolean; crouch: boolean; yaw: number; pitch: number; /** держат «взять» */ use: boolean; /** какие свои кнопки держат, по id */ held: Set<string> }
export const noInput = (): Input => ({ mx: 0, mf: 0, run: false, crouch: false, yaw: 0, pitch: 0, use: false, held: new Set() })
export interface GameLike {
  p: Walker; ev: Ev[]; end: string | null; time: number; diff: Diff; /** прочитанное и найденное: записки кладём как n0, n1... */ seen: Set<string>
  step(dt: number, inp: Input): void; look(): Target | null; /** нажали «взять». Вернул Read - оболочка покажет лист и поставит мир на паузу */ act(): Read | void
  /** обычный объект: в нём обязательны v: 1 и diff */ save(): { v: 1; diff: Diff }; /** глухота 0..1 от точки до игрока */ muff?(x: number, z: number): number
}
export interface Pace { walk: number; run: number; sneak: number; /** на сколько секунд бега хватает */ wind: number; eye: number; low: number; r: number }
export const PACE: Pace = { walk: 2.4, run: 4.4, sneak: 1.2, wind: 7.5, eye: 1.62, low: 0.95, r: 0.28 }
/** Игрок: ходит, бежит, крадётся, устаёт */
export class Walker {
  yaw = 0; pitch = 0; eye: number; /** запас сил 0..1 */ run = 1; tired = false; running = false; crouch = false; moving = false; /** секунд без движения */ still = 0; speed = 0; private stride = 0
  constructor(public x: number, public z: number, public pace: Pace = { ...PACE }) { this.eye = pace.eye }
  /** foot зовётся на каждый шаг: громкость 0.3 крадучись, 0.6 шагом, 1 бегом. slow - множитель скорости: снег, вода, раны */
  move(dt: number, inp: Input, w: World, foot?: (n: number) => void, slow = 1) {
    const P = this.pace; this.yaw = inp.yaw; this.pitch = inp.pitch; this.crouch = inp.crouch; this.eye += ((this.crouch ? P.low : P.eye) - this.eye) * Math.min(1, dt * 9); const l = Math.min(1, hyp(inp.mx, inp.mf)); this.running = inp.run && !this.crouch && inp.mf > 0 && !this.tired && l > 0.3
    this.run = Math.max(0, Math.min(1, this.run + (this.running ? -dt / P.wind : dt / (l > 0.1 ? 12 : 7)))); if (this.run <= 0) this.tired = true; if (this.run > 0.4) this.tired = false; const v = (this.crouch ? P.sneak : this.running ? P.run : P.walk) * l * slow, x = this.x, z = this.z; this.moving = v > 0.05; if (!this.moving) { this.still += dt; this.speed = 0; return }
    const n = hyp(inp.mx, inp.mf), s = Math.sin(this.yaw), c = Math.cos(this.yaw), mx = inp.mx / n, mf = inp.mf / n; w.slide(this, (mx * c - mf * s) * v * dt, (-mx * s - mf * c) * v * dt, P.r); const m = hyp(this.x - x, this.z - z); this.speed = m / dt; if (m > 1e-4) this.still = 0; else this.still += dt; this.stride += m; if (this.stride > (this.running ? 1.35 : this.crouch ? 0.75 : 0.95)) { this.stride = 0; foot?.(this.running ? 1 : this.crouch ? 0.3 : 0.6) }
  }
  /** куда смотрит: x, z вперёд */
  get ahead() { return { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) } }
}
/** Вещи и места под прицелом: ближайшая к центру взгляда из тех, что в пределах reach и не за стеной */
export function aim<T extends { x: number; y: number; z: number; r?: number }>(p: Walker, l: Iterable<T>, w: World | null, reach = 2, floor = 0): T | null {
  const c = Math.cos(p.pitch), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pitch), dz = -Math.cos(p.yaw) * c; let best: T | null = null, bs = 1e9
  for (const q of l) { const x = q.x - p.x, y = q.y - floor - p.eye, z = q.z - p.z, d = Math.hypot(x, y, z); if (d > reach + (q.r ?? 0)) continue; const t = x * dx + y * dy + z * dz; if (t < 0) continue; const off = Math.sqrt(Math.max(0, d * d - t * t)) - (q.r ?? 0.12); if (off > 0.13 + d * 0.05) continue; const s = Math.max(0, off) + d * 0.04; if (s < bs && (!w || w.sight(p.x, p.z, p.x + x * 0.85, p.z + z * 0.85, Math.max(0.2, q.y - floor)))) { bs = s; best = q } }
  return best
}
