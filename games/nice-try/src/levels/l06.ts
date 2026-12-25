import { easeOut, LevelDef, smooth, tween } from '../core/level'
import { alcove, cabin, pipes, START } from './common'
import { mirror } from './mirror'

export const l06: LevelDef = {
  n: 6, title: 'Конечная', start: START,
  theme: { floor: 'concrete', wall: 'teal', ceil: 'dark', sky: 0xb8d8dc, ground: 0x28383a, amb: 1, fog: 0x0e1718, far: 48 },
  end: [46.8, 49.2, 147, 149.6, 0.7],
  scenes: [
    {
      id: '06.1', title: 'Поезда с обеих сторон', at: [0, 0, 0], cp: { x: 3, y: -2, f: 15 },
      route: [[0, -2.2], [0, 14], [5, 17], [6.7, 21.5], [6.8, 23], [8, 23], [6, 25], [5, 28], [5, 38], [12, 38], [12, 51.2]],
      build(s) {
        cabin(s); s.path([[0, 1.2], [0, 6], [0, 14, -2]]); s.intro(0, 2.6, 1.6, 0.62); const Y = -2, o = { y: Y, h: 4 }
        s.room(1.2, 7.2, 12.8, 29.4, o); s.room(3.8, 6.2, 1.5, 12.8, { y: Y, h: 2.6, wall: 'black' }); s.room(7.2, 8.8, 22, 24, { y: Y, h: 2.5 })
        s.room(2.8, 7.2, 29.4, 32.4, { y: Y, h: 3 }); s.room(-5, 2.8, 30, 31.6, { y: Y, h: 3, wall: 'black' }); s.room(7.2, 15, 30, 31.6, { y: Y, h: 3, wall: 'black' })
        s.lamp(4, 1.85, 16); s.lamp(4, 1.85, 25); s.lamp(5, 0.9, 32)
        for (const x of [4.1, 5.8]) s.box(x, x + 0.1, Y, Y + 0.008, 12.8, 28.4, 'steel', { ghost: true }); s.box(1.2, 7.2, Y, Y + 0.006, 26, 26.15, 'whiteflat', { ghost: true })
        for (const x of [-5, 15]) s.box(Math.min(x, 5), Math.max(x, 5), Y, Y + 0.02, 30.4, 30.5, 'steel', { ghost: true })
        s.box(3.6, 6.4, Y, Y + 0.7, 28.6, 28.75, 'hazard', { ghost: true })
        s.box(8.5, 8.75, Y + 1.1, Y + 1.7, 22.75, 23.25, 'black'); mirror(s, 8.78, Y + 2.1, 23, 1, 0.6, Math.PI / 2 * -1); const cup = s.body(7.5, Y + 0.9, 22.15); s.box(7.3, 7.7, Y, Y + 0.9, 22, 22.3, 'wood'); s.mug(0, 0, 0, cup)
        const L = s.body(-0.2, Y, 30.8), R = s.body(10.2, Y, 30.8); for (const [b, k] of [[L, 1], [R, -1]] as const) { b.box(-2.25, 2.25, 0, 2.9, -0.08, 0.08, 'teal'); b.box(k * 1.2, k * 1.9, 1.6, 2.4, -0.12, -0.08, 'lamp', { ghost: true }); for (let i = 0; i < 3; i++) b.box(-1.8 + i, -1.2 + i, 1.4, 2.2, -0.1, -0.08, 'cream', { ghost: true }) }
        const T = s.body(5, Y, 4), kc = T.box(-1.15, 1.15, 0.1, 1.9, 1.8, 2.2, 'hazard', { kill: 'дрезина' }); T.box(-1.15, 1.15, 0.1, 1.2, -1.8, 1.8, 'rust'); T.box(-0.9, 0.9, 1.2, 2.2, -1.7, -0.4, 'yellow'); for (const x of [-0.7, 0.7]) T.cyl(x, 1.1, 2.24, 0.16, 0.05, 'f', 'lamp'); const head = s.lamp(0, 1.2, 3, 0xfff0c0, 0, 12, { body: T, mesh: false })
        const door = s.body(5, Y, 12.7); door.box(-1.2, 1.2, 0, 2.6, -0.05, 0.05, 'teal')
        for (const x of [2.95, 7.05]) s.box(x - 0.08, x + 0.08, Y + 2.2, Y + 2.4, 29.2, 29.3, 'redlamp', { ghost: true })
        if (s.done) { door.y = Y + 2.55; kc.on = false }
        else {
          let on = 0; s.tick(() => { cup.y = Y + 0.9 + (on ? Math.abs(Math.sin(s.t * (6 + (s.t - on) * 9))) * 0.05 * Math.min(1, s.t - on) : 0) })
          s.run(function* () {
            yield () => s.f > 20.5
            on = s.t; s.sfx('bell', 5, 0, 29); s.sfx('rumble', 10, -1, 31); head.int = 30
            s.run(function* () { yield* tween(1.3, k => { L.x = -0.2 + 2.95 * k; R.x = 10.2 - 2.95 * k }, smooth); s.sfx('thud', 5, 0, 31) })
            s.run(function* () { yield 0.5; yield* tween(0.9, k => { door.y = Y + 2.55 * k }) })
            for (let i = 0; i < 4; i++) { yield 0.45; s.sfx('bell', 5, 0, 29) }
            s.sfx('rumble', 5, -1, 8); s.sfx('honk', 5, -1, 8)
            yield* tween(1.5, k => { T.f = 4 + 22 * k }, k => k * 0.5 + k * k * 0.5); s.sfx('boom', 5, -1, 28); kc.on = false; on = 0
            yield* tween(0.7, k => { L.x = 2.75 - 2.95 * k; R.x = 7.25 + 2.95 * k }, smooth); yield 0.2
            yield* tween(3, k => { T.f = 26 - 22 * k }, smooth); head.int = 0; yield* tween(0.5, k => { door.y = Y + 2.55 * (1 - k) })
          })
        }
        s.path([[5, 33.6, Y], [5, 38, Y], [12, 38, Y], [12, 50, Y]]); alcove(s, 3.8, 36, 'l', Y); pipes(s, 13, 0.6, 39.3, 51)
      },
    },
    {
      id: '06.2', title: 'Багажное отделение', at: [12, -2, 51.2], cp: { x: 0, y: 0, f: 1.4 },
      route: [[0, 0], [1.4, 5], [3.6, 5.6], [3.6, 23, 'едем'], [0.8, 23], [0, 34], [-8, 34], [-8, 50], [0, 50], [0, 63.2]],
      build(s) {
        s.room(-1.2, 2.2, 0, 9, { h: 3.2 }); s.room(5, 6.6, 0, 9, { h: 3.2 }); s.room(2.2, 5, -9, 9, { y: -1, h: 4.2, wall: 'dark', floor: 'dark' }); s.room(2.2, 5, 9, 30, { y: -1, h: 3.6, wall: 'dark', floor: 'dark' }); s.room(-1.2, 2.2, 20, 28, { h: 2.6 }); s.room(5, 6.6, 20, 28, { h: 2.6 })
        s.lamp(0.5, 3.05, 4); s.lamp(5.8, 3.05, 7); s.lamp(3.6, 2.45, 11, 0xffe2b0, 8, 8); s.lamp(0.5, 2.45, 24); s.lamp(5.8, 2.45, 22, 0xffe2b0, 8, 8)
        s.sign('БАГАЖ', 0.5, 2.5, 8.97, 1.8, 0.45)
        for (const f of [9.1, 13.4]) for (let i = 0; i < 9; i++) s.box(2.22 + i * 0.31, 2.5 + i * 0.31, 0.32, 2.6, f, f + 0.02, 'rubber', { ghost: true })
        s.box(2.2, 5, 0.78, 2.6, 14, 14.3, 'steel', { kill: 'стальная балка' }); s.box(2.2, 5, 0.76, 0.86, 13.96, 14, 'hazard', { ghost: true })
        const V = 2, N = 7, M = 6, z: [ReturnType<typeof s.body>, ReturnType<typeof s.body>][] = []
        for (let i = 0; i < N; i++) {
          const b = s.body(3.6, 0, 0), c = s.body(3.6, 0, 0); b.crusher = c.crusher = false
          b.box(-1.39, 1.39, -0.12, 0, 0, 3.2, 'rubber', { tag: 'belt' })
          for (const k of [-1, 1]) b.box(k * 1.1, k * 1.39, -0.75, 0.18, 3.2, 6, 'steel'); b.box(-1.1, 1.1, -0.75, 0.18, 3.2, 3.28, 'steel'); b.box(-1.1, 1.1, -0.75, 0.18, 5.92, 6, 'steel')
          c.box(-1.1, 1.1, -0.1, 0, 3.28, 5.92, 'metal', { tag: 'crate' }); for (const x of [-0.18, 0.06]) c.box(x, x + 0.12, 0, 0.006, 4.4, 4.7, 'whiteflat', { ghost: true })
          if (i % 2) { b.box(-0.6, 0.6, 0, 0.35, 0.8, 1.8, 'crate'); const an = s.body(); an.box(-0.01, 0.01, 0.35, 1.3, -0.01, 0.01, 'red', { ghost: true }); s.tick(() => { an.x = 3.8; an.f = b.f + 1.3; an.y = 0; an.visible = b.f + 1.3 < 14 }) }
          z.push([b, c])
        }
        s.tick(() => z.forEach(([b, c], i) => { b.f = c.f = -12 + ((i * M + s.t * V + 3.4) % (N * M)); const k = Math.max(0, Math.min(1, (c.f + 3.2 - 16) / 3)); c.y = -0.65 * (1 - k) }))
        s.path([[0, 29.2], [0, 34], [-8, 34], [-8, 50], [0, 50], [0, 62]])
        for (let i = 0; i < 7; i++) s.box(-9.1, -8.95, 0.9, 1, 36 + i * 1.8, 36.35 + i * 1.8, i % 2 ? 'wood' : 'black', { ghost: true })
      },
    },
    {
      id: '06.3', title: 'Отойдите от края платформы', at: [12, -2, 114.4], cp: { x: 0, y: 0, f: 1.2 },
      route: [[0, 0], [0, 7], [-1, 9.4], [4.4, 9], [4.9, 7.1], [10.2, 7.1], [36, 7.1, 'едем'], [42, 7.1], [42, 24], [36, 24], [36, 33.2]],
      build(s) {
        const X1 = 34.6, dark = { y: -1.5, h: 8.2, floor: 'black' }
        s.room(-2, 2, 0, 6, { h: 3 }); s.room(-7, X1, 6, 13, dark); s.room(-12, X1, 13, 16.5, dark); s.killZone(-12, X1, -2.4, -0.8, 5.9, 16.6, 'щётки мойки')
        s.lamp(0, 2.85, 3); for (const x of [0, 9, 18, 27]) s.lamp(x, 6.4, 10, 0xe8f0e0, 26, 18)
        const P = s.body(); P.crusher = false
        P.box(-6.9, 10.5, -0.35, 0, 6.03, 12.9, 'concrete', { tag: 'platform' }); P.box(-6.9, 10.5, 0, 0.012, 11.9, 12.4, 'hazard', { ghost: true })
        for (let i = 0; i < 15; i++) P.box(5 + i * 0.3, 5.32 + i * 0.3, i * 0.18, (i + 1) * 0.18, 6.1, 7.9, 'metal'); P.box(9.5, 10.5, 2.52, 2.7, 6.1, 7.9, 'metal'); P.box(4.95, 9.6, 3.4, 3.46, 7.9, 7.95, 'brass', { ghost: true, roll: 0 })
        P.box(4.45, 4.6, 0, 2.3, 6.1, 8, 'wood'); s.sign('ЕЗДИТЕ СТОЯ', 4.44, 1.3, 7.05, 1.7, 1.1, 'l', { body: P, bg: '#b3261e', fg: '#f0e0b0' })
        for (const x of [-3, 0.4]) { P.box(x, x + 1.6, 0.4, 0.5, 9.8, 10.2, 'wood'); P.box(x + 0.1, x + 0.2, 0, 0.4, 9.8, 10.2, 'steel'); P.box(x + 1.4, x + 1.5, 0, 0.4, 9.8, 10.2, 'steel') }
        for (const x of [-5, 3.4]) { P.cyl(x, 1.6, 10.8, 0.05, 3.2, 'y', 'steel'); P.box(x - 0.2, x + 0.2, 3.1, 3.3, 10.6, 11, 'lamp', { ghost: true }) }
        for (let x = -6; x < 10; x += 2) P.cyl(x, -0.75, 12.6, 0.35, 0.12, 'f', 'steel', 12)
        for (let x = 12.5; x < X1 - 1; x += 3.4) { s.box(x - 0.12, x + 0.12, -1.5, 3.6, 12.05, 12.45, 'hazard', { kill: 'сигнальный столб' }); s.box(x - 0.2, x + 0.2, 3.6, 4, 12, 12.5, 'redlamp', { ghost: true }) }
        // вагон никуда не едет
        const W = s.body(0, 0, 0); W.box(-4, 4, -0.3, 0, 13.05, 16, 'wood'); W.box(-4, 4, 2.7, 2.8, 13.05, 16, 'teal'); W.box(-4, 4, 0, 2.7, 15.9, 16, 'teal'); W.box(-4, -0.8, 0, 2.7, 13.05, 13.15, 'teal'); W.box(0.8, 4, 0, 2.7, 13.05, 13.15, 'teal'); W.box(-4, -3.9, 0, 2.7, 13.05, 16, 'teal'); W.box(3.9, 4, 0, 2.7, 13.05, 16, 'teal')
        s.sign('ОТПРАВЛЕНИЕ', 0, 3.1, 13.02, 1.7, 0.35, 'b', { bg: '#151515', fg: '#ff9a40' }); s.sign('ВЫХОД  >', 0, 1.7, 15.88, 1.4, 0.5, 'b', { bg: '#0b7a4a', fg: '#fff' }); s.lamp(0, 2.5, 14.5, 0xfff0c8, 14, 9)
        s.cyl(-4.6, 1.5, 15, 0.04, 1.4, 'x', 'black')
        const dl = s.body(-1.6, 0, 13.0), dr = s.body(1.6, 0, 13.0); for (const d of [dl, dr]) { d.box(-0.8, 0.8, 0, 2.6, -0.04, 0.04, 'steel'); d.crusher = false }
        const b1 = s.body(-8.5, 0, 14.5), b2 = s.body(8.5, 0, 14.5); for (const b of [b1, b2]) b.cyl(0, 1.3, 0, 1.4, 2.8, 'y', 'blue', 14)
        s.path([[35.8, 7.1, 2.7], [42, 7.1, 2.7], [42, 24, 2.7], [36, 24, 2.7], [36, 32.6, 2.7]])
        if (s.done) { P.x = 24; dl.x = -0.8; dr.x = 0.8 }
        else s.run(function* () {
          for (;;) {
            yield () => s.on(P)
            s.sfx('bell', 0, 2, 13); s.sfx('hiss', 0, 1, 13)
            s.run(function* () { yield* tween(2.2, k => { dl.x = -1.6 + 0.8 * k; dr.x = 1.6 - 0.8 * k }); s.sfx('clack', 0, 1, 13) })
            s.run(function* () { yield 3; const inW = s.inside(-4, 4, 13, 16, -0.4, 3); yield* tween(0.35, k => { b1.x = -8.5 + 6.5 * k; b2.x = 8.5 - 6.5 * k; W.roll = 0.05 * k }); s.sfx('boom', 0, 1, 14); if (inW && s.inside(-4, 4, 13, 16, -0.4, 3)) s.die('мойка вагонов') })
            yield 0.6
            let d = 0, v = 0, t = 0; s.sfx('motor', 0, 0, 10)
            while (d < 24) { yield null; t += 1 / 120; v = t < 2 ? 0.45 : Math.min(7.5, v + 3.5 / 120, Math.max(0.6, (24 - d) * 2.2)); d = Math.min(24, d + v / 120); P.x = d }
            s.sfx('thud', 34, 1, 8)
            yield () => s.f < 6 && s.x < 3
            // вторая платформа для опоздавших
            yield 1; yield* tween(4, k => { P.x = 24 * (1 - k) }, smooth); s.sfx('ding', 0, 1, 7)
            yield* tween(0.6, k => { b1.x = -2 - 6.5 * k; b2.x = 2 + 6.5 * k; dl.x = -0.8 - 0.8 * k; dr.x = 0.8 + 0.8 * k; W.roll = 0 }, easeOut)
          }
        })
        // шаги на переходе повторяются через четыре секунды
        let ph = 0; s.tick(() => { const n = Math.floor(s.P.phase / 1.3); if (s.x > 36 && n !== ph) { ph = n; const x = s.x, f = s.f; s.run(function* () { yield 4; s.sfx('metalstep', x, 3, f) }) } })
      },
    },
  ],
}
