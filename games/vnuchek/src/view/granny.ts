import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { floorY, LY, ROCK } from '../sim/map'
import type { Game } from '../sim/game'
import { Dyn } from './scene'
const ease = (o: THREE.Object3D, k: 'x' | 'y' | 'z', v: number, t: number) => { o.rotation[k] += (v - o.rotation[k]) * t }
/** Старуха: части тела из granny.glb, ходит, держит лампу, бросается */
export class GrannyView {
  root = new THREE.Group(); private n: Record<string, THREE.Object3D> = {}; private dyn!: Dyn; lamp = new THREE.PointLight(0xffa04c, 0, 10, 1.6); private lantern = new THREE.Group(); private head!: THREE.Mesh; private ph = 0; private t = 0; private tw = 0; private twv = 0; private y0 = new Map<string, number>(); private glow!: THREE.Mesh; shadows = true; private scream = 0
  async load(url: string) {
    const g = await new GLTFLoader().loadAsync(url); this.root.add(g.scene); const M = new Map<string, THREE.Material>()
    g.scene.traverse(o => { this.n[o.name] = o; this.y0.set(o.name, o.position.y); const m = o as THREE.Mesh; if (!m.isMesh) return; const name = (m.material as THREE.Material).name; if (!M.has(name)) M.set(name, new THREE.MeshLambertMaterial({ vertexColors: true, side: name === 'cloth' ? THREE.DoubleSide : THREE.FrontSide, emissive: name === 'eye' ? 0x23261f : 0 })); m.material = M.get(name)!; m.frustumCulled = false })
    this.head = this.n.head as THREE.Mesh; this.dyn = new Dyn(g.scene); for (const k of ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'torso', 'head', 'footL', 'footR']) if (!this.n[k]) throw new Error('в модели нет узла ' + k)
    const L = this.lantern, me = new THREE.MeshLambertMaterial({ color: 0x3a3630 }), c = (r: number, r2: number, h: number, y: number, m: THREE.Material = me) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 12), m); o.position.y = y; L.add(o); return o }; c(0.055, 0.06, 0.05, -0.27); c(0.05, 0.03, 0.03, -0.075); c(0.02, 0.02, 0.03, -0.05); this.glow = c(0.036, 0.036, 0.15, -0.165, new THREE.MeshBasicMaterial({ color: 0xffb860, transparent: true, opacity: 0.85 })); for (const a of [0, 1.57, 3.14, 4.71]) { const o = c(0.004, 0.004, 0.18, -0.165); o.position.x = Math.cos(a) * 0.047; o.position.z = Math.sin(a) * 0.047 } const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.004, 6, 16), me); ring.position.y = -0.015; L.add(ring)
    this.root.add(L); L.add(this.lamp); this.lamp.position.y = -0.16; this.lamp.castShadow = true; this.lamp.shadow.mapSize.set(256, 256); this.lamp.shadow.camera.near = 0.09; this.lamp.shadow.camera.far = 10; this.lamp.shadow.bias = -0.006; this.lamp.shadow.normalBias = 0.05; this.lamp.shadow.autoUpdate = false
  }
  private morph(v: number) { const m = this.head.morphTargetInfluences; if (m) m[0] = v }
  menu(t: number) { this.root.visible = true; this.root.position.set(17.5, 0, 20.05); this.root.rotation.y = 0.12; this.pose(0.1, 0, 0.016, 0, false); this.lampPos(); this.lamp.intensity = 1.6 + Math.sin(t * 9) * 0.12; this.dyn.at(1, 17.5, 1.3, 20.3); this.lamp.shadow.needsUpdate = this.shadows; this.n.head.rotation.z = 0.12 * Math.sin(t * 0.3); this.morph(0) }
  /** спина, взгляд вниз, время кадра, скорость, тянет руки */
  private pose(lean: number, sit: number, dt: number, speed: number, reach: boolean) {
    const N = this.n, k = Math.min(1, dt * 7), s = Math.sin(this.ph), c = Math.cos(this.ph), w = Math.min(1, speed / 1.4)
    N.torso.position.y = this.y0.get('torso')! + Math.abs(c) * 0.018 * w; ease(N.torso, 'x', lean + 0.02 * Math.sin(this.t * 1.1), k); ease(N.torso, 'z', s * 0.055 * w, k); ease(N.torso, 'y', s * 0.07 * w, k)
    ease(N.head, 'x', -lean * 0.75, k); ease(N.head, 'y', this.tw, Math.min(1, dt * 22)); ease(N.head, 'z', this.tw * 0.6 + Math.sin(this.t * 0.5) * 0.05, k)
    ease(N.armR, 'x', reach ? -0.95 : -0.42 + lean * -0.4, k); ease(N.foreR, 'x', reach ? -0.7 : -1.05, k); ease(N.armR, 'z', -0.1, k)
    ease(N.armL, 'x', reach ? -1.45 - lean * 0.5 + Math.sin(this.t * 11) * 0.06 : -s * 0.32 * w - lean, k); ease(N.foreL, 'x', reach ? -0.22 : -0.22 - 0.12 * w, k); ease(N.armL, 'z', 0.08, k); ease(N.handL, 'x', reach ? -0.45 : 0, k)
    N.footL.rotation.x = s * 0.42 * w; N.footR.rotation.x = -s * 0.42 * w; N.skirt.scale.set(1 + sit * 0.1, 1, 1 + Math.abs(s) * 0.05 * w + sit * 0.35); N.skirt.position.y = -sit * 0.42
    this.twv -= dt; if (this.twv < 0) { this.twv = 0.12 + Math.random() * (this.tw ? 2.5 : 0.5); this.tw = Math.random() < 0.4 ? (Math.random() - 0.5) * 0.6 : 0 }
  }
  private lampPos() { this.root.updateMatrixWorld(true); const p = new THREE.Vector3(0, -0.17, 0.02).applyMatrix4(this.n.handR.matrixWorld); this.lantern.position.copy(this.root.worldToLocal(p)); this.lantern.rotation.set(Math.sin(this.t * 2.1) * 0.08, 0, Math.sin(this.ph) * 0.12) }
  frame(g: Game, dt: number, cam: THREE.PerspectiveCamera, face: number, n: number) {
    const G = g.g; this.t += dt; const near = G.st !== 'gone' && (Math.abs(G.l - g.p.l) < 2 || face > 0); this.root.visible = near; if (!near) { this.lamp.intensity = 0; return }
    this.ph += G.speed * dt * (G.speed > 2.8 ? 3.1 : 4.4)
    if (face > 0) { // поймала: лицо в лицо
      const f = new THREE.Vector3(-Math.sin(g.p.yaw), 0, -Math.cos(g.p.yaw)), q = Math.min(1, face * 5), d = 1.15 - 0.62 * q; this.scream += ((face < 2.3 ? 1 : 0.2) - this.scream) * Math.min(1, dt * 16); this.root.rotation.y = Math.atan2(-f.x, -f.z); this.pose(0.1, 0, dt, 0, true); this.n.head.rotation.set(0.02 + Math.sin(this.t * 41) * 0.035, Math.sin(this.t * 33) * 0.05, Math.sin(this.t * 27) * 0.09)
      this.root.position.set(cam.position.x + f.x * d, cam.position.y - 1.60, cam.position.z + f.z * d); this.root.updateMatrixWorld(true); const h = new THREE.Vector3(0, 0.12, 0.05).applyMatrix4(this.head.matrixWorld); this.root.position.x += cam.position.x + f.x * d - h.x; this.root.position.z += cam.position.z + f.z * d - h.z; this.root.position.y += cam.position.y - 0.02 - h.y
      cam.rotation.set(Math.sin(this.t * 37) * 0.012, g.p.yaw + Math.sin(this.t * 31) * 0.012, Math.sin(this.t * 29) * 0.03); this.morph(this.scream); this.lampPos(); this.lamp.intensity = 1.7 + Math.random() * 0.7; this.dyn.at(g.p.l, cam.position.x, cam.position.y, cam.position.z, dt); this.lamp.shadow.needsUpdate = this.shadows; return
    }
    this.scream = 0; const sit = G.st === 'sit' ? 1 : 0; this.morph(G.st === 'chase' ? 0.35 + 0.12 * Math.sin(this.t * 13) : 0)
    this.root.position.set(G.x, floorY(G.l, G.x, G.z) - sit * 0.02, G.z); if (sit) this.root.position.set(ROCK.x, 0.02, ROCK.z); this.root.rotation.y = G.yaw
    const lean = sit ? 0.28 : G.st === 'sleep' ? 0.55 : G.st === 'tuck' ? 0.72 : G.st === 'check' && G.t > 0 ? 0.42 : G.st === 'chase' ? 0.34 : 0.13; this.pose(lean, sit, dt, G.speed, G.st === 'chase' || G.st === 'pull'); if (sit || G.st === 'sleep') this.n.head.rotation.x = 0.35
    this.lampPos(); const far = Math.hypot(G.x - g.p.x, G.z - g.p.z), on = far < 16; this.lamp.intensity = on ? 2.5 * (0.9 + 0.1 * Math.sin(this.t * 13) * Math.sin(this.t * 7.3)) * (g.fury > 0 ? 1.4 : 1) : 0; if (on && this.shadows && (G.l === g.p.l || far < 7)) { if (n % 2 === 0) this.lamp.shadow.needsUpdate = true }
    this.dyn.at(G.l, G.x, LY[G.l] + (this.root.position.y - LY[G.l]) + 1.25, G.z, dt)
  }
}
