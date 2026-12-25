// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest'
vi.mock('three', async load => { const T = await load<typeof import('three')>(); return { ...T, PMREMGenerator: class { fromScene() { return { texture: new T.Texture() } } dispose() {} }, WebGLRenderer: class { domElement: HTMLCanvasElement; shadowMap = {}; info = { render: {}, memory: {} }; constructor(o: { canvas: HTMLCanvasElement }) { this.domElement = o.canvas } setPixelRatio() {} setSize() {} render() {} } } })
import { Core } from '../src/core/core'
const ui = () => document.getElementById('ui')!, tick = () => new Promise(r => setTimeout(r, 30))
const btn = (t: string) => [...ui().querySelectorAll('button')].find(q => (q.getAttribute('aria-label') ?? q.textContent ?? '').startsWith(t))!
it('режим разработчика выключен: нет бессмертия и подсказок, закрытые комнаты не начать', async () => {
  const px = new Uint8ClampedArray(4 * 1024 * 1024), pen: unknown = new Proxy(function () {}, { get: (_, k) => k === 'data' ? px : k === Symbol.toPrimitive ? () => 0 : pen, apply: () => pen, set: () => true })
  HTMLCanvasElement.prototype.getContext = (() => pen) as never; HTMLCanvasElement.prototype.requestPointerLock = (async () => {}) as never
  document.body.innerHTML = '<canvas id="c"></canvas>' + ['dot', 'use', 'blood', 'why', 'num', 'say', 'count', 'tip', 'tiptext', 'tippos', 'ui', 'dev'].map(i => `<div id="${i}"></div>`).join('')
  // раньше прыгал в 150-ю с включённым бессмертием, открыто только до 7-й; в адресе ?dev
  localStorage.setItem('minuta-do-vyhoda-nick', 'гость'); localStorage.setItem('minuta-do-vyhoda-100-гость', JSON.stringify({ v: 1, level: 150, cp: 0, open: 7, won: false, stats: { time: 5, deaths: 3, best: 1, streak: 0 } })); localStorage.setItem('minuta-do-vyhoda-cfg', JSON.stringify({ dev: true, god: true, tips: true })); localStorage.setItem('minuta-do-vyhoda-runs-гость', JSON.stringify({ 150: [9, 0, 1] })); history.replaceState(null, '', '?dev')
  vi.stubGlobal('fetch', async (u: string) => ({ ok: true, json: async () => u === 'api/config' ? { dev: false } : [] })); vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => setTimeout(() => f(performance.now()), 50))
  const load = vi.spyOn(Core.prototype, 'load'); await import('../src/main'); await tick()
await tick(); expect(ui().querySelector('input')).toBeNull(); expect(ui().querySelector('.who-am')!.textContent).toBe('гость') // ник с прошлого раза, не спрашиваем
  const core = load.mock.contexts[0] as Core; expect(ui().querySelector('.room')!.textContent).toBe('Комната 7'); for (const t of ['Бессмертие', 'Подсказки', 'Режим разработчика', 'Стили']) expect(ui().textContent).not.toContain(t)
  btn('Комнаты').click(); expect(ui().querySelectorAll('.cell:not([aria-disabled])').length).toBe(7); btn('150.')?.click(); btn('8.')?.click(); expect(ui().classList.contains('on')).toBe(true); btn('7.').click(); expect(ui().classList.contains('on')).toBe(false); expect(core.level.def.n).toBe(7)
  for (const code of ['F1', 'F2', 'F3', 'BracketRight']) dispatchEvent(new KeyboardEvent('keydown', { code })); await new Promise(r => setTimeout(r, 200)); expect([core.god, core.cheat, core.level.def.n]).toEqual([false, false, 7]); expect(document.getElementById('tip')!.style.display).toBe('none'); expect(document.getElementById('tiptext')!.textContent).toBe('') // кнопки молчат, старая настройка «намёк при входе» тоже
  for (let i = 0; i < 3; i++) { core.die('тест'); for (let k = 0; k < 400 && core.dying; k++) await tick() } await new Promise(r => setTimeout(r, 200)); expect(document.getElementById('count')!.textContent).toContain('Гибелей здесь 3'); expect(document.getElementById('count')!.textContent).not.toContain('F2')
  dispatchEvent(new Event('blur')); expect(ui().textContent).toContain('Пауза'); expect(ui().textContent).not.toContain('Бессмертие'); expect(ui().textContent).not.toContain('Пропустить'); expect(ui().textContent).not.toMatch(/Намёк|решение/); btn('Настройки').click(); expect(ui().textContent).not.toContain('Намёк')
}, 60000)
it('последняя комната на тренировке не открывает все остальные', () => { const c = Object.create(Core.prototype) as Core; Object.assign(c, { levels: Array(200), cheat: true, won: false, save: { open: 7 }, onSave() {}, onWin() {} }); c.win(); expect(c.save.open).toBe(7) })
