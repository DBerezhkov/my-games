/** Комната: лобби, отсчёт, матч, итоги, возврат после обрыва. Роли знает только сервер, общей схемы состояния нет. */
import { CODE, NET, TIME, cleanName, parse, pick, rng, type Lobby, type Phase, type Pref } from '@fifth/shared/index'
import type { Hero } from '@fifth/content/index'
import { Room, ServerError, type Client } from '@colyseus/core'
import { randomInt } from 'node:crypto'
import { Match, type Player } from './match'
import { View } from './view'

type Seat = { key: string, name: string, hero: Hero, pref: Pref, ready: boolean, on: boolean, ping: number, client: Client | null, view: View | null, wasMonster: boolean }
export class CampRoom extends Room {
  maxClients = 5; patchRate = null; maxMessagesPerSecond = 90; protected seats: Seat[] = []; protected phase: Phase = 'lobby'; protected count = 0; protected match: Match | null = null; private host = ''; private acc = 0; protected training = false; private side: 'human' | 'monster' = 'human'; private beat = 0
  protected seed() { return randomInt(1, 2 ** 31) }
  onCreate(o: { training?: boolean } = {}) {
    this.roomId = Array.from({ length: 6 }, () => CODE[randomInt(CODE.length)]).join(''); this.training = o.training === true; if (this.training) this.maxClients = 1; void this.setPrivate(true)
    const on = <T>(type: string, p: (m: unknown) => T | null, f: (s: Seat, m: T, c: Client) => void) => this.onMessage(type, (c: Client, m: unknown) => { const s = this.seats.find(v => v.key === c.sessionId), v = p(m); if (s && v !== null) f(s, v, c) })
    const any = () => true, game = (f: (m: Match, s: Seat) => string | void) => (s: Seat, _m: unknown, c?: Client) => { if (!this.match || this.phase !== 'playing') return; const no = f(this.match, s); if (no) c?.send('no', no) }
    const refuse = (s: Seat, c: Client, q: number, f: (m: Match) => string) => { if (!this.match || this.phase !== 'playing') return; const w = f(this.match); if (w) c.send('no', { w, q }) } // с номером: клиент бросает только ту работу, которой отказали
    on('setup', parse.setup, (s, m) => { if (this.phase !== 'lobby' && this.phase !== 'countdown') return; if (m.hero) s.hero = m.hero; if (m.pref) s.pref = m.pref; if (m.ready !== undefined) s.ready = m.ready; if (this.phase === 'countdown' && m.ready === false) this.phase = 'lobby'; this.tell() })
    on('start', any, s => { if (s.key === this.host) this.startCount() }); on('again', any, s => { if (this.phase === 'results') { if (this.training) return this.begin(); this.toLobby(); s.ready = true; this.tell() } })
    on('lat', m => typeof m === 'number' && m >= 0 && m < 9999 ? Math.round(m) : null, (s, m) => { s.ping = m })
    on('in', parse.input, (s, m) => this.match?.input(s.key, m)); on('halt', any, s => this.match?.halt(s.key))
    on('act', parse.act, (s, m, c) => refuse(s, c, m.q, g => g.begin(s.key, m.q, m.kind, s.view!.unmask(m.id)))); on('hold', parse.hold, (s, m) => this.match?.hold(s.key, m.q)); on('release', any, s => this.match?.release(s.key))
    on('slot', parse.slot, (s, m) => this.match?.select(s.key, m.n)); on('use', m => { const v = parse.slot(m), q = parse.hold(m); return v && q ? { ...v, ...q } : null }, (s, m, c) => refuse(s, c, m.q, g => g.use(s.key, m.n, m.d, m.q))); on('drop', any, game((g, s) => g.drop(s.key)))
    on('torch', any, s => this.match?.torch(s.key)); on('phrase', parse.phrase, (s, m) => this.match?.phrase(s.key, m)); on('code', parse.code, (s, m, c) => game((g, s) => { const r = g.enter(s.key, m); c.send('code', r); return '' })(s, m, c))
    on('skill', m => parse.look(m) ?? '', (s, m, c) => game((g, s) => g.ability(s.key, s.view!.unmask(m || 'e0')))(s, m, c)); on('jump', any, game((g, s) => g.jump(s.key))); on('attack', any, game((g, s) => g.attack(s.key)))
    on('sample', parse.look, (s, m, c) => game((g, s) => g.sample(s.key, s.view!.actor(Number(m.slice(1)))))(s, m, c)); on('unsample', any, s => this.match?.release2(s.key))
    if (this.training) on('train', m => m === 'side' || m === 'reset' || m === 'dummy' ? m : null, (_s, m) => { if (m === 'dummy') { for (const a of this.match?.actors ?? []) if (a.bot) a.bot.go = !a.bot.go } else { if (m === 'side') this.side = this.side === 'human' ? 'monster' : 'human'; this.begin() } })
    let last = performance.now(); this.setTimestep(() => { const now = performance.now(), d = (now - last) / 1000; last = now; this.step(d) }, NET.tick * 1000 / 2) // свои часы: у комнаты без патчей clock тикает из двух мест
  }
  onAuth(_c: Client, o: unknown) { const name = cleanName((o as { name?: unknown } | null)?.name); if (!name) throw new ServerError(4400, 'name'); if (this.phase !== 'lobby') throw new ServerError(4409, 'started'); return { name } }
  onJoin(c: Client, _o: unknown, auth: { name: string }) {
    const used = this.seats.map(s => s.hero), hero = (['marcus', 'sofia', 'emily', 'jake'] as Hero[]).find(h => !used.includes(h)) ?? 'marcus'
    this.seats.push({ key: c.sessionId, name: auth.name, hero, pref: 'any', ready: false, on: true, ping: 0, client: c, view: null, wasMonster: false }); if (!this.host) this.host = c.sessionId; if (this.phase === 'countdown') this.phase = 'lobby'; if (this.training) this.begin(); this.tell()
  }
  async onDrop(c: Client) {
    const s = this.seats.find(v => v.key === c.sessionId); if (!s) return; s.on = false; s.client = null; s.ready = false; if (this.phase === 'countdown') this.phase = 'lobby'; const a = this.match?.by(s.key); if (a) { a.on = false; this.match!.halt(s.key) } if (this.host === s.key) this.passHost(); this.tell()
    try { await this.allowReconnection(c, NET.reconnect) } catch { /* окно вышло: дальше onLeave */ }
  }
  onReconnect(c: Client) {
    const s = this.seats.find(v => v.key === c.sessionId); if (!s) return; s.client = c; s.on = true; const a = this.match?.by(s.key); if (a) { a.on = true; a.off = 0; a.q = 0; a.queue = [] } s.view?.reset(); if (!this.seats.some(v => v.key === this.host && v.on)) this.host = s.key
    this.tell(); if (this.phase === 'results' && this.match?.results) c.send('results', this.match.results)
  }
  onLeave(c: Client) {
    const s = this.seats.find(v => v.key === c.sessionId); if (!s) return; this.seats = this.seats.filter(v => v !== s); if (this.phase === 'countdown') this.phase = 'lobby'; const m = this.match, a = m?.by(s.key)
    if (m && a && !m.ended) { a.on = false; if (a.mon) m.end('void'); else if (!a.fate) m.die(a, 'left') } if (this.host === s.key) this.passHost(); this.tell()
  }
  private passHost() { this.host = (this.seats.find(s => s.on) ?? this.seats[0])?.key ?? '' }
  protected startCount() { if (this.phase !== 'lobby' || this.seats.length < 2 || this.seats.length > 5 || this.seats.some(s => !s.on || (!s.ready && s.key !== this.host))) return; this.phase = 'countdown'; this.count = NET.countdown; this.tell() }
  protected roles(r: () => number): string { const want = this.seats.filter(s => s.pref === 'monster'), can = this.seats.filter(s => s.pref !== 'human'), fresh = (a: Seat[]) => { const b = a.filter(s => !s.wasMonster); return b.length ? b : a }; return pick(r, want.length ? fresh(want) : can.length ? fresh(can) : fresh(this.seats)).key }
  protected make(seed: number, players: Player[]) { return new Match(seed, players, this.training) }
  protected begin() {
    const seed = this.seed(), r = rng(seed ^ 0x5f5f), mon = this.training ? (this.side === 'monster' ? this.seats[0]!.key : '') : this.roles(r), heroes: Record<string, number> = {}, accs = [0, 1, 2, 3].sort(() => r() - 0.5)
    const list = this.seats.map(s => { const n = heroes[s.hero] = (heroes[s.hero] ?? -1) + 1; s.wasMonster = s.key === mon; s.view = new View(s.key); return { key: s.key, name: s.name, hero: s.hero, acc: n ? accs[(n - 1) % 4]! + 1 : 0, monster: s.key === mon } })
    const order = [...list].sort(() => r() - 0.5); this.match = this.make(seed, order); if (this.training) this.dummies(this.match); this.phase = 'playing'; this.acc = 0; this.tell()
  }
  /** Тренировка: манекены ходят по маршруту у щитовой, игрок появляется рядом. */
  private dummies(m: Match) {
    const p = m.actors[0]!, loop: [number, number][] = [[86.9, 39.2], [83.2, 42.5], [80, 45.5], [76, 45.5], [74, 48], [76, 45.5], [80, 45.5], [83.2, 42.5]], add = (hero: Hero, name: string, monster: boolean, route: [number, number][], work?: string) => { const a = m.add({ key: 'dummy' + m.actors.length, name, hero, acc: 0, monster }, route[0]![0], route[0]![1]); a.bot = { route, i: 0, wait: 4, work, go: true }; a.a = Math.PI; return a }
    m.open[MAP_W] = true; m.time = TIME.graceNoAttack; const marcus: [number, number][] = [[85.3, 39.2], [84.2, 41.6], [85.3, 39.2]]; add('marcus', 'Маркус', false, marcus, 'panel'); m.steps.fuse = 1
    if (p.monster) { p.x = 76; p.z = 52; p.mon!.dash = 0; add('emily', 'Эмили', false, [[74, 48], [62, 57], [52, 57], [62, 57]]) } else { p.x = 76.3; p.z = 47; const d = add('marcus', 'Маркус', true, loop, 'panel'); d.x = 74; d.z = 46; d.bot!.i = 5; d.bot!.wait = 0; const k = d.mon!; k.state = 'disguised'; k.left = 1e9; k.mask = { look: { h: 'marcus', c: 0, w: 0 }, name: 'Маркус', item: 'fuel', torch: 0 }; p.slots = ['mirror', 'flare'] }
  }
  private toLobby() { this.phase = 'lobby'; this.match = null; for (const s of this.seats) { s.ready = false; s.view = null } }
  protected step(dt: number) {
    if (++this.beat % 80 === 0 && this.phase === 'lobby') this.tell()
    if (this.phase === 'countdown') { const c = Math.ceil(this.count); this.count -= dt; if (this.count <= 0) this.begin(); else if (Math.ceil(this.count) !== c) this.tell(); return } const m = this.match; if (this.phase !== 'playing' || !m) return
    this.acc = Math.min(this.acc + dt, NET.tick * NET.maxCatchUp); let ran = false; while (this.acc >= NET.tick - 1e-6 && !m.ended) { this.acc -= NET.tick; m.tick(); ran = true } if (!ran && !m.ended) return
    for (const s of this.seats) if (s.client && s.view) { const v = s.view.snap(m); if (v) s.client.send('s', v) } m.noises = []; m.says = []
    if (m.ended) { this.phase = 'results'; for (const s of this.seats) s.client?.send('results', m.results); this.tell() }
  }
  protected tell() { const base: Omit<Lobby, 'you'> = { code: this.roomId, phase: this.phase, count: Math.max(0, Math.ceil(this.count)), training: this.training, members: this.seats.map((s, i) => ({ id: String(i), name: s.name, hero: s.hero, pref: s.pref, ready: s.ready, host: s.key === this.host, on: this.phase === 'playing' ? true : s.on, ping: this.phase === 'playing' ? 0 : s.ping })) }; this.seats.forEach((s, i) => s.client?.send('lobby', { ...base, you: String(i) })) }
}
/** Дверь щитовой, открытая в тренировке. */
import { MAP } from '@fifth/shared/index'
const MAP_W = MAP.doors.find(d => d.b === 5 && d.axis === 'z')!.id
