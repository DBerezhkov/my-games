import { Core } from '../src/core/core'
import { LevelDef } from '../src/core/level'
import { Bot, G } from './bot'
/** Команды бота: g идти, r бежать, c красться, j прыжок шагом, J прыжок бегом, w ждать, k сидеть, h прыгнуть на месте, u x y f нажать, l x y f смотреть, s x f lx ly lf идти, глядя в точку, S то же бегом, G давить к цели t секунд */
export function* run(b: Bot, src: string): G {
  for (const c of src.split(';').map(q => q.trim()).filter(Boolean)) {
    const [op, ...a] = c.split(/\s+/), n = a.map(Number)
    if (n.some(Number.isNaN)) throw new Error('команда ' + c)
    if (op === 'g') yield* b.go(n[0], n[1], { t: 12 })
    else if (op === 'r') yield* b.go(n[0], n[1], { run: true, t: 12, tol: 0.15 })
    else if (op === 'c') { b.inp.crouch = true; yield* b.go(n[0], n[1], { t: 20 }); b.inp.crouch = false }
    else if (op === 'j' || op === 'J') { b.face(n[0], n[1]); b.inp.mf = b.p.mod.inv ? -1 : 1; b.inp.mx = 0; b.inp.run = op === 'J'; b.inp.jump = false; if (b.p.jumpHeld) yield; b.inp.jump = true; yield; yield; b.inp.jump = false; yield* b.go(n[0], n[1], { run: op === 'J', t: 5, tol: 0.2 }); yield* b.until(() => !!b.p.ground || b.y < -3, 4) }
    else if (op === 'w') yield* b.wait(n[0])
    else if (op === 'k') { b.inp.crouch = true; yield* b.wait(n[0]); b.inp.crouch = false }
    else if (op === 'h') { yield* b.jump(); yield* b.wait(0.75) }
    else if (op === 'u') { b.look(n[0], n[1], n[2]); yield* b.use() }
    else if (op === 'l') { b.look(n[0], n[1], n[2]); yield }
    else if (op === 's' || op === 'S') yield* b.go(n[0], n[1], { t: 20, run: op === 'S', look: () => [n[2], n[3], n[4]] })
    else if (op === 'q') { /* проскочить маятник на отметке f, когда он уходит вбок */ const f = n[0]; yield* b.go(0, f - 0.85); const m = b.core.level.bodies.find(q => Math.abs(q.f - f) < 0.01 && q.cols.some(c => c.o.kill))!; let px = m.x; yield* b.until(() => { const out = Math.abs(m.x) > Math.abs(px) && Math.abs(m.x) > 1; px = m.x; return out }, 5); yield* b.go(0, f + 0.8, { run: true }) }
    else if (op === 'p') { /* ползти вперёд t секунд со средней скоростью v */ const f0 = b.f; for (let i = 0; i < n[0] * 120; i++) { b.face(0, 99); b.inp.mf = b.f < f0 + n[1] * i / 120 ? 1 : 0; yield } b.stop() }
    else if (op === 'v') { /* дождаться фазы: время комнаты по модулю T */ const s = b.core.level.scenes[0]; yield* b.until(() => Math.abs(s.t % n[0] - n[1]) < 0.02, n[0] + 1) }
    else if (op === 'B') { /* бегом назад вдоль комнаты и прыжок до отметки f */ b.face(b.x, -9); b.inp.mf = 1; b.inp.mx = 0; b.inp.run = true; b.inp.jump = false; yield; b.inp.jump = true; yield* b.until(() => b.f < n[0], 4); b.stop() }
    else if (op === 'i') { /* прыжок с бега и поворот в воздухе через две точки */ b.face(n[0], n[1]); b.inp.mf = 1; b.inp.run = true; b.inp.jump = false; yield; b.inp.jump = true; yield; yield; b.inp.jump = false; yield* b.go(n[0], n[1], { run: true, t: 5, tol: 0.4 }); yield* b.go(n[2], n[3], { run: true, t: 5, tol: 0.3 }); yield* b.until(() => !!b.p.ground || b.y < -3, 4) }
    else if (op === 'K') { /* на бегу присесть на миг и лететь к цели */ b.face(n[0], n[1]); b.inp.mf = 1; b.inp.run = true; yield* b.wait(0.15); b.inp.crouch = true; yield* b.wait(0.05); b.inp.crouch = false; yield* b.go(n[0], n[1], { run: true, t: 5, tol: 0.3 }); yield* b.until(() => !!b.p.ground || b.y < -3, 4) }
    else if (op === 'X') { /* идти до отметки f и перепрыгивать низкие планки, когда до них d */ b.face(n[0], n[1]); b.inp.mf = 1; while (b.f < n[1]) { const m = b.core.level.bodies.some(q => q.visible && q.y > 0 && q.y < 0.4 && q.f > b.f && q.f - b.f < n[2] && q.cols.some(c => c.on && c.o.kill)); b.inp.jump = m && !!b.p.ground; yield } b.inp.jump = false; b.stop(); yield* b.until(() => !!b.p.ground, 2) } else if (op === 'y') { /* идти вперёд до отметки f и держаться жёлтого пятна */ yield; const m = b.core.level.bodies.find(q => q.cols.length === 0 && q.group.children.length === 1 && Math.abs(q.f - Math.max(1.6, b.f)) < 0.2)!; while (b.f < n[0]) { b.face(m.x, Math.max(b.f + 0.7, m.f)); b.inp.mf = 1; yield } b.stop() }
    else if (op === 'a') { yield* b.until(() => !b.p.ground, 3); yield* b.until(() => !!b.p.ground || b.y < -3, 4) }
    else if (op === 'G') { b.face(n[0], n[1]); b.inp.mf = 1; yield* b.wait(n[2]); b.stop() }
    else throw new Error('нет команды ' + c)
  }
}
export function playRoom(levels: LevelDef[], n: number, script: (b: Bot) => G, t = 70) {
  const b = new Bot('01.1'); b.core = new Core(levels); b.core.onDeath = w => b.deaths.push(w); b.core.onWin = () => { b.won = true }; b.core.load(n, 0, true); b.inp.yaw = 0
  const L = b.core.level, g = script(b); let out = false, err = '', i = 0
  b.core.onLevel = l => { if (l !== L && !b.deaths.length) out = true }
  for (; i < t * 120; i++) { try { if (g.next().done) break } catch (e) { err = String((e as Error).message); break } b.core.tick(b.inp); if (b.deaths.length || out || b.won) break }
  return { b, out: out || b.won, err, time: i / 120, whys: L.scenes[0].whys, end: L.def.end }
}
export const toExit = (b: Bot): string => { const e = b.core.level.def.end; return `g ${(e[0] + e[1]) / 2} ${(e[2] + e[3]) / 2}` }
