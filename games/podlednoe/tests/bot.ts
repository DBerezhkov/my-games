import { noInput } from '../../../shared/horror/play'
import { hyp, type Spot } from '../../../shared/horror/world'
import { type Box, Game } from '../src/sim/game'
import { cell, IN, local, N, THIN, WATER } from '../src/sim/map'
/** Играет обычными нажатиями: идёт по пути, наводит взгляд, жмёт и держит E, сыплет снег */
export class Bot {
  inp = noInput(); log: string[] = []; waited = 0; private lose = 0; warming = false
  constructor(public g: Game, public smart = true) { this.inp.yaw = g.p.yaw; this.inp.run = !smart; if (smart) g.press('lamp') }
  tick(n = 1) { for (; n > 0; n--) { this.g.step(1 / 60, this.inp); for (const e of this.g.ev.splice(0)) { if (e.t === 'wake') { this.lose++; this.inp.yaw = this.g.p.yaw } if (!['step', 'sfx', 'groan', 'save'].includes(e.t)) this.log.push(`${this.g.time.toFixed(0)} ${e.t} ${e.s ?? ''}`) } } }
  private stop() { this.inp.mf = this.inp.mx = 0; this.inp.held.clear(); this.inp.use = false }
  /** рефлексы. true - этот кадр занят */
  private care(next?: Spot): boolean {
    const g = this.g, b = g.b, p = g.p, m = g.m; if (g.swim) { this.stop(); this.inp.use = true; this.tick(); if (!g.swim) this.stop(); return true } if (g.caught > 0) { this.stop(); this.tick(); return true } if (!this.smart) return false
    if (b.st === 'wind' && b.t > 0.5 && hyp(b.tx - p.x, b.tz - p.z) < 3.4) { let best = -1e9, yaw = 0; for (let a = 0; a < 6.283; a += 0.39) { let ok = 0; for (let d = 0.5; d < 4; d += 0.5) { const x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d; if (!m.w.fits(x, z, 0.3)) break; ok = d } const x = p.x - Math.sin(a) * ok, z = p.z - Math.cos(a) * ok, s = Math.min(3.6, hyp(x - b.tx, z - b.tz)) + (m.clear(x, z) ? 0 : 0.8) - (m.at(x, z) === THIN ? 1 : 0); if (s > best) { best = s; yaw = a } } this.stop(); this.inp.yaw = yaw; this.inp.mf = 1; this.inp.run = true; this.tick(); this.inp.run = false; return true }
    const d = g.dist; if (g.bare || g.tent) { this.waited = Math.max(0, this.waited - 1 / 60); return false } if (b.st === 'check' && d < 7.5 && this.waited < 14) { this.stop(); this.waited += 1 / 60; this.tick(); return true }
    if (next && m.clear(next.x, next.z) && d < 15 && !['lured', 'dead', 'ram'].includes(b.st) && this.waited < 20) { this.stop(); this.waited += 1 / 60; this.tick(); return true } if (d > 16) this.waited = Math.max(0, this.waited - 1 / 90); return false
  }
  goto(x: number, z: number, stop = 0.35, max = 200): boolean {
    const g = this.g, p = g.p; let path: Spot[] = [], age = 99, l = this.lose
    for (let t = 0; t < max * 60 && !g.end; t++) {
      if (this.lose !== l) return false; if (hyp(x - p.x, z - p.z) < stop) { this.stop(); return true } if (this.care(path[Math.min(2, path.length - 1)])) { age += 0.3; continue }
      if (this.smart && !this.warming && g.warm < 0.35) { if (!this.heat()) return false; age = 99; continue }
      if (age++ > 45) { age = 0; const m = g.m; path = m.w.path(p.x, p.z, x, z, this.smart ? (u, v) => { const k = cell(u, v); return m.snow[k] || m.home[k] ? 0 : m.kind[k] === THIN ? 9 : 2.5 } : undefined) ?? []; if (!path.length && hyp(x - p.x, z - p.z) > 1.2) { m.keep(p); path = m.w.path(p.x, p.z, x, z) ?? [] } }
      while (path.length && hyp(path[0].x - p.x, path[0].z - p.z) < 0.42) path.shift(); const q = path[0] ?? { x, z }; this.inp.yaw = Math.atan2(p.x - q.x, p.z - q.z); this.inp.pitch = -0.3; this.inp.mf = 1; this.inp.run = !this.smart || (g.b.st === 'hunt' && g.dist < 14)
      this.inp.held.clear(); if (this.smart && g.have.has('bucket') && g.b.st !== 'hunt') { const n = path[2] ?? q, bare = g.m.clear(n.x, n.z); if (bare ? g.load > 0 : g.load < Math.min(5, g.cap) && g.dist > 8) this.inp.held.add('snow') } this.tick()
    } this.stop(); return false
  }
  /** погреться в ближайшей палатке с дровами */
  heat(): boolean { const g = this.g, l = g.m.tents.filter(t => g.stove[t.i] > 0.15).sort((a, b) => hyp(a.x - g.p.x, a.z - g.p.z) - hyp(b.x - g.p.x, b.z - g.p.z)), t = l[0]; if (!t) return true; this.warming = true; const s = local(t, -0.6, 0.6), ok = this.goto(s.x, s.z); if (ok) for (let i = 0; i < 60 * 14 && g.warm < 0.9 && g.stove[t.i] > 0 && !g.end; i++) this.tick(); this.warming = false; return ok }
  /** навести взгляд на вещь и нажать или подержать */
  use(o: Spot, y: number, want: RegExp, at?: Spot, near = 0.35): unknown {
    for (let k = 0; k < 14 && !this.g.end; k++) { const g = this.g, p = g.p, s = at ?? o; if (!this.goto(s.x, s.z, at ? near : 1.15)) continue; let ok = false; for (const dy of [0, 0.15, -0.15, 0.3, -0.3]) { const dx = o.x - p.x, dz = o.z - p.z; this.inp.yaw = Math.atan2(-dx, -dz); this.inp.pitch = Math.atan2(y + dy - p.eye, Math.max(0.15, hyp(dx, dz))); this.tick(); const t = g.look(); if (t && want.test(t.label)) { ok = t.ok; break } } if (!ok) { if (g.caught || g.swim || g.end) continue; const t = g.look(); if (k > 9) throw new Error(`не навестись ${want}: вижу ${t?.label}, стою ${p.x.toFixed(1)} ${p.z.toFixed(1)}, вещь ${o.x.toFixed(1)} ${o.z.toFixed(1)}`); this.tick(20); continue }
      const t = g.look()!; if (!t.hold) { const r = g.act() ?? true; this.tick(); return r } this.inp.use = true; const l = this.lose; let done = false; for (let i = 0; i < 60 * 6 && !g.end && this.lose === l; i++) { const lab = g.look(); if (!lab || lab.label !== t.label) { done = true; break } if (this.smart && g.b.st === 'wind' && hyp(g.b.tx - p.x, g.b.tz - p.z) < 3) break; this.tick() } this.inp.use = false; this.tick(); if (g.end || (done && !g.swim && this.lose === l)) return true } return false
  }
  tentAt(i: number, x: number, z: number) { return local(this.g.m.tents[i], x, z) }
  box(item: string, one?: Box) { const g = this.g, b = one ?? g.boxes.find(b => b.item === item && !b.open); if (!b) return true; const at = b.kind === 'crate' ? undefined : this.tentAt(b.tent, b.kind === 'box' ? 0.55 : 0.75, b.kind === 'box' ? 0.75 : -0.45); return this.use(b, b.kind === 'bag' ? 0.25 : 0.35, /Открыть|Обыскать/, at) }
  read(n: number) { const q = this.g.papers.find(p => p.n === n)!, t = this.g.m.tents[[0, 1, 2, 3, 4, -1, 5, 6][n]]; return this.use(q, q.y, /Прочитать/, t ? local(t, -0.65, 0.1) : undefined) }
  ask(i: number) { return this.use(this.tentAt(i, IN.man[0], IN.man[1]), 1.05, /Тронуть|Спросить/, this.tentAt(i, 0, 0.75)) }
  cut(i: number) { return this.use(this.tentAt(i, IN.hole[0], IN.hole[1]), 0.25, /Перерезать/, this.tentAt(i, 0.75, -0.8)) }
  first() { const g = this.g; this.box('bucket'); const s = this.tentAt(0, 0, 3.4); if (this.smart) { this.goto(s.x, s.z); for (let i = 0; i < 60 * 40 && !g.met; i++) this.tick() } }
  /** ищет вещи, не зная, где они: по палаткам от ближней к дальней, открывает всё подряд */
  search(want: string[]) { const g = this.g; for (let k = 0; k < 40 && !g.end && want.some(w => !g.have.has(w)); k++) { const l = g.boxes.filter(b => !b.open && b.tent > 2).sort((a, b) => hyp(a.x - g.p.x, a.z - g.p.z) - hyp(b.x - g.p.x, b.z - g.p.z)); if (!l.length) break; this.box(l[0].item, l[0]) } }
  radio() { const g = this.g; if (this.smart) { const s = this.tentAt(2, 0, 1); this.goto(s.x, s.z) } this.search(['battery']); for (let k = 0; k < 12 && !g.end && g.thaw < 1; k++) { const l = g.m.tents.filter(t => g.stove[t.i] > 0.3 || g.warm > 0.98).sort((a, b) => hyp(a.x - g.p.x, a.z - g.p.z) - hyp(b.x - g.p.x, b.z - g.p.z)), s = local(l[0] ?? g.m.tents[0], -0.6, 0.6); this.warming = true; if (this.goto(s.x, s.z)) for (let i = 0; i < 60 * 50 && g.thaw < 1 && g.tent && !g.end; i++) this.tick(); this.warming = false } for (let k = 0; k < 8 && !g.end && !g.called; k++) this.use(this.tentAt(2, 0, -1.35), 0.85, /Поставить/, this.tentAt(2, 0, 0.15)) }
  /** ракета и катер */
  leave() { const g = this.g; for (let k = 0; k < 60 && !g.end && !g.shot; k++) { if (!this.goto(g.m.exit.x, g.m.exit.z, 3)) continue; this.inp.pitch = 0.9; this.tick(2); if (g.time < g.R.near && !g.end) { if (this.smart) { this.heat(); const l = this.lose; while (g.time < g.R.near && !g.end && this.lose === l) if (!this.care()) { if (!g.tent) break; this.tick() } } else while (g.time < g.R.near && !g.end && g.p.still < 999 && !g.tent) if (!this.care()) this.tick(); continue } if (/Пустить/.test(g.look()?.label ?? '')) { g.act(); this.tick() } } this.board() }
  board() { const g = this.g; for (let i = 0; i < 60 * 200 && !g.end; i++) { if (g.boat === 0) { if (this.goto(g.m.exit.x, g.m.exit.z, 0.5, 20)) { const p = g.p, dx = g.m.boat.x - p.x, dz = g.m.boat.z - p.z; this.inp.yaw = Math.atan2(-dx, -dz); this.inp.pitch = Math.atan2(0.7 - p.eye, hyp(dx, dz)); this.tick(); if (/катер/.test(g.look()?.label ?? '')) { g.act(); this.tick() } } continue } if (!this.smart) { this.stop(); if (!this.care()) this.tick(); continue } if (this.care()) continue; if (g.bare) { let b: Spot | null = null, bd = 1e9; for (let k = 0; k < N * N; k++) if (g.m.snow[k] && g.m.kind[k] !== WATER && !g.m.solid[k]) { const q = { x: k % N + 0.5, z: Math.floor(k / N) + 0.5 }, d = hyp(q.x - g.p.x, q.z - g.p.z) + hyp(q.x - g.m.exit.x, q.z - g.m.exit.z) * 0.4; if (d < bd) { bd = d; b = q } } if (b) { this.goto(b.x, b.z, 0.4, 4); continue } } this.stop(); this.tick() } }
  /** найти и бросить рыбу в ближнюю уличную лунку */
  bait() { const g = this.g, h = g.m.holes.slice(8).sort((a, b) => Math.abs(hyp(a.x - g.m.buran.x, a.z - g.m.buran.z) - 14) - Math.abs(hyp(b.x - g.m.buran.x, b.z - g.m.buran.z) - 14))[0]; return this.use(h, 0.05, /рыбу/) }
  /** утопить снегоход */
  sink() {
    const g = this.g, B = g.buran, q = g.m.buran; this.use(g.m.body, 0.55, /Прочитать/); this.search(['canister', 'bur']); while (g.flares < 1 && !g.end) { const l = g.boxes.filter(b => !b.open); if (!l.length) break; this.box(l[0].item, l[0]) }
    for (let k = 0; k < 60 && !g.end && !B.run && !g.dead; k++) { const i = B.drill.indexOf(false); if (g.fish && g.b.st !== 'lured' && k % 3 === 0) this.bait(); if (i >= 0) { const d = g.drillAt(i); this.use(d, 0.02, /Бурить/, undefined) } else this.use(q, 0.75, /канистр|Завести/, { x: q.x - 0.95, z: q.z }) }
    for (let i = 0; i < 60 * 60 && !g.end && !g.dead; i++) { const x = g.p.x - q.x, z = g.p.z - q.z, d = Math.max(0.5, hyp(x, z)); if (d < 13) this.goto(q.x + x / d * 15, q.z + z / d * 15, 2, 3); else this.tick() } this.board()
  }
  /** обычное прохождение до катера */
  run() { this.first(); if (this.smart) this.ask(1); this.radio(); this.search(['pistol', 'shells']); this.leave(); return this.g.end }
}
