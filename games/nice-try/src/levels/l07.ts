import { LevelDef, smooth, tween } from '../core/level'
import { cabin, pipes, START } from './common'
import { actor, Double } from './double'

export const l07: LevelDef = {
  n: 7, title: 'Дублёр', start: START,
  theme: { floor: 'tile', wall: 'greentile', ceil: 'plaster', sky: 0xd8f0e0, ground: 0x385040, amb: 1.1, fog: 0x101a15, far: 45 },
  end: [7.8, 10.2, 134.4, 136.9, 2.25],
  scenes: [
    {
      id: '07.1', title: 'Второй в очереди', at: [0, 0, 0], cp: { x: 0, y: 0, f: 9.4 },
      route: [[0, -2.2], [0, 13], [2.5, 17], [2.5, 22.5], [0.9, 23.2], [-2.5, 22.6], [-2.5, 17], [2.5, 17], [2.5, 22.5], [0, 23.6], [0, 32], [9, 32], [9, 36.2]],
      build(s) {
        cabin(s); s.path([[0, 1.2], [0, 10]]); s.intro(0, 2.55, 11.14, 0.62); s.room(-4, 4, 11.2, 24.5, { h: 3.4 })
        s.room(1.2, 3.4, 3, 8, { h: 2.6, wall: 'white' }); s.box(1.22, 1.3, 0, 2.6, 3, 8, 'glass', { tag: 'glass' })
        // в окне человек идёт рядом и замирает с опозданием
        const hist: number[] = []; const w = actor(s, 2.3, 0, 3.5, (_, m) => { hist.push(s.f); const i = Math.max(0, hist.length - 240), g = Math.max(3.4, Math.min(7.6, hist[i])), v = hist.length > 241 ? Math.abs(hist[i] - hist[i - 1]) * 60 : 0; m.root.position.z = s.w(0, 0, g).z; m.pose({ crouch: 0, phase: g, speed: Math.min(4, v), air: false }) }); w.root.rotation.y = 0
        for (const [x, f] of [[-2.5, 14], [2.5, 14], [-2.5, 21], [2.5, 21]]) s.lamp(x, 3.25, f, 0xeaffea, 11, 11)
        s.box(-4, 4, 0, 0.006, 12.9, 13.05, 'whiteflat', { ghost: true })
        s.box(-1.5, 1.5, 0, 1, 18.2, 21.4, 'greentile'); for (const [a, b, c, d] of [[-1.5, 1.5, 18.2, 18.26], [-1.5, 1.5, 21.34, 21.4], [-1.5, -1.44, 18.2, 21.4], [1.44, 1.5, 18.2, 21.4]]) s.box(a, b, 1, 2.8, c, d, 'glass', { tag: 'glass' }); s.box(-1.5, 1.5, 2.8, 3.4, 18.2, 21.4, 'greentile')
        for (const x of [-0.2, 0.2]) { const l = s.body(x, 2.92, 18.17); l.box(-0.05, 0.05, 0, 0.1, -0.03, 0.03, 'lamp', { ghost: true }); s.tick(() => { l.visible = Math.floor((s.t - (x > 0 ? 0.35 : 0)) * 1.2) % 2 === 0 }) }
        for (const [a, b, c, d] of [[-3.1, -1.9, 16.4, 23.2], [1.9, 3.1, 16.4, 23.2], [-1.9, 1.9, 16.4, 17.6], [-1.9, 1.9, 22, 23.2]]) s.box(a, b, 0, 0.004, c, d, 'concrete', { ghost: true })
        const gate = s.body(0, 0, 24.6); gate.box(-0.7, 0.7, 0, 2.4, -0.06, 0.06, 'steel'); s.room(-0.7, 0.7, 24.5, 25.8, { h: 2.4 }); s.exitSign(0, 2.95, 24.46, true)
        const bolts = [0.4, 0.9, 1.4, 1.9].map(y => { const b = s.body(0.75, y, 24.48); b.box(-0.35, 0.35, -0.05, 0.05, -0.03, 0.03, 'brass', { ghost: true }); return b })
        s.box(1.15, 1.35, 0.9, 1.3, 24.35, 24.5, 'black'); const lev = s.body(1.25, 1.1, 24.3); lev.box(-0.03, 0.03, 0, 0.35, -0.03, 0.03, 'red', { ghost: true })
        new Double(s, () => s.f > 13 && s.f < 24.5, () => s.f > 25)
        if (s.done) { gate.y = 2.45; bolts.forEach(b => { b.x = 1.4 }) }
        else {
          let on = false; s.use(1.25, 1.25, 24.3, () => { on = true }, { when: () => !on })
          s.run(function* () { yield () => on; lev.pitch = 1.2; s.sfx('clack', 1.2, 1, 24); for (const b of bolts) { yield* tween(1.2, k => { b.x = 0.75 + 0.65 * k }); s.sfx('clack', 0.8, 1, 24) } yield* tween(0.7, k => { gate.y = 2.45 * k }, smooth) })
        }
        s.path([[0, 27], [0, 32], [9, 32], [9, 35]]); pipes(s, 10, 2.6, 33.4, 36)
      },
    },
    {
      id: '07.2', title: 'Придержи дверь', at: [9, 0, 36.2], cp: { x: 0, y: 0, f: 1.4 },
      route: [[0, 0], [0, 8], [0, 16.6], [0, 22], [-8, 22], [-8, 38], [0, 38], [0, 51.2]],
      build(s) {
        s.room(-3, 3, 0, 15.8, { h: 3.6 }); s.room(-0.8, 0.8, 15.8, 16.3, { h: 2.4 }); s.box(-3, 3, 0, 0.006, 4.95, 5.1, 'whiteflat', { ghost: true })
        s.lamp(0, 3.45, 3); s.lamp(0, 3.45, 9); s.lamp(-1.8, 3.45, 14)
        const ped = s.body(0, 0, 8); ped.cyl(0, 0.02, 0, 0.75, 0.05, 'y', 'yellow', 22); ped.cyl(0, 0.03, 0, 0.6, 0.05, 'y', 'dark', 22)
        const g = s.body(0, 0, 16.05); g.box(-0.8, 0.8, 0, 2.4, -0.09, 0.09, 'hazard'); const kc = g.box(-0.78, 0.78, -0.04, 0.4, -0.12, 0.12, 'steel', { kill: 'тяжёлая створка', hidden: true }); kc.on = false
        const lamps = [0, 1, 2, 3].map(i => { const b = s.body(-2.95, 1.4 + i * 0.3, 14.5); b.box(0, 0.05, 0, 0.16, -0.08, 0.08, 'greenlamp', { ghost: true }); return b })
        const d = new Double(s, () => s.f > 5 && s.f < 16, () => s.f > 16.75)
        let held = 0, rel = 9, y = 0, last = false
        if (s.done) g.y = 2.4
        else s.tick(dt => {
          if (s.f > 16.75 && !d.on) { y = Math.min(2.4, y + 6 * dt); kc.on = false; g.y = y; return }
          const me = Math.hypot(s.x, s.f - 8) < 0.75 && !!s.P.ground && s.y < 0.2, he = !!d.now && Math.hypot(d.now.x, d.now.f - 8) < 0.75 && !d.now.air, on = me || he
          if (on !== last) { s.sfx(on ? 'clack' : 'click', 0, 0, 8); last = on }
          held = on ? held + dt : 0; rel = on ? 0 : rel + dt; ped.y = on ? -0.02 : 0
          if (on) { y = Math.min(2.4, y + (held < 0.4 ? 0.4 : 6.5) * dt); kc.on = false }
          else if (rel > 0.15 && y > 0) { y -= (2.4 / 0.35) * dt; kc.on = y < 2.2 && y > 0.02; if (y <= 0) { y = 0; kc.on = false; s.sfx('bang', 0, 0, 16) } }
          g.y = y; lamps.forEach((l, i) => { l.visible = held > i })
        })
        s.path([[0, 17.5], [0, 22], [-8, 22], [-8, 38], [0, 38], [0, 50]])
        s.room(-6.8, -5, 26, 31, { h: 2.6, wall: 'white' }); s.box(-6.78, -6.7, 0, 2.6, 26, 31, 'glass', { tag: 'glass' })
        const bulb = s.lamp(-8, 2.6, 28.5, 0xfff0b0, 0, 8); actor(s, -5.8, 0, 26.6, (t, m) => { const q = t % 6, f = 26.6 + Math.min(3.6, q * 1.4); m.root.position.z = s.w(0, 0, f).z; m.pose({ crouch: 0, phase: f, speed: q < 2.6 ? 1.4 : 0, air: false }); bulb.int = q > 2.4 ? 16 : 0 })
        s.cyl(-5.8, 0.02, 30.2, 0.35, 0.04, 'y', 'yellow', 16)
      },
    },
    {
      id: '07.3', title: 'Подсади меня', at: [9, 0, 87.4], cp: { x: 0, y: 0, f: 1.2 },
      route: [[0, 0], [0, 11.2], [-2.1, 9.6], [-2.1, 11.2], [0, 11.2, 'летим'], [0, 13.6, 'летим'], [0, 20], [8, 20], [8, 34], [0, 34], [0, 49]],
      build(s) {
        s.room(-3.5, 3.5, 0, 13, { h: 5 }); s.room(-0.8, 0.8, 13, 15, { y: 2.25, h: 2 }); s.box(-3.5, 3.5, 0, 0.006, 4.45, 4.6, 'whiteflat', { ghost: true })
        s.lamp(0, 4.85, 3); s.lamp(-2, 4.85, 9); s.lamp(2, 4.85, 11); s.lamp(0, 4.1, 14.4, 0xfff0c0, 12, 9)
        for (const x of [-0.16, 0.16]) s.box(x - 0.07, x + 0.07, 0, 0.006, 11.05, 11.38, 'whiteflat', { ghost: true })
        s.box(-2.7, -1.5, 0, 0.4, 10.6, 11.8, 'rubber'); s.box(-2.7, -1.5, 0, 0.2, 10.15, 10.6, 'rubber'); s.box(-0.7, 0.7, 0.28, 0.33, 12.85, 12.95, 'steel', { ghost: true })
        const belt = s.body(0, 2.9, 12.85); belt.box(-0.03, 0.03, -0.95, 0, -0.01, 0.01, 'wood', { ghost: true }); belt.box(-0.06, 0.06, -1.03, -0.93, -0.02, 0.02, 'brass', { ghost: true }); s.tick(() => { belt.roll = Math.sin(s.t * 1.3) * 0.06 })
        // двое грузчиков за стеклом показывают приём
        s.room(3.5, 6.5, 0.8, 4, { h: 3, wall: 'white' }); s.box(3.52, 3.6, 0, 3, 0.8, 4, 'glass', { tag: 'glass' }); s.box(5.9, 6.5, 2.2, 2.3, 1, 3.8, 'wood'); s.lamp(5, 2.85, 2.4)
        actor(s, 5.3, 0, 2.2, (t, m) => { const q = t % 6; m.root.rotation.y = -1.57; m.pose({ crouch: smooth(Math.min(1, Math.max(0, Math.min(q, 5.4 - q)) * 2)), phase: 0, speed: 0, air: false }) })
        actor(s, 4.4, 0, 2.2, (t, m) => { const q = t % 6, up = q > 1.6 && q < 4.6; m.root.rotation.y = -1.57; m.root.position.x = s.w(up ? 5.3 : 4.4, 0, 0).x; m.root.position.y = s.w(0, up ? 1.05 : 0, 0).y; m.pose({ crouch: 0, phase: 0, speed: 0, air: up }) })
        new Double(s, () => s.f > 4.5 && s.f < 13, () => s.y > 2.1 && s.f > 12.7)
        let grab = false
        s.tick(() => {
          if (grab || s.y < 1.75 || s.y > 2.24 || s.P.ground || Math.hypot(s.x, s.f - 12.7) > 1 || s.P.vel.z > -0.3) return
          grab = true; s.sfx('clack'); const x0 = s.x, y0 = s.y, f0 = s.f
          s.run(function* () { yield* tween(0.5, k => { const up = Math.min(1, k * 1.8), go = Math.max(0, k * 2 - 1); s.P.pos.copy(s.w(x0 * (1 - up), y0 + (2.3 - y0) * up, f0 + (12.6 - f0) * up + (13.7 - 12.6) * go)); s.P.vel.set(0, 0, 0) }); grab = false })
        })
        s.path([[0, 16.2, 2.25], [0, 20, 2.25], [8, 20, 2.25], [8, 34, 2.25], [0, 34, 2.25], [0, 48.4, 2.25]])
        s.room(1.2, 3.4, 38, 42, { y: 2.25, h: 2.6, wall: 'white' }); s.box(1.22, 1.3, 2.25, 4.85, 38, 42, 'glass', { tag: 'glass' }); actor(s, 2.3, 2.25, 40, (t, m) => { m.root.rotation.y = 1.2; m.root.rotation.x = Math.sin(t) > 0.6 ? 0.15 : 0; m.pose({ crouch: 0, phase: 0, speed: 0, air: false }) })
      },
    },
  ],
}
