import * as THREE from 'three'
import { easeIn, LevelDef, smooth, tween } from '../core/level'
import { mat } from '../core/mats'
import { alcove, cabin, pipes, START } from './common'

export const l02: LevelDef = {
  n: 2, title: 'Пассажирский лифт', start: START,
  theme: { floor: 'concrete', wall: 'greenwall', ceil: 'plaster', sky: 0xd8c8a0, ground: 0x3a4030, amb: 1.1, fog: 0x171913, far: 42 },
  end: [18.7, 21.3, 143.2, 145.6, 6.4],
  scenes: [
    {
      id: '02.1', title: 'Добро пожаловать', at: [0, 0, 0], cp: { x: 0, y: 0, f: 5 },
      route: [[0, -2.2], [1.8, 3], [1.8, 15], [1.24, 18], [1.24, 26], [8, 26], [8, 44], [14, 44], [14, 49.2]],
      build(s) {
        cabin(s)
        s.room(-2.45, 2.45, 0, 16.2, { h: 3.7 }); s.room(-2.45, 2.45, 16.2, 22, { h: 3.7 }); s.room(2.45, 3.8, 0.6, 9.4, { h: 3.7 })
        s.intro(0, 3.35, 16.05); s.lamp(0, 3.55, 4); s.lamp(0, 3.55, 11); s.lamp(0, 3.55, 19)
        alcove(s, -2.45, 7, 'l')
        s.box(2.9, 3.2, 0, 1.05, 1.2, 9, 'wood'); s.box(2.8, 3.3, 1.05, 1.1, 1.2, 9, 'brass')
        s.cyl(0, 3.1, 16.3, 0.34, 4.8, 'x', 'steel', 12); s.box(-2.45, 2.45, 2.72, 3.7, 16.75, 16.85, 'dark')
        for (let i = 0; i < 12; i++) s.cyl(-1.1 + i * 0.2, 0.035, 15.98, 0.025, 0.02, 'y', 'brass', 6)
        const gate = s.body(0, 0, 16.1); gate.box(-2.45, 2.45, 0, 3.1, -0.05, 0.05, 'steel')
        const segs = Array.from({ length: 16 }, (_, i) => { const b = s.body(0, 0, 0.6 + i); b.crusher = false; b.box(-1.2, 1.2, 0, 0.025, -0.52, 0.52, 'carpet'); return b })
        const cap = s.body(-0.8, 0.03, 12.4); cap.box(-0.13, 0.13, 0, 0.1, -0.13, 0.13, 'blue', { ghost: true }); cap.box(-0.13, 0.13, 0, 0.02, -0.28, -0.1, 'blue', { ghost: true })
        const A = Math.PI / 4
        const put = (b: typeof cap, u: number, lift: number, lay = 0) => {
          const k = Math.max(0, u - 14); if (u > 16.9) { b.solid = false; b.visible = false; b.y = -30; return }
          b.f = u - k * (1 - Math.cos(A)) * lift; b.y = lay + k * Math.sin(A) * lift; b.pitch = A * lift * Math.min(1, Math.max(0, (u - 13.7) / 0.8))
        }
        const kill = s.body(0, 0, 16.1); const kc = kill.box(-1.2, 1.2, 1.7, 3.3, -0.35, 0.5, 'dark', { hidden: true, kill: 'вал ворот' }); kc.on = false
        if (s.done) { gate.y = 3.2; segs.forEach(b => put(b, 20, 1)); put(cap, 20, 1) }
        else s.run(function* () {
          yield () => s.f > 11
          s.sfx('relay', 0, 2.5, 16); s.sfx('motor', 0, 3, 16)
          let d = 0, v = 0, t = 0
          while (d < 17) {
            yield null; t += 1 / 120
            v = t < 0.75 ? 0.27 : Math.min(9, v + 16 / 120)
            if (t >= 0.75 && t < 0.76) { s.sfx('squeal', 0, 3, 16); kc.on = true }
            d += v / 120; gate.y = Math.min(3.2, d)
            const lift = smooth(Math.min(1, t / 0.9))
            segs.forEach((b, i) => put(b, 0.6 + i + d, lift)); put(cap, 12.4 + d, lift, 0.03)
            if (!s.done && 12.4 + d > 16.9 && 12.4 + d - v / 120 <= 16.9) s.sfx('thud', 0, 3, 16)
          }
          kc.on = false; s.sfx('clack', 0, 3, 16)
        })
        s.box(-1.2, 1.2, 0.5, 2.7, 21.9, 21.97, 'carpet'); const w = s.sign('ДОБРО ПОЖАЛОВАТЬ', 0, 1.6, 21.88, 2.1, 0.7, 'b', { bg: '#8c2329', fg: '#f0dca0' }); w.rotation.z = Math.PI
        s.path([[1.24, 23.2], [1.24, 26], [8, 26], [8, 44], [14, 44], [14, 48]])
        s.box(8.9, 9.2, 0, 1.1, 30, 38, 'wood'); s.sign('РЕГИСТРАТУРА', 9.19, 2.1, 34, 2, 0.4, 'l')
      },
    },
    {
      id: '02.2', title: 'Кабина прибыла', at: [14, 0, 49.2], cp: { x: 0, y: 0, f: 3.6 },
      route: [[0, 0], [2.7, 8], [2.7, 10.4], [0.1, 10.5], [0, 18], [-6, 18], [-6, 34], [0, 34], [0, 45.2]],
      build(s) {
        s.room(-4, 4, 0, 9.2, { h: 4.2 }); s.room(-4, -1.3, 9.2, 12, { h: 4.2 }); s.room(1.3, 4, 9.2, 12, { h: 4.2 })
        s.room(-1.3, 1.3, 9.2, 12, { h: 10.5 })
        s.lamp(-2, 4.05, 3); s.lamp(2.8, 4.05, 8.6)
        // латунный контур и вмятины от опор
        for (const x of [-1.28, 1.2]) s.box(x, x + 0.08, 0, 0.012, 9.2, 11.8, 'brass', { ghost: true })
        for (const f of [9.2, 11.72]) s.box(-1.28, 1.28, 0, 0.012, f, f + 0.08, 'brass', { ghost: true })
        for (const x of [-0.95, 0.95]) for (const f of [9.6, 11.4]) s.cyl(x, 0.004, f, 0.13, 0.008, 'y', 'dark', 12)
        s.box(-1, 1, 0, 2.3, 11.96, 12, 'brick')
        const dl = s.body(-0.5, 0, 11.9), dr = s.body(0.5, 0, 11.9); for (const d of [dl, dr]) d.box(-0.5, 0.5, 0, 2.25, -0.03, 0.03, 'brass')
        const lid = s.body(0, 4.2, 10.5); lid.box(-1.3, 1.3, 0, 0.08, -1.3, 1.5, 'plaster'); lid.box(-1.25, 1.25, -0.012, 0, -1.25, 1.25, 'brass', { ghost: true })
        s.box(1.72, 1.98, 0, 1.05, 9.3, 9.6, 'brass'); s.cyl(1.85, 1.08, 9.45, 0.07, 0.06, 'y', 'red')
        s.box(3, 3.8, 0.2, 0.9, 10.6, 11.6, 'linen'); s.box(2.95, 3.85, 0.15, 0.22, 10.5, 11.7, 'steel')
        const nums = ['3', '2', '1'].map(n => { const m = s.sign(n, 0, 2.7, 11.88, 0.5, 0.5, 'b', { bg: '#151515', fg: '#ff7a30' }); m.visible = false; return m })
        const C = s.body(0, 6.6, 10.5)
        C.box(-1.29, 1.29, 0, 0.08, -1.29, 1.29, 'rubber'); C.box(-1.29, 1.29, 2.42, 2.5, -1.29, 1.29, 'brass')
        C.box(-1.29, -1.21, 0, 2.5, -1.29, 1.29, 'wood'); C.box(-1.29, 1.29, 0, 2.5, -1.29, -1.21, 'brass')
        const press = C.box(-1.25, 1.25, -0.12, 0.3, -1.25, 1.25, 'dark', { hidden: true, kill: 'кабина лифта' }); press.on = false
        const side = C.box(1.2, 1.28, 0, 2.4, -1.25, 1.25, 'dark', { hidden: true }), back = C.box(-1.25, 1.25, 0, 2.4, 1.24, 1.29, 'dark', { hidden: true })
        const g1 = grille(2.4), g2 = grille(2.4); g1.rotation.y = Math.PI / 2; g1.position.set(1.24, 1.2, 0); g2.position.set(0, 1.2, -1.26); C.group.add(g1, g2)
        s.lamp(0, 2.3, 0, 0xffe0a0, 8, 6, { body: C })
        if (s.done) { C.y = 3.4; side.on = false; g1.visible = false; back.on = false; g2.visible = false; lid.y = 9; dl.x = -1.4; dr.x = 1.4 }
        else {
          let called = false
          s.use(1.85, 1.05, 9.45, () => { called = true }, { when: () => !called })
          s.run(function* () {
            yield () => called
            s.sfx('click', 1.85, 1, 9.4)
            for (let i = 0; i < 3; i++) { nums.forEach((n, j) => { n.visible = i === j }); s.sfx('tick', 0, 2.7, 11.8); yield 0.66 }
            s.sfx('ding', 0, 2.5, 11.8)
            yield* tween(0.24, k => { dl.x = -0.5 - 0.5 * k; dr.x = 0.5 + 0.5 * k })
            lid.y = 9.6; press.on = true
            yield* tween(0.38, k => { C.y = 6.6 * (1 - k) }, easeIn)
            press.on = false; s.sfx('boom', 0, 0, 10.5); yield 0.7
            side.on = false; g1.visible = false; s.sfx('clack', 1.3, 1, 10.5)
            yield () => s.on(C) && s.x < 0.85 && s.x > -1 && s.f > 9.5
            side.on = true; g1.visible = true; s.sfx('clack', 1.3, 1, 10.5); s.sfx('motor'); yield 0.3
            yield* tween(2.4, k => { C.y = 3.4 * k }, smooth)
            s.sfx('ding'); back.on = false; g2.visible = false
          })
        }
        s.path([[0, 13.2, 3.4], [0, 18, 3.4], [-6, 18, 3.4], [-6, 34, 3.4], [0, 34, 3.4], [0, 44, 3.4]])
        for (let i = 0; i < 5; i++) s.box(-7.17, -7.1, 3.6, 5.8, 20.4 + i * 2.6, 21.8 + i * 2.6, i % 2 ? 'brass' : 'steel', { ghost: true })
        s.sign('СКЛАД ДВЕРЕЙ', -4.81, 5.3, 26, 1.6, 0.35, 'l')
      },
    },
    {
      id: '02.3', title: 'Чёрная лестница', at: [14, 3.4, 94.4], cp: { x: 0, y: 0, f: 3 },
      route: [[0, 0], [0.6, 5.5], [1.6, 7.5], [1.6, 9.9], [0, 10.6], [0, 22], [7, 22], [7, 38], [0, 38], [0, 46], [6, 46], [6, 50]],
      build(s) {
        s.room(-3, 3, 0, 6.8, { h: 3.6 }); s.room(1, 3, 6.8, 10.6, { h: 3.6 }); s.room(-3, -1, 6.8, 10.6, { h: 3.6 })
        s.room(-1, 1, 6.8, 9, { y: -4, h: 7.6, floor: 'dark' }); s.room(-1, 1, 9, 17, { h: 8.8 })
        s.killZone(-1.1, 1.1, -5, -2.6, 6.7, 9.1, 'шнек')
        const aug = s.body(0, -3.4, 7.9); aug.box(-0.95, 0.95, -0.12, 0.12, -0.5, 0.5, 'steel', { ghost: true }); s.tick(dt => { aug.pitch += dt * 4 })
        s.lamp(0, 3.45, 3.4); s.lamp(-2, 3.45, 9); s.lamp(0, 8.6, 14, 0xffe2b0, 10, 10); s.box(-0.9, 0.9, 0.01, 0.05, 9.2, 9.26, 'lamp', { ghost: true })
        s.box(-1, 1, 0, 0.012, 6.78, 6.84, 'steel', { ghost: true })
        s.sign('3', -2.98, 0.3, 8, 0.3, 0.4, 'r'); s.box(-2.99, -2.95, 0.02, 0.8, 7.5, 8.5, 'cabinet', { ghost: true })
        const lidA = s.body(-0.5, 0, 7.9), lidB = s.body(0.5, 0, 7.9); for (const l of [lidA, lidB]) l.box(-0.5, 0.5, -0.1, 0, -1.1, 1.1, 'metal')
        const top = Math.atan2(5.4, 7.5), M = s.body(0, 5.4, 16.5), Q = s.body(0, 5.4, 16.5)
        for (let i = 0; i < 30; i++) M.box(-0.98, 0.98, -5.4 + i * 0.18, -5.4 + (i + 1) * 0.18, -7.5 + i * 0.25, -7.5 + (i + 1) * 0.25 + 0.03, i === 2 ? 'dark' : 'black', { tag: i >= 2 ? 'pedal' : 'low' })
        const len = Math.hypot(5.4, 7.5)
        Q.box(-0.98, 0.98, -0.1, 0, -len, 0, 'steel', { belt: [0, -9] }); Q.solid = Q.visible = false; Q.pitch = top; Q.crusher = false
        const land = s.body(0, 5.4, 16.75); land.box(-1, 1, -0.15, 0, -0.25, 0.25, 'black')
        s.sign('ЭТАЖ 3', 0, 6.5, 16.95, 0.95, 2.1, 'b', { bg: '#dcdcd4', fg: '#4a5a4f', id: 'fd', draw: (g, w, h) => { g.beginPath(); g.arc(w * 0.82, h * 0.55, 6, 0, 7); g.fill() } })
        const mg = s.body(0.4, 0, 11); s.mug(0, 0.07, 0, mg).rotation.z = Math.PI / 2; s.tick(() => { mg.f = 12.5 + Math.sin(s.t * 1.1) * 1.4 })
        const open = () => { lidA.x = -1.6; lidB.x = 1.6; lidA.solid = lidB.solid = false; lidA.visible = lidB.visible = false }
        if (s.done) { open(); M.solid = M.visible = false; Q.visible = true; Q.pitch = 0; Q.y = 5.6 }
        else s.run(function* () {
          yield () => s.onTag('pedal')
          s.sfx('relay', 0, 0.5, 9.6); yield 0.65
          M.solid = M.visible = false; Q.solid = Q.visible = true
          for (let i = 0; i < 6; i++) s.sfx('clack', 0, i, 9 + i)
          open(); s.sfx('squeal', 0, -1, 8)
          yield 1.6; yield () => !s.on(Q)
          s.sfx('motor', 0, 5, 16); yield* tween(1.8, k => { Q.pitch = top * (1 - k) }, smooth); s.sfx('thud', 0, 5, 12)
        })
        s.path([[0, 18.2], [0, 22], [7, 22, 0], [7, 38, 3], [0, 38, 3], [0, 46, 3], [6, 46, 3], [6, 48.8, 3]])
        s.box(8.15, 8.19, 1.4, 2.6, 25, 35, 'linen', { ghost: true }); pipes(s, 8, 3.4, 23.2, 36.8)
        const sh = s.body(5.9, 4.2, 30); sh.box(0, 0.03, -0.3, 0.3, -0.25, 0.25, 'linen', { ghost: true }); s.tick(() => { sh.f = 24 + ((s.t * 1.5) % 12); sh.y = 1.6 + (sh.f - 24) * 0.2 })
      },
    },
  ],
}
function grille(h: number) {
  const g = new THREE.Group()
  for (let i = -5; i <= 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, h, 0.03), mat('brass')); m.position.x = i * 0.23; g.add(m) }
  return g
}
