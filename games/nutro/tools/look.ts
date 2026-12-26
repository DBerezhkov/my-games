/** Пробный вид без браузера: рисуем настоящую сцену игры общим растеризатором tools/raster.ts.
 *  LOOK_OUT=файл.png [LOOK_W=480 LOOK_COLS=3] LOOK_VIEWS='[{"at":[x,z],"to":[x,z],"eye":1.6,"pitch":0,"lamp":1,...}]' npx vite-node tools/look.ts
 *  ещё в кадре: hunter {x,z,st,yaw}, face (секунды после поимки), menu (секунды заставки) */
import { readdirSync, readFileSync } from 'node:fs'
import { readThings } from '../../../shared/things'
import { draw, image, sheet } from '../../../tools/raster'
import { View } from '../src/view/scene'
import { loadEater } from '../src/view/eater'
import { Game } from '../src/sim/game'
interface V { at?: number[]; to?: number[]; eye?: number; pitch?: number; lamp?: number; hunter?: any; face?: number; menu?: number; items?: Record<string, number[]>; bright?: number; hand?: string }
const G = globalThis as any; G.ProgressEvent = class {}; G.devicePixelRatio = 1; G.self = G; G.fetch = async () => new Response(readFileSync('public/eater.glb')); G.Request = class { constructor(public url: string) {} }
const w = +(process.env.LOOK_W ?? 480), h = Math.round(w * 9 / 16), views: V[] = JSON.parse(process.env.LOOK_VIEWS!), cols = Math.min(views.length, +(process.env.LOOK_COLS ?? 3))
const v = new View(null as never, { shadowMap: {}, setPixelRatio() {}, setSize() {}, render() {} } as never) as any; v.lib = readThings(new Uint8Array(readFileSync(process.env.THINGS ?? 'public/things.bin')).buffer); for (const f of readdirSync('public/tex')) v.tex[f.slice(0, -5)] = await image(f, 'public/tex/' + f)
await loadEater('http://x/eater.glb'); await v.build(); v.size(w, h); { const n: Record<string, number> = {}; let all = 0; v.scene.traverse((o: any) => { const m = o.material?.map?.name ?? '-'; if (o.isMesh && o.matrixAutoUpdate === false && m !== 'rock.webp') { const t = (o.geometry.index?.count ?? 0) / 3; n[m] = (n[m] ?? 0) + t; all += t } }); console.log('вещи на месте:', all, 'треугольников', JSON.stringify(n)) }
const tiles = views.map(q => {
  const g = new Game(5, q.hunter ? 'norm' : 'walk'), p = g.p; g.hunters.splice(1); g.drops = []; v.start(g); if (q.at) { const [x, z] = q.at, t = q.to ?? [x, z - 1]; Object.assign(p, { x, z, eye: q.eye ?? 1.6, yaw: Math.atan2(x - t[0], z - t[1]), pitch: q.pitch ?? 0, wake: 0, lamp: (q.lamp ?? 1) > 0, charge: q.lamp ?? 1 }) } if (q.hunter) Object.assign(g.hunters[0], q.hunter); if (q.hand) p.hand = g.items.findIndex(i => i.id === q.hand), g.items[p.hand].st = 'hand'; if (q.items) for (const [id, [x, z]] of Object.entries(q.items)) { const i = g.items.find(o => o.id === id)!; Object.assign(i, { x, z, y: 0 }); i.y = v.fire ? (g as any).at(i, 0.06).y : 0 }
  v.bright = q.bright ?? 1; for (let i = 0; i < 40; i++) q.menu !== undefined ? v.menu(1 / 30) : v.frame(g, 1 / 30, q.face ?? 0); return draw(v.scene, v.cam, w, h, [v.torch, v.fire, v.fuse, v.me], 0.045, v.gl.toneMappingExposure) })
await sheet(tiles, w, h, cols, process.env.LOOK_OUT!); process.exit(0)
