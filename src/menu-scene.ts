import * as THREE from 'three'
import { boxGeo, mat, signMat } from './core/mats'
import { dress } from './rooms/styles'
/** Декорация главного меню: дверь, а перед ней уже обвалился пол. Физики и ловушек нет. Рисуется только когда что-то движется, в остальное время стоит последний кадр */
const T = 0.8, DOOR = { x: 1.6, w: 1.02, h: 2.12 }, HOLE = { x0: 0, x1: 4, z0: 1.6, z1: 4 }, H = 3.5
const X0 = -11.2, X1 = 8, Z1 = 9.6
export class MenuScene {
  private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60); private root = new THREE.Group()
  private hinge = new THREE.Group(); private open = 0.62; private want = 0.62
  private loose!: THREE.Mesh; private fall = -1; private idle = 0; private next = 14; private dirty = true
  /** спокойный режим: один неподвижный кадр */
  still = matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  constructor(private r: THREE.WebGLRenderer) {
    const s = this.s, g = this.root; s.background = new THREE.Color(0x0b0c12); s.fog = new THREE.Fog(0x0b0c12, 9, 21)
    const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: string | THREE.Material, to: THREE.Object3D = g) => { const c = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), q = new THREE.Mesh(boxGeo(x1 - x0, y1 - y0, z1 - z0, 2, c), typeof m === 'string' ? mat(m) : m); q.position.copy(c); to.add(q); return q }
    const l = DOOR.x - DOOR.w / 2, r1 = DOOR.x + DOOR.w / 2, yellow = new THREE.MeshStandardMaterial({ color: 0xe0a010, roughness: 0.6, emissive: 0xd08a00, emissiveIntensity: 0.22 }), stone = new THREE.MeshStandardMaterial({ color: 0x9a9184, roughness: 0.9 }), frame = new THREE.MeshStandardMaterial({ color: 0x2f2b27, roughness: 0.6 }), warm = new THREE.MeshBasicMaterial({ color: 0xffe9a8 })
    // стена с проёмом, потолок, боковая стена
    box(X0, l, 0, H, -0.3, 0, 'real:wall'); box(r1, X1, 0, H, -0.3, 0, 'real:wall'); box(l, r1, DOOR.h, H, -0.3, 0, 'real:wall'); box(X0, X1, H, H + 0.2, -0.3, Z1, 'real:ceil'); box(X1, X1 + 0.3, 0, H, -0.3, Z1, 'real:wall')
    for (const [a, b] of [[l - 0.1, l], [r1, r1 + 0.1]]) box(a, b, 0, DOOR.h + 0.1, -0.02, 0.06, frame); box(l, r1, DOOR.h, DOOR.h + 0.1, -0.02, 0.06, frame)
    const glow = box(l - 0.4, r1 + 0.6, 0, DOOR.h + 0.3, -1.12, -1.1, warm); glow.name = 'glow'; box(l - 0.4, r1 + 0.6, -0.1, 0, -1.1, 0, 'real:floor')
    // дверь на левой петле, приоткрыта внутрь
    this.hinge.position.set(l + 0.01, 0, -0.06); g.add(this.hinge); box(0, DOOR.w - 0.03, 0.02, DOOR.h - 0.02, -0.05, 0, yellow, this.hinge)
    box(DOOR.w - 0.17, DOOR.w - 0.09, 0.95, 1.13, 0, 0.03, frame, this.hinge); box(DOOR.w - 0.34, DOOR.w - 0.12, 1.04, 1.075, 0.03, 0.07, frame, this.hinge)
    // знак выхода
    const man = (c: CanvasRenderingContext2D, w: number, h: number) => { const k = h / 100, X = w / 2 - 34 * k, L = (...p: number[]) => { c.beginPath(); c.moveTo(X + p[0] * k, p[1] * k); for (let i = 2; i < p.length; i += 2) c.lineTo(X + p[i] * k, p[i + 1] * k); c.stroke() }; c.strokeStyle = c.fillStyle = '#eafff0'; c.lineWidth = 9 * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.arc(X + 46 * k, 20 * k, 8 * k, 0, 7); c.fill(); L(40, 35, 33, 58); L(33, 58, 48, 68, 42, 86); L(33, 58, 24, 74, 8, 76); L(40, 37, 54, 48, 66, 42); L(39, 36, 24, 38, 16, 50) }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.4), signMat('', 0.72, 0.4, '#0c8a47', '#4dff9a', man, 'menuman')); sign.position.set(DOOR.x, DOOR.h + 0.42, 0.09); g.add(sign); box(DOOR.x - 0.38, DOOR.x + 0.38, DOOR.h + 0.2, DOOR.h + 0.64, 0, 0.08, frame)
    // пол по плиткам; вокруг провала часть просела и покосилась
    const wob = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5 }
    let n = 0; for (let x = X0; x < X1 - 0.01; x += T) for (let z = 0; z < Z1 - 0.01; z += T) {
      n++; const cx = x + T / 2, cz = z + T / 2; if (cx > HOLE.x0 && cx < HOLE.x1 && cz > HOLE.z0 && cz < HOLE.z1) continue
      const near = cx > HOLE.x0 - T && cx < HOLE.x1 + T && cz > HOLE.z0 && cz < HOLE.z1 + T, q = box(x + 0.006, x + T - 0.006, -0.34, 0, z + 0.006, z + T - 0.006, 'real:floor')
      if (near) { q.rotation.set(wob(n, 1) * 0.1, wob(n, 2) * 0.05, wob(n, 3) * 0.1); q.position.y -= 0.02 + (wob(n, 4) + 0.5) * 0.09 }
      if (Math.abs(cx - (HOLE.x0 - T / 2)) < 0.01 && Math.abs(cz - (HOLE.z0 + T * 1.5)) < 0.01) this.loose = q
    }
    box(HOLE.x0 - 0.1, HOLE.x1 + 0.1, 0.002, 0.02, HOLE.z0 - 0.2, HOLE.z0 - 0.01, 'real:hazard'); box(HOLE.x0 - 1.2, HOLE.x1 + 1.2, -4.1, -4, HOLE.z0 - 1, HOLE.z1 + 1.4, new THREE.MeshBasicMaterial({ color: 0x050507 }))
    // плитки в полёте и крошка
    for (const [x, y, z, a, b, c, k] of [[1.35, -0.35, 2.9, 0.7, 0.5, 0.6, 1], [2.55, -0.95, 3.1, 1.1, 0.2, -0.5, 0.75]]) { const q = box(-T / 2 * k, T / 2 * k, -0.07, 0.07, -T / 2 * k, T / 2 * k, 'real:floor'); q.position.set(x, y, z); q.rotation.set(a, b, c) }
    for (let i = 0; i < 16; i++) { const k = 0.018 + (wob(i, 5) + 0.5) * 0.05, q = box(-k, k * 1.4, -k, k * 0.6, -k * 0.8, k, stone); q.position.set(2 + wob(i, 6) * 3, -0.45 + wob(i, 7) * 1.1, 2.9 + wob(i, 8) * 1.6); q.rotation.set(i, i * 2, i * 3) }
    s.add(g); dress(g, r); glow.castShadow = false
    // свет: слабый общий, тёплая полоса из-за двери, зелень от знака
    s.add(new THREE.HemisphereLight(0x8a90a8, 0x2a211a, 0.16))
    const top = new THREE.SpotLight(0xffb878, 34, 17, 0.9, 1, 1.5); top.position.set(4.2, 3.4, 6); top.target.position.set(2.3, 0.7, 0.6); top.castShadow = true; top.shadow.mapSize.set(1024, 1024); top.shadow.bias = -0.0006; top.shadow.normalBias = 0.03
    const slit = new THREE.SpotLight(0xffb04a, 85, 14, 0.75, 0.35, 1.3); slit.position.set(r1 + 0.42, 1.9, -1); slit.target.position.set(l - 1.6, 0, 3.4); slit.castShadow = true; slit.shadow.mapSize.set(1024, 1024); slit.shadow.camera.near = 0.2; slit.shadow.bias = -0.0008; slit.shadow.normalBias = 0.02
    const green = new THREE.PointLight(0x3dff8c, 1.6, 3.2, 1.6); green.position.set(DOOR.x, DOOR.h + 0.45, 0.45); const spill = new THREE.PointLight(0xffb04a, 1.1, 3.5, 1.6); spill.position.set(r1 - 0.1, 0.9, 0.35)
    s.add(top, top.target, slit, slit.target, green, spill); this.turn()
  }
  private turn() { this.hinge.rotation.y = this.open }
  /** наведение на «Начать» приоткрывает дверь шире */
  hover(on: boolean) { this.want = on && !this.still ? 0.86 : 0.62; this.idle = 0 }
  wake() { this.idle = 0 }
  redraw() { this.dirty = true }
  /** дверь всегда попадает в нужное место экрана: на широком справа, на телефоне справа сверху */
  private frame() {
    const w = innerWidth, h = innerHeight, c = this.cam, slim = w / h < 0.9; c.aspect = w / h; c.fov = slim ? 54 : 38; c.position.set(slim ? 3.6 : 4.5, 1.72, slim ? 9.2 : 8.7); c.rotation.set(0, slim ? 0.2 : 0.36, 0, 'YXZ'); c.updateProjectionMatrix(); c.updateMatrixWorld()
    const p = new THREE.Vector3(DOOR.x, DOOR.h / 2, 0).project(c); c.projectionMatrix.elements[8] += p.x - (slim ? 0.46 : 0.52); c.projectionMatrix.elements[9] += p.y - (slim ? 0.34 : 0.1); c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  }
  tick(dt: number) {
    if (this.open !== this.want) { const d = this.want - this.open; this.open = Math.abs(d) < 0.004 ? this.want : this.open + d * Math.min(1, dt * 9); this.turn(); this.dirty = true }
    if (!this.still && this.fall < 0 && (this.idle += dt) > this.next) this.fall = 0 // минутка покоя: одна плитка тихо срывается
    if (this.fall >= 0 && this.fall < 2) { this.fall += dt; const q = this.loose, t = this.fall; if (t < 0.5) q.rotation.z = -0.12 * (t / 0.5) ** 2; else { const k = t - 0.5; q.position.y = -0.2 - 5 * k * k; q.position.x += dt * 0.35; q.rotation.z = -0.12 - k * 2.2; q.rotation.x += dt * 0.7 } if (t >= 2) q.visible = false; this.dirty = true }
    if (!this.dirty) return
    this.dirty = false; this.r.shadowMap.needsUpdate = true; this.frame(); this.r.render(this.s, this.cam)
  }
}
