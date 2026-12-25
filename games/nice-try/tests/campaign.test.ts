import { describe, expect, it } from 'vitest'
import { Bot, G, good, routeLength } from './bot'
import { SCRIPTS } from './scripts'
import { HINTS } from '../src/levels/hints'
import { LEVELS } from '../src/levels'
import { newSave, Core } from '../src/core/core'
import { noInput } from '../src/core/player'

/** повороты от лифта до первой точки возврата */
const PRE: Record<number, [number, number][]> = { 3: [[0, 8], [5, 8]], 6: [[0, 14]], 8: [[0, 8]] }
/** Вся кампания одним проходом: от первого лифта до таблички, без телепортов и без смертей. */
function* whole(b: Bot): G {
  for (const L of LEVELS) for (const [i, d] of L.scenes.entries()) {
    const lvl = b.core.level; b.i = i
    if (i === 0) { yield* b.wait(1.6); for (const [x, f] of PRE[L.n] ?? []) yield* b.go(x, f, { tol: 0.25 }); yield* b.go(d.cp.x, d.cp.f) }
    b.p.jumpHeld = false
    yield* SCRIPTS[d.id].good(b)
    b.legs.push(b.p.walked)
    if (b.won) return
    const n = L.scenes[i + 1]
    if (n) { b.i = i + 1; if (d.id !== '01.1' && d.id !== '10.1') yield* b.go(n.cp.x, n.cp.f, { tol: 0.4 }); else { yield* b.go(0, 0); yield* b.until(() => b.core.cp === i + 1 && !!b.p.ground); yield* b.go(n.cp.x, n.cp.f, { tol: 0.4 }) } yield* b.until(() => b.core.cp === i + 1) }
    else if (b.core.level === lvl) { b.i = 0; const e = L.end; yield* b.go((e[0] + e[1]) / 2, (e[2] + e[3]) / 2, { tol: 0.3 }); yield* b.until(() => b.core.level !== lvl, 3) }
  }
}
describe('кампания', () => {
  it('проходится от лифта до проходной без единой гибели', () => {
    const b = new Bot('01.1', true), g = whole(b); const at: number[] = [0]; let n = 1, i = 0
    for (; i < 3600 * 120; i++) { if (g.next().done) break; b.core.tick(b.inp); if (b.deaths.length) throw new Error(`гибель ${b.deaths[0]} в ${b.s.def.id}`); if (b.core.level.def.n !== n) { n = b.core.level.def.n; at.push(b.p.walked) } }
    at.push(b.p.walked)
    expect(b.won).toBe(true); expect(b.core.save.won).toBe(true); expect(b.core.save.stats.deaths).toBe(0)
    LEVELS.forEach((L, k) => console.log(`этаж ${L.n}: по ломаной ${L.scenes.map(s => routeLength(s.route).toFixed(1)).join(' + ')} = ${L.scenes.reduce((a, s) => a + routeLength(s.route), 0).toFixed(0)} м, ногами ${(at[k + 1] - at[k]).toFixed(0)} м`))
    console.log(`всего ногами ${b.p.walked.toFixed(0)} м за ${(i / 120 / 60).toFixed(1)} мин`)
  })
})
describe('повторы и возврат', () => {
  it('десять гибелей подряд дают одинаковый исход и чистый уровень', () => {
    for (const id of ['01.2', '03.2', '06.2', '09.2']) {
      const b = new Bot(id), n = b.core.level.bodies.length, times: number[] = []
      for (let k = 0; k < 10; k++) { const g = SCRIPTS[id].bad[0](b); const t0 = b.core.level.time; let t = 0; while (b.deaths.length === k) { if (g.next().done) break; b.core.tick(b.inp); t = b.core.level.time - t0 } expect(b.deaths.length).toBe(k + 1); times.push(t); b.inp = noInput(); while (b.core.dying > 0) b.core.tick(b.inp); b.inp.yaw = b.p.yaw; for (let q = 0; q < 2; q++) b.core.tick(b.inp); expect(b.core.dying).toBe(0); expect(b.core.level.bodies.length).toBe(n) }
      expect(Math.max(...times) - Math.min(...times)).toBeLessThan(0.05)
      expect(b.core.save.stats.deaths).toBe(10)
    }
  })
  it('управление возвращается быстрее секунды, R смертью не считается', () => {
    const b = new Bot('01.2'); const g = SCRIPTS['01.2'].bad[0](b); while (!b.deaths.length) { g.next(); b.core.tick(b.inp) }
    let t = 0; while (b.core.dying > 0) { b.core.tick(noInput()); t++ } expect(t / 120).toBeLessThan(1.25)
    b.core.respawn(); expect(b.core.save.stats.deaths).toBe(1)
  })
  it('на любой точке можно стоять сколько угодно', () => {
    for (const L of LEVELS) for (const d of L.scenes) { const b = new Bot(d.id); for (let i = 0; i < 25 * 120; i++) b.core.tick(b.inp); expect(b.deaths, d.id).toEqual([]) }
  })
  it('картинка каждой сцены обновляется без ошибок, геометрия конечная', () => {
    for (const L of LEVELS) for (const d of L.scenes) { const b = new Bot(d.id); for (let i = 0; i < 240; i++) { b.core.tick(b.inp); if (i % 2) { b.core.level.render(0.5); b.core.level.frames.forEach(f => f(1 / 60)) } } b.core.level.root.updateMatrixWorld(true); b.core.level.root.traverse(o => { if (!o.matrixWorld.elements.every(Number.isFinite)) throw new Error(d.id + ' ' + o.type) }) }
  })
  it('у каждой сцены есть показ улики', () => { for (const L of LEVELS) for (const d of L.scenes) expect(HINTS[d.id], d.id).toBeTruthy() })
  it('этаж загружается из сохранения', () => {
    const s = newSave(); s.level = 7; s.cp = 2; const c = new Core(LEVELS, s); c.load(s.level, s.cp, true)
    expect(c.level.scenes.map(q => q.done)).toEqual([true, true, false]); for (let i = 0; i < 60; i++) c.tick(noInput()); expect(c.player.ground).toBeTruthy()
  })
})
describe('управление', () => {
  it('прыжок около метра, приседание не встаёт под низким сводом', () => {
    const b = new Bot('01.1'); for (let i = 0; i < 30; i++) b.core.tick(b.inp)
    let top = 0; b.inp.jump = true; for (let i = 0; i < 100; i++) { b.core.tick(b.inp); top = Math.max(top, b.y) } expect(top).toBeGreaterThan(0.95); expect(top).toBeLessThan(1.08)
    const c = good('03.3', function* (q) { yield* q.route(1, 4); yield* q.until(() => q.f > 15.5 && !!q.p.ground); yield* q.go(2.7, 19); q.inp.crouch = true; yield* q.go(2.7, 20.4); q.inp.crouch = false; yield* q.wait(0.5); if (!q.p.crouch) throw new Error('встал в трубе'); yield* q.go(2.7, 22); yield* q.wait(0.2); if (q.p.crouch) throw new Error('не встал'); yield* q.route(5) }); expect(c.deaths).toEqual([])
  })
})
