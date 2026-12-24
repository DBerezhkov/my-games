/** Короткий отчёт по комнатам от и до: npx vite-node tests/check.ts 101 125 [доля/всего]. То же, что rooms.test и cheese.test, но печатает только первую беду */
import { ROOMS, ROOM_DEFS } from '../src/rooms'
import { playRoom, run, toExit } from './lang'
const [a, b, part = '0/1'] = process.argv.slice(2), [p, of] = part.split('/').map(Number)
for (let n = +a; n <= +b; n++) {
  if (n % of !== p) continue
  const d = ROOM_DEFS[n - 1], out: string[] = []; if (!d) break
  const at = (q: ReturnType<typeof playRoom>) => `(${q.b.x.toFixed(1)}, ${q.b.y.toFixed(1)}, ${q.b.f.toFixed(1)}) t=${q.time.toFixed(2)}`
  const all = playRoom(ROOMS, n, function* (o) { for (const s of d.steps) yield* run(o, s[1]); yield* run(o, toExit(o)); yield* o.wait(0.3) }); let live = d.steps.length
  if (!all.out) { live = 0; let k = 0; for (; k < d.steps.length; k++) { const q = playRoom(ROOMS, n, function* (o) { for (const s of d.steps.slice(0, k + 1)) yield* run(o, s[1]) }); if (q.b.deaths.length || q.err) break } live = k; out.push(`ВЕРНЫЙ шаг ${k + 1} [${d.steps[k]?.[1] ?? 'к выходу'}]: ${all.b.deaths[0] ?? (all.err || 'не вышел')} ${at(all)}`) }
  d.steps.slice(0, live + 1).forEach((s, k) => { const q = playRoom(ROOMS, n, function* (o) { for (const c of d.steps.slice(0, k)) yield* run(o, c[1]); yield* run(o, s[0] || toExit(o)); yield* o.wait(1.5) }), want = q.whys[s[2] ?? k]; if (q.b.deaths[0] !== want) out.push(`новичок ${k + 1} [${s[0]}]: ждали «${want}», вышло «${q.b.deaths[0] ?? (q.out ? 'ВЫШЕЛ' : 'жив ' + q.err)}» ${at(q)}`) })
  const used = new Set(d.steps.map((s, k) => s[2] ?? k)); all.whys.forEach((w, k) => { if (!used.has(k)) out.push('без проверки: ' + w) })
  for (const [why, f0, f1] of all.b.core.level.def.n === n || true ? (all.b.core.load(n, 0, true), all.b.core.level.scenes[0].hops) : []) {
    const q = playRoom(ROOMS, n, function* (o) { const g = (function* () { for (const s of d.steps) yield* run(o, s[1]); yield* run(o, toExit(o)) })(); let i = -1; for (;;) { if (g.next().done) return; if (i < 0 && o.f > f0 + 0.15 && o.f < f1 && o.p.ground) i = 0; if (i >= 0 && i < 6) { o.inp.jump = i > 1; o.inp.crouch = false; i++ } yield } })
    if (q.b.deaths[0] !== why) out.push(`прыжок: ждали «${why}», вышло «${q.b.deaths[0] ?? 'жив'}» ${at(q)}`)
  }
  const W = (d.o.W ?? 2.5) - 0.4, L = d.o.L ?? 14, w: string[] = []
  for (const x of [-W, -W / 2, 0, W / 2, W]) for (const [mode, sprint, hop] of [['шаг', false, 0], ['бег', true, 0], ['бегпр', true, 1], ['бегпр2', true, 2], ['шагпр', false, 1]] as const) {
    const q = playRoom(ROOMS, n, function* (o) { let t = 0; const g = (function* () { yield* o.go(x, 0.5, { run: sprint, t: 4 }); yield* o.go(x, L - 0.6, { run: sprint, t: 9 }); yield* run(o, toExit(o)) })(); for (;;) { if (g.next().done) return; if (hop) { const k = (t++ + (hop === 2 ? 50 : 0)) % 100; o.inp.jump = k < 4 && o.f > 0.3 } yield } }, 20)
    if (q.out) w.push(`${x.toFixed(1)} ${mode}`)
  }
  if (w.length) out.push('ВСЛЕПУЮ: ' + w.join(', '))
  if (out.length) console.log(`${n} ${d.name}\n   ` + out.join('\n   '))
}
