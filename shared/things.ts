/** Читает things.bin: вещи, вылепленные tools/kit3d.py */
export interface Part { m: string; pos: Float32Array; nor: Float32Array; uv: Float32Array; col: Float32Array; idx: Uint16Array }
export type Things = Map<string, Part[]>
const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2)
export function readThings(buf: ArrayBuffer): Things {
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Record<string, [string, number, number, number][]>, out: Things = new Map()
  for (const [name, parts] of Object.entries(head)) out.set(name, parts.map(([m, at, v, t]) => {
    let o = 4 + n + at; const p = new Int16Array(buf, o, v * 3); o += v * 6; const u = new Int16Array(buf, o, v * 2); o += v * 4; const idx = new Uint16Array(buf, o, t * 3); o += t * 6; const q = new Int8Array(buf, o, v * 3); o += v * 3; const c = new Uint8Array(buf, o, v * 3)
    return { m, pos: Float32Array.from(p, x => x / 4000), nor: Float32Array.from(q, x => x / 127), uv: Float32Array.from(u, x => x / 512), col: Float32Array.from(c, x => LIN[x]), idx }
  }))
  return out
}
export async function loadThings(url: string) { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return readThings(await r.arrayBuffer()) }
