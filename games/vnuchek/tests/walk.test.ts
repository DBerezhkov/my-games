import { describe, expect, it } from 'vitest'
import { Game } from '../src/sim/game'
import { boxes, doors, DRAWINGS, GATE, LY, shapes, NOTES, PANEL, SAFE, WINCH, TEA, hides, spots } from '../src/sim/map'
import { Bot } from './bot'
const must = (v: unknown, m: string) => { if (!v) throw new Error('не вышло: ' + m) }
const house = (b: Bot) => { must(b.get('houseKey'), 'ключ дома'); must(b.unlock('front'), 'дверь дома'); must(b.get('cellarKey'), 'ключ погреба'); must(b.unlock('cellar'), 'погреб'); must(b.get('shedKey'), 'ключ сарая'); must(b.unlock('shed'), 'сарай') }
describe('концовки без бабушки', () => {
  it.each([1, 2, 3, 4, 5, 6])('калитка, раскладка %i', seed => {
    const g = new Game(seed, 'walk'), b = new Bot(g); house(b); must(b.get('crowbar'), 'гвоздодёр'); for (let i = 0; i < 3; i++) must(b.use('gate', GATE), 'доска ' + i); expect(g.boards).toBe(0)
    must(b.get('cutters'), 'кусачки'); must(b.use('gate', GATE), 'цепь'); must(b.get('gateKey'), 'ключ калитки'); must(b.use('gate', GATE), 'замок'); must(b.use('gate', GATE), 'уйти'); expect(g.end).toBe('gate')
  })
  it.each([7, 8, 9])('старый ход, раскладка %i', seed => {
    const g = new Game(seed, 'walk'), b = new Bot(g); house(b); must(b.get('fuse'), 'пробка'); must(b.use('panel', PANEL), 'щиток'); must(b.get('crank'), 'ручка'); must(b.use('winch', WINCH), 'надеть ручку'); must(b.goto(0, WINCH.x, WINCH.z), 'к лебёдке'); must(b.aim('winch', 0, WINCH)?.ok, 'взяться')
    for (let i = 0; i < 60 * 15; i++) { g.holdAct(1 / 60); b.tick() } expect(g.winch).toBe(1); b.goto(0, 21.8, 11); expect(g.end).toBe('river')
  })
  it('все записки, рисунки, тайники и укрытия достаются с пола', () => {
    const g = new Game(11, 'walk'), b = new Bot(g); g.doors.forEach(d => { d.locked = false }); const bad: string[] = []
    NOTES.forEach((n, i) => { b.goto(n.l, n.x, n.z); if (!b.aim('note', i, n)) bad.push('записка ' + n.title) }); DRAWINGS.forEach((n, i) => { b.goto(n.l, n.x, n.z); if (!b.aim('draw', i, n)) bad.push('рисунок ' + i) })
    spots.forEach((s, i) => { const q = g.items[0]; Object.assign(q, s, { st: 'lie' }); b.goto(s.l, s.x, s.z); if (!b.aim('item', 0, { ...s, y: s.y + 0.04 })) bad.push(`тайник ${i} ${s.l} ${s.x} ${s.z}`) })
    for (const h of hides) { if (!b.hide(h.id)) bad.push('укрытие ' + h.id); else { b.up(); if (g.p.hide >= 0) bad.push('не вылезти ' + h.id) } }
    b.goto(SAFE.l, SAFE.x - 0.7, SAFE.z); if (!b.aim('safe', 0, SAFE)) bad.push('сейф'); b.goto(TEA.l, TEA.sx, TEA.sz); expect(bad).toEqual([])
  })
})
it('крадучись всё со столов и полок тоже берётся', () => { const g = new Game(5, 'walk'), b = new Bot(g); b.crouch = true; g.doors.forEach(d => { d.locked = false }); const bad: number[] = []; spots.forEach((s, i) => { Object.assign(g.items[0], s, { st: 'lie' }); b.goto(s.l, s.x, s.z, 200); if (!b.aim('item', 0, { ...s, y: s.y + 0.04 })) bad.push(i) }); expect(bad).toEqual([]) })
it('пятьсот раскладок: проходимы, предметы не повторяют места, код из четырёх цифр', () => {
  for (let s = 1; s <= 500; s++) {
    const g = new Game(s * 7919), z = (id: string) => spots.find(q => q.x === g.items.find(i => i.id === id)!.x && q.z === g.items.find(i => i.id === id)!.z)!.zone
    expect(g.code).toMatch(/^[1-9]{4}$/); expect(new Set(g.items.map(i => `${i.l} ${i.x} ${i.z}`)).size).toBe(g.items.length)
    const open = new Set(['house']); for (let n = 0; n < 4; n++) { if (open.has(z('houseKey'))) open.add('yard'); if (open.has(z('cellarKey'))) open.add('cellar'); if (open.has('yard') && open.has(z('shedKey'))) open.add('shed') } expect(open.size).toBe(4)
  }
})
it('в дверных проёмах и сразу за ними ничего не стоит и не висит', () => {
  const bad: string[] = []
  for (const d of doors) { const ax = d.axis === 'x', x0 = d.x - (ax ? 0.47 : 0.75), x1 = d.x + (ax ? 0.47 : 0.75), z0 = d.z - (ax ? 0.75 : 0.47), z1 = d.z + (ax ? 0.75 : 0.47), y0 = LY[d.l] + 0.05, y1 = LY[d.l] + 2.05
    for (const b of boxes) if (b.x0 < x1 && b.x1 > x0 && b.z0 < z1 && b.z1 > z0 && b.y0 < y1 && b.y1 > y0) bad.push(`${d.id}: ${b.m} ${b.x0.toFixed(2)}..${b.x1.toFixed(2)} ${b.z0.toFixed(2)}..${b.z1.toFixed(2)}`)
    for (const s of shapes) if (s.x + s.r > x0 && s.x - s.r < x1 && s.z + s.r > z0 && s.z - s.r < z1 && s.y > y0 && s.y < y1) bad.push(`${d.id}: ${s.m} ${s.x} ${s.z}`) }
  expect(bad.filter(b => !/^cellar: (wood|concrete|floor)/.test(b))).toEqual([]) // за дверью погреба ступени
})
