import type { Bot, G } from './bot'
type Sc = (b: Bot) => G
/** good - верный путь от точки возврата до следующей сцены; bad - первое впечатление; alt - другие допустимые исходы */
export const SCRIPTS: Record<string, { good: Sc; bad: Sc[]; alt?: Sc[] }> = {
  '01.1': {
    *good(b) { yield* b.route(1) },
    bad: [function* (b) { yield* b.go(2.85, 14.5); yield* b.go(2.85, 25) }, function* (b) { yield* b.go(2.85, 13); yield* b.go(2.85, 15.3, { run: true, keep: true }); b.inp.run = true; yield* b.jump(); yield* b.go(2.85, 25, { run: true }) }],
    alt: [function* (b) { yield* b.go(-2.85, 13); yield* b.go(-2.85, 26, { run: true }) }],
  },
  '01.2': {
    *good(b) { yield* b.go(0, 4.4); yield* b.wait(5.2); yield* b.route(3) },
    bad: [function* (b) { yield* b.go(0, 26) }, function* (b) { yield* b.go(0, 26, { run: true }) }],
    alt: [function* (b) { yield* b.go(0, 4.4); yield* b.go(0, 1); yield* b.wait(5); yield* b.go(0, 20) }],
  },
  '01.3': {
    *good(b) { yield* b.go(0, 7.6); yield* b.wait(0.8); yield* b.route(2) },
    bad: [function* (b) { yield* b.go(0, 29) }, function* (b) { yield* b.go(0, 29, { run: true }) }],
  },
  '02.1': {
    *good(b) { yield* b.go(1.9, 8); yield* b.go(1.9, 12); yield* b.wait(3.6); yield* b.route(2) },
    bad: [function* (b) { yield* b.go(0, 20) }, function* (b) { yield* b.go(0, 12.5); yield* b.wait(5) }],
    alt: [function* (b) { yield* b.go(1, 11.2); yield* b.go(1.9, 12); yield* b.wait(3); yield* b.go(0, 19) }],
  },
  '02.2': {
    *good(b) { yield* b.route(1, 2); yield* b.go(2.6, 9.6); b.look(1.85, 1.05, 9.45); yield* b.use(); yield* b.go(2.7, 10.5); yield* b.wait(3.4); yield* b.go(0, 10.5); yield* b.wait(3.2); yield* b.route(4) },
    bad: [function* (b) { yield* b.go(0.6, 9.7); b.look(1.85, 1.05, 9.45); yield* b.use(); b.look(0, 1.5, 12); yield* b.wait(4) }],
    alt: [function* (b) { yield* b.go(0.6, 9.7); b.look(1.85, 1.05, 9.45); yield* b.use(); yield* b.go(0, 7); yield* b.wait(4) }],
  },
  '02.3': {
    *good(b) { yield* b.go(1.3, 6); yield* b.go(0.7, 8.4); yield* b.go(0.7, 9.7); yield* b.go(1.8, 9.65); yield* b.wait(4.4); yield* b.route(3) },
    bad: [function* (b) { yield* b.go(0, 16) }, function* (b) { yield* b.go(0, 16, { run: true }) }, function* (b) { yield* b.go(0, 9.2); yield* b.jump(); yield* b.go(0, 16) }],
  },
  '03.1': {
    *good(b) { yield* b.route(4, 8); yield* b.wait(4); yield* b.route(8) },
    bad: [function* (b) { yield* b.go(5, 17); b.inp.mf = 1; yield* b.wait(9) }],
    alt: [function* (b) { yield* b.go(8.4, 17.5); yield* b.go(8.3, 18.7); yield* b.go(9.5, 19); yield* b.wait(6); yield* b.go(9.5, 24) }],
  },
  '03.2': {
    *good(b) { yield* b.go(-0.6, 5); yield* b.go(-0.6, 8.5); yield* b.wait(8); yield* b.route(4) },
    bad: [function* (b) { yield* b.go(6.5, 5); yield* b.go(6.5, 8.5); yield* b.go(18, 8.5); yield* b.wait(6) }, function* (b) { yield* b.go(5, 4); yield* b.wait(6); yield* b.go(6, 9) }],
    alt: [function* (b) { yield* b.go(-1.2, 4); yield* b.wait(8); b.look(-1.75, 1.3, 3.95); yield* b.use(); yield* b.wait(5); yield* b.go(-0.6, 5); yield* b.go(-0.6, 8.5); yield* b.wait(8); yield* b.go(13.4, 13) }],
  },
  '03.3': {
    *good(b) { yield* b.route(1, 4); yield* b.until(() => b.f > 15.5 && !!b.p.ground); yield* b.go(2.7, 19); b.inp.crouch = true; yield* b.go(2.7, 21.6); b.inp.crouch = false; yield* b.route(5) },
    bad: [function* (b) { yield* b.go(-4, 3); yield* b.go(-4, 7.6); yield* b.go(4.5, 8.5, { t: 5 }) }],
    alt: [function* (b) { yield* b.go(3.8, 3, { run: true }); yield* b.go(3.8, 7.6, { run: true }); yield* b.go(2.2, 7.6, { run: true, tol: 0.5 }); yield* b.until(() => b.f > 15.5 && !!b.p.ground) }],
  },
  '04.1': {
    *good(b) { yield* b.route(2) },
    bad: [function* (b) { yield* b.go(-1.85, 13); yield* b.go(-1.85, 27) }, function* (b) { yield* b.go(0, 13); yield* b.go(0, 27) }],
    alt: [function* (b) { yield* b.go(0.8, 13); b.inp.crouch = true; yield* b.go(0.8, 27); b.inp.crouch = false; yield* b.go(0, 30) }, function* (b) { yield* b.go(2.5, 13); yield* b.go(2.5, 27, { run: true }) }],
  },
  '04.2': {
    *good(b) { yield* b.route(1) },
    bad: [function* (b) { yield* b.go(2.12, 5); yield* b.go(2.12, 17) }, function* (b) { yield* b.go(-2.55, 5); yield* b.go(-2.55, 17, { run: true }) }],
    alt: [function* (b) { yield* b.go(2.12, 5.5); yield* b.go(2.12, 5.75); yield* b.go(2.12, 4); yield* b.wait(2.5); yield* b.route(1, 5) }],
  },
  '04.3': {
    *good(b) { yield* b.go(0, 7.5); yield* b.wait(0.9); yield* b.go(2.4, 10); yield* b.wait(0.5); yield* b.go(0, 13.6); yield* b.wait(3); yield* b.route(3) },
    bad: [function* (b) { yield* b.go(0, 8.4); yield* b.wait(5) }],
    alt: [function* (b) { yield* b.go(0, 13); yield* b.wait(2); yield* b.go(0, 9); yield* b.wait(1.2); yield* b.go(0, 13); yield* b.wait(3); yield* b.go(0, 17.5) }],
  },
  '05.1': {
    *good(b) { yield* b.route(1) },
    bad: [function* (b) { yield* b.go(0, 38) }, function* (b) { yield* b.go(0, 38, { run: true }) }],
    alt: [function* (b) { yield* b.go(-1, 30.4); yield* b.go(-1.9, 32); yield* b.go(-1.9, 37, { run: true }) }, function* (b) { yield* b.go(0, 30.4); b.inp.crouch = true; yield* b.go(1.6, 31.6); yield* b.go(1.6, 37) }],
  },
  '05.2': {
    *good(b) { yield* b.go(2.1, 5); yield* b.go(2.1, 7); b.look(0.6, 1.05, 7); yield* b.use(); yield* b.wait(3.6); yield* b.go(2.1, 8.6); yield* b.route(3) },
    bad: [function* (b) { yield* b.go(0.4, 5.8); b.look(0.6, 1.05, 7); yield* b.use(); yield* b.wait(3) }],
    alt: [function* (b) { yield* b.go(0.4, 5.8); b.look(0.6, 1.05, 7); yield* b.use(); b.inp.crouch = true; yield* b.wait(3.6); b.inp.crouch = false; yield* b.go(1.8, 5.8); yield* b.go(1.8, 8.6); yield* b.go(0, 9.4); yield* b.go(0, 22) }],
  },
  '05.3': {
    *good(b) { yield* b.go(2.4, 7.4); b.look(2.6, 1.1, 8.08); yield* b.use(); yield* b.go(3.3, 7.4, { run: true }); yield* b.go(7.9, 14.4, { run: true }); yield* b.go(7.9, 16.9); yield* b.wait(6.5); yield* b.route(5) },
    bad: [function* (b) { yield* b.go(0, 7.1); b.look(0, 1.05, 8.08); yield* b.use(); yield* b.wait(8) }],
    alt: [
      function* (b) { yield* b.go(2.4, 7.4); b.look(2.6, 1.1, 8.08); yield* b.use(); yield* b.go(-6, 7); yield* b.wait(10); yield* b.go(2.4, 7.4); b.look(2.6, 1.1, 8.08); yield* b.use() },
      function* (b) { yield* b.go(2.4, 7.4); b.look(2.6, 1.1, 8.08); yield* b.use(); yield* b.go(2.4, 2) },
    ],
  },
  '06.1': {
    *good(b) { yield* b.route(2, 6); yield* b.wait(5); yield* b.route(6) },
    bad: [function* (b) { yield* b.go(5, 17); yield* b.go(5, 24); yield* b.wait(5) }],
    alt: [function* (b) { yield* b.go(2, 18); yield* b.go(2, 24); yield* b.wait(6) }],
  },
  '06.2': {
    *good(b) {
      yield* b.go(1.6, 5); b.face(3.6, 5)
      yield* b.until(() => b.find('crate').some(q => Math.abs(q.f + 4.6 - (b.f - 0.6)) < 0.1)); yield* b.walk(1, 0, () => b.x > 3.5); b.inp.crouch = true; yield* b.until(() => b.f > 19.5); b.inp.crouch = false; yield* b.until(() => b.f > 21.5); yield* b.go(1, 24.5); yield* b.route(5)
    },
    bad: [function* (b) { yield* b.go(1.6, 5); yield* b.until(() => b.find('belt').some(q => Math.abs(q.f + 1.6 - (b.f - 1.2)) < 0.1)); yield* b.walk(1, 0, () => b.x > 3.5); b.inp.crouch = true; yield* b.wait(12) }],
  },
  '06.3': {
    *good(b) { const p = b.find('platform')[0]; yield* b.go(0, 7); b.rel = () => p.x; yield* b.route(2, 5); b.rel = () => 0; yield* b.walk(1, 0, () => b.y > 2.65); yield* b.until(() => p.x > 23.99, 15); yield* b.route(7) },
    bad: [function* (b) { yield* b.go(0, 14.5, { run: true }); yield* b.wait(6) }, function* (b) { yield* b.go(0, 7); yield* b.go(1, 12.2); yield* b.wait(8) }],
    alt: [function* (b) { yield* b.go(0, 7); yield* b.go(0, 4); yield* b.wait(16); const p = b.find("platform")[0]; if (p.x > 0.1) throw new Error("платформа не вернулась"); yield* b.go(0, 7) }],
  },
  '07.1': {
    *good(b) { yield* b.route(1, 5); b.look(1.25, 1.25, 24.3); yield* b.use(); yield* b.route(5) },
    bad: [function* (b) { yield* b.route(1, 5); b.look(1.25, 1.25, 24.3); yield* b.use(); yield* b.wait(7) }, function* (b) { yield* b.route(1, 5); b.look(1.25, 1.25, 24.3); yield* b.use(); yield* b.go(3.6, 24); yield* b.wait(7) }],
  },
  '07.2': {
    *good(b) { yield* b.go(0, 8); yield* b.wait(2); yield* b.go(0, 15.2); yield* b.wait(0.9); yield* b.route(2) },
    bad: [function* (b) { yield* b.go(0, 8); yield* b.wait(6) }],
    alt: [function* (b) { yield* b.go(0, 8); yield* b.wait(2); yield* b.go(0, 15.2, { run: true }); yield* b.wait(1.9); yield* b.go(0, 18, { run: true }) }],
  },
  '07.3': {
    *good(b) {
      yield* b.go(0, 11.2); b.inp.crouch = true; yield* b.wait(2); b.inp.crouch = false; yield* b.go(-2.1, 9.7); yield* b.go(-2.1, 11.2)
      yield* b.until(() => b.find('back')[2].solid && b.find('back')[2].cols[0].on && b.find('back')[2].y > 0.9); b.face(0, 11.2); yield* b.walk(1, 0, () => b.x > -1.62); b.inp.mf = 1; yield* b.jump(); b.inp.mf = 1; yield* b.until(() => b.x > -0.35); b.stop()
      yield* b.until(() => b.p.ground?.o.tag === 'back', 1); b.face(0, 12.7); yield* b.wait(0.05); b.inp.mf = 1; yield* b.jump(); b.inp.mf = 1; yield* b.until(() => b.y > 2.2 && !!b.p.ground, 2); b.stop(); yield* b.route(6)
    },
    bad: [function* (b) { yield* b.go(0, 11.2); yield* b.wait(8) }, function* (b) { yield* b.go(0, 11.8); yield* b.jump(); yield* b.go(0, 8); yield* b.wait(8) }],
  },
  '08.1': {
    *good(b) { yield* b.route(3, 5); const k = b.core.level.bodies.find(q => q.cols.some(c => c.o.kill === 'шкаф на колёсах'))!; yield* b.go(0, 34.7, { look: () => [0, 1.8, k.f] }); yield* b.route(6) },
    bad: [function* (b) { yield* b.route(3, 5); yield* b.go(0, 35) }, function* (b) { yield* b.route(3, 5); yield* b.go(0, 35, { run: true }) }],
    alt: [function* (b) { yield* b.route(3, 5); const k = b.core.level.bodies.find(q => q.cols.some(c => c.o.kill === 'шкаф на колёсах'))!; yield* b.go(0, 18.5); b.look(0, 1.8, k.f); yield* b.wait(2); if (k.f > b.f) throw new Error('шкаф проехал'); yield* b.go(0, 34.7, { look: () => [0, 1.8, k.f] }) }],
  },
  '08.2': {
    *good(b) { const side = () => [-12, 1.6, b.f] as [number, number, number], z = b.find('lift')[0]; yield* b.go(0, 5.2, { look: side }); yield* b.until(() => z.f < 7.41, 6); yield* b.go(0, 7.5, { look: side }); b.look(-12, 5, b.f); yield* b.until(() => z.y > 3.99); yield* b.route(4) },
    bad: [function* (b) { yield* b.go(0, 5.2, { look: () => [0, 1.2, 12] }); yield* b.wait(12) }],
  },
  '08.3': {
    *good(b) { yield* b.go(0, 17.6, { look: () => [0, 1.7, 19] }); yield* b.wait(0.4); yield* b.route(2) },
    bad: [function* (b) { yield* b.go(0, 8); for (let i = 0; i < 12; i++) { b.look(i % 2 ? 6 : -6, 1.7, b.f + 3); yield* b.wait(0.6) } }, function* (b) { b.inp.pitch = -1.4; b.inp.mf = 1; b.inp.run = true; yield* b.wait(6) }],
    alt: [function* (b) { yield* b.go(0, 7.3); yield* b.go(0, 4, { run: true }); b.look(0, 0, 0); yield* b.wait(5); yield* b.go(0, 17.6, { look: () => [0, 1.7, 19] }); yield* b.wait(1.2); yield* b.go(0, 20) }],
  },
  '09.1': {
    *good(b) { yield* b.go(0, 17.5); yield* b.wait(2.6); yield* b.route(2) },
    bad: [function* (b) { yield* b.go(0, 23.5, { run: true }); yield* b.wait(3) }, function* (b) { yield* b.go(0, 16.5); yield* b.go(0, 9, { run: true }); yield* b.go(4, 13) }],
    alt: [function* (b) { yield* b.go(-0.7, 16.9); yield* b.wait(3) }, function* (b) { yield* b.go(0.7, 18.1); yield* b.wait(3) }],
  },
  '09.2': {
    *good(b) { yield* b.go(3.4, 4.8); b.look(2.45, 1.15, 5.2); yield* b.use(); yield* b.wait(2.2); yield* b.go(3.4, 27.2); yield* b.until(() => b.y < 0.1); yield* b.go(3.4, 28.9); yield* b.route(3) },
    bad: [function* (b) { yield* b.go(1.8, 5); b.look(2.45, 1.15, 5.2); yield* b.use(); yield* b.wait(0.5); yield* b.go(0, 26) }, function* (b) { yield* b.go(0, 5); yield* b.go(0, 27) }],
    alt: [function* (b) { yield* b.go(1.6, 4.4); b.look(2.45, 1.15, 5.2); yield* b.use(); yield* b.wait(9); yield* b.go(3.4, 4.6); b.look(2.45, 1.15, 5.2); yield* b.use(); yield* b.wait(3); if (b.y < 3) throw new Error('мост не поднялся второй раз') }],
  },
  '09.3': {
    *good(b) { const t = b.core.level.bodies.find(q => q.x === 0 && Math.abs(q.f - 6.4) < 0.01)!; yield* b.go(0, 6.4); while (t.f < 26.3) { if (b.f < t.f - 0.2) { b.face(0, b.f + 5); b.inp.mf = 1 } else b.stop(); yield } b.stop(); yield* b.go(0.6, 28); yield* b.go(1, 29.6); b.look(1.75, 1.1, 30); yield* b.use(); yield* b.wait(1.4); yield* b.route(3) },
    bad: [function* (b) { yield* b.go(0, 32, { run: true }) }, function* (b) { yield* b.go(0, 32) }],
    alt: [function* (b) { const t = b.core.level.bodies.find(q => q.x === 0 && Math.abs(q.f - 6.4) < 0.01)!; yield* b.go(0, 5); yield* b.until(() => t.f > 26, 20); yield* b.until(() => t.f < 6.5, 12) }],
  },
  '10.1': {
    *good(b) { yield* b.go(2.85, 14.6); yield* b.walk(0, 1, () => b.y > 1.9 && !!b.p.ground); yield* b.route(5) },
    bad: [function* (b) { yield* b.go(-2.85, 13); yield* b.go(-2.85, 26) }],
    alt: [function* (b) { yield* b.go(1.8, 13); yield* b.walk(0, 1, () => b.y > 1.9 && !!b.p.ground) }, function* (b) { yield* b.go(3.8, 13); b.inp.run = true; b.face(3.8, 30); b.inp.mf = 1; yield* b.until(() => b.y > 1.9 && !!b.p.ground) }],
  },
  '10.2': {
    *good(b) { yield* b.go(0, 4.4); yield* b.wait(3.2); b.inp.crouch = true; yield* b.go(0, 9.4); b.inp.crouch = false; yield* b.wait(5); yield* b.go(0, 28.6); yield* b.route(4) },
    bad: [function* (b) { yield* b.go(0, 4.4); yield* b.wait(12) }, function* (b) { yield* b.go(0, 26) }],
  },
  '10.3': {
    *good(b) {
      yield* b.go(0, 17); yield* b.go(-13, 18.5); yield* b.go(3, 18.5, { run: true }); yield* b.wait(1.5); yield* b.go(17.8, 18.5); yield* b.go(17.8, 19.8); b.look(18, 1.3, 20.5); yield* b.use()
      yield* b.go(19.8, 18.1); b.look(20.9, 2, 18.1); yield* b.use()
    },
    bad: [function* (b) { yield* b.go(0, 17); yield* b.go(3, 18.6, { run: true }); yield* b.wait(5) }],
    alt: [
      function* (b) { yield* b.go(0, 17); yield* b.go(-13, 18.5); yield* b.go(0, 18.5); yield* b.wait(1.5); yield* b.go(-13, 18.5); yield* b.go(2, 18.5, { run: true }); yield* b.wait(2); yield* b.go(8, 18.5) },
      function* (b) { yield* b.go(0, 17); yield* b.go(3, 18.6); yield* b.wait(1.6); yield* b.go(-3, 18.5, { run: true }); yield* b.wait(2) },
    ],
  },
}
