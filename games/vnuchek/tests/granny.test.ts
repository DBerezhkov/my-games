import { expect, it } from 'vitest'
import { Game } from '../src/sim/game'
import { DRAWINGS, hides, SAFE, TEA } from '../src/sim/map'
import { Bot } from './bot'
const mk = (seed = 3, night = 1) => { const g = new Game(seed); g.night = night; const b = new Bot(g); b.tick(); return { g, b } }
const put = (g: Game, l: number, x: number, z: number, yaw = 0) => { Object.assign(g.g, { l, x, z, yaw, st: 'look', t: 60, path: [], aware: 0 }) }
const run = (b: Bot, s: number, f?: () => boolean) => { for (let i = 0; i < s * 60; i++) { if (f?.()) return true; b.tick() } return false }
it('видит в лицо и ловит, наступает следующая ночь, предмет остаётся в доме', () => {
  const { g, b } = mk(); b.get('houseKey'); g.p.l = 1; g.p.x = 17.5; g.p.z = 17; put(g, 1, 17.5, 10.5, 0); expect(run(b, 8, () => g.caught > 0)).toBe(true); expect(run(b, 5, () => g.night === 2)).toBe(true); expect(hides[g.p.hide].kind).toBe('own'); expect(g.items.find(i => i.id === 'houseKey')!.st).toBe('lie')
})
it('крадущегося за спиной не слышит, шаги слышит, песня смолкает', () => {
  const a = mk(); a.g.p.hide = -1; Object.assign(a.g.p, { l: 1, x: 17.5, z: 18, eye: 0.85 }); put(a.g, 1, 17.5, 11, Math.PI); a.b.inp.crouch = true; a.b.inp.mf = 0.9; a.b.inp.yaw = 0; run(a.b, 2); expect(a.g.g.st).toBe('look'); expect(a.g.g.sing).toBe(true)
  a.b.inp.crouch = false; a.b.inp.run = true; run(a.b, 0.4); expect(['investigate', 'chase']).toContain(a.g.g.st); expect(a.g.g.sing).toBe(false)
})
it('в шкафу: дышишь - нашла, задержал дыхание - прошла мимо', () => {
  for (const hold of [false, true]) { const { g, b } = mk(5); expect(b.hide('wkids')).toBe(true); const h = hides[g.p.hide]; Object.assign(g.g, { l: 2, x: h.sx, z: h.sz + 1.5, st: 'check', spot: g.p.hide, t: -1, path: [], wait: 0 }); (g as any).go(h.l, h.sx, h.sz); b.inp.hold = false; run(b, 3, () => g.g.t > 0); b.inp.hold = hold; const got = run(b, 5.2, () => g.caught > 0 || g.g.st === 'pull'); expect(got).toBe(!hold) }
})
it('видела, куда спрятался: вытащит', () => { const { g, b } = mk(5); b.goto(2, 14.2, 13.4); const h = hides.findIndex(q => q.id === 'wkids'); Object.assign(g.g, { l: 2, x: 11.5, z: 16, st: 'chase', lost: 0, path: [], aware: 1, t: 0, yaw: 2.3 }); b.aim('hide', h, { l: 2, x: hides[h].x, y: 4.2, z: hides[h].z }); g.act(); expect(g.p.hide).toBe(h); expect(run(b, 6, () => g.caught > 0)).toBe(true) })
it('обход: закрыл глаза - поверила и ушла дремать, открыл - поймала, кровать пуста - ярость', () => {
  for (const k of ['спит', 'смотрит', 'нет']) {
    const { g, b } = mk(9); g.round.left = 1; if (k === 'нет') { b.hide('wstudy') } else b.inp.hold = k === 'спит'
    const ok = run(b, 120, () => b.log.some(e => ['calm', 'fury', 'catch'].includes(e.t))); expect(ok).toBe(true); expect(b.log.find(e => ['calm', 'fury', 'catch'].includes(e.t))!.t).toBe({ спит: 'calm', смотрит: 'catch', нет: 'fury' }[k]); if (k === 'спит') expect(run(b, 60, () => g.g.st === 'sit')).toBe(true)
  }
})
it('мишка в кровати: настоящая концовка', () => {
  const g = new Game(4, 'norm'), b = new Bot(g); g.g.st = 'gone'; b.goto(2, SAFE.x - 0.7, SAFE.z); expect(g.tryCode('0000')).toBe(false); expect(g.tryCode(g.code)).toBe(true); expect(b.get('bear')).toBe(true); expect(b.hide('own')).toBe(true); g.g.st = 'sit'; g.g.t = 1; g.round.left = 1; b.inp.hold = true; run(b, 120, () => !!g.end); expect(g.end).toBe('bear'); expect(DRAWINGS.length).toBe(4)
})
it('две сложности: на второй три ночи и капканы сразу', () => { expect([new Game(3).night, new Game(3).traps.length]).toEqual([1, 0]); const g = new Game(3, 'hard'); expect([g.night, g.traps.length]).toEqual([3, 5]); expect(new Game(3, 'hard', { ...g.save(), night: 4 }).night).toBe(4) })
it('снотворное в чае', () => { const { g, b } = mk(4); g.g.st = 'gone'; expect(b.get('pills')).toBe(true); b.goto(1, TEA.sx, TEA.sz); expect(b.aim('tea', 0, TEA)?.ok).toBe(true); g.act(); b.goto(2, 22, 16); g.g.st = 'sit'; g.g.t = 1; expect(run(b, 60, () => g.g.st === 'sleep')).toBe(true); expect(g.g.deep).toBe(true) })
it('идёт по следам на снегу', () => {
  const { g, b } = mk(4); g.doors[0].locked = false; g.g.st = 'gone'; b.goto(1, 17.5, 21); b.goto(1, 9, 29); b.goto(1, 30.5, 26); expect(g.tracks.length).toBeGreaterThan(20); const t = g.tracks[4]; put(g, 1, t.x + 1, t.z, -Math.PI / 2); g.g.t = 0.1; run(b, 1.5); (g as any).go(1, t.x, t.z); g.g.st = 'patrol'; expect(run(b, 12, () => ['track', 'chase'].includes(g.g.st))).toBe(true)
})
it('бросок уводит на шум, будильник звенит', () => { const { g, b } = mk(6); g.g.st = 'gone'; b.get('alarm'); b.goto(2, 17.6, 16.5); b.inp.yaw = 0; b.tick(); g.drop(); put(g, 1, 17.5, 16, 0); expect(run(b, 14, () => g.g.st === 'investigate')).toBe(true); run(b, 22); expect(g.items.find(i => i.id === 'alarm')!.st).toBe('used') })
it('сохранение: новая ночь открывается с того же места', () => { const { g, b } = mk(12); b.get('houseKey'); b.unlock('front'); const s = JSON.parse(JSON.stringify(g.save())), q = new Game(s.seed, s.diff, s); expect(q.code).toBe(g.code); expect(q.doors[0].locked).toBe(false); expect(q.items.map(i => i.id)).toEqual(g.items.map(i => i.id)) })
it('час обычной ночи без сбоев: бабушка обходит дом, нигде не застревает', () => {
  const g = new Game(21); const b = new Bot(g); g.doors.forEach(d => { d.locked = false }); b.hide('wstudy'); const seen = new Set<string>(); let still = 0, worst = 0, x = 0, z = 0
  for (let i = 0; i < 60 * 60 * 25 && !g.end; i++) { g.p.hold = true; g.p.air = 1; b.inp.hold = true; g.round.left = Math.max(g.round.left, 5); b.tick(); if (g.g.st === 'patrol' || g.g.st === 'investigate') { still = Math.hypot(g.g.x - x, g.g.z - z) < 1e-4 ? still + 1 : 0; worst = Math.max(worst, still) } else still = 0; x = g.g.x; z = g.g.z; seen.add(`${g.g.l} ${Math.round(x / 6)} ${Math.round(z / 6)}`); if (g.night > 1) break }
  expect(worst).toBeLessThan(150); expect(seen.size).toBeGreaterThan(14)
}, 60000)
