import { expect, it, vi } from 'vitest'
import { Core } from '../src/core/core'
import { ROOM_DEFS, ROOMS } from '../src/rooms'
import { Replay } from '../src/replay'
import { Tape } from '../src/tape'
import { heading, Talk } from '../src/talk'
import { Bot } from './bot'
import { run, toExit } from './lang'
vi.setConfig({ testTimeout: 120000 })
const [part, of] = (process.env.PART ?? '0/1').split('/').map(Number)
it('повтор: удачный дубль сыгран по нажатиям и доходит до двери в каждой комнате', () => {
  const bad: string[] = []
  ROOM_DEFS.forEach((d, i) => {
    if (i % of !== part) return
    const b = new Bot('01.1'), n = i + 1; b.core = new Core(ROOMS); let tape = new Tape(n), pass = false; b.core.onDeath = w => tape.died(w); b.core.onPass = () => { pass = true }; b.core.onLevel = l => { if (l.def.n === n && !pass) tape.begin(b.core) }
    const tick = () => { const live = !b.core.dying, k = { ...b.inp, mx: Math.round(b.inp.mx), mf: Math.round(b.inp.mf) }; if (live) tape.key(k); b.core.tick(k); if (live && !pass && !b.core.dying) tape.spot(b.core) }
    b.core.load(n); b.stop(); b.inp.yaw = 0; b.inp.mf = 1; for (let k = 0; k < 40; k++) tick(); b.core.die('тест'); while (b.core.dying > 0) tick(); b.stop(); b.inp.yaw = 0
    const g = (function* () { for (const s of d.steps) yield* run(b, s[1]); yield* run(b, toExit(b)); yield* b.wait(0.5) })(); for (let k = 0; k < 8400 && !pass; k++) { if (g.next().done) break; tick() }
    if (!pass) { bad.push(`${n}: бот не дошёл`); return }
    const died: string[] = [], r = new Replay(tape, ROOMS, b.core.sound, () => {}); r.core.onDeath = w => died.push(w); while (!r.done && r.t < tape.ticks) r.step()
    if (!r.done || died.length) bad.push(`${n}: ${died[0] ?? 'не дошёл'} на ${r.t} из ${tape.ticks}`); r.tick(0.01); if (tape.takes.length !== 2 || tape.takes[0].why !== 'тест' || r.alive < 1) bad.push(`${n}: попытки ${tape.takes.length}`); r.dispose()
  }); expect(bad).toEqual([])
})
it('знакомая ловушка: рестарт быстрый, новая гибнет целиком', () => {
  if (part) return
  const c = new Core(ROOMS), time = (why: string) => { c.load(5); c.die(why); let t = 0; while (c.dying > 0) { c.tick(new Bot('01.1').inp); t++ } return t / 120 }
  const a = time('раз'), b = time('раз'), d = time('два'); expect(a).toBeGreaterThan(0.7); expect(b).toBeLessThan(0.5); expect(d).toBeGreaterThan(0.7)
})
it('ведущий: молчит между поводами, подряд не повторяется', () => {
  if (part) return
  let now = 0; const t = new Talk(() => now += 30), s = Array.from({ length: 40 }, (_, i) => t.death(9, 'л' + i, i + 1, i + 200)).filter(l => !!l).map(l => l.id); expect(s.length).toBeGreaterThan(5); expect(s.length).toBeLessThan(12); expect(new Set(s).size).toBe(s.length)
  const q = new Talk(() => now += 30); expect(q.death(9, 'а', 1, 5)).toBeNull(); q.death(9, 'а', 2, 6); expect(q.death(9, 'а', 3, 7)!.text).toContain('Та же самая'); expect(q.enter(40)!.id).toBe('bossin-1'); expect(q.enter(5)).toBeNull(); expect(heading(21)).toContain('Глава 2'); expect(heading(40)).toContain('босс')
})
