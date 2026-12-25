/** Управление пальцами: слева стик, справа взгляд и кнопки. Жмёт те же клавиши, что и клавиатура, поэтому физика и повторы о нём не знают */
const DEAD = 12, RUN = 56, MAX = 74, MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']
interface Finger { kind: 'stick' | 'look'; x: number; y: number; code?: string }
interface Keys { press: (code: string) => void; release: (code: string) => void; look: (dx: number, dy: number) => void; duck: () => void; pause: () => void }

export class Touch {
  /** последнее касание было пальцем, а не мышью */
  on = matchMedia?.('(pointer: coarse)').matches ?? false
  root = document.createElement('div')
  private fingers = new Map<number, Finger>()
  private ring = document.createElement('div'); private knob = document.createElement('i'); private btn: Record<string, HTMLElement> = {}
  constructor(private k: Keys) {
    const r = this.root; r.id = 'pad'; this.ring.className = 'stick'; this.ring.append(this.knob); r.append(this.ring)
    const help = document.createElement('p'); help.textContent = 'Слева - идти, до края - бег. Справа - смотреть.'; r.append(help)
    for (const [id, text, label] of [['jump', 'Прыжок', 'Прыжок'], ['duck', 'Присед', 'Присесть или встать'], ['act', 'E', 'Нажать рычаг'], ['stop', 'II', 'Пауза']]) { const b = this.btn[id] = document.createElement('button'); b.className = id; b.dataset.id = id; b.tabIndex = -1; b.textContent = text; b.setAttribute('aria-label', label); r.append(b) }
    // без этого телефон после касания шлёт ещё и мышь, выделяет текст и показывает лупу
    r.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); r.addEventListener('contextmenu', e => e.preventDefault())
    r.addEventListener('pointerdown', e => this.start(e)); r.addEventListener('pointermove', e => this.move(e))
    for (const t of ['pointerup', 'pointercancel'] as const) r.addEventListener(t, e => this.end(e))
    addEventListener('pointerdown', e => { if (e.pointerType) this.on = e.pointerType !== 'mouse' }, true)
  }
  /** каждый кадр: видно ли управление, сидит ли игрок, есть ли что нажать */
  draw(show: boolean, duck: boolean, act: boolean) {
    this.root.style.display = show && this.on ? 'block' : 'none'; document.body.classList.toggle('touch', this.on)
    this.btn.duck.classList.toggle('on', duck); this.btn.act.classList.toggle('on', act)
  }
  /** комната началась заново: стик встаёт в ноль под пальцем, сам игрок с места не срывается */
  rest() { for (const f of this.fingers.values()) if (f.kind === 'stick') f.x = f.y = NaN; this.walk(0, 0) }
  /** игра началась или вернулась с паузы: старых пальцев больше нет */
  clear() { this.fingers.clear(); this.walk(0, 0); this.ring.removeAttribute('style') }
  private start(e: PointerEvent) {
    const id = (e.target as HTMLElement).dataset?.id, f: Finger = { kind: 'look', x: e.clientX, y: e.clientY }
    if (id === 'stop') { this.k.pause(); return }
    if (id === 'duck') this.k.duck()
    if (id === 'jump' || id === 'act') { f.code = id === 'jump' ? 'Space' : 'KeyE'; this.k.press(f.code) }
    if (!id && e.clientX < innerWidth * 0.45) { if ([...this.fingers.values()].some(q => q.kind === 'stick')) return; f.kind = 'stick'; this.place(f) }
    this.fingers.set(e.pointerId, f)
  }
  private move(e: PointerEvent) {
    const f = this.fingers.get(e.pointerId); if (!f) return
    if (f.kind === 'look') { this.k.look(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY; return }
    if (Number.isNaN(f.x)) { f.x = e.clientX; f.y = e.clientY; this.place(f) }
    let dx = e.clientX - f.x, dy = e.clientY - f.y; const d = Math.hypot(dx, dy)
    if (d > MAX) { f.x += dx * (1 - MAX / d); f.y += dy * (1 - MAX / d); dx *= MAX / d; dy *= MAX / d; this.place(f) } // стик едет за пальцем: развернуться можно сразу
    this.walk(dx, dy); this.root.classList.add('known')
  }
  private end(e: PointerEvent) {
    const f = this.fingers.get(e.pointerId); if (!f) return; this.fingers.delete(e.pointerId)
    if (f.code) this.k.release(f.code); if (f.kind === 'stick') { this.walk(0, 0); this.ring.removeAttribute('style') }
  }
  private place(f: Finger) { Object.assign(this.ring.style, { left: `${f.x}px`, top: `${f.y}px`, bottom: 'auto' }) }
  /** восемь направлений, как у WASD: плёнка повтора других не знает */
  private walk(dx: number, dy: number) {
    const d = Math.hypot(dx, dy), a = Math.round(Math.atan2(-dy, dx) / (Math.PI / 4)) * Math.PI / 4, go = d > DEAD, x = go ? Math.round(Math.cos(a)) : 0, y = go ? Math.round(Math.sin(a)) : 0, run = d > RUN
    const want = [y > 0, x < 0, y < 0, x > 0, run]; MOVE.forEach((c, i) => want[i] ? this.k.press(c) : this.k.release(c))
    this.knob.style.transform = `translate(${dx}px,${dy}px)`; this.ring.classList.toggle('run', run)
  }
}
