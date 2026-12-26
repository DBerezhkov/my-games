import { aim, type Diff, type Ev, type GameLike, type Input, PACE, type Read, type Target, Walker } from '../../../../shared/horror/play'
import { hyp, Mover, Rng, type Spot, turn, type World } from '../../../../shared/horror/world'
import { CAKE_K, CAKE_L, CAR, type DoorId, DOORS, floorY, GLASS, hideAt, hides, type ItemId, makeWorld, notesAt, PRIVATE, R, roomAt, ROUTE, SEAT, spots, STAGE, START, type SuitId, suits, TURNED } from './map'
import { DOOR, type End, NAMES, notes, PHASES, SEWN, SUIT } from './text'
export type Phase = keyof typeof PHASES
export const ORDER = Object.keys(PHASES) as Phase[]
export type Gest = 'wave' | 'jump' | 'sing' | 'still'
export type Who = 'mother' | 'father' | 'gran' | 'boy' | 'aunt' | 'uncle'
export interface D { lives: number; win: number[]; /** секунд на просьбу */ ask: number; /** сколько он ищет */ seek: number; /** за сколько без головы вас разглядят */ spot: number; range: number; speed: number; /** во сколько раз быстрее гаснет любовь */ drain: number; /** как часто он идёт туда, где вы */ nose: number; dream: number }
export const DIFF: Record<Diff, D> = {
  norm: { lives: 2, win: [180, 180, 160, 150], ask: 4.4, seek: 105, spot: 1.1, range: 8.5, speed: 1, drain: 1, nose: 0.5, dream: 10 },
  hard: { lives: 1, win: [130, 130, 115, 110], ask: 3.2, seek: 104, spot: 0.75, range: 10.5, speed: 1.1, drain: 1.35, nose: 0.55, dream: 8 },
}
export interface Item { id: ItemId; x: number; y: number; z: number; st: 'lie' | 'have' | 'used' }
export class Person extends Mover {
  st: 'seat' | 'route' | 'chase' | 'search' | 'wall' | 'sleep' | 'gone' | 'crawl' = 'seat'; t = 0; to: Spot | null = null; spot = 0; /** смотрит на игрока */ stare = false; ask = 20; at = 0; sit = false
  constructor(public who: Who, x: number, z: number) { super(x, z) }
}
export interface Save { v: 1; diff: Diff; seed: number; ph: Phase; lives: number; mood: number; items: Item[]; seen: string[]; open: DoorId[]; cut: SuitId[]; candle: boolean; dosed: boolean; asleep: boolean; bare: boolean; time: number }
interface Cmd { g: Gest; t: number; n: number; /** просьба-ловушка в прятках */ trap?: boolean; moved: number }
interface Hot { k: 'item' | 'note' | 'door' | 'hide' | 'car' | 'cake' | 'glass' | 'father' | 'suit' | 'out'; i: number; x: number; y: number; z: number; r?: number }
const LAMP = 1.15
export class Game implements GameLike {
  rng: Rng; p = new Walker(START.x, START.z, { ...PACE, wind: 6 }); ev: Ev[] = []; end: End | null = null; time = 0; seen = new Set<string>(); D: D
  w: World; /** по нему ходит семья: для них все двери открыты */ nav: World; open = new Set<DoorId>(); private ajar = new Map<DoorId, number>()
  ph: Phase = 'hello'; /** секунд до конца куска программы */ left = 0; /** зовут в гостиную: сколько секунд уже ждут */ wait = 0; begun = false; lives: number; /** любовь семьи 0..1 */ mood = 0.75
  /** 1 - голова на вас, 0 - снята */ head = 0; headGoal = 0; fog = 0; /** костюм остался на отце */ bare = false; gest: { g: Gest; t: number } | null = null; hid = -1; cmd: Cmd | null = null; private queue: Gest[] = []; private pause = 0
  items: Item[] = []; people: Person[] = []; hunt = 0; private lost = 0; private known: Spot = { x: 0, z: 0 }; caught = 0; by: Who = 'mother'; hold = 0; private held = ''; /** только что взяли вещь, она ещё в лапе */ paw = 0
  cut = new Set<SuitId>(); candle = false; dosed = false; asleep = false; sleepy = 0; blind = 0; catches = 0; lure: Spot & { y: number } = { x: 0, y: 1, z: 0 }; private giggle = 0; place = -1; count = 0; check = 0; visited = new Map<number, number>(); private last = -1; private noisy: Spot | null = null; private bold = 0; wish = 0; dream = 0; flash = 0; dark = 0; private cool: Record<string, number> = {}; bearHelped = false; private honk = 5; private quiet = 0; private hint = 0; near = 99
  constructor(public seed: number, public diff: Diff, s?: Save) {
    this.seed = s?.seed ?? seed; this.D = DIFF[diff]; this.rng = new Rng(this.seed); this.lives = this.D.lives; this.scatter()
    if (s) { this.lives = s.lives; this.mood = Math.max(0.5, s.mood); this.items = s.items.map(i => ({ ...i })); this.seen = new Set(s.seen); this.open = new Set(s.open); this.cut = new Set(s.cut); this.candle = s.candle; this.dosed = s.dosed; this.asleep = s.asleep; this.bare = s.bare; this.time = s.time; this.rng = new Rng(this.seed ^ Math.round(s.time * 60)) }
    this.w = makeWorld(this.open); this.nav = makeWorld('all'); for (const who of ['mother', 'father', 'gran', 'boy', 'aunt', 'uncle'] as Who[]) { const q = SEAT[who], n = new Person(who, q.x, q.z); n.yaw = q.yaw; this.people.push(n) } this.seatAll(true)
    if (s && s.ph !== 'hello') { this.head = this.headGoal = this.bare ? 0 : 1; Object.assign(this.p, STAGE); this.p.yaw = Math.PI; this.enter(s.ph, false) } else { this.p.yaw = 0.2; this.p.pitch = -0.1 }
  }
  save(): Save { return { v: 1, diff: this.diff, seed: this.seed, ph: this.ph, lives: Math.max(1, this.lives - (this.caught > 0 ? 1 : 0)), mood: this.mood, items: this.items.map(i => ({ ...i })), seen: [...this.seen], open: [...this.open], cut: [...this.cut], candle: this.candle, dosed: this.dosed, asleep: this.asleep, bare: this.bare, time: this.time } }
  private scatter() { const used = new Set<string>(); for (const id of Object.keys(spots) as ItemId[]) { const l = this.rng.shuffle(spots[id]), q = l.find(s => ![...used].some(u => { const [a, b] = u.split(' ').map(Number); return hyp(a - s[0], b - s[2]) < 0.2 })) ?? l[0]; used.add(`${q[0]} ${q[2]}`); this.items.push({ id, x: q[0], y: q[1] + floorY(q[0], q[2]), z: q[2], st: 'lie' }) } }
  who(n: Who) { return this.people.find(q => q.who === n)! }
  has(i: ItemId) { return this.items.find(q => q.id === i)!.st === 'have' }
  get lostN() { return this.D.lives - this.lives } get window() { return this.ph[0] === 'w' } get off() { return this.head < 0.5 } get room() { return roomAt(this.p.x, this.p.z).id }
  /** во время торта он стоит в гостиной, до этого на кухне */
  get cakeAt() { return this.ph === 'cake' || this.ph === 'photo' ? CAKE_L : CAKE_K }
  emit(t: string, s?: string, at?: Spot & { y?: number }, n?: number) { this.ev.push({ t, s, x: at?.x, y: at ? at.y ?? floorY(at.x, at.z) + 1.4 : undefined, z: at?.z, n }) }
  private say(s: string, who?: Person | Spot & { y?: number }, every = 0) { if (every) { if ((this.cool[s] ?? -99) > this.time - every) return false; this.cool[s] = this.time } this.emit('say', s, who, 1); return true }
  private msg(s: string, every = 0) { if (every) { const k = 'm' + s; if ((this.cool[k] ?? -99) > this.time - every) return; this.cool[k] = this.time } this.emit('msg', s) }
  love(d: number) { this.mood = Math.max(0, Math.min(1, this.mood + (d < 0 ? d * this.D.drain : d))) }
  /** глухота: стены и голова зайца */
  muff(x: number, z: number) { const wall = this.w.sight(this.p.x, this.p.z, x, z, 1.6) ? 0 : 0.5; return Math.min(1, wall + this.head * 0.38) }
  private set(id: DoorId, on: boolean) { for (const q of this.w.walls) if (q.id === id) q.off = on; this.w.touch() }

  // ---------- программа
  private seatAll(now = false) { for (const n of this.people) { if (n.st === 'sleep') continue; n.st = 'seat'; n.to = null; n.spot = 0; if (now) { const q = SEAT[n.who]; n.x = q.x; n.z = q.z; n.yaw = q.yaw; n.sit = !!q.sit; n.path = []; n.forget() } } if (this.asleep) this.sleepNow() }
  private sleepNow() { const f = this.who('father'); f.st = 'sleep'; f.x = 24.4; f.z = 18.45; f.yaw = Math.PI; f.sit = true }
  private next() { this.enter(ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(this.ph) + 1)]) }
  private enter(ph: Phase, save = true) {
    this.ph = ph; this.wait = 0; this.begun = false; this.cmd = null; this.queue = []; this.pause = 0; this.blind = 0; this.place = -1; this.count = 0; this.check = 0; this.wish = 0; this.last = -1; this.noisy = null; this.dark = ph === 'cake' ? 0.5 : 0; for (const n of this.people) if (n.st === 'gone' || n.st === 'crawl' || n.st === 'wall') n.st = 'seat'
    if (this.window) { this.left = this.D.win[+ph[1] - 1]; this.say('rest', this.who('mother')); for (const n of this.people) if (n.st !== 'sleep' && ROUTE[n.who] && (n.who !== 'boy' || ph !== 'w1')) { n.st = 'route'; n.t = 2 + this.rng.next() * 5; n.at = this.rng.int(ROUTE[n.who].length) } if (ph === 'w1') this.emit('zone', 'Отдых. До жмурок дом почти ваш') } else if (ph !== 'hello') { if (!this.hunt) this.seatAll(); if (ph !== 'photo') this.say('gather', this.who('mother')) }
    if (save) this.emit('save')
  }
  private begin() {
    this.begun = true; const f = (s: Phase) => this.ph === s, boy = this.who('boy'); this.emit('zone', PHASES[this.ph]); this.hint = 0
    if (f('meet')) this.queue = ['wave', 'jump', 'sing', 'still', 'jump']; if (f('cake')) { this.queue = ['sing', 'wave', 'jump', 'still']; this.say('cake', this.who('mother')); this.dark = 0.6; this.pause = 3; if (this.freed) { this.finish('free'); return } } if (f('photo')) { this.queue = ['wave', 'still', 'still']; this.say('photo', this.who('mother')); this.pause = 4 }
    if (f('blind')) { this.say('blind', boy); this.blind = 1; this.catches = 0; this.left = this.diff === 'norm' ? 85 : 60; this.moveLure() }
    if (f('find')) { this.say('find', boy); this.left = 100; this.turnAll(); boy.st = 'gone'; const l = [0, 1, 2, 3, 5, 6, 8]; this.place = l[this.rng.int(l.length)]; boy.x = hides[this.place].in.x; boy.z = hides[this.place].in.z }
    if (f('seek')) { this.say('count', boy); this.left = this.rest || this.D.seek; this.rest = 0; this.count = 16; this.turnAll(); boy.st = 'wall'; this.dark = 1; this.visited.clear() }
  }
  private turnAll() { for (const n of this.people) if (n.st !== 'sleep' && n.who !== 'boy') n.st = 'wall' }
  private moveLure() { const l = ([[10.6, 1.1, 16.5], [17.8, 1.1, 14.9], [11, 1.1, 14], [17.6, 1.1, 19.2], [16.4, 1.1, 14], [12.6, 1.1, 19]] as const).filter(q => hyp(q[0] - this.p.x, q[2] - this.p.z) > 2.6), q = this.rng.pick(l); this.lure = { x: q[0], y: this.catches === 2 ? 2.6 : 1.1, z: q[2] }; this.giggle = 0.8 }
  private ask(g: Gest, trap = false, by: Spot = this.who('boy')) { this.cmd = { g, t: g === 'still' ? 3.6 : this.D.ask, n: g === 'still' ? 3.6 : this.D.ask, trap, moved: 0 }; this.say(g, by) }
  private judge(dt: number, inp: Input) {
    const c = this.cmd; if (!c) return; c.t -= dt; if (hyp(inp.mx, inp.mf) > 0.2) c.moved += dt; const g = this.gest && this.gest.t > 0 ? this.gest.g : null; let r = 0
    if (c.trap) { if (c.t <= 0) this.cmd = null; return }
    if (this.off || this.hid >= 0) { if (c.t <= 0) r = -1 } else if (c.g === 'still') { if (g || c.moved > 0.35 || this.headGoal === 0) r = -1; else if (c.t <= 0) r = 1 } else if (g) r = g === c.g ? 1 : -1; else if (c.t <= 0) r = -1
    if (!r) return; this.cmd = null; this.pause = this.ph === 'cake' ? 1.6 : 2.2; if (r > 0) { this.love(0.07); this.emit('sfx', 'clap', STAGE, 0.7); if (this.rng.next() < 0.5) this.say('good', this.who('mother')) } else { this.love(-0.16); this.emit('sfx', 'sour', undefined, 0.7); this.say('bad', this.who('boy')); if (this.begun && !this.window) this.queue.push(c.g) }
  }
  private program(dt: number, inp: Input) {
    const living = this.room === 'living', boy = this.who('boy')
    if (this.ph === 'hello') { if (this.head > 0.9 && this.hint === 0) { this.hint = 1; this.say('come', this.who('mother')); this.msg('Гостиная слева от прихожей. Через прорези видно мало, вертите головой') } if (living) { if (this.off) { this.msg('Мама закрыла Лёне глаза ладонью. Вернитесь и наденьте голову', 5); return } this.ph = 'meet'; this.enter('meet') } return }
    if (this.window) { this.left -= dt; if (this.left < 20 && this.left + dt >= 20) this.emit('sfx', 'bell', { x: 14, z: 14 }, 0.8); if (this.left <= 0) this.next(); return }
    if (this.hunt) return
    if (!this.begun) { this.wait += dt; if (living && !this.off && this.people.every(n => n.st !== 'seat' || n.who === 'father' || hyp(n.x - SEAT[n.who].x, n.z - SEAT[n.who].z) < 2.5 || this.wait > 6)) { this.begin(); return } if (this.wait > (this.diff === 'norm' ? 25 : 16)) { this.love(-0.035 * dt); this.say('lost', this.who('mother'), 14) } return }
    const list = this.ph === 'meet' || this.ph === 'cake' || this.ph === 'photo'
    if (list) {
      if (!living) { this.love(-0.05 * dt); this.msg('Вас ждут в гостиной', 6) } if (this.wish > 0) { this.wish -= dt; if (this.wish <= 0) { this.wish = 0; this.emit('sfx', 'blow', this.cakeAt, 1); this.next() } return } if (this.cmd || (this.pause -= dt) > 0) return
      const g = this.queue.shift(); if (g) { this.ask(g); return } if (this.ph === 'cake') { this.wish = this.D.dream; this.say('wish', this.who('mother')); return } if (this.ph === 'photo') { this.flash = 1; this.finish('stay'); return } this.next(); return
    }
    this.left -= dt; void inp
    if (this.ph === 'blind') {
      if (!living) { this.love(-0.05 * dt); this.msg('Лёня смеётся в гостиной', 6) } if ((this.giggle -= dt) <= 0) { this.giggle = this.rng.next() < 0.3 ? 3.4 : 2.6; this.rng.next() < 0.35 ? this.say(this.catches === 2 ? 'up' : 'here', this.lure) : this.emit('sfx', 'giggle', this.lure, 1); this.emit('ear', undefined, this.lure) }
      if (hyp(this.lure.x - this.p.x, this.lure.z - this.p.z) < 1.05) { this.catches++; this.emit('sfx', this.catches === 3 ? 'sting' : 'clap', undefined, 0.8); if (this.catches === 3) { this.love(0.12); this.msg('Лапа поймала ботинок. Высоко, под самым потолком'); this.next(); return } this.msg(this.catches === 1 ? 'Поймали за рукав. Рукав выдернули' : 'Поймали за руку. Пальцев больше, чем нужно'); this.moveLure() }
      if (this.left <= 0) { this.love(-0.3); this.say('bad', boy); this.next() } return
    }
    if (this.ph === 'find') { if ((this.giggle -= dt) <= 0) { this.giggle = 7; const d = hyp(boy.x - this.p.x, boy.z - this.p.z), g = this.who('gran'); this.say(d > 9 ? 'cold' : d > 4 ? 'warm' : 'hot', { x: g.x, z: g.z }) } if (this.left <= 0) { this.love(-0.25); boy.st = 'seat'; this.say('bad', boy); this.next() } return }
    if (this.ph === 'seek' && this.left <= 0) { boy.st = 'seat'; this.cmd = null; this.say('give', boy); this.love(0.15); this.next() }
  }

  // ---------- семья
  private noise(r: number, x = this.p.x, z = this.p.z) { const b = this.who('boy'); if (b.st === 'crawl' && !this.bold && hyp(b.x - x, b.z - z) < r) this.noisy = { x, z }; if (r < 6.5) return; for (const n of this.people) if (n.st === 'route' && hyp(n.x - x, n.z - z) < r && this.rng.next() < 0.6) { n.to = { x, z }; n.t = 0 } }
  canSee(n: Person, range = this.D.range) {
    if (this.hid >= 0 || n.st === 'sleep' || n.st === 'gone' || n.st === 'wall' || this.wish > 0 || Math.abs(floorY(n.x, n.z) - floorY(this.p.x, this.p.z)) > 1.6) return false; const dx = this.p.x - n.x, dz = this.p.z - n.z, d = hyp(dx, dz); if (d > range * (this.p.crouch ? 0.7 : 1)) return false
    return (d < 1.1 || (dx * Math.sin(n.yaw) + dz * Math.cos(n.yaw)) / d > 0.3) && this.w.sight(n.x, n.z, this.p.x, this.p.z, this.p.crouch ? 0.95 : 1.4)
  }
  private startHunt(n?: Person) { if (this.hunt || this.ph === 'hello' || (this.ph === 'seek' && this.begun)) return; this.hunt = 0.01; this.lost = 0; this.cmd = null; this.known = { x: this.p.x, z: this.p.z }; for (const q of this.people) if (['mother', 'father', 'gran'].includes(q.who) && q.st !== 'sleep') { q.st = 'chase'; q.sit = false } this.emit('hunt'); this.emit('sfx', 'sting', undefined, 0.9); this.say('off', n ?? this.who('mother')); if (this.seen.has('hunt0')) return; this.seen.add('hunt0'); if (!this.bare) this.msg('Уйдите с глаз и наденьте голову, пока никто не смотрит') }
  private calm() { this.hunt = 0; this.mood = Math.max(this.mood, 0.4); this.emit('calm'); this.say('calm', this.who('mother')); for (const n of this.people) if (n.st === 'chase' || n.st === 'search') { n.st = this.window ? 'route' : 'seat'; n.to = null; n.t = 1; n.spot = 0 } }
  private walk(n: Person, to: Spot, v: number, dt: number) {
    const r = n.go(this.nav, to.x, to.z, v, dt, undefined, s => this.emit('sfx', n.who === 'boy' ? (n.st === 'crawl' ? 'claw' : 'small') : 'shoe', { x: n.x, z: n.z, y: floorY(n.x, n.z) + 0.1 }, Math.min(1, 0.35 + s * 0.16)), n.st === 'crawl' ? 0.55 : 0.75)
    for (const id of ['study', 'pantry', 'hatch', 'back', 'front', 'yard'] as DoorId[]) { const q = DOORS[id]; if (!this.open.has(id) && hyp(q.x - n.x, q.z - n.z) < 1.1) { if (!this.ajar.has(id)) { this.set(id, true); this.emit('door', id, q) } this.ajar.set(id, 1.6) } } return r
  }
  private family(dt: number) {
    for (const [id, t] of this.ajar) { if (t - dt <= 0) { const q = DOORS[id]; if (hyp(q.x - this.p.x, q.z - this.p.z) < 0.9) continue; this.ajar.delete(id); if (!this.open.has(id)) { this.set(id, false); this.emit('door', id, q) } } else this.ajar.set(id, t - dt) }
    this.near = 99; let saw = false; const bad = this.off || this.bare, vis: Person[] = []
    for (const n of this.people) {
      if (n.st === 'sleep' || n.st === 'gone') continue; const d = hyp(n.x - this.p.x, n.z - this.p.z), see = this.ph !== 'hello' && this.canSee(n); if (see) vis.push(n); if (n.st !== 'wall' && n.who !== 'aunt' && n.who !== 'uncle') this.near = Math.min(this.near, d); n.stare = d < 9 && n.st !== 'wall' && (see || this.ph !== 'seek')
      if (n.st === 'seat') { const q = SEAT[n.who]; if (hyp(n.x - q.x, n.z - q.z) > 0.35 && !n.sit) { n.sit = false; if (this.walk(n, q, 1.9 * (this.wait > 8 ? 1.5 : 1), dt) && hyp(n.x - q.x, n.z - q.z) < 1.2) { n.x = q.x; n.z = q.z } } else { n.x = q.x; n.z = q.z; n.speed = 0; n.yaw = turn(n.yaw, q.yaw, dt * 4); n.sit = !!q.sit } }
      else if (n.st === 'wall') { const q = TURNED[n.who]; n.sit = false; if (hyp(n.x - q.x, n.z - q.z) > 0.4) { if (this.walk(n, q, 2.6, dt)) { n.x = q.x; n.z = q.z } } else { n.speed = 0; n.yaw = turn(n.yaw, q.yaw, dt * 5) } }
      else if (n.st === 'route') this.stroll(n, dt, see, d); else if (n.st === 'chase' || n.st === 'search') this.chase(n, dt, see, d); else if (n.st === 'crawl') this.crawl(n, dt, see, d); if (this.caught > 0) return
      if (see && n.st !== 'crawl') { if (bad) { saw = true; if (!this.hunt) { n.spot += dt * (d < 3 ? 1.5 : 1) * (this.ph === 'cake' || this.ph === 'photo' ? 1.6 : 1); if (n.spot > 0.12 && this.quiet <= 0) { this.quiet = 5; this.emit('sfx', 'gasp', n, 0.9); n.who === 'boy' ? this.say('face', n, 25) : this.say('head', n, 25); this.love(-0.05) } if (n.spot > this.D.spot * (this.bare ? 0.6 : 1)) { if (n.who === 'mother' || n.who === 'father' || n.who === 'gran') this.startHunt(n); else { this.love(-0.3 * dt); if (this.mood <= 0) this.startHunt(n); for (const q of this.people) if (q.st === 'route' && q.who !== 'boy') { q.to = { x: this.p.x, z: this.p.z }; q.t = 0 } } } } } else { n.spot = Math.max(0, n.spot - dt * 0.5); this.manners(n, dt, d) } } else n.spot = Math.max(0, n.spot - dt * 0.35)
    }
    if (this.liked) { this.liked = false; this.love(0.008 * dt) } if (this.quiet > 0) this.quiet -= dt; if (this.hunt) { this.hunt += dt; const sp = vis.some(n => n.st === 'chase' || n.st === 'search'); this.lost = sp ? 0 : this.lost + dt; if (sp) this.known = { x: this.p.x, z: this.p.z }; if (!bad && this.lost > 2.5 && this.head > 0.95) this.calm() } else if (this.mood <= 0 && this.ph !== 'hello') { this.startHunt(vis[0]) } void saw
  }
  /** заяц на виду: бегать нельзя, в запретные комнаты нельзя, просьбы выполнять */
  private manners(n: Person, dt: number, d: number) {
    if (this.hunt || this.ph === 'hello') return; const free = this.ph === 'find' && this.begun; if (this.p.running) { this.love(-0.07 * dt); this.msg('Зайки не бегают, когда на них смотрят', 12) } if (this.paw > 0) { this.paw = 0; this.love(-0.16); this.msg('Увидели, что вы что-то спрятали') } if (PRIVATE.has(this.room) && !free && n.who !== 'boy') { this.love(-0.06 * dt); this.say('no', n, 9) } else this.liked = true
    if (this.window && !this.cmd && d < 4.5 && n.who !== 'uncle' && n.who !== 'aunt' && this.head > 0.9 && (this.cool.beg ?? -99) < this.time - (this.diff === 'norm' ? 32 : 22) && !PRIVATE.has(this.room)) { this.cool.beg = this.time; this.ask(this.rng.pick(['wave', 'jump', 'sing', 'still'] as Gest[]), false, n); n.t = 5; n.to = null; n.path = []; n.forget() }
  }
  private stroll(n: Person, dt: number, see: boolean, d: number) {
    n.sit = false; if (this.cmd && !this.cmd.trap && d < 5.5 && see) { n.speed = 0; n.yaw = turn(n.yaw, Math.atan2(this.p.x - n.x, this.p.z - n.z), dt * 5); return }
    if (n.who === 'father' && this.dosed && !this.asleep && this.ph === 'w4') { if (hyp(n.x - 24.4, n.z - 18.3) > 1.15 && !this.walk(n, { x: 25.2, z: 18.6 }, 1.7, dt)) return; n.speed = 0; n.x += (24.4 - n.x) * Math.min(1, dt * 3); n.z += (18.45 - n.z) * Math.min(1, dt * 3); n.yaw = turn(n.yaw, Math.PI, dt * 4); n.sit = true; if (this.sleepy === 0) this.emit('sfx', 'glass', n, 0.8); this.sleepy += dt; if (this.sleepy > 9) { this.asleep = true; this.dosed = false; this.say('yawn', n); this.sleepNow(); this.msg('Где-то в доме захрапел отец') } return }
    if (n.to) { if (this.walk(n, n.to, n.who === 'gran' ? 1.2 : 1.9, dt)) { n.to = null; n.t = 3 } return } if ((n.t -= dt) > 0) { n.speed = 0; if (see) n.yaw = turn(n.yaw, Math.atan2(this.p.x - n.x, this.p.z - n.z), dt * 2.5); else n.yaw += Math.sin(this.time * 0.7 + n.x) * dt * 0.5; return }
    const l = ROUTE[n.who], q = n.who === 'boy' && this.rng.next() < 0.3 ? null : l[n.at]; if (n.who === 'boy' && this.rng.next() < dt * 0.12 && d > 3 && d < 16) { n.to = hyp(this.p.x - 14, this.p.z - 12) < 14 && floorY(this.p.x, this.p.z) === 0 && this.room !== 'garden' ? { x: this.p.x, z: this.p.z } : null; return }
    if (this.walk(n, q ?? l[n.at], n.who === 'gran' ? 0.95 : 1.35, dt)) { n.t = 5 + this.rng.next() * 8; n.at = (n.at + 1 + this.rng.int(l.length - 1)) % l.length }
  }
  private chase(n: Person, dt: number, see: boolean, d: number) {
    n.sit = false; const v = ({ mother: 3.5, father: 3.3, gran: 1.9 } as Record<string, number>)[n.who] * this.D.speed; if (d < 0.95 && (see || d < 0.6) && this.hid < 0) { this.grab(n.who); return } if (this.hid >= 0 && this.lost < 1.2 && d < 2.6) { this.grab(n.who); return }
    if (this.lost < 1.5) { n.st = 'chase'; const s = n.who === 'father' ? 0.8 : 0; this.walk(n, { x: this.p.x + (this.hid < 0 ? this.p.ahead.x * s : 0), z: this.p.z + (this.hid < 0 ? this.p.ahead.z * s : 0) }, v, dt); return }
    n.st = 'search'; if (!n.to || (n.t -= dt) <= 0 || n.path.length === 0) { const a = this.rng.next() * 6.3, r = 1 + this.rng.next() * Math.min(7, this.lost); let q = { x: this.known.x + Math.cos(a) * r, z: this.known.z + Math.sin(a) * r }; if (this.bare && this.rng.next() < 0.3) q = { x: this.p.x, z: this.p.z }; const k = this.nav.snap(q.x, q.z, 1); if (k >= 0) n.to = this.nav.at(k); n.t = 4; if (this.rng.next() < 0.3) this.say('lost', n, 9) } if (n.to) this.walk(n, n.to, v * 0.62, dt)
  }
  /** Лёня водит: на четвереньках от тайника к тайнику */
  private crawl(n: Person, dt: number, see: boolean, d: number) {
    n.sit = false; const range = this.off ? 9.5 : 6, V = this.diff === 'norm' ? 3.15 : 3.5; if (see && d < range * (this.p.crouch ? 0.7 : 1)) { n.spot += dt * (d < 3 ? 2.4 : 1); if (n.spot > 0.55 && !this.bold) { this.emit('sfx', 'shriek', n, 1); this.check = 0; this.cmd = null } if (n.spot > 0.55) this.bold = 3.2 } else n.spot = Math.max(0, n.spot - dt * 0.4)
    if (this.bold > 0) { this.bold = Math.max(0, this.bold - dt); if (d < 0.9 && this.hid < 0) { this.grab('boy'); return } if (this.hid >= 0) { if (this.bold > 2.2 && d < 4) { this.grab('boy'); return } if (this.bold < 2) this.bold = 0 } this.walk(n, { x: this.p.x, z: this.p.z }, V, dt); if (!this.bold) { n.to = null; this.last = -1 } return }
    if (this.check > 0) { this.check -= dt; n.speed = 0; const h = hides[this.last], mine = this.hid === this.last; n.yaw = turn(n.yaw, Math.atan2(h.in.x - n.x, h.in.z - n.z), dt * 6)
      if (mine) { const doll = h.id === 'suit' && !this.off, again = (this.visited.get(this.last) ?? 0) > 1 && !doll; if (this.gest || this.moved > 0.25 || this.headGoal !== (this.off ? 0 : 1)) { this.grab('boy'); return } if (!doll && !this.off && this.check < 2.2) { this.say('q1', n); this.grab('boy'); return } if (h.id === 'suit' && this.off && this.check < 2.2) { this.grab('boy'); return } if (again && this.check < 0.9) { this.grab('boy'); return } if (this.check <= 0 && doll) this.say('doll', n) }
      if (this.check <= 0) { this.cmd = null; this.check = 0; n.to = null } return }
    if (this.noisy) { n.to = this.noisy; this.noisy = null; this.last = -1 } if (!n.to) { const l = hides.map((_, i) => i).filter(i => i !== this.last && (i !== 7 || this.open.has('pantry') || this.open.has('hatch')) && (i !== 9 || floorY(this.p.x, this.p.z) < -1)), me = roomAt(this.p.x, this.p.z); let q = this.rng.pick(l); if (this.rng.next() < this.D.nose) { const near = l.filter(i => hyp(hides[i].at.x - this.p.x, hides[i].at.z - this.p.z) < 5.5); if (near.length) q = this.rng.pick(near) } if (['garden', 'archive', 'feast', 'exit', 'stairs', 'boiler'].includes(me.id) && this.hid < 0) { n.to = { x: this.p.x, z: this.p.z }; this.last = -1; this.msg('Лёня услышал через пол, куда вы ушли', 20) } else { this.last = q; n.to = hides[q].at } }
    if (this.walk(n, n.to!, this.diff === 'norm' ? 2.5 : 2.8, dt)) { if (this.last < 0) { n.to = null; n.t = 1; return } this.check = 4; this.moved = 0; this.visited.set(this.last, (this.visited.get(this.last) ?? 0) + 1); this.emit('sfx', 'sniff', n, 1); if (this.hid === this.last || this.rng.next() < 0.5) { if (this.rng.next() < 0.6) this.ask(this.rng.pick(['wave', 'jump', 'sing'] as Gest[]), true, n); else this.say(this.rng.pick(['q0', 'q2']), n) } }
  }
  /** залез в тайник: повернуть и взгляд игрока */ private turnTo: number | null = null; private moved = 0; /** сколько осталось искать после поимки в прятках */ private rest = 0; private liked = false
  private grab(who: Who) { if (this.caught || this.end) return; this.caught = 0.001; this.by = who; this.cmd = null; this.emit('catch', who) }
  private wakeUp() {
    this.lives--; this.caught = 0; if (this.lives <= 0) { this.finish('stay'); return } const seek = this.ph === 'seek', was = this.ph; this.hunt = 0; this.bold = 0; this.hid = -1; this.mood = 0.55; this.fog = 0.1; if (this.bare) { this.bare = false; this.who('father').st = 'seat'; this.asleep = false } this.head = this.headGoal = 1; Object.assign(this.p, { ...STAGE, yaw: Math.PI, pitch: 0, run: 1, tired: false, crouch: false }); this.seatAll(true); const l = this.left
    this.enter(was, false); if (seek) { this.rest = Math.max(this.diff === 'norm' ? 60 : 80, l); this.msg('Не считается. Прячься ещё раз') } if (this.window) this.left = Math.max(45, l); this.emit('wake'); this.ev.push({ t: 'card', s: 'Подшили', sub: SEWN, n: 4 }); this.say('wake', this.who('mother')); this.emit('save')
  }
  private finish(e: End) { if (this.end) return; this.end = e; this.emit('end', e) }

  // ---------- игрок
  press(id: string) {
    if (this.caught || this.end) return
    if (id === 'head') { if (this.bare) { this.msg('Костюм остался на отце'); return } if (this.blind) { this.msg('Повязку завязали на затылке, лапой не достать', 4); return } this.headGoal = this.headGoal ? 0 : 1; this.emit('sfx', this.headGoal ? 'headon' : 'headoff', undefined, 0.8); this.noise(3); return }
    if (this.gest || this.head < 0.9 || this.bare) { if (this.off && !this.bare) this.msg('Сначала наденьте голову', 3); if (this.hid >= 0 && this.check > 0) this.moved = 1; return } const g = id as Gest; if (!['wave', 'jump', 'sing'].includes(g)) return
    this.gest = { g, t: g === 'sing' ? 1.8 : 0.95 }; if (g === 'jump') { this.fog = Math.min(1, this.fog + 0.05); this.emit('sfx', 'jump', undefined, 0.8); this.noise(6) } if (g === 'sing') { this.fog = Math.min(1, this.fog + 0.05); this.emit('sfx', 'hum', undefined, 0.8); this.noise(8) } if (g === 'wave') { this.emit('sfx', 'rustle0', undefined, 0.6); this.noise(2) }
  }
  private hot(): (Hot & { t: Target })[] {
    const o: (Hot & { t: Target })[] = [], off = this.off || this.bare, add = (k: Hot['k'], i: number, x: number, y: number, z: number, label: string, ok = true, hold = false, r = 0.16) => { if (Math.abs(x - this.p.x) < 2.6 && Math.abs(z - this.p.z) < 2.6) o.push({ k, i, x, y, z, r, t: { label, ok, hold } }) }
    if (this.hid >= 0) { add('out', 0, this.p.x + this.p.ahead.x, this.p.eye + floorY(this.p.x, this.p.z), this.p.z + this.p.ahead.z, 'Вылезти', true, false, 3); return o }
    this.items.forEach((i, k) => { if (i.st === 'lie') add('item', k, i.x, i.y + 0.05, i.z, off ? NAMES[i.id] : 'Что-то мелкое. Через прорези не разобрать', off, off && this.lostN > 0) }); notesAt.forEach(([x, y, z], i) => { if (i !== 9 || !this.items.some(q => q.st === 'lie' && hyp(q.x - x, q.z - z) < 0.2)) add('note', i, x, y + floorY(x, z), z, off ? notes[i].title : 'Буквы расплываются. Снимите голову', off, false, i === 2 || i === 10 ? 0.35 : 0.14) })
    for (const id of Object.keys(DOORS) as DoorId[]) { if (this.open.has(id) || this.ajar.has(id)) continue; const q = DOORS[id], i = Object.keys(DOORS).indexOf(id), key: ItemId | null = id === 'study' || id === 'pantry' ? id : id === 'gate' ? 'gate' : null; let l = DOOR[id], ok = true
      if (id === 'front') { ok = this.bare; l = ok ? 'Открыть папиным ключом и уйти' : 'Заперто. Ключ отец носит при себе' } else if (id === 'hatch' && this.p.x < 17) { ok = false; l = 'Дверца для белья. Закрыта с той стороны' } else if (id === 'yard' && this.p.z > 25) { ok = false; l = 'Люк закрыт изнутри' } else if (key && !this.has(key)) { ok = false; l += id === 'gate' ? '. Нужен пульт' : '. Заперто' } else if (key && !off) { ok = false; l += '. Лапой не попасть, снимите голову' } else l += ': открыть'; add('door', i, q.x, q.y, q.z, l, ok, false, id === 'gate' ? 1.4 : 0.4) }
    hides.forEach((h, i) => { if (this.ph === 'blind' || (h.id === 'suit' && this.freed)) return; const find = this.ph === 'find' && this.begun && i !== 7 && i !== 9; const q = hideAt(h); add('hide', i, q.x, q.y, q.z, find ? `Заглянуть: ${h.name.toLowerCase()}` : `Спрятаться: ${h.name.toLowerCase()}`, true, false, 0.35) })
    suits.forEach((s, i) => { if (!this.cut.has(s.id)) add('suit', i, s.x, 1.05, s.z, !off ? 'Костюм на крюке' : this.has('shears') ? `${SUIT[s.id]}: распороть спину` : `${SUIT[s.id]}. Спина зашита`, off && this.has('shears'), true, 0.3) })
    { const ok = off && this.has('car') && this.open.has('gate'); add('car', 0, CAR.x, CAR.y, CAR.z, !this.has('car') ? 'Ваш фургон. Ключи забрал отец' : !this.open.has('gate') ? 'Ворота закрыты' : off ? 'Завести и уехать' : 'В голове за руль не сесть', ok, true, 0.6) }
    { const c = this.cakeAt; if (this.wish > 0) add('cake', 0, c.x, 1.05, c.z, off ? 'Задуть свечи' : 'Через голову не задуть', off, true, 0.5); else if (this.ph !== 'cake' && this.ph !== 'photo') add('cake', 1, c.x, 0.98, c.z, this.candle ? 'Торт. Огарок стоит между свечами' : this.has('candle') ? (off ? 'Торт: воткнуть огарок' : 'Снимите голову, иначе сломаете') : 'Торт, шесть свечей', off && this.has('candle') && !this.candle, false, 0.25) }
    if (!this.dosed && !this.asleep) add('glass', 0, GLASS.x, GLASS.y, GLASS.z, this.has('drops') ? (off ? 'Папин коньяк: накапать' : 'Снимите голову, прольёте') : 'Папин коньяк', off && this.has('drops'), false, 0.1)
    if (this.asleep && !this.bare) { const f = this.who('father'); add('father', 0, f.x, 1.05, f.z, off ? 'Надеть на него костюм зайца' : 'Отец спит. Снимите голову', off, true, 0.4) } return o
  }
  get freed() { return this.cut.size === suits.length }
  private target() { return this.caught || this.end ? null : aim(this.p, this.hot(), this.hid >= 0 ? null : this.w, 2, floorY(this.p.x, this.p.z)) }
  look(): Target | null { return this.blind ? null : this.target()?.t ?? null }
  act(): Read | void {
    const h = this.blind ? null : this.target(); if (!h) return; if (!h.t.ok) { this.emit('sfx', 'nope', undefined, 0.5); return } if (h.t.hold) return
    if (h.k === 'item') this.take(h.i); else if (h.k === 'note') { this.seen.add('n' + h.i); this.emit('sfx', 'paper', undefined, 0.6); if (h.i === 6) this.say('bear1', suits[1], 40); return notes[h.i] } else if (h.k === 'door') this.unlock(Object.keys(DOORS)[h.i] as DoorId); else if (h.k === 'hide') this.climb(h.i); else if (h.k === 'out') { const q = hides[this.hid].at; this.hid = -1; this.p.x = q.x; this.p.z = q.z; this.emit('sfx', 'rustle1', undefined, 0.6); this.noise(3) }
    else if (h.k === 'cake') { this.use('candle'); this.candle = true; this.emit('sfx', 'pick', undefined, 0.7); this.msg('Седьмая. Стоит криво, но стоит') } else if (h.k === 'glass') { this.use('drops'); this.dosed = true; this.sleepy = 0; this.emit('sfx', 'drip', undefined, 0.8); this.msg('Тридцать капель. Он пьёт поздно, после пряток') }
  }
  private use(id: ItemId) { this.items.find(q => q.id === id)!.st = 'used' }
  private take(i: number) { const q = this.items[i]; q.st = 'have'; this.paw = 2; this.emit('sfx', 'pick', undefined, 0.7); this.msg(`${NAMES[q.id]}: в карман на пузе`) }
  private unlock(id: DoorId) { this.open.add(id); this.set(id, true); this.emit('door', id, DOORS[id]); this.noise(id === 'gate' ? 12 : 5); if (id === 'study' || id === 'pantry' || id === 'gate') this.use(id) }
  private climb(i: number) {
    if (this.ph === 'find' && this.begun && i !== 7 && i !== 9) { this.emit('sfx', 'creak', hides[i].in, 0.8); if (i !== this.place) { this.msg(this.rng.pick(['Пусто', 'Никого', 'Здесь его нет'])); return } const b = this.who('boy'); b.st = 'seat'; b.x = hides[i].at.x; b.z = hides[i].at.z; this.emit('sfx', 'sting', undefined, 0.6); this.say('found', b); this.love(0.2); this.next(); return }
    this.hid = i; const h = hides[i]; this.p.x = h.in.x; this.p.z = h.in.z; this.p.yaw = h.yaw; this.p.pitch = 0; this.turnTo = h.yaw; this.emit('sfx', 'rustle1', undefined, 0.8); this.noise(3)
    if (h.id === 'suit' && !this.bearHelped && !this.cut.has('bear') && (this.hunt || this.who('boy').st === 'crawl')) { this.bearHelped = true; this.say('bear2', suits[1]); this.known = { x: 24, z: 12 }; this.lost = Math.max(this.lost, 2); this.noisy = { x: 6.5, z: 9.6 }; this.emit('sfx', 'thud', { x: 24, z: 9 }, 1); for (const n of this.people) if (n.st === 'chase') { n.st = 'search'; n.to = null } }
  }
  private holding(dt: number, use: boolean) {
    const h = use ? this.target() : null, key = h && h.t.ok && h.t.hold ? h.k + h.i : ''; if (!key || key !== this.held) { this.held = key; this.hold = 0; if (!key) return } const slow = this.lostN > 0 ? 1.35 : 1, T = ({ item: 0.9, suit: 3.6, car: this.diff === 'norm' ? 6 : 10, cake: 2.4, father: 6 } as Record<string, number>)[h!.k] * slow, was = this.hold; this.hold += dt / T; const tick = (n: number) => Math.floor(this.hold * n) !== Math.floor(was * n)
    if (h!.k === 'suit' && tick(5)) { this.emit('sfx', 'cut', undefined, 0.8); this.noise(3.5) } if (h!.k === 'car' && tick(3)) { this.emit('sfx', 'engine', CAR, 0.9); this.noise(14); if (!this.hunt) this.startHunt() } if (h!.k === 'father' && tick(5)) { this.emit('sfx', 'rustle1', undefined, 0.7); this.noise(3) } if (h!.k === 'cake' && was === 0) this.emit('sfx', 'inhale', undefined, 0.8)
    if (this.hold < 1) return; this.hold = 0; this.held = ''
    if (h!.k === 'item') this.take(h!.i); else if (h!.k === 'car') this.finish('car'); else if (h!.k === 'suit') { const s = suits[h!.i]; this.cut.add(s.id); this.emit('sfx', 'gaspout', s, 0.9); this.emit('cut', s.id); this.msg(this.freed ? 'Все четыре шва разошлись. «Когда погасят свет», сказал кто-то за спиной' : `Шов разошёлся. Осталось ${suits.length - this.cut.size}`); if (this.freed) this.say('free', suits[1]) }
    else if (h!.k === 'cake') { this.emit('sfx', 'blow', this.cakeAt, 1); if (this.candle) this.finish('candles'); else { this.wish = 0; this.msg('Шесть свечей погасли и зажглись сами. Это не те свечи'); this.queue = []; this.startHunt() } } else if (h!.k === 'father') { this.bare = true; this.head = this.headGoal = 0; this.emit('dress'); this.msg('Заяц спит за столом. В его пиджаке лежал ключ от входной двери') }
  }
  step(dt: number, inp: Input) {
    if (this.end) return; this.time += dt; if (this.turnTo !== null) { inp.yaw = this.turnTo; inp.pitch = 0; this.turnTo = null } if (this.caught > 0) { this.caught += dt; if (this.caught > 2.7) this.wakeUp(); return }
    const goal = this.bare ? 0 : this.headGoal, T = (goal ? 0.7 : 0.9) * (this.lostN > 0 ? 1.4 : 1), was = this.head; this.head += Math.sign(goal - this.head) * Math.min(Math.abs(goal - this.head), dt / T); if (was >= 0.5 && this.head < 0.5) this.emit('bare'); this.fog = Math.max(0, Math.min(1, this.fog + (this.head > 0.5 ? dt / 95 * (this.p.running ? 2.4 : this.p.moving ? 1.15 : 0.85) : -dt / 5)))
    if (this.fog > 0.97) this.msg('Стекло запотело. Снимите голову там, где никого нет, и отдышитесь', 14); if (this.gest && (this.gest.t -= dt) <= 0) this.gest = null; if (this.paw > 0) this.paw -= dt; this.flash = Math.max(0, this.flash - dt)
    if (this.hid >= 0) { this.p.yaw = inp.yaw; this.p.pitch = inp.pitch; this.p.moving = false; this.p.speed = 0; this.p.run = Math.min(1, this.p.run + dt / 7); this.p.eye += ((hides[this.hid].low ? 0.5 : 1.5) - this.p.eye) * Math.min(1, dt * 8); if (hyp(inp.mx, inp.mf) > 0.2) this.moved += dt }
    else { const i2 = this.fog > 0.97 && inp.run ? { ...inp, run: false } : inp; this.p.move(dt, i2, this.w, n => { this.emit('step', this.room === 'garden' || this.room === 'exit' ? 'grass' : 'paws', undefined, n); if (!this.bare) this.emit('sfx', 'rustle' + this.rng.int(3), undefined, 0.12 + n * 0.32 * (0.5 + this.head * 0.5)); this.noise(({ 0.3: 1.6, 0.6: 4.4, 1: 9 } as Record<number, number>)[n] * (this.head > 0.5 ? LAMP : 1)) }, this.blind ? 0.62 : this.gest?.g === 'jump' ? 0.4 : 1) }
    const b = this.who('boy'); if (this.ph === 'seek' && this.begun && this.count > 0) { this.count -= dt; b.speed = 0; if (this.count <= 0) { b.st = 'crawl'; b.to = null; b.spot = 0; this.emit('sfx', 'crack', b, 1); this.emit('zone', 'Он идёт искать') } }
    this.judge(dt, inp); this.program(dt, inp); if (this.end) return; this.family(dt); if (this.caught) return; this.holding(dt, inp.use)
    if (!this.cut.has('clown') && this.room === 'pantry' && this.off && hyp(this.p.x - suits[2].x, this.p.z - suits[2].z) < 1.7 && this.p.moving && (this.honk -= dt) <= 0) { this.honk = 7; this.emit('sfx', 'honk', suits[2], 1); this.noise(9, suits[2].x, suits[2].z); this.msg('Клоун хихикнул. Возле него лучше не топтаться', 60) }
    if (this.bare && this.room === 'garden') { this.finish('father'); return }
  }
}
