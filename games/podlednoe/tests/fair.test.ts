import { expect, it } from 'vitest'
import { Game } from '../src/sim/game'
import { Bot } from './bot'
/** Большой замер лежит в docs/PLAN.md, здесь малая выборка, чтобы заметить перекос */
const play = (n: number, d: 'norm' | 'hard', smart: boolean) => { let w = 0; for (let s = 0; s < n; s++) { const g = new Game(500 + s, d); new Bot(g, smart).run(); if (g.end && g.end !== 'under') w++ } return w }
it('осторожный чаще уходит на «Сложно»', () => { expect(play(10, 'norm', true)).toBeGreaterThanOrEqual(4) }, 240000)
it('на «Прям пиздец» уходит не каждый', () => { expect(play(10, 'hard', true)).toBeLessThanOrEqual(8) }, 240000)
it('бегом с фонарём не уйти', () => { expect(play(10, 'norm', false) + play(10, 'hard', false)).toBeLessThanOrEqual(2) }, 240000)
