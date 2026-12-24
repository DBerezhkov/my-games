import { expect, test } from 'vitest'
import { ROOM_DEFS, ROOMS } from '../src/rooms'
import { TIPS } from '../src/rooms/tips'
test('подсказка есть у каждой комнаты, отметки внутри комнаты, комнаты вдвое больше', () => {
  expect(TIPS.length).toBe(200); expect(ROOMS.every(l => l.wide === 2)).toBe(true)
  TIPS.forEach((t, i) => { expect(t.length, 'комната ' + (i + 1)).toBeGreaterThan(1); for (const l of t) for (const m of l.matchAll(/([\d,.]+)(?:-([\d,.]+))?(?: \([а-яё]+\))? м(?![а-яё])/g)) for (const v of [m[1], m[2]]) if (v) expect(parseFloat(v.replace(',', '.')), `комната ${i + 1}: ${l}`).toBeLessThanOrEqual((ROOM_DEFS[i].o.L ?? 14) * 2) })
})
