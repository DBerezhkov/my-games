/** Связь с комнатой. Адрес относительный: на втором компьютере в сети ничего менять не нужно. */
import { Client, type Room } from '@colyseus/sdk'
import type { Lobby, Results, Snap } from '@fifth/shared/protocol'
export type NetEvents = { lobby: (l: Lobby) => void, snap: (s: Snap) => void, results: (r: Results) => void, no: (why: string) => void, code: (r: string) => void, drop: () => void, back: () => void, gone: () => void }
const TOKEN = 'the-fifth.seat'
export class Net {
  private client = new Client(new URL('net', document.baseURI).href.replace(/\/$/, '')); room: Room | null = null; ping = 0; private timer = 0
  constructor(private on: NetEvents) {}
  create(name: string, training = false) { return this.enter(() => this.client.create('camp', { name, training })) }
  join(code: string, name: string) { return this.enter(() => this.client.joinById(code, { name })) }
  get seat() { try { return sessionStorage.getItem(TOKEN) } catch { return null } }
  private keep(t: string | null) { try { if (t) sessionStorage.setItem(TOKEN, t); else sessionStorage.removeItem(TOKEN) } catch { /* без хранилища обновление вкладки не вернёт в матч */ } }
  async resume() { const t = this.seat; if (!t) return false; try { await this.enter(() => this.client.reconnect(t)); return true } catch { this.keep(null); return false } }
  private async enter(f: () => Promise<Room>) {
    const r = await f(); this.room = r; this.keep(r.reconnectionToken); r.reconnection.maxRetries = 40; r.reconnection.minUptime = 0; r.reconnection.maxDelay = 2000
    r.onMessage('lobby', this.on.lobby); r.onMessage('s', this.on.snap); r.onMessage('results', this.on.results); r.onMessage('no', this.on.no); r.onMessage('code', this.on.code)
    r.onDrop(() => this.on.drop()); r.onReconnect(() => { this.keep(r.reconnectionToken); this.on.back() }); r.onLeave(() => { if (this.room === r) { this.close(); this.on.gone() } }); r.onError(() => { /* onLeave придёт следом */ })
    clearInterval(this.timer); this.timer = window.setInterval(() => { if (r.connection.isOpen) r.ping(ms => { this.ping = Math.round(ms); r.send('lat', Math.min(9998, this.ping)) }) }, 3000)
  }
  private close() { this.room = null; this.keep(null); clearInterval(this.timer) }
  send(type: string, m?: unknown) { if (this.room?.connection.isOpen) this.room.send(type, m) }
  async leave() { const r = this.room; this.close(); try { await r?.leave(true) } catch { /* уже закрыто */ } }
}
