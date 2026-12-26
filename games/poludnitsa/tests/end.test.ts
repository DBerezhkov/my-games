/** Все концовки обеих сложностей пройдены настоящими step(), act() и answer(). Бот вещей заранее не знает и ищет обыском */
import { expect, it } from 'vitest'
import { ENDS } from '../src/sim/text'
import type { Diff } from '../src/sim/kit'
import { type Plan, run } from './bot'
const WANT: [Plan, keyof typeof ENDS][] = [['sold', 'sold'], ['tale', 'tale'], ['reap', 'reap'], ['keeper', 'keeper']]
for (const d of ['norm', 'hard'] as Diff[]) for (const [plan, end] of WANT) it(`${d}: ${ENDS[end].name}`, () => { let got = ''; for (let s = 0; s < 14 && got !== end; s++) { const b = run(s, d, plan); got = String(b.g.end); if (got === end) { expect(b.g.time / 60).toBeGreaterThan(9); expect(b.g.time / 60).toBeLessThan(32) } } expect(got).toBe(end) }, 600000)
it('глупый игрок не доживает', () => { for (const d of ['norm', 'hard'] as Diff[]) for (let s = 0; s < 3; s++) expect(run(s, d, 'sold', false).g.end).toBe('noon') }, 600000)
