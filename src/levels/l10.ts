import * as THREE from 'three'
import { easeIn, LevelDef, smooth, tween } from '../core/level'
import { Dummy } from '../core/dummy'
import { mat } from '../core/mats'
import { alcove, cabin, Cloth, nut, START } from './common'
import { actor } from './double'
import { fork, spike } from './l01'

export const l10: LevelDef = {
  n: 10, title: 'Последний дубль', start: START,
  theme: { floor: 'tile', wall: 'concrete', ceil: 'dark', sky: 0xb8c2cc, ground: 0x4a3a2c, amb: 1.1, fog: 0x15171a, far: 46 },
  end: [999, 1000, 999, 1000, 0],
  scenes: [
    {
      id: '10.1', title: 'Я это уже проходил', at: [0, 0, 0], cp: { x: 0, y: 0, f: 8.6 },
      route: [[0, -2.2], [0, 10], [2.85, 14.6], [2.85, 21], [2.85, 25.6, 'летим'], [2.85, 34], [10, 34], [10, 58]],
      build(s) {
        cabin(s); fork(s, true)
        s.box(-4.5, -1.2, -1.8, 3.4, 26.85, 26.95, 'glass', { tag: 'glass' }); s.box(-4.5, -4.44, -1.8, 3.4, 26.84, 26.96, 'glassedge', { ghost: true })
        const n = nut(0.18); n.rotation.x = Math.PI / 2; s.L.root.add(n); s.L.frames.push(() => { n.position.copy(s.w(-4.05, -0.95 - ((s.t * 0.012) % 0.35), 26.8)) })
        const refl = s.body(-2.6, 0, 26.83); refl.box(-0.03, 0.03, -0.6, 2.2, 0, 0.005, 'lamp', { ghost: true }); s.tick(() => { refl.x = -2.85 + s.x * 0.4 })
        for (const f of [18.5, 22.5]) { s.cyl(4.36, 0.5, f, 0.12, 1, 'y', 'steel'); s.cyl(4.36, 0.25, f, 0.17, 0.5, 'y', 'yellow') }
        const c = new Cloth(s, 1.2, 4.5, 15.6, 24.6, 'tile'); const ring = s.mesh(new THREE.RingGeometry(1.15, 1.25, 32), 'dark', 2.85, 0.012, 21); ring.rotation.x = -Math.PI / 2; s.L.frames.push(() => { ring.position.y = s.w(0, 0.012 - c.depth, 0).y })
        s.run(function* () {
          for (;;) {
            yield () => c.touched
            c.follow(); s.sfx('squeal'); let t = 0
            while (t < 0.32 && c.touched) { yield null; t += 1 / 120; const k = smooth(t / 0.32); c.body.y = -0.9 * k; c.depth = 0.9 * k; c.follow() }
            if (c.touched) {
              const p = s.P, f = s.f; s.sfx('spring', 2.85, 0, f); p.pos.y = s.w(0, 0.03, 0).y; p.ground = null; p.supportVel.set(0, 0, 0)
              p.vel.set((2.85 - s.x) * 0.8, 11, -Math.max(3.2, Math.min(6.4, (25.7 - f) / 0.87)))
            }
            c.body.y = 0; const d = c.depth; yield* tween(0.25, k => { c.depth = d * Math.cos(k * 8) * (1 - k) }); c.depth = 0
          }
        })
        const demo = s.body(2.85, 5, 21); const dn = nut(0.12); demo.group.add(dn); demo.visible = false
        s.run(function* () { yield () => s.f > 5; demo.visible = true; yield* tween(0.8, k => { demo.y = 5 * (1 - k) }, easeIn); s.sfx('spring', 2.85, 0, 21); yield* tween(0.9, k => { demo.f = 21 + 5 * k; demo.y = 11 * 0.87 * k - 10 * (0.87 * k) ** 2 + 0.1 }); s.sfx('click', 2.85, 2, 26) })
        s.path([[2.85, 28.2, 2], [2.85, 34, 2], [10, 34, 2], [10, 56.7, 2]]); s.room(11.2, 13.4, 40, 48, { y: 1, h: 3.4 }); s.box(11.22, 11.3, 1, 4.4, 40, 48, 'glass', { tag: 'glass' })
        s.box(12, 13, 1, 1.9, 40, 48, 'rubber'); const nuts = Array.from({ length: 8 }, () => { const q = nut(0.14); s.L.root.add(q); return q }); s.L.frames.push(() => nuts.forEach((q, i) => q.position.copy(s.w(12.5, 1.96, 40.3 + ((s.t * 0.8 + i) % 7.4))))); const pn = s.body(12.5, 2.7, 44); pn.box(-0.3, 0.3, 0, 1, -0.3, 0.3, 'hazard', { ghost: true }); s.tick(() => { pn.y = 2.15 + Math.abs(Math.sin(s.t * 2.5)) * 0.6 })
      },
    },
    {
      id: '10.2', title: 'Вплотную к шипам', at: [10, 2, 59.2], cp: { x: 0, y: -3, f: 0.9, d: 1.4 },
      route: [[0, 0], [0, 5.4], [0, 9.4], [0, 26.6, 'едем'], [0, 32], [8, 32], [8, 50], [0, 50], [0, 67.2]],
      build(s) {
        const Y = -3; s.room(-1.3, 1.3, -1.3, 1.3, { y: Y, h: 5.9, floor: 'rubber' })
        const pad = s.body(); pad.box(-1.28, 1.28, -0.15, 0, -1.28, 1.28, 'metal')
        if (s.done || s.resumed) pad.y = -2.99
        else s.run(function* () { yield () => s.on(pad) && Math.abs(s.f) < 0.75; s.sfx('motor', 0, 0, 0); yield 0.25; yield* tween(2, k => { pad.y = -2.5 * k }); s.sfx('clack'); yield* tween(0.18, k => { pad.y = -2.5 - 0.49 * k }, easeIn); s.sfx('thud') })
        s.room(-1.3, 1.3, 1.3, 18, { y: Y, h: 2.6 }); s.room(-1.3, 1.3, 18, 22, { y: Y - 7, h: 9.6, floor: 'dark' }); s.room(-1.3, 1.3, 22, 28.2, { y: Y, h: 2.6 }); s.killZone(-1.3, 1.3, Y - 8, Y - 2, 17.9, 22.1, 'разрыв в полу')
        for (const f of [3, 9, 15, 21, 26]) s.lamp(0, -0.52, f, 0xffe2b0, 8, 9)
        const buf = [-1.1, 1.1].map(x => { s.box(x - 0.05, x + 0.05, Y, Y + 0.04, -1, 18, 'steel', { ghost: true }); const b = s.body(x, Y, 6.6); b.crusher = false; b.box(-0.14, 0.14, 0, 0.4, -0.15, 0.15, 'hazard', { ghost: true }); return b })
        for (let i = 0; i < 9; i++) s.box(-1 + i * 0.24, -0.84 + i * 0.24, Y, Y + 0.01, 6.5 + (i % 3) * 0.09, 6.75 + (i % 2) * 0.08, 'black', { ghost: true })
        const w = s.body(0, Y, 25); w.crusher = false
        const ku = w.box(-1.25, 1.25, 1.32, 2.5, -1, 0, 'steel', { kill: 'колья', hidden: true }), kl = w.box(-1.25, 1.25, 0.04, 1.32, -1, 0, 'steel', { kill: 'колья', hidden: true })
        w.box(-1.28, 1.28, 1.22, 2.56, 0, 0.3, 'rust'); for (const k of [-1, 1]) w.box(k * 1.2, k * 1.28, 0, 1.22, 0, 0.3, 'rust')
        for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) spike(w, -1 + i * 0.5, 1.42 + j * 0.45)
        w.box(-1.2, 1.2, 0.02, 0.1, 0.3, 2.8, 'rubber', { tag: 'foot' }); for (const k of [-1, 1]) w.box(k * 1.2, k * 1.26, 0.1, 1.1, 0.3, 2.8, 'yellow'); const rail = w.box(-1.2, 1.2, 0.1, 1.1, 2.74, 2.8, 'yellow'); s.mug(0.95, 1.05, -0.05, w)
        const flap = s.body(0, Y, 25); flap.crusher = false; const fc = flap.box(-1.2, 1.2, 0.02, 1.22, 0.05, 0.25, 'rust'); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) spike(flap, -1 + i * 0.5, 0.3 + j * 0.48)
        const back = s.body(0, Y, -1.75); back.box(-1.27, 1.27, 0.02, 2.56, 0, 0.3, 'steel'); back.solid = back.visible = false
        const at = (f: number) => { w.f = f; flap.f = f }
        if (s.done) { ku.on = kl.on = false; flap.visible = flap.solid = false; rail.on = false }
        else s.run(function* () {
          yield () => s.f - 2 > 2.2 && s.y < -2.5
          s.sfx('relay', 0, -1, 7); yield 0.55; s.sfx('rumble', 0, -2, 20); s.sfx('whoosh', 0, -2, 14)
          yield* tween(1.55, k => at(25 - 17.2 * k), k => k * k * 0.75 + k * 0.25); s.sfx('boom', 0, -2, 8); buf.forEach(b => { b.pitch = 1.3 })
          s.run(function* () { yield* tween(0.5, k => { flap.y = Y + 1.24 * k }); kl.on = false; fc.on = false; flap.visible = false; s.sfx('clack', 0, -2.5, 8) })
          yield 1; back.solid = back.visible = true; s.sfx('rumble', 0, -2, 0)
          const ride = () => s.on(w) && s.f - w.f > 0.65
          let t = 0; while (!ride()) { yield null; t += 1 / 120; back.f = -1.75 + Math.min(1, t / 6) * (6.8 - 0.32 + 1.75); if (t % 1.4 < 1 / 120) s.sfx('rumble', 0, -2, back.f) }
          s.sfx('clack', 0, -2, 8); rail.on = true; ku.on = false; s.sfx('motor', 0, -2, 9)
          yield* tween(4.2, k => at(7.8 + 17.2 * k), smooth); s.sfx('thud', 0, -2, 25); rail.on = false
        })
        s.path([[0, 29.4, Y], [0, 32, Y], [8, 32, Y], [8, 50, Y], [0, 50, Y], [0, 66, Y]]); alcove(s, 1.2, 58, 'r', Y)
      },
    },
    {
      id: '10.3', title: 'Человек на выходе', at: [10, -1, 126.4], cp: { x: 0, y: 0, f: 12.4 },
      route: [[0, 0], [0, 17], [-13, 18.5], [3.4, 18.5], [18, 18.5], [15.8, 20.6], [20.8, 18]],
      build(s) {
        s.room(-1.8, 1.8, 0, 16, { h: 3 }); for (const f of [3, 8, 13]) s.lamp(0, 2.85, f)
        for (let i = 0; i < 30; i++) { const l = i % 2 === 0, f = 0.7 + (i >> 1) * 1.02; s.exitSign(l ? -1.77 : 1.77, 1.5 + ((i >> 1) % 2) * 0.55, f, i % 5 === 0, l ? 'r' : 'l').rotation.z = [0, 0, Math.PI, -0.5, 0.3][i % 5] }
        s.room(-14.6, 4, 16, 20.2, { h: 5.6, wall: 'dark' }); s.box(-14.6, 4, 0, 5.5, 20.12, 20.2, 'green'); s.box(-14.6, 4, 0, 0.004, 17, 20.1, 'green', { ghost: true })
        s.lamp(-10, 5.4, 18, 0xf4fff4, 24, 16); s.lamp(-3, 5.4, 18, 0xf4fff4, 24, 16); s.lamp(2.6, 5.4, 18, 0xf4fff4, 16, 12)
        // объектив, экран над ним и монитор-дублёр по ходу бега
        s.room(-8, -4, 13.4, 16, { h: 2.6, wall: 'black' }); s.box(-8, -4, 0, 2.6, 15.93, 15.98, 'glass', { tag: 'glass' }); s.cyl(-6, 1.35, 15, 0.8, 1.6, 'f', 'black', 24); s.cyl(-6, 1.35, 15.82, 0.62, 0.04, 'f', 'blue', 24)
        s.box(-14, 3.6, 2.75, 5.3, 16, 16.04, 'green', { ghost: true }); s.box(2.4, 3.3, 2.85, 5, 16.04, 16.05, 'whiteflat', { ghost: true })
        s.box(3.9, 3.96, 2.9, 5.1, 16.6, 20, 'black', { ghost: true }); s.box(3.86, 3.9, 3, 5, 16.7, 19.9, 'green', { ghost: true }); s.box(3.84, 3.86, 3.1, 4.6, 19.1, 19.7, 'whiteflat', { ghost: true })
        const big = new THREE.Group(), md = new Dummy('whiteflat'); big.add(md.root); big.scale.set(1, 1, 0.03); s.L.root.add(big)
        const sm = new THREE.Group(), ms = new Dummy('whiteflat'); sm.add(ms.root); sm.scale.set(0.62, 0.62, 0.02); sm.rotation.y = -Math.PI / 2; s.L.root.add(sm)
        const lights = [-10, -6, -2].map(x => { for (const f of [16.9, 20.05]) s.box(x - 0.05, x + 0.05, 0.3, 1.3, f - 0.05, f + 0.05, 'black', { ghost: true }); s.box(-6.6 + (x + 6) * 0.1, -6.3 + (x + 6) * 0.1, 2.62, 2.72, 15.9, 16.1, 'off', { ghost: true }); const b = s.body(-6.45 + (x + 6) * 0.1, 2.6, 16.12); b.box(-0.13, 0.13, 0, 0.14, -0.02, 0.02, 'lamp', { ghost: true }); b.visible = false; return b })
        s.box(-12.1, -11.95, 0, 0.007, 16, 20.1, 'whiteflat', { ghost: true }); s.sign('SHIFT', -14.55, 1.5, 18.4, 0.9, 0.5, 'r', { bg: '#cfc8b4', fg: '#222' })
        // три кадра плёнки: отвёл ногу, разогнался, бежит
        s.box(-14.5, -12.3, 1, 2.1, 16.02, 16.06, 'black', { ghost: true }); for (let i = 0; i < 3; i++) { const g = new THREE.Group(), m = new Dummy('whiteflat'); m.root.rotation.y = -Math.PI / 2; m.pose({ crouch: i === 1 ? 0.25 : 0, phase: 0.44 * (i + 1), speed: 1.5 + i * 1.7, air: false }); g.add(m.root); g.scale.set(0.45, 0.45, 0.02); g.position.copy(s.w(-14.1 + i * 0.7, 1.12, 16.08)); s.L.root.add(g) }
        const shield = s.body(4.05, 0, 17.4); shield.box(-0.06, 0.06, 0, 2.7, 0, 2.4, 'green'); shield.box(-0.075, -0.06, 0, 2.2, 0.65, 1.75, 'whiteflat', { ghost: true }); s.room(4, 5, 17.4, 19.8, { h: 2.7, wall: 'dark' })
        const St = s.body(0, 0, 22.6), kc = St.box(-0.9, 0.9, 0.05, 2.1, 0, 0.8, 'hazard', { kill: 'вырубной штамп' }); kc.on = false; St.visible = St.solid = false
        let armed = false, step = 0, t0 = 0, ok = false, px = 0, runAt = 0
        s.tick(() => {
          const x = s.x, lane = s.inside(-14.6, 4, 16, 20.2, -0.5, 3)
          if (ok || !lane) { px = x; return }
          if (x < -12) { armed = true; if (step) { step = 0; lights.forEach(l => { l.visible = false }) } }
          const g = [-10, -6, -2]
          if (armed && step < 3 && px < g[step] && x >= g[step] && s.f > 16.9) {
            if (step === 0) t0 = s.t
            lights[step].visible = true; s.sfx('tick', -6, 2.6, 16); step++
            if (step === 3) {
              if (s.t - t0 <= 2.15) { ok = true; runAt = s.t; s.sfx('clap', -6, 1.4, 16); s.sfx('ding', -6, 3, 16) }
              else { armed = false; s.run(function* () { for (const l of [...lights].reverse()) { yield 0.3; l.visible = false; s.sfx('click', -6, 2.6, 16) } step = 0 }) }
            }
          }
          px = x
        })
        // у нарисованной двери снимает камера четвёртого этажа
        s.run(function* () {
          const still = () => !ok && s.inside(1.6, 4, 16, 20.2, -0.5, 3) && Math.hypot(s.P.vel.x, s.P.vel.z) < 0.5
          for (;;) {
            yield still; let good = true
            for (let i = 0; i < 3 && good; i++) { s.sfx('tick', -6, 1.4, 16); let t = 0; while (t < 0.5) { yield null; t += 1 / 120; if (!still()) { good = false; break } } }
            if (!good) continue
            s.sfx('clap', -6, 1.4, 16); St.x = s.x; yield 1.05; if (ok) continue
            St.visible = St.solid = true; kc.on = true; yield* tween(0.16, k => { St.f = 22.6 - 6 * k }, easeIn); s.sfx('boom', St.x, 1, 17); yield 0.15; kc.on = false; yield* tween(0.8, k => { St.f = 16.6 + 6 * k }); St.visible = St.solid = false
          }
        })
        s.run(function* () { yield () => ok; yield 1.25; s.sfx('bang', 4, 1, 18.5); yield* tween(0.35, k => { shield.yaw = -1.62 * k }, smooth); s.sfx('thud', 4, 1, 18.5) })
        s.L.frames.push(() => {
          const p = s.P, q = ok ? Math.min(1, (s.t - runAt) / 1.15) : 0, x = ok ? -2 + 4.9 * q : Math.max(-13.6, Math.min(3.2, s.x)), pose = ok ? { crouch: 0, phase: 0.44 + (q < 1 ? s.t * 4 : 0), speed: 4.5, air: false } : { crouch: p.crouch ? 1 : 0, phase: p.phase, speed: Math.hypot(p.vel.x, p.vel.z), air: !p.ground }
          const yaw = ok ? -Math.PI / 2 : p.yaw; big.visible = sm.visible = s.f > 14
          big.position.copy(s.w(x, 2.95 + (ok ? 0 : Math.max(0, s.y)), 16.07)); md.root.rotation.y = yaw; md.pose(pose)
          sm.position.copy(s.w(3.84, 3.12, 17 + (x + 14) / 17.6 * 2.6)); ms.root.rotation.y = yaw; ms.pose(pose)
        })
        // проходная ночью
        const N = { h: 9, floor: 'asphalt', wall: 'night', ceil: 'night' }; s.room(5, 21, 13, 24, N); s.room(21.3, 48, 8, 28, N); s.room(20.99, 21.31, 17.4, 18.8, { h: 2.4, wall: 'brick', floor: 'asphalt', ceil: 'brick' })
        s.box(20.85, 21, 0, 4.5, 13, 17.4, 'brick'); s.box(20.85, 21, 0, 4.5, 18.8, 24, 'brick'); s.box(20.85, 21, 2.4, 4.5, 17.4, 18.8, 'brick')
        s.lamp(12, 4.6, 17, 0xbfd0ff, 26, 18); s.lamp(18.5, 3.4, 17.5, 0xffd9a0, 20, 14); s.lamp(30, 5, 18, 0xffd9a0, 40, 26)
        s.box(16.6, 19.4, 0, 1.05, 20.6, 20.75, 'brick'); s.box(16.5, 16.65, 0, 2.9, 20.6, 23.6, 'brick'); s.box(19.35, 19.5, 0, 2.9, 20.6, 23.6, 'brick'); s.box(16.5, 19.5, 2.7, 2.9, 20.6, 23.6, 'brick'); s.box(16.65, 19.35, 1.05, 1.1, 20.4, 20.95, 'wood'); s.lamp(18, 2.55, 22, 0xffe6b0, 10, 7)
        const guard = actor(s, 18, 0, 21.4, (t, m) => { m.pose({ crouch: 0, phase: 0, speed: 0, air: false }); m.root.rotation.y = Math.PI + Math.sin(t * 0.5) * 0.15 }), hat = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 8, 0, 7, 0, 1.6), mat('red')); hat.position.y = 1.7; guard.root.add(hat); s.mug(17.4, 1.1, 20.7)
        for (let i = 0; i < 90; i++) { const r = s.body(6 + ((i * 7.3) % 14), 0, 13.2 + ((i * 3.7) % 3.4)); r.box(-0.004, 0.004, 0, 0.35, -0.004, 0.004, 'steam', { ghost: true }); s.tick(() => { r.y = 8 - ((s.t * 11 + i * 1.37) % 8) }) }; s.box(5, 20.8, 0, 1.6, 16.6, 16.66, 'dark')
        const plate = s.exitSign(18, 1.3, 20.5, true); let took = false
        const door = s.body(21.1, 0, 17.4); door.box(-0.05, 0.05, 0, 2.4, 0, 1.4, 'wood')
        const bus = s.body(33, 0, 21); bus.box(-3.6, 3.6, 0.4, 2.8, -1.1, 1.1, 'yellow'); bus.box(-3.4, 3.4, 1.5, 2.3, -1.12, 1.12, 'lamp', { ghost: true }); for (const x of [-2.4, 2.4]) bus.cyl(x, 0.45, 0, 0.45, 2.3, 'f', 'black', 14)
        const walk = s.body(28, 0, 15); walk.box(-3, 3, 0, 0.15, -1, 1, 'concrete'); walk.cyl(2, 1.3, 0, 0.04, 2.6, 'y', 'steel'); s.sign('СЛЕДУЮЩИЙ\nЧЕРЕЗ 1 МИН', 1.98, 2.3, 0, 1.3, 0.6, 'l', { body: walk, bg: '#1f3b66', fg: '#fff' })
        s.use(18, 1.3, 20.5, () => { took = true; plate.visible = false; s.sfx('click') }, { when: () => !took, r: 2.2 })
        s.use(20.9, 2, 18.1, () => {
          plate.visible = true; plate.position.copy(s.w(20.83, 2.75, 18.1)); plate.rotation.y = -Math.PI / 2; s.sfx('clack', 20.8, 2.7, 18.1); s.L.core.win()
          s.run(function* () { s.sfx('ding', 21, 2, 18); yield* tween(0.8, k => { door.yaw = -1.5 * k }, smooth); s.run(function* () { let v = 0; for (;;) { yield null; v = Math.min(5, v + 1.2 / 120); if (bus.x < 60) bus.x += v / 120 } }); yield 2; s.sfx('bell', 26, 2, 15); yield 1.5; s.sfx('motor', 28, 0, 15); for (;;) { yield null; walk.f -= 0.5 / 120 } })
        }, { when: () => took && !s.L.core.won, r: 2.4 })
      },
    },
  ],
}
