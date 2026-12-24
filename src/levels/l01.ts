import { easeIn, LevelDef, Scene, tween } from '../core/level'
import { alcove, cabin, Cloth, nut, pipes, START } from './common'

/** Развилка над лавой. Десятый этаж строит её же, но с переставленным стеклом. */
export function fork(s: Scene, high = false) {
  s.room(-4.5, 4.5, 0, 14, { h: 4.6 })
  s.room(-4.5, -1.2, 14, 27, { y: -1.8, h: 5.2, floor: null })
  s.box(-4.5, -1.2, -2.1, -1.8, 14, 27, 'lava')
  s.killZone(-4.6, -1.1, -4, -1.45, 13.9, 27.1, 'лава')
  s.lamp(-2.85, -1.2, 17, 0xff6a20, 16, 10, { mesh: false }); s.lamp(-2.85, -1.2, 24, 0xff6a20, 16, 10, { mesh: false })
  s.room(1.2, 4.5, 14, 15.6, { h: 3.4 }); s.room(1.2, 4.5, 15.6, 24.6, { y: -8, h: high ? 14.4 : 11.4 }); if (high) s.room(1.2, 4.5, 24.6, 27, { y: 2, h: 3.6 }); else s.room(1.2, 4.5, 24.6, 27, { h: 3.4 })
  s.killZone(1, 4.7, -9, -5, 15.5, 24.7, 'шахта')
  if (!high) s.room(-4.5, 4.5, 27, 31, { h: 3.4 })
  s.intro(0, 3.1, 13.97)
  s.exitSign(2.85, 2.75, 13.96); s.exitSign(-2.85, 2.95, 13.96)
  // холодный дневной свет под потолком
  for (const f of [3, 8]) { s.box(-4.48, -4.44, 3.2, 4.2, f, f + 2.6, 'whiteflat', { ghost: true }); s.lamp(-3.4, 3.8, f + 1.3, 0xbfd4e8, 12, 12, { mesh: false }) }
  s.lamp(0, 4.45, 7); s.lamp(2.85, 3.25, 26, 0xfff0c0, 12, 10)
  pipes(s, 4.3, 4.1, 0, 14); alcove(s, 4.5, 6, 'r')
  // след тележки и крепёж печатного пола
  s.box(2.5, 2.62, 0, 0.004, 9, 15.6, 'dark', { ghost: true }); s.box(3.3, 3.42, 0, 0.004, 9, 15.6, 'dark', { ghost: true })
  for (const x of [1.35, 2.56, 3.36, 4.35]) for (const f of [15.5, 24.7]) s.cyl(x, 0.012, f, 0.05, 0.03, 'y', 'steel', 8)
  for (let f = 16.2; f < 24.6; f += 1.2) for (const x of [1.24, 4.46]) s.cyl(x, 0.03, f, 0.05, 0.05, 'x', 'steel', 8)
  for (const x of [1.21, 4.42]) s.box(x, x + 0.07, 0, 0.1, 15.6, 24.6, 'dark', { ghost: true })
}

export const l01: LevelDef = {
  n: 1, title: 'Отдел приёмки', start: START,
  theme: { floor: 'tile', wall: 'concrete', ceil: 'dark', sky: 0xb8c2cc, ground: 0x4a3a2c, amb: 1.1, fog: 0x15171a, far: 46 },
  end: [15, 27, 153.2, 155.6, 0],
  scenes: [
    {
      id: '01.1', title: 'Плитка на кнопках', at: [0, 0, 0], cp: { x: 0, y: 0, f: 8.6 },
      route: [[0, -2.2], [0, 10], [-2.85, 14.5], [-2.85, 26.5], [0, 30], [0, 35], [7, 35], [7, 48]],
      build(s) {
        cabin(s); fork(s)
        // стекло над лавой: торец виден только сбоку
        s.box(-4.5, -1.2, -0.12, 0, 14, 27, 'glass', { tag: 'glass' })
        s.box(-1.24, -1.2, -0.12, -0.01, 14, 27, 'glassedge', { ghost: true })
        for (const f of [16.6, 19.8, 23, 26]) s.box(-4.5, -1.2, -0.34, -0.14, f - 0.06, f + 0.06, 'steel', { ghost: true })
        const n1 = nut(), n2 = nut(0.08); s.L.root.add(n1, n2); n1.position.copy(s.w(-2.6, 0.05, 16.2))
        s.L.frames.push(() => { const a = s.t * 0.9; n2.position.copy(s.w(-2.6 + Math.sin(a) * 0.35, 0.09, 16.25)); n2.rotation.z = -a * 3 })
        const c = new Cloth(s, 1.2, 4.5, 15.6, 24.6, 'tile')
        if (s.done) { c.body.solid = false; c.torn = 1; c.depth = 1.3 }
        else s.run(function* () {
          yield () => c.touched
          c.follow(); s.sfx('squeal')
          let t = 0
          while (t < 0.45) { yield null; t += 1 / 120; const k = t / 0.45; c.body.y = -1.3 * k * k; c.depth = 1.3 * k * k; if (c.touched) { c.follow(); s.P.pos.x += (2.85 - s.x) * 0.03 } }
          s.sfx('rip', 2.85, 0, 20)
          for (let i = 0; i < 5; i++) s.sfx('clack', 1.3 + (i % 2) * 3, 0.1, 16 + i * 2)
          c.body.solid = false
          yield* tween(0.7, k => { c.torn = k }, easeIn)
        })
        s.run(function* () { yield () => s.onTag('glass') && s.f > 20; s.sfx('crack', -2.8, 0, 21) })
        s.path([[0, 32.2], [0, 35], [7, 35], [7, 45.5]])
        s.box(3, 5, 0.9, 1.9, 33.72, 33.8, 'steel', { ghost: true }); pipes(s, 5.95, 2.5, 36.5, 46)
        s.cyl(1.05, 0.25, 33.4, 0.22, 1.6, 'f', 'tile')
      },
    },
    {
      id: '01.2', title: 'Дальше я не достану', at: [7, 0, 48], cp: { x: 0, y: -3, f: 0.9, d: 1.4 },
      route: [[0, 0], [0, 3.9], [0, 5.9], [0, 27.7], [5, 27.7], [5, 42], [12, 42], [12, 54]],
      build(s) {
        s.room(-1.3, 1.3, -1.3, 1.3, { y: -3, h: 5.9, floor: 'rubber' })
        const pad = s.body(); pad.box(-1.28, 1.28, -0.15, 0, -1.28, 1.28, 'metal')
        if (s.done || s.resumed) pad.y = -2.99
        else s.run(function* () {
          yield () => s.on(pad) && Math.abs(s.f) < 0.75
          s.sfx('motor', 0, 0, 0); yield 0.25
          yield* tween(2, k => { pad.y = -2.5 * k }); s.sfx('clack'); yield* tween(0.18, k => { pad.y = -2.5 - 0.49 * k }, easeIn); s.sfx('thud')
        })
        s.room(-1.3, 1.3, 1.3, 23.5, { y: -3, h: 2.6 }); s.room(-1.3, 1.3, 23.5, 26.5, { y: -3, h: 5.9 })
        for (const f of [3, 9, 15, 21]) s.lamp(0, -0.52, f, 0xffe2b0, 8, 9)
        // рельсы кончаются у отбойников, перед ними сколы
        for (const x of [-1.1, 1.1]) { s.box(x - 0.05, x + 0.05, -3, -2.96, 6.8, 25, 'steel', { ghost: true }); s.box(x - 0.14, x + 0.14, -3, -2.6, 6.45, 6.75, 'hazard') }
        for (let i = 0; i < 9; i++) s.box(-1 + i * 0.24, -0.84 + i * 0.24, -3, -2.99, 6.5 + (i % 3) * 0.09, 6.75 + (i % 2) * 0.08, 'black', { ghost: true })
        const w = s.body(0, -3, 25), kill = w.box(-1.25, 1.25, 0.04, 2.5, -1, 0, 'steel', { kill: 'колья', hidden: true })
        w.box(-1.28, 1.28, 0.02, 2.56, 0, 0.3, 'rust')
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) spike(w, -1 + i * 0.5, 0.28 + j * 0.48)
        if (s.done) { w.y = 0.1; kill.on = false }
        else s.run(function* () {
          yield () => s.f - 2 > 2.2 && s.y < -2.5
          s.sfx('relay', 0, -1, 7); yield 0.55
          s.sfx('rumble', 0, -2, 20); s.sfx('whoosh', 0, -2, 14)
          yield* tween(1.55, k => { w.f = 25 - 17.2 * k }, k => k * k * 0.75 + k * 0.25)
          s.sfx('boom', 0, -2, 8)
          const g = s.body(0, -1.6, 6.6); g.box(-0.08, 0.08, -0.05, 0.05, -0.06, 0.06, 'yellow', { ghost: true }); s.L.root.add(glove(s))
          yield 0.7; kill.on = false
          yield* tween(1.2, k => { w.f = 7.8 + 17.2 * k }); s.sfx('clack', 0, -2, 25)
          yield* tween(0.8, k => { w.y = -3 + 3.1 * k })
        })
        alcove(s, -1.3, 25, 'l', -3)
        s.path([[0, 27.7, -3], [5, 27.7, -3], [5, 42, 0], [12, 42, 0], [12, 52.8, 0]])
        for (const f of [31, 35, 39]) s.cyl(3.95, -0.6, f, 0.3, 2, 'y', 'rust')
      },
    },
    {
      id: '01.3', title: 'Ещё два шага', at: [19, 0, 102], cp: { x: 0, y: 0, f: 1.6 },
      route: [[0, 0], [0, 7.6], [-1.6, 8.7], [-5, 8.7], [-5, 30.8], [1.2, 30.8], [1.2, 40], [1.2, 47.5], [0.4, 49.5], [0.4, 52.5]],
      build(s) {
        s.room(-2, 2, 0, 6, { h: 3.2 }); s.room(-2, 2, 6, 30, { y: -9, h: 12.2, floor: 'dark' }); s.killZone(-2, 2, -10, -5, 6, 30, 'пустота за мостом')
        s.lamp(0, 3.05, 3)
        s.box(-1.2, 1.2, -0.2, 0, 6, 10, 'metal')
        const B = s.body(0, 0, 6); B.box(-1.15, 1.15, -0.41, -0.21, 0, 4, 'steel')
        const R = s.body()
        R.box(-1.9, 1.9, -0.2, 0, 10, 14.6, 'tile'); R.box(-1.95, 1.95, 0, 3.15, 14, 14.12, 'plaster')
        R.box(-0.55, 0.55, 0, 2.2, 13.94, 14, 'doorwhite'); R.box(-0.35, 0.35, 1.1, 1.9, 13.92, 13.95, 'cream', { ghost: true }); R.cyl(0.42, 1, 13.88, 0.05, 0.12, 'f', 'brass')
        for (const k of [-1, 1]) R.box(k * 1.98, k * 1.9, 0, 3.1, 6.3, 14, 'plaster')
        R.box(-1.9, -1.62, 0.8, 1.7, 8.2, 9.2, 'red')
        const la = s.lamp(0, 3, 12, 0xfff0d0, 12, 11, { body: R })
        // потёртость под шкафом и бумажка на сквозняке
        s.cyl(-1.2, 0.003, 8.7, 0.6, 0.006, 'y', 'dark', 16)
        const pap = s.body(-1.3, 0.05, 8.7); pap.box(-0.1, 0.1, 0, 0.005, -0.07, 0.07, 'paper', { ghost: true }); s.tick(() => { pap.x = -1.2 + Math.abs(Math.sin(s.t * 2)) * 0.25; pap.yaw = Math.sin(s.t * 3) })
        if (s.done) { R.f = 15; B.f = 10; la.on = 0.6 }
        else s.run(function* () {
          yield () => s.f > 7
          s.sfx('relay', 0, 1, 8); s.sfx('motor', 0, 1, 14)
          let d = 0, v = 1.5
          while (d < 15) { yield null; v = Math.min(6.5, v + 22 / 120); d = Math.min(15, d + v / 120); R.f = d; B.f = 6 + Math.min(4, d); if (d > 4 && d - v / 120 <= 4) s.sfx('clack', 0, 0, 14) }
          s.sfx('crack', 1.8, 0.4, 26); s.sfx('boom', 0, 0, 28); la.on = 0.6
          yield () => s.on(R) && s.f > 24
          yield 0.8; s.sfx('squeal'); yield* tween(0.9, k => { R.y = -11 * k }, easeIn)
        })
        s.path([[-2.8, 8.7], [-5, 8.7], [-5, 30.8], [1.2, 30.8], [1.2, 40], [1.2, 47.3]], 1.6)
        s.box(-1.99, 1.99, 0, 2.9, 29.9, 29.98, 'glass', { tag: 'glass' })
        const cal = s.body(-5.7, 1.6, 9.2); cal.box(0, 0.02, -0.4, 0, -0.15, 0.15, 'paper', { ghost: true }); s.tick(() => { cal.roll = Math.sin(s.t * 4) * 0.25 })
        s.sign('КОРИДОР. ФОТО 1:1', -4.21, 1.6, 28, 1.6, 0.9, 'l')
        // четыре двери в один холл
        s.room(-3, 6, 48.1, 50.6, { h: 2.8 }); s.room(-3, 6, 50.9, 54, { h: 2.8, floor: 'carpet', wall: 'brass' })
        s.lamp(2, 2.7, 49.4); s.lamp(2, 2.7, 52.4, 0xffd890)
        const ds = [-1.8, 0.4, 2.6, 4.8].map(x => { s.room(x - 0.55, x + 0.55, 50.6, 50.9, { h: 2.2 }); const d = s.body(x - 0.55, 0, 50.75); d.box(0, 1.1, 0, 2.2, -0.04, 0.04, 'doorwhite'); return d })
        s.run(function* () { yield () => s.f > 48.2; s.sfx('ding', 2, 1, 51); yield* tween(0.7, k => { ds.forEach(d => { d.yaw = -1.6 * k }) }) })
      },
    },
  ],
}

import * as THREE from 'three'
import { mat } from '../core/mats'
import type { Body } from '../core/world'
export function spike(b: Body, x: number, y: number, dir = 1) { const g = new THREE.ConeGeometry(0.09, 1, 6); g.rotateX((dir * Math.PI) / 2); g.translate(x, y, 0.5 * dir); b.geo('steel', g) }
const glove = (s: Scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.12), mat('yellow')); m.position.copy(s.w(0.3, -2.97, 6.3)); return m }
