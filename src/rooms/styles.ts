import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { LevelDef, Scene } from '../core/level'
import { addMats, boxGeo, mat } from '../core/mats'
import { all, blobs, dots, fill, flat, image, lit, N, pbr, real, rnd, seams, specks, stripes, toon, toy } from './skins'

/** Зал стилей: в центре вид как сейчас, по сторонам одни и те же предметы в четырёх стилях. Ловушек нет. */
type Box = [number, number, number, number, number, number]
addMats({
  'real:floor': () => real(all(fill('#a9a59a'), g => { for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '40,34,24' : '255,250,235'},${rnd() * 0.12})`; g.fillRect(x * 128, y * 128, 128, 128) } }, blobs(26, 30, 120, '60,48,30', 0.16), specks(5000, 0.12), seams(128, 128, 5, '#45423b')), all(fill('#c0c0c0'), blobs(20, 20, 70, '150,150,150', 0.1), seams(128, 128, 6, '#303030')), 3, all(fill('#484848'), blobs(24, 30, 110, '190,190,190', 0.4), seams(128, 128, 5, '#f0f0f0')), 0, 0.7),
  'real:wall': () => real(all(fill('#97928a'), blobs(60, 30, 150, '50,46,40', 0.13), blobs(40, 20, 100, '225,220,205', 0.12), specks(9000, 0.14), seams(512, 256, 5, '#4c4942')), all(fill('#a0a0a0'), blobs(90, 6, 40, '60,60,60', 0.18), specks(9000, 0.25), blobs(26, 3, 8, '0,0,0', 0.8), seams(512, 256, 7, '#202020')), 2.2, fill('#dcdcdc')),
  'real:ceil': () => real(all(fill('#55534f'), blobs(40, 30, 120, '20,20,20', 0.15), specks(6000, 0.12)), all(fill('#909090'), specks(8000, 0.3)), 1.6, fill('#e8e8e8')),
  'real:metal': () => real(all(fill('#8b9195'), blobs(30, 10, 60, '110,60,30', 0.22), specks(4000, 0.12)), all(fill('#808080'), specks(6000, 0.16)), 1.2, all(fill('#6a6a6a'), blobs(30, 10, 60, '220,220,220', 0.4)), 0.75, 1),
  'real:crate': () => real(all(fill('#94693f'), g => { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(40,20,5,${rnd() * 0.16})`; g.fillRect(rnd() * N, 0, 1 + rnd() * 3, N) } }, blobs(16, 20, 80, '40,25,10', 0.2), seams(64, 512, 5, '#2e1c0c')), all(fill('#a0a0a0'), g => { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.25})`; g.fillRect(rnd() * N, 0, 1 + rnd() * 2, N) } }, seams(64, 512, 7, '#101010')), 2.4, fill('#bcbcbc')),
  'real:hazard': () => real(all(fill('#cf9a1c'), stripes('#1b1a17'), blobs(40, 8, 50, '80,60,40', 0.35), specks(4000, 0.2)), all(fill('#909090'), blobs(40, 4, 24, '30,30,30', 0.4)), 1.8, fill('#8c8c8c'), 0.2),
  'real:door': () => real(all(fill('#cfccc0'), blobs(24, 20, 120, '90,80,60', 0.14), specks(3000, 0.08)), all(fill('#909090'), blobs(40, 10, 50, '70,70,70', 0.12)), 1, fill('#707070'), 0, 0.5),
  'real:red': () => pbr({ color: 0xa81710, roughness: 0.25, envMapIntensity: 0.8 }), 'real:trim': () => pbr({ color: 0x2f3233, roughness: 0.55, metalness: 0.4 }),
  'comic:floor': () => toon('#f4d35e', seams(256, 256, 8, '#1a1420')), 'comic:wall': () => toon('#3fa7d6', dots('#2479ad')), 'comic:ceil': () => toon('#e8f1f2'),
  'comic:metal': () => toon('#b9c6d3'), 'comic:crate': () => toon('#f79256', g => { g.fillStyle = '#1a1420'; for (let x = 0; x < N; x += 128) g.fillRect(x, 0, 6, N) }), 'comic:hazard': () => toon('#ffd400', stripes('#1a1420')),
  'comic:door': () => toon('#ffffff'), 'comic:red': () => toon('#ee2e31'), 'comic:trim': () => toon('#7b2d8b'), 
  'toy:floor': () => toy(0xf3dfc1), 'toy:wall': () => toy(0x8fd0c4), 'toy:wall2': () => toy(0xf6b8a8), 'toy:ceil': () => toy(0xfff6e6), 'toy:metal': () => toy(0x9db4e0), 'toy:crate': () => toy(0xf2a65a), 'toy:hazard': () => toy(0xffcf3f), 'toy:door': () => toy(0xffffff), 'toy:red': () => toy(0xf0524f), 'toy:trim': () => toy(0x7a6bb5),
  'neon:floor': () => pbr({ color: 0x0c0f1d, roughness: 0.22, metalness: 0.6, envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: image(all(fill('#000'), seams(256, 256, 3, '#0d5a78'))) }),
  'neon:wall': () => pbr({ color: 0x14162c, roughness: 0.4, metalness: 0.4, emissive: 0xffffff, emissiveMap: image(all(fill('#000'), seams(256, 512, 2, '#2a1a5c'))) }), 'neon:ceil': () => pbr({ color: 0x090a14, roughness: 0.6 }),
  'neon:metal': () => pbr({ color: 0x3a3f66, roughness: 0.25, metalness: 0.9, envMapIntensity: 0.9 }), 'neon:crate': () => pbr({ color: 0x15182e, roughness: 0.35, metalness: 0.5 }), 'neon:hazard': () => pbr({ color: 0x1c1420, roughness: 0.35, emissive: 0xffffff, emissiveMap: image(all(fill('#000'), stripes('#d07a00'))) }),
  'neon:door': () => pbr({ color: 0x1b2145, roughness: 0.25, metalness: 0.5, envMapIntensity: 0.7 }), 'neon:red': () => flat(0xff2448), 
})

type Style = 'real' | 'comic' | 'toy' | 'neon'
const HUB = 4, W = 3, F0 = 4.3, F1 = 11.3, H = 3.2

/** одна сторона зала; u вправо, v от центра зала */
function bay(s: Scene, k: number, st: Style, name: string) {
  const to = (u: number, v: number): [number, number] => k === 0 ? [u, v] : k === 1 ? [v, -u] : k === 2 ? [-u, -v] : [-v, u]
  const face = (['b', 'l', 'f', 'r'] as const)[k], m = (n: string) => `${st}:${n}`
  const geo = (n: string, g: THREE.BufferGeometry) => { g.rotateY(-k * Math.PI / 2); s.L.st.geo(n, g.index ? g.toNonIndexed() : g) }
  const solid = ([u0, u1, y0, y1, v0, v1]: Box) => { const [a, b] = to(u0, v0), [c, d] = to(u1, v1); s.box(Math.min(a, c), Math.max(a, c), y0, y1, Math.min(b, d), Math.max(b, d), 'dark', { hidden: true }) }
  const plain = (n: string, [u0, u1, y0, y1, v0, v1]: Box, uv = 2) => { const c = new THREE.Vector3((u0 + u1) / 2, (y0 + y1) / 2, -(v0 + v1) / 2); geo(n, boxGeo(u1 - u0, y1 - y0, v1 - v0, uv, c).translate(c.x, c.y, c.z)) }
  const round = (n: string, [u0, u1, y0, y1, v0, v1]: Box, r = 0.07) => geo(n, new RoundedBoxGeometry(u1 - u0, y1 - y0, v1 - v0, 3, Math.min(r, (u1 - u0) / 2.1, (y1 - y0) / 2.1, (v1 - v0) / 2.1)).translate((u0 + u1) / 2, (y0 + y1) / 2, -(v0 + v1) / 2))
  const grow = ([a, b, c, d, e, f]: Box, q: number): Box => [a - q, b + q, c - q, d + q, e - q, f + q]
  /** предмет: в каждом стиле своя обработка краёв */
  const prop = (n: string, b: Box, hard = true) => { if (st === 'toy') round(m(n), b); else plain(m(n), b); if (st === 'comic') plain('comic:ink', grow(b, 0.02)); if (hard) solid(b) }
  const pipe = (n: string, u: number, y: number, v: number, r: number, len: number, axis: 'y' | 'v') => { for (const [q, w] of st === 'comic' ? [[r, m(n)], [r + 0.02, 'comic:ink']] as [number, string][] : [[r, m(n)]] as [number, string][]) { const g = new THREE.CylinderGeometry(q, q, len, 20); if (axis === 'v') g.rotateX(Math.PI / 2); geo(w, g.translate(u, y, -v)) } }

  // коробка
  const shell: [string, Box][] = [['floor', [-W, W, -0.3, 0, F0, F1]], ['ceil', [-W - 0.3, W + 0.3, H, H + 0.3, F0, F1 + 0.3]], ['wall', [-W - 0.3, -W, 0, H, F0, F1 + 0.3]], ['wall', [W, W + 0.3, 0, H, F0, F1 + 0.3]], ['wall', [-W, W, 0, H, F1, F1 + 0.3]]]
  for (const [n, b] of shell) { solid(b); plain(m(n), b, st === 'comic' && n === 'wall' ? H : 2) }
  if (st === 'toy') { // мягкие плиты
    for (let i = 0; i < 7; i++) for (const y of [0, 1.6]) for (const q of [-1, 1]) round(m((i + (y ? 1 : 0)) % 2 ? 'wall' : 'wall2'), [q < 0 ? -W - 0.1 : W - 0.06, q < 0 ? -W + 0.06 : W + 0.1, y + 0.01, y + 1.59, F0 + i + 0.01, F0 + i + 0.99], 0.06)
    for (let i = 0; i < 6; i++) for (const y of [0, 1.6]) round(m((i + (y ? 1 : 0)) % 2 ? 'wall2' : 'wall'), [-W + i + 0.01, -W + i + 0.99, y + 0.01, y + 1.59, F1 - 0.06, F1 + 0.1], 0.06)
  } else { // плинтус и кромки
    const n = st === 'comic' ? 'black' : 'trim', q = st === 'real' ? 0.03 : 0.04, h = st === 'real' ? 0.14 : 0.04
    for (const u of [-W, W - q]) plain(m(n), [u, u + q, 0, h, F0, F1]); plain(m(n), [-W, W, 0, h, F1 - q, F1])
    if (st !== 'real') { const t = st === 'neon' ? 'pink' : 'black'; for (const u of [-W, W - q]) { plain(m(t), [u, u + q, H - q, H, F0, F1]); plain(m(t), [u, u + q, 0, H, F1 - q, F1]) } plain(m(t), [-W, W, H - q, H, F1 - q, F1]) }
  }
  if (st === 'neon') { // свечение вокруг трубок
    const lay = (n: string, across: number, len: number, u: number, y: number, v: number, how: 'floor' | 'side') => { const g = new THREE.PlaneGeometry(across, len); if (how === 'floor') g.rotateX(-Math.PI / 2); else g.rotateZ(Math.PI / 2).rotateY(Math.PI / 2); geo(n, g.translate(u, y, -v)) }
    const mid = (F0 + F1) / 2, len = F1 - F0
    for (const q of [-1, 1]) { lay('neon:gc', 2, len, q * W, 0.006, mid, 'floor'); lay('neon:gc', 1.6, len, q * (W - 0.006), 0, mid, 'side'); lay('neon:gp', 2, len, q * (W - 0.012), H, mid, 'side') }
    for (const [n, y, a] of [['neon:gc', 0, 1.6], ['neon:gp', H, 2]] as const) geo(n, new THREE.PlaneGeometry(a, W * 2).rotateZ(Math.PI / 2).translate(0, y, -(F1 - 0.008)))
  }

  // дверь
  prop('door', [-0.62, 0.62, 0, 2.3, F1 - 0.1, F1 - 0.02]); prop('metal', [0.38, 0.46, 0.95, 1.15, F1 - 0.17, F1 - 0.1], false)
  for (const b of [[-0.76, -0.64, 0, 2.44, F1 - 0.14, F1], [0.64, 0.76, 0, 2.44, F1 - 0.14, F1], [-0.76, 0.76, 2.32, 2.44, F1 - 0.14, F1]] as Box[]) prop('trim', b, false)
  const [ex, ef] = to(0, F1 - 0.15); s.exitSign(ex, 2.75, ef, true, face)
  // плита под потолком на двух штангах
  prop('hazard', [-1.1, 1.1, 2.35, 2.85, F0 + 2.8, F0 + 4.3]); for (const u of [-0.7, 0.7]) pipe('metal', u, 3.02, F0 + 3.55, 0.06, 0.36, 'y')
  // ящики
  prop('crate', [-2.7, -1.7, 0, 1, F0 + 1.2, F0 + 2.2]); prop('crate', [-2.55, -1.9, 1, 1.65, F0 + 1.35, F0 + 2]); prop('crate', [-2.65, -1.95, 0, 0.7, F0 + 2.5, F0 + 3.2])
  if (st === 'neon') for (const [a, b, c, d, e, f] of [[-2.7, -1.7, 0, 1, F0 + 1.2, F0 + 2.2], [-2.55, -1.9, 1, 1.65, F0 + 1.35, F0 + 2], [-2.65, -1.95, 0, 0.7, F0 + 2.5, F0 + 3.2]]) {
    const q = 0.012; for (const u of [a, b]) for (const v of [e, f]) plain('neon:trim', [u - q, u + q, c, d, v - q, v + q]); for (const u of [a, b]) plain('neon:trim', [u - q, u + q, d - q, d + q, e, f]); for (const v of [e, f]) plain('neon:trim', [a, b, d - q, d + q, v - q, v + q])
  }
  // кнопка и шипы
  prop('metal', [1.75, 2.05, 0, 0.95, F0 + 1.4, F0 + 1.7]); pipe('red', 1.9, 1, F0 + 1.55, 0.1, 0.12, 'y')
  prop('metal', [1.5, 2.8, 0, 0.06, F0 + 4.6, F0 + 6]); solid([1.5, 2.8, 0, 0.6, F0 + 4.6, F0 + 6])
  for (let u = 1.7; u < 2.75; u += 0.3) for (let v = F0 + 4.8; v < F0 + 5.9; v += 0.3) { for (const [r, n] of st === 'comic' ? [[0.09, m('red')], [0.115, 'comic:ink']] as [number, string][] : [[0.09, m(st === 'toy' || st === 'neon' ? 'red' : 'metal')]] as [number, string][]) geo(n, (st === 'toy' ? new THREE.CapsuleGeometry(0.08, 0.35, 6, 14) : new THREE.ConeGeometry(r, 0.55, 14)).translate(u, 0.32, -v)) }
  // труба под потолком
  pipe('metal', W - 0.3, 2.85, (F0 + F1) / 2, 0.09, F1 - F0, 'v')

  // притолока в текущем виде, на ней название
  const lint = to(-W, HUB), l2 = to(W, F0); s.box(Math.min(lint[0], l2[0]), Math.max(lint[0], l2[0]), 2.6, H, Math.min(lint[1], l2[1]), Math.max(lint[1], l2[1]), 'concrete')
  for (const [a, b] of [[-W - 1.3, -W], [W, W + 1.3]]) { const p = to(a, HUB), q = to(b, F0); s.box(Math.min(p[0], q[0]), Math.max(p[0], q[0]), 0, H, Math.min(p[1], q[1]), Math.max(p[1], q[1]), 'concrete') }
  const [nx, nf] = to(0, HUB - 0.02); s.sign(name, nx, 2.9, nf, 2.6, 0.46, face, { bg: '#1f6b48', fg: '#f0f4ea' })

  // свет: слабая общая лампа и один прожектор с неподвижной тенью
  const [lx, lf] = to(0.4, F0 + 2); s.lamp(lx, H - 0.1, lf, st === 'neon' ? 0x7a5cff : st === 'real' ? 0xffd9a8 : 0xfff1dc, st === 'neon' ? 3 : st === 'real' ? 2.5 : 3.5, 4.4, { mesh: st !== 'neon' })
  const [bx, bf] = to(0, F1 - 1.4); s.lamp(bx, st === 'neon' ? 0.4 : 2.9, bf, st === 'neon' ? 0x18c8ff : 0xfff1dc, st === 'neon' ? 3 : 1.5, 3.6, { mesh: false })
  if (st === 'neon') return
  const spot = new THREE.SpotLight(st === 'real' ? 0xffdcb0 : 0xffffff, st === 'real' ? 60 : 48, 14, 1.12, st === 'comic' ? 0.05 : 0.6, 1.6), p = to(1.3, F0 + 0.5), q = to(-0.4, F0 + 5)
  spot.position.copy(s.w(p[0], 3.05, p[1])); spot.target.position.copy(s.w(q[0], 0.4, q[1]))
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 0.15; spot.shadow.bias = -0.0008; spot.shadow.normalBias = 0.03; spot.shadow.radius = st === 'comic' ? 1 : 4
  spot.shadow.autoUpdate = false; spot.shadow.needsUpdate = true
  s.L.root.add(spot, spot.target)
}

export const STYLES: LevelDef = {
  n: 1, title: 'Стили графики', end: [0, 0, 0, 0, 0], start: { x: 0, y: 0, f: -2.6 },
  theme: { floor: 'tile', wall: 'concrete', ceil: 'dark', sky: 0xb8c2cc, ground: 0x4a3a2c, amb: 0.8, fog: 0x15171a, far: 46 },
  scenes: [{
    id: 'styles', title: 'Стили графики', at: [0, 0, 0], cp: { x: 0, y: 0, f: -2.6 }, route: [],
    build(s) {
      const e = HUB + 0.3
      s.box(-e, e, -0.3, 0, -e, e, 'tile'); s.box(-e, e, H, H + 0.3, -e, e, 'dark'); s.lamp(0, H - 0.12, 0, 0xffe8c8, 9, 6)
      s.sign('ЗДЕСЬ КАК СЕЙЧАС', 0, 0.01, 0, 2.6, 0.5, 'up')
      bay(s, 0, 'real', '1. РЕАЛИЗМ'); bay(s, 1, 'comic', '2. КОМИКС'); bay(s, 2, 'toy', '3. ИГРУШКА'); bay(s, 3, 'neon', '4. НЕОН')
    },
  }],
}

let env: THREE.Texture | null = null
/** то, для чего нужен экран: отражения и кто отбрасывает тень */
export function dress(root: THREE.Object3D, r: THREE.WebGLRenderer) {
  if (!env) { const p = new THREE.PMREMGenerator(r); env = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose() }
  for (const m of lit) if (!m.envMap) { m.envMap = env; m.needsUpdate = true }
  root.traverse(o => { const q = o as THREE.Mesh; if (!q.isMesh) return; const k = q.material as THREE.Material; q.receiveShadow = true; q.castShadow = !k.transparent && !(k instanceof THREE.MeshBasicMaterial) && !k.userData.ceil })
}
