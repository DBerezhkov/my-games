import * as THREE from 'three'
import { Input, noInput, Player } from './player'
import { Level, LevelDef, Use } from './level'
import { Sound } from './sound'

export interface Stats { time: number; deaths: number; best: number; streak: number }
export interface Save { v: 1; level: number; cp: number; open: number; stats: Stats; won: boolean }
export const newSave = (): Save => ({ v: 1, level: 1, cp: 0, open: 1, stats: { time: 0, deaths: 0, best: 0, streak: 0 }, won: false })

export class Core {
  player = new Player()
  sound = new Sound()
  level!: Level
  cp = 0
  /** текущая попытка начата с точки возврата, а не со входа на этаж */
  resumed = false
  dying = 0; cause = ''
  private fell = 0; private quick = false
  /** ловушки, которые уже показали себя: от знакомой гибель короткая */
  known = new Set<string>()
  fails = 0
  respawns = 0
  /** сколько секунд идёт текущая комната, вместе с дублями */
  spent = 0
  won = false
  /** бессмертие: ловушки срабатывают, но игрока не трогают. cheat - тренировка: было бессмертие или комната ещё закрыта. Держится через гибели до чистого рестарта, в зачёт не идёт */
  god = false; cheat = false
  /** для сценок: камера вверх ногами и затемнение, управление на паузе, спокойный режим без вращений */
  view = { roll: 0, lift: 0, dark: 0 }; frozen = false; calm = false; input: Input = noInput()
  onTurn: (yaw: number, pitch: number) => void = () => {}
  onLine: (cue: 'mama') => void = () => {}
  hint: (text: string) => void = () => {}
  onSpared: (why: string) => void = () => {}
  private base = 0; private keep = [new THREE.Vector3(), new THREE.Vector3()]
  /** половина вертикального угла обзора, градусы */
  halfFov = 37
  useTarget: Use | null = null
  useHeld = true
  onSave: (s: Save) => void = () => {}
  onLevel: (l: Level, respawn: boolean) => void = () => {}
  onDeath: (why: string) => void = () => {}
  /** тело ударило о стену, пол или дно */
  onSplat: () => void = () => {}
  onWin: () => void = () => {}
  /** комната пройдена: номер, секунды, дубли */
  onPass: (n: number, time: number, fails: number) => void = () => {}
  private pending: (() => void) | null = null
  constructor(public levels: LevelDef[], public save: Save = newSave()) {}

  load(n: number, cp = 0, resumed = cp > 0) {
    const def = this.levels[n - 1]
    const again = this.level?.def === def && resumed
    this.level?.dispose(); this.view = { roll: 0, lift: 0, dark: 0 }; this.frozen = false; this.hint('')
    this.sound.stopAll()
    const shut = n > this.save.open; this.dying = 0; this.cheat = shut || (again && this.cheat); this.cp = cp; this.resumed = resumed; this.useTarget = null; this.pending = null
    const c = cp === 0 && !resumed && def.start ? def.start : def.scenes[cp].cp, at = cp === 0 && !resumed && def.start ? [0, 0, 0] : def.scenes[cp].at
    this.player.place(at[0] + c.x, at[1] + c.y + 0.001, -(at[2] + c.f), c.yaw ?? 0); this.base = at[1] + c.y
    if (!again) this.fails = this.spent = 0
    this.level = new Level(this, def, cp)
    if (!shut) { this.save.level = n; this.save.cp = cp; this.onSave(this.save) }
    this.onLevel(this.level, resumed)
  }
  respawn() { this.respawns++; this.load(this.level.def.n, this.cp, true) }
  die(why: string) {
    if (this.dying || this.pending || this.won) return
    if (this.god) { this.onSpared(why); return }
    const key = `${this.level.def.title}|${why}`; this.quick = this.known.has(key); this.known.add(key)
    this.dying = this.quick ? 0.4 : 0.75; this.fell = 0; this.cause = why; this.fails++
    this.save.stats.deaths++; this.save.stats.streak = 0
    this.sound.play('bang', this.player.pos); this.sound.play('clap')
    this.onDeath(why)
  }
  win() {
    if (this.won) return
    this.won = true; if (!this.cheat) { this.save.won = true; this.save.level = 1; this.save.cp = 0; this.save.open = this.levels.length; this.onSave(this.save) }
    this.onWin()
  }
  next() { if (this.won || this.pending) return; const n = this.level.def.n; this.onPass(n, this.spent, this.fails); if (!this.cheat && n < this.levels.length) this.save.open = Math.max(this.save.open, n + 1); if (n === this.levels.length) this.win(); if (!this.pending && n < this.levels.length) this.pending = () => this.load(n + 1, 0, false) }

  tick(inp: Input) {
    this.input = inp; if (this.frozen) inp = { ...noInput(), yaw: inp.yaw, pitch: inp.pitch }
    const dt = Level.DT, L = this.level, p = this.player, st = this.save.stats
    if (!this.won) { st.time += dt; this.spent += dt; st.streak += dt; st.best = Math.max(st.best, st.streak) }
    if (this.god) this.cheat = true
    const free = this.god && !this.dying, [kp, kv] = this.keep, kg = p.ground; if (free) { kp.copy(p.pos); kv.copy(p.vel) }
    L.tick(dt)
    if (free) { p.pos.copy(kp); p.vel.copy(kv); p.ground = kg } // правила комнаты тоже не двигают
    if (this.dying > 0) {
      p.yaw = inp.yaw; p.pitch = inp.pitch
      if (p.corpse(dt, L.bodies)) { this.sound.play('thud', p.pos); this.onSplat() }
      // падающего ждём до дна, но не дольше секунды с небольшим
      this.fell += dt; this.dying -= dt; if (!p.ground && this.fell < (this.quick ? 0.15 : 0.9)) this.dying = Math.max(this.dying, 0.3)
      if (this.dying <= 0) this.respawn()
      return
    }
    const why = free ? p.ghost(inp, dt, L.bodies, this.base) : p.step(this.won ? { ...noInput(), yaw: inp.yaw, pitch: inp.pitch } : inp, dt, L.bodies)
    if (why) this.die(why)
    else if (p.pos.y < -60) this.die('падение')
    this.interact(inp)
    for (let i = L.scenes.length - 1; i > this.cp; i--) {
      const s = L.scenes[i], c = s.def.cp, w = c.w ?? 1.6, d = c.d ?? 1.2
      if (s.inside(c.x - w, c.x + w, c.f - d, c.f + d, c.y - 0.6, c.y + 1.5) && p.ground && !this.dying) {
        L.scenes[i - 1].passed = true; this.cp = i; this.fails = 0
        this.save.cp = i; this.onSave(this.save); break
      }
    }
    const e = L.def.end, f = -p.pos.z
    if (this.cp === L.scenes.length - 1 && p.pos.x > e[0] && p.pos.x < e[1] && f > e[2] && f < e[3] && Math.abs(p.pos.y - e[4]) < 2 && !this.dying) this.next()
    if (this.pending) { const g = this.pending; this.pending = null; g() }
  }
  private interact(inp: Input) {
    const eye = this.player.eyePos(), K = this.level.def.wide ?? 1, v = new THREE.Vector3()
    this.useTarget = null; let best = 0.8
    for (const u of this.level.uses) {
      if (u.when && !u.when()) continue
      if (u.body) v.set(u.x - u.body.ox, u.y - u.body.oy, -(u.f - u.body.of)).applyQuaternion(u.body.quat).add(u.body.pos); else v.set(u.x, u.y, -u.f)
      if (v.distanceTo(eye) > u.r + 0.6) continue
      const k = Math.cos(this.player.sight(v, K)); if (k > best) { best = k; this.useTarget = u }
    }
    if (inp.use && !this.useHeld && this.useTarget) this.useTarget.fn()
    this.useHeld = inp.use
  }
}
