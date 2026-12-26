// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest'
import { shell, wait } from '../../../shared/horror/testkit'
import { Game } from '../src/sim/game'
vi.mock('three', async l => (await import('../../../shared/horror/testkit')).mockThree(l as never))
it('оболочка: меню, вступление, ходьба, вещи в руках, разговор, пауза, поимка, концовка, сохранение', async () => {
  const s = shell(), spy = vi.spyOn(Game.prototype, 'look'); await import('../src/main'); await s.ready(); expect(s.text()).toContain('Полудница'); s.press('Как играть'); expect(s.text()).toContain('Кузнечики'); s.press('Назад'); s.press('Новая игра'); s.press('Сложно'); await s.go(); await wait(300); const g = spy.mock.contexts.at(-1) as any; expect(g).toBeInstanceOf(Game); expect(s.$('state').textContent).toContain('Войти в дом')
  const x = g.p.x; s.down('KeyW'); await wait(700); s.up('KeyW'); expect(g.p.x).toBeLessThan(x); g.has.add('umbrella'); s.key('KeyG'); await wait(60); expect(g.up).toBe(true); expect(s.$('held').textContent).toContain('Зонт'); s.key('KeyG'); g.heat = 0.6; s.key('KeyQ'); expect(g.heat).toBeLessThan(0.2); g.has.add('mirror'); g.p.x = 58; g.p.z = 45; g.cool = 0; s.key('KeyF'); await wait(60)
  Object.assign(g, { stage: 'noon', clock: 12.1 }); g.p.x = 35.35; g.p.z = 25.2; g.her.st = 'roam'; g.sync(); g.ask(true); await wait(80); expect(s.$('warn').textContent).toContain('Что было дальше'); const r = g.talk.right; s.key('Digit' + (r + 1)); expect(g.told).toBe(1); await wait(80); expect(s.$('warn').textContent).toContain('рассказываете')
  s.key('KeyP'); expect(s.text()).toContain('Записи'); s.press('Записи'); s.press('От агентства'); expect(s.text()).toContain('19:00'); s.press('Закрыть'); s.press('Назад'); s.press('Выйти'); s.press('Продолжить'); await s.go(); const q = spy.mock.contexts.at(-1) as any; expect(q.stage).toBe('noon'); expect(q.told).toBe(1)
  q.grab(); await wait(2600); expect(q.lives).toBe(1); expect(s.$('hud').classList.contains('on')).toBe(true); q.finish('keeper'); await wait(6200); expect(s.text()).toContain('Сторож'); s.press('В меню'); expect(s.text()).toContain('Открыто 1 из 5'); expect(s.errs).toEqual([]); expect(s.miss).toEqual([]); expect(JSON.parse(localStorage.getItem('poludnitsa-ends')!)).toEqual(['keeper'])
}, 120000)
