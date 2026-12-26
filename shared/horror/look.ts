/** Кадры без браузера: настоящая сцена игры через tools/raster.ts. Игра пишет свой tools/look.ts из нескольких строк, образец в README */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { readThings } from '../things'
import { draw, image, sheet } from '../../tools/raster'
import type * as THREE from 'three'
import type { Stage } from './stage'
/** заглушки браузера и видеокарты. Звать до создания сцены. fetch читает из public */
export function fake() { const G = globalThis as any; G.ProgressEvent = class {}; G.devicePixelRatio = 1; G.self = G; G.Request = class { constructor(public url: string) {} }; G.fetch = async (u: any) => new Response(readFileSync('public/' + String(u.url ?? u).replace(/^https?:\/\/[^/]+\//, ''))); return { shadowMap: {}, setPixelRatio() {}, setSize() {}, render() {} } as unknown as THREE.WebGLRenderer }
/** текстуры и вещи с диска вместо stage.load() */
export async function stock(s: Stage) { if (existsSync('public/things.bin')) s.lib = readThings(new Uint8Array(readFileSync('public/things.bin')).buffer); for (const f of readdirSync('public/tex')) if (f.endsWith('.webp')) s.tex[f.slice(0, -5)] = await image(f, 'public/tex/' + f) }
/** shots: каждая ставит камеру и мир, после неё снимаем. lights - лампы three.js, которые видны в кадре, фонарь и me добавляются сами */
export async function shoot(s: Stage, shots: (() => void)[], out: string, lights: () => (THREE.SpotLight | THREE.PointLight)[] = () => [], w = 480, cols = 3) { const h = Math.round(w * 9 / 16); s.size(w, h); const l = shots.map(f => { f(); return draw(s.scene, s.cam, w, h, [s.torch, s.me, ...lights()], s.fog, s.gl.toneMappingExposure) }); await sheet(l, w, h, Math.min(cols, l.length), out) }
