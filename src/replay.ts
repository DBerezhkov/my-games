import * as THREE from 'three'
import { Core } from './core/core'
import { Dummy } from './core/dummy'
import { Level, type LevelDef } from './core/level'
import { mat } from './core/mats'
import type { Sound } from './core/sound'
import { EVERY, type Tape } from './tape'
/** Повтор: удачная попытка играется заново, остальные бегут рядом толпой и гибнут там же, где погибли */
export class Replay {
  core: Core; t = 0; done = false; alive = 0
  private hold = 0; private acc = 0; private speed: number
  private me = new Dummy('yellow'); private g = new THREE.Group(); private red = new THREE.MeshBasicMaterial({ color: 0x8c0f12 }); private geo = [new THREE.BoxGeometry(0.44, 1.3, 0.3), new THREE.SphereGeometry(0.17, 10, 8), new THREE.CylinderGeometry(0.55, 0.55, 0.01, 14)]
  private crowd: THREE.InstancedMesh[]; private losers
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private a = new THREE.Vector3(); private s = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0); private eye = new THREE.Vector3(); private to = new THREE.Vector3(); private phase = 0
  constructor(public tape: Tape, levels: LevelDef[], sound: Sound, stage: (l: Level) => void) {
    const c = this.core = new Core(levels); c.peek = true; c.sound = sound; c.halfFov = tape.fov; c.onLevel = stage; c.next = () => { this.done = true }
    c.load(tape.room, 0, tape.resumed); c.useHeld = tape.held
    this.speed = Math.min(3, Math.max(1, tape.ticks / 120 / 30)); this.losers = tape.takes.slice(0, -1).filter(k => k.why && k.p.length); this.alive = this.losers.length + 1
    this.crowd = this.geo.map((g, i) => { const q = new THREE.InstancedMesh(g, i === 2 ? this.red : mat('man'), Math.max(1, this.losers.length)); q.frustumCulled = false; q.count = this.losers.length; this.g.add(q); return q }); this.g.add(this.me.root); c.level.root.add(this.g)
  }
  /** один шаг физики, для проверки без картинки */
  step() { if (this.done || this.t >= this.tape.ticks) return; this.core.tick(this.tape.input(this.t++)) }
  /** false - повтор окончен */
  tick(dt: number): boolean {
    this.acc += dt * this.speed; while (this.acc >= Level.DT) { this.acc -= Level.DT; this.step() }
    if (this.done || this.t >= this.tape.ticks) this.hold += dt
    this.pose(dt); return this.hold < 1.3
  }
  private pose(dt: number) {
    const K = this.core.level.st.k, p = this.core.player, i = Math.floor(this.t / EVERY); let live = 1
    const put = (k: number, n: number, x: number, y: number, z: number, sx: number, sy: number) => this.crowd[k].setMatrixAt(n, this.m.compose(this.a.set(x * K, y, z * K), this.q, this.s.set(sx, sy, sx)))
    this.losers.forEach((l, n) => {
      const last = l.p.length / 5 - 1, dead = i > last, o = Math.min(i, last) * 5, [x, y, z, yaw, low] = l.p.slice(o, o + 5), h = low ? 0.6 : 1; if (!dead) live++
      this.q.setFromAxisAngle(this.up, yaw)
      if (dead) { put(0, n, x, y + 0.07, z, 1.4, 0.08); put(1, n, x, y + 0.1, z - 0.2, 1.2, 0.5); put(2, n, x, y + 0.015, z, 1, 1) } else { put(0, n, x, y + 0.65 * h, z, 1, h); put(1, n, x, y + 1.5 * h, z, 1, 1); put(2, n, x, -999, z, 0.001, 0.001) }
    })
    for (const q of this.crowd) q.instanceMatrix.needsUpdate = true; this.alive = live
    const v = Math.hypot(p.vel.x, p.vel.z); this.phase += v * dt * this.speed; this.me.root.position.set(p.pos.x * K, p.pos.y, p.pos.z * K); this.me.root.rotation.y = p.yaw; this.me.pose({ crouch: +p.crouch, phase: this.phase, speed: v, air: !p.ground })
  }
  /** камера летит следом под потолком */
  camera(cam: THREE.Camera, dt: number) {
    const l = this.core.level, K = l.st.k, p = this.core.player.pos, r = l.rooms[0], y = Math.max(-1, p.y), first = !this.eye.lengthSq()
    const f = Math.max(r.f0 + 0.3, -p.z - 2.6), k = first ? 1 : 1 - Math.exp(-dt * 5)
    this.eye.lerp(this.a.set(p.x * 0.45 * K, Math.min(Math.max(r.y0, r.y1) + r.h - 0.35, y + 2.7), -f * K), k); this.to.lerp(this.s.set(p.x * 0.7 * K, y + 0.9, (p.z - 0.8) * K), k)
    cam.position.copy(this.eye); cam.lookAt(this.to)
  }
  dispose() { this.core.level.dispose(); this.crowd.forEach(c => c.dispose()); this.geo.forEach(g => g.dispose()); this.red.dispose() }
}
/** Запись вертикального ролика: кадр игры и подписи поверх, вместе со звуком */
export class Clip {
  static W = 720; static H = 1280
  private c = document.createElement('canvas'); private g: CanvasRenderingContext2D; private rec: MediaRecorder; private parts: Blob[] = []; private dest: MediaStreamAudioDestinationNode | null = null
  static type() { return typeof MediaRecorder === 'undefined' ? '' : ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) ?? '' }
  constructor(private sound: Sound) {
    this.c.width = Clip.W; this.c.height = Clip.H; this.g = this.c.getContext('2d')!; const v = this.c.captureStream(30)
    if (sound.ctx && sound.master) { this.dest = sound.ctx.createMediaStreamDestination(); sound.master.connect(this.dest); for (const t of this.dest.stream.getAudioTracks()) v.addTrack(t) }
    this.rec = new MediaRecorder(v, { mimeType: Clip.type(), videoBitsPerSecond: 8e6 }); this.rec.ondataavailable = e => { if (e.data.size) this.parts.push(e.data) }; this.rec.start(500)
  }
  frame(src: HTMLCanvasElement, title: string, big: string) {
    const g = this.g, w = Clip.W; g.drawImage(src, 0, 0, w, Clip.H); g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#000b'; g.lineWidth = 10
    const say = (t: string, y: number, px: number, fill: string) => { g.font = `800 ${px}px 'Montserrat Variable', sans-serif`; const k = Math.min(1, (w - 60) / g.measureText(t).width); if (k < 1) g.font = `800 ${Math.floor(px * k)}px 'Montserrat Variable', sans-serif`; g.strokeText(t, w / 2, y); g.fillStyle = fill; g.fillText(t, w / 2, y) }
    say(title, 170, 44, '#f7f3e8'); say(big, 250, 60, '#ffd23f')
  }
  /** save = false - запись бросили на середине */
  async stop(name: string, save: boolean) {
    await new Promise<void>(r => { this.rec.onstop = () => r(); if (this.rec.state === 'inactive') r(); else this.rec.stop() })
    if (this.dest) this.sound.master?.disconnect(this.dest); if (!save || !this.parts.length) return
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob(this.parts, { type: this.rec.mimeType })); a.href = u; a.download = `${name}.${this.rec.mimeType.includes('mp4') ? 'mp4' : 'webm'}`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20000)
  }
}
