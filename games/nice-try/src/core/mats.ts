import * as THREE from 'three'

const DOM = typeof document !== 'undefined'
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

export function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  if (!DOM) return new THREE.Texture()
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export type Kind = 'plain' | 'tile' | 'plate' | 'brick' | 'wood' | 'stripe' | 'rib' | 'cloth' | 'crate'
function tex(col: string, kind: Kind, s: number) {
  seed = s * 7919 + 13
  const t = canvas(128, 128, g => {
    g.fillStyle = col; g.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'; const q = 1 + rnd() * 4; g.fillRect(rnd() * 128, rnd() * 128, q, q) }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(20,15,5,.06)'; g.beginPath(); g.ellipse(rnd() * 128, rnd() * 128, 8 + rnd() * 24, 5 + rnd() * 14, rnd() * 3, 0, 7); g.fill() }
    g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 2
    const line = (x: number, y: number, u: number, v: number) => { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke() }
    if (kind === 'tile') for (let i = 0; i < 4; i++) { line(i * 32 + 1, 0, i * 32 + 1, 128); line(0, i * 32 + 1, 128, i * 32 + 1) }
    if (kind === 'plate') { line(1, 0, 1, 128); line(0, 1, 128, 1); g.fillStyle = 'rgba(0,0,0,.4)'; for (const [x, y] of [[8, 8], [120, 8], [8, 120], [120, 120]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill() } }
    if (kind === 'brick') for (let r = 0; r < 8; r++) { line(0, r * 16, 128, r * 16); for (let i = 0; i < 4; i++) line(i * 32 + (r % 2) * 16, r * 16, i * 32 + (r % 2) * 16, r * 16 + 16) }
    if (kind === 'wood') for (let i = 0; i < 5; i++) { line(i * 26, 0, i * 26, 128); g.lineWidth = 0.7; line(i * 26 + 9, 0, i * 26 + 12, 128); g.lineWidth = 2 }
    if (kind === 'rib') for (let i = 0; i < 16; i++) line(i * 8, 0, i * 8, 128)
    if (kind === 'cloth') { g.lineWidth = 0.6; for (let i = 0; i < 32; i++) { line(i * 4, 0, i * 4, 128); line(0, i * 4, 128, i * 4) } }
    if (kind === 'crate') { g.lineWidth = 8; g.strokeRect(4, 4, 120, 120); line(0, 0, 128, 128) }
    if (kind === 'stripe') { g.fillStyle = '#17150f'; for (let i = -2; i < 5; i++) { g.beginPath(); g.moveTo(i * 42, 128); g.lineTo(i * 42 + 21, 128); g.lineTo(i * 42 + 85, 0); g.lineTo(i * 42 + 64, 0); g.fill() } }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.NearestFilter
  return t
}

export const T: Record<string, [string, Kind]> = {
  concrete: ['#77756c', 'plain'], plaster: ['#8d9384', 'plain'], dark: ['#2c2d2e', 'plain'], tile: ['#8b8a84', 'tile'],
  white: ['#d5d8d2', 'tile'], greenwall: ['#4f6f5b', 'plain'], greentile: ['#5f8a70', 'tile'], metal: ['#6f7a80', 'plate'],
  steel: ['#9aa3a8', 'rib'], rust: ['#7a4c32', 'plate'], brick: ['#84483a', 'brick'], wood: ['#94683c', 'wood'], balsa: ['#d1b27c', 'wood'],
  carpet: ['#8c2329', 'cloth'], brass: ['#b08a3c', 'plain'], yellow: ['#d8a820', 'plain'], hazard: ['#d8a820', 'stripe'],
  red: ['#b3261e', 'plain'], blue: ['#3c5f8c', 'plain'], teal: ['#2f5e63', 'plate'], black: ['#131414', 'plain'], rubber: ['#24282a', 'rib'],
  paper: ['#e8e2cf', 'plain'], cream: ['#efe4c6', 'plain'], asphalt: ['#45464a', 'plain'], grass: ['#5d8a3a', 'cloth'], burnt: ['#8a4a22', 'plain'],
  /** стена и пол мира, обычные предметы этими именами не пользуются */ wfloor: ['#a9a59a', 'tile'], wwall: ['#97928a', 'plain'],
  foam: ['#4f8f3f', 'cloth'], cabinet: ['#7d8a94', 'rib'], linen: ['#e6e6e2', 'cloth'], crate: ['#8a6a44', 'crate'], doorwhite: ['#dcdcd4', 'plain'],
}
const B: Record<string, () => THREE.Material> = {
  glass: () => new THREE.MeshLambertMaterial({ color: 0xbfe8d8, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }),
  glassedge: () => new THREE.MeshBasicMaterial({ color: 0x3f8f6c }),
  lava: () => new THREE.MeshBasicMaterial({ map: lavaTex() }),
  lamp: () => new THREE.MeshBasicMaterial({ color: 0xfff0c8 }),
  redlamp: () => new THREE.MeshBasicMaterial({ color: 0xff4030 }),
  greenlamp: () => new THREE.MeshBasicMaterial({ color: 0x35c06a }),
  off: () => new THREE.MeshBasicMaterial({ color: 0x1b201d }),
  whiteflat: () => new THREE.MeshBasicMaterial({ color: 0xf2f4ee }),
  man: () => new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x70756f }),
  shadow: () => new THREE.MeshBasicMaterial({ color: 0x0a0a0c, side: THREE.DoubleSide, fog: false }),
  green: () => new THREE.MeshBasicMaterial({ color: 0x0b7a4a, side: THREE.DoubleSide }),
  steam: () => new THREE.MeshBasicMaterial({ color: 0xd8d2c0, transparent: true, opacity: 0.8 }),
  water: () => new THREE.MeshLambertMaterial({ color: 0x3f6f86, transparent: true, opacity: 0.6 }),
  sky: () => new THREE.MeshBasicMaterial({ color: 0x7db7e6, side: THREE.DoubleSide }),
  dusk: () => new THREE.MeshBasicMaterial({ color: 0xe39a52, side: THREE.DoubleSide }),
  sun: () => new THREE.MeshBasicMaterial({ color: 0xffe9a0 }),
  night: () => new THREE.MeshBasicMaterial({ color: 0x0a0e18, side: THREE.DoubleSide }),
}
function lavaTex() {
  seed = 99
  const t = canvas(128, 128, g => {
    g.fillStyle = '#e8590c'; g.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 60; i++) { g.fillStyle = ['#ffb020', '#ff7a10', '#7a1f08', '#3c1008'][i % 4]; g.beginPath(); g.ellipse(rnd() * 128, rnd() * 128, 4 + rnd() * 14, 2 + rnd() * 7, rnd() * 3, 0, 7); g.fill() }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
/** материалы других стилей, имя с приставкой: real:wall */
export const addMats = (m: Record<string, () => THREE.Material>) => { Object.assign(B, m) }
let maker: (key: string) => THREE.Material = k => { throw new Error('нет материала ' + k) }
/** кто делает материалы вида стиль/имя/роль/цвет */
export const setMaker = (f: typeof maker) => { maker = f }
const cache = new Map<string, THREE.Material>()
export function mat(name: string): THREE.Material {
  let m = cache.get(name)
  if (!m) {
    if (B[name]) m = B[name]()
    else if (name.includes('/')) m = maker(name)
    else {
      const t = T[name]
      if (!t) throw new Error('нет материала ' + name)
      m = new THREE.MeshLambertMaterial({ map: tex(t[0], t[1], Object.keys(T).indexOf(name)) })
    }
    cache.set(name, m)
  }
  return m
}
export const animateLava = (t: number) => { const m = cache.get('lava') as THREE.MeshBasicMaterial | undefined; m?.map?.offset.set(t * 0.012, Math.sin(t * 0.2) * 0.05) }

/** Брусок с развёрткой в метрах: рисунок совпадает у соседних деталей. */
export function boxGeo(w: number, h: number, d: number, uv: number, c?: THREE.Vector3, k = 1) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv
  const ox = c?.x ?? 0, oy = c?.y ?? 0, oz = c?.z ?? 0
  for (let i = 0; i < p.count; i++) {
    const x = (p.getX(i) + ox) * k, y = p.getY(i) + oy, z = (p.getZ(i) + oz) * k
    if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, x / uv, -z / uv)
    else if (Math.abs(n.getX(i)) > 0.5) u.setXY(i, z / uv, y / uv)
    else u.setXY(i, x / uv, y / uv)
  }
  return g
}

const signs = new Map<string, THREE.Material>()
export function signMat(text: string, w: number, h: number, bg = '#e9e4d2', fg = '#1a1a1a', draw?: (g: CanvasRenderingContext2D, w: number, h: number) => void, id = '') {
  const k = [text, w, h, bg, fg, id].join('|')
  let m = signs.get(k)
  if (!m) {
    const H = 256, W = Math.max(64, Math.min(1024, Math.round((256 * w) / h)))
    const t = canvas(W, H, g => {
      if (bg !== 'none') { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20) }
      if (text) {
        const ls = text.split('\n'); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'
        let s = 200 / ls.length
        do { s -= 4; g.font = `bold ${s}px "Arial Narrow", Arial, sans-serif` } while (s > 12 && Math.max(...ls.map(l => g.measureText(l).width)) > W - 50)
        ls.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * s * 1.1))
      }
      draw?.(g, W, H)
    })
    m = new THREE.MeshBasicMaterial({ map: t, transparent: bg === 'none', color: 0xd8d8d8 })
    signs.set(k, m)
  }
  return m
}
