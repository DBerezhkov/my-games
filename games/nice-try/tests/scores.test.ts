import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { scores } from '../server/scores'
import { Core } from '../src/core/core'
import { ROOM_DEFS, ROOMS } from '../src/rooms'
import { cleanNick, clock, dayRoom, MAX_ROOM, merge, mergeDays, mergeOld, onTrack, rank, rankDay, today } from '../src/scores'
import { noInput } from '../src/core/player'
import { Talk } from '../src/talk'
import { Bot } from './bot'
import { run, toExit } from './lang'
it('слияние: лучшее время остаётся, мусор не проходит', () => {
  expect(MAX_ROOM).toBe(ROOMS.length)
  expect(merge({ 1: [10, 2, 1] }, { 1: [12, 0, 0], 2: [5.128, 1, 0], 0: [1, 0, 0], 201: [1, 0, 0], 3: [-1, 0, 0], 4: ['1', 0, 0], 5: null, x: [1, 0, 0] })).toEqual({ 1: [10, 2, 1], 2: [5.13, 1, 0, 1] })
  expect(merge({ 1: [10, 2, 1] }, { 1: [8, 5, 0] })).toEqual({ 1: [8, 5, 0, 2] }) // счёт гибелей остаётся от первого прохождения
  expect([cleanNick('  Боря \n 1 '), cleanNick('   '), cleanNick(5), cleanNick('я'.repeat(40)).length]).toEqual(['Боря 1', '', '', 16]); expect([clock(5), clock(125), clock(3725), clock(59.7)]).toEqual(['0:05', '2:05', '1:02:05', '1:00'])
})
it('переделанная трасса: старый результат уходит в историю, новый не сравнивается со старым', () => {
  const old = {}, r = merge({ 1: [10, 2, 0], 4: [9, 0, 0] }, { 1: [30, 1, 0, 1, 2] }, old); expect(r[1]).toEqual([30, 1, 0, 1, 2]); expect(old).toEqual({ '1@1': [10, 2, 0] }); expect([onTrack(1, r[1]), onTrack(1, [10, 2, 0]), onTrack(4, r[4])]).toEqual([true, false, true])
  merge(r, { 1: [5, 0, 0], 4: [3, 0, 0, 0, 9] }, old); expect(r[1][0]).toBe(30); expect(r[4][0]).toBe(9); expect(old).toEqual({ '1@1': [5, 0, 0] }) // со старой страницы и с выдуманной версией
  expect(mergeOld({}, { '1@1': [7, 1, 0], '1@2': [7, 1, 0], '4@1': [7, 1, 0], x: [7, 1, 0] })).toEqual({ '1@1': [7, 1, 0] })
})
it('ядро: бессмертие держит попытку тренировочной до чистого рестарта, закрытая комната не в зачёт', () => {
  const c = new Core(ROOMS), got: boolean[] = []; c.onPass = () => got.push(c.cheat); c.save.open = 5; c.load(4); expect(c.cheat).toBe(false)
  c.god = true; c.tick(noInput()); c.god = false; expect(c.cheat).toBe(true); c.die('тест'); while (c.dying > 0) c.tick(noInput()); expect(c.cheat).toBe(true); c.respawn(); expect(c.cheat).toBe(true)
  c.load(5); expect(c.cheat).toBe(false); c.god = true; c.tick(noInput()); c.god = false; c.next(); c.tick(noInput()); expect([c.level.def.n, c.save.open, c.cheat]).toEqual([6, 5, true]) // тренировка следующую комнату не открывает
  c.load(5); c.next(); c.tick(noInput()); expect([c.level.def.n, c.save.open, c.cheat]).toEqual([6, 6, false]); c.load(150); expect([c.cheat, c.save.level]).toEqual([true, 6]); expect(got).toEqual([true, false])
})
it('ведущий: одна реплика за раз, пауза 20 секунд, шутка не повторяется в комнате', () => {
  let t = 0; const k = new Talk(() => t); expect(k.death(1, 'Пол тоже умеет уходить.', 1, 1)).toMatchObject({ id: 'floor-1', quiet: true }); t = 5; expect(k.death(1, 'Пол тоже умеет уходить.', 2, 2)).toBeNull()
  t = 100; expect(k.death(4, 'а', 2, 9)!.id).toBe('third-1'); t = 200; expect(k.death(4, 'б', 2, 10)).toBeNull(); expect(k.death(4, 'в', 16, 30)!.id).toBe('seventeen-1'); t = 300; expect(k.death(5, 'в', 16, 60)).toBeNull(); expect(k.pass(5, 6)!.text).toContain('Запись первых попыток удалена')
})
it('порядок: больше комнат, потом меньше время', () => {
  const r = rank([{ nick: 'медленный', rooms: { 1: [50, 0, 0], 2: [50, 0, 0] } }, { nick: 'пусто', rooms: {} }, { nick: 'прыгнул в конец', rooms: { 200: [5, 0, 1] } }, { nick: 'быстрый', rooms: { 1: [9, 1, 0], 2: [9, 1, 0] } }])
  expect(r.map(p => p.nick)).toEqual(['быстрый', 'медленный', 'прыгнул в конец', 'пусто']); expect([r[2].far, r[2].hints, r[0].time, r[0].deaths]).toEqual([200, 1, 18, 2])
})
it('сервер: два игрока, регистр ника, ошибки, битый файл не затирается', async () => {
  const d = mkdtempSync(join(tmpdir(), 'minuta-')), f = join(d, 'data/scores.json'), s = createServer(scores(f)); await new Promise<void>(r => s.listen(0, '127.0.0.1', r))
  const u = `http://127.0.0.1:${(s.address() as AddressInfo).port}`, post = (b: string) => fetch(u, { method: 'POST', body: b }), send = (nick: string, rooms: object) => post(JSON.stringify({ nick, rooms }))
  try {
    expect(await (await fetch(u)).json()).toEqual([])
    await Promise.all([send('Боря', { 1: [20, 3, 0] }), send('Аня', { 1: [15, 1, 0] })]); await send('боря', { 1: [12, 0, 0], 2: [9, 0, 0] }); await send('__proto__', { 1: [1, 0, 0] })
    const all = await (await fetch(u)).json(); expect(all.length).toBe(3); expect(all.find((p: { nick: string }) => p.nick === 'Боря').rooms).toEqual({ 1: [12, 0, 0, 3], 2: [9, 0, 0, 0] })
    expect([(await post('{')).status, (await post('null')).status, (await send(' ', {})).status, (await post('x'.repeat(70000))).status, (await fetch(u, { method: 'DELETE' })).status]).toEqual([400, 400, 400, 413, 405])
    writeFileSync(f, 'битый'); expect((await send('Аня', {})).status).toBe(500); expect(readFileSync(f, 'utf8')).toBe('битый')
  } finally { s.close(); rmSync(d, { recursive: true }) }
})
it('время комнаты копится через дубли, новая комната начинает с нуля, последняя засчитана один раз', () => {
  const b = new Bot('01.1'), got: number[][] = []; b.core = new Core(ROOMS); b.core.save.open = 200; b.core.onPass = (...a) => got.push(a)
  const go = (n: number) => { b.core.load(n); b.stop(); b.inp.yaw = 0; return (function* () { for (const s of ROOM_DEFS[n - 1].steps) yield* run(b, s[1]); yield* run(b, toExit(b)); yield* b.wait(0.5) })() }
  const play = (n: number, die: boolean) => { let g = go(n), t = 0; if (die) { for (let i = 0; i < 240; i++) b.core.tick(b.inp); b.core.die('тест'); while (b.core.dying > 0) b.core.tick(b.inp); g = (function* () { for (const s of ROOM_DEFS[n - 1].steps) yield* run(b, s[1]); yield* run(b, toExit(b)); yield* b.wait(0.5) })() } const c = got.length; while (got.length === c && t++ < 8400) { if (g.next().done) break; b.core.tick(b.inp) } }
  play(1, true); expect(got.length).toBe(1); expect([got[0][0], got[0][2]]).toEqual([1, 1]); expect(got[0][1]).toBeGreaterThan(2.3); expect(b.core.level.def.n).toBe(2); expect(b.core.spent).toBeLessThan(0.1)
  play(1, false); expect(got[1][2]).toBe(0); expect(got[0][1] - got[1][1]).toBeGreaterThan(2)
  play(200, false); for (let i = 0; i < 240; i++) b.core.tick(b.inp); expect(got.length).toBe(3); expect(got[2][0]).toBe(200); expect(b.core.won).toBe(true)
})
it('рейтинг по гибелям и комната дня: одна на дату, первый результат не переписать', () => {
  const a = { nick: 'быстрый', rooms: { 1: [5, 9, 0, 9] } }, c = { nick: 'чистый', rooms: { 1: [50, 0, 0, 0] } }
  expect(rank([a, c] as never).map(p => p.nick)).toEqual(['быстрый', 'чистый']); expect(rank([a, c] as never, 'deaths').map(p => p.nick)).toEqual(['чистый', 'быстрый'])
  expect(today(new Date(2026, 11, 4))).toBe('2026-12-04'); const n = Array.from({ length: 365 }, (_, i) => dayRoom(today(new Date(2027, 0, 1 + i)))); expect(Math.min(...n)).toBeGreaterThan(10); expect(Math.max(...n)).toBeLessThan(200); expect(new Set(n).size).toBeGreaterThan(120)
  const d = mergeDays({ '2026-12-24': [30, 4, 0] }, { '2026-12-24': [5, 0, 0], '2026-12-25': [7.777, 1, 0], x: [1, 1, 0], '2026-12-26': [-1, 0, 0] }); expect(d).toEqual({ '2026-12-24': [30, 4, 0], '2026-12-25': [7.78, 1, 0] })
  expect(rankDay([{ nick: 'а', rooms: {}, days: { '2026-12-24': [9, 3, 0] } }, { nick: 'б', rooms: {}, days: { '2026-12-24': [60, 1, 0] } }, { nick: 'в', rooms: {} }], '2026-12-24').map(p => p.nick)).toEqual(['б', 'а'])
})
