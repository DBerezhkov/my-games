import { expect, it } from 'vitest'
import { Core } from '../src/core/core'
import { ROOMS, ROOM_DEFS } from '../src/rooms'
import { Bot } from './bot'
import { run, toExit } from './lang'
it('все двести комнат подряд одним заходом, без гибелей', () => {
  expect(ROOMS.length).toBe(200); expect(new Set(ROOM_DEFS.map(d => d.name)).size).toBe(200)
  const b = new Bot('01.1'), errs: string[] = []; b.core = new Core(ROOMS); b.core.onDeath = w => b.deaths.push(w); b.core.load(1); let rebuild = 0
  for (let i = 0; i < 200; i++) {
    const L = b.core.level; b.stop(); b.inp.yaw = 0; b.inp.pitch = 0; b.inp.crouch = false; b.inp.jump = false
    const g = (function* () { for (const s of ROOM_DEFS[i].steps) yield* run(b, s[1]); yield* run(b, toExit(b)); yield* b.wait(0.3) })()
    try { for (let t = 0; t < 70 * 120 && b.core.level === L && !b.core.won; t++) { if (g.next().done) break; b.core.tick(b.inp) } } catch (e) { errs.push(String(e)) }
    if (i < 199 && b.core.level === L || b.deaths.length) { errs.push(`${i + 1}: ${b.deaths[0] ?? 'не вышел'}`); b.deaths.length = 0; if (i < 199) b.core.load(i + 2) }
    const t0 = performance.now(); if (!b.core.won) b.core.respawn(); rebuild = Math.max(rebuild, performance.now() - t0)
  }
  expect(errs).toEqual([]); expect(b.core.won).toBe(true)
  const s = b.core.save.stats; console.log(`время ${(s.time / 60).toFixed(1)} мин, самая долгая пересборка ${rebuild.toFixed(0)} мс, ловушек ${ROOM_DEFS.reduce((a, d) => a + d.steps.length, 0)}`)
}, 600000)
