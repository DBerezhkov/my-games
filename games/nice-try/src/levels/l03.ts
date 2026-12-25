import { LevelDef, smooth, tween } from '../core/level'
import { alcove, cabin, pipes, START } from './common'

export const l03: LevelDef = {
  n: 3, title: 'Санитарный день', start: START,
  theme: { floor: 'white', wall: 'white', ceil: 'plaster', sky: 0xe8f0f4, ground: 0x708088, amb: 1.25, fog: 0x2a3338, far: 46 },
  end: [10.8, 13.2, 144.6, 147, -0.55],
  scenes: [
    {
      id: '03.1', title: 'Осторожно, мокрый пол', at: [0, 0, 0], cp: { x: 5, y: 0, f: 13 },
      route: [[0, -2.2], [0, 8], [5, 8], [5, 15], [8, 17.6], [8, 18.8], [9.5, 19.2], [9.5, 25], [5, 25.6], [5, 32], [-2, 32], [-2, 45.2]],
      build(s) {
        cabin(s); s.path([[0, 1.2], [0, 8], [5, 8], [5, 14]]); s.intro(0, 2.5, 9.18, 0.62); alcove(s, 1.2, 4, 'r')
        s.box(-1.19, -1.17, 1.2, 1.45, 0, 9.2, 'blue', { ghost: true })
        s.room(1, 10, 15.2, 18, { h: 3.4 }); s.room(9, 10, 18, 26, { h: 3.4 })
        s.room(1, 9, 18, 26, { y: -4, h: 7.4, floor: 'dark' }); s.room(-8, 1, 18, 26, { y: -4, h: 4.55, floor: 'dark' }); s.killZone(-8, 9, -5, -2.2, 17.9, 26.1, 'водосброс')
        s.lamp(3, 3.25, 17); s.lamp(8, 3.25, 17); s.lamp(5, 3.25, 24)
        s.box(9, 10, 0, 0.02, 18, 26, 'rubber', { ghost: true }); s.box(8.55, 10, 0, 1.15, 17.85, 18, 'yellow')
        s.box(0.94, 1.06, 0.55, 0.95, 18, 26, 'rubber')
        for (let f = 18.6; f < 26; f += 1.6) s.box(1, 9, -0.6, -0.45, f - 0.05, f + 0.05, 'steel', { ghost: true })
        for (const [x, f] of [[1.5, 15.7], [2.3, 15.6], [9.5, 15.7]]) { s.box(x - 0.25, x + 0.25, 0, 0.5, f - 0.25, f + 0.25, 'yellow'); s.cyl(x, 0.9, f, 0.02, 1.2, 'y', 'wood') }
        const p = s.body(); p.box(1.02, 8.98, -0.25, 0, 18.02, 25.98, 'white'); p.box(2, 8, 0, 0.012, 19, 25, 'water', { ghost: true })
        p.box(4.7, 5.3, 0, 0.7, 21.9, 21.95, 'yellow', { pitch: 0.25 }); s.sign('ОСТОРОЖНО\nМОКРЫЙ ПОЛ', 5, 0.42, 21.86, 0.5, 0.4, 'b', { body: p, bg: '#d8a820' }).rotation.x = 0.25; s.mug(7.2, 0, 20.5, p)
        const g = s.body(8, 0, 0); g.box(1.05, 8.95, -0.3, -0.22, 18.05, 25.95, 'steel'); g.solid = g.visible = false
        if (s.done) { p.x = -8.2; g.x = 0; g.solid = g.visible = true }
        else s.run(function* () {
          yield () => s.on(p)
          s.sfx('clack', 1, 0, 22); s.sfx('motor', 5, -1, 22)
          let t = 0, d = 0
          while (d < 8.2 || g.x > 0) {
            yield null; t += 1 / 120
            const v = t < 1 ? t : Math.min(3, 1 + (t - 1) * 2); d = Math.min(8.2, d + v / 120); p.x = -d
            const e = Math.max(0, Math.min(8, d - 1.2 + Math.max(0, t - 4.2) * 2))
            if (e > 0) { g.solid = g.visible = true; g.x = 8 - e }
          }
          s.sfx('thud', 0, 0, 22)
        })
        s.room(4, 6, 26, 27, { h: 2.4 })
        for (let i = 0; i < 9; i++) s.box(4.1 + i * 0.21, 4.24 + i * 0.21, 0.35, 2.4, 26.5, 26.52, 'glass', { ghost: true })
        s.path([[5, 28.2], [5, 32], [-2, 32], [-2, 44]]); pipes(s, -3, 2.6, 33.3, 45); s.box(1, 2.2, 0, 1, 32.7, 33.2, 'blue')
      },
    },
    {
      id: '03.2', title: 'До блеска', at: [-2, 0, 45.2], cp: { x: 0, y: 0, f: 1 },
      route: [[0, 0], [-0.6, 5], [-0.6, 8.5], [13.4, 8.5, 'едем'], [13.4, 20], [4, 20], [4, 36], [12, 36], [12, 48.8]],
      build(s) {
        s.room(-2, 8, 0, 6, { h: 4.6 }); s.room(-2, 19.5, 6, 11, { y: -5, h: 9.6, floor: null }); s.box(-2, 19.5, -5.2, -5, 6, 11, 'black')
        s.killZone(-2, 19.5, -6, -2.6, 5.9, 11.1, 'лопасти в шахте')
        for (const x of [2, 9, 16]) s.lamp(x, 4.45, 8.5); s.lamp(3, 4.45, 3)
        for (const x of [1, 6, 11, 16]) { const b = s.body(x, -3.6, 8.5); b.box(-1.8, 1.8, -0.05, 0.05, -0.2, 0.2, 'steel', { ghost: true }); s.tick(dt => { b.yaw += dt * 5 }) }
        for (const f of [6.05, 10.9]) s.box(-2, 19.5, -0.32, -0.26, f, f + 0.06, 'steel', { ghost: true })
        const floor: [ReturnType<typeof s.body>, number][] = []
        for (let x = 5; x < 19.4; x += 0.5) { const b = s.body(); b.crusher = false; b.box(x, x + 0.5, -0.12, 0, 6, 11, 'whiteflat', { tag: 'roll' }); floor.push([b, x]) }
        const m = s.body()
        m.box(-1.5, 0.3, 0.05, 0.15, 6.1, 10.9, 'rubber', { tag: 'step' }); m.box(-1.52, -1.46, 0.15, 1, 6.1, 10.9, 'yellow'); m.box(0.3, 4, 0.05, 2.1, 6.05, 10.95, 'yellow')
        m.box(1.4, 2.6, 2.1, 2.6, 7.6, 9.4, 'black'); m.box(0.4, 4, 2.1, 2.14, 6.05, 10.95, 'hazard', { ghost: true })
        m.box(4, 5, 0.02, 0.9, 6.05, 10.95, 'blue', { kill: 'щётка' })
        for (const f of [8.2, 8.7]) m.box(-0.8, -0.5, 0.15, 0.156, f, f + 0.12, 'dark', { ghost: true })
        s.box(-1.4, 0.2, 0, 0.08, 5.4, 6, 'yellow')
        const gate = s.body(13.4, 0, 11.1); gate.box(-0.85, 0.85, 0, 2.4, -0.05, 0.05, 'steel')
        s.room(12.55, 14.25, 11, 12, { h: 2.4 }); s.exitSign(13.4, 3.1, 10.98)
        const set = (d: number) => { m.x = d; for (const [b, x] of floor) { b.solid = b.visible = x + 0.25 > 5 + d } }
        if (s.done) { set(14); gate.y = 2.5 }
        else {
          let cord = false, away = false
          s.box(-1.85, -1.8, 0, 2, 3.9, 4, 'red'); s.cyl(-1.75, 1.3, 3.95, 0.05, 0.14, 'y', 'red')
          s.use(-1.75, 1.3, 3.95, () => { cord = true }, { when: () => away })
          s.run(function* () {
            yield () => s.f > 3; yield* pre(2.5)
            for (;;) {
              s.sfx('motor', 3, 1, 8.5)
              let d = 0, v = 0
              while (d < 14) { yield null; v = Math.min(4.2, v + 3.4 / 120, Math.max(0.5, (14 - d) * 3)); d = Math.min(14, d + v / 120); set(d) }
              s.sfx('thud', 19, 1, 8.5); gate.y = 2.5; s.sfx('clack', 13.4, 1, 11)
              away = true; cord = false
              yield () => cord
              away = false; gate.y = 0; s.sfx('bell', -1.7, 2, 4); yield* tween(4, k => { set(14 * (1 - k)) }, smooth)
              yield () => s.onTag('step') || s.onTag('roll'); yield* pre(1.6)
            }
          })
          function* pre(t: number) { for (let i = 0; i < 3; i++) { s.sfx('tick', 3, 2, 8.5); yield t / 3 } }
        }
        s.path([[13.4, 13.2], [13.4, 20], [4, 20], [4, 36], [12, 36], [12, 47.6]]); alcove(s, 5.2, 28, 'r'); pipes(s, 3, 2.6, 21.5, 34.5, 3, 'steel')
      },
    },
    {
      id: '03.3', title: 'Сушите руки', at: [10, 0, 94], cp: { x: 0, y: 0, f: 1.2 },
      route: [[0, 0], [3.8, 3], [3.8, 7.6], [2.2, 7.9], [2.7, 16.5, 'летим'], [2.7, 30], [-5, 30], [-5, 46], [2, 46], [2, 51.8]],
      build(s) {
        s.room(-5, 5, 0, 10, { h: 5.6 }); s.room(-5, 5, 10, 15, { y: -6, h: 11.6, floor: 'dark' }); s.killZone(-5, 5, -7, -3, 9.9, 15.1, 'провал')
        s.lamp(-3, 5.4, 3); s.lamp(3, 5.4, 6); s.lamp(0, 5.4, 12)
        s.box(-3.2, 2.6, 0, 2.6, 4.5, 6.4, 'cabinet'); s.box(-3.1, 0.95, 0.5, 1.8, 6.4, 6.45, 'black'); s.box(1.05, 2.55, 0.5, 1.8, 6.4, 6.45, 'steel')
        for (let i = 0; i < 8; i++) s.box(-3 + i * 0.5, -2.96 + i * 0.5, 0.5, 1.8, 6.42, 6.6, 'steel', { ghost: true })
        for (let i = 0; i < 5; i++) s.box(1.15 + i * 0.3, 1.19 + i * 0.3, 0.5, 1.8, 6.42, 6.65, 'yellow', { ghost: true, yaw: -0.6 })
        s.sign('СУШИТЕ РУКИ', -0.4, 2.1, 4.48, 2.6, 0.6); s.sign('СУХОЙ ЦЕХ', 4.98, 2.6, 8.6, 1.6, 0.4, 'l'); s.box(4.94, 5, 0, 2.2, 8.1, 9.1, 'doorwhite'); s.cyl(4.92, 1, 8.3, 0.04, 0.12, 'x', 'dark')
        s.box(4, 4.6, 0, 0.02, 8.7, 9.1, 'yellow', { ghost: true }); s.sign('МАКЕТ', 4.3, 0.03, 8.9, 0.55, 0.3, 'up', { bg: '#d8a820' })
        for (const f of [1.2, 2.4, 3.6]) { s.box(4.4, 5, 0.75, 0.95, f - 0.4, f + 0.4, 'white'); s.box(4.97, 5, 1.2, 2, f - 0.35, f + 0.35, 'steel', { ghost: true }) }
        const fan = s.body(-1.4, 1.4, 14.75); fan.box(-2.3, 2.3, -0.2, 0.2, -0.04, 0.04, 'steel', { ghost: true }); fan.box(-0.2, 0.2, -2.3, 2.3, -0.04, 0.04, 'steel', { ghost: true }); s.tick(dt => { fan.roll += dt * 9 })
        s.cyl(-1.4, 1.4, 14.9, 2.5, 0.05, 'f', 'dark', 24); s.killZone(-4.6, 1.2, -2.5, 4.5, 14.1, 15, 'крыльчатка')
        s.room(1.4, 4, 15, 24, { y: -0.55, h: 3.3, floor: 'steel', wall: 'steel', ceil: 'steel' })
        const rag = s.body(3.7, 2.6, 14.9); for (let i = 0; i < 4; i++) rag.box(-0.12, 0.12, -0.25 * i - 0.25, -0.25 * i, -0.01, 0.01, i % 2 ? 'red' : 'linen', { ghost: true }); s.tick(() => { rag.pitch = Math.sin(s.t * 5) * 0.4 - 0.3 })
        // полотенца показывают обе струи
        for (let i = 0; i < 6; i++) { const r = i % 2 === 1, b = s.body(); b.box(-0.12, 0.12, 0, 0.01, -0.16, 0.16, 'paper', { ghost: true }); s.tick(() => { const k = (s.t * 0.55 + i / 6) % 1; b.f = 6.6 + k * 8.6; b.x = r ? 1.8 + 0.9 * k : -2.2 + i * 0.5; b.y = 1.1 + Math.sin(k * Math.PI) * (r ? 1.1 : 0.4) - (r ? k * 0.9 : 0); b.pitch = s.t * 7 + i; b.roll = s.t * 4 }) }
        let state = 0
        s.tick(() => {
          const p = s.P, c = s.inside(-3.2, 2.6, 6.45, 10.1, -0.5, 2)
          if (state === 0 && c && !s.done) { state = s.x > 0.9 ? 2 : 1; s.sfx('whoosh', s.x, 1, 6.5) }
          if (state === 1) { p.airControl = 0.15; if (c || !p.ground) p.vel.z = Math.max(-16, p.vel.z - 70 / 120); if (c && p.ground) p.vel.y = 0; if (s.f > 9.3 && p.ground) { p.pos.y += 0.03; p.ground = null; p.vel.y = 3 } if (s.f < 6.4 && p.ground) state = 0 }
          if (state === 2) {
            p.airControl = 0
            if (p.ground && s.f < 10.2) {
              if (!c) { state = 0; p.airControl = 1; return }
              p.vel.z = Math.max(-7.7, p.vel.z - 60 / 120); p.vel.x *= 0.9
              if (s.f > 9.1) { const T = (15.7 - s.f) / 7.7; p.pos.y += 0.03; p.ground = null; p.supportVel.set(0, 0, 0); p.vel.set((2.7 - s.x) / T, (-0.35 + 10 * T * T) / T, -7.7) }
            }
            if (s.f > 15.6) { p.vel.z *= 0.93; p.airControl = 1; if (p.ground) { state = 3; s.sfx('thud') } }
          }
        })
        for (const f of [16.6, 17.1]) for (let i = 0; i < 4; i++) s.box(1.5 + i * 0.63, 2.05 + i * 0.63, 0.9, 2.7, f, f + 0.02, 'linen', { ghost: true })
        s.box(1.4, 4, 0.62, 2.75, 20, 20.8, 'rust'); s.lamp(2.7, 2.5, 22, 0xffe2b0, 10, 9)
        s.path([[2.7, 25.2, -0.55], [2.7, 30, -0.55], [-5, 30, -0.55], [-5, 46, -0.55], [2, 46, -0.55], [2, 51.6, -0.55]])
        s.cyl(-5.9, -0.3, 40, 0.22, 0.5, 'y', 'dark'); alcove(s, -3.8, 38, 'r', -0.55)
      },
    },
  ],
}
