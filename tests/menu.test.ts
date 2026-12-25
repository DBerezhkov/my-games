// @vitest-environment happy-dom
import { beforeAll, expect, it, vi } from 'vitest'
vi.mock('three', async load => { const T = await load<typeof import('three')>(); return { ...T, PMREMGenerator: class { fromScene() { return { texture: new T.Texture() } } dispose() {} }, WebGLRenderer: class { domElement: HTMLCanvasElement; shadowMap = {}; info = { render: {}, memory: {} }; constructor(o: { canvas: HTMLCanvasElement }) { this.domElement = o.canvas } setPixelRatio() {} setSize() {} render() {} } } })
const all: { nick: string; rooms: Record<number, number[]> }[] = [{ nick: 'Аня', rooms: { 1: [9, 0, 0], 4: [9, 0, 0], 5: [30, 4, 1] } }]
import { Core } from '../src/core/core'
const ui = () => document.getElementById('ui')!, tick = () => new Promise(r => setTimeout(r, 30))
const btn = (t: string) => { const b = [...ui().querySelectorAll('button')].find(q => (q.getAttribute('aria-label') ?? q.textContent ?? '').startsWith(t)); if (!b) throw new Error(`нет кнопки «${t}»: ${ui().textContent!.slice(0, 300)}`); return b }
const title = () => ui().querySelector('h1')!.textContent
beforeAll(async () => {
  const px = new Uint8ClampedArray(4 * 1024 * 1024), pen: unknown = new Proxy(function () {}, { get: (_, k) => k === 'data' ? px : k === Symbol.toPrimitive ? () => 0 : pen, apply: () => pen, set: () => true })
  HTMLCanvasElement.prototype.getContext = (() => pen) as never; HTMLCanvasElement.prototype.requestPointerLock = (async () => {}) as never
  document.body.innerHTML = '<canvas id="c"></canvas>' + ['dot', 'use', 'blood', 'why', 'num', 'say', 'count', 'tip', 'tiptext', 'tippos', 'ui', 'dev'].map(i => `<div id="${i}"></div>`).join('')
  localStorage.setItem('minuta-do-vyhoda-100', JSON.stringify({ v: 1, level: 7, cp: 0, open: 7, won: false, stats: { time: 5, deaths: 3, best: 1, streak: 0 } }))
  vi.stubGlobal('fetch', async (u: string, o?: { body?: string }) => { if (u === 'api/config') return { ok: true, json: async () => ({ dev: true }) }; if (o?.body) { const b = JSON.parse(o.body), p = all.find(q => q.nick === b.nick); if (p) Object.assign(p.rooms, b.rooms); else all.push(b) } return { ok: true, json: async () => structuredClone(all) } })
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => setTimeout(() => f(performance.now()), 50))
  await import('../src/main'); await tick()
}, 60000)
it('ник, меню, поле комнат, рейтинг, переключатели', async () => {
  const name = (v: string) => { const i = ui().querySelector('input')!; i.value = v; i.dispatchEvent(new Event('input')); ui().querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true })) }
  expect(title()).toBe('Кто играет?'); name('  '); await tick(); expect(ui().textContent).toContain('Напиши ник')
  name('аня'); await tick(); expect(ui().textContent).toContain('уже есть в рейтинге'); name('Боря'); await tick()
  expect(title()).toBe('NiceTry'); expect(ui().querySelector('.room')!.textContent).toBe('Комната 7') // старый прогресс у первого ника
  expect(ui().textContent).not.toContain('Стили графики'); expect(ui().textContent).not.toContain('Бессмертие'); expect(ui().textContent).not.toContain('Подсказки'); btn('Настройки').click(); btn('Бессмертие').click(); expect(btn('Бессмертие').getAttribute('aria-checked')).toBe('true'); btn('Бессмертие').click(); btn('Назад').click()
  btn('Комнаты').click(); expect(ui().querySelectorAll('.cell').length).toBe(200); expect([ui().querySelectorAll('.chap').length, ui().querySelectorAll('.boss').length]).toEqual([10, 10]); expect(ui().querySelector('.cell.now')!.textContent).toBe('7'); btn('Назад').click()
  btn('Рейтинг').click(); await tick(); expect([...ui().querySelectorAll('tr')].map(r => r.children[1].textContent)).toEqual(['Ник', 'Аня', 'Боря']); btn('Аня').click(); expect(title()).toBe('Аня'); expect(ui().querySelectorAll('.cell.best').length).toBe(2); expect(ui().querySelector('.cell')!.textContent).toBe('10:09'); expect(ui().querySelector('.cell')!.getAttribute('aria-label')).toContain('прежняя трасса')
  btn('Назад').click(); await tick(); btn('По гибелям').click(); await tick(); expect(ui().textContent).toContain('у кого меньше гибелей'); btn('Назад').click()
  btn('Комната дня').click(); await tick(); expect(title()).toBe('Комната дня'); expect(ui().textContent).toContain('ещё никто'); btn('Начать забег').click(); expect(ui().classList.contains('on')).toBe(false)
  dispatchEvent(new Event('blur')); expect(title()).toBe('Комната дня'); expect(ui().textContent).toContain('Выход счёт не сбросит'); btn('В главное меню').click(); expect(ui().querySelector('.room')!.textContent).toBe('Комната 7') // прогресс комнат не тронут
  btn('Настройки').click(); expect(ui().querySelectorAll('label').length).toBe(13); btn('Назад').click()
  btn('Первые павильоны').click(); expect(ui().querySelectorAll('.halls .tile').length).toBe(10); dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); expect(document.activeElement!.textContent).toBe('Первые павильоны'); expect(ui().querySelector('.room')!.textContent).toBe('Комната 7')
  btn('Комнаты').click(); btn('150.').click(); expect(ui().classList.contains('on')).toBe(false)
  dispatchEvent(new Event('blur')); expect(title()).toBe('Пауза'); expect(ui().textContent).toContain('150'); btn('Намёк').click(); await new Promise(r => setTimeout(r, 200)); expect(document.getElementById('tiptext')!.textContent).toContain('Намёк'); await tick(); expect(ui().classList.contains('on')).toBe(false)
  // прошёл комнату с одной гибелью: V показывает повтор, он сам кончается и возвращает в игру
  const load = vi.spyOn(Core.prototype, 'load'); dispatchEvent(new Event('blur')); btn('Повторить это место').click(); const core = load.mock.contexts[0] as Core; load.mockRestore(); expect(core.level.def.n).toBe(150)
  const wait = async (f: () => boolean) => { for (let i = 0; i < 400 && !f(); i++) await tick(); expect(f()).toBe(true) }, text = (i: string) => document.getElementById(i)!.textContent!
  core.die('тест'); await wait(() => !core.dying); await new Promise(r => setTimeout(r, 300)); core.next(); await wait(() => core.level.def.n === 151); expect(text('num')).toContain('V: посмотреть'); await wait(() => text('count').includes('Гибелей здесь 0'))
  dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV' })); await wait(() => text('count').startsWith('Esc')); expect(text('num')).toContain('150.'); await wait(() => ui().classList.contains('on')); expect(title()).toContain('150.'); expect(ui().textContent).toContain('Попыток: 2'); btn('Играть дальше').click(); expect(core.level.def.n).toBe(151); expect(ui().classList.contains('on')).toBe(false)
  dispatchEvent(new Event('blur')); btn('В главное меню').click(); expect(ui().querySelector('.who-am')!.textContent).toBe('Боря'); expect(ui().textContent).not.toContain('сменить игрока')
})
