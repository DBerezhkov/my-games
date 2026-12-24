import { describe, expect, it } from 'vitest'
import { good, play } from './bot'
import { SCRIPTS } from './scripts'
import { LEVELS } from '../src/levels'

const only = process.env.SCENE
for (const L of LEVELS) for (const [i, d] of L.scenes.entries()) {
  if (only && !d.id.startsWith(only)) continue
  const s = SCRIPTS[d.id]
  describe(`${d.id} ${d.title}`, () => {
    it('верный путь', () => {
      const b = good(d.id, s.good)
      expect(b.deaths).toEqual([])
      if (i < 2) expect(b.core.cp).toBe(i + 1); else expect(b.won || b.core.level.def.n === L.n + 1 || L.n === LEVELS.length).toBe(true)
    })
    s.bad.forEach((q, k) => it(`ошибка ${k + 1}`, () => { const b = play(d.id, q); expect(b.deaths.length).toBe(1); console.log(d.id, 'гибель:', b.deaths[0]) }))
    s.alt?.forEach((q, k) => it(`другой исход ${k + 1}`, () => { expect(play(d.id, q).deaths).toEqual([]) }))
  })
}
