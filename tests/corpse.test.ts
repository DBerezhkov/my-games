import { expect, it } from 'vitest'
import { ROOM_DEFS, ROOMS } from '../src/rooms'
import { Core } from '../src/core/core'
import { Bot } from './bot'
import { run, toExit } from './lang'
/** гибель новичка на каждом шаге: что стало с телом */
function die(n: number, k: number) {
  const b = new Bot('01.1'); b.core = new Core(ROOMS); let dead = false, splats = 0; b.core.onDeath = () => { dead = true }; b.core.onSplat = () => { splats++ }; b.core.load(n); b.inp.yaw = 0
  const d = ROOM_DEFS[n - 1], g = (function* () { for (const p of d.steps.slice(0, k)) yield* run(b, p[1]); yield* run(b, d.steps[k][0] || toExit(b)); yield* b.wait(1.5) })()
  for (let i = 0; i < 8400 && !dead; i++) { if (g.next().done) break; b.core.tick(b.inp) }
  const p = b.p, a = p.pos.clone(); let t = 0, flat = false, low = p.h, jump = 0; const r = b.core.respawns
  while (b.core.dying > 0 && b.core.respawns === r) { const q = p.pos.clone(); b.core.tick(b.inp); if (b.core.respawns !== r) break; t++; jump = Math.max(jump, p.pos.distanceTo(q)); flat ||= p.flat; low = Math.min(low, p.h); a.setY(a.y); if (![p.pos.x, p.pos.y, p.pos.z, p.eye, p.h].every(Number.isFinite)) throw new Error('NaN'); last.copy(p.pos) }
  return { dead, t: t / 120, flat, low, jump, dx: last.x - a.x, dz: last.z - a.z, x: last.x, y: last.y, y0: a.y, splats, W: d.o.W ?? 2.5, why: b.core.cause }
}
const last = new Bot('01.1').p.pos.clone()
const [part, of] = (process.env.PART ?? '0/1').split('/').map(Number)
it('каждая гибель: тело не вылетает из комнаты, не висит, ждать недолго', () => {
  const bad: string[] = [], c = { all: 0, flat: 0, pushed: 0, bottom: 0, splats: 0 }; let max = 0
  ROOM_DEFS.forEach((d, i) => i % of === part && d.steps.forEach((_, k) => {
    const q = die(i + 1, k), id = `${i + 1}/${k + 1} ${q.why}`; if (!q.dead) { bad.push(id + ' жив'); return }
    c.all++; if (q.flat) c.flat++; if (Math.hypot(q.dx, q.dz) > 0.7) c.pushed++; if (q.y < -6) c.bottom++; if (q.splats) c.splats++; max = Math.max(max, q.t)
    if (Math.abs(q.x) > q.W + 1.4 || q.y < -7.3) bad.push(`${id}: вылетело x ${q.x.toFixed(2)} y ${q.y.toFixed(2)}`)
    if (q.t > 1.25) bad.push(`${id}: ждать ${q.t.toFixed(2)}`); if (q.jump > 0.9) bad.push(`${id}: рывок ${q.jump.toFixed(2)}`)
  }))
  console.log(c, 'дольше всего', max.toFixed(2)); expect(bad).toEqual([])
}, 300000)
