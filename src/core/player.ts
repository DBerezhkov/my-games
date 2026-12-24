import * as THREE from 'three'
import { Body, Col, collide, STEP_H } from './world'

export interface Input { mx: number; mf: number; run: boolean; crouch: boolean; jump: boolean; use: boolean; yaw: number; pitch: number }
export const noInput = (): Input => ({ mx: 0, mf: 0, run: false, crouch: false, jump: false, use: false, yaw: 0, pitch: 0 })

export const P = { R: 0.32, H: 1.8, HC: 1.05, EYE: 1.63, EYEC: 0.91, WALK: 3.2, RUN: 5, SNEAK: 1.8, JUMP: 6.4, G: 20 }
const tmp = new THREE.Vector3()

export class Player {
  pos = new THREE.Vector3(); prev = new THREE.Vector3()
  /** скорость относительно опоры, в воздухе - относительно мира */
  vel = new THREE.Vector3()
  yaw = 0; pitch = 0
  crouch = false; h = P.H; eye = P.EYE; prevEye = P.EYE
  ground: Col | null = null
  supportVel = new THREE.Vector3()
  coyote = 0; buffer = 0; jumpHeld = false
  walked = 0; phase = 0
  /** сцена может ограничить управление в воздухе (полёт в струе) */
  airControl = 1
  squeezed = 0
  /** чем убило: пока идёт гибель, это тело толкает и плющит */
  hit: Col | null = null
  tilt = 0; flat = false
  landed = 0
  jumped = false
  /** правила комнаты: тяжесть, прыжок, скорость, лёд, управление наоборот */
  mod = { g: 1, jump: 1, speed: 1, ice: false, inv: false }

  place(x: number, y: number, z: number, yaw: number) {
    this.pos.set(x, y, z); this.prev.copy(this.pos); this.vel.set(0, 0, 0); this.yaw = yaw; this.pitch = 0
    this.crouch = false; this.h = P.H; this.eye = this.prevEye = P.EYE; this.ground = null; this.supportVel.set(0, 0, 0)
    this.coyote = this.buffer = 0; this.airControl = 1; this.squeezed = 0; this.hit = null; this.tilt = 0; this.flat = false; this.jumpHeld = true; this.mod = { g: 1, jump: 1, speed: 1, ice: false, inv: false }
  }
  eyePos(out = new THREE.Vector3()) { return out.copy(this.pos).setY(this.pos.y + this.eye) }
  dir(out = new THREE.Vector3()) { const c = Math.cos(this.pitch); return out.set(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c) }

  /** угол между взглядом и точкой так, как это видно на экране, радианы */
  sight(v: THREE.Vector3, k = 1) { v.sub(this.eyePos()); v.x *= k; v.z *= k; return v.angleTo(this.dir()) }

  /** возвращает причину гибели или null */
  step(inp: Input, dt: number, bodies: Body[]): string | null {
    this.prev.copy(this.pos); this.prevEye = this.eye; this.jumped = false
    this.yaw = inp.yaw; this.pitch = inp.pitch
    const near = this.nearby(bodies)

    // опора везёт
    if (this.ground) {
      const g = this.ground
      if (!g.on || !g.body.solid) { this.leave() }
      else {
        this.supportVel.set(0, 0, 0)
        if (g.body.moved) { g.body.carry(this.pos, tmp); this.supportVel.copy(tmp).sub(this.pos).divideScalar(dt) }
        if (g.o.belt) { this.supportVel.x += g.o.belt[0]; this.supportVel.z -= g.o.belt[1] }
        this.pos.addScaledVector(this.supportVel, dt)
      }
    }
    // присед
    const want = inp.crouch
    if (want && !this.crouch) { this.crouch = true; this.h = P.HC }
    else if (!want && this.crouch) {
      const fits = !near.some(c => { const k = collide(c, tmp.copy(this.pos).setY(this.pos.y + 0.03), P.H, P.R - 0.02); return !!k && (c.upright ? k.down < P.H - 0.3 : k.n.y < 0.3) })
      if (fits) { this.crouch = false; this.h = P.H }
    }
    const te = this.crouch ? P.EYEC : P.EYE
    this.eye += Math.sign(te - this.eye) * Math.min(Math.abs(te - this.eye), dt * 5)

    // желаемая скорость
    let mx = this.mod.inv ? -inp.mx : inp.mx, mf = this.mod.inv ? -inp.mf : inp.mf
    const l = Math.hypot(mx, mf); if (l > 1) { mx /= l; mf /= l }
    const sp = (this.crouch ? P.SNEAK : inp.run ? P.RUN : P.WALK) * this.mod.speed
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw)
    const wx = (mx * c - mf * s) * sp, wz = (-mx * s - mf * c) * sp
    const moving = l > 0.01
    const acc = (this.ground ? (this.mod.ice ? 4 : 45) : moving ? 11 * this.airControl : 1.5 * this.airControl) * dt
    const dx = wx - this.vel.x, dz = wz - this.vel.z, dl = Math.hypot(dx, dz)
    if (dl > 0) { const k = Math.min(1, acc / dl); this.vel.x += dx * k; this.vel.z += dz * k }

    // прыжок
    if (inp.jump && !this.jumpHeld) this.buffer = 0.12
    this.jumpHeld = inp.jump
    this.coyote = this.ground ? 0.1 : this.coyote - dt
    if (this.buffer > 0 && this.coyote > 0) {
      if (this.ground) this.leave()
      this.vel.y = P.JUMP * this.mod.jump + Math.max(0, Math.min(3, this.vel.y > 0 ? this.vel.y : 0)); this.buffer = this.coyote = 0; this.jumped = true
    }
    this.buffer -= dt
    const wasGround = this.ground
    if (!this.ground) this.vel.y -= P.G * this.mod.g * dt

    const bx = this.pos.x, bz = this.pos.z
    this.pos.addScaledVector(this.vel, dt)
    let ground: Col | null = null
    const snap = wasGround ? STEP_H : 0
    const vy = this.vel.y
    if (wasGround) this.pos.y -= snap
    let bad: Col | null = null
    for (let it = 0; it < 6; it++) {
      let any = false
      for (const col of near) {
        const k = collide(col, this.pos, this.h, P.R)
        if (!k) continue
        if (col.o.kill) { this.hit = col; if (wasGround) this.pos.y += snap; return col.o.kill }
        if (col.upright) {
          const lim = wasGround ? snap + STEP_H - 0.01 : Math.max(0.1, -vy * dt + 0.04) + (col.body.moved ? 0.15 : 0)
          if (k.up <= lim && vy <= 0.01 || (k.up < 0.02)) {
            this.pos.y = col.max.y; if (vy <= 0.01) ground = col; any = true
          } else if (k.down < 0.3 && (!ground || k.down > 0.02) && k.down < k.d + 0.05) {
            this.pos.y -= k.down + 1e-4; if (this.vel.y > 0) this.vel.y = 0; any = true; if (ground) bad = col
          } else {
            this.pos.x += k.n.x * (k.d + 1e-4); this.pos.z += k.n.z * (k.d + 1e-4); any = true
            const vn = this.vel.x * k.n.x + this.vel.z * k.n.z
            if (vn < 0) { this.vel.x -= vn * k.n.x; this.vel.z -= vn * k.n.z }
          }
        } else if (k.n.y > 0.62) {
          this.pos.y += k.d / k.n.y + 1e-4; if (vy <= 0.01) ground = col; any = true
        } else {
          this.pos.addScaledVector(k.n, k.d + 1e-4); any = true
          const vn = this.vel.dot(k.n); if (vn < 0) this.vel.addScaledVector(k.n, -vn)
        }
      }
      if (!any) break
    }
    if (wasGround && !ground) { this.pos.y += snap; if (vy <= 0) this.leave() }
    // зажало между движущимся и неподвижным
    let crushed = false
    for (const col of near) {
      const k = collide(col, this.pos, this.h, P.R)
      if (k && (col.upright ? k.up > 0.04 && k.down > 0.04 && k.d > 0.04 : k.d > 0.05)) {
        if (col.body.moved || bad?.body.moved || near.some(q => q !== col && q.body.moved && q.body.crusher && collide(q, this.pos, this.h + 0.02, P.R + 0.03))) { crushed = true; this.hit = [col, bad, ...near].find(q => q?.body.moved) ?? null }
        else if (!ground) { this.pos.x = bx; this.pos.z = bz }
      }
    }
    this.squeezed = crushed ? this.squeezed + 1 : 0
    if (this.squeezed > 3) return 'сжатие'

    if (ground) {
      if (!wasGround) {
        this.landed = -vy
        // скорость пересчитываем относительно новой опоры
        if (ground.body.moved) { ground.body.carry(this.pos, tmp); tmp.sub(this.pos).divideScalar(dt); this.vel.x -= tmp.x; this.vel.z -= tmp.z }
        if (ground.o.belt) { this.vel.x -= ground.o.belt[0]; this.vel.z += ground.o.belt[1] }
      }
      this.vel.y = 0; this.ground = ground
      const d = Math.hypot(this.pos.x - this.prev.x - this.supportVel.x * dt, this.pos.z - this.prev.z - this.supportVel.z * dt)
      if (wasGround && d < 0.2) { this.walked += d; this.phase += d }
    }
    return null
  }
  private nearby(bodies: Body[]) {
    const near: Col[] = []
    for (const b of bodies) if (b.solid) for (const c of b.cols)
      if (c.on && c.min.x < this.pos.x + 1.2 && c.max.x > this.pos.x - 1.2 && c.min.z < this.pos.z + 1.2 && c.max.z > this.pos.z - 1.2 && c.min.y < this.pos.y + 3 && c.max.y > this.pos.y - 1.5) near.push(c)
    return near
  }
  /** такт гибели: то, что убило, тащит тело до стены или плющит к полу, без опоры оно долетает до дна. true - удар, нужна кровь */
  corpse(dt: number, bodies: Body[]): boolean {
    this.prev.copy(this.pos); this.prevEye = this.eye
    let burst = false, dragged = false; const q = this.hit, was = this.ground
    const near = this.nearby(bodies).filter(c => c !== q && !c.o.kill)
    if (q?.on && q.body.solid && q.body.moved && collide(q, this.pos, this.h, P.R + 0.05)) {
      q.body.carry(this.pos, tmp).sub(this.pos); const mx = tmp.x, mz = tmp.z, l = Math.hypot(mx, mz)
      if (-tmp.y > l) { // сверху: сплющить до пола
        while (this.h > 0.2 && collide(q, this.pos, this.h, P.R - 0.02)) this.h -= 0.05
        if (!this.flat && this.h < 0.9) this.flat = burst = true
      } else if (l > 1e-5) {
        dragged = true; let free = this.drag(mx, mz, near)
        const k = free && collide(q, this.pos, this.h, P.R); if (k && k.n.x * mx + k.n.z * mz > 0) free = this.drag(k.n.x * k.d, k.n.z * k.d, near)
        if (!free && !this.flat) this.flat = burst = true // прижало к стене
        const v = Math.min(6, l / dt) / l; this.vel.x = mx * v; this.vel.z = mz * v
      }
    }
    if (was) { const k = Math.exp(-5 * dt); this.vel.x *= k; this.vel.z *= k }
    this.vel.y -= P.G * this.mod.g * dt; const vy = this.vel.y
    this.pos.y += vy * dt; if (!dragged) { this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt }
    this.ground = null
    for (let it = 0; it < 4; it++) for (const c of near) {
      const k = collide(c, this.pos, this.h, P.R); if (!k) continue
      if (c.upright && k.up <= Math.max(0.3, -vy * dt + 0.1)) { this.pos.y = c.max.y; this.vel.y = 0; this.ground = c }
      else if (c.upright && k.down < 0.3 && vy > 0) { this.pos.y -= k.down; this.vel.y = 0; burst = true }
      else {
        this.pos.x += k.n.x * k.d; this.pos.z += k.n.z * k.d; if (!c.upright) this.pos.y += k.n.y * k.d
        const vn = this.vel.x * k.n.x + this.vel.z * k.n.z; if (vn < 0) { this.vel.x -= vn * k.n.x; this.vel.z -= vn * k.n.z }
      }
    }
    if (this.ground && !was && vy < -6) burst = true
    if (this.ground) { this.h = Math.max(Math.min(this.h, 0.35), this.h - dt * 4); this.tilt = Math.min(1, this.tilt + dt * 3) }
    this.eye += Math.max(-dt * (this.h < 0.3 ? 25 : 6), Math.min(0, Math.max(0.14, this.h * 0.9) - this.eye))
    return burst
  }
  /** сдвинуть тело мелкими шагами, не проскакивая тонкие стены; false - упёрлось */
  private drag(x: number, z: number, near: Col[]) {
    const n = Math.ceil(Math.hypot(x, z) / 0.1)
    for (let i = 0; i < n; i++) {
      this.pos.x += x / n; this.pos.z += z / n
      if (near.some(c => { const k = collide(c, this.pos, this.h, P.R); return !!k && k.up > 0.3 && k.n.x * x + k.n.z * z < 0 })) { this.pos.x -= x / n; this.pos.z -= z / n; return false }
    }
    return true
  }
  /** бессмертие: ловушки проходят насквозь, ничто не двигает, под ногами всегда невидимый пол на высоте base. Возвращает то, что убило бы */
  ghost(inp: Input, dt: number, bodies: Body[], base: number): string | null {
    this.prev.copy(this.pos); this.prevEye = this.eye; this.yaw = inp.yaw; this.pitch = inp.pitch; this.supportVel.set(0, 0, 0); this.squeezed = 0; this.coyote = this.buffer = 0
    this.crouch = inp.crouch; this.h = inp.crouch ? P.HC : P.H; const te = inp.crouch ? P.EYEC : P.EYE; this.eye += Math.sign(te - this.eye) * Math.min(Math.abs(te - this.eye), dt * 5)
    const near = this.nearby(bodies), why = near.find(c => c.o.kill && collide(c, this.pos, this.h, P.R))?.o.kill ?? null
    const hard = near.filter(c => !c.o.kill && !collide(c, this.pos, this.h, P.R - 0.01)) // что само наехало, то не держит
    const l = Math.max(1, Math.hypot(inp.mx, inp.mf)), sp = (inp.crouch ? P.SNEAK : inp.run ? P.RUN : P.WALK) / l, s = Math.sin(this.yaw), c = Math.cos(this.yaw)
    const wx = (inp.mx * c - inp.mf * s) * sp, wz = (-inp.mx * s - inp.mf * c) * sp, k = Math.min(1, dt * 14); this.vel.x += (wx - this.vel.x) * k; this.vel.z += (wz - this.vel.z) * k
    this.jumped = inp.jump && !this.jumpHeld; this.jumpHeld = inp.jump; const stood = this.pos.y <= base + 1e-3 || !!this.ground; if (this.jumped) this.vel.y = P.JUMP
    this.vel.y -= P.G * dt; const vy = this.vel.y; this.pos.addScaledVector(this.vel, dt); this.ground = null
    for (let it = 0; it < 4; it++) for (const q of hard) {
      const k = collide(q, this.pos, this.h, P.R); if (!k) continue
      if (vy <= 0 && (q.upright ? k.up <= STEP_H + 0.05 : k.n.y > 0.62)) { this.pos.y = q.upright ? q.max.y : this.pos.y + k.d / k.n.y; this.vel.y = 0; this.ground = q }
      else if (q.upright && k.down < 0.3 && vy > 0) { this.pos.y -= k.down + 1e-4; this.vel.y = 0 }
      else { this.pos.x += k.n.x * (k.d + 1e-4); this.pos.z += k.n.z * (k.d + 1e-4) }
    }
    if (this.pos.y <= base) { this.pos.y = base; this.vel.y = Math.max(0, this.vel.y) }
    if (stood && !this.jumped) this.phase += Math.hypot(this.pos.x - this.prev.x, this.pos.z - this.prev.z)
    return why
  }
  private leave() {
    this.ground = null
    this.vel.x += this.supportVel.x; this.vel.z += this.supportVel.z; this.vel.y = Math.max(-6, Math.min(4, this.supportVel.y))
    this.supportVel.set(0, 0, 0)
  }
}
