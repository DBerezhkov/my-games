/** Свой персонаж движется сразу, потом сверяется с сервером. Чужие показываются с задержкой 100 мс. */
import { MAP, NET, slide, type Doors, type Ent, type Input, type Me, type Snap } from '@fifth/shared/index'
export const known: { doors: number[], boxes: number[], lamps: number[], dark: number[], power: number } = { doors: [], boxes: [], lamps: [], dark: [], power: 0 }
export const doors: Doors & { gate: boolean } = { open: i => known.doors[i] === 1, gate: false }
export const forget = () => { known.doors = MAP.doors.map(d => d.open ? 1 : 0); known.boxes = MAP.boxes.map(() => 0); known.lamps = [0, 0, 0]; known.dark = MAP.buildings.map(() => 0); known.power = 0; doors.gate = false }; forget()
export const learn = (s: Snap) => { let hit = false; if (s.s && doors.gate !== (s.s.gate === 2)) { doors.gate = s.s.gate === 2; hit = true } for (const [k, v] of Object.entries(s.o ?? {})) { const n = Number(k.slice(1)); if (k === 'P') known.power = v; else if (k[0] === 'd') known.doors[n] = v; else if (k[0] === 'b') known.boxes[n] = v; else if (k[0] === 'l') known.lamps[n] = v; else if (k[0] === 'L') known.dark[n] = v; hit = true } return hit }
type P = { x: number, z: number }
export class Self {
  me: Me | null = null; q = 0; private wait: Input[] = []; private cur: P = { x: 0, z: 0 }; private prev: P = { x: 0, z: 0 }; private err: P = { x: 0, z: 0 }; moved = 0; fresh = true
  reset() { this.me = null; this.wait = []; this.fresh = true; this.err = { x: 0, z: 0 } }
  private apply(p: P, i: Input) { const m = this.me!; if (m.lock) return; const v = m.v[i.r && m.run && !i.s ? 1 : i.s ? 2 : 0]!; if (m.ghost) { p.x += i.x * v * NET.tick; p.z += i.z * v * NET.tick } else slide(p, i.x * v * NET.tick, i.z * v * NET.tick, m.rad, doors) }
  step(i: Omit<Input, 'q'>): Input { const n = { ...i, q: ++this.q }; if (this.me) { this.prev = { ...this.cur }; this.apply(this.cur, n); this.moved = Math.hypot(this.cur.x - this.prev.x, this.cur.z - this.prev.z) } this.wait.push(n); if (this.wait.length > 60) this.wait.shift(); return n }
  server(m: Me) {
    const jump = !this.me || Math.hypot(m.x - this.cur.x, m.z - this.cur.z) > 4 || this.fresh, was = { ...this.cur }; this.me = m; this.wait = this.wait.filter(i => i.q > m.q); if (m.q > this.q) this.q = m.q; const p = { x: m.x, z: m.z }; for (const i of this.wait) this.apply(p, i)
    if (jump) { this.cur = p; this.prev = { ...p }; this.err = { x: 0, z: 0 }; this.fresh = false; return } this.err.x += was.x - p.x; this.err.z += was.z - p.z; this.prev.x += p.x - was.x; this.prev.z += p.z - was.z; this.cur = p
  }
  at(k: number, dt: number): P { const f = Math.exp(-dt * 12); this.err.x *= f; this.err.z *= f; return { x: this.prev.x + (this.cur.x - this.prev.x) * k + this.err.x, z: this.prev.z + (this.cur.z - this.prev.z) * k + this.err.z } }
}
export type Shown = Ent & { gone: number }
export class Others {
  private log = new Map<number, { t: number, e: Ent }[]>(); private off = Infinity; private last = 0
  reset() { this.log.clear(); this.off = Infinity }
  server(s: Snap, now: number) { this.off = Math.min(this.off + 0.0004, now - s.ph); this.last = s.ph; for (const e of s.es) { const l = this.log.get(e.i) ?? []; if (!this.log.has(e.i)) this.log.set(e.i, l); l.push({ t: s.ph, e }); if (l.length > 12) l.shift() } }
  at(now: number): Ent[] {
    const t = now - this.off - NET.interp, out: Ent[] = []; for (const [i, l] of this.log) { const end = l[l.length - 1]!; if (end.t < this.last - 0.001 && t > end.t) { if (t > end.t + 0.6 || this.last > end.t + 0.6) this.log.delete(i); continue } let k = l.findIndex(v => v.t > t); if (k < 0) { out.push(end.e); continue } if (k === 0) { out.push(l[0]!.e); continue }
      const a = l[k - 1]!, b = l[k]!, f = Math.min(1, (t - a.t) / (b.t - a.t)), far = Math.hypot(b.e.x - a.e.x, b.e.z - a.e.z) > 3, da = Math.atan2(Math.sin(b.e.a - a.e.a), Math.cos(b.e.a - a.e.a)); out.push(far ? b.e : { ...b.e, x: a.e.x + (b.e.x - a.e.x) * f, z: a.e.z + (b.e.z - a.e.z) * f, a: a.e.a + da * f }) } return out
  }
}
