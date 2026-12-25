/** Подбор шага: npx vite-node tests/try.ts номер шаг "шаблон с ?" от до через. Печатает, при каких ? бот жив к концу шага. Дальше шаг перебора и хвост: что бот делает после */
import { ROOMS, ROOM_DEFS } from '../src/rooms'
import { playRoom, run } from './lang'
const [n, k, tpl, a = '0', b = '0', st = '1', tail = ''] = process.argv.slice(2), d = ROOM_DEFS[+n - 1]
let run0: [string, string, string] | null = null; const say = () => { if (run0) console.log(`${run0[0]}..${run0[1]}  ${run0[2]}`) }
for (let v = +a; v <= +b + 1e-9; v += +st) {
  const src = tpl.replace(/\?/g, v.toFixed(2)), q = playRoom(ROOMS, +n, function* (o) { for (const p of d.steps.slice(0, +k - 1)) yield* run(o, p[1]); yield* run(o, src); if (tail) yield* run(o, tail) })
  const r = q.out ? 'ВЫШЕЛ' : q.b.deaths[0] ?? 'ЖИВ ' + q.err; if (run0 && run0[2] === r) run0[1] = v.toFixed(2); else { say(); run0 = [v.toFixed(2), v.toFixed(2), r] }
}
say()
