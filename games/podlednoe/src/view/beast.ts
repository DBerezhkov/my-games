/** То, что внизу: морда, пасть, два слепых глаза, тело из кусков, плавники. Всё двигается от правил */
import * as THREE from 'three'
import { at, type Dyn, type Stage } from '../../../../shared/horror/stage'
import type { Game } from '../sim/game'
const EYES = [[-0.8, 0.28, -0.344], [0.8, 0.28, -0.344]], JAW = [0, 0.05, 0.1]
export class BeastView {
  root = new THREE.Group(); private jaw: THREE.Object3D; private eyes: THREE.Object3D[] = []; private segs: THREE.Object3D[] = []; private fins: THREE.Object3D[] = []; private lit: Dyn[] = []; private eyeLit: Dyn[] = []; private t = 0; private open = 0; private pitch = 0; private bend = 0; private v = new THREE.Vector3(); private roll = 0
  constructor(s: Stage) {
    const put = (n: string, up: THREE.Object3D, l = this.lit) => { const o = s.make(n), g = new THREE.Group(); g.add(o.g); up.add(g); l.push(o.d); return g }; put('b_head', this.root); this.jaw = at(put('b_jaw', this.root), JAW[0], JAW[1], JAW[2]); for (const e of EYES) this.eyes.push(at(put('b_eye', this.root, this.eyeLit), e[0], e[1], e[2]))
    let up: THREE.Object3D = this.root; for (let i = 0; i < 7; i++) { up = at(put(`b_seg${i}`, up), 0, 0, i ? -1.5 : -0.75); this.segs.push(up) } at(put('b_tail', up), 0, 0, -1.1); for (const k of [1, -1]) { const f = at(put('b_fin', this.segs[0]), k * 1.15, -0.25, -0.2); f.scale.x = k; this.fins.push(f) } this.root.traverse(o => { o.frustumCulled = false; o.castShadow = false }); this.root.rotation.order = 'YXZ'; s.scene.add(this.root)
  }
  private glow(k: number, e: number) { const set = (l: Dyn[], a: number, b: number, c: number) => { for (const d of l) { const q = d.light.image.data as Float32Array; q[0] = a; q[1] = b; q[2] = c; d.light.needsUpdate = true } }; set(this.lit, 0.018 * k, 0.03 * k, 0.034 * k); set(this.eyeLit, 0.3 * e, 0.38 * e, 0.38 * e) }
  private swim(dt: number, v: number, turn: number) { this.t += dt * (0.5 + v * 0.42); this.bend += (turn - this.bend) * Math.min(1, dt * 2); this.segs.forEach((s, i) => { s.rotation.y = -this.bend * 0.16 + Math.sin(this.t * 2.1 - i * 0.75) * (0.05 + i * 0.022) * (0.5 + v * 0.16); s.rotation.x = Math.sin(this.t * 0.9 - i * 0.6) * 0.025 }); this.fins.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (0.25 * Math.sin(this.t * 1.5) - 0.05); f.rotation.y = (i ? -1 : 1) * 0.12 * Math.sin(this.t * 1.5 + 1) }) }
  /** глаза следят за точкой мира */
  private watch(x: number, y: number, z: number) { this.root.updateMatrixWorld(true); for (const e of this.eyes) { const p = this.v.set(x, y, z); this.root.worldToLocal(p); p.sub(e.position).normalize(); const a = Math.atan2(p.x, p.z), b = Math.min(0.62, Math.acos(Math.max(-1, Math.min(1, p.y)))); e.quaternion.setFromAxisAngle(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), b) } }
  /** где губа: отсюда тянутся лески */
  lip(i: number, out: THREE.Vector3) { return out.set((i / 7 - 0.5) * 1.9, 0.42, 0.72).applyMatrix4(this.root.matrixWorld) }
  frame(g: Game, dt: number) {
    const b = g.b, dead = b.st === 'dead', wind = b.st === 'wind'; this.swim(dead ? dt * 0.05 : dt, dead ? 0 : b.v, b.turn); const P = wind ? -0.5 * Math.min(1, b.t) : 0; this.pitch += (P - this.pitch) * Math.min(1, dt * 3); this.roll += ((dead ? 1.35 : -b.turn * 0.18) - this.roll) * Math.min(1, dt * (dead ? 0.4 : 2)); this.open += ((wind ? Math.min(0.75, b.t * 0.6) : dead ? 0.6 : 0.05 + 0.04 * Math.sin(this.t)) - this.open) * Math.min(1, dt * 5); this.jaw.rotation.x = this.open; this.root.position.set(b.x, dead ? Math.min(-0.75, -2 + b.t * 0.05) : b.y, b.z); this.root.rotation.set(this.pitch, b.yaw, this.roll); this.root.visible = b.y > -5.2; const k = Math.max(0.15, 1 + (b.y + 1.6) * 0.42); this.glow(k, dead ? 0.15 : 0.35 + 0.65 * k); this.watch(g.p.x, 1.4, g.p.z)
  }
  /** поимка: морда во весь экран, пасть раскрывается */
  grab(cam: THREE.PerspectiveCamera, t: number, dt: number) {
    this.swim(dt, 2, 0); this.root.visible = true; const d = t < 0.35 ? 5 - t * 7 : 2.75 - Math.min(1, (t - 0.35) / 1.5) * 0.95, q = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), M = new THREE.Matrix4(), y = new THREE.Vector3(0, 0, 1).applyQuaternion(cam.quaternion), z = new THREE.Vector3(0, -1, 0).applyQuaternion(cam.quaternion), x = new THREE.Vector3().crossVectors(y, z); M.makeBasis(x, y, z); this.root.quaternion.setFromRotationMatrix(M); const j = Math.sin(t * 47) * 0.012 * Math.min(1, t * 3); this.root.position.copy(cam.position).addScaledVector(q, d).addScaledVector(z, -0.12 + j).addScaledVector(x, j * 0.7); this.open = t < 0.5 ? 0.1 : Math.min(1.05, 0.1 + (t - 0.5) * 1.1); this.jaw.rotation.x = this.open; this.glow(3.2, 1.5); this.watch(cam.position.x, cam.position.y, cam.position.z)
  }
}
