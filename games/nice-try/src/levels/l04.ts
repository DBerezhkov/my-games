import * as THREE from 'three'
import { easeIn, LevelDef, smooth, tween } from '../core/level'
import { Dummy } from '../core/dummy'
import { mat } from '../core/mats'
import { alcove, cabin, pipes, START } from './common'

export const l04: LevelDef = {
  n: 4, title: 'Фото на пропуск', start: START,
  theme: { floor: 'wood', wall: 'dark', ceil: 'black', sky: 0xffe0b0, ground: 0x302418, amb: 0.75, fog: 0x0d0b09, far: 42 },
  end: [3.8, 8, 146.2, 148.9, 0],
  scenes: [
    {
      id: '04.1', title: 'Голову ниже', at: [0, 0, 0], cp: { x: 1.4, y: 0, f: 10.4 },
      route: [[0, -2.2], [0, 9], [2.5, 13], [2.5, 27], [0, 31], [0, 36], [-8, 36], [-8, 55]],
      build(s) {
        cabin(s); s.path([[0, 1.2], [0, 6]]); s.room(-3, 3, 7.2, 31, { h: 5 }); s.intro(0, 3.6, 30.96)
        const LX = -2.95, LY = 0.35, LF = 19.5, X = 2.96, D = X - LX, T0 = 16, T1 = 23, LOW = 2.45
        s.box(X, 3, 0, 4.6, 12, 27, 'cream')
        for (let y = 0.5; y < 4.6; y += 0.5) s.box(X - 0.006, X, y, y + 0.008, 12, 27, 'black', { ghost: true })
        for (let f = 12; f <= 27; f += 0.5) s.box(X - 0.006, X, 0, 4.6, f, f + 0.008, 'black', { ghost: true })
        s.box(-3, -2.72, 0.1, 0.6, LF - 0.25, LF + 0.25, 'black'); s.cyl(-2.7, LY, LF, 0.16, 0.04, 'x', 'lamp', 14)
        s.lamp(-2.2, 0.6, LF, 0xffd9a0, 26, 16, { mesh: false }); s.lamp(0, 4.8, 9, 0xffc890, 8, 8)
        // линия на полу уводит к прожектору
        s.box(-0.05, 0.05, 0, 0.005, 7.4, 13, 'yellow', { ghost: true }); s.box(-1.9, -1.8, 0, 0.005, 13, 27, 'yellow', { ghost: true }); s.box(-1.9, 0.05, 0, 0.005, 12.95, 13.05, 'yellow', { ghost: true })
        // пила и тень её зубьев из одних чисел
        const teeth = (n: number, h: number) => { const g = new THREE.BufferGeometry(), v: number[] = [], w = (T1 - T0) / n; for (let i = 0; i < n; i++) v.push(0, 0.35, -i * w, 0, 0.35, -(i + 1) * w, 0, 0, -(i + 0.5) * w); for (const q of [[0, 0.35, 0], [0, h, 0], [0, h, T0 - T1], [0, 0.35, 0], [0, h, T0 - T1], [0, 0.35, T0 - T1]]) v.push(...q); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g }
        const sh = s.mesh(teeth(14, 0.95), 'shadow', X - 0.02, LOW, T0), saw = s.mesh(teeth(14, 0.6), 'steel', 2.7, 2.36, T0)
        saw.material = new THREE.MeshBasicMaterial({ color: 0x8a9298, side: THREE.DoubleSide })
        s.L.frames.push(() => { const k = Math.sin(s.t * 9) * 0.12; sh.position.z = s.w(0, 0, T0 + k).z; saw.position.z = sh.position.z })
        s.box(2.55, 2.58, 2.25, 3.6, 15.7, 23.3, 'glass', { ghost: true })
        // плоская проекция силуэта лучами от лампы
        const L = s.w(LX, LY, LF), px = s.w(X - 0.012, 0, 0).x, m = new THREE.Matrix4(), k = L.x - px
        m.set(L.x - k, 0, 0, -L.x * px, L.y, -k, 0, -L.y * px, L.z, 0, -k, -L.z * px, 1, 0, 0, -px - k)
        const pr = new THREE.Group(); pr.matrixAutoUpdate = false; pr.matrix.copy(m); s.L.root.add(pr)
        const man = new Dummy('shadow'); pr.add(man.root)
        const poleL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.1), mat('shadow')); pr.add(poleL)
        pr.traverse(o => { o.frustumCulled = false })
        const brush = s.body(0.4, 0, 12); brush.box(-0.25, 0.25, 0.05, 0.25, -0.25, 0.25, 'wood', { ghost: true })
        const up = s.body(0.4, 0, 12); up.box(-0.05, 0.05, 0.25, 1.9, -0.05, 0.05, 'wood', { ghost: true })
        s.box(0.1, 0.7, 0, 0.05, 11, 28, 'rubber', { ghost: true })
        const proj = (x: number, h: number) => LY + (h - LY) * D / Math.max(0.2, x - LX)
        const pf = (x: number, f: number) => LF + (f - LF) * D / Math.max(0.2, x - LX)
        let dead = false; const head = s.mesh(new THREE.CircleGeometry(0.24, 14), 'shadow'); head.rotation.y = -Math.PI / 2; head.visible = false
        let cutAt = 0
        s.tick(dt => {
          const c = 11.5 + ((s.t * 1.6) % 16.5), cut = pf(0.4, c) > T0; brush.f = c
          if (!cut) { cutAt = 0; up.y = 0; up.f = c; up.roll = 0 } else { if (!cutAt) { cutAt = s.t; s.sfx('crack', 2.7, 2.3, 17) } const q = Math.min(1, (s.t - cutAt) * 2); up.y = -0.2 * q; up.roll = -1.45 * q; up.f = c }
          if (dead) head.position.y -= dt * 5
          if (s.x < -2.6 || s.f < 8 || s.f > 30.5) return
          const top = proj(s.x, s.y + s.P.h), f0 = pf(s.x, s.f - 0.15), f1 = pf(s.x, s.f + 0.15)
          if (!s.done && !dead && top > LOW + 0.06 && f1 > T0 && f0 < T1) { dead = true; head.visible = true; head.position.copy(s.w(X - 0.03, LOW, (f0 + f1) / 2)); s.sfx('crack', 3, 2.4, s.f); s.die('тень зубьев') }
        })
        s.L.frames.push(() => {
          const p = s.P, on = s.x > -2.6 && s.f > 7.5 && s.f < 31; man.root.visible = on
          man.root.position.copy(p.pos); man.root.rotation.y = p.yaw; man.pose({ crouch: p.crouch ? 1 : 0, phase: p.phase, speed: Math.hypot(p.vel.x, p.vel.z), air: !p.ground })
          const h = cutAt ? 1.1 : 1.85; poleL.scale.y = h; poleL.position.copy(s.w(0.4, h / 2 + 0.05, brush.f))
        })
        s.path([[0, 32.2], [0, 36], [-8, 36], [-8, 53.8]]); alcove(s, -6.8, 44, 'r'); s.box(-9.2, -9.1, 1, 2.2, 38, 50, 'cream', { ghost: true })
      },
    },
    {
      id: '04.2', title: 'Мост из ничего', at: [-8, 0, 55], cp: { x: 0, y: 0, f: 1.4 },
      route: [[0, 0], [1, 5], [1, 11.2], [-1.35, 11.2], [-1.35, 18.6], [0, 20], [0, 24], [7, 24], [7, 38], [14, 38], [14, 43.2]],
      build(s) {
        s.room(-4, 4, 0, 6, { h: 5 }); s.room(-4, 4, 6, 18, { y: -9, h: 14, floor: 'dark' }); s.room(-2.4, 2.4, 18, 21, { h: 5 }); s.killZone(-4, 4, -10, -5, 5.9, 18.1, 'яма')
        s.box(-4, 4, -0.62, -0.58, 6, 18, 'steam', { ghost: true })
        s.lamp(-3, 4.7, 5, 0xffe0b0, 18, 14); s.lamp(3, 4.7, 9, 0xffe0b0, 14, 12); s.lamp(-2.5, 4.7, 16, 0xffe0b0, 14, 12)
        const Y = -0.5, shadow = (rs: number[][]) => { const b = s.body(0, Y, 0); for (const [a, c, d, e] of rs) b.box(a, c, -0.04, 0, d, e, 'shadow', { tag: 'shadow' }); b.crusher = false; return b }
        const sh = [shadow([[-3.95, -2.75, 6, 18]]), shadow([[0.2, 1.9, 6, 12], [-2.2, 0.2, 10.3, 12], [-2.2, -0.5, 12, 18]]), shadow([[2.7, 3.9, 6, 18]])]
        s.box(0.2, 1.9, -0.7, -0.25, 6, 6.35, 'concrete'); s.box(-2.2, -0.5, -0.7, -0.25, 17.65, 18, 'concrete')
        s.box(0.9, 1.7, -9, 5, 13.4, 14.2, 'concrete')
        for (const [i, x] of [-2.55, 2.12, 3.5].entries()) {
          const b = s.body(x, 0, 12); b.crusher = false; b.box(-0.22, 0.22, -0.05, 0, -6, 6, 'steel'); b.box(-0.03, 0.03, -0.12, -0.05, -6, 6, 'metal', { ghost: true })
          for (const f of [-4, 0, 4]) s.cyl(x, 2.5, 12 + f, 0.015, 5, 'y', 'dark', 5)
          s.run(function* () { for (;;) { yield () => s.on(b); s.sfx('squeal', x, 0, s.f); b.solid = false; sh[i].visible = sh[i].solid = false; yield* tween(0.1, k => { b.roll = 1.57 * k }); yield 1.5; yield* tween(0.3, k => { b.roll = 1.57 * (1 - k) }); b.solid = true; sh[i].visible = sh[i].solid = true } })
        }
        s.mug(0.8, Y, 8.6)
        s.path([[0, 22.2], [0, 24], [7, 24], [7, 38], [14, 38], [14, 42]]); pipes(s, 5.95, 2.5, 25.4, 36.6)
      },
    },
    {
      id: '04.3', title: 'Фотография на память', at: [6, 0, 98.2], cp: { x: 0, y: 0, f: 1.6 },
      route: [[0, 0], [0, 7.5], [2.4, 10], [0, 14], [0, 20], [8, 20], [8, 36], [0, 36], [0, 49.3]],
      build(s) {
        s.room(-4.2, 4.2, 0, 16, { h: 5.4 }); s.box(-2.5, 2.5, 0, 0.006, 6, 11, 'cream', { ghost: true })
        s.lamp(-3, 5.2, 4, 0xffd9a0, 16, 12); s.lamp(3, 5.2, 9, 0xffd9a0, 16, 12); s.lamp(0, 5.2, 14, 0xffd9a0, 10, 10)
        for (const x of [-0.14, 0.14]) { s.box(x - 0.06, x + 0.06, 0.006, 0.012, 8.3, 8.62, 'whiteflat', { ghost: true }); for (let i = 1; i < 5; i++) s.box(x - 0.06 - i * 0.04, x + 0.06 + i * 0.04, 0.006 - i * 0.001, 0.009 - i * 0.001, 8.3 - i * 0.04, 8.62 + i * 0.04, i % 2 ? 'dark' : 'whiteflat', { ghost: true }) }
        s.box(-3.9, -3.3, 0, 2, 7.8, 9, 'black'); s.cyl(-3.2, 1.5, 8.4, 0.22, 0.25, 'x', 'brass', 14); s.cyl(-2.9, 1.2, 6.6, 0.03, 2.4, 'y', 'steel')
        const red = s.body(-3.3, 2.05, 8.1); red.box(-0.06, 0.06, 0, 0.1, -0.06, 0.06, 'redlamp', { ghost: true }); red.visible = false
        for (let i = 0; i < 4; i++) { const m = new Dummy('steel'); m.root.scale.z = 0.05; m.root.position.copy(s.w(-1.9 - i * 0.55, 0, 15.6)); m.pose({ crouch: i % 2, phase: i, speed: i, air: false }); s.L.root.add(m.root) }
        const gate = s.body(0, 0, 16.1); gate.box(-0.75, 0.75, 0, 2.4, -0.06, 0.06, 'steel'); s.room(-0.75, 0.75, 16, 17, { h: 2.4 }); s.exitSign(0, 2.94, 15.97)
        const St = s.body(0, 5.5, 8.5); const kc = St.box(-0.9, 0.9, 0, 1.4, -0.9, 0.9, 'hazard', { kill: 'вырубной штамп' }); St.box(-0.3, 0.3, 1.4, 6, -0.3, 0.3, 'steel'); kc.on = false
        const print = s.body(0, -1, 0); for (const x of [-0.14, 0.14]) print.box(x - 0.08, x + 0.08, 0, 0.012, -0.18, 0.18, 'lamp', { ghost: true })
        // справа тот же фокус показывают на кружке
        s.box(3.4, 4.2, 0, 0.9, 4, 13, 'rubber'); const cup = s.body(3.8, 0.9, 4); s.mug(0, 0, 0, cup, 1.3); const pin = s.body(3.8, 1.9, 8); pin.box(-0.14, 0.14, 0, 0.5, -0.14, 0.14, 'hazard', { ghost: true })
        s.tick(() => { const c = (s.t % 5) / 5; cup.f = 4.2 + c * 8.6; const q = c * 5 - 3.35; pin.y = q > 0 && q < 0.5 ? 0.92 : 1.9 })
        if (s.done) gate.y = 2.5
        else s.run(function* () {
          const inn = () => s.inside(-2.5, 2.5, 6, 11, -1, 3)
          for (;;) {
            yield inn; red.visible = true
            let ok = true
            for (let i = 0; i < 3 && ok; i++) { s.sfx('tick', -3.2, 1.5, 8.4); let t = 0; while (t < 0.5) { yield null; t += 1 / 120; if (!inn()) { ok = false; break } } }
            if (!ok) { red.visible = false; continue }
            s.sfx('clap', -3.2, 1.5, 8.4); red.visible = false
            const x = s.x, f = s.f; print.x = x; print.y = 0.005; print.f = f; St.x = x; St.f = f
            yield 1.05; kc.on = true; yield* tween(0.1, k => { St.y = 5.5 * (1 - k) }, easeIn); s.sfx('boom', x, 0, f); yield 0.12; kc.on = false; yield 0.5
            s.run(function* () { yield* tween(0.8, k => { gate.y = 2.5 * k }, smooth) }); s.sfx('clack', 0, 1, 16)
            yield* tween(0.9, k => { St.y = 5.5 * k }, smooth); return
          }
        })
        s.path([[0, 18.2], [0, 20], [8, 20], [8, 36], [0, 36], [0, 48]])
        const fig = s.body(9, 0.8, 24); fig.box(-0.06, 0.06, 0, 0.02, -0.4, 0.4, 'steel', { ghost: true }); s.box(8.75, 9.2, 0, 0.8, 22, 34, 'rubber'); s.tick(() => { fig.f = 22.4 + ((s.t * 0.9) % 11) })
        const seal = s.body(8.95, 1.9, 29); seal.box(-0.25, 0.25, 0, 0.7, -0.5, 0.5, 'rubber', { ghost: true }); s.tick(() => { const q = (s.t * 0.9) % 11; seal.y = q > 6.2 && q < 6.8 ? 0.85 : 1.9 }); s.sign('БРАК', 9.18, 1.9, 31, 1, 0.45, 'l', { bg: '#b3261e', fg: '#fff' })
        s.room(1.2, 2, 47, 50.7, { h: 2.9 })
      },
    },
  ],
}
