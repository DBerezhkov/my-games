import { LevelDef, smooth, tween } from '../core/level'
import { cabin, pipes, START } from './common'
import { Eye, Mirror } from './eye'

export const l08: LevelDef = {
  n: 8, title: 'За вами наблюдают', start: START,
  theme: { floor: 'metal', wall: 'plaster', ceil: 'dark', sky: 0xdfe4e8, ground: 0x3a3c40, amb: 1, fog: 0x14161a, far: 45 },
  end: [7.8, 10.2, 159, 161.6, 4],
  scenes: [
    {
      id: '08.1', title: 'Гардероб', at: [0, 0, 0], cp: { x: 1.8, y: 0, f: 10.4 },
      route: [[0, -2.2], [0, 8], [2.4, 11], [2.4, 14.6], [0, 16.2], [0, 34.8], [0, 38], [7, 38], [7, 51.2]],
      build(s) {
        cabin(s); s.path([[0, 1.2], [0, 8]]); s.intro(0, 2.6, 9.16, 0.62)
        // тележка за стеклом: едет, пока не смотришь
        s.room(1.2, 3.2, 1, 7.4, { h: 2.6 }); s.box(1.22, 1.3, 0, 2.6, 1, 7.4, 'glass', { tag: 'glass' }); const c0 = s.body(2.3, 0, 2); c0.box(-0.4, 0.4, 0.2, 0.9, -0.5, 0.5, 'rust'); const e0 = new Eye(s, c0, -0.42, 1.1, 0, -1, 0); let cd = 1
        s.tick(dt => { e0.update(dt); if (e0.free) { c0.f += cd * 1.4 * dt; if (c0.f > 6.6) cd = -1; if (c0.f < 1.8) cd = 1 } })
        s.room(-3.2, 3.2, 9.2, 16, { h: 3.2 }); s.room(-1.6, 1.6, 16, 34, { h: 3 }); s.room(-0.6, 0.6, 34, 35, { h: 2.3 })
        s.lamp(-2, 3.05, 11); s.lamp(2, 3.05, 14.6); for (const f of [19, 24, 29, 33]) s.lamp(0, 2.85, f, 0xfff0d8, 8, 8)
        for (const x of [-0.9, 0.9]) s.box(x - 0.04, x + 0.04, 0, 0.01, 11, 33.4, 'steel', { ghost: true }); s.box(-1, 1, 0, 0.18, 33.5, 33.6, 'hazard', { ghost: true })
        for (const x of [-3, 2.6]) for (let i = 0; i < 4; i++) s.box(x, x + 0.4, 0.4, 1.9, 9.6 + i * 0.9, 9.75 + i * 0.9, 'cabinet')
        const K = s.body(0, 0, 12.8); K.box(-1.15, 1.15, 0.12, 2.5, -0.5, 0.5, 'cabinet'); for (const x of [-0.8, 0.8]) for (const f of [-0.3, 0.3]) K.cyl(x, 0.08, f, 0.08, 0.1, 'x', 'black')
        for (let i = 0; i < 6; i++) K.cyl(-0.9 + i * 0.36, 1.1, 0.55, 0.02, 1.8, 'y', 'steel', 5); s.sign('08', 0, 1.5, -0.52, 0.6, 0.45, 'b', { body: K })
        new Eye(s, K, 0, 2.2, -0.5, 0, -1); const e = new Eye(s, K, 0, 1.95, 0.56, 0, 1), kc = K.box(-1.15, 1.15, 0.12, 2.4, 0.5, 0.62, 'steel', { kill: 'шкаф на колёсах', hidden: true }); kc.on = false
        const dl = s.body(-1.15, 0.2, 13.35), dr = s.body(1.15, 0.2, 13.35); for (const [d, k] of [[dl, 1], [dr, -1]] as const) { d.box(0, k * 1.1, 0, 2.2, 0, 0.04, 'cabinet', { ghost: true }); d.visible = false }
        let v = 0, armed = false
        if (s.done) { K.f = 32.6 }
        else s.tick(dt => {
          e.update(dt); if (s.f > 16.4) armed = true; if (!armed || K.f >= 32.6) { kc.on = false; return }
          if (e.free) { if (v === 0) s.sfx('motor', 0, 1, K.f); v = Math.min(8, v + 7 * dt) } else v = Math.max(0, v - 90 * dt)
          kc.on = v > 0.4; K.f = Math.min(32.6, K.f + v * dt)
          if (K.f >= 32.6) { s.sfx('boom', 0, 1, 33); s.sfx('clack', 0, 1, 33); s.run(function* () { dl.visible = dr.visible = true; dl.f = dr.f = 33.15; yield* tween(0.3, k => { dl.yaw = 1.9 * k; dr.yaw = -1.9 * k }) }) }
        })
        s.path([[0, 36.2], [0, 38], [7, 38], [7, 50]]); pipes(s, 8, 2.6, 39.4, 51)
      },
    },
    {
      id: '08.2', title: 'Не встречайте глазами', at: [7, 0, 51.2], cp: { x: 0, y: 0, f: -1 },
      route: [[0, 0], [0, 5.2], [0, 7.4], [0, 12.4, 'едем'], [-6, 12.4], [-6, 30], [2, 30], [2, 55.2]],
      build(s) {
        s.room(-2, 2, 0, 6, { h: 4.6 }); s.room(-2, 2, 6, 14.2, { y: -9, h: 17, floor: 'dark' }); s.killZone(-2, 2, -10, -4, 5.9, 14.3, 'шахта')
        s.lamp(1.8, 3, 2.5, 0xffe2b0, 14, 11); s.lamp(1.8, 6.5, 12.4, 0xfff0d0, 18, 14); s.lamp(1.8, -3, 10, 0x8fb0c0, 10, 12)
        const Z = s.body(0, 0, 12.4); Z.crusher = false; Z.box(-1.7, 1.7, -0.2, 0, -1.33, 1.33, 'steel', { tag: 'lift' }); Z.box(-1.7, 1.7, 0.95, 1.02, 1.24, 1.32, 'brass'); for (const x of [-1.6, 0, 1.6]) Z.box(x - 0.03, x + 0.03, 0, 0.98, 1.24, 1.32, 'brass'); Z.box(-1.7, 1.7, 0, 0.95, 1.3, 1.32, 'steel', { hidden: true })
        const e = new Eye(s, Z, 0, 1.2, 1.24, 0, -1)
        const pr = s.body(0, 4.3, 0); pr.box(-1.98, 1.98, 0, 0.5, 0.4, 5.98, 'hazard'); pr.box(-0.4, 0.4, 0.5, 5, 2.8, 3.6, 'steel', { ghost: true }); const kc = pr.box(-1.98, 1.98, -0.1, 0.1, 0.4, 5.98, 'hazard', { kill: 'пресс', hidden: true }); kc.on = false
        const door = s.body(0, 2.5, 0.1); door.box(-1.2, 1.2, 0, 2.9, -0.05, 0.05, 'steel')
        const flag = s.body(-1.95, 2, 4); flag.box(0, 0.06, 0, 0.35, -0.12, 0.12, 'red', { ghost: true }); flag.pitch = 1.57; const sh = s.body(-1.98, 1, 9); sh.box(0, 0.01, 0, 0.9, -1.2, 1.2, 'shadow', { ghost: true })
        const on = () => s.on(Z) && Math.abs(s.f - Z.f) < 1.1
        if (s.done) { Z.y = 4 }
        else {
          s.tick(dt => { e.update(dt); sh.f = Z.f - 5; sh.visible = Z.f - 5 > 0.8 && Z.f < 12.3 })
          s.run(function* () {
            yield () => s.f > 1
            s.sfx('clack', 0, 1, 0); s.run(function* () { yield* tween(0.3, k => { door.y = 2.5 * (1 - k) }) })
            s.run(function* () { s.sfx('motor', 0, 4, 3); yield* tween(9.6, k => { pr.y = 4.3 - 1.9 * k }); kc.on = true; s.sfx('squeal', 0, 2, 3); yield* tween(0.35, k => { pr.y = 2.4 * (1 - k) + 0.1 }); s.sfx('boom', 0, 0, 3); kc.on = false })
            while (Z.f > 7.4) { yield null; if (e.free) Z.f = Math.max(7.4, Z.f - 2.5 / 120) }
            s.sfx('bell', 0, 1, 7); s.run(function* () { yield* tween(0.2, k => { flag.pitch = 1.57 * (1 - k) }); yield 0.35; s.sfx('bell', 0, 1, 7) })
            yield on
            while (Z.f < 12.4) { yield null; if (e.free) Z.f = Math.min(12.4, Z.f + 3.1 / 120) }
            while (Z.y < 4) { yield null; if (e.free) Z.y = Math.min(4, Z.y + 1.7 / 120) }
            s.sfx('ding', 0, 5, 12)
          })
        }
        s.path([[-3.2, 12.4, 4], [-6, 12.4, 4], [-6, 30, 4], [2, 30, 4], [2, 54, 4]]); s.exitSign(-1.97, 6.64, 12.4, true, 'r')
        // тележку сзади останавливает взгляд в зеркало
        const m = new Mirror(s, 2, 5.7, 41.1, 2.3, 1, 0); s.box(0.8, 3.2, 6.25, 6.32, 41.1, 41.2, 'steel'); m.obj.position.y = s.w(0, 6.3, 0).y - 0.42; m.c.y = m.obj.position.y; m.obj.scale.y = 0.75; m.h = 0.75
        const c = s.body(2.8, 4, 32); c.box(-0.25, 0.25, 0.1, 0.7, -0.4, 0.4, 'rust', { ghost: true }); c.box(-0.03, 0.03, 0.7, 2, -0.03, 0.03, 'steel', { ghost: true }); const ce = new Eye(s, c, 0, 2.05, 0.05, 0, 1); ce.mirrors.push(m); let q = 1; s.tick(dt => { ce.update(dt); if (ce.free) { c.f += q * dt; if (c.f > 36) q = -1; if (c.f < 31.6) q = 1 } })
      },
    },
    {
      id: '08.3', title: 'Семейная фотография', at: [9, 4, 106.4], cp: { x: 0, y: 0, f: 1.2 },
      route: [[0, 0], [0, 17.6], [0, 24], [-8, 24], [-8, 42], [0, 42], [0, 54]],
      build(s) {
        s.room(-3, 3, 0, 6, { h: 3.4 }); s.room(-6.2, 6.2, 6, 18.9, { h: 3.4 }); s.room(-0.9, 0.9, 18.9, 20, { h: 2.6 })
        s.lamp(0, 3.25, 3); s.lamp(0, 3.25, 9); s.lamp(0, 3.25, 15); s.lamp(0, 3.25, 17.8, 0xffffff, 10, 9)
        s.box(-0.4, 0.4, 0, 0.004, 3, 17.6, 'cream', { ghost: true })
        const FE = 13, A = Math.atan2(2, 11), ml = new Mirror(s, -1, 1.7, 18.33, 2.03, 2.2, -A), mr = new Mirror(s, 1, 1.7, 18.33, 2.03, 2.2, A), panel = [s.body(-1, 0, 18.4), s.body(1, 0, 18.4)]
        panel.forEach((b, i) => { b.box(-1.03, 1.03, 0.05, 2.9, 0, 0.06, 'wood'); b.yaw = i ? A : -A; b.crusher = false })
        const W = [-1, 1].map(k => { const b = s.body(k * 3, 0, 0); b.box(0, k * 3, 0, 3.3, 6.05, 17.95, 'teal'); b.box(k * -0.3, 0, 1.45, 2, FE - 0.36, FE - 0.3, 'black', { ghost: true }); b.box(k * -0.02, 0, 0, 3.3, FE - 0.3, FE + 0.3, k < 0 ? 'red' : 'blue', { ghost: true }); b.group.children.length; const e = new Eye(s, b, k * -0.06, 1.7, FE, -k, 0); e.hood = 50; e.mirrors.push(k < 0 ? ml : mr); return { b, e, k, x: 3 } })
        s.lamp(-2.2, 2.6, FE, 0xffffff, 6, 5, { mesh: false }); s.lamp(2.2, 2.6, FE, 0xffffff, 6, 5, { mesh: false })
        for (const k of [-1, 1]) s.cyl(k * 3.4, 1.5, 19.2, 0.14, 0.3, 'f', 'brass')
        s.eyes = W.map(w => w.e)
        let armed = false, open = s.done
        const part = (k: number) => { panel[0].x = -1 - 1.1 * k; panel[1].x = 1 + 1.1 * k; ml.obj.position.x = s.w(panel[0].x, 0, 0).x; mr.obj.position.x = s.w(panel[1].x, 0, 0).x }
        if (open) { part(1); ml.on = mr.on = false }
        else s.tick(dt => {
          W.forEach(w => w.e.update(dt)); if (s.f > 7) armed = true
          // отступил ко входу - стены разъезжаются, иначе проход остался бы закрыт навсегда
          if (armed && !open && s.f < 5.6) { armed = false; s.sfx('motor', 0, 1, 10) }
          if (!armed && !open) { for (const w of W) { w.x = Math.min(3, w.x + 2 * dt); w.b.x = w.k * w.x } return }
          if (open) return
          if (s.f > 15.6) { open = true; s.sfx('clack', 0, 1, 17); s.run(function* () { yield 0.15; ml.on = mr.on = false; yield* tween(0.8, part, smooth) }); return }
          for (const w of W) if (w.e.free) { w.x = Math.max(0.15, w.x - 1.72 * dt); w.b.x = w.k * w.x }
        })
        s.path([[0, 21.2], [0, 24], [-8, 24], [-8, 42], [0, 42], [0, 54]])
      },
    },
  ],
}
