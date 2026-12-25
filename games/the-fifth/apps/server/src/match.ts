/** Матч целиком: время, движение, действия, ранения, выходы, Двойник. Сеть сюда не заходит: команды приходят методами, наружу отдаёт снимки view.ts */
import { ACT, ANCHOR, CHECK, FEAR, FIRE, GATE, GHOST, ITEM, LAIR, MAP, MONSTER, NET, NOISE, PHRASE, SKILL, SPAWN, SURVIVOR, TIME, VISION, WORK_SCALE, houseAt, inside, lights, pick, ray, reaches, resolve, rng, sees, seesBody, slide, surfaceAt, type Doors, type Fate, type Fx, type Input, type Look, type Option, type Pose, type Results, type Rng, type Sound, type Steps } from '@fifth/shared/index'
import type { Hero, ItemKind } from '@fifth/content/index'
import { dry, layout, type Layout } from './layout'

export type Player = { key: string, name: string, hero: Hero, acc: number, monster: boolean }
type Snapshot = { look: Look, name: string, item: ItemKind | '', torch: 0 | 1 }
type Action = { kind: string, id: string, t: number, d: number, q: number, held: number, moved: number }
export type Mon = { state: 'true' | 'sampling' | 'disguised' | 'revealing' | 'recovery', dir: 'in' | 'out', t: number, target: number, snap: Snapshot | null, keep: number, mask: Snapshot | null, left: number, cd: number, dash: number, dashT: number, dashA: number, stun: number, wind: number, rec: number, hitLock: number, together: number, sabbed: boolean, no: string }
export type Haunt = { kind: 'steps' | 'shape' | 'chase' | 'friend', x: number, z: number, a: number, t: number, look: Look, name: string, vid: number }
export type Actor = {
  id: number, key: string, name: string, hero: Hero, acc: number, monster: boolean, bot: Script | null, on: boolean, off: number
  x: number, z: number, a: number, vx: number, vz: number, q: number, queue: Input[], cur: Input | null, quiet: number, budget: number, speed: number
  st: 'ok' | 'hurt' | 'down' | 'dead' | 'out' | 'gone', sta: number, rest: number, tired: boolean, fear: number, slots: [ItemKind | '', ItemKind | ''], sel: number, torch: 0 | 1, cell: number
  act: Action | null, denied: string, vault: { t: number, d: number, x0: number, z0: number, x1: number, z1: number } | null, vaults: number[], shield: number, boost: number, skillCd: number, skillT: number, bleed: number, selfUp: boolean, drip: number, stride: number
  hide: number, seat: '' | 'car' | 'boat', phraseCd: number, workBeat: number, mirror: number, scream: number, chase: number, haunt: Haunt | null, nextHaunt: number, fate: Fate | '', via: string, at: number, pose: Pose, poseT: number
  mon: Mon | null, ghost: { e: number, wait: number, mode: number, bx: number, bz: number } | null, lit: boolean
}
export type Script = { route: [number, number][], i: number, wait: number, work?: string, go: boolean, mask?: boolean }
export type Item = { id: number, kind: ItemKind, x: number, z: number }
export type Noise = { e: number, k: string, x: number, z: number, r: number, src: number, only?: number }
export type Say = { src: number, n: number, x: number, z: number }
const NORMAL = new Set(['ok', 'hurt'])
/** Действия по нажатию, удерживать не нужно. */
const TAP = new Set(['open', 'close', 'pick', 'hide', 'unhide', 'lamp', 'keypad', 'gblink', 'gknock', 'gradio', 'fakepick'])
const LONG = new Set(['crank', 'battery', 'motor', 'lever'])
const TEAM = new Set(['fuse', 'crank', 'lever', 'battery', 'fuelCar', 'keys', 'carStart', 'motor', 'chain', 'fuelBoat', 'boatStart'])
const NEED: Record<string, ItemKind> = { fuse: 'fuse', battery: 'battery', fuelCar: 'fuel', keys: 'keys', motor: 'motor', chain: 'cutter', fuelBoat: 'fuel' }
const LEN: Record<string, number> = { fuse: ACT.fuse, crank: ACT.crank, lever: ACT.lever, battery: ACT.battery, fuelCar: ACT.fuel, keys: ACT.keys, carStart: ACT.carStart, motor: ACT.motor, chain: ACT.chain, fuelBoat: ACT.fuel, boatStart: ACT.boatStart }
const dist = (a: { x: number, z: number }, b: { x: number, z: number }) => Math.hypot(a.x - b.x, a.z - b.z)
export const turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
/** Угол взгляда: 0 на юг (+Z), растёт к востоку (+X). */
export const angle = (dx: number, dz: number) => Math.atan2(dx, dz)

export class Match {
  readonly r: Rng; readonly layout: Layout; actors: Actor[] = []; time = 0; left = TIME.match; ended = false; results: Results | null = null
  open: boolean[] = MAP.doors.map(d => d.open); bars: number[] = MAP.doors.map(d => d.barricade ? 1 : 0); barred: boolean[] = MAP.doors.map(() => false); boxes: boolean[] = MAP.boxes.map(() => false)
  items: Item[] = []; steps: Steps = { fuse: 0, crank: 0, code: '', gate: 0, battery: 0, fuelCar: 0, keys: 0, car: 0, motor: 0, chain: 0, fuelBoat: 0, boat: 0, carSeats: 0, boatSeats: 0, out: 0 }
  readonly code: string; codeOk = false; progress: Record<string, number> = {}; leave = { car: 0, boat: 0 }; lamps = CHECK.map(() => ({ on: 0, cd: 0 })); dark: number[] = MAP.buildings.map(() => 0); sab = 0; powered = false
  fx: (Fx & { until: number })[] = []; noises: Noise[] = []; says: Say[] = []; readonly n: number; readonly duel: boolean; private e = 1; private fearT = 0; private keyWait = 0
  readonly doors: Doors = { open: i => this.open[i]!, gate: false }

  constructor(readonly seed: number, players: Player[], readonly training = false) {
    this.r = rng(seed); this.layout = layout(seed); this.code = String(1000 + Math.floor(this.r() * 9000)); let i = 0
    const lair = pick(this.r, LAIR); for (const p of players) { const s = p.monster ? lair : SPAWN[i++ % SPAWN.length]!; this.add(p, s.x, s.z) }
    this.n = this.actors.filter(a => !a.monster).length; this.duel = this.n === 1 && !training
  }
  add(p: Player, x: number, z: number): Actor {
    const a: Actor = { id: this.actors.length + 1, ...p, bot: null, on: true, off: 0, x, z, a: 0, vx: 0, vz: 0, q: 0, queue: [], cur: null, quiet: 0, budget: 1, speed: 0, st: 'ok', sta: SURVIVOR.stamina, rest: 9, tired: false, fear: 0, slots: ['', ''], sel: 0, torch: 0, cell: ITEM.torchLife, act: null, denied: '', vault: null, vaults: [], shield: 0, boost: 0, skillCd: 0, skillT: 0, bleed: 0, selfUp: true, drip: 0, stride: 0, hide: -1, seat: '', phraseCd: 0, workBeat: 0, mirror: 0, scream: 0, chase: 0, haunt: null, nextHaunt: 20, fate: '', via: '', at: 0, pose: 'idle', poseT: 0, ghost: null, lit: false,
      mon: p.monster ? { state: 'true', dir: 'in', t: 0, target: 0, snap: null, keep: 0, mask: null, left: 0, cd: 0, dash: TIME.graceNoAttack + (this.duel ? 0 : 4), dashT: 0, dashA: 0, stun: 0, wind: 0, rec: 0, hitLock: 0, together: 0, sabbed: false, no: '' } : null }
    this.actors.push(a); return a
  }
  by(key: string) { return this.actors.find(a => a.key === key) }
  get humans() { return this.actors.filter(a => !a.monster) }
  get monster() { return this.actors.find(a => a.monster) }
  up(a: Actor) { return NORMAL.has(a.st) }
  masked(a: Actor) { return a.mon?.state === 'disguised' }
  /** Чем фигура выглядит сейчас. */
  look(a: Actor): { l: Look, n: string, k: ItemKind | '', t: 0 | 1 } {
    const m = a.mon; if (!m) return { l: { h: a.hero, c: a.acc, w: a.st === 'ok' ? 0 : 1 }, n: a.name, k: a.slots[a.sel as 0 | 1], t: a.torch && a.cell > 0 ? 1 : 0 }
    const half = m.state === 'revealing' && (m.dir === 'in' ? m.t > MONSTER.mask / 2 : m.t < MONSTER.reveal / 2)
    return m.mask && (m.state === 'disguised' || half) ? { l: m.mask.look, n: m.mask.name, k: m.mask.item, t: a.torch } : { l: { h: 'monster', c: 0, w: 0 }, n: '', k: '', t: 0 }
  }
  noise(k: string, x: number, z: number, r: number, src = 0, only?: number) { this.noises.push({ e: this.e++, k, x, z, r, src, only }) }
  effect(k: Fx['k'], x: number, z: number, life: number, o: Partial<Fx> = {}) { this.fx.push({ e: this.e++, k, x, z, l: life, until: this.time + life, ...o }) }

  // ---- команды клиентов ----
  input(key: string, i: Input) { const a = this.by(key); if (!a) return; const last = a.queue.at(-1)?.q ?? a.q; if (i.q <= last) return; a.queue.push(i); if (a.queue.length > NET.inputQueue) a.queue.shift(); a.quiet = 0 }
  halt(key: string) { const a = this.by(key); if (a) { a.queue = []; a.cur = null; this.cancel(a); if (a.mon?.state === 'sampling') this.unsample(a) } }
  begin(key: string, q: number, kind: string, id: string): string {
    const a = this.by(key); if (!a || this.ended) return 'state'; if (a.act?.q === q) return ''
    const o = this.options(a).find(v => v.kind === kind && v.id === id); if (!o) return 'far'; if (o.no) return o.no; this.cancel(a); a.act = { kind, id, t: 0, d: o.d, q, held: 0, moved: 0 }; return ''
  }
  hold(key: string, q: number) { const a = this.by(key); if (a?.act?.q === q) a.act.held = 0 }
  release(key: string) { const a = this.by(key); if (a?.act && !TAP.has(a.act.kind)) this.cancel(a) }
  cancel(a: Actor) { const c = a.act; if (!c) return; a.act = null; if (LONG.has(c.kind) && !this.workers(c.kind).length) this.progress[c.kind] = Math.floor((this.progress[c.kind] ?? 0) * 4 + 1e-6) / 4; else if (TEAM.has(c.kind) && !this.workers(c.kind).length) delete this.progress[c.kind]; if (a.mon) a.mon.together = 0; if (c.kind === 'crank') this.steps.crank = this.progress.crank ?? 0 }
  workers(kind: string) { return this.actors.filter(a => a.act?.kind === kind) }

  /** Всё, что можно сделать рядом, по убыванию важности. */
  options(a: Actor): Option[] {
    const out: { o: Option, s: number }[] = [], s = this.steps, m = a.mon, mask = this.masked(a)
    if (a.ghost) return this.ghostOptions(a); if (a.st === 'down') return a.selfUp ? [{ kind: 'self', id: 'me', d: SURVIVOR.selfRevive }] : []
    if (!this.up(a) || a.vault || (m && !mask && (m.state !== 'true' || m.stun > 0))) return []; if (a.hide >= 0) return [{ kind: 'unhide', id: 'h' + a.hide, d: ACT.locker }]; if (a.seat) return [{ kind: 'unboard', id: a.seat, d: ACT.board }]
    const add = (kind: string, id: string, d: number, x: number, z: number, pr: number, no = '', reach = ACT.reach, skip = -1) => { const q = Math.hypot(x - a.x, z - a.z); if (q > reach) return; if (skip >= 0 ? !sees(a.x, a.z, x, z, this.doors, skip) : !reaches(a.x, a.z, x, z, this.doors)) return; out.push({ o: { kind, id, d, ...(no ? { no } : {}) }, s: pr + q + (q > 0.5 ? 0.35 * turn(a.a, angle(x - a.x, z - a.z)) : 0) + (no ? 3 : 0) }) }
    const has = (k: ItemKind) => a.slots.includes(k), k = WORK_SCALE[this.n] ?? 1
    const work = (kind: string, id: string, x: number, z: number, ready = true, why = '') => { const w = this.workers(kind).filter(v => v !== a), item = NEED[kind]; add(kind, id, LEN[kind]! * k, x, z, 0.2, !ready ? why : w.length >= 2 ? 'busy' : item && !has(item) && !w.length ? 'need:' + item : '') }
    if (!m) for (const b of this.actors) { if (b === a || b.mon && !this.masked(b)) continue; const L = this.look(b); if (b.st === 'down') add('revive', 'e' + b.id, SURVIVOR.revive, b.x, b.z, -3); else if (this.up(b) && b.hide < 0 && L.l.w && has('bandage')) add('bandage', 'e' + b.id, ACT.heal, b.x, b.z, -1) }
    MAP.doors.forEach(d => {
      const near = d.axis === 'x' ? { x: Math.max(d.x0, Math.min(d.x1, a.x)), z: d.z } : { x: d.x, z: Math.max(d.z0, Math.min(d.z1, a.z)) }, id = 'd' + d.id, go = (kind: string, t: number, pr: number, no = '') => add(kind, id, t, near.x, near.z, pr, no, 1.45, d.id)
      if (this.barred[d.id]) return m && !mask ? go('bash', ACT.breakBarricade, 0) : go('unbar', ACT.barricade, 0.5)
      go(this.open[d.id] ? 'close' : 'open', this.open[d.id] ? ACT.doorClose : ACT.doorOpen, 0.55); if (this.bars[d.id] && !m) go('bar', ACT.barricade, 1.6)
    })
    if (m && !mask) { MAP.lockers.forEach(l => add('peek', 'h' + l.id, ACT.checkLocker, l.x, l.z, 0.2, this.time < TIME.graceNoAttack ? 'grace' : '')); return out.sort((p, q) => p.s - q.s).map(v => v.o) }
    CHECK.forEach((c, i) => add('lamp', 'l' + i, ACT.lamp, c.x, c.z + 0.35, 0.35, this.lamps[i]!.cd > 0 ? 'cooling' : ''))
    const P = ANCHOR.panel; if (!s.fuse) { if (m) add('fake', 'panel', 30, P.x, P.z, 0.2); else work('fuse', 'panel', P.x, P.z) } else if (s.crank < 1) work('crank', 'panel', P.x, P.z)
    if (m) { // под маской можно только изображать
      const fake = (id: string, x: number, z: number) => add('fake', id, 30, x, z, 0.25)
      fake('car', Math.max(33, Math.min(37, a.x)), a.z > 26 ? 27.1 : 24.9); fake('boat', ANCHOR.boat.x, ANCHOR.boat.z); fake('chain', ANCHOR.chain.x, ANCHOR.chain.z); fake('lever', ANCHOR.lever.x, ANCHOR.lever.z); MAP.boxes.forEach(b => { if (!this.boxes[b.id]) add('fake', 'b' + b.id, 30, b.x, b.z, 0.6) }); this.items.forEach(i => add('fakepick', 'i' + i.id, 0.4, i.x, i.z, 0.5))
      return out.sort((p, q) => p.s - q.s).map(v => v.o)
    }
    if (s.gate < 2) { const kp = ANCHOR.keypad, lv = ANCHOR.lever; if (!this.codeOk) add('keypad', 'keypad', 0.1, kp.x, kp.z, 0.2, s.crank < 1 ? 'power' : !s.code ? 'note' : this.keyWait > 0 ? 'cooling' : ''); work('lever', 'lever', lv.x, lv.z, this.codeOk, s.crank < 1 ? 'power' : 'code') }
    if (s.car < 3) { const x = Math.max(32.9, Math.min(37.1, a.x)), z = a.z > 26 ? 27.2 : 24.8; if (!s.car) { const list = ([['battery', s.battery], ['fuelCar', s.fuelCar], ['keys', s.keys]] as const).filter(v => !v[1]).map(v => v[0]), can = list.filter(v => has(NEED[v]!) || this.workers(v).some(w => w !== a)); if (can.length) can.forEach(v => work(v, 'car', x, z)); else add('car', 'car', 1, x, z, 0.4, 'parts') } else if (s.car === 1) work('carStart', 'car', x, z); else add('board', 'car', ACT.board, x, z, 0.1, s.carSeats >= ACT.carSeats ? 'full' : '') }
    if (s.boat < 3) { const b = ANCHOR.boat, c = ANCHOR.chain; if (!s.chain) work('chain', 'chain', c.x, c.z); if (!s.boat) { const list = ([['motor', s.motor], ['fuelBoat', s.fuelBoat]] as const).filter(v => !v[1]).map(v => v[0]), can = list.filter(v => has(NEED[v]!) || this.workers(v).some(w => w !== a)); if (can.length) can.forEach(v => work(v, 'boat', b.x, b.z)); else add('boat', 'boat', 1, b.x, b.z, 0.4, list.length ? 'parts' : 'chain') } else if (s.boat === 1) work('boatStart', 'boat', b.x, b.z); else add('board', 'boat', ACT.board, b.x, b.z, 0.1, s.boatSeats >= ACT.boatSeats ? 'full' : '') }
    for (const i of this.items) add('pick', 'i' + i.id, 0.15, i.x, i.z, 0.05); for (const b of MAP.boxes) if (!this.boxes[b.id]) add('search', 'b' + b.id, ACT.search, b.x, b.z, 0.3)
    for (const l of MAP.lockers) add('hide', 'h' + l.id, ACT.locker, l.x, l.z, 0.9)
    return out.sort((p, q) => p.s - q.s).map(v => v.o)
  }
  private ghostOptions(a: Actor): Option[] {
    const g = a.ghost!, out: { o: Option, s: number }[] = [], add = (kind: string, id: string, cost: number, x: number, z: number) => { const q = Math.hypot(x - a.x, z - a.z); if (q < GHOST.reach) out.push({ s: q, o: { kind, id, d: 0.1, ...(g.wait > 0 ? { no: 'cooling' } : g.e < cost ? { no: 'energy' } : {}) } }) }
    lights.forEach((l, i) => { if (this.lightOn(i)) add('gblink', 'L' + i, GHOST.light, l.x, l.z) }); MAP.doors.forEach(d => add('gknock', 'd' + d.id, GHOST.knock, d.x, d.z)); MAP.props.forEach((p, i) => { if (p.kind === 'radio' || p.kind === 'desk') add('gradio', 'r' + i, GHOST.radio, p.x, p.z) }); return out.sort((p, q) => p.s - q.s).map(v => v.o)
  }
  select(key: string, n: number) { const a = this.by(key); if (a && this.up(a) && !a.monster) { a.sel = n; if (a.act?.kind.startsWith('use')) this.cancel(a) } }
  /** Применить предмет из слота. d: дальность броска. */
  use(key: string, n: number, d: number, q: number): string {
    const a = this.by(key); if (!a || a.monster || !this.up(a) || a.vault || a.hide >= 0 || a.seat) return 'state'; a.sel = n; const k = a.slots[n as 0 | 1]; if (!k) return 'empty'
    const start = (t: number) => { this.cancel(a); a.act = { kind: 'use:' + k, id: 'me', t: 0, d: t, q, held: 0, moved: 0 }; return '' }
    switch (k) {
      case 'bandage': return a.st === 'hurt' ? start(ACT.heal) : 'healthy'; case 'calm': return start(ACT.calm); case 'cells': return a.cell >= 95 ? 'fullcell' : start(ACT.cells); case 'note': return start(ACT.read); case 'chalk': return start(ACT.chalk); case 'can': return start(ACT.can)
      case 'bottle': { const l = Math.max(1, Math.min(ITEM.throw, d || ITEM.throw)), tx = a.x + Math.sin(a.a) * l, tz = a.z + Math.cos(a.a) * l, f = Math.max(0, ray(a.x, a.z, tx, tz, this.doors) - 0.02); this.consume(a, n); this.noise('glass', a.x + (tx - a.x) * f, a.z + (tz - a.z) * f, ITEM.glassNoise); return '' }
      case 'flare': this.consume(a, n); this.effect('flare', a.x + Math.sin(a.a) * 0.6, a.z + Math.cos(a.a) * 0.6, ITEM.flare); this.noise('flare', a.x, a.z, 14); return ''
      case 'mirror': this.consume(a, n); a.mirror = ACT.mirrorTime; this.noise('mirror', a.x, a.z, 2, a.id, a.id); return ''
      default: return 'noUse'
    }
  }
  private consume(a: Actor, n: number) { a.slots[n as 0 | 1] = '' }
  drop(key: string): string {
    const a = this.by(key); if (!a) return 'state'; if (a.mon) return this.sabotage(a); if (!this.up(a) || a.vault || a.seat || a.hide >= 0) return 'state'
    const k = a.slots[a.sel as 0 | 1]; if (!k) return 'empty'; a.slots[a.sel as 0 | 1] = ''; this.put(k, a.x, a.z); this.noise('drop', a.x, a.z, 6, a.id); return ''
  }
  put(kind: ItemKind, x: number, z: number) { const n = this.items.filter(i => dist(i, { x, z }) < 0.35).length, p = dry(x + (n % 3 - 1) * 0.3 * Math.min(1, n), z + (n > 2 ? 0.3 : 0)); this.items.push({ id: this.e++, kind, x: p.x, z: p.z }) }
  torch(key: string) { const a = this.by(key); if (!a || !this.up(a) || (a.mon && !this.masked(a))) return; a.torch = a.torch ? 0 : 1; this.noise('click', a.x, a.z, 4, a.id) }
  phrase(key: string, n: number) { const a = this.by(key); if (!a || !this.up(a) || a.phraseCd > 0 || (a.mon && !this.masked(a)) || a.hide >= 0) return; a.phraseCd = PHRASE.cooldown; const l = this.look(a).l; this.says.push({ src: a.id, n, x: a.x, z: a.z }); this.noise('voice:' + l.h, a.x, a.z, PHRASE.radius, a.id); if (a.fear > 0 && !a.mon) a.fear = Math.max(0, a.fear - 1) }
  enter(key: string, c: string): string {
    const a = this.by(key); if (!a || a.mon || !this.up(a) || dist(a, ANCHOR.keypad) > ACT.reach + 0.2) return 'far'; if (this.steps.crank < 1) return 'power'; if (!this.steps.code) return 'note'; if (this.keyWait > 0) return 'cooling'; if (this.codeOk) return ''
    if (c !== this.code) { this.keyWait = ACT.keypadError; this.noise('buzzer', a.x, a.z, 12); return 'wrong' } this.codeOk = true; this.steps.gate = 1; this.noise('accept', a.x, a.z, 12); return ''
  }
  /** Q: способность, маска, у призрака смена наблюдения. */
  ability(key: string, target = ''): string {
    const a = this.by(key); if (!a) return 'state'; if (a.mon) return this.toggleMask(a); if (a.ghost) { const n = this.allies(a).length; a.ghost.mode = (a.ghost.mode + 1) % (n + 1); if (!a.ghost.mode && a.st === 'out' && n) a.ghost.mode = 1; if (!a.ghost.mode) { a.x = a.ghost.bx; a.z = a.ghost.bz } return '' }
    if (!this.up(a) || a.vault || a.seat || a.hide >= 0) return 'state'; if (a.skillCd > 0) return 'cooling'
    if (a.hero === 'marcus') { a.skillT = SKILL.marcus.time; a.skillCd = SKILL.marcus.cooldown; this.noise('skill', a.x, a.z, 6, a.id) }
    else if (a.hero === 'jake') { if (a.sta > SURVIVOR.stamina - 5) return 'fullsta'; a.sta = Math.min(SURVIVOR.stamina, a.sta + SKILL.jake.stamina); a.tired = false; a.skillCd = SKILL.jake.cooldown; this.noise('exhale', a.x, a.z, SKILL.jake.noise, a.id) }
    else if (a.hero === 'sofia') { a.skillT = SKILL.sofia.time; a.skillCd = SKILL.sofia.cooldown }
    else { const id = Number(target.slice(1)), b = this.actors.find(v => v.id === id && v !== a && this.up(v) && (!v.mon || this.masked(v)) && dist(a, v) <= ACT.reach && this.look(v).l.w && reaches(a.x, a.z, v.x, v.z, this.doors)); if (!b) return 'target'; this.cancel(a); a.act = { kind: 'mend', id: 'e' + b.id, t: 0, d: SKILL.emily.time, q: -1, held: -99, moved: 0 } }
    return ''
  }
  allies(a: Actor) { return this.humans.filter(b => b !== a && (this.up(b) || b.st === 'down')) }

  // ---- Двойник ----
  sample(key: string, id: number): string {
    const a = this.by(key), m = a?.mon, b = this.actors.find(v => v.id === id); if (!a || !m || m.state !== 'true' || m.stun > 0 || m.wind > 0) return 'state'; if (!b || b === a || !this.canSample(a, b)) return m.no = 'target'
    m.state = 'sampling'; m.t = 0; m.target = b.id; m.no = ''; this.noise('inhale', a.x, a.z, 12, a.id, b.id); return ''
  }
  private canSample(a: Actor, b: Actor) { return this.up(b) && b.hide < 0 && dist(a, b) <= MONSTER.sampleRange && turn(a.a, angle(b.x - a.x, b.z - a.z)) < 0.6 && seesBody(a.x, a.z, b.x, b.z, this.doors) }
  unsample(a: Actor) { const m = a.mon!; if (m.state === 'sampling') { m.state = 'true'; m.t = 0 } }
  release2(key: string) { const a = this.by(key); if (a?.mon) this.unsample(a) }
  private toggleMask(a: Actor): string {
    const m = a.mon!; if (m.state === 'disguised') { this.reveal(a); return '' } if (m.state !== 'true' || m.wind > 0 || m.stun > 0 || m.dashT > 0) return m.no = 'state'; if (m.cd > 0) return m.no = 'cooling'; if (!m.snap) return m.no = 'nosnap'
    this.cancel(a); m.mask = m.snap; m.snap = null; m.state = 'revealing'; m.dir = 'in'; m.t = 0; m.no = ''; this.noise('morph', a.x, a.z, 10, a.id); return ''
  }
  reveal(a: Actor) { const m = a.mon!; this.cancel(a); m.state = 'revealing'; m.dir = 'out'; m.t = 0; a.torch = 0; this.noise('crunch', a.x, a.z, 14, a.id) }
  attack(key: string): string {
    const a = this.by(key), m = a?.mon; if (!a || !m) return 'state'; if (m.state === 'disguised') { this.reveal(a); return '' } if (this.time < TIME.graceNoAttack && !this.training) return m.no = 'grace'
    if (m.state !== 'true' || m.wind > 0 || m.rec > 0 || m.stun > 0 || m.dashT > 0 || m.hitLock > 0 || a.vault) return 'state'; this.cancel(a); m.wind = MONSTER.windup; this.noise('swing', a.x, a.z, 9, a.id); return ''
  }
  private sabotage(a: Actor): string { const m = a.mon!; if (!this.masked(a) || a.act?.kind !== 'crank' || m.together < MONSTER.sabotageWork || m.sabbed || this.sab > 0) return m.no = 'sab'; m.sabbed = true; this.sab = MONSTER.sabotageDelay; return '' }
  /** Пробел: окно рядом, иначе рывок. */
  jump(key: string): string {
    const a = this.by(key); if (!a || !this.up(a) || a.vault || a.seat || a.hide >= 0) return 'state'; const m = a.mon; if (m && (m.stun > 0 || m.wind > 0 || m.dashT > 0 || m.state === 'revealing')) return 'state'
    const w = MAP.windows.filter(w => dist(w, a) < 1.35).sort((p, q) => dist(p, a) - dist(q, a))[0]
    if (w) { this.cancel(a); if (m) this.unsample(a); const s = w.axis === 'x' ? Math.sign(a.z - w.z) || 1 : Math.sign(a.x - w.x) || 1, r = this.radius(a), o = 0.12 + r + 0.12, end = w.axis === 'x' ? { x: w.x, z: w.z - s * o } : { x: w.x - s * o, z: w.z }; resolve(end, r, this.doors); a.vaults = a.vaults.filter(t => this.time - t < ACT.vaultWindow); const d = (m && !this.masked(a) ? MONSTER.vault : SURVIVOR.vault) + (a.vaults.length >= 2 ? ACT.vaultFatigue : 0); a.vaults.push(this.time); a.vault = { t: 0, d, x0: a.x, z0: a.z, x1: end.x, z1: end.z }; a.a = angle(end.x - a.x, end.z - a.z); this.noise('vault', a.x, a.z, NOISE.vault, a.id); return '' }
    if (!m || m.state !== 'true') return 'window'; if (this.time < TIME.graceNoAttack && !this.training) return m.no = 'grace'; if (m.dash > 0) return m.no = 'cooling'; this.cancel(a); m.dashT = MONSTER.dashWarn + MONSTER.dashTime; m.dashA = a.cur && (a.cur.x || a.cur.z) ? angle(a.cur.x, a.cur.z) : a.a; m.dash = MONSTER.dashCooldown; this.noise('screech', a.x, a.z, NOISE.screech, a.id); return ''
  }

  // ---- шаг ----
  tick(dt = NET.tick) {
    if (this.ended) return; this.time += dt; this.left = Math.max(0, this.left - dt); this.keyWait = Math.max(0, this.keyWait - dt)
    for (const a of this.actors) { if (a.bot) this.script(a, dt); this.move(a, dt) }
    for (const a of this.actors) if (a.mon) this.beast(a, dt)
    for (const a of this.actors) this.work(a, dt)
    this.world(dt); for (const a of this.actors) this.body(a, dt)
    this.fearT += dt; if (this.fearT >= FEAR.tick) { this.fearT -= FEAR.tick; for (const a of this.humans) this.dread(a) }
    this.finish()
  }
  private rate(a: Actor, run: boolean, sneak: boolean): number {
    const m = a.mon; if (a.st === 'down') return SURVIVOR.crawl; if (a.ghost) return GHOST.speed; if (m && !this.masked(a)) { const v = run ? MONSTER.run : sneak ? MONSTER.sneak : MONSTER.walk; return m.state === 'revealing' ? v * MONSTER.revealSlow : m.wind > 0 ? v * 0.75 : m.rec > 0 ? v * 0.45 : m.state === 'sampling' ? Math.min(v, MONSTER.sneak) : v }
    return (run ? SURVIVOR.run : sneak ? SURVIVOR.sneak : SURVIVOR.walk) * (a.boost > 0 ? SURVIVOR.hitBoost : 1)
  }
  /** Под маской тело такого же размера, как у человека: иначе подмену выдаёт расстояние до стены. */
  radius(a: Actor) { return a.mon && !this.masked(a) ? MONSTER.radius : SURVIVOR.radius }
  canRun(a: Actor) { return a.mon && !this.masked(a) ? true : a.st !== 'down' && !a.tired && a.sta > 0 }
  speeds(a: Actor): [number, number, number] { return [this.rate(a, false, false), this.rate(a, true, false), this.rate(a, false, true)] }
  locked(a: Actor): boolean { const m = a.mon; return !!a.vault || !!a.seat || a.hide >= 0 || (!!m && (m.dashT > 0 || m.stun > 0)) || (!!a.act && a.act.d >= 1) || (!this.up(a) && a.st !== 'down' && !a.ghost) }
  /** budget: догонять можно только пропущенные тики, иначе частый ввод ускоряет. */
  private move(a: Actor, dt: number) {
    a.quiet += dt; let steps = 0; a.budget = Math.min(4, a.budget + 1); const todo = a.queue.length > 3 && a.budget >= 2 ? 2 : 1; a.speed = 0; let run = false, sneak = false
    while (steps < todo) {
      const i = a.queue.shift(); if (i) { a.cur = i; a.q = i.q } else if (a.quiet > NET.inputTimeout) a.cur = null; if (steps && !i) break; steps++; if (i) a.budget--
      const c = a.cur; if (!c) break; if (!i && !a.bot) break; if (this.locked(a)) { if (a.act && (c.x || c.z)) { a.act.moved += dt; if (a.act.moved > 0.35) this.cancel(a) } else if (a.act) a.act.moved = 0; if (a.st === 'ok' || a.st === 'hurt') a.a = a.vault || a.act || a.mon?.dashT ? a.a : c.a; continue }
      a.a = c.a; const go = Math.hypot(c.x, c.z); if (go < 0.05) continue; run = !!c.r && this.canRun(a) && !c.s; sneak = !!c.s && !run; const v = this.rate(a, run, sneak); a.speed = v * go
      if (a.ghost) { a.x += c.x * v * dt; a.z += c.z * v * dt; this.tether(a); continue } slide(a, c.x * v * dt, c.z * v * dt, this.radius(a), this.doors)
      const human = !a.mon || this.masked(a); if (human && run) { a.sta = Math.max(0, a.sta - SURVIVOR.drain * dt); a.rest = 0; if (a.sta <= 0) { a.tired = true; this.noise('pant', a.x, a.z, 7, a.id) } }
      this.footstep(a, v * dt, run, sneak)
    }
    if (a.ghost) this.tether(a); if (!run) { a.rest += dt; if (a.rest > SURVIVOR.regenDelay) a.sta = Math.min(SURVIVOR.stamina, a.sta + SURVIVOR.regen * dt); if (a.sta >= SURVIVOR.restart) a.tired = false }
    const v = a.vault; if (v) { v.t += dt; const k = Math.min(1, v.t / v.d); a.x = v.x0 + (v.x1 - v.x0) * k; a.z = v.z0 + (v.z1 - v.z0) * k; if (k >= 1) { a.vault = null; resolve(a, this.radius(a), this.doors) } }
    const p = a.poseT > 0 ? a.pose : this.poseOf(a, run, sneak); a.poseT -= dt; a.pose = p
  }
  private poseOf(a: Actor, run: boolean, sneak: boolean): Pose {
    const m = a.mon; if (a.st === 'dead') return 'dead'; if (a.seat) return 'sit'; if (a.vault) return 'vault'; if (a.st === 'down') return a.act ? 'heal' : a.speed ? 'crawl' : 'down'; if (m && !this.masked(a)) { if (m.stun > 0) return 'stun'; if (m.state === 'revealing') return 'morph'; if (m.dashT > 0) return m.dashT > MONSTER.dashTime ? 'windup' : 'dash'; if (m.wind > 0) return 'windup'; if (m.rec > MONSTER.recovery - 0.3) return 'hit'; if (m.state === 'sampling') return 'sample' }
    if (a.act) return ['revive', 'bandage', 'mend', 'use:bandage'].includes(a.act.kind) ? 'heal' : a.act.d >= 0.9 ? 'work' : 'point'; if (!a.speed) return this.look(a).l.w ? 'hurt' : 'idle'; return run ? 'run' : sneak ? 'sneak' : 'walk'
  }
  private footstep(a: Actor, d: number, run: boolean, sneak: boolean) {
    if (a.st === 'down') return; a.stride += d; if (a.stride < (run ? 2 : sneak ? 1.1 : 1.5)) return; a.stride = 0; if (a.hero === 'sofia' && a.skillT > 0 && !a.mon) return
    const s = surfaceAt(a.x, a.z), r = run ? NOISE.run : sneak ? NOISE.sneak : NOISE.walk; this.noise((a.mon && !this.masked(a) ? 'claw:' : 'step:') + s, a.x, a.z, r, a.id); if (run && (a.slots.includes('motor') || (a.mon && this.look(a).k === 'motor'))) this.noise('clank', a.x, a.z, NOISE.motorRun, a.id)
  }
  private tether(a: Actor) { const g = a.ghost!, list = this.allies(a); if (g.mode > list.length) g.mode = a.st === 'out' && list.length ? 1 : 0; const t = g.mode ? list[g.mode - 1]! : { x: g.bx, z: g.bz }, r = g.mode ? GHOST.allyRadius : GHOST.bodyRadius, d = dist(a, t); if (d > r) { a.x = t.x + (a.x - t.x) / d * r; a.z = t.z + (a.z - t.z) / d * r } }

  private beast(a: Actor, dt: number) {
    const m = a.mon!; for (const k of ['cd', 'dash', 'rec', 'hitLock', 'stun'] as const) m[k] = Math.max(0, m[k] - dt); if (m.state === 'recovery' && m.rec <= 0) m.state = 'true'; if (m.snap && (m.keep -= dt) <= 0) m.snap = null
    if (m.state === 'sampling') { const b = this.actors.find(v => v.id === m.target); m.t += dt; if (!b || !this.canSample(a, b)) { this.unsample(a); m.no = 'lost' } else if (m.t >= MONSTER.sample) { const l = this.look(b); m.snap = { look: { ...l.l }, name: l.n, item: l.k, torch: l.t }; m.keep = MONSTER.sampleKeep; m.state = 'true'; m.no = '' } }
    if (m.state === 'revealing') { m.t += dt; if (m.dir === 'in' && m.t >= MONSTER.mask) { m.state = 'disguised'; m.left = MONSTER.maskTime; a.torch = m.mask!.torch; m.sabbed = false; m.together = 0; a.sta = SURVIVOR.stamina; a.tired = false } else if (m.dir === 'out' && m.t >= MONSTER.reveal) { m.state = 'true'; m.mask = null; m.cd = MONSTER.maskCooldown; this.noise('roar', a.x, a.z, 24, a.id) } }
    if (m.state === 'disguised' && (m.left -= dt) <= 0) this.reveal(a)
    if (m.dashT > 0) { m.dashT -= dt; if (m.dashT < MONSTER.dashTime - 1e-6) { const v = MONSTER.dash / MONSTER.dashTime * dt, bx = a.x, bz = a.z; slide(a, Math.sin(m.dashA) * v, Math.cos(m.dashA) * v, MONSTER.radius, this.doors); a.a = m.dashA; if (Math.hypot(a.x - bx, a.z - bz) < v * 0.5) { m.dashT = 0; m.stun = MONSTER.dashStun; this.noise('crash', a.x, a.z, 18, a.id) } } if (m.dashT <= 0) m.hitLock = MONSTER.dashToHit }
    if (m.wind > 0 && (m.wind -= dt) <= 0) {
      m.rec = MONSTER.recovery; m.state = 'recovery'; const b = this.actors.filter(b => !b.mon && (b.st === 'ok' || b.st === 'hurt') && b.hide < 0 && b.shield <= 0 && dist(a, b) <= MONSTER.range && turn(a.a, angle(b.x - a.x, b.z - a.z)) <= MONSTER.arc / 360 * Math.PI && reaches(a.x, a.z, b.x, b.z, this.doors)).sort((p, q) => dist(p, a) - dist(q, a))[0]
      if (b) this.hit(b); else this.noise('miss', a.x, a.z, 8, a.id)
    }
  }
  hit(b: Actor) {
    this.cancel(b); this.eject(b); b.fear = Math.min(100, b.fear + FEAR.hit); this.noise('hit', b.x, b.z, 16, b.id); this.noise('cry:' + b.hero, b.x, b.z, 22, b.id)
    if (b.st === 'ok') { b.st = 'hurt'; b.boost = SURVIVOR.hitBoostTime; b.shield = SURVIVOR.hitShield; b.pose = 'hurt' } else { b.st = 'down'; b.bleed = SURVIVOR.bleedOut; b.torch = 0; if (b.vault) { const v = b.vault, k = v.t / v.d; b.vault = null; b.x = k > 0.5 ? v.x1 : v.x0; b.z = k > 0.5 ? v.z1 : v.z0 } resolve(b, SURVIVOR.radius, this.doors) }
  }
  private eject(b: Actor) { if (b.hide >= 0) b.hide = -1; if (b.seat) { const s = b.seat; b.seat = ''; this.steps[s === 'car' ? 'carSeats' : 'boatSeats']--; Object.assign(b, s === 'car' ? dry(b.x, 27.5) : dry(b.x, 65.4)); if (!this.steps[s === 'car' ? 'carSeats' : 'boatSeats']) this.leave[s] = 0 } }

  private work(a: Actor, dt: number) {
    const c = a.act; if (!c) return; c.held += dt; if (!TAP.has(c.kind) && c.held > 0.6 && !a.bot) return this.cancel(a)
    const tap = TAP.has(c.kind), use = c.kind.startsWith('use') || c.kind === 'mend'
    if (!use && !this.options(a).some(o => o.kind === c.kind && o.id === c.id && !o.no)) { a.denied = 'far'; return this.cancel(a) }
    if (c.kind === 'mend' || c.kind === 'revive' || c.kind === 'bandage') { const b = this.actors.find(v => 'e' + v.id === c.id); if (!b || dist(a, b) > ACT.reach + 0.1 || (c.kind === 'revive' ? b.st !== 'down' : !this.up(b))) return this.cancel(a) }
    a.workBeat -= dt; if (!tap && a.workBeat <= 0 && c.kind !== 'self') { a.workBeat = 1.1; const loud = c.kind === 'carStart' ? ACT.carNoise : c.kind === 'bash' ? NOISE.bash : ['revive', 'bandage', 'mend', 'use:bandage', 'use:calm', 'use:note', 'board', 'unboard'].includes(c.kind) ? 4 : NOISE.work + (a.hero === 'marcus' && a.skillT > 0 ? SKILL.marcus.noise : 0); this.noise(c.kind === 'carStart' || c.kind === 'boatStart' ? 'starter' : c.kind === 'bash' ? 'bash' : ['fuelCar', 'fuelBoat'].includes(c.kind) ? 'pour' : loud === 4 ? 'rustle' : c.kind === 'search' || c.kind === 'fake' && c.id[0] === 'b' ? 'rummage' : 'work', a.x, a.z, loud, a.id) }
    if (TEAM.has(c.kind)) {
      const w = this.workers(c.kind), first = w[0] === a, mach = a.hero === 'marcus' && a.skillT > 0 && !a.mon ? 1 + SKILL.marcus.boost : 1, p = Math.min(this.training && a.bot ? Math.max(0.97, this.progress[c.kind] ?? 0) : 9, (this.progress[c.kind] ?? 0) + dt / c.d * mach * (first ? 1 : ACT.helperBonus)); // манекен не заканчивает щиток сам, иначе сцена с двумя Маркусами кончится через 18 с
      this.progress[c.kind] = p; c.t = p * c.d
      if (c.kind === 'crank') this.steps.crank = Math.min(1, p); if (a.mon) a.mon.together = w.length > 1 ? a.mon.together + dt : 0; if (p >= 1) { delete this.progress[c.kind]; const by = NEED[c.kind] ? w.find(v => v.slots.includes(NEED[c.kind]!)) : a; for (const v of w) v.act = null; if (by) this.done(by, c) } return
    }
    if ((c.t += dt) >= c.d) { if (c.kind === 'fake') { c.t = 0; return } a.act = null; this.done(a, c) }
  }
  private done(a: Actor, c: Action) {
    const s = this.steps, n = Number(c.id.slice(1)), take = (k: ItemKind) => { const i = a.slots.indexOf(k); if (i >= 0) a.slots[i as 0 | 1] = '' }, item = NEED[c.kind]; if (item) take(item)
    switch (c.kind) {
      case 'open': this.open[n] = true; this.noise('door', a.x, a.z, NOISE.door, a.id); break
      case 'close': { const d = MAP.doors[n]!; if (this.actors.some(b => (this.up(b) || b.st === 'down') && inside(d, b.x, b.z, 0.3))) { this.noise('thud', d.x, d.z, NOISE.door, a.id); break } this.open[n] = false; this.noise('doorshut', a.x, a.z, NOISE.door, a.id); break }
      case 'bar': this.open[n] = false; this.barred[n] = true; this.bars[n] = 0; this.noise('drag', a.x, a.z, 14, a.id); for (const b of this.actors) if (this.up(b)) resolve(b, this.radius(b), this.doors); break
      case 'unbar': case 'bash': this.barred[n] = false; this.open[n] = true; this.noise(c.kind === 'bash' ? 'break' : 'drag', a.x, a.z, c.kind === 'bash' ? 26 : 14, a.id); break
      case 'hide': if (this.actors.some(b => b.hide === n)) { a.denied = 'locked'; this.noise('thud', a.x, a.z, 5, a.id) } else { const l = MAP.lockers[n]!; a.hide = n; const o = [[0, 1], [1, 0], [0, -1], [-1, 0]][l.q]!; a.x = l.x + o[0]! * 0.75; a.z = l.z + o[1]! * 0.75; resolve(a, SURVIVOR.radius, this.doors); a.a = angle(o[0]!, o[1]!); this.noise('locker', a.x, a.z, 6, a.id) } break
      case 'unhide': a.hide = -1; this.noise('locker', a.x, a.z, 6, a.id); break
      case 'peek': { this.noise('locker', a.x, a.z, 10, a.id); const b = this.actors.find(v => v.hide === n); if (b) { if (b.shield > 0) b.hide = -1; else this.hit(b); a.mon!.rec = MONSTER.recovery; a.mon!.state = 'recovery' } break }
      case 'search': { this.boxes[n] = true; const k = this.layout.boxes[n], b = MAP.boxes[n]!; this.noise(k ? 'found' : 'empty', a.x, a.z, 5, a.id); if (k) this.give(a, k, b.x, b.z); break }
      case 'pick': { const i = this.items.findIndex(v => v.id === n); if (i < 0) break; const it = this.items.splice(i, 1)[0]!; this.noise('pick', a.x, a.z, 4, a.id); if (a.slots.indexOf('') < 0) { const old = a.slots[a.sel as 0 | 1] as ItemKind; a.slots[a.sel as 0 | 1] = it.kind; this.put(old, a.x, a.z) } else this.give(a, it.kind, it.x, it.z); break }
      case 'lamp': { const l = this.lamps[n]!, p = CHECK[n]!; l.on = ACT.lampTime; l.cd = ACT.lampCooldown; this.noise('lamp', p.x, p.z, 12, a.id); break }
      case 'fuse': s.fuse = 1; this.noise('spark', a.x, a.z, 14); break
      case 'crank': s.crank = 1; this.powered = true; this.noise('power', a.x, a.z, 60); break
      case 'lever': s.gate = 2; this.doors.gate = true; this.noise('siren', 0, 15, NOISE.gate); break
      case 'battery': s.battery = 1; this.car(); break
      case 'fuelCar': s.fuelCar = 1; this.car(); break
      case 'keys': s.keys = 1; this.car(); break
      case 'carStart': s.car = 2; this.noise('engine', 35, 26, ACT.carNoise); break
      case 'motor': s.motor = 1; this.boat(); break
      case 'chain': s.chain = 1; this.noise('snap', a.x, a.z, 16); this.boat(); break
      case 'fuelBoat': s.fuelBoat = 1; this.boat(); break
      case 'boatStart': s.boat = 2; this.noise('engine', 110, 67, 45); this.noise('bell', 101.8, 62.3, NOISE.bell); break
      case 'board': { const v = c.id as 'car' | 'boat', f = v === 'car' ? 'carSeats' : 'boatSeats', max = v === 'car' ? ACT.carSeats : ACT.boatSeats; if (s[f] >= max) { a.denied = 'full'; break } s[f]++; a.seat = v; a.x = v === 'car' ? 34 + s[f] * 0.7 : 109.6 + s[f] * 0.8; a.z = v === 'car' ? 26 : 66.6; if (!this.leave[v]) this.leave[v] = v === 'car' ? ACT.carLeave : ACT.boatLeave; this.noise(v === 'boat' ? 'bell' : 'cardoor', a.x, a.z, v === 'boat' ? NOISE.bell : 14, a.id); break }
      case 'unboard': this.eject(a); break
      case 'revive': case 'bandage': case 'mend': { const b = this.actors.find(v => 'e' + v.id === c.id); if (!b) break; if (c.kind === 'bandage') take('bandage'); if (c.kind === 'mend') a.skillCd = SKILL.emily.cooldown; if (c.kind === 'revive') { b.st = 'hurt'; b.shield = SURVIVOR.reviveShield } else if (b.mon) { if (b.mon.mask) b.mon.mask = { ...b.mon.mask, look: { ...b.mon.mask.look, w: 0 } } } else b.st = 'ok'; this.noise('heal', b.x, b.z, 5, a.id); break }
      case 'self': a.selfUp = false; a.st = 'hurt'; a.shield = SURVIVOR.reviveShield; break
      case 'use:bandage': take('bandage'); a.st = 'ok'; break
      case 'use:calm': take('calm'); a.fear = Math.max(0, a.fear - FEAR.calm); break
      case 'use:cells': take('cells'); a.cell = Math.min(ITEM.torchLife, a.cell + ITEM.cells); break
      case 'use:note': take('note'); s.code = this.code; this.noise('paper', a.x, a.z, 4, a.id); break
      case 'use:chalk': take('chalk'); this.effect('chalk', a.x + Math.sin(a.a) * 0.7, a.z + Math.cos(a.a) * 0.7, ITEM.chalk, { a: a.a }); break
      case 'use:can': take('can'); this.effect('can', a.x, a.z, 9999, { i: String(a.id) }); this.noise('can', a.x, a.z, 3, a.id); break
      case 'gblink': case 'gknock': case 'gradio': { const g = a.ghost!; g.e -= c.kind === 'gblink' ? GHOST.light : c.kind === 'gknock' ? GHOST.knock : GHOST.radio; g.wait = GHOST.gap; const p = c.kind === 'gblink' ? lights[n]! : c.kind === 'gknock' ? MAP.doors[n]! : MAP.props[n]!; this.noise(c.kind === 'gblink' ? 'flicker' : c.kind === 'gknock' ? 'knock' : 'static', p.x, p.z, 16); break }
    }
  }
  give(a: Actor, k: ItemKind, x: number, z: number) { const i = !a.slots[a.sel as 0 | 1] ? a.sel : a.slots.indexOf(''); if (i < 0) this.put(k, (a.x + x) / 2, (a.z + z) / 2); else a.slots[i as 0 | 1] = k }
  private car() { const s = this.steps; this.noise('install', 35, 26, 12); if (s.battery && s.fuelCar && s.keys) s.car = 1 }
  private boat() { const s = this.steps; this.noise('install', 110, 66, 12); if (s.motor && s.chain && s.fuelBoat) s.boat = 1 }

  private world(dt: number) {
    const s = this.steps; for (const l of this.lamps) { l.on = Math.max(0, l.on - dt); l.cd = Math.max(0, l.cd - dt) } this.dark = this.dark.map(v => Math.max(0, v - dt)); if (this.sab > 0 && (this.sab -= dt) <= 0) { this.dark[5] = MONSTER.blackout; this.noise('crackle', 86, 38.6, 30) }
    this.fx = this.fx.filter(f => f.until > this.time)
    for (const f of this.fx.filter(f => f.k === 'can')) { const who = this.actors.find(a => (this.up(a) || a.st === 'down') && a.hide < 0 && !a.seat && Math.hypot(a.x - f.x, a.z - f.z) < ITEM.canRadius); if (f.i) { const own = this.actors.find(a => String(a.id) === f.i); if (!own || Math.hypot(own.x - f.x, own.z - f.z) > ITEM.canRadius + 0.3) f.i = '' } if (who && String(who.id) !== f.i) { f.until = 0; this.noise('rattle', f.x, f.z, ITEM.canNoise) } }
    for (const v of ['car', 'boat'] as const) { if (s[v] === 2) { this.beatEngine(v, dt); if (s[v === 'car' ? 'carSeats' : 'boatSeats'] > 0 && (this.leave[v] -= dt) <= 0) { s[v] = 3; this.noise('depart', v === 'car' ? 35 : 110, v === 'car' ? 26 : 67, 60); for (const a of this.actors) if (a.seat === v) this.escape(a, v) } } }
    if (this.doors.gate) for (const a of this.humans) if (this.up(a) && a.x < 0 && a.z > GATE.z0 && a.z < GATE.z1) this.escape(a, 'gate')
  }
  private eng = { car: 0, boat: 0 }
  private beatEngine(v: 'car' | 'boat', dt: number) { if ((this.eng[v] -= dt) <= 0) { this.eng[v] = 2; this.noise('idle', v === 'car' ? 35 : 110, v === 'car' ? 26 : 67, 26) } }
  private escape(a: Actor, via: string) { a.seat = ''; a.fate = 'escaped'; a.via = via; a.at = this.time; a.st = 'out'; this.cancel(a); this.steps.out++; const x = Math.max(1.5, Math.min(103, a.x)); for (const k of a.slots) if (k) this.put(k, x, a.z); a.slots = ['', '']; this.spirit(a); a.ghost!.mode = this.allies(a).length ? 1 : 0 }
  private spirit(a: Actor) { a.ghost = { e: GHOST.energy, wait: 0, mode: 0, bx: a.x, bz: a.z }; a.act = null; a.vault = null; a.hide = -1; a.torch = 0; a.haunt = null; a.chase = 0 }
  die(a: Actor, fate: Fate = 'dead') { this.cancel(a); this.eject(a); for (const k of a.slots) if (k) this.put(k, a.x, a.z); a.slots = ['', '']; a.fate = fate; a.at = this.time; if (fate === 'dead') { a.st = 'dead'; this.noise('death', a.x, a.z, 20, a.id) } else a.st = 'gone'; this.spirit(a) }
  private body(a: Actor, dt: number) {
    for (const k of ['shield', 'boost', 'skillCd', 'skillT', 'phraseCd', 'mirror', 'scream', 'chase'] as const) a[k] = Math.max(0, a[k] - dt); if (a.act && a.shield > 0 && a.act.d >= 1 && a.st === 'hurt' && a.act.kind !== 'board') a.shield = 0
    if (a.torch && !a.mon) a.cell = Math.max(0, a.cell - dt * 100 / ITEM.torchLife); if (a.ghost) { a.ghost.e = Math.min(GHOST.max, a.ghost.e + GHOST.regen * dt); a.ghost.wait = Math.max(0, a.ghost.wait - dt) }
    if (!a.on && !a.bot) { a.off += dt; if (a.off > NET.reconnect && a.st !== 'gone' && !a.fate) { if (a.mon) return this.end('void'); this.die(a, 'left') } } else a.off = 0
    if ((a.mon ? this.masked(a) && this.look(a).l.w : a.st === 'hurt') && a.speed) { a.drip += a.speed * dt; if (a.drip > 1.2) { a.drip = 0; this.effect('blood', a.x, a.z, SURVIVOR.bleedTrail) } }
    if (a.st === 'down') { const helped = this.actors.some(b => b.act?.kind === 'revive' && b.act.id === 'e' + a.id); if (!helped && (a.bleed -= dt) <= 0) this.die(a) }
    a.lit = this.litAt(a.x, a.z)
  }
  lightOn(i: number) { const l = lights[i]!; return l.b >= 0 ? this.dark[l.b]! <= 0 : this.powered || i % 2 === 0 }
  litAt(x: number, z: number) { if (Math.hypot(x - FIRE.x, z - FIRE.z) < FIRE.r + 2.5) return true; for (let i = 0; i < lights.length; i++) { const l = lights[i]!; if (Math.hypot(l.x - x, l.z - z) < l.r && this.lightOn(i) && sees(l.x, l.z, x, z, this.doors)) return true } return this.fx.some(f => f.k === 'flare' && Math.hypot(f.x - x, f.z - z) < FEAR.flareRadius) }
  /** Видит ли человек или зверь точку: круг, сектор, темнота, фонарь. */
  canSee(v: { x: number, z: number, a: number }, torch: boolean, tx: number, tz: number, bright: boolean, blind = false): boolean {
    const d = Math.hypot(tx - v.x, tz - v.z); if (blind && d > 5) return false; if (d > VISION.near) { const t = turn(v.a, angle(tx - v.x, tz - v.z)); if (!(torch && d <= VISION.torch && t <= VISION.torchCone * Math.PI / 360) && !(t <= VISION.sector * Math.PI / 360 && d <= (bright ? VISION.far : VISION.dark))) return false } return seesBody(v.x, v.z, tx, tz, this.doors)
  }
  sight(v: Actor, b: Actor): boolean { if (b.st === 'gone' || b.st === 'out' || b.hide >= 0) return false; const L = this.look(b); return this.canSee(v, !!v.torch && v.cell > 0, b.x, b.z, b.lit || !!L.t, v.hide >= 0) }

  private dread(a: Actor) {
    if (!this.up(a) && a.st !== 'down') return; const T = FEAR.tick, mon = this.monster, seesM = mon && !this.masked(mon) && dist(a, mon) < 16 && this.sight(a, mon) && !(mon.mon!.state === 'revealing' && this.look(mon).l.h !== 'monster')
    if (seesM && dist(a, mon) < 14) a.chase = 4; const friend = this.actors.some(b => b !== a && dist(a, b) < FEAR.aloneDist && (this.up(b) || b.st === 'down') && (!b.mon || this.masked(b)) && this.sight(a, b)), flare = this.fx.some(f => f.k === 'flare' && Math.hypot(f.x - a.x, f.z - a.z) < FEAR.flareRadius)
    let d = 0; if (!a.lit) d += FEAR.dark * (a.torch && a.cell > 0 ? 0.5 : 1); if (!friend) d += FEAR.alone; if (flare) d = 0; if (seesM && dist(a, mon) < FEAR.seeDist) d += FEAR.seeMonster; if (a.chase <= 0) { if (a.lit) d -= FEAR.light; if (friend) d -= FEAR.friend }
    a.fear = Math.max(0, Math.min(100, a.fear + d * T)); if (a.fear >= 100 && a.scream <= 0) { a.fear = FEAR.after; a.scream = FEAR.screamLock; this.noise('scream:' + a.hero, a.x, a.z, FEAR.scream, a.id) }
    this.haunting(a, T)
  }
  private haunting(a: Actor, dt: number) {
    const h = a.haunt; if (h) { h.t -= dt; if (h.t <= 0 || (h.kind === 'friend' && dist(h, a) < 3)) a.haunt = null; return } if (a.fear < 20 || a.chase > 0 || a.st === 'down') return; if ((a.nextHaunt -= dt) > 0) return
    a.nextHaunt = FEAR.haunt[0]! + this.r() * (FEAR.haunt[1]! - FEAR.haunt[0]!); const kinds: Haunt['kind'][] = ['steps', ...(a.fear >= 40 ? ['shape' as const] : []), ...(a.fear >= 60 ? ['chase' as const] : []), ...(a.fear >= 80 ? ['friend' as const] : [])], kind = pick(this.r, kinds), vid = 0
    if (kind === 'steps') { for (let i = 0; i < 3; i++) { const b = a.a + Math.PI + (this.r() - 0.5), d = 5 - i; this.noise('step:' + surfaceAt(a.x, a.z), a.x + Math.sin(b) * d, a.z + Math.cos(b) * d, 9, 0, a.id) } a.haunt = { kind, x: 0, z: 0, a: 0, t: 1.5, look: { h: 'monster', c: 0, w: 0 }, name: '', vid }; return }
    for (let i = 0; i < 12; i++) { const b = a.a + (this.r() - 0.5) * 2, d = kind === 'friend' ? 7 : 7.5 + this.r() * 1.3, x = a.x + Math.sin(b) * d, z = a.z + Math.cos(b) * d, p = { x, z }; if (resolve(p, 0.44, this.doors) || (kind !== 'friend' && this.litAt(x, z)) || !this.canSee(a, false, x, z, false)) continue
      const f = pick(this.r, this.humans.filter(v => v !== a)); if (kind === 'friend' && !f) return; a.haunt = { kind, x, z, a: angle(a.x - x, a.z - z), t: kind === 'shape' ? 1.4 : kind === 'chase' ? 1.8 : 4, look: kind === 'friend' ? { h: f!.hero, c: f!.acc, w: 0 } : { h: 'monster', c: 0, w: 0 }, name: kind === 'friend' ? f!.name : '', vid }; return }
  }
  private script(a: Actor, _dt: number) {
    const b = a.bot!; a.quiet = 0; a.a = a.a; if (!b.go || !this.up(a)) { a.cur = null; return } if (b.wait > 0) { b.wait -= _dt; a.cur = { q: 0, x: 0, z: 0, a: a.a, r: 0, s: 0 }; if (b.work && !a.act) { const o = this.options(a).find(v => v.id === b.work && !v.no && v.d > 1); if (o) { a.a = Math.PI; a.act = { kind: o.kind, id: o.id, t: 0, d: o.d, q: 0, held: 0, moved: 0 } } } return } if (a.act) this.cancel(a)
    const t = b.route[b.i]!, dx = t[0] - a.x, dz = t[1] - a.z, d = Math.hypot(dx, dz); if (d < 0.3) { b.i = (b.i + 1) % b.route.length; b.wait = b.i === 0 ? 12 : 0.4; return } a.cur = { q: 0, x: dx / d, z: dz / d, a: angle(dx, dz), r: 0, s: 0 }
    for (const v of MAP.doors) if (!this.open[v.id] && !this.barred[v.id] && dist(v, a) < 1.2) { this.open[v.id] = true; this.noise('door', a.x, a.z, NOISE.door, a.id) }
  }

  // ---- итоги ----
  private finish() {
    if (this.ended) return; const h = this.humans; if (this.left <= 0) { for (const a of h) if (!a.fate) this.die(a, 'lost'); return this.end() }
    const live = h.filter(a => !a.fate), can = live.filter(a => this.up(a) || a.selfUp); if (this.training) { const p = h.find(a => !a.bot); if (p?.fate) this.end(); for (const a of h) if (a.bot && a.st === 'dead' && this.time - a.at > 5) Object.assign(a, { st: 'ok', ghost: null, fate: '', selfUp: true, x: a.bot.route[0]![0], z: a.bot.route[0]![1] }); return }
    if (!live.length) return this.end(); if (!can.length) { for (const a of live) this.die(a); this.end() }
  }
  end(force?: 'void') {
    if (this.ended) return; this.ended = true; const h = this.humans, out = h.filter(a => a.fate === 'escaped').length, win = force ?? (out * 2 > this.n ? 'team' : out * 2 === this.n ? 'draw' : 'monster')
    this.results = { win, escaped: out, total: this.n, time: this.time, duel: this.duel, steps: { ...this.steps }, seed: this.seed, people: this.actors.map(a => ({ name: a.name, hero: a.hero, fate: a.monster ? 'monster' : (a.fate || 'lost') as Fate, via: a.via, at: a.at })) }
  }
}
export { houseAt }
export type { Sound }
