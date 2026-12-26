import { noInput } from '../../../shared/horror/play'
import { hyp } from '../../../shared/horror/world'
import { CLUES, Game, HIS, SET } from '../src/sim/game'
import { FRONT, near, TABLE } from '../src/sim/map'
/** Играет обычными нажатиями: ходит, наводит взгляд, жмёт и держит E, поднимает зеркальце.
 *  smart: прячется за отцом и слушает; silly: бежит напрямую и ничего не соблюдает */
export class Bot {
  inp = noInput(); log: string[] = []; caught = { dad: 0, son: 0 }; stop: (() => boolean) | null = null; /** сколько секунд гость не замечает угрозы */ private see = 0; private hold = 0
  constructor(public g: Game, public smart = true) { this.inp.yaw = g.p.yaw }
  tick(n = 1) { for (; n > 0 && !this.g.end; n--) { this.g.step(1 / 60, this.inp); for (const e of this.g.ev.splice(0)) { this.log.push(e.t + ':' + (e.s ?? '')); if (e.t === 'catch') this.caught[this.g.who]++; if (e.t === 'wake') { this.inp.yaw = this.g.p.yaw; this.inp.pitch = 0 } } } }
  /** ждём, пока держат: false - поймали */
  private down() { if (this.g.caught <= 0) return false; this.inp.mf = 0; this.inp.use = false; this.inp.held.clear(); while (this.g.caught > 0 && !this.g.end) this.tick(); return true }
  /** слышно или видно второго: далеко ли по дороге */
  private threat() { const g = this.g, s = g.son; if (g.part < 2 || s.st === 'flee' || s.st === 'held') return 99; const d = near(s.m, g.p.x, g.p.z), los = g.w.sight(s.m.x, s.m.z, g.p.x, g.p.z, 1.2); if (!los && d > 4.5) return 99; if (s.st === 'hunt') return d; return los && d < 3.2 ? d + 1 : 99 }
  /** спиной к отцу, зеркальце вверх: пока он отражается, второй не подойдёт. true - занят этим */
  private care() {
    const g = this.g, p = g.p, i = this.inp; if (!this.smart || !g.bag.has('hand')) return false; const t = this.threat(); if (t < 6) this.see += 1 / 60; else this.see = Math.max(0, this.see - 1 / 30); if (this.hold > 0 ? (this.hold -= 1 / 60) <= 0 && t > 6 : !(this.see > 0.25 && t < 4.2)) { if (i.held.size) { i.held.clear(); i.use = false } return false }
    if (this.hold <= 0) this.hold = 0.4; i.use = false; i.pitch = 0; if (!g.fog && (g.mist < 0.75 || i.held.has('hand'))) { const f = g.dad.m, to = near(f, p.x, p.z) > 0.3 ? f : g.son.m; i.yaw = Math.atan2(to.x - p.x, to.z - p.z); i.mf = 0; i.run = false; i.held.add('hand') }
    else { i.held.clear(); const a = this.away(); i.yaw = Math.atan2(p.x - a.x, p.z - a.z); i.mf = 1; i.run = true } this.tick(); return true
  }
  private away() { const g = this.g, p = g.p, s = g.son.m, l = [[2, 4.8], [7.5, 3.5], [11.2, 5.2], [15.8, 4], [16, 7.2], [15, 10.5], [10, 12.3], [5.5, 12], [5, 9], [7, 7.2]], best = l.map(([x, z]) => { const r = g.w.path(p.x, p.z, x, z, (a, b) => hyp(a - s.x, b - s.z) < 2 ? 30 : 0); return { r, k: (r ? -r.length * 0.05 : -99) + Math.min(9, near(s, x, z)) - (r?.some(q => near(s, q.x, q.z) < 1.3) ? 20 : 0) } }).sort((a, b) => b.k - a.k)[0]; return best.r?.[Math.min(2, best.r.length - 1)] ?? { x: p.x, z: p.z - 1 } }
  goto(x: number, z: number, stop = 0.3, max = 90): boolean {
    const g = this.g, p = g.p; let r: { x: number; z: number }[] | null = null, age = 99, t = 0; for (; t < max * 60 && !g.end; t++) {
      if (this.down()) return false; if (this.stop?.()) return false; if (this.care()) { age = 99; continue } if (hyp(x - p.x, z - p.z) < stop) break; const s = g.son, f = g.dad.m; if (age++ > 24) { age = 0; r = g.w.path(p.x, p.z, x, z, this.smart ? (a, b) => (g.part >= 2 && s.st !== 'hunt' && hyp(a - s.m.x, b - s.m.z) < 2.2 ? 25 : 0) + (g.part < 2 && g.dad.on && hyp(a - f.x, b - f.z) < 0.9 ? 12 : 0) : undefined); if (!r) throw new Error(`нет пути к ${x} ${z}`) }
      while (r!.length > 1 && hyp(r![0].x - p.x, r![0].z - p.z) < 0.3) r!.shift(); const q = r![0] ?? { x, z }; if (r!.length < 2 && hyp(q.x - p.x, q.z - p.z) < 0.12) break; const cold = g.part < 2 && g.dad.on && near(f, p.x, p.z) < 1.4
      this.inp.yaw = Math.atan2(p.x - q.x, p.z - q.z); this.inp.pitch = 0; this.inp.mf = 1; this.inp.run = !this.smart || cold; this.inp.crouch = false; this.tick()
    }
    this.inp.mf = 0; this.inp.run = false; this.tick(); return t < max * 60 && !g.end
  }
  /** навести прицел на то, что зовётся id */
  aim(id: string) { const g = this.g, p = g.p, h = g.hots().find(q => q.id === id); if (!h) return null; for (const dy of [0, 0.1, -0.1, 0.25]) { this.inp.yaw = Math.atan2(p.x - h.x, p.z - h.z); this.inp.pitch = Math.atan2(h.y + dy - p.eye, hyp(h.x - p.x, h.z - p.z)); this.tick(); const l = g.look(); if (l && l.label === h.label) return h } return null }
  /** подойти и нажать или додержать */
  use(id: string): boolean {
    const g = this.g; for (let n = 0; n < 40 && !g.end; n++) { const h = g.hots().find(q => q.id === id); if (!h) return true; const l: { x: number; z: number; k: number }[] = []; for (let a = 0; a < 6.28; a += 0.26) for (const d of [0.6, 0.8, 1.0, 1.2, 1.4]) { const x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d, y = g.p.pace.eye - h.y; if (!g.w.fits(x, z, 0.32) || Math.hypot(d, y) > 1.7 + (h.r ?? 0) || !g.w.sight(x, z, x + (h.x - x) * 0.85, z + (h.z - z) * 0.85, Math.max(0.2, h.y))) continue; const k = hyp(x - g.p.x, z - g.p.z) + (g.w.path(g.p.x, g.p.z, x, z) ? 0 : 99); if (k < 90) l.push({ x, z, k }) } l.sort((q, r) => q.k - r.k); const best = l[Math.min(l.length - 1, n * 7)]; if (!best) throw new Error(`не подойти: ${id} ${JSON.stringify(h)}`)
      if (!this.goto(best.x, best.z, 0.2)) { if (this.stop?.()) return false; continue } const a = this.aim(id); if (!a) { if (n > 30) throw new Error(`не навестись: ${id}, вижу ${JSON.stringify(g.look())}, стою ${g.p.x.toFixed(2)} ${g.p.z.toFixed(2)}`); this.inp.pitch = 0; this.inp.held.clear(); this.tick(20); continue } if (!a.ok) return false; if (!a.hold) { g.act(); this.tick(); this.inp.pitch = 0; return true }
      this.inp.use = true; const was = a.label; for (let t = 0; t < a.hold * 60 + 30 && !g.end; t++) { this.tick(); const q = g.hots().find(q => q.id === id); if (g.caught > 0 || !q || q.label !== was) break; if (this.smart && this.threat() < 4 && this.care()) break; if (this.stop?.()) break } this.inp.use = false; this.inp.pitch = 0; if (g.end) return true; const q = g.hots().find(q => q.id === id); if (!q || q.label !== was) return true; if (this.stop?.()) return false }
    return false
  }
  take(id: string) { const g = this.g; while (!g.end && !g.bag.has(id) && !g.table.has(id)) if (!this.use('i:' + id) && this.stop?.()) return }
  wait(s: number) { for (let t = 0; t < s * 60 && !this.g.end; t++) if (!this.down() && !this.care()) this.tick() }
  /** вечер до полуночи */
  evening() {
    const g = this.g; this.use('front'); this.use('torch'); this.use('note'); this.use('kettle'); this.wait(9.2); this.aim('kettle'); for (let i = 0; i < 600 && !g.did.has('first'); i++) this.tick(); this.use('kettle'); this.use('phone'); this.use('hand'); let n = 0
    while (g.part === 1 && !g.end && n++ < 60) { if (!g.bag.has('key') && !g.bag.has('folder')) this.take('key'); if (!g.bag.has('folder')) this.use('desk'); for (const i of SET) if (!g.table.has(i)) { this.take(i); this.use('table') } if (SET.every(i => g.table.has(i)) && g.bag.has('folder')) this.use('light') }
  }
  /** полночь: кто вышел */
  clues() { const g = this.g; this.use('fuse'); while (g.part === 2 && !g.end) { if (this.stop?.()) return; if (!g.did.has('marks')) this.use('marks'); if (!g.did.has('lab')) this.use('lab'); if (!g.did.has('tape2')) { this.take('tape2'); this.use('phone') } } }
  /** накрыть второму */
  lay() { const g = this.g; if (!g.seen.has('n5')) this.use('letter'); for (const i of HIS) while (!g.table.has(i) && !g.end && g.part < 4) { if (i === 'mitten' && !g.did.has('black')) this.use('black'); this.take(i); this.use('table') } }
  /** дождаться шести у открытого зеркала в гостиной */
  stay() { const g = this.g; while (g.part === 3 && !g.end) { if (this.smart && !g.mir[2].open) this.use('m:m2'); else if (this.smart) { this.goto(3.0, 2.3, 0.4); this.wait(2) } else this.wait(1) } }
  dawn() { const g = this.g; if (this.smart && !g.mir[2].open) this.use('m:m2'); let n = 0; while (g.part === 4 && !g.end && n++ < 60) this.use('balcony') }
  all(lay = true) { this.evening(); this.clues(); if (lay) this.lay(); this.stay(); this.dawn(); return this.g.end }
  six() { const g = this.g; this.evening(); this.use('fuse'); let n = 0; while (!g.end && n++ < 80) { const l = g.mir.filter(m => m.kind === 'wall' && !m.open).sort((a, b) => near(a, g.p.x, g.p.z) - near(b, g.p.x, g.p.z)); if (l.length) this.use('m:' + l[0].id); else this.wait(3) } return g.end }
}
export { CLUES, FRONT, TABLE }
