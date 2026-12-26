import { describe, expect, it } from 'vitest'
import { Bot } from './bot'
import type { End } from '../src/sim/text'
/** Каждая концовка пройдена ботом с начала до конца через step() и act(). Подряд несколько зёрен: осторожному положено проходить, но не всегда */
const run = (goal: End, seeds: number[]) => { for (const s of seeds) { const b = new Bot(s, 'norm', goal, true); if (b.play() === goal) return b } return null }
describe('концовки', () => {
  for (const e of ['car', 'candles', 'father', 'free'] as End[]) it(e, () => { const b = run(e, [31, 62, 93, 124]); expect(b?.g.end).toBe(e); expect(b!.g.time).toBeGreaterThan(240) }, 90000)
  it('stay: напролом без головы', () => { const b = new Bot(5, 'norm', 'car', false); expect(b.play()).toBe('stay') }, 60000)
})
