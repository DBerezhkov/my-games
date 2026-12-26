import { CAGE, cell, CLAY, FIRE, fits, floorY, free, HOLE, HOOK, KOSTYA, notes, path, POOL, pos, POST, room, roomAt, rooms, roofY, sight, SLEEP, snap, spots, wallAt, WATER, wet } from './map'

export type ItemId = 'crank' | 'pin' | 'mask' | 'tank' | 'charge' | 'blaster' | 'bandage'
export const NAMES: Record<ItemId, string> = { crank: 'Рукоять лебёдки', pin: 'Шкворень', mask: 'Маска', tank: 'Баллон', charge: 'Ящик аммонита', blaster: 'Взрывная машинка', bandage: 'Бинт' }
export const USE: Record<ItemId, string> = { crank: 'Нужна клети в Рудном дворе', pin: 'Держит барабан клети', mask: 'Для нырка в Сифоне', tank: 'Для нырка в Сифоне', charge: 'Столб в Котле держит всю гору', blaster: 'Столб в Котле держит всю гору', bandage: '' }
/** walk: без врагов, только для тестов и съёмки, в меню его нет */
export type Diff = 'walk' | 'easy' | 'norm' | 'hard'
export const DIFF: Record<Diff, { name: string; text: string; n: number; speed: number; ear: number; lives: number }> = {
  norm: { name: 'Внизу', text: 'Двое. Поймают трижды, и конец', n: 2, speed: 1, ear: 1, lives: 3 }, easy: { name: 'Сытый день', text: 'Один, и он туговат на ухо', n: 1, speed: 0.88, ear: 0.8, lives: 4 },
  hard: { name: 'Голодный год', text: 'Трое, быстрые. Вторая поимка последняя', n: 3, speed: 1.1, ear: 1.2, lives: 2 }, walk: { name: 'Пустая пещера', text: 'Никого нет, можно осмотреться', n: 0, speed: 0, ear: 0, lives: 9 },
}
export type End = 'lift' | 'boom' | 'sifon' | 'dry' | 'eaten'
export interface Ev { t: string; x?: number; y?: number; z?: number; s?: string; n?: number }
export type HState = 'patrol' | 'listen' | 'go' | 'hunt' | 'search' | 'sniff' | 'trail' | 'feed'
export interface Hunter { x: number; z: number; yaw: number; st: HState; t: number; path: number[]; goal: number; speed: number; tx: number; tz: number; step: number; click: number; cool: number; left: number; say: number; drop: number; low: boolean; calm: number; grace: number }
export interface Item { id: ItemId; x: number; y: number; z: number; st: 'lie' | 'hand' | 'used' }
export type Kind = 'item' | 'note' | 'clay' | 'kostya' | 'cage' | 'pool' | 'hole' | 'post'
export interface Target { kind: Kind; i: number; label: string; ok: boolean; x: number; y: number; z: number }
export interface Input { mx: number; mf: number; run: boolean; crouch: boolean; hold: boolean; pump: boolean; yaw: number; pitch: number }
export const noInput = (): Input => ({ mx: 0, mf: 0, run: false, crouch: false, hold: false, pump: false, yaw: 0, pitch: 0 })
export interface Save { v: 1; seed: number; diff: Diff; lives: number; items: Item[]; seen: string[]; told: string[]; lift: number; time: number; pool: string[]; post: string[]; cage: string[]; kostya: boolean }
export const S = { WALK: 2.4, RUN: 4.6, SNEAK: 1.15, REACH: 2, R: 0.33, LUNGS: 12, LAMP: 80, LIFT: 13 }
const hyp = Math.hypot, turn = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k)
export class Rng { constructor(public s: number) {} next() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296 } int(n: number) { return Math.floor(this.next() * n) } pick<T>(a: T[]) { return a[this.int(a.length)] } }

export class Game {
  rng: Rng; time = 0; ev: Ev[] = []; end: End | null = null; items: Item[] = []; hunters: Hunter[] = []; lives: number
  p = { x: HOOK.x, z: HOOK.z + 1.4, yaw: Math.PI, pitch: 0, crouch: false, eye: 1.6, run: 1, tired: false, air: 1, choke: 0, hold: false, still: 0, step: 0, moving: false, lamp: true, charge: 1, hand: -1, blood: 0, clay: 0, cool: 0, stone: 0, pump: 0, wake: 0 }
  drops: { x: number; z: number; t: number }[] = []; stones: { x: number; z: number; t: number }[] = []; seen = new Set<string>(); told = new Set<string>()
  lift = 0; cage = new Set<string>(); pool = new Set<string>(); post = new Set<string>(); kostya = false; caught = 0; by = 0; private odd = 40; private dropAt = 0; private radio: [number, string][] = []; private hush = 0; private fed = 0
  constructor(public seed: number, public diff: Diff = 'norm', save?: Save) {
    this.rng = new Rng(seed); for (let i = 0; i < 5; i++) this.rng.next(); this.lives = this.D.lives
    if (save) { this.lives = save.lives; this.items = save.items.map(i => ({ ...i })); this.lift = save.lift; this.time = save.time; this.kostya = save.kostya; this.seen = new Set(save.seen); this.told = new Set(save.told); this.cage = new Set(save.cage); this.pool = new Set(save.pool); this.post = new Set(save.post) } else this.scatter()
    this.p.blood = save ? 0 : 1; this.wakeUp(!save); if (!save) this.tell('r1', 9)
  }
  get D() { return DIFF[this.diff] }
  get lost() { return this.D.lives - this.lives }
  save(): Save { return { v: 1, seed: this.seed, diff: this.diff, lives: this.lives - (this.caught > 0 ? 1 : 0), items: this.items.map(i => ({ ...i, st: i.st === 'hand' ? 'lie' : i.st })), seen: [...this.seen], told: [...this.told], lift: this.lift, time: this.time, pool: [...this.pool], post: [...this.post], cage: [...this.cage], kostya: this.kostya } }
  emit(t: string, o: Partial<Ev> = {}) { this.ev.push({ t, ...o }) }
  private at(o: { x: number; z: number }, y = 1.4) { return { x: o.x, y: floorY(o.x, o.z) + y, z: o.z } }
  tell(s: string, wait = 1.5) { if (this.told.has(s)) return; this.told.add(s); this.radio.push([wait, s]) }

  private scatter() {
    const byRoom = new Map<string, number[]>(); spots.forEach((s, i) => byRoom.set(s.room, [...(byRoom.get(s.room) ?? []), i])); const used: string[] = []
    const take = (id: ItemId, not: string[], same = false) => { const r = [...byRoom.keys()].filter(k => !not.includes(k) && (same || !used.includes(k))), k = this.rng.pick(r), l = byRoom.get(k)!, s = spots[l.splice(this.rng.int(l.length), 1)[0]]; used.push(k); if (!l.length) byRoom.delete(k); this.items.push({ id, x: s.x, y: this.lay(s.x, s.z), z: s.z, st: 'lie' }) }
    take('crank', ['bend', 'clay', 'mine']); take('pin', ['bend', 'mine', 'store']); take('mask', ['sifon', 'bend', 'lake']); take('tank', ['sifon', 'lake', 'bend']); take('charge', ['hall', 'bend', 'clay']); take('blaster', ['hall', 'bend']); take('bandage', [], true); take('bandage', [], true)
  }
  /** высота лежащей вещи: в воде она видна у поверхности */
  private lay(x: number, z: number) { return Math.max(floorY(x, z) + (hyp(x - POOL.x, z - POOL.z) < 1.3 ? 0.12 : 0.05), wet(x, z) ? WATER + 0.05 : -99) }
  private spawnHunters() {
    const far = [room('hall'), room('nest'), room('lake'), room('paint'), room('mine')]; this.hunters = []
    for (let i = 0; i < this.D.n; i++) { const r = far[(i * 2 + this.rng.int(2)) % far.length], k = snap(r.x + 2, r.z + 2, 12), q = pos(k); this.hunters.push({ x: q.x, z: q.z, yaw: this.rng.next() * 6, st: 'patrol', t: 0, path: [], goal: -1, speed: 0, tx: 0, tz: 0, step: 0, click: 2 + i * 1.7, cool: 0, left: 0, say: 12 + i * 9, drop: -99, low: false, calm: 25, grace: 0 }) }
  }
  private wakeUp(first: boolean) {
    Object.assign(this.p, { x: HOOK.x, z: HOOK.z + 1.4, yaw: Math.PI, pitch: 0, crouch: false, eye: 0.5, run: 1, tired: false, air: 1, choke: 0, still: 0, hand: -1, clay: 0, lamp: true, charge: Math.max(0.6, this.p.charge), wake: 2.5 }); this.drops = []; this.stones = []; this.caught = 0; this.spawnHunters(); this.emit('wake', { n: first ? 0 : this.lost })
  }

  // ---------- шум
  /** r - на сколько метров слышно. loud - шум, который их не обманет: бросаются сразу */
  noise(x: number, z: number, r: number, mine = true) {
    this.hunters.forEach((h, i) => {
      const d = hyp(h.x - x, h.z - z), e = r * this.D.ear * (d < 3 || sight(h.x, h.z, x, z) ? 1 : 0.6) * (h.st === 'patrol' || h.st === 'feed' ? 1 : 1.2); if (d > e || (h.cool > 33 && r < 7)) return
      if (h.st === 'sniff' && mine) { if (h.grace <= 0) this.grab(i); return } if (h.st === 'sniff') h.cool = 6 /* камень увёл: не вернётся сразу */; h.tx = x; h.tz = z; h.calm = 0
      if (h.st === 'hunt') { h.goal = -1; return } if (mine && (d < e * 0.55 || h.st === 'search' || h.st === 'trail')) { this.hunt(h); return }
      if (h.st !== 'go') { h.st = 'listen'; h.t = 0.7; h.path = []; h.goal = -1; h.speed = 0; this.emit('alert', this.at(h)) }
    })
    if (r > 3 && mine) for (const s of SLEEP) if (hyp(s.x - x, s.z - z) < Math.min(r, 6) && this.hush <= 0) { this.hush = 8; this.emit('stir', this.at(s, 0.5)); if (!this.told.has('stir')) { this.told.add('stir'); this.emit('msg', { s: 'Спящие заворочались и позвали остальных. Здесь только крадучись.' }) } this.hunters.forEach(h => { if (h.st !== 'hunt') { h.st = 'go'; h.tx = x; h.tz = z; h.path = []; h.goal = -1 } }); break }
  }
  private hunt(h: Hunter) { if (h.st !== 'hunt') this.emit('hunt', this.at(h)); h.st = 'hunt'; h.t = 0; h.path = []; h.goal = -1 }
  private grab(i: number) { if (this.caught > 0 || this.end) return; this.caught = 0.001; this.by = i; const h = this.hunters[i]; h.speed = 0; if (this.p.hand >= 0) this.drop(true); this.emit('catch', this.at(h)) }
  get dist() { return this.hunters.reduce((m, h) => Math.min(m, hyp(h.x - this.p.x, h.z - this.p.z)), 99) }
  get chased() { return this.hunters.some(h => h.st === 'hunt') }

  // ---------- игрок
  hand() { return this.p.hand >= 0 ? this.items[this.p.hand] : null }
  look(): Target | null {
    if (this.caught > 0 || this.p.wake > 0) return null; const p = this.p, ey = floorY(p.x, p.z) + p.eye, cy = Math.cos(p.pitch), v = [-Math.sin(p.yaw) * cy, Math.sin(p.pitch), -Math.cos(p.yaw) * cy], hold = this.hand(); let best: Target | null = null, bs = 0.80
    const add = (kind: Kind, i: number, o: { x: number; z: number }, y: number, label: string, ok = true, reach = S.REACH) => { const dx = o.x - p.x, dy = y - ey, dz = o.z - p.z, flat = hyp(dx, dz), d = hyp(dx, dy, dz) || 1; if (flat > reach || d > reach + 1.2) return; const s = (dx * v[0] + dy * v[1] + dz * v[2]) / d + (flat < 0.5 ? 0.15 : 0); if (s > bs && sight(p.x, p.z, p.x + dx * 0.8, p.z + dz * 0.8)) { bs = s; best = { kind, i, label, ok, x: o.x, y, z: o.z } } }
    this.items.forEach((q, i) => { if (q.st === 'lie') add('item', i, q, q.y + 0.08, q.id === 'bandage' && p.blood <= 0 ? 'Бинт. Пока не нужен' : NAMES[q.id], q.id !== 'bandage' || p.blood > 0) }); notes.forEach((q, i) => add('note', i, q, q.y + 0.05, 'Прочитать'))
    add('clay', 0, CLAY, floorY(CLAY.x, CLAY.z) + 0.2, p.clay > 60 ? 'Вы уже в глине' : 'Обмазаться глиной', p.clay <= 60); add('kostya', 0, KOSTYA, floorY(KOSTYA.x, KOSTYA.z) + 0.4, this.kostya ? 'Костя' : 'Посмотреть, кто это', !this.kostya)
    const need = (set: Set<string>, ids: ItemId[]) => { const m = ids.filter(i => !set.has(i)); return { m, put: hold && m.includes(hold.id) } }
    const c = need(this.cage, ['crank', 'pin']); add('cage', 0, CAGE, floorY(CAGE.x, CAGE.z) + 1.1, c.put ? `Поставить: ${NAMES[hold!.id].toLowerCase()}` : c.m.length ? `Клеть. Нет: ${c.m.map(i => NAMES[i].toLowerCase()).join(', ')}` : this.fuse > 0 ? 'Держать: поднимать, пока не рвануло' : 'Держать: крутить лебёдку. Очень громко', !!c.put || !c.m.length, 2.9)
    const w = need(this.pool, ['mask', 'tank']); add('pool', 0, POOL, WATER + 0.1, w.put ? `Приготовить: ${NAMES[hold!.id].toLowerCase()}` : w.m.length ? `Чёрная вода. Нет: ${w.m.map(i => NAMES[i].toLowerCase()).join(', ')}` : 'Нырнуть', !!w.put || !w.m.length, 2.5)
    const b = need(this.post, ['charge', 'blaster']), pd = hyp(p.x - POST.x, p.z - POST.z) || 1, away = { x: POST.x + (p.x - POST.x) / pd * 1.45, z: POST.z + (p.z - POST.z) / pd * 1.45 }; add('post', 0, away, floorY(away.x, away.z) + 0.9, b.put ? `Заложить: ${NAMES[hold!.id].toLowerCase()}` : b.m.length ? `Опорный столб. Нет: ${b.m.map(i => NAMES[i].toLowerCase()).join(', ')}` : this.fuse > 0 ? 'Горит. Бегите к клети' : this.cage.size < 2 ? 'Сначала почините клеть, иначе не уйти' : 'Поджечь шнур: 90 секунд', !!b.put || (!b.m.length && this.fuse <= 0 && this.cage.size === 2), 2.6)
    add('hole', 0, HOLE, floorY(HOLE.x, HOLE.z) + 1.1, this.told.has('r5') || this.kostya ? 'Лезть на голос' : 'Узкая щель. Тянет сухим воздухом', this.told.has('r5') || this.kostya, 2.3); return best
  }
  fuse = 0
  act(): { note?: number; kostya?: boolean } | null {
    const t = this.look(), p = this.p; if (!t || this.end) return null; if (!t.ok) { this.emit('nope'); return null } const h = this.hand(), put = (set: Set<string>) => { set.add(h!.id); h!.st = 'used'; p.hand = -1; this.emit('put', this.at(p)); this.noise(p.x, p.z, 5); this.emit('save') }
    if (t.kind === 'item') { const q = this.items[t.i]; if (q.id === 'bandage') { q.st = 'used'; p.blood = 0; this.emit('bandage'); this.emit('msg', { s: 'Кровь остановилась. По следу вас больше не найдут.' }); return null } if (p.hand >= 0) this.drop(true); q.st = 'hand'; p.hand = t.i; this.emit('pick'); if (q.id === 'crank' || q.id === 'pin') this.tell('r3'); this.tell('r2', 3); return null }
    if (t.kind === 'note') { this.seen.add('n' + t.i); this.emit('paper'); return { note: t.i } } if (t.kind === 'clay') { p.clay = 100; this.emit('clay'); this.noise(p.x, p.z, 2.5); this.emit('msg', { s: 'Глина холодная и жирная. Так вы пахнете пещерой.' }); return null }
    if (t.kind === 'kostya') { this.kostya = true; this.radio = []; this.emit('kostya'); this.tell('r6', 7); this.emit('save'); return { kostya: true } }
    if (t.kind === 'cage') { if (h && (h.id === 'crank' || h.id === 'pin') && !this.cage.has(h.id)) { put(this.cage); if (this.cage.size === 2) this.emit('msg', { s: 'Клеть готова. Крутить долго, и услышат все.' }) } return null }
    if (t.kind === 'pool') { if (h && (h.id === 'mask' || h.id === 'tank') && !this.pool.has(h.id)) put(this.pool); else this.finish('sifon'); return null }
    if (t.kind === 'post') { if (h && (h.id === 'charge' || h.id === 'blaster') && !this.post.has(h.id)) put(this.post); else { this.fuse = 90; this.lift = 0; this.emit('fuse'); this.emit('msg', { s: 'Шнур горит. Девяносто секунд до клети и наверх.' }); this.noise(p.x, p.z, 9) } return null }
    if (t.kind === 'hole') this.finish('dry'); return null
  }
  /** E зажата у клети */
  holdAct(dt: number) {
    if (this.cage.size < 2 || this.end || this.caught > 0) return; const t = this.look(); if (t?.kind !== 'cage') return; const was = this.lift; this.lift += dt; this.p.still = 0; if (Math.floor(was / 0.8) !== Math.floor(this.lift / 0.8)) { this.emit('crank', this.at(CAGE)); this.noise(this.p.x, this.p.z, 26) }
    if (this.lift >= S.LIFT) this.finish(this.fuse > 0 ? 'boom' : 'lift')
  }
  drop(quiet = false) { const h = this.hand(); if (!h) return; const k = snap(this.p.x - Math.sin(this.p.yaw) * 0.6, this.p.z - Math.cos(this.p.yaw) * 0.6), q = pos(k); Object.assign(h, { st: 'lie', x: q.x, z: q.z, y: this.lay(q.x, q.z) }); this.p.hand = -1; this.emit('drop'); if (!quiet) this.noise(q.x, q.z, 3) }
  throwStone() {
    const p = this.p; if (p.stone > 0 || this.caught > 0 || p.wake > 0) return; p.stone = this.lost > 0 ? 1.8 : 1.1; const far = 11 * Math.max(0.35, Math.min(1, 0.75 + p.pitch)), sx = -Math.sin(p.yaw), sz = -Math.cos(p.yaw); let d = 0.4; while (d < far && wallAt(p.x + sx * (d + 0.2), p.z + sz * (d + 0.2)) > 0.15) d += 0.2
    const x = p.x + sx * d, z = p.z + sz * d; this.stones.push({ x, z, t: 0.25 + d / 13 }); this.emit('throw', { x, y: floorY(x, z), z, n: 0.25 + d / 13 })
  }
  private finish(e: End) { if (this.end) return; this.end = e; this.emit('end', { s: e }) }

  step(dt: number, inp: Input) {
    if (this.end) return; const p = this.p; this.time += dt; this.hush -= dt
    if (this.caught > 0) { this.caught += dt; if (this.caught > 3.4) { this.lives--; if (this.lives <= 0) { this.finish('eaten'); return } p.blood = 1; if (this.fuse > 0) { this.fuse = 0; this.emit('msg', { s: 'Шнур затоптали.' }) } this.wakeUp(false); this.emit('save') } return }
    if (this.fuse > 0 && (this.fuse -= dt) <= 0) { this.finish('eaten'); return }
    if (p.wake > 0) { p.wake -= dt; p.eye += (1.6 - p.eye) * Math.min(1, dt * 1.2); p.yaw = inp.yaw; p.pitch = inp.pitch; return }
    this.move(dt, inp); this.hunters.forEach((h, i) => { if (!this.caught) this.think(h, i, dt) }); this.world(dt)
  }
  private move(dt: number, inp: Input) {
    const p = this.p; p.yaw = inp.yaw; p.pitch = inp.pitch; p.stone -= dt; const room = roofY(p.x, p.z) - floorY(p.x, p.z), must = room < 1.72; p.crouch = inp.crouch || must; const tall = p.crouch ? Math.min(0.95, room * 0.6) : Math.min(1.6, room * 0.68); p.eye += (tall - p.eye) * Math.min(1, dt * 9)
    // дыхание
    if (p.choke > 0) { p.choke -= dt; p.hold = false } else { if (inp.hold && !p.hold) this.emit('hold'); p.hold = inp.hold } if (p.hold) { p.air -= dt / S.LUNGS * (p.tired ? 1.4 : 1); if (p.air <= 0) { p.air = 0; p.choke = 2.4; p.hold = false; this.emit('gasp'); this.noise(p.x, p.z, 6) } } else p.air = Math.min(1, p.air + dt / 5)
    const l = Math.min(1, hyp(inp.mx, inp.mf)), foot = this.lost > 1 ? 0.86 : 1, run = inp.run && !p.crouch && inp.mf > 0 && !p.tired && l > 0.3 && !p.hold; p.run = Math.max(0, Math.min(1, p.run + (run ? -dt / 7.5 : dt / (l > 0.1 ? 13 : 8)))); if (p.run <= 0) { p.tired = true; this.emit('tired') } if (p.run > 0.4) p.tired = false
    const water = wet(p.x, p.z), v = (p.crouch ? S.SNEAK : run ? S.RUN * foot : S.WALK * foot) * (water ? 0.72 : 1) * l * (p.hold ? 0.6 : 1); p.moving = v > 0.05
    if (p.moving) {
      const k = 1 / Math.max(1, hyp(inp.mx, inp.mf)), s = Math.sin(p.yaw), c = Math.cos(p.yaw), n = Math.max(0.01, hyp(inp.mx * k, inp.mf * k)), dx = (inp.mx * c - inp.mf * s) * k / n * v * dt, dz = (-inp.mx * s - inp.mf * c) * k / n * v * dt; this.slide(p, dx, dz, S.R); p.still = 0
      p.step += v * dt; if (p.step > (run ? 1.35 : p.crouch ? 0.75 : 0.95)) { p.step = 0; const r = (run ? 13 : p.crouch ? 1.5 : 5) * (water ? 1.5 : 1) * (this.bony(p.x, p.z) ? 1.6 : 1); this.emit('step', { s: water ? 'wet' : this.bony(p.x, p.z) ? 'bone' : 'rock', n: run ? 1 : p.crouch ? 0.3 : 0.6 }); this.noise(p.x, p.z, r) }
      if (p.blood && !water && p.clay <= 0) { this.dropAt += v * dt; if (this.dropAt > 1.3) { this.dropAt = 0; this.drops.push({ x: p.x, z: p.z, t: this.time }); if (this.drops.length > 90) this.drops.shift() } }
    } else p.still += dt
    p.clay = Math.max(0, p.clay - dt * (water ? 12 : 1)); if (p.blood && (p.blood -= dt / 80) <= 0) { p.blood = 0; this.emit('msg', { s: 'Кровь запеклась.' }) }
    if (p.lamp) p.charge = Math.max(0, p.charge - dt / S.LAMP); if (inp.pump && !p.hold) { p.charge = Math.min(1, p.charge + dt * (this.lost > 0 ? 0.16 : 0.26)); p.still = 0; p.pump += dt; if (p.pump > 0.42) { p.pump = 0; this.emit('pump'); this.noise(p.x, p.z, 6.5) } }
    p.cool -= dt; if (p.cool <= 0 && !p.hold) { p.cool = 0.5; this.noise(p.x, p.z, p.tired || p.choke > 0 ? 3.4 : 1.25) } // дышим
  }
  private bony(x: number, z: number) { const r = roomAt(x, z)?.id; return r === 'bones' || (r === 'hall' && hyp(x - FIRE.x, z - FIRE.z) < 3.2) }
  private slide(o: { x: number; z: number }, dx: number, dz: number, r: number) { const n = Math.max(1, Math.ceil(hyp(dx, dz) / 0.08)); for (let i = 0; i < n; i++) { const a = dx / n, b = dz / n; if (this.ok(o.x + a, o.z + b, r)) { o.x += a; o.z += b } else { // вдоль стены: пробуем повернуть
      let go = false; for (const t of [0.5, -0.5, 1, -1, 1.35, -1.35]) { const c = Math.cos(t), s = Math.sin(t), q = c, nx = o.x + (a * c - b * s) * q, nz = o.z + (a * s + b * c) * q; if (this.ok(nx, nz, r)) { o.x = nx; o.z = nz; go = true; break } } if (!go) return } } }
  private ok(x: number, z: number, r: number) { return fits(x, z, r) && roofY(x, z) - floorY(x, z) > 0.9 }

  // ---------- людоед
  private walk(h: Hunter, x: number, z: number, v: number, dt: number) {
    const k = snap(x, z, 10); if (h.goal !== k) { h.goal = k; const a = snap(h.x, h.z, 6); h.path = path(a, k) ?? [] } while (h.path.length) { const q = pos(h.path[0]); if (hyp(q.x - h.x, q.z - h.z) < 0.3) h.path.shift(); else break }
    if (!h.path.length) { h.speed = 0; return true } let i = Math.min(3, h.path.length - 1); while (i > 0 && !this.straight(h, pos(h.path[i]))) i--; const q = pos(h.path[i]); if (i > 0) h.path.splice(0, i)
    const roof = roofY(h.x, h.z) - floorY(h.x, h.z); h.low = roof < 1.75; const d = hyp(q.x - h.x, q.z - h.z), sp = v * (h.low ? 0.62 : 1) * (wet(h.x, h.z) ? 0.8 : 1); h.speed += (sp - h.speed) * Math.min(1, dt * 6); const m = Math.min(d, h.speed * dt); h.x += (q.x - h.x) / d * m; h.z += (q.z - h.z) / d * m; h.yaw = turn(h.yaw, Math.atan2(q.x - h.x, q.z - h.z), dt * 8)
    h.step += m; if (h.step > (v > 3 ? 1.5 : 0.8)) { h.step = 0; this.emit('hstep', { ...this.at(h, 0.2), s: wet(h.x, h.z) ? 'wet' : 'foot', n: v > 3 ? 1 : 0.5 }) } return false
  }
  private straight(h: Hunter, q: { x: number; z: number }) { const d = hyp(q.x - h.x, q.z - h.z), n = Math.ceil(d / 0.15); for (let i = 1; i <= n; i++) if (!free[cell(h.x + (q.x - h.x) * i / n, h.z + (q.z - h.z) * i / n)]) return false; return true }
  private spotNear(x: number, z: number, r: number) { for (let i = 0; i < 12; i++) { const a = this.rng.next() * 6.283, d = r * (0.4 + 0.6 * this.rng.next()), k = cell(x + Math.sin(a) * d, z + Math.cos(a) * d); if (free[k] && sight(x, z, x + Math.sin(a) * d, z + Math.cos(a) * d)) return pos(k) } return { x, z } }
  private think(h: Hunter, i: number, dt: number) {
    const p = this.p, d = hyp(h.x - p.x, h.z - p.z), sp = this.D.speed * (this.lift > 0.5 || this.fuse > 0 ? 1.08 : 1), see = d < 2.6 && sight(h.x, h.z, p.x, p.z), frozen = p.still > 0.35 && p.hold; h.cool -= dt; h.t -= dt; h.calm += dt; h.grace -= dt
    // дотронулся
    if (!frozen && d < (h.st === 'hunt' ? 1.05 : 0.8) && (h.st === 'hunt' || (h.cool < 38 && (h.st !== 'sniff' || h.grace <= 0)))) { this.grab(i); return }
    // бежал прямо на замершего: встал у самого лица
    if (frozen && see && d < 1.35 && (h.st === 'hunt' || h.st === 'go' || h.st === 'search') && h.cool < 25) { this.smell(h); return }
    if ((h.click -= dt) < 0) { h.click = h.st === 'hunt' ? 0.5 : h.st === 'search' || h.st === 'listen' ? 1.1 : 2.6 + this.rng.next() * 2.4; this.emit('click', { ...this.at(h), n: h.st === 'hunt' ? 1 : 0.7 }) }
    if ((h.say -= dt) < 0 && h.st === 'patrol' && d > 6 && d < 24) { h.say = 30 + this.rng.next() * 35; this.emit('lure', { ...this.at(h), n: this.rng.int(5) }) }
    // чует: стоит рядом кто-то тёплый
    if (h.st !== 'sniff' && h.st !== 'hunt' && h.cool <= 0 && see && d < (p.clay > 0 ? 1.2 : 2)) { this.smell(h); return }
    if (p.blood && p.clay <= 0 && (h.st === 'patrol' || h.st === 'search') && this.time - h.drop > 14) { const q = this.drops.find(o => this.time - o.t < 35 && hyp(o.x - h.x, o.z - h.z) < 1.8); if (q) { h.drop = this.time; h.st = 'trail'; h.tx = q.x; h.tz = q.z; h.left = q.t; h.goal = -1; h.t = 40; this.emit('scent', this.at(h)) } }
    switch (h.st) {
      case 'patrol': { if (h.t > 0) { h.speed = 0; break } if (h.goal < 0 || h.tx === 0) { const l = rooms.filter(r => r.id !== 'pantry' || this.time > 150), near = this.time > 90 && this.rng.next() < 0.15 ? [...l].sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z)).slice(0, 4) : l, r = this.rng.pick(near), q = this.spotNear(r.x, r.z, r.r * 0.6); h.tx = q.x; h.tz = q.z } if (this.walk(h, h.tx, h.tz, 1.45 * sp, dt)) { h.goal = -1; h.tx = 0; h.t = 1.5 + this.rng.next() * 3.5 } break }
      case 'feed': case 'listen': h.speed = 0; h.yaw = turn(h.yaw, Math.atan2(h.tx - h.x, h.tz - h.z), dt * 5); if (h.t <= 0) { h.st = 'go'; h.goal = -1 } break
      case 'go': if (this.walk(h, h.tx, h.tz, 2.7 * sp, dt)) this.search(h, 6); break
      case 'hunt': if (this.walk(h, h.tx, h.tz, 5.05 * sp, dt)) this.search(h, 8); break
      case 'search': if (h.goal < 0 || !h.path.length) { const q = this.spotNear(h.tx, h.tz, 4.5); h.goal = -1; this.walk(h, q.x, q.z, 0, 0); if (h.path.length === 0) h.goal = -1 } if (h.goal >= 0) { const q = pos(h.goal); if (this.walk(h, q.x, q.z, 1.9 * sp, dt)) h.goal = -1 } if (h.t <= 0) { h.st = 'patrol'; h.goal = -1; h.tx = 0; h.t = 1; this.emit('lost', this.at(h)) } break
      case 'trail': if (this.walk(h, h.tx, h.tz, 2.5 * sp, dt)) { const n = this.drops.find(o => o.t > h.left && hyp(o.x - h.x, o.z - h.z) < 4.5); if (n && h.t > 0) { h.left = n.t; h.tx = n.x; h.tz = n.z; h.goal = -1 } else this.search(h, 5) } break
      case 'sniff': { h.yaw = turn(h.yaw, Math.atan2(p.x - h.x, p.z - h.z), dt * 5); if (!see || d > 3.2) { h.tx = p.x; h.tz = p.z; this.search(h, 7); break } if (h.grace > 0) { h.speed = 0; break /* поднял голову: есть миг замереть */ } if (d > 0.98) { const m = Math.min(d - 0.95, 1.1 * dt); const x = h.x + (p.x - h.x) / d * m, z = h.z + (p.z - h.z) / d * m; if (fits(x, z, 0.2)) { h.x = x; h.z = z } h.speed = 0.7 } else h.speed = 0; if (p.moving || (d < 1.6 && !p.hold)) { this.grab(i); return } if (h.t <= 0) { h.cool = 40; h.st = 'patrol'; h.goal = -1; h.t = 0; const q = rooms.filter(r => hyp(r.x - h.x, r.z - h.z) > 12), r = this.rng.pick(q); h.tx = r.x; h.tz = r.z; this.emit('away', this.at(h)); this.tell('r4', 5) } break }
    }
    for (let j = 0; j < i; j++) { const o = this.hunters[j], q = hyp(o.x - h.x, o.z - h.z); if (q < 0.7 && q > 0.01) { const x = h.x + (h.x - o.x) / q * dt, z = h.z + (h.z - o.z) / q * dt; if (fits(x, z, 0.25)) { h.x = x; h.z = z } } }
  }
  private smell(h: Hunter) { h.st = 'sniff'; h.grace = 0.9; h.speed = 0; h.t = this.p.clay > 0 ? 2.2 : 3.2 + this.rng.next() * 1.4; h.path = []; h.goal = -1; this.emit('sniff', this.at(h)) }
  private search(h: Hunter, t: number) { h.st = 'search'; h.t = t; h.goal = -1; h.path = []; h.speed = 0 }

  private world(dt: number) {
    const p = this.p; for (const s of this.stones) { s.t -= dt; if (s.t <= 0) { this.emit('stone', { x: s.x, y: floorY(s.x, s.z), z: s.z }); this.noise(s.x, s.z, 12, false) } } this.stones = this.stones.filter(s => s.t > 0)
    const r = roomAt(p.x, p.z); if (r && !this.seen.has('z' + r.id)) { this.seen.add('z' + r.id); this.emit('zone', { s: r.name }); if (r.id === 'hall') this.tell('r2', 4); if (r.id === 'dry' && !this.kostya) this.tell('r5', 2) }
    if (this.time > 300 && !this.kostya) this.tell('r5'); for (const q of this.radio) q[0] -= dt; if (this.radio.length && this.radio[0][0] <= 0 && !this.chased) { const [, s] = this.radio.shift()!; this.emit('radio', { s }) }
    if ((this.odd -= dt) < 0) { this.odd = 45 + this.rng.next() * 50; if (this.dist > 9 && this.D.n) { const k = this.rng.int(4), a = p.yaw + Math.PI + (this.rng.next() - 0.5), q = { x: p.x + Math.sin(a) * -3, z: p.z + Math.cos(a) * -3 }; this.emit('odd', { ...this.at(q), n: k }) } }
    if ((this.fed -= dt) < 0) { this.fed = 0.5; this.drops = this.drops.filter(o => this.time - o.t < 60) }
  }
}


