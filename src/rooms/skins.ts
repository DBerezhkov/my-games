import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Theme } from '../core/level'
import type { Body, BoxOpts } from '../core/world'
import { addMats, boxGeo, canvas, Kind, setMaker, T } from '../core/mats'

/** Стили графики: любой материал игры в четырёх вариантах, обработка краёв и свет комнаты. */
type Draw = (g: CanvasRenderingContext2D) => void
export const N = 512
let seed = 11
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

// рисунки поверхностей
export const fill = (c: string): Draw => g => { g.fillStyle = c; g.fillRect(0, 0, N, N) }
/** мягкие пятна, рисунок сходится на стыках */
export const blobs = (n: number, r0: number, r1: number, rgb: string, a: number): Draw => g => {
  for (let i = 0; i < n; i++) {
    const x = rnd() * N, y = rnd() * N, r = r0 + rnd() * (r1 - r0)
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
      if (x + dx + r < 0 || x + dx - r > N || y + dy + r < 0 || y + dy - r > N) continue
      const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`)
      g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2)
    }
  }
}
export const specks = (n: number, a: number): Draw => g => { for (let i = 0; i < n; i++) { const v = rnd() < 0.5 ? 0 : 255, s = 1 + rnd() * 2; g.fillStyle = `rgba(${v},${v},${v},${a * rnd()})`; g.fillRect(rnd() * N, rnd() * N, s, s) } }
/** швы сеткой: шаг в точках, толщина */
export const seams = (sx: number, sy: number, w: number, c: string): Draw => g => { g.fillStyle = c; for (let x = 0; x < N; x += sx) g.fillRect(x, 0, w, N); for (let y = 0; y < N; y += sy) g.fillRect(0, y, N, w) }
export const all = (...d: Draw[]): Draw => g => { for (const f of d) f(g) }
export const stripes = (c: string): Draw => g => { g.fillStyle = c; for (let i = -4; i < 5; i++) { const x = i * N / 4; g.beginPath(); g.moveTo(x, N); g.lineTo(x + N / 8, N); g.lineTo(x + N / 8 + N, 0); g.lineTo(x + N, 0); g.fill() } }
export const image = (d: Draw, color = true) => { const t = canvas(N, N, d); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (!color) t.colorSpace = THREE.NoColorSpace; return t }
/** карта неровностей из чёрно-белой высоты */
export const relief = (d: Draw, k: number) => image(g => {
  d(g); const a = g.getImageData(0, 0, N, N).data, o = g.createImageData(N, N), h = (x: number, y: number) => a[(((y + N) % N) * N + (x + N) % N) * 4] / 255
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const nx = (h(x - 1, y) - h(x + 1, y)) * k, ny = (h(x, y + 1) - h(x, y - 1)) * k, l = Math.hypot(nx, ny, 1), i = (y * N + x) * 4
    o.data[i] = (nx / l + 1) * 127.5; o.data[i + 1] = (ny / l + 1) * 127.5; o.data[i + 2] = (1 / l + 1) * 127.5; o.data[i + 3] = 255
  }
  g.putImageData(o, 0, 0)
}, false)

export const lit: THREE.MeshStandardMaterial[] = []
/** физический материал, отражает общую заготовленную обстановку */
export const pbr = (o: THREE.MeshStandardMaterialParameters) => { const m = new THREE.MeshStandardMaterial({ envMapIntensity: 0.35, ...o }); lit.push(m); return m }
export const real = (c: Draw, h: Draw, k: number, rough: Draw, metalness = 0, env = 0.35) => pbr({ map: image(c), normalMap: relief(h, k), roughnessMap: image(rough, false), roughness: 1, metalness, envMapIntensity: env })
let ramp: THREE.DataTexture | null = null
export const toon = (c: string, d?: Draw) => {
  if (!ramp) { ramp = new THREE.DataTexture(new Uint8Array([70, 165, 255]), 3, 1, THREE.RedFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true }
  return new THREE.MeshToonMaterial({ gradientMap: ramp, ...(d ? { map: image(all(fill(c), d)) } : { color: c }) })
}
/** типографские точки, крупнее книзу */
export const dots = (c: string): Draw => g => { g.fillStyle = c; for (let r = 0; r < 32; r++) for (let i = 0; i < 32; i++) { const y = r * 16 + 8, q = 7 * Math.max(0, y / N - 0.35); if (q > 0) { g.beginPath(); g.arc(i * 16 + (r % 2) * 8, y, q, 0, 7); g.fill() } } }
export const toy = (color: number) => pbr({ color, roughness: 0.42, envMapIntensity: 0.45 })
export const flat = (color: number) => new THREE.MeshBasicMaterial({ color, fog: false })
export const glow = (color: string) => new THREE.MeshBasicMaterial({ map: canvas(64, 4, g => { const q = g.createLinearGradient(0, 0, 64, 0); for (let i = 0; i <= 8; i++) { const v = Math.pow(1 - Math.abs(i / 4 - 1), 2); q.addColorStop(i / 8, `rgba(255,255,255,${v})`) } g.fillStyle = '#000'; g.fillRect(0, 0, 64, 4); g.fillStyle = q; g.fillRect(0, 0, 64, 4) }), color, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })


addMats({
  'comic:black': () => flat(0x1a1420), 'comic:ink': () => new THREE.MeshBasicMaterial({ color: 0x1a1420, side: THREE.BackSide }),
  'neon:trim': () => flat(0x18d8ff), 'neon:pink': () => flat(0xff3fc8), 'neon:gc': () => glow('#18a8e0'), 'neon:gp': () => glow('#e02aa8'),
})

export type Style = 'real' | 'comic' | 'toy' | 'neon'
/** Какая комната в каком стиле: r реализм, c комикс, t игрушка, n неон, s стандартный. Подобрано по смыслу комнаты. */
const MAP = 'rcrsctrnsr' + 'crtcnrtscn' + 'crnnstrctn' + 'nrcctrcstr' + 'rtcstcrtsn' + 'strcsctrns' + 'nrtcnrstrc' + 'tncstrscnt' + 'crsntcrtsc' + 'rnsrntscnr'
  + 'nsrntrcntr' + 'crtrscnrtc' + 'snctrcntcs' + 'ntscrtnrsc' + 'tcnrtcsntr' + 'cnsrtcnrtc' + 'nrsctnrctn' + 'srcntcrsnc' + 'tnrcsntrcn' + 'rtcnsrntcr'
export const styleOf = (n: number): Style | null => ({ r: 'real', c: 'comic', t: 'toy', n: 'neon', s: null } as const)[MAP[n - 1] as 'r']

// стена, пол, потолок
const PAL: Record<Style, string[][]> = {
  real: [['', '', '']],
  comic: [['#3fa7d6', '#e9cfa0', '#e8f1f2'], ['#f28482', '#9cc3e0', '#fff1e0'], ['#6cc28a', '#d9b8a0', '#eef7ee'], ['#a78bdb', '#a9d8c4', '#f3ecff']],
  toy: [['#8fd0c4', '#ecd2ac', '#fff6e6'], ['#f6b8a8', '#c9dba8', '#fff6e6'], ['#b9a8e6', '#f0cfb4', '#fffaf0'], ['#9cc4ec', '#e6c8d6', '#fffaf0']],
  neon: [['#0d5a78', '#5a1c78', '#0a0b16'], ['#6b1c5c', '#0d5a78', '#0a0b16'], ['#146b4a', '#3a2a8c', '#0a0b16']],
}
const hsl = (c: string, f: (h: { h: number; s: number; l: number }) => void) => { const q = new THREE.Color(c), h = { h: 0, s: 0, l: 0 }; q.getHSL(h, THREE.SRGBColorSpace); f(h); return '#' + q.setHSL(h.h, Math.min(1, h.s), Math.min(0.96, h.l), THREE.SRGBColorSpace).getHexString() }
const bricks = (w: number, c: string): Draw => g => { g.fillStyle = c; for (let r = 0; r < 8; r++) { g.fillRect(0, r * 64, N, w); for (let i = 0; i < 4; i++) g.fillRect(i * 128 + (r % 2) * 64, r * 64, w, 64) } }
const cross = (w: number, c: string): Draw => g => { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(w / 2, w / 2, N - w, N - w); g.beginPath(); g.moveTo(0, 0); g.lineTo(N, N); g.stroke() }
const none: Draw = () => {}
/** рисунок швов у каждого вида поверхности */
const lines = (k: Kind, w: number, c: string): Draw => k === 'tile' ? seams(128, 128, w, c) : k === 'plate' ? seams(N, N, w, c) : k === 'brick' ? bricks(w, c) : k === 'wood' ? seams(128, N, w, c) : k === 'rib' ? seams(32, N, w * 0.7, c) : k === 'crate' ? cross(w * 4, c) : none
const METAL = new Set(['metal', 'steel', 'rust', 'brass', 'cabinet'])

function make(st: Style, name: string, role: string, col: string): THREE.Material {
  const [base, kind] = T[name] ?? ['#55534f', 'plain'], c = col || base, dark = kind === 'stripe' ? stripes('#1b1a17') : none
  if (st === 'real') {
    const m = METAL.has(name), cloth = kind === 'cloth', wood = kind === 'wood' || kind === 'crate'
    const grain: Draw = wood ? g => { for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(30,15,5,${rnd() * 0.16})`; g.fillRect(rnd() * N, 0, 1 + rnd() * 3, N) } } : none
    const seam = role && name === 'concrete' ? (w: number, q: string) => seams(N, 256, w, q) : (w: number, q: string) => lines(kind, w, q)
    const gloss = kind === 'tile' ? '#505050' : m ? '#6e6e6e' : wood ? '#b4b4b4' : name === 'doorwhite' || name === 'black' || name === 'red' ? '#808080' : '#d8d8d8'
    return real(all(fill(c), dark, grain, blobs(36, 30, 140, '50,42,30', 0.13), blobs(20, 20, 90, '255,250,235', 0.09), specks(cloth ? 14000 : 6000, 0.13), seam(5, 'rgba(20,16,10,.65)')),
      all(fill('#a0a0a0'), grain, blobs(kind === 'plain' ? 70 : 24, 6, 40, '70,70,70', 0.16), specks(cloth ? 20000 : 7000, 0.2), seam(7, '#202020')), kind === 'tile' ? 2.6 : 2, all(fill(gloss), blobs(24, 20, 100, '210,210,210', 0.3)), m ? 0.7 : 0, m ? 1 : kind === 'tile' ? 0.7 : 0.35)
  }
  if (st === 'comic') {
    const q = role ? c : hsl(c, h => { if (h.s > 0.12) { h.s = Math.max(h.s * 1.4, 0.6); h.l = Math.max(h.l * 1.15, 0.42) } else h.l = h.l > 0.3 ? h.l * 1.2 : h.l })
    return toon(q, all(role === 'wall' ? g => { g.fillStyle = hsl(q, h => { h.l *= 0.82 }); for (let r = 0; r < 32; r++) for (let i = 0; i < 32; i++) { g.beginPath(); g.arc(i * 16 + (r % 2) * 8, r * 16 + 8, 3.4, 0, 7); g.fill() } } : none, kind === 'stripe' ? stripes('#1a1420') : lines(kind, role ? 4 : 6, role ? hsl(q, h => { h.l *= 0.55 }) : '#1a1420')))
  }
  if (st === 'toy') {
    if (role === 'wall' || role === 'floor') { // мягкие плиты метр на метр, рисунок общий у стены и её подделки
      const two = role === 'wall' ? hsl(c, h => { h.h = (h.h + 0.04) % 1; h.l = Math.min(0.9, h.l * 1.08) }) : c
      return pbr({ map: image(all(fill(c), g => { g.fillStyle = two; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256) })), normalMap: relief(all(fill('#ffffff'), g => { for (let i = 0; i < 14; i++) { const v = Math.round(255 * Math.sin((i + 1) / 14 * Math.PI / 2) ** 0.6 * 0.5 + 60); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1.6; for (const x of [0, 256]) for (const y of [0, 256]) g.strokeRect(x + i + 0.5, y + i + 0.5, 255 - i * 2, 255 - i * 2) } }), 4), roughness: 0.5, envMapIntensity: 0.4 })
    }
    const q = role ? c : hsl(c, h => { if (h.s > 0.12) { h.s = Math.max(h.s, 0.6); h.l = Math.max(0.58, h.l) } else h.l = h.l < 0.25 ? 0.2 : Math.max(0.7, h.l) })
    return pbr({ ...(kind === 'stripe' ? { map: image(all(fill(q), stripes('#f0787a'))) } : { color: q }), roughness: 0.42, envMapIntensity: 0.45 })
  }
  if (role === 'wall' || role === 'floor') return pbr({ color: role === 'floor' ? 0x20264a : 0x1a1c3a, roughness: role === 'floor' ? 0.25 : 0.4, metalness: 0.4, envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: image(all(fill('#05060c'), role === 'floor' ? seams(256, 256, 3, c) : seams(256, N, 3, c))) })
  if (role) return pbr({ color: c, roughness: 0.6 })
  const k = new THREE.Color(c)
  return pbr({ color: k.clone().multiplyScalar(0.55), roughness: 0.35, metalness: METAL.has(name) ? 0.7 : 0.2, envMapIntensity: 0.6, emissive: kind === 'stripe' ? 0xffffff : k.clone().multiplyScalar(0.3), ...(kind === 'stripe' ? { emissiveMap: image(all(fill('#7a5200'), stripes('#000'))) } : {}) })
}
setMaker(key => { const [st, name, role, col] = key.split('/'); const m = make(st as Style, name, role, col); m.userData.ceil = role === 'ceil'; return m })

export class Skin {
  private pal: string[]
  constructor(public st: Style, public n: number, private t: Theme, private ceil: string) { const p = PAL[st]; this.pal = p[Math.floor(n * 0.37) % p.length] }
  /** имя материала в этом стиле; стекло, лампы, лава и вывески остаются как есть */
  name(m: string) {
    if (m === 'ceil') return `${this.st}/${this.ceil}/ceil/${this.pal[2]}`
    if (!T[m]) return m
    const role = m === this.t.floor ? 'floor' : m === this.t.wall ? 'wall' : ''
    return `${this.st}/${m}/${role}/${role ? this.pal[role === 'floor' ? 1 : 0] : ''}`
  }
  /** предмет, которому положена отделка краёв. Пол, стены, краска и всё, что лежит вровень с полом, её не получают: иначе она выдаст ловушку */
  private prop(m: string, c: THREE.Vector3, h: THREE.Vector3, o: BoxOpts) { return !!T[m] && m !== this.t.floor && m !== this.t.wall && Math.min(h.x, h.y, h.z) > 0.024 && (!!o.pitch || !!o.roll || Math.abs(c.y + h.y) > 0.02) }
  /** своя форма бруска или null, если обычная */
  box(b: Body, m: string, c: THREE.Vector3, h: THREE.Vector3, q: THREE.Quaternion, o: BoxOpts): THREE.BufferGeometry | null {
    if (this.st === 'real' || !this.prop(m, c, h, o)) return null
    const k = b.k, put = (g: THREE.BufferGeometry) => g.applyQuaternion(q).translate(c.x, c.y, c.z)
    if (this.st === 'toy') return put(new RoundedBoxGeometry(h.x * 2 * k, h.y * 2, h.z * 2 * k, 2, Math.min(0.07 * k, Math.min(h.x * k, h.y, h.z * k) * 0.9)).scale(1 / k, 1, 1 / k))
    if (this.st === 'comic') { b.geo('comic:ink', put(boxGeo(h.x * 2 + 0.05 / k, h.y * 2 + 0.05, h.z * 2 + 0.05 / k, 2))); return null }
    const y = 0.03, e = y / k
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      b.geo('neon:trim', put(boxGeo(h.x * 2, y, e, 2).translate(0, i * h.y, j * h.z)))
      b.geo('neon:trim', put(boxGeo(e, h.y * 2, e, 2).translate(i * h.x, 0, j * h.z)))
      b.geo('neon:trim', put(boxGeo(e, y, h.z * 2, 2).translate(i * h.x, j * h.y, 0)))
    }
    return null
  }
  /** лампы под потолком: цвет и сила */
  lamp(i: number): [number, number] { return ({ real: [0xffd9a8, 9], comic: [0xfff6ea, 3.6], toy: [0xfff1dc, 3.6], neon: [i % 2 ? 0x38c8ff : 0x9a7cff, 9] } as Record<Style, [number, number]>)[this.st] }
  get sun(): [number, number] { return ({ real: [0xffe2bc, 1.6], comic: [0xffffff, 1.4], toy: [0xfff4e4, 1.4], neon: [0x8f9cff, 0.7] } as Record<Style, [number, number]>)[this.st] }
}
