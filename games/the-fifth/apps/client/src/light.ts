/** Свет и обзор как текстуры вида сверху: карта ламп на весь лагерь и подвижные слои вокруг игрока. Одинаково работает на любом качестве. */
import { CHECK, FIRE, H, MAP, VISION, W, lights, ray, type Fx } from '@fifth/shared/index'
import * as T from 'three'
import { doors, known } from './predict'
import { S } from './settings'
const PX = 7, OX = 6, RAYS = 150, SPAN = 52, N = 256, cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { alpha: false })!] as const }
const tex = (c: HTMLCanvasElement) => { const t = new T.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.flipY = false; return t }
const css = (n: number, k: number) => { const c = (s: number) => Math.min(255, Math.round((n >> s & 255) * k)); return `rgb(${c(16)},${c(8)},${c(0)})` }
export const U = {
  uLamp: { value: null as T.Texture | null }, uDyn: { value: null as T.Texture | null }, uVis: { value: null as T.Texture | null }, uIn: { value: null as T.Texture | null }, uMid: { value: new T.Vector2() }, uTime: { value: 0 }, uAll: { value: 1 }, uEye: { value: new T.Vector3(0, -99, 0) }, uCam: { value: new T.Vector3(0, 1, 0) }, uDay: { value: 1 }, uHole: { value: 0 },
}
function fan(g: CanvasRenderingContext2D, x: number, z: number, r: number, k: number, ox: number, oz: number, past = 0.3, from = 0, to = Math.PI * 2, n = RAYS) { g.beginPath(); if (to - from < 6.28) g.moveTo((x - ox) * k, (z - oz) * k); for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n, dx = Math.sin(a), dz = Math.cos(a), d = Math.min(r, ray(x, z, x + dx * r, z + dz * r, doors) * r + past); g.lineTo((x + dx * d - ox) * k, (z + dz * d - oz) * k) } g.closePath() }
function glow(g: CanvasRenderingContext2D, x: number, z: number, r: number, color: number, k: number) { const q = g.createRadialGradient(x, z, 0, x, z, r); q.addColorStop(0, css(color, k)); q.addColorStop(0.35, css(color, k * 0.62)); q.addColorStop(0.7, css(color, k * 0.2)); q.addColorStop(1, '#000'); g.fillStyle = q }
let wink = -1, winkAt = -9999
export function blink(x: number, z: number) { let b = 0.5; lights.forEach((l, i) => { const d = Math.hypot(l.x - x, l.z - z); if (d < b) { b = d; wink = i; winkAt = performance.now() } }) }
export class Lights {
  private lamp = cv((W + OX * 2) * PX, H * PX); private raw = cv((W + OX * 2) * PX, H * PX); private dyn = cv(N, N); private vis = cv(N, N); private sig = ''; tl = tex(this.lamp[0]); td = tex(this.dyn[0]); tv = tex(this.vis[0])
  constructor() {
    U.uLamp.value = this.tl; U.uDyn.value = this.td; U.uVis.value = this.tv; for (const t of [this.tl, this.td]) t.colorSpace = T.SRGBColorSpace
    const d = new Uint8Array(W * 4 * H * 4); for (const b of MAP.buildings) for (let j = Math.floor(b.z0 * 4); j < b.z1 * 4; j++) for (let i = Math.floor(b.x0 * 4); i < b.x1 * 4; i++) d[i + j * W * 4] = 255; const t = new T.DataTexture(d, W * 4, H * 4, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.uIn.value = t
  }
  /** Лампа, которой мигает призрак: два коротких провала, при «меньше вспышек» один. */
  private off(all: boolean) { const k = performance.now() - winkAt; return !all && k < 900 && (S.flash ? k < 700 : k % 500 < 260) ? wink : -1 }
  /** Пересобирает карту ламп, только если что-то изменилось. */
  bake(all = false) {
    const off = this.off(all), s = off + '|' + known.doors.join('') + known.dark.join('') + known.power + all; if (s === this.sig) return; this.sig = s; const [, g] = this.raw, [, o] = this.lamp; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 9999, 9999); g.globalCompositeOperation = 'lighter'
    lights.forEach((l, i) => { if (i === off) return; if (l.b >= 0 ? known.dark[l.b] : !(all || known.power || i % 2 === 0)) return; const r = l.r * 1.25; fan(g, l.x, l.z, r, PX, -OX, 0, 0.35); glow(g, (l.x + OX) * PX, l.z * PX, r * PX, l.color, l.k * 0.92); g.fill() }); o.filter = 'blur(2.5px)'; o.globalCompositeOperation = 'copy'; o.drawImage(this.raw[0], 0, 0); o.filter = 'none'; this.tl.needsUpdate = true
  }
  frame(eye: { x: number, z: number, a: number, torch: boolean, lit: boolean, blind?: boolean, still?: boolean } | null, torches: { x: number, z: number, a: number }[], fx: Fx[], calm: boolean, mid: { x: number, z: number }) {
    const t = U.uTime.value, k = N / SPAN, ox = mid.x - SPAN / 2, oz = mid.z - SPAN / 2; U.uMid.value.set(mid.x, mid.z); const [, g] = this.dyn, [, v] = this.vis; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter'
    const near = (x: number, z: number, r: number) => Math.abs(x - mid.x) < SPAN / 2 + r && Math.abs(z - mid.z) < SPAN / 2 + r, f = calm ? 1 : 0.9 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7)
    if (near(FIRE.x, FIRE.z, 9)) { fan(g, FIRE.x, FIRE.z + 0.01, 9.5, k, ox, oz, 0.3, 0, 6.2832, 80); glow(g, (FIRE.x - ox) * k, (FIRE.z - oz) * k, 9.5 * k, 0xff9a48, f); g.fill() }
    for (const q of torches) { fan(g, q.x, q.z, VISION.torch, k, ox, oz, 0.3, q.a - 0.48, q.a + 0.48, 60); glow(g, (q.x - ox) * k, (q.z - oz) * k, VISION.torch * k, 0xf2ecd2, 0.95); g.fill() }
    for (const q of fx) { if (q.k === 'flare') { fan(g, q.x, q.z, 7, k, ox, oz, 0.3, 0, 6.2832, 70); glow(g, (q.x - ox) * k, (q.z - oz) * k, 7 * k, 0xff4a38, calm ? 1 : 0.85 + 0.15 * Math.sin(t * 31)); g.fill() } else if (q.k === 'check') { const c = CHECK[Number(q.id!.slice(1))]!; fan(g, c.x, c.z + 0.4, 7.2, k, ox, oz, 0.3, -1.25, 1.25, 80); glow(g, (q.x - ox) * k, (q.z - oz) * k, 6.4 * k, 0xe9f4ff, 1); g.fill() } else if (q.k === 'mirror') { fan(g, q.x, q.z, 4.2, k, ox, oz, 0.2, q.a! - 0.35, q.a! + 0.35, 24); glow(g, (q.x - ox) * k, (q.z - oz) * k, 4.4 * k, 0xcfe6f4, 0.9); g.fill() } } this.td.needsUpdate = true
    v.globalCompositeOperation = 'source-over'; v.fillStyle = eye ? '#000' : '#fff'; v.fillRect(0, 0, N, N); if (eye) {
      v.globalCompositeOperation = 'lighten'; v.filter = 'blur(2px)'; const cx = (eye.x - ox) * k, cz = (eye.z - oz) * k, area = (r: number, a: number, b: number, s: number, n: number) => { const q = v.createRadialGradient(cx, cz, 0, cx, cz, r * k); q.addColorStop(0, '#fff'); q.addColorStop(s, '#fff'); q.addColorStop(1, '#000'); v.fillStyle = q; fan(v, eye.x, eye.z, r, k, ox, oz, 0.42, a, b, n); v.fill() }
      area(eye.blind ? 5 : VISION.near + 1, 0, Math.PI * 2, 0.72, 160); if (!eye.blind) { const s = VISION.sector * Math.PI / 360; area(VISION.far + 1.5, eye.a - s, eye.a + s, 0.55, 170); if (eye.torch) { const c = VISION.torchCone * Math.PI / 360; area(VISION.torch + 1, eye.a - c, eye.a + c, 0.8, 60) } } v.filter = 'none' }
    this.tv.needsUpdate = true
  }
}
const HEAD = `uniform sampler2D uLamp,uDyn,uVis,uIn;uniform vec2 uMid;uniform float uTime,uAll,uDay,uHole;uniform vec3 uEye,uCam;varying vec3 vW;varying vec3 vN2;
float dith(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}
vec3 lampAt(vec2 p){return texture2D(uLamp,vec2((p.x+${OX}.)/${W + OX * 2}.,p.y/${H}.)).rgb;}
vec3 dynAt(vec2 p){vec2 u=(p-uMid)/${SPAN}.+.5;return texture2D(uDyn,u).rgb*step(abs(u.x-.5),.499)*step(abs(u.y-.5),.499);}
float visAt(vec2 p){vec2 u=clamp((p-uMid)/${SPAN}.+.5,0.,1.);return max(uAll,texture2D(uVis,u).r);}
`
export type Lit = { fade?: { value: number }, hole?: boolean, always?: boolean, glow?: number, lift?: number, pine?: boolean, wind?: number, extra?: (s: { vertexShader: string, fragmentShader: string, uniforms: Record<string, T.IUniform> }) => void }
/** Подключает к материалу карту ламп, маску обзора и растворение перед камерой. */
export function lit<M extends T.Material>(m: M, o: Lit = {}): M {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uFade: o.fade ?? { value: 1 } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vN2;uniform float uTime;')
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.wind ? `{ vec4 q=vec4(0.,0.,0.,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nfloat w=sin(uTime*1.3+q.x*.7+q.z*.4+transformed.y*.3)*.5+sin(uTime*2.9+q.x)*.2;transformed.x+=w*${o.wind.toFixed(3)}*transformed.y*transformed.y;}` : ''}`)
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n{vec4 w=vec4(transformed,1.);vec3 n=vec3(0.,1.,0.);\n#ifndef FLAT_SHADED\nn=normal;\n#endif\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;n=mat3(instanceMatrix)*n;\n#endif\nvW=(modelMatrix*w).xyz;vN2=normalize(mat3(modelMatrix)*n);}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}uniform float uFade;`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{float d=dith(gl_FragCoord.xy);if(uFade<.995&&uFade<d)discard;${o.hole ? 'vec3 r=vW-uEye;float along=dot(r,uCam);float off=length(r-uCam*along);if(uHole>.5&&along>.8&&smoothstep(1.1,2.3,off)*.85+.12<d)discard;' : ''}}`)
      .replace('#include <opaque_fragment>', `{vec3 n=normalize(vN2);vec2 p=vW.xz+n.xz*.42;float roof=smoothstep(2.9,2.2,vW.y);float ins=texture2D(uIn,p/vec2(${W}.,${H}.)).r*roof;float h=1.-smoothstep(1.6,6.5,vW.y)*.9;vec3 l=lampAt(p)*1.3+dynAt(p)*1.45;l=mix(vec3(dot(l,vec3(.35,.5,.15))),l,.66);l*=h*(.62+.38*max(n.y,0.)+.22*(1.-abs(n.y)));outgoingLight*=mix(1.,.5,ins)*${(o.lift ?? 1).toFixed(2)};outgoingLight+=diffuseColor.rgb*l*${(o.glow ?? 1).toFixed(2)};${o.always ? '' : 'float vis=visAt(vW.xz);float k=mix(.5,1.,vis);outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.5,.2)))*vec3(.62,.9,1.),outgoingLight,.3+.7*vis)*k;'}${o.pine ? 'outgoingLight=max(outgoingLight,vec3(.0075,.018,.015)*(.22+.75*max(n.y,0.)));' : ''}outgoingLight*=uDay;}\n#include <opaque_fragment>`)
    o.extra?.(s)
  }
  m.customProgramCacheKey = () => JSON.stringify([!!o.hole, !!o.always, o.glow, o.lift, o.pine, o.wind, o.extra?.toString().length]); return m
}
