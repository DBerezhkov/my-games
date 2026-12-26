/** Кадры без браузера: LOOK_OUT=файл.png [LOOK_W=480 LOOK_COLS=3] LOOK_VIEWS='[{"at":[x,z],"to":[x,z],"h":8,...}]' npx vite-node tools/look.ts
 *  h - час, open - сколько окон открыто, done и has - списки, her [x,z,st], face - секунды после поимки, menu, up - зонт, eye, pitch. Марево и дрожание здесь не видны: это шейдер */
import type * as THREE from 'three'
import { fake } from '../../../shared/horror/look'
import { readThings } from '../../../shared/things'
import { readdirSync, readFileSync } from 'node:fs'
import { draw, image, sheet } from './raster'
import { Game } from '../src/sim/game'
import { inCellar, inside, DEEP, WINS } from '../src/sim/map'
import { hits, sunAt } from '../src/sim/sun'
import { View } from '../src/view/scene'
interface V { at?: number[]; to?: number[]; eye?: number; pitch?: number; h?: number; open?: number; her?: [number, number, string]; face?: number; menu?: number; done?: string[]; has?: string[]; up?: boolean; stage?: string; spot?: number[]; door?: boolean; crouch?: boolean; prog?: number; flood?: number }
const gl = Object.assign(fake(), { setRenderTarget() {} }), v = new View(null as never, gl) as any, s = v.stage; v.bright = 1.15; s.lib = readThings(new Uint8Array(readFileSync(process.env.THINGS ?? 'public/things.bin')).buffer); for (const f of readdirSync('public/tex')) if (f.endsWith('.webp')) s.tex[f.slice(0, -5)] = await image(f, 'public/tex/' + f); let T = Date.now()
v.g = new Game(5, 'norm'); await v.build(async () => {}, () => {}); let tr = 0, me = 0; s.scene.traverse((o: any) => { if (o.isMesh) { me++; tr += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1) } }); console.log('сцена', Math.round((Date.now() - T) / 100) / 10, 'с, предметов', me, 'треугольников', Math.round(tr)); T = Date.now()
const w = +(process.env.LOOK_W ?? 480), h = Math.round(w * 9 / 16), views: V[] = JSON.parse(process.env.LOOK_VIEWS!)
const out = views.map(q => {
  const g = new Game(5, 'norm') as any, p = g.p; g.clock = q.h ?? 8; if (q.stage) g.stage = q.stage; WINS.slice(0, q.open ?? 0).forEach(k => { g.boards[k.id] = 0 }); for (const a of q.done ?? []) g.done.add(a); for (const a of q.has ?? []) g.has.add(a); g.door = !!q.door; g.up = !!q.up; g.flood = q.flood ?? 0; g.sync(); g.shine(); g.grid()
  if (q.at) { const [x, z] = q.at, t = q.to ?? [x, z - 1]; Object.assign(p, { x, z, eye: q.eye ?? 1.62, crouch: !!q.crouch, yaw: Math.atan2(x - t[0], z - t[1]), pitch: q.pitch ?? 0 }) } g.sunny = g.light(p.x, p.z); if (q.her) Object.assign(g.her, { x: q.her[0], z: q.her[1], st: q.her[2], yaw: Math.atan2(p.x - q.her[0], p.z - q.her[1]), speed: q.her[2] === 'hunt' ? 4 : 0 }); if (q.spot) g.spot = { x: q.spot[0], z: q.spot[1], t: 5 }; if (q.prog) g.prog = q.prog
  s.size(w, h); v.start(g); let G = g; if (q.menu !== undefined) { for (let i = 0; i < 20; i++) v.menu(0.05); G = v.demo } else for (let i = 0; i < 22; i++) v.frame(g, 0.05, q.face ? q.face * (i + 1) / 22 : 0); s.scene.updateMatrixWorld(true)
  const d = sunAt(G.clock), l = v.sun as THREE.DirectionalLight, k = l.intensity, cast = G.cast.filter((c: any) => !c.off), day = { d, k: [l.color.r * k, l.color.g * k, l.color.b * k], air: [1.75, 1.72, 1.55], dark: (x: number, y: number, z: number) => y < DEEP + 5 || cast.some((c: any) => hits(c, x, y, z, d)) }
  return draw(s.scene, s.cam, w, h, [s.me, ...v.lamps], (s.scene.fog as any).density, s.gl.toneMappingExposure ?? 1.15, day)
}); await sheet(out, w, h, Math.min(+(process.env.LOOK_COLS ?? 3), out.length), process.env.LOOK_OUT!); console.log('кадры', Math.round((Date.now() - T) / 100) / 10, 'с'); void inCellar; void inside
