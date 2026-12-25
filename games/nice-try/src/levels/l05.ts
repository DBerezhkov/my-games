import { easeIn, easeOut, LevelDef, smooth, tween } from '../core/level'
import { Body } from '../core/world'
import { cabin, START } from './common'

export const l05: LevelDef = {
  n: 5, title: 'Вы здесь', start: START,
  theme: { floor: 'balsa', wall: 'paper', ceil: 'plaster', sky: 0xfff4dc, ground: 0x7a7048, amb: 1.25, fog: 0x3a352a, far: 80 },
  end: [22.8, 25.2, 139.2, 141.6, 4.9],
  scenes: [
    {
      id: '05.1', title: 'Не наступать на макет', at: [0, 0, 0], cp: { x: 0, y: 0, f: 26 },
      route: [[0, -2.2], [0, 30.4], [1.9, 32], [1.9, 36], [0.5, 38.8], [20, 39.2], [24, 39.2], [24, 43.2]],
      build(s) {
        cabin(s); s.room(-1.2, 1.2, 0, 2, { h: 2.6 }); s.room(-20, 20, 2, 66, { y: -4, h: 18, floor: 'foam' }); s.killZone(-20, 20, -5, -2.4, 2, 66, 'чаша с клеем')
        s.intro(0, 3.1, 30.05)
        for (const [x, f] of [[-9, 14], [9, 14], [0, 27], [-9, 45], [9, 45]]) s.lamp(x, 13.6, f, 0xfff0d0, 70, 34)
        const OF = 34
        s.box(-1.3, 1.3, -0.25, 0, 2, 30, 'balsa'); s.box(-2.5, 2.5, -0.3, 0, 30, 38, 'foam'); s.box(-2.5, 20, -0.25, 0, 38, 40.4, 'balsa'); s.box(-1.5, 1.5, -4, -0.3, 32, 36, 'wood')
        for (const x of [-1.27, 1.22]) s.box(x, x + 0.05, 0.9, 0.95, 2, 30, 'wood'); s.box(-2.5, 20, 0.9, 0.95, 40.3, 40.4, 'wood')
        s.box(-0.09, 0.09, 0, 0.006, 30, 38, 'red', { ghost: true }); s.cyl(0, 0.008, OF, 0.4, 0.012, 'y', 'red', 20); s.sign('ВЫ ЗДЕСЬ', 0.02, 0.03, 32.9, 1, 0.28, 'up')
        // макет внутри макета и ещё один внутри него
        const small = (k: number, y: number) => { for (const x of [-2.5, 2.45]) s.box(x * k, (x + 0.05) * k, y, y + 0.25 * k, OF - 4 * k, OF + 4 * k, 'paper', { ghost: true }); s.box(-0.16 * k, 0.16 * k, y, y + 0.02 * k, OF - 4 * k, OF - 0.5 * k, 'balsa', { ghost: true }) }
        small(1, 0); small(0.125, 0.012); small(0.0156, 0.02)
        s.box(-1.72, -1.48, 0, 0.06, 31.55, 31.65, 'red', { ghost: true })
        const bench = s.body(-12.8, -4, OF - 19.2); bench.box(-1, 1, 0.6, 0.75, -0.4, 0.4, 'red'); bench.box(-0.9, -0.7, 0, 0.6, -0.4, 0.4, 'red'); bench.box(0.7, 0.9, 0, 0.6, -0.4, 0.4, 'red')
        s.box(-1.7, 1.7, 0.001, 0.004, 31.2, 36.8, 'burnt', { ghost: true }); for (let i = 0; i < 9; i++) s.box(-1.6, 1.6, 0.003, 0.005, 31.4 + i * 0.62, 31.6 + i * 0.62, 'wood', { ghost: true })
        s.sign('М 1:8', -2.2, 0.35, 29.98, 0.7, 0.35)
        const boots = Array.from({ length: 4 }, () => boot(s.body(0, 16, 0))), busy = [false, false, false, false]
        const marks = boots.map(() => { const b = s.body(0, -20, 0); b.box(-1.8, 1.8, 0, 0.015, -3, 3, 'shadow', { ghost: true }); return b })
        const strike = (dx: number, df: number, main: boolean) => {
          const i = main ? 3 : busy.slice(0, 3).indexOf(false); if (i < 0 || busy[i]) return
          busy[i] = true
          s.run(function* () {
            const b = boots[i], x = dx * 8, f = OF + df * 8, y = Math.abs(x) < 4.2 && Math.abs(f - OF) < 7 || Math.abs(x) < 3 && f < 34 ? 0.02 : -3.95
            b.x = marks[i].x = x; b.f = marks[i].f = f; marks[i].y = y + 0.01
            yield 0.33; b.cols.forEach(c => { c.on = true }); yield* tween(0.12, k => { b.y = 15 + (y - 15) * k }, easeIn)
            s.sfx('boom', x, y, f); if (Math.hypot(x - bench.x, f - bench.f) < 5) { bench.roll = 2.6; bench.y = -3.2 }
            yield 0.3; b.cols.forEach(c => { c.on = false }); yield* tween(0.35, k => { b.y = y + (16 - y) * k }, smooth); marks[i].y = -20; busy[i] = false
          })
        }
        boots.forEach(b => b.cols.forEach(c => { c.on = false }))
        let last = -1, inDisc = false, lx = 9, lf = 9
        if (!s.done) s.tick(() => {
          if (!s.inside(-2.6, 2.6, 30, 38, -0.2, 0.3) || !s.P.ground) return
          const dx = s.x, df = s.f - OF, d = Math.hypot(dx, df) < 0.4
          if (d && !inDisc) strike(0, 0, true)
          inDisc = d
          const st = Math.floor(s.P.phase / 0.75)
          if ((st !== last || Math.hypot(dx - lx, df - lf) > 0.75) && !d) { last = st; lx = dx; lf = df; strike(dx, df, false) }
        })
        s.path([[21.2, 39.2], [24, 39.2], [24, 42]])
      },
    },
    {
      id: '05.2', title: 'Булавка', at: [24, 0, 43.2], cp: { x: 0, y: 0, f: 2 },
      route: [[0, 0], [2.1, 5], [2.1, 7], [0, 9.4], [0, 26], [-8, 26], [-8, 42], [0, 42], [0, 51.2]],
      build(s) {
        s.room(-3.5, 5, 0, 10, { h: 4.6 }); s.room(-3.5, 5, 10, 20, { y: -6, h: 10.6, floor: 'dark' }); s.killZone(-3.5, 5, -7, -3, 9.9, 20.1, 'железнодорожная выемка')
        s.lamp(0, 4.45, 4); s.lamp(0, 4.45, 10); s.lamp(0, 4.45, 17)
        for (const x of [-2.4, 2.4]) s.cyl(x, 1.4, 10.4, 0.5, 0.8, 'x', 'steel', 14)
        s.box(-1, 1, 0, 0.85, 6.4, 7.6, 'wood'); s.box(-0.9, 0.9, 0.85, 0.87, 6.5, 7.5, 'foam', { ghost: true }); for (let i = 0; i < 4; i++) for (const x of [-0.7, -0.2]) s.box(x, x + 0.02, 0.87, 1.05, 6.6 + i * 0.22, 6.62 + i * 0.22, 'black', { ghost: true, pitch: -0.7 })
        s.cyl(0.3, 0.95, 7.2, 0.05, 0.3, 'x', 'paper'); s.sign('СХЕМА РАЗМОТКИ\n<<<  назад, потом вперёд  >>>', -3.48, 1.9, 7, 1.8, 0.7, 'r')
        const pin = s.body(0.6, 0.86, 7), big = s.body(-3.1, 0.3, 9.6); for (const [b, k] of [[pin, 1], [big, 6]] as const) { b.cyl(0, 0.12 * k, 0, 0.012 * k, 0.24 * k, 'y', 'steel', 6); b.cyl(0, 0.27 * k, 0, 0.045 * k, 0.07 * k, 'y', 'red', 10) }
        const roll = s.body(0, 1.4, 10.4); roll.cyl(0, 0, 0, 0.75, 2.8, 'x', 'paper', 16)
        const seg = Array.from({ length: 10 }, (_, i) => { const b = s.body(0, 0, 10 + i); b.box(-1.4, 1.4, -0.12, 0, 0, 1.01, 'paper'); b.crusher = false; b.solid = b.visible = false; return b })
        const w = s.body(0, 0, 10.6), kc = w.box(-1.5, 1.5, 1.22, 2.6, -0.12, 0.12, 'paper', { kill: 'край полотна' }); w.visible = false; kc.on = false
        const tail = s.body(0, 0, 10.6); tail.box(-1.45, 1.45, 1.9, 1.95, 0, 7.5, 'paper', { ghost: true }); tail.visible = false
        for (let i = 0; i < 3; i++) { s.box(-3 + i * 2.6, -1.4 + i * 2.6, -5.9, -4.4, 13, 17, 'crate'); s.box(-3, 5, -5.95, -5.9, 14 + i, 14.1 + i, 'steel', { ghost: true }) }
        const lay = () => { roll.visible = false; seg.forEach(b => { b.solid = b.visible = true }) }
        if (s.done) { lay(); pin.y = 1.4 }
        else {
          let out = false
          s.use(0.6, 1.05, 7, () => { out = true }, { when: () => !out })
          s.run(function* () {
            yield () => out
            s.sfx('clack', 0.6, 1, 7); s.sfx('spring', -3, 1, 9.6); s.run(function* () { yield* tween(0.3, k => { pin.y = 0.86 + 0.6 * k; big.y = 0.3 + 1.6 * k }) })
            yield 0.75; w.visible = tail.visible = kc.on = true; s.sfx('whoosh', 0, 1.8, 9)
            yield* tween(0.55, k => { w.f = 10.6 - 8 * k; tail.f = w.f }, k => k); s.sfx('clap', 0, 2, 3)
            yield 0.1; yield* tween(0.4, k => { w.f = 2.6 + 8 * k; tail.f = w.f }, easeIn); w.visible = tail.visible = kc.on = false; roll.visible = false
            for (const b of seg) { b.visible = true; b.y = 0.6; yield* tween(0.09, k => { b.y = 0.6 * (1 - k) }); b.solid = true; s.sfx('step', 0, 0, b.f) }
            s.sfx('clap', 0, 0, 20)
          })
        }
        s.path([[0, 21.2], [0, 26], [-8, 26], [-8, 42], [0, 42], [0, 50]])
        for (const f of [30, 33, 36]) { s.box(-9.15, -8.7, 0.4, 0.9, f, f + 0.8, 'balsa'); s.box(-9.15, -8.75, 1.3, 1.7, f + 0.4, f + 1, 'red') }
      },
    },
    {
      id: '05.3', title: 'Сложить по пунктиру', at: [24, 0, 94.4], cp: { x: 0, y: 0, f: 1.4 },
      route: [[0, 0], [2.4, 7.4], [7.9, 14.4], [7.9, 16.9], [3, 17, 'едем'], [3, 24], [-6, 24], [-6, 40], [0, 40], [0, 45.8]],
      build(s) {
        s.room(-9, 9, 0, 4, { h: 11 }); s.room(-9, 3, 4, 18, { h: 11 }); s.room(3, 9, 4, 18, { y: -0.25, h: 11.25, floor: 'dark' })
        for (const [x, f] of [[-5, 6], [5, 6], [0, 13], [6, 15]]) s.lamp(x, 10.8, f, 0xfff0d0, 45, 22)
        for (const x of [-3, 3]) for (let f = 4.2; f < 18; f += 0.6) s.box(x - 0.03, x + 0.03, 0.05, 0.056, f, f + 0.3, 'black', { ghost: true })
        s.box(-9, 9, 0, 0.05, 0, 4, 'paper'); s.box(-3, 3, 0, 0.05, 4, 18, 'paper')
        const A = s.body(-3, 0, 0), B = s.body(3, 0, 0), C = s.body(7.9, 0, 16.9)
        A.box(-6, 0, 0, 0.05, 4, 18, 'paper', { ghost: true }); A.box(-4, -3.8, 0.05, 0.056, 4, 18, 'greenlamp', { ghost: true })
        B.box(0, 6, -0.2, 0.05, 4, 15.8, 'paper'); B.box(0, 3.8, -0.2, 0.05, 15.8, 18, 'paper'); B.crusher = false
        for (let i = 0; i < 4; i++) { B.cyl(5.2, 0.35, 5.5 + i * 2.4, 0.28, 1.5, 'x', ['yellow', 'red', 'blue', 'foam'][i], 6); B.box(4, 6, 0.05, 0.1, 4.6 + i * 2.4, 4.7 + i * 2.4, 'wood', { ghost: true }) }
        C.box(-1.1, 1.1, -0.15, 0.05, -1.1, 1.1, 'wood'); C.box(1.02, 1.1, 0.05, 1, -1.1, 1.1, 'wood'); const gate = C.box(-1.1, 1.1, 0.05, 1, -1.1, -1.03, 'wood', { hidden: true }); gate.on = false; C.box(-1.1, -1.03, 0.05, 1, -1.1, 1.1, 'wood')
        C.cyl(1.15, 0.6, 0, 0.12, 0.2, 'x', 'brass'); for (const [x, f] of [[-0.3, -0.4], [0.2, 0], [-0.2, 0.4]]) C.box(x, x + 0.12, 0.05, 0.056, f, f + 0.28, 'dark', { ghost: true })
        s.box(-0.5, 0.5, 0.05, 0.95, 7.8, 8.4, 'cabinet'); s.sign('СЛОЖИТЬ', 0, 0.7, 7.78, 0.8, 0.25); s.box(0.5, 2.6, 0.92, 0.98, 8.05, 8.12, 'steel'); s.box(2.52, 2.6, 0.05, 0.98, 8.05, 8.12, 'steel'); s.cyl(2.6, 1.05, 8.08, 0.05, 0.16, 'y', 'red'); s.cyl(0, 1.02, 8.08, 0.05, 0.16, 'y', 'red')
        // буклет за стеклом складывается сам и показывает порядок
        s.box(-8.98, -8.9, 0.6, 2.6, 0.6, 3.6, 'dark', { ghost: true }); const m1 = s.body(-8.7, 1.2, 2.55), m2 = s.body(-8.7, 1.2, 1.65), cube = s.body(-8.7, 1.25, 1.2); m1.box(-0.3, 0.3, 0, 0.02, 0, 0.9, 'paper', { ghost: true }); m2.box(-0.3, 0.3, 0, 0.02, -0.9, 0, 'paper', { ghost: true }); cube.box(-0.08, 0.08, 0, 0.16, -0.08, 0.08, 'red', { ghost: true }); s.box(-9, -8.4, 1.15, 1.2, 1.65, 2.55, 'paper', { ghost: true })
        s.tick(() => { const q = Math.max(0, Math.min(1, Math.sin(s.t * 1.1) * 1.4 + 0.3)); m1.pitch = Math.PI * q * 0.98; m2.pitch = -Math.PI / 2 * q; cube.y = 1.2 + Math.sin(Math.PI / 2 * q) * 0.75; cube.f = 1.65 - Math.cos(Math.PI / 2 * q) * 0.75 })
        const set = (k: number) => { A.roll = -Math.PI * 0.995 * k; const a = Math.PI / 2 * k; B.roll = a; C.x = 3 + 4.9 * Math.cos(a); C.y = 4.9 * Math.sin(a) }
        const inCar = () => Math.abs(s.x - C.x) < 1.15 && Math.abs(s.f - C.f) < 1.15 && s.y > C.y - 0.3
        if (s.done) { set(1); C.cols[3].on = true }
        else {
          let go = false
          const w = () => !go
          s.use(2.6, 1.1, 8.08, () => { go = true }, { when: w }); s.use(0, 1.05, 8.08, () => { go = true }, { when: w })
          s.run(function* () {
            for (;;) {
              yield () => go
              s.sfx('clack', 2, 1, 8); for (let i = 0; i < 11; i++) { s.sfx('tick', 0, 1, 8); yield 0.3 }
              gate.on = true; s.sfx('motor', 0, 1, 11)
              yield* tween(2.4, k => { set(k); if (k > 0.86 && s.inside(-3, 3, 4, 18, -0.5, 2.5) && !inCar()) s.die('план сложили') }, smooth)
              s.sfx('boom', 0, 0, 11)
              if (inCar()) { gate.on = true; s.sfx('ding', 3, 6, 17); return }
              yield 1.5; s.sfx('motor', 0, 1, 11)
              // щель у петли возвращает соскользнувшего к рычагу
              yield* tween(1.2, k => { A.roll = -Math.PI * 0.995 * (1 - k) }, easeOut)
              yield () => s.x < 2.6 || s.f < 3.6; yield* tween(1.6, k => { const a = A.roll; set(1 - k); A.roll = a }, smooth); A.roll = 0; gate.on = false; go = false
            }
          })
        }
        s.path([[3, 19.2, 4.9], [3, 24, 4.9], [-6, 24, 4.9], [-6, 40, 4.9], [0, 40, 4.9], [0, 46, 4.9]])
        s.box(-6.1, -5.9, 4.9, 4.906, 25, 40, 'greenlamp', { ghost: true })
        s.box(-1.15, -0.45, 4.9, 5.9, 43.4, 43.7, 'steel'); s.box(0.55, 1.15, 4.9, 5.9, 43.4, 43.7, 'steel'); s.sign('СТАНЦИЯ', 0, 7.4, 45.1, 1.6, 0.4)
      },
    },
  ],
}
function boot(b: Body) {
  b.box(-1.8, 1.8, 0, 0.5, -3, 3, 'rubber', { kill: 'гигантский ботинок' }); b.box(-1.65, 1.65, 0.5, 2.2, -2.7, 2.8, 'wood', { ghost: true }); b.box(-1.5, 1.5, 2.2, 6.5, -2.7, 0.2, 'wood', { ghost: true })
  for (let i = 0; i < 4; i++) b.box(-1.1, 1.1, 2.2 + i * 0.05, 2.35 + i * 0.05, 0.5 + i * 0.5, 0.65 + i * 0.5, 'blue', { ghost: true }); b.box(0.4, 0.9, -0.05, 0.02, -1.4, -1, 'red', { ghost: true })
  return b
}
