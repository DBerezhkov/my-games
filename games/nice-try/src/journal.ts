/** Журнал для проверки на новых игроках. Лежит только в этом браузере, никуда не уходит, ника и других личных данных в нём нет */
export interface Note { /** номер игры с последней очистки */ s: number; /** секунд от начала этой игры */ at: number; room: number; what: 'вход' | 'гибель' | 'намёк' | 'решение' | 'победа' | 'выход'; why?: string; sec?: number }
const MAX = 5000
export class Journal {
  notes: Note[]; private s: number; private t0 = Date.now()
  constructor(private key: string, public on: () => boolean) { let l: unknown; try { l = JSON.parse(localStorage.getItem(key) ?? '[]') } catch { l = [] } this.notes = Array.isArray(l) ? l : []; this.s = (this.notes.at(-1)?.s ?? 0) + 1 }
  add(room: number, what: Note['what'], o: Pick<Note, 'why' | 'sec'> = {}) {
    if (!this.on() || this.notes.length >= MAX) return
    this.notes.push({ s: this.s, at: Math.round((Date.now() - this.t0) / 100) / 10, room, what, ...o }); try { localStorage.setItem(this.key, JSON.stringify(this.notes)) } catch { /* хранилище закрыто */ }
  }
  clear() { this.notes = []; this.s = 1; this.t0 = Date.now(); try { localStorage.removeItem(this.key) } catch { /* хранилище закрыто */ } }
  save() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(this.notes, null, 1)], { type: 'application/json' })); a.download = 'nice-try-zhurnal.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
}
