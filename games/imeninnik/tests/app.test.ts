// @vitest-environment happy-dom
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { seen, shell, wait } from '../../../shared/horror/testkit'
import { readThings } from '../../../shared/things'
import { ENDS, LINES } from '../src/sim/text'
vi.mock('three', async load => (await import('../../../shared/horror/testkit')).mockThree(load as never))
it('у каждой вещи есть свой рисунок, лишних рисунков в загрузке нет', async () => { const { TEX } = await import('../src/view/scene'), lib = readThings(new Uint8Array(readFileSync('public/things.bin')).buffer), used = new Set<string>(); for (const l of lib.values()) for (const p of l) if (p.m !== 'glow') used.add(p.m); expect([...used].filter(m => !TEX.includes(m))).toEqual([]); expect(TEX.filter(t => !existsSync(`public/tex/${t}.webp`))).toEqual([]) })
it('у каждой реплики есть голос', () => { expect(Object.keys(LINES).filter(k => !['ogg', 'm4a'].every(e => existsSync(`public/snd/v_${k}.${e}`)))).toEqual([]); expect(readdirSync('public/snd').length).toBeGreaterThan(150) })
it('игра собирается: меню, новая партия, голова, лапы, пауза, продолжение', async () => {
  const S = shell(); await import('../src/main'); await S.ready(); expect(S.text()).toContain('Именинник'); S.press('Как играть'); expect(S.text()).toContain('снять или надеть'); S.press('Назад'); S.press('Новая игра'); S.press('Сложно'); await S.go(); expect(S.$('hud').classList.contains('on')).toBe(true); expect(S.$('warn').textContent).toContain('Наденьте голову'); expect(document.getElementById('mask')).toBeTruthy()
  S.key('KeyF'); await wait(2500); expect(S.$('warn').textContent).toContain('гостиную'); expect(document.getElementById('mask')!.style.visibility).toBe('visible'); S.key('KeyQ'); S.key('Space'); S.key('KeyR'); S.down('KeyW'); await wait(700); S.up('KeyW'); S.key('KeyP'); await wait(80); expect(S.text()).toContain('Пауза'); S.press('Выйти в меню'); expect(S.text()).toContain('Продолжить'); expect(localStorage.getItem('imeninnik-save')).toContain('"v":1'); S.press('Продолжить'); await S.go(); expect(seen.frames).toBeGreaterThan(20); expect(S.errs).toEqual([]); expect(S.miss).toEqual([]); expect(Object.keys(ENDS).length).toBe(5)
}, 120000)
