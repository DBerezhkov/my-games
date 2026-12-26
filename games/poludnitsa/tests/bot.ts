/** Бот играет настоящими step(), act(), flash(), drink(), shadeUp(), answer(). Где что спрятано, он не знает: обыскивает всё подряд.
 *  careful - ходит тенью, пережидает, отвлекает; fool - бежит напрямую и правило не соблюдает */
import { noInput, type Diff } from '../src/sim/kit'
import { DIG, type Dig, Game } from '../src/sim/game'
import { BARN, CAR, DOOR, HATCH, inCellar, inRye, inside, KNOTS, LADDER, PUMP, SCARE, WELL, WINS } from '../src/sim/map'
import { FLAX } from '../src/sim/text'
export type Plan = 'sold' | 'tale' | 'reap' | 'keeper' | 'lazy'
const DT = 1 / 60, hyp = Math.hypot
export class Bot {
  inp = noInput(); waited = 0; log: string[] = []; caught = 0; faint = 0; constructor(public g: Game, public plan: Plan, public careful = true, public max = 60 * 45) { this.inp.yaw = g.p.yaw }
  tick() { const g = this.g; g.step(DT, this.inp); for (const e of g.ev.splice(0)) { if (e.t === 'catch') { this.caught++; this.log.push(`${g.clock.toFixed(2)} поймала ${g.stage} ${Math.round(g.p.x)},${Math.round(g.p.z)}`) } if (e.t === 'card') { this.faint++; this.log.push(`${g.clock.toFixed(2)} удар`) } if (e.t === 'wake') { this.inp.yaw = g.p.yaw; this.inp.pitch = 0 } } if (g.heat > 0.6 && g.gulps && !g.caught) g.drink() }
  rest(s: number, stop?: () => boolean) { this.inp.mf = 0; this.inp.use = false; for (let i = 0; i < s / DT && !this.g.end && !stop?.(); i++) this.tick() }
  aim(x: number, y: number, z: number) { const p = this.g.p; this.inp.yaw = Math.atan2(p.x - x, p.z - z); this.inp.pitch = Math.atan2(y - this.g.floor - p.eye, hyp(x - p.x, z - p.z)) }
  /** насколько далеко она от прохода, секунд */
  private threat(x: number, z: number) { const g = this.g, h = g.her; return !g.near || h.st === 'tear' || h.st === 'talk' || h.st === 'greet' || h.st === 'stare' ? 99 : (h.st === 'lure' ? h.t : 0) + hyp(h.x - x, h.z - z) / g.T.run }
  /** ближайшее место, где тень держит */
  private cover() { const g = this.g, p = g.p; let b: { x: number; z: number } | null = null, bd = 1e9; for (let r = 0.5; r < 16 && !b; r += 0.75) for (let a = 0; a < 6.28; a += 0.4) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (g.isLit(x, z) || !g.w.fits(x, z, 0.32) || g.light(x, z)) continue; let deep = 0; for (let q = 0; q < 6.28; q += 0.79) if (!g.light(x + Math.sin(q) * 1.1, z + Math.cos(q) * 1.1)) deep++; if (deep < 6 || !g.w.clear(p.x, p.z, x, z)) continue; const d = r - hyp(x - g.her.x, z - g.her.z) * 0.3; if (d < bd) { bd = d; b = { x, z } } } return b }
  /** дойти до точки. false - поймали, конец или не дойти */
  go(x: number, z: number, near = 0.35): boolean {
    const g = this.g, p = g.p, life = this.caught + this.faint; let path: { x: number; z: number }[] = [], again = 0, wait = 0, t = 0, flee: { x: number; z: number } | null = null
    while (!g.end) {
      if (this.caught + this.faint !== life) return false; if (hyp(p.x - x, p.z - z) < near) { this.inp.mf = 0; this.inp.crouch = false; return true } if ((t += DT) > 240) { this.log.push(`застрял к ${x},${z} у ${p.x.toFixed(1)},${p.z.toFixed(1)}`); return false }
      if ((again -= DT) <= 0) { again = 2.2; path = g.w.path(p.x, p.z, x, z, this.careful ? (a, b) => g.isLit(a, b) && !inside(a, b) ? (inRye(a, b) ? 0.8 : 2.2) : inside(a, b) && g.isLit(a, b) ? 3 : 0 : undefined) ?? []; if (!path.length) { if (hyp(p.x - x, p.z - z) < 0.6) { this.inp.mf = 0; return true } this.log.push(`нет пути к ${x},${z}`); return false } }
      while (path.length > 1 && hyp(path[0].x - p.x, path[0].z - p.z) < 0.35) path.shift()
      let to = path[0], stop = false, run = false; this.inp.crouch = false; const h = g.her, hunted = h.st === 'hunt' && g.dist < 22
      if (this.careful) {
        const rye = inRye(p.x, p.z); if (hunted && g.sunny && !rye) { flee ??= this.cover(); if (flee && hyp(flee.x - p.x, flee.z - p.z) > 0.3) { to = flee; run = true } } else if (!hunted && !(flee && hyp(flee.x - p.x, flee.z - p.z) > 0.3 && g.sunny)) flee = null; else if (flee) { to = flee; run = true }
        if (!flee) {
          let first = -1, end = -1; for (let i = 0; i < path.length; i++) if (g.isLit(path[i].x, path[i].z)) { if (first < 0) first = i; end = i } else if (first >= 0 && i - end > 3) break
          if (first >= 0) { const L = (end - first + 1) * 0.28, A = path[first], M = path[Math.floor((first + end) / 2)], E = path[end], tm = Math.min(this.threat(A.x, A.z), this.threat(M.x, M.z) - L / 9, this.threat(E.x, E.z) - L / 4.4), need = inRye(M.x, M.z) ? 1.6 : Math.min(3.4, L / 4.4 + 0.4), hot = g.heat + L * g.T.heat / 3 > 0.95
            if (!g.sunny && first * 0.28 < 1.6 && (tm < need - wait * 0.05 || (hot && g.heat > 0.12))) { stop = true; wait += DT; if (wait > 7 && !hot && g.has.has('mirror') && g.shots > 0 && g.cool <= 0 && g.near) { const s = this.inp.yaw; this.away(); g.flash(); this.inp.yaw = s; this.inp.pitch = 0 } if (wait > 14 && !hot && g.has.has('umbrella') && !g.up) g.shadeUp() } else if (!g.sunny && first * 0.28 < 1.6) wait = Math.max(0, wait - DT * 3)
            if (g.sunny && !rye && p.run > 0.15) run = true; if (rye || inRye(A.x, A.z) && first < 4) { this.inp.crouch = this.threat(p.x, p.z) < 6.5; run = false; if (hunted || (this.inp.crouch && g.dist < 4.5 && g.near)) { stop = g.dist < 7 && g.heat < 0.9 } } if (g.up && !g.sunny && first * 0.28 > 4) g.shadeUp() }
          if (!g.sunny && g.near && !inside(p.x, p.z) && ['edge', 'hunt'].includes(h.st) && g.dist < 2) { flee = this.cover(); if (flee) to = flee; stop = false }
        } } else run = p.run > 0.1
      const d = hyp(to.x - p.x, to.z - p.z); this.inp.mf = stop || d < 0.05 ? 0 : 1; this.inp.run = run && !this.inp.crouch; if (d > 0.05) this.inp.yaw = Math.atan2(p.x - to.x, p.z - to.z); this.inp.pitch = 0; this.tick()
    } return false
  }
  /** пустить зайчика подальше от себя, туда, где дорога не нужна */
  private away() { const g = this.g, p = g.p; let b = 0, bs = -1; for (let a = 0; a < 6.28; a += 0.4) { let x = p.x, z = p.z, n = 0; while (n < 22 && g.w.sight(p.x, p.z, x - Math.sin(a), z - Math.cos(a), 1)) { x -= Math.sin(a); z -= Math.cos(a); n++ } const s = hyp(g.her.x - p.x, g.her.z - p.z) > 0 ? n + hyp(x - p.x, z - p.z) * 0.2 - Math.abs(((a - this.inp.yaw + 9.42) % 6.283) - 3.14) * -3 : n; if (s > bs) { bs = s; b = a } } this.inp.yaw = b; this.inp.pitch = -0.06; g.p.yaw = b; g.p.pitch = -0.06 }
  /** подойти и сделать: id из Game.points() */
  acts: string[] = []
  use(id: string, x: number, y: number, z: number): boolean { const r = this.use2(id, x, y, z); this.acts.push(`${this.g.clock.toFixed(2)} ${id} ${r}`); return r }
  private use2(id: string, x: number, y: number, z: number): boolean {
    const g = this.g, p = g.p, cell = inCellar(x); if (cell !== inCellar(p.x)) { if (inCellar(p.x)) { if (!this.press('ladder', LADDER.x, -18.8, LADDER.z)) return false } else if (!this.press('hatch', HATCH.x, 0.05, HATCH.z)) return false } return this.press(id, x, y, z)
  }
  private press(id: string, x: number, y: number, z: number): boolean {
    const g = this.g, p = g.p, life = this.caught + this.faint, spots: { x: number; z: number; s: number }[] = []; for (const r of [0.7, 1, 1.3, 1.6]) for (let a = 0; a < 6.28; a += 0.4) { const u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (g.w.fits(u, v, 0.32) && g.w.snap(u, v, 0.4) >= 0 && g.w.sight(u, v, u + (x - u) * 0.85, v + (z - v) * 0.85, Math.max(0.2, y - (inCellar(x) ? -20 : 0)))) spots.push({ x: u, z: v, s: (g.light(u, v) ? 3 : 0) + r + hyp(u - p.x, v - p.z) * 0.1 }) } spots.sort((a, b) => a.s - b.s)
    for (const s of spots.slice(0, 5)) { if (!this.go(s.x, s.z, 0.3)) { if (this.caught + this.faint !== life || g.end) return false; continue } if (inRye(p.x, p.z)) { this.inp.crouch = true; this.rest(0.4) }
      this.aim(x, y, z); this.tick(); if (g.end) return true; const t = g.look(), q = g.points().find(o => o.id === id); if (!q) return true; if (!t || t.label !== q.label) continue; if (!t.ok) return false; if (!t.hold) { g.act(); this.tick(); return true }
      this.inp.use = true; const key = q.label, n = this.mark(); for (let i = 0; i < 60 * 9 && !g.end; i++) { this.tick(); if (this.caught + this.faint !== life) { this.inp.use = false; return false } if (this.mark() !== n || g.points().find(o => o.id === id)?.label !== key) break; if (this.careful && g.her.st === 'hunt' && g.sunny && g.dist < 6) { this.inp.use = false; return false } } this.inp.use = false; this.tick(); return true }
    return false
  }
  private mark() { const g = this.g; return `${[...g.done].length} ${[...g.has].length} ${Object.values(g.boards).join('')} ${g.knots.length} ${g.gulps}` }
  dig(k: Dig) { const [x, y, z] = DIG[k]; return this.use('dig:' + k, x, y, z) }
  win(id: string) { const w = WINS.find(q => q.id === id)!; return this.use('w' + id, w.x - w.nx * 0.2, 1.45, w.z - w.nz * 0.2) }
  door(open: boolean) { if (this.g.door !== open && !inCellar(this.g.p.x)) this.use('door', DOOR.x + (this.g.stage === 'noon' ? 0.35 : 0), 1.1, DOOR.z + (this.g.home ? 0.15 : -0.15)) }
  /** в доме ли, и если нет, войти */
  private inn() { const g = this.g; if (g.home || inCellar(g.p.x)) return true; if (!g.door) this.door(true); return this.go(35.3, 26.6, 0.5) }
  play() { const g = this.g; let guard = 0; while (!g.end && guard++ < 5000 && g.time < this.max) { const t = g.time; this.turn(); if (g.time === t) this.rest(0.5) } return g.end }
  private turn() {
    const g = this.g, d = g.done, has = g.has, out = (): boolean => { if (g.home && !g.door) { this.door(true); return false } return true }, seek = (l: Dig[]) => { const k = l.find(q => !d.has('dig:' + q)); if (!k) return false; if (!(k in { chest: 1, komod: 1, buffet: 1, kshelf: 1, stove: 1 })) out(); this.dig(k); return true }
    if (g.stage === 'day') {
      if (!d.has('keys')) { if (this.careful && !g.seen.has('n1')) { this.use('n1', DOOR.x - 0.3, 1.6, DOOR.z - 0.2) } this.door(true); return } if (!has.has('umbrella') && !d.has('umb')) { this.inn(); this.use('umb', 34.3, 1.2, 24.45); return } if (!has.has('hammer')) { this.inn(); this.use('hammer', 32.2, 1.1, 27.5); return }
      const late = g.clock > 11; if (!late && !has.has('crow') && seek(['cart', 'bench', 'sacks'])) return; if (!late && !has.has('can') && !d.has('pump') && seek(['hay', 'barrel', 'trunk'])) return; if (!late && !has.has('serp') && this.plan === 'reap') { out(); this.use('serp', 19.4, 1.5, BARN.z1 - 0.25); return } if (!late && !d.has('pump') && has.has('can')) { out(); this.use('pump', PUMP.x, 0.86, PUMP.z); return }
      if (!late && this.careful && g.gulps < g.T.gulps && g.clock < 10.2) { out(); this.use('well', WELL.x, 1, WELL.z); return } if (!g.home) { this.inn(); return } if (g.door && this.careful) { this.door(false); return } if (seek(['chest', 'komod', 'buffet', 'kshelf', 'stove'])) return; if (!g.seen.has('n6') && late) { this.use('n6', 81.72, -19.05, 6.6); return }
      if (has.has('crow')) { const w = (this.careful ? ['bw', 's1', 's2', 'bs', 'ke'] as const : ['ke', 's1', 's2', 'bs', 'bw'] as const).find(k => g.boards[k]); if (w) { this.win(w); if (g.open >= 3) { this.go(36, 30.4, 0.5); this.rest(2) } return } } this.rest(1); return
    }
    if (g.stage === 'shut') { if (this.plan === 'lazy') { this.use('n6', 81.72, -19.05, 6.6); this.rest(2); return } if (!g.home) { this.inn(); return } if (g.door) { this.door(false); return } if (!has.has('hammer')) { this.use('hammer', 32.2, 1.1, 27.5); return } const w = WINS.filter(q => g.boards[q.id] < 2).sort((a, b) => g.boards[b.id] - g.boards[a.id])[0]; if (w) { this.win(w.id); return } if (seek(['chest', 'komod', 'buffet', 'kshelf', 'stove'])) return; this.go(35.8, 26.2, 0.5); this.rest(1); return }
    if (g.stage === 'noon') {
      if (this.plan === 'lazy' || !this.careful) { if (this.careful) { if (!inCellar(g.p.x)) this.use('kvas', 81.72, -18.65, 7.3); this.rest(3) } else { if (!g.home) this.inn(); this.rest(3) } return } if (inCellar(g.p.x)) { this.use('dig:none', HATCH.x + 0.9, 0.5, HATCH.z + 0.6); return } if (!g.home) { this.inn(); return } if (g.door) { this.door(false); return } if (!has.has('hammer')) { this.use('hammer', 32.2, 1.1, 27.5); return }
      if (this.plan === 'tale' && g.slips <= g.T.slips) { if (g.open >= 2 && !g.talk?.speak && has.has('hammer')) { const w = WINS.filter(q => g.boards[q.id] < 2).sort((a, b) => g.boards[a.id] - g.boards[b.id])[0]; this.win(w.id); return } if (!g.talk) { this.use('talk', DOOR.x - 0.28, 1.5, DOOR.z + 0.2); return } if (!g.talk.speak) { this.rest(1.5 + (g.told * 7 % 5) * 0.6); if (g.talk && !g.talk.speak) g.answer(g.talk.opts.indexOf(FLAX[g.told])) } this.rest(0.3); return }
      const h = g.her; if (h.win && h.st === 'tear' && hyp(h.x - h.win.x, h.z - h.win.z) < 2) { this.rest(0.7); if (h.win) this.win(h.win.id); return } const w = WINS.filter(q => g.boards[q.id] < 2 && q !== h.win).sort((a, b) => g.boards[b.id] - g.boards[a.id])[0]; if (w && h.st !== 'hunt') { this.win(w.id); return } this.go(35.8, 27, 0.6); this.rest(0.5); return
    }
    if (!has.has('papers') && !d.has('burned') && !d.has('pact') && Object.keys(g.find).some(k => ['chest', 'komod', 'buffet', 'kshelf', 'stove'].includes(k) && !d.has('dig:' + k))) { this.inn(); seek(['chest', 'komod', 'buffet', 'kshelf', 'stove']); return }
    if (this.plan === 'lazy' && !d.has('buyers')) { if (g.calm) this.sit(4); else this.rest(2); return }
    if (this.plan === 'keeper' && !d.has('pact')) { if (!d.has('burned')) { this.inn(); this.use('burn', 37.98, 0.55, 26.24); return } if (!g.home) { this.inn(); return } if (g.door) { this.door(false); return } const w = WINS.find(q => g.boards[q.id] < 2 || g.her.win === q); if (w) { this.win(w.id); return } this.sit(3); return }
    if (this.plan === 'reap' && !d.has('pact')) { out(); if (!has.has('serp')) { this.use('serp', 19.4, 1.5, BARN.z1 - 0.25); return } if (this.careful && g.clock < 15 && g.home) { this.sit(3); return } const k = [...g.knots].sort((a, b) => hyp(KNOTS[a].x - g.p.x, KNOTS[a].z - g.p.z) - hyp(KNOTS[b].x - g.p.x, KNOTS[b].z - g.p.z))[0]; this.use('knot' + k, KNOTS[k].x, 0.85, KNOTS[k].z); return }
    if (this.careful && !d.has('pact') && g.home && g.clock < 15.6 && g.calm) { this.sit(3); return }
    if (d.has('buyers') && has.has('papers')) { out(); this.use('buyers', 72.1, 1.1, 22); return } if (!d.has('pump')) { out(); if (!has.has('can')) seek(['hay', 'barrel', 'trunk']); else this.use('pump', PUMP.x, 0.86, PUMP.z); return }
    if (!has.has('key')) { out(); if (d.has('pact')) this.use('key', DOOR.x + 0.5, 0.1, DOOR.z - 0.8); else this.use('key', SCARE.x - 0.2, 1.35, SCARE.z - 0.15); return } if (!d.has('water')) { out(); if (!has.has('bucket')) this.use('bucket', WELL.x + 0.95, 0.3, WELL.z + 0.2); else if (!d.has('full')) this.use('tap', PUMP.x, 0.86, PUMP.z); else this.use('hood', CAR.x, 0.95, CAR.z - 2.1); return } this.use('car', CAR.x - 0.85, 0.95, CAR.z + 0.1)
  }
  private sit(s: number) { const g = this.g; if (inCellar(g.p.x)) { this.use('x', HATCH.x + 0.9, 0.5, HATCH.z + 0.6); return } if (hyp(g.p.x - 35.75, g.p.z - 27.2) > 0.4 && !this.go(35.75, 27.2, 0.3)) return; this.aim(36.55, 0.55, 27.3); this.inp.use = true; for (let i = 0; i < s / DT && !g.end; i++) { this.tick(); if (g.her.st === 'tear') break } this.inp.use = false; this.tick() }
}
export function run(seed: number, diff: Diff, plan: Plan, careful = true) { const b = new Bot(new Game(seed, diff), plan, careful); b.play(); return b }
