import * as THREE from 'three'
import { mat } from './mats'
/** Белый человек со знака выхода: тень, дублёр, фигурка на экране. */
export interface Pose { crouch: number; phase: number; speed: number; air: boolean }
export class Dummy {
  root = new THREE.Group()
  private body = new THREE.Group(); private head: THREE.Mesh
  private arms: THREE.Group[] = []; private legs: { hip: THREE.Group; knee: THREE.Group }[] = []
  constructor(material = 'man', plate = false) {
    const m = mat(material)
    const bx = (w: number, h: number, d: number, y: number) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.y = y; return q }
    this.root.add(this.body)
    this.body.add(bx(0.42, 0.6, 0.24, 0.3))
    this.head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), m); this.head.position.y = 0.79; this.body.add(this.head)
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(); arm.position.set(s * 0.28, 0.55, 0); arm.add(bx(0.11, 0.36, 0.12, -0.16))
      const fore = new THREE.Group(); fore.position.y = -0.33; fore.rotation.x = 0.7; fore.add(bx(0.1, 0.32, 0.1, -0.13)); arm.add(fore)
      this.body.add(arm); this.arms.push(arm)
      const hip = new THREE.Group(); hip.position.x = s * 0.11; hip.add(bx(0.16, 0.44, 0.17, -0.2))
      const knee = new THREE.Group(); knee.position.y = -0.42; knee.add(bx(0.14, 0.46, 0.14, -0.21)); const foot = bx(0.14, 0.08, 0.28, -0.42); foot.position.z = -0.07; knee.add(foot)
      hip.add(knee); this.root.add(hip); this.legs.push({ hip, knee })
    }
    if (plate) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 1.3), mat('steel')); p.name = 'plate'; p.position.y = 1.02; this.root.add(p); this.plate = p
    }
  }
  plate: THREE.Mesh | null = null
  pose(p: Pose) {
    const k = Math.min(1, p.speed / 5), sw = p.air ? 0.8 : Math.sin(p.phase * 3.6) * (0.35 + 0.6 * k) * Math.min(1, p.speed), c = p.crouch
    const hipY = 0.88 - c * 0.42
    this.body.position.y = hipY; this.body.rotation.x = -(0.05 + 0.2 * k * Math.min(1, p.speed)) - c * 0.95
    this.arms[0].rotation.x = -sw * 1.1; this.arms[1].rotation.x = sw * 1.1
    this.legs.forEach((l, i) => {
      const s = i ? -sw : sw
      l.hip.position.y = hipY; l.hip.rotation.x = s + c * 1.15; l.knee.rotation.x = -Math.max(0, -s) * 1.2 - 0.1 - c * 2
    })
    if (this.plate) this.plate.visible = c > 0.6
  }
}
