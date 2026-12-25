import { expect, it } from 'vitest'
import { ROOMS, ROOM_DEFS } from '../src/rooms'
import { playRoom, toExit, run } from './lang'
const [p, of] = (process.env.PART ?? '0/1').split('/').map(Number)
// первые три комнаты учат прыгать, поэтому прыжком насквозь их пройти можно, а просто шагом или бегом нельзя
ROOM_DEFS.forEach((d, i) => {
  if (i % of !== p) return
  it(`${i + 1} ${d.name}: вслепую не проскочить`, () => {
  const W = (d.o.W ?? 2.5) - 0.4, L = d.o.L ?? 14, wins: string[] = []
  for (const [xn, x] of [['слева', -W], ['левее', -W / 2], ['прямо', 0], ['правее', W / 2], ['справа', W]] as const) for (const [mode, sprint, hop] of [['шагом', false, 0], ['бегом', true, 0], ['бегом прыжками', true, 1], ['бегом прыжками позже', true, 2], ['шагом прыжками', false, 1]] as const) {
    const q = playRoom(ROOMS, i + 1, function* (b) {
      let t = 0; const inner = (function* () { yield* b.go(x, 0.5, { run: sprint, t: 4 }); yield* b.go(x, L - 0.6, { run: sprint, t: 9 }); yield* run(b, toExit(b)) })()
      for (;;) { const r = inner.next(); if (r.done) return; if (hop) { const k = (t++ + (hop === 2 ? 50 : 0)) % 100; b.inp.jump = k < 4 && b.f > 0.3 } yield }
    }, 20)
    if (q.out && !(i < 3 && hop)) wins.push(`${xn} ${mode} ${q.time.toFixed(1)}с`)
  }
  expect(wins).toEqual([])
  }, 60000)
})
