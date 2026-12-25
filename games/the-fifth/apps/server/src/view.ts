/** Личный снимок для одного наблюдателя. Единственное место, откуда состояние матча уходит в сеть: здесь решается, что игроку положено знать. */
import { ACT, CHECK, FIRE, MAP, MONSTER, SURVIVOR, VISION, lights, ray, type Ent, type Fx, type Me, type Snap, type Sound } from '@fifth/shared/index'
import { angle, turn, type Actor, type Match } from './match'
type Seen = { vid: number, last: number }
export class View {
  private seen = new Map<number, Seen>(); private back = new Map<number, number>(); private known = new Map<string, number>(); private steps = ''; private vid: number; private hauntRef: object | null = null; private hauntVid = 0
  constructor(readonly key: string, private rand: () => number = Math.random) { this.vid = 100 + Math.floor(rand() * 900) }
  private fresh() { return this.vid += 1 + Math.floor(this.rand() * 7) }
  /** Полная отправка заново: после переподключения. */
  reset() { this.known.clear(); this.steps = ''; this.seen.clear(); this.back.clear() }
  /** Временный номер фигуры у этого игрока -> настоящий актёр. */
  actor(vid: number) { return this.back.get(vid) ?? 0 }
  /** e<временный> -> e<настоящий> */
  unmask(id: string) { return id[0] === 'e' ? 'e' + this.actor(Number(id.slice(1))) : id }
  private shadow(m: Match, eye: Actor, b: Actor): 0 | 1 | undefined {
    const lamp = CHECK.some((c, i) => m.lamps[i]!.on > 0 && Math.hypot(b.x - c.ax, b.z - c.az) < ACT.lampRadius && ray(c.x, c.z + 0.4, b.x, b.z, m.doors) >= 0.999)
    const mirror = eye.mirror > 0 && Math.hypot(b.x - eye.x, b.z - eye.z) < ACT.mirrorRange && turn(eye.a, angle(b.x - eye.x, b.z - eye.z)) < ACT.mirrorCone * Math.PI / 360
    return lamp || mirror ? b.mon ? 1 : 0 : undefined
  }
  private ent(m: Match, eye: Actor, b: Actor): Ent {
    let s = this.seen.get(b.id); if (!s) { s = { vid: this.fresh(), last: 0 }; this.seen.set(b.id, s); this.back.set(s.vid, b.id) } s.last = m.time
    const l = m.look(b), e: Ent = { i: s.vid, l: l.l, n: l.n, x: r2(b.x), z: r2(b.z), a: r2(b.a), p: b.pose, k: l.k, t: l.t }, sh = this.shadow(m, eye, b); if (sh !== undefined) e.s = sh
    if (b.mon?.state === 'revealing') e.m = r2(b.mon.t / (b.mon.dir === 'in' ? MONSTER.mask : MONSTER.reveal)) * (b.mon.dir === 'in' ? -1 : 1); return e
  }
  snap(m: Match, dead = false): Snap | null {
    const a = m.by(this.key); if (!a) return null; const g = a.ghost, allies = g ? m.allies(a) : [], eye = g ? g.mode ? allies[g.mode - 1] ?? null : null : a, es: Ent[] = []
    if (eye) { for (const b of m.actors) if (b !== a && (b === eye || m.sight(eye, b))) es.push(this.ent(m, eye, b)); if (!g && a.haunt && a.haunt.kind !== 'steps') { const h = a.haunt; if (this.hauntRef !== h) { this.hauntRef = h; this.hauntVid = this.fresh() } if (h.kind === 'chase') { const d = Math.hypot(a.x - h.x, a.z - h.z); if (d > 3.5) { h.x += (a.x - h.x) / d * 0.25; h.z += (a.z - h.z) / d * 0.25 } } if (m.canSee(a, false, h.x, h.z, true)) es.push({ i: this.hauntVid, l: h.look, n: h.name, x: r2(h.x), z: r2(h.z), a: r2(angle(a.x - h.x, a.z - h.z)), p: h.kind === 'chase' ? 'run' : h.kind === 'friend' ? 'point' : 'idle', k: '', t: 0 }) } }
    for (const [id, s] of this.seen) if (m.time - s.last > 0.5) { this.seen.delete(id); this.back.delete(s.vid) }
    es.sort((p, q) => p.i - q.i); const at = eye ?? { x: a.x, z: a.z, a: 0 }, near = (x: number, z: number, d = VISION.far) => { const q = Math.hypot(x - at.x, z - at.z); return q < d && (q < 1.2 || ray(at.x, at.z, x, z, m.doors) * q > q - 0.75) }
    const fx: Fx[] = []; if (eye || g) { for (const f of m.fx) if (near(f.x, f.z, f.k === 'flare' ? 22 : 14)) fx.push({ e: f.e, k: f.k, x: r2(f.x), z: r2(f.z), l: r2(f.until - m.time), ...(f.a !== undefined ? { a: r2(f.a) } : {}) }); for (const i of m.items) if (near(i.x, i.z, 14)) fx.push({ e: i.id, k: 'item', x: r2(i.x), z: r2(i.z), i: i.kind, id: 'i' + i.id }); CHECK.forEach((c, i) => { if (m.lamps[i]!.on > 0 && near(c.ax, c.az, 20)) fx.push({ e: -10 - i, k: 'check', x: c.ax, z: c.az, l: r2(m.lamps[i]!.on), id: 'l' + i }) }) }
    if (a.mirror > 0) fx.push({ e: -1, k: 'mirror', x: r2(a.x), z: r2(a.z), a: r2(a.a), l: r2(a.mirror) })
    const o: Record<string, number> = {}, put = (k: string, v: number) => { if (this.known.get(k) !== v) { this.known.set(k, v); o[k] = v } }
    MAP.doors.forEach(d => { if (near(d.x, d.z)) put('d' + d.id, m.barred[d.id] ? 2 : m.open[d.id] ? 1 : 0) }); MAP.boxes.forEach(b => { if (near(b.x, b.z)) put('b' + b.id, m.boxes[b.id] ? 1 : 0) }); CHECK.forEach((c, i) => { if (near(c.x, c.z + 0.4)) put('l' + i, m.lamps[i]!.cd > 0 ? 1 : 0) }); MAP.buildings.forEach(b => { if (Math.hypot(b.x - at.x, b.z - at.z) < 30) put('L' + b.i, m.dark[b.i]! > 0 ? 1 : 0) }); put('P', m.powered ? 1 : 0)
    const steps = JSON.stringify(m.steps), snap: Snap = { t: r2(m.left), ph: r2(m.time), me: this.me(m, a), es, fx, chase: a.chase > 0 ? 1 : 0, lit: a.lit ? 1 : 0 }; if (Object.keys(o).length) snap.o = o; if (steps !== this.steps) { this.steps = steps; snap.s = { ...m.steps } }
    const snd = m.noises.map(n => this.hear(m, a, at, n)).filter(v => !!v); if (snd.length) snap.snd = snd
    const say = m.says.flatMap(s => { const own = s.src === a.id, v = own ? 0 : this.seen.get(s.src)?.vid; return (own || (v && es.some(e => e.i === v))) && Math.hypot(s.x - at.x, s.z - at.z) < 15 ? [{ i: v ?? 0, n: s.n }] : [] }); if (say.length) snap.say = say
    void dead; return snap
  }
  private hear(m: Match, a: Actor, at: { x: number, z: number }, n: Match['noises'][number]): Sound | null {
    if (n.only !== undefined && n.only !== a.id) return null; const d = Math.hypot(n.x - at.x, n.z - at.z); if (d > n.r) return null; const wall = d > 0.5 && ray(at.x, at.z, n.x, n.z, m.doors) < 0.97, r = wall ? n.r * 0.8 : n.r; if (d > r) return null
    const v = r2(Math.max(0.05, 1 - d / r)), own = n.src === a.id, shown = n.src ? this.seen.get(n.src)?.last === m.time : n.only === undefined, exact = own || (!wall && d < VISION.far && n.k !== 'inhale' && shown); // точное место только у того, кого видно: иначе звук станет радаром
    return exact ? { e: n.e, k: n.k, v, x: r2(n.x), z: r2(n.z) } : { e: n.e, k: n.k, v, sec: ((Math.round(angle(n.x - at.x, n.z - at.z) / (Math.PI / 4)) % 8) + 8) % 8, far: d < 7 ? 0 : d < 16 ? 1 : 2, ...(wall ? { wall: 1 as const } : {}) }
  }
  private me(m: Match, a: Actor): Me {
    const l = m.look(a), mon = a.mon, opts = m.options(a).slice(0, 5).map(o => o.id[0] === 'e' ? { ...o, id: 'e' + (this.seen.get(Number(o.id.slice(1)))?.vid ?? 0) } : o)
    const me: Me = { x: r3(a.x), z: r3(a.z), a: r2(a.a), q: a.q, lock: m.locked(a) ? 1 : 0, v: m.speeds(a), rad: m.radius(a), run: m.canRun(a) ? 1 : 0, role: mon ? 'monster' : 'human', st: a.st, l: l.l, p: a.pose, sta: Math.round(a.sta), fear: Math.round(a.fear), slots: a.slots, sel: a.sel, torch: l.t, cell: Math.round(a.cell), cd: r2(a.skillCd), skill: r2(a.skillT), opts, act: a.act ? { kind: a.act.kind, id: a.act.id[0] === 'e' ? 'e' : a.act.id, k: r2(a.act.t / a.act.d), d: a.act.d } : null, self: a.selfUp ? 1 : 0, left: r2(a.bleed), seat: a.seat, leave: r2(a.seat ? m.leave[a.seat] : 0) }
    if (mon) me.mon = { state: mon.state, k: r2(mon.state === 'sampling' ? mon.t / MONSTER.sample : mon.state === 'revealing' ? mon.t / (mon.dir === 'in' ? MONSTER.mask : MONSTER.reveal) : 0), snap: (mon.mask ?? mon.snap)?.look ?? null, snapName: (mon.mask ?? mon.snap)?.name ?? '', keep: r2(mon.keep), mask: r2(mon.state === 'disguised' ? mon.left : 0), cd: r2(mon.cd), dash: r2(mon.dash), sab: mon.state === 'disguised' && a.act?.kind === 'crank' && mon.together >= MONSTER.sabotageWork && !mon.sabbed ? 1 : 0, atk: mon.state === 'true' && mon.rec <= 0 && mon.stun <= 0 ? 1 : 0, no: mon.no }
    if (a.ghost) me.ghost = { e: Math.round(a.ghost.e), wait: r2(a.ghost.wait), mode: a.ghost.mode, names: m.allies(a).map(b => b.name) }; return me
  }
}
const r2 = (v: number) => Math.round(v * 100) / 100, r3 = (v: number) => Math.round(v * 1000) / 1000
export { FIRE, lights }
