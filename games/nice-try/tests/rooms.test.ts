import { expect, it } from 'vitest'
import { run, playRoom, toExit } from './lang'
import { ROOMS, ROOM_DEFS } from '../src/rooms'
const [part, of] = (process.env.PART ?? '0/1').split('/').map(Number)
ROOM_DEFS.forEach((d, i) => {
  if (i % of !== part) return
  it(`${i + 1} ${d.name}`, () => {
    const bad: string[] = []
    const all = playRoom(ROOMS, i + 1, function* (b) { for (const s of d.steps) yield* run(b, s[1]); yield* run(b, toExit(b)); yield* b.wait(0.3) })
    if (!all.out) bad.push(`верный путь: ${all.b.deaths[0] ?? (all.err || 'не вышел')} (${all.b.x.toFixed(1)}, ${all.b.y.toFixed(1)}, ${all.b.f.toFixed(1)}) t=${all.time.toFixed(1)}`)
    d.steps.forEach((s, k) => {
      const q = playRoom(ROOMS, i + 1, function* (b) { for (const p of d.steps.slice(0, k)) yield* run(b, p[1]); yield* run(b, s[0] || toExit(b)); yield* b.wait(1.5) }), want = q.whys[s[2] ?? k]
      if (q.b.deaths[0] !== want) bad.push(`шаг ${k + 1}: ждали «${want}», вышло «${q.b.deaths[0] ?? (q.out ? 'ВЫШЕЛ' : 'жив ' + q.err)}» (${q.b.x.toFixed(1)}, ${q.b.y.toFixed(1)}, ${q.b.f.toFixed(1)}) t=${q.time.toFixed(1)}`)
    })
    all.b.core.load(i + 1, 0, true)
    for (const [why, f0, f1] of all.b.core.level.scenes[0].hops) { // тот же верный путь, но с одним лишним прыжком
      const q = playRoom(ROOMS, i + 1, function* (b) { const g = (function* () { for (const s of d.steps) yield* run(b, s[1]); yield* run(b, toExit(b)) })(); let n = -1; for (;;) { if (g.next().done) return; if (n < 0 && b.f > f0 + 0.15 && b.f < f1 && b.p.ground) n = 0; if (n >= 0 && n < 6) { b.inp.jump = n > 1; b.inp.crouch = false; n++ } yield } })
      if (q.b.deaths[0] !== why) bad.push(`прыжок: ждали «${why}», вышло «${q.b.deaths[0] ?? 'жив'}» (${q.b.f.toFixed(1)})`)
    }
    const used = new Set(d.steps.map((s, k) => s[2] ?? k)); all.whys.forEach((w, k) => { if (!used.has(k)) bad.push('ловушка без проверки: ' + w) })
    expect(bad).toEqual([])
  })
})
