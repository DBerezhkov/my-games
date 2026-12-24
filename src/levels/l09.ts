import * as THREE from 'three'
import { easeIn, LevelDef, smooth, tween } from '../core/level'
import { cabin, START } from './common'

export const l09: LevelDef = {
  n: 9, title: 'Свежий воздух', start: START,
  theme: { floor: 'asphalt', wall: 'brick', ceil: 'sky', sky: 0xffffff, ground: 0x8a8a70, amb: 2.1, fog: 0xa8c8e0, far: 90 },
  end: [6.8, 9.2, 166.5, 169.4, 0],
  scenes: [
    {
      id: '09.1', title: 'Квартира с видом', at: [0, 0, 0], cp: { x: 0, y: 0, f: 11 },
      route: [[0, -2.2], [0, 17.5], [0, 33.8], [9, 33.8], [9, 58]],
      build(s) {
        cabin(s); s.path([[0, 1.2], [0, 6]], 2.4, { h: 2.9, ceil: 'plaster' }); s.room(-5, 5, 7.2, 30, { h: 16 }); s.intro(0, 2.65, 7.14, 0.62)
        for (const f of [12, 20]) s.lamp(0, 14, f, 0xfff6e0, 60, 30, { mesh: false })
        const H = 24, F = s.body(0, 0, H), T = 0.24, k = 'фасад дома'
        F.box(-4.98, 4.98, 0, 4.9, 0, T, 'brick', { kill: k }); F.box(-4.98, 4.98, 8.1, 12, 0, T, 'brick', { kill: k }); F.box(-4.98, -1.4, 4.9, 8.1, 0, T, 'brick', { kill: k }); F.box(1.4, 4.98, 4.9, 8.1, 0, T, 'brick', { kill: k })
        for (const [x, y] of [[-3.3, 5.6], [3.3, 5.6], [-3.3, 9.4], [0, 9.4], [3.3, 9.4], [-3.3, 2], [3.3, 2]]) F.box(x - 0.7, x + 0.7, y - 0.3, y + 1.5, -0.02, 0, 'blue', { ghost: true })
        F.box(-0.7, 0.7, 0, 2.3, -0.02, 0, 'wood', { ghost: true }); F.box(-1.5, 1.5, 4.78, 4.9, -0.12, 0, 'cream', { ghost: true })
        s.sign('ПОДЪЕЗД 1', 0, 2.7, -0.03, 1.4, 0.35, 'b', { body: F, bg: '#2f5a8a', fg: '#fff' })
        s.box(-1.2, 1.2, 0, 0.005, 16.05, 18.95, 'cream', { ghost: true }); for (const x of [-4, -1.6, 1.6, 4]) s.cyl(x, 0.1, H - 0.1, 0.13, 0.5, 'x', 'steel')
        s.box(0.95, 1.15, 0, 0.02, 18.6, 18.8, 'steel', { ghost: true }); for (const f of [24.6, 27]) for (const x of [-4, 4]) s.box(x - 0.08, x + 0.08, 0, 9, f, f + 0.12, 'wood')
        // стая повторяет путь по одной царапине на небе
        const bd = s.body(0, 13.5, 12); for (let i = 0; i < 6; i++) bd.box(i * 0.4 - 0.12, i * 0.4 + 0.12, (i % 3) * 0.2, (i % 3) * 0.2 + 0.03, -0.05, 0.05, 'black', { ghost: true }); s.box(-5, 5, 13.38, 13.4, 13, 13.02, 'whiteflat', { ghost: true })
        s.tick(() => { const q = (s.t % 7) / 7; bd.x = -4.5 + q * 8; if (Math.abs(q - 0.3) < 0.0006) s.sfx('chirp', 0, 12, 12) })
        const br = s.body(-1.8, 10, 18.6); br.box(-0.12, 0.12, 0, 0.12, -0.06, 0.06, 'red', { ghost: true }); br.visible = false
        const grid = s.body(0, -3.2, 11.7); for (let i = 0; i <= 20; i++) grid.box(-5 + i * 0.5 - 0.03, -5 + i * 0.5 + 0.03, 0, 3, -0.03, 0.03, 'dark', { ghost: true }); grid.box(-5, 5, 0, 3, -0.04, 0.04, 'dark', { hidden: true })
        const flat = s.body(); const fl = (x0: number, x1: number, r0: number, r1: number) => flat.box(x0, x1, 0, T, H - r1, H - r0, 'brick', { hidden: true }); fl(-4.98, 4.98, 0, 4.9); fl(-4.98, 4.98, 8.1, 12); fl(-4.98, -1.4, 4.9, 8.1); fl(1.4, 4.98, 4.9, 8.1); flat.solid = false
        const lie = () => { F.pitch = Math.PI / 2; F.y = 0; F.cols.forEach(c => { c.on = false }); flat.solid = true }
        if (s.done) lie()
        else {
          s.run(function* () { yield () => s.f > 12.5; br.visible = true; yield* tween(0.7, q => { br.y = 10 * (1 - q) }, easeIn); s.sfx('step', -1.8, 0, 18.6); yield* tween(0.8, q => { br.y = 1.2 * Math.sin(Math.PI * q); br.x = -1.8 - q; br.roll = q * 7 }) })
          s.run(function* () {
            yield () => s.f > 16.2
            grid.y = 0; s.sfx('clack', 0, 1, 11.7); s.sfx('squeal', 0, 6, H); yield* tween(0.7, q => { F.pitch = 0.04 * q })
            s.sfx('rumble', 0, 6, 20); yield* tween(1.2, q => { F.pitch = 0.04 + (Math.PI / 2 - 0.04) * q }, q => q * q * q * 0.4 + q * q * 0.6)
            s.sfx('boom', 0, 0, 18); lie(); s.sfx('clap', 0.9, 0.2, 18.6)
          })
        }
        s.path([[0, 31.2], [0, 33.8], [9, 33.8], [9, 56.8]], 2.4, { h: 7 }, false); s.lamp(9, 6, 45, 0xfff6e0, 40, 26, { mesh: false })
        for (let f = 38; f < 55; f += 5) { s.box(7.9, 10.1, 4.2, 4.22, f, f + 0.02, 'dark', { ghost: true }); s.box(8.2, 9.6, 2.9, 4.2, f, f + 0.02, 'linen', { ghost: true }) }
      },
    },
    {
      id: '09.2', title: 'По требованию', at: [9, 0, 58], cp: { x: 0, y: 0, f: 1.6 },
      route: [[0, 0], [3.4, 4.8], [3.4, 27.2], [0, 29], [0, 34], [-9, 34], [-9, 56.2]],
      build(s) {
        const RF0 = 6, RF1 = 26
        s.room(-5, 7, 0, 6, { h: 12, floor: 'concrete' }); s.room(-34, 34, RF0, RF1, { y: -0.12, h: 12.12 }); s.room(-5, 7, RF1, 30, { h: 12, floor: 'concrete' })
        for (const x of [-16, 0, 16]) s.lamp(x, 10, 16, 0xfff6e0, 60, 30, { mesh: false })
        s.box(3.25, 3.3, 0, 0.01, 3.4, 4.2, 'black', { ghost: true })
        const sig = ['b', 'f'].map((_, i) => { const f = i ? 26.4 : 5.6, r = s.body(-3.2, 2.6, f), g = s.body(-3.2, 2.2, f); s.cyl(-3.2, 1.4, f, 0.05, 2.8, 'y', 'dark'); r.box(-0.14, 0.14, 0, 0.3, -0.1, 0.1, 'redlamp', { ghost: true }); g.box(-0.14, 0.14, 0, 0.3, -0.1, 0.1, 'greenlamp', { ghost: true }); g.visible = false; return [r, g] })
        const blades = Array.from({ length: 18 }, (_, i) => { const b = s.body(0, -0.1, RF0 + 0.2 + i * 1.1); b.box(-2.5, 2.5, 0, 0.03, 0, 0.62, 'whiteflat', { ghost: true }); return b })
        // служебная полоса: пешеходный мост, замаскированный под зебру
        const B = s.body(); B.box(2.7, 4.2, -0.1, 0.02, 3.6, 28.4, 'metal', { tag: 'bridge' }); for (let i = 0; i < 18; i++) B.box(2.7, 4.2, 0.02, 0.024, RF0 + 0.2 + i * 1.1, RF0 + 0.82 + i * 1.1, 'whiteflat', { ghost: true }); for (const x of [2.8, 4.1]) B.box(x - 0.03, x + 0.03, 0.02, 0.9, 3.7, 4.5, 'brass')
        for (const [x, f] of [[3.1, 4.4], [3.6, 4.9], [3.2, 5.4]]) B.box(x, x + 0.13, 0.02, 0.024, f, f + 0.3, 'dark', { ghost: true })
        const rails = [B.box(2.68, 2.74, 0.02, 1, 4.6, 27, 'brass'), B.box(4.16, 4.22, 0.02, 1, 4.6, 27, 'brass')]; rails.forEach(c => { c.on = false })
        const railG = s.body(); for (const x of [2.7, 4.2]) railG.box(x - 0.02, x + 0.02, 0.9, 0.95, 4.6, 27, 'brass', { ghost: true }); railG.visible = false
        const legs = s.body(); for (const f of [4.4, 27.8]) for (const x of [2.9, 4]) legs.box(x - 0.05, x + 0.05, -3.3, -0.1, f, f + 0.1, 'steel', { ghost: true })
        const COL = ['red', 'blue', 'yellow', 'cream', 'teal', 'cabinet'], cars = COL.flatMap((c, l) => [0, 1, 2].map(j => { const b = s.body(0, -0.12, RF0 + 1.9 + l * 3.25); b.box(-2, 2, 0.25, 1, -0.85, 0.85, c, { kill: 'машина' }); b.box(-1.1, 1.1, 1, 1.5, -0.75, 0.75, 'dark', { kill: 'машина' }); for (const x of [-1.3, 1.3]) b.cyl(x, 0.3, 0, 0.3, 1.75, 'f', 'black'); return { b, d: l % 2 ? 1 : -1, x: j * 22 + l * 5.3, v: 17 } }))
        let stop = false
        s.tick(dt => { for (const c of cars) { const nx = ((c.x + 33) % 66) - 33, x = nx * c.d, near = c.d * x; if (stop && near < -5 && near > -24) c.v = Math.max(0, c.v - 60 * dt * (near > -12 ? 2 : 1)); else c.v = Math.min(17, c.v + 40 * dt); c.x += c.v * dt; c.b.x = x; c.b.roll = 0 } })
        for (const f of [5.2, 26.8]) { s.cyl(2.4, 0.55, f, 0.05, 1.1, 'y', 'yellow'); s.box(2.3, 2.5, 1, 1.25, f - 0.08, f + 0.08, 'yellow'); s.box(1.2, 2.4, 0, 0.02, f - 0.03, f + 0.03, 'black', { ghost: true }) }
        let press = false, busy = false
        for (const f of [5.2, 26.8]) s.use(2.45, 1.15, f, () => { press = true }, { when: () => !busy, r: 2 })
        const lift = (y: number) => { B.y = railG.y = legs.y = y; rails.forEach(c => { c.on = y > 0.4 }); railG.visible = y > 0.4 }
        s.run(function* () {
          for (;;) {
            yield () => press
            busy = true; press = false; s.sfx('click', 2.4, 1, 5.2); yield 0.35; stop = true; sig.forEach(([r, g]) => { r.visible = false; g.visible = true }); s.sfx('squeal', -8, 1, 14); s.sfx('ding', -3.2, 2, 5.6)
            s.run(function* () { yield* tween(1.5, k => lift(3.2 * k), smooth); s.sfx('clack', 3.4, 3, 6) })
            yield* tween(0.35, k => blades.forEach(b => { b.pitch = 1.57 * k })); yield 0.45
            yield* tween(0.12, k => blades.forEach(b => { b.pitch = 1.57 + 1.55 * k })); s.sfx('clap', 0, 0, 12); s.sfx('bang', 0, 0, 12)
            if (s.inside(-2.8, 2.65, RF0 - 0.5, RF1 + 0.3, -0.5, 1.3)) s.die('полосы зебры')
            stop = false; sig.forEach(([r, g]) => { r.visible = true; g.visible = false }); s.sfx('honk', 8, 1, 14)
            yield* tween(1, k => blades.forEach(b => { b.pitch = 3.12 * (1 - k) }), smooth); yield 1.5
            yield () => !(s.y > 1.5 && s.f > 3 && s.f < 25.9)
            yield* tween(2.6, k => lift(3.2 * (1 - k)), smooth); busy = false; press = false
          }
        })
        s.path([[0, 31.2], [0, 34], [-9, 34], [-9, 55]], 2.4, { h: 7 }, false); s.lamp(-9, 6, 45, 0xfff6e0, 40, 26, { mesh: false }); s.lamp(-4, 6, 34, 0xfff6e0, 20, 16, { mesh: false })
      },
    },
    {
      id: '09.3', title: 'До заката', at: [0, 0, 114.2], cp: { x: 0, y: 0, f: 1.2 },
      route: [[0, 0], [0, 27], [1, 29.4], [0, 32], [0, 42], [8, 42], [8, 54.4]],
      build(s) {
        s.room(-7, 14, 0, 33, { h: 11, floor: 'burnt', wall: 'dusk', ceil: 'dusk' }); s.box(-1.7, 1.7, 0, 0.006, 0, 33, 'asphalt', { ghost: true })
        s.box(1.9, 2.1, 0, 3.6, 0, 6, 'concrete'); s.box(-2.2, 2.1, 3.6, 3.75, 0, 6, 'metal')
        const S = [0.95, 0.3] as const, sun = s.mesh(new THREE.SphereGeometry(2.6, 20, 14), 'sun', 13.6, 4.6, 17), sl = s.lamp(11, 4.6, 17, 0xffb060, 170, 45, { mesh: false }); s.lamp(-2, 8, 8, 0xffc890, 40, 26, { mesh: false }); s.lamp(-2, 8, 26, 0xffc890, 40, 26, { mesh: false })
        const flt = s.body(10.4, 0, 17); flt.box(-0.05, 0.05, 0.5, 8.5, -4, 4, 'dark', { ghost: true })
        // грузовик и его тень строятся из одних размеров
        const X0 = 2.4, X1 = 4.7, LEN = 5.2, TOP = 3.7, C0 = 6.4, C1 = 26.4
        const T = s.body(0, 0, C0); T.box(X0, X1, 0.15, TOP, -LEN / 2, LEN / 2, 'teal'); T.box(X0 + 0.1, X1 - 0.1, 0.3, 2.3, LEN / 2, LEN / 2 + 1.5, 'cream'); for (const f of [-1.7, 1.2, 3.2]) T.cyl((X0 + X1) / 2, 0.42, f, 0.42, X1 - X0 + 0.1, 'x', 'black', 14)
        const stop = s.body(0, 0, C0); for (const x of [X0 + 0.2, X1 - 0.4]) stop.box(x, x + 0.2, 0.7, 0.9, -LEN / 2 - 0.03, -LEN / 2, 'redlamp', { ghost: true }); stop.visible = false
        const far = X0 - TOP / (S[1] / S[0]), band = s.body(0, 0, C0); band.box(Math.max(-7, far), X0, 0.006, 0.012, -LEN / 2, LEN / 2, 'shadow', { ghost: true }); band.box(-3, -1.8, 0.012, 0.05, -LEN / 2 + 0.2, LEN / 2 - 0.2, 'grass', { ghost: true })
        s.box(-1.8, 1.8, 0, 0.09, 17.9, 18.3, 'hazard'); s.box(X0, X1, 0, 0.09, 17.9, 18.3, 'hazard'); s.box(1.9, 2.6, 0, 5, 26, 33, 'wood')
        s.box(-4.6, -2.9, 0.3, 0.9, 11, 15, 'red'); s.box(-4.5, -3, 0.9, 1.4, 12, 14, 'dark'); s.cyl(-3.7, 0.91, 11.5, 0.16, 0.02, 'y', 'whiteflat', 12); s.cyl(-3.7, 0.925, 11.5, 0.06, 0.03, 'y', 'yellow', 10)
        const smoke = s.body(); smoke.box(-0.2, 0.2, 0, 0.35, 0.3, 0.32, 'steam', { ghost: true }); smoke.box(0.05, 0.3, 0.2, 0.6, 0.45, 0.47, 'steam', { ghost: true }); smoke.visible = false
        let off = s.done, heat = 0, seen = false
        const dark = () => { off = true; sun.visible = false; sl.int = 0; flt.y = 0; smoke.visible = false }
        if (off) { dark(); T.f = band.f = C1 }
        else {
          s.tick(dt => {
            stop.f = band.f = T.f; if (off) return
            if (!seen && s.f > 6) { seen = true; s.sfx('clack', 10, 4, 17); s.run(function* () { yield* tween(0.8, k => { flt.y = -9 * k }) }) }
            const p = s.w(s.x, s.y + s.P.h * 0.6, s.f), lit = s.f > 5.9 && s.f < 33 && s.L.clear(p, p.clone().add(new THREE.Vector3(S[0] * 9.5, S[1] * 9.5, 0)))
            const was = heat; heat = Math.max(0, Math.min(2, heat + (lit ? dt : -2 * dt)))
            if (heat > 1.15 && was <= 1.15) s.sfx('hiss')
            smoke.visible = heat > 1.15; smoke.x = s.x - Math.sin(s.P.yaw) * 0.6; smoke.f = s.f + Math.cos(s.P.yaw) * 0.6 - 0.3; smoke.y = 0.1 + (s.t * 1.3) % 0.7
            if (heat >= 1.9) s.die('перегрев')
          })
          s.run(function* () {
            for (;;) {
              yield () => s.f > 4.2; yield 1; s.sfx('motor', 3, 1, T.f)
              const roll = function* (to: number) { while (T.f < to) { yield null; T.f = Math.min(to, T.f + 2.65 / 120) } }
              yield* roll(15); stop.visible = true; s.sfx('squeal', 3, 1, 15); yield 1.8; stop.visible = false; yield* roll(C1); s.sfx('hiss', 3, 1, C1)
              yield () => off || s.f < 5.8; if (off) return
              yield 2; yield* tween(5, k => { T.f = C1 + (C0 - C1) * k }, smooth)
            }
          })
          s.use(1.75, 1.1, 30, () => { dark(); s.sfx('clack', 1.8, 1, 30); s.sfx('whoosh', 10, 4, 17) }, { when: () => !off })
        }
        s.box(1.75, 1.9, 0.8, 1.4, 29.7, 30.3, 'black'); s.sign('СОЛНЦЕ', 1.74, 1.65, 30, 0.8, 0.28, 'l'); s.cyl(1.68, 1.1, 30, 0.09, 0.2, 'x', 'red')
        s.box(-1.5, 1.5, 0, 3, 32.93, 32.97, 'asphalt', { ghost: true }); const d = s.body(-0.6, 0, 33.1); d.box(0, 1.2, 0, 2.1, -0.04, 0.04, 'dusk'); s.room(-0.6, 0.6, 33, 34, { h: 2.1, wall: 'wood', ceil: 'wood', floor: 'wood' }); if (off) d.yaw = 1.6; else s.run(function* () { yield () => off; yield 0.4; yield* tween(0.8, k => { d.yaw = 1.6 * k }, smooth) })
        s.path([[0, 35.2], [0, 42], [8, 42], [8, 54]], 2.4, { h: 2.9, floor: 'wood', wall: 'dark', ceil: 'black' }); const spk = s.body(1, 2.2, 36.2); spk.box(-0.1, 0.1, -0.12, 0.12, -0.1, 0.1, 'black', { ghost: true }); s.run(function* () { for (;;) { yield 2.3; if (s.f > 28) s.sfx('chirp', 1, 2.2, 36) } })
      },
    },
  ],
}
