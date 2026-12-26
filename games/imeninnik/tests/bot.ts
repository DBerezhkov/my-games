import { type Diff, noInput } from '../../../shared/horror/play'
import { hyp, type Spot } from '../../../shared/horror/world'
import { Game } from '../src/sim/game'
import { CAR, type DoorId, DOORS, floorY, GLASS, hideAt, hides, type ItemId, STAGE, suits } from '../src/sim/map'
import type { End } from '../src/sim/text'
/** Играет только кнопками: ходит, вертит головой, жмёт «взять», снимает и надевает голову. careful - соблюдает правило, иначе бежит напролом без головы */
export class Bot {
  g: Game; inp = noInput(); private path: Spot[] = []; private key = ''; private age = 0; log: string[] = []; private react = 0; /** живой человек иногда зевает просьбу и не сразу замечает, что его видят */ private slip = 1; private alarm = 0; private lay = 0; private searched = new Set<number>(); private used = new Set<number>(); private r: () => number; stuck = 0; notes: number[] = []; why = ''
  constructor(seed: number, d: Diff, public goal: End, public careful = true, g?: Game) { this.g = g ?? new Game(seed, d); this.inp.yaw = this.g.p.yaw; let s = seed * 7 + 1; this.r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }
  tick() { const g = this.g; g.step(1 / 60, this.inp); for (const e of g.ev.splice(0)) { if (e.t !== 'sfx' && e.t !== 'step') this.log.push(`${g.time.toFixed(0)} ${e.t} ${e.s ?? ''}`); if (e.t === 'turn' || e.t === 'wake') { this.inp.yaw = g.p.yaw; this.inp.pitch = 0; this.key = '' } } }
  private stop() { this.inp.mf = this.inp.mx = 0; this.inp.run = false; this.inp.use = false }
  private go(x: number, z: number, stop = 0.25, run = false) {
    const g = this.g, p = g.p; if (g.hid >= 0) { this.leave(); return false } if (hyp(x - p.x, z - p.z) < stop) { this.stop(); return true } const k = `${x.toFixed(1)} ${z.toFixed(1)}`; if (k !== this.key || this.age++ > 45) { this.key = k; this.age = 0; this.path = g.w.path(p.x, p.z, x, z) ?? []; if (!this.path.length && !g.w.path(p.x, p.z, x, z)) { this.why = `нет пути ${g.room} -> ${k}`; this.stop(); this.stuck++; return false } }
    while (this.path.length && hyp(this.path[0].x - p.x, this.path[0].z - p.z) < 0.3) this.path.shift(); const q = this.path[0] ?? { x, z }; this.inp.yaw = Math.atan2(p.x - q.x, p.z - q.z); this.inp.pitch = 0; this.inp.mf = 1; this.inp.run = run; this.inp.use = false; return false
  }
  private face(x: number, y: number, z: number) { const p = this.g.p; this.inp.yaw = Math.atan2(p.x - x, p.z - z); this.inp.pitch = Math.atan2(y - floorY(p.x, p.z) - p.eye, hyp(x - p.x, z - p.z)) }
  private leave() { this.stop(); const g = this.g; this.inp.pitch = 0; if (g.look()?.label === 'Вылезти') g.act() }
  /** откуда дотянуться */
  private stand(x: number, z: number, y = 1): Spot { const g = this.g; let b: Spot = { x, z }, bd = 1e9; for (let r = 0.5; r < 1.7; r += 0.2) for (let a = 0; a < 6.28; a += 0.4) { const q = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r }; if (Math.hypot(r, y - 1.6) > 1.8 || !g.w.fits(q.x, q.z, 0.33) || !g.w.sight(q.x, q.z, q.x + (x - q.x) * 0.85, q.z + (z - q.z) * 0.85, Math.max(0.2, y)) || Math.abs(floorY(q.x, q.z) - floorY(x, z)) > 1) continue; const l = g.w.path(g.p.x, g.p.z, q.x, q.z); if (!l) continue; const d = l.length * 0.25 + r + (this.careful ? this.open(q) : 0); if (d < bd) { bd = d; b = q } } return b }
  /** насколько место на виду у гостей и проходящих */
  private open(q: Spot) { let n = 0; for (const s of [{ x: 13.1, z: 18 }, { x: 15.5, z: 18 }, { x: 14.3, z: 12 }, { x: 20.8, z: 17 }, { x: 16.8, z: 15 }]) if (hyp(q.x - s.x, q.z - s.z) < 9 && this.g.w.sight(q.x, q.z, s.x, s.z, 1.4)) n += 3; return n }
  private spot: { k: string; s: Spot } = { k: '', s: { x: 0, z: 0 } }
  /** подойти, снять голову, если надо, навестись и взять или держать */
  private use(x: number, y: number, z: number, o: { bare?: boolean; from?: Spot; hold?: boolean } = {}) {
    const g = this.g, k = `${x} ${z} ${[...g.open].length}`; if (this.spot.k !== k) this.spot = { k, s: o.from ?? this.stand(x, z, y - floorY(x, z)) }; const s = this.spot.s; if (hyp(g.p.x - s.x, g.p.z - s.z) > 0.28) { this.go(s.x, s.z, 0.25, !this.careful); return false } this.stop(); this.face(x, y, z)
    if (o.bare && !g.off) { if (this.careful && this.danger()) return false; if (g.headGoal) g.press('head'); return false } const t = g.look(); if (!t?.ok) return false; if (t.hold) { this.inp.use = true; return true } g.act(); return true
  }
  danger(r = 9) { this.alarm = this.watched(r) ? this.alarm + 1 : 0; return this.alarm > 24 || (this.alarm > 0 && this.g.headGoal === 1) }
  private watched(r: number) { const g = this.g; return g.people.some(n => { if (n.st === 'sleep' || n.st === 'gone' || n.st === 'wall') return false; const d = hyp(n.x - g.p.x, n.z - g.p.z); return d < 2.6 || (d < r && (Math.sin(n.yaw) * (g.p.x - n.x) + Math.cos(n.yaw) * (g.p.z - n.z)) / d > -0.2 && g.w.sight(n.x, n.z, g.p.x, g.p.z, 1.4)) }) }
  item(id: ItemId) { const g = this.g, q = g.items.find(i => i.id === id)!; if (q.st !== 'lie') return true; if (id === 'car' && !this.door('study')) return false; if (q.x > 17 && q.x < 21.5 && q.z < 11 && !this.door('pantry')) return false; this.use(q.x, q.y + 0.05, q.z, { bare: true }); return false }
  door(id: DoorId): boolean { const g = this.g; if (g.open.has(id)) return true; if ((id === 'study' || id === 'pantry' || id === 'gate') && !this.item(id)) return false; const q = DOORS[id], from: Partial<Record<DoorId, Spot>> = { study: { x: 24.47, z: 12.2 }, pantry: { x: 22.3, z: 8.47 }, back: { x: 6.47, z: 19.3 }, gate: { x: 21.8, z: 32.7 }, front: { x: 20.8, z: 19.3 } }; this.use(q.x, q.y, q.z, { bare: id === 'study' || id === 'pantry' || id === 'gate', from: from[id] }); return false }
  private task() {
    const g = this.g; if (this.notes.length) { const i = this.notes[0]; if (g.seen.has('n' + i)) this.notes.shift() }
    if (this.goal === 'car') { if (!this.item('car') || !this.item('gate')) return; if (!this.door('back')) return; if (!this.door('gate')) return; this.use(CAR.x, CAR.y, CAR.z, { bare: true }); return }
    if (this.goal === 'candles') { if (!this.item('candle')) return; if (!g.candle) { const c = g.cakeAt; this.use(c.x, 0.98, c.z, { bare: true }); return } this.idle(); return }
    if (this.goal === 'father') { if (g.bare) { if (this.door('front')) this.go(20.8, 21.5, 0.2, true); return } if (!g.dosed && !g.asleep) { if (!this.item('study') || !this.item('drops') || !this.door('study')) return; this.use(GLASS.x, GLASS.y, GLASS.z, { bare: true }); return } if (g.asleep) { const f = g.who('father'); this.use(f.x, 1.05, f.z, { bare: true }); return } this.idle(); return }
    if (this.goal === 'free') { if (!this.item('shears') || !this.door('pantry')) return; const s = suits.find(q => !g.cut.has(q.id)); if (s) { this.use(s.x, 1.05, s.z, { bare: true, from: { x: s.x, z: 5.4 } }); return } this.idle(); return } this.idle()
  }
  private idle() { const g = this.g; if (g.fog > 0.6 && this.careful) { this.vent(); return } this.go(12.6, 12, 0.5) }
  /** отдышаться: залезть в ближний тайник и снять голову там */
  private vent() { const g = this.g; if (g.hid >= 0) { this.stop(); if (g.headGoal) g.press('head'); return } let b = 0, bd = 1e9; for (const i of [0, 2, 3, 8]) { const h = hides[i], d = hyp(h.at.x - g.p.x, h.at.z - g.p.z); if (d < bd) { bd = d; b = i } } this.into(b, false) }
  private airing = false
  /** следующий тайник: ближе всех, где ещё не был */
  private cover(far?: Spot) { const g = this.g; let b = -1, bd = 1e9; hides.forEach((h, i) => { if (i === 9 || (i === 7 && !g.open.has('pantry')) || this.used.has(i) || (g.visited.get(i) ?? 0) > 0) return; const l = g.w.path(g.p.x, g.p.z, h.at.x, h.at.z); if (!l) return; let d = l.length * 0.25 - (i === 7 ? 8 : 0); if (far) d -= Math.min(6, hyp(far.x - h.at.x, far.z - h.at.z)) * 1.2; if (d < bd) { bd = d; b = i } }); if (b < 0) { this.used.clear(); return 0 } return b }
  private into(i: number, run: boolean) { const g = this.g, h = hides[i]; if (g.hid === i) return true; if (g.hid >= 0) { this.leave(); return false } if (!this.go(h.at.x, h.at.z, 0.3, run)) return false; { const q = hideAt(h); this.face(q.x, q.y, q.z) }; const t = g.look(); if (t?.ok) g.act(); return false }
  private seek() {
    const g = this.g, b = g.who('boy'); if (this.lay < 0 || this.used.has(this.lay)) this.lay = this.cover(b); const suit = this.lay === 7; if (g.hid === this.lay && g.hid >= 0) { this.stop(); if (suit ? g.off : !g.off) { if (g.check <= 0 && hyp(b.x - g.p.x, b.z - g.p.z) > 2.5) { if (g.headGoal !== (suit ? 1 : 0)) g.press('head') } } if (!suit && (g.visited.get(this.lay) ?? 0) > 0 && g.check <= 0 && hyp(b.x - g.p.x, b.z - g.p.z) > 6 && !g.w.sight(b.x, b.z, hides[this.lay].at.x, hides[this.lay].at.z)) { this.used.add(this.lay); this.lay = -1 } return }
    const run = g.count > 0 || hyp(b.x - g.p.x, b.z - g.p.z) < 5; if (!suit && !g.off && g.headGoal && g.count < 9) g.press('head'); this.into(this.lay, run)
  }
  private flee() {
    const g = this.g, c = g.people.filter(n => n.st === 'chase' || n.st === 'search').sort((a, b) => hyp(a.x - g.p.x, a.z - g.p.z) - hyp(b.x - g.p.x, b.z - g.p.z))[0]; if (!c) { this.stop(); return } const seen = g.people.some(n => (n.st === 'chase' || n.st === 'search') && g.canSee(n, 14)); if (!seen && !g.headGoal && !g.bare) g.press('head'); if (g.bare) { this.task(); this.inp.run = !g.p.tired; return }
    if (this.lay < 0 || this.used.has(this.lay)) this.lay = this.cover(c); if (g.hid >= 0) { this.stop(); return } if (hyp(c.x - g.p.x, c.z - g.p.z) > 7 && !seen) { this.stop(); return } this.into(this.lay, true)
  }
  step() {
    const g = this.g; this.inp.use = false; if (g.caught > 0) { this.stop(); this.lay = -1; this.used.clear(); this.tick(); return }
    if (!this.careful) { if (g.ph === 'hello') { if (!g.headGoal) g.press('head'); if (g.head > 0.9) this.go(STAGE.x, STAGE.z, 0.4, true) } else if (!g.window) { if (g.headGoal && !g.blind) g.press('head'); this.task() } else this.task(); this.tick(); return }
    if (g.hunt) { if (this.goal === 'car' && g.open.has('gate') && hyp(CAR.x - g.p.x, CAR.z - g.p.z) < 6) this.task(); else this.flee(); this.tick(); return } const seeking = g.ph === 'seek' && g.begun
    if (!seeking) { this.lay = -1; this.used.clear() } if (seeking) { this.seek(); this.tick(); return }
    if (g.cmd && !g.cmd.trap) { this.stop(); if (g.off && !g.headGoal) g.press('head'); if ((this.react += 1 / 60) > this.slip && g.cmd.g !== 'still' && !g.gest) g.press(g.cmd.g); this.tick(); return } if (this.react) { this.react = 0; this.slip = this.r() < 0.12 ? 9 : 0.9 + this.r() }
    const home = !g.window || g.left < 14; if (g.fog > 0.75 && g.window) this.airing = true; if (g.fog < 0.1 || !g.window) this.airing = false
    if (g.ph === 'find' && g.begun) { if (this.goal !== 'stay' && this.pending()) this.task(); else { let i = [5, 6, 8, 2, 0, 1, 3].find(q => !this.searched.has(q)) ?? 5; const h = hides[i]; if (this.go(h.at.x, h.at.z, 0.3)) { { const q = hideAt(h); this.face(q.x, q.y, q.z) }; if (g.look()?.ok) { g.act(); this.searched.add(i) } } } this.tick(); return }
    if (g.bare) { this.task(); this.tick(); return }
    if (g.wish > 0 && this.goal === 'candles' && g.candle) { const c = g.cakeAt; if (g.headGoal) g.press('head'); this.use(c.x, 1.05, c.z, { from: { x: c.x, z: 15.95 } }); this.tick(); return }
    if (g.off && !g.headGoal && g.hid < 0 && (home || (this.danger() && this.g.wish <= 0))) { g.press('head'); this.stop(); this.tick(); return }
    if (g.ph === 'blind') { if (g.begun) this.go(g.lure.x, g.lure.z, 0.5); else this.go(STAGE.x, STAGE.z, 0.4); this.tick(); return }
    if (home) { if (g.ph === 'cake' && this.goal === 'candles') this.go(14.3, 15.95, 0.2); else this.go(STAGE.x, STAGE.z, 0.4); this.tick(); return }
    if (this.airing) { this.vent(); this.tick(); return } if (g.hid >= 0) { if (g.off && !g.headGoal) g.press('head'); if (g.head > 0.95) this.leave(); this.tick(); return } this.task(); if (this.inp.mf && g.off && !g.headGoal && !this.inp.use && this.careful) g.press('head'); this.tick()
  }
  private pending() { const g = this.g; return this.goal === 'candles' ? !g.candle : this.goal === 'free' ? !g.freed : this.goal === 'father' ? !g.dosed && !g.asleep : true }
  play(max = 2400) { while (!this.g.end && this.g.time < max) this.step(); return this.g.end }
}
