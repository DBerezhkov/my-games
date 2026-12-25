/** TCP-прокси с задержкой и обрывом: настоящая плохая сеть между Chrome и сервером. */
import net from 'node:net'
export function wire(to: number, lag: number) {
  const live = new Set<net.Socket>(); let cut = false
  const s = net.createServer(c => { if (cut) return void c.destroy(); const u = net.connect(to, '127.0.0.1'); for (const [a, b] of [[c, u], [u, c]] as const) { live.add(a); a.setNoDelay(true); a.on('data', d => setTimeout(() => { if (!b.destroyed) b.write(d) }, lag / 2)); a.on('error', () => a.destroy()); a.on('close', () => { live.delete(a); setTimeout(() => b.destroy(), lag / 2) }) } })
  return { port: new Promise<number>(r => s.listen(0, '127.0.0.1', () => r((s.address() as net.AddressInfo).port))), drop(ms: number) { cut = true; for (const a of live) a.destroy(); setTimeout(() => { cut = false }, ms) }, close() { for (const a of live) a.destroy(); s.close() } }
}
