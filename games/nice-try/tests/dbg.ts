import { Bot } from './bot'
import { SCRIPTS } from './scripts'
// npx vite-node tests/dbg.ts 03.3 alt 0 0.25 - печатает положение бота
const [id, kind, k, dt] = process.argv.slice(2), S = SCRIPTS[id], b = new Bot(id)
const g = (kind === 'good' ? S.good : (S as never as Record<string, typeof S.bad>)[kind][+k])(b), every = Math.round(+(dt ?? 0.5) * 120)
for (let i = 0; i < 90 * 120; i++) {
  let d = false; try { d = !!g.next().done } catch (e) { console.log(String(e)); d = true }
  b.core.tick(b.inp)
  if (i % every === 0 || d || b.deaths.length) console.log((i / 120).toFixed(2), b.s.def.id, b.x.toFixed(2), b.y.toFixed(2), b.f.toFixed(2), 'v', b.p.vel.toArray().map(v => v.toFixed(1)).join(','), b.p.ground?.o.tag ?? (b.p.ground ? 'пол' : 'воздух'), b.deaths.join())
  if (d || b.deaths.length) break
}
