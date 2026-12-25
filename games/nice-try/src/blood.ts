import * as THREE from 'three'

/** Немного крови при гибели: капли летят перед камерой, падают и остаются пятнами до пересборки комнаты */
export class Blood {
  private n = 40; private at = 0
  private drops = Array.from({ length: this.n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0, down: false }))
  private mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshBasicMaterial({ color: 0x8c0f12 }), this.n)
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private s = new THREE.Vector3(); private dir = new THREE.Vector3()
  constructor(scene: THREE.Scene) { this.mesh.frustumCulled = false; this.mesh.visible = false; scene.add(this.mesh) }
  clear() { for (const d of this.drops) d.r = 0; this.at = 0; this.mesh.visible = false }
  spill(cam: THREE.Camera, floor: number, n: number) {
    cam.getWorldDirection(this.dir); this.mesh.visible = true
    const rnd = (k: number) => (Math.random() - 0.5) * k
    for (let i = 0; i < n; i++) {
      const d = this.drops[this.at++ % this.n]
      d.p.copy(cam.position).addScaledVector(this.dir, 0.5); d.p.y = Math.max(floor + 0.05, d.p.y - 0.2)
      d.v.copy(this.dir).multiplyScalar(0.8 + Math.random() * 1.6).add(this.s.set(rnd(3), 0.6 + Math.random() * 1.8, rnd(3))); d.r = 0.012 + Math.random() * 0.022; d.down = false
    }
  }
  tick(dt: number, floor: number) {
    if (!this.mesh.visible) return
    this.drops.forEach((d, i) => {
      if (d.r && !d.down) { d.v.y -= 12 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < floor + 0.01 && d.v.y < 0) { d.p.y = floor + 0.012; d.down = true } }
      this.s.set(d.r, d.r, d.r); if (d.down) this.s.set(d.r * 3.2, 0.002, d.r * 3.2)
      this.mesh.setMatrixAt(i, this.m.compose(d.p, this.q, this.s))
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }
}
