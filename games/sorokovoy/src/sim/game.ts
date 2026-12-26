/** Правила «Сорокового дня». Отец (dad) есть только в отражениях: посмотрел дольше мгновения, он идёт к вам. Второй (son) ходит по-настоящему, в зеркалах его нет.
 *  Отец всегда встаёт между вами и вторым, но держит его, только пока сам отражается: в открытом зеркале или в ручном зеркальце */
import { aim, type Diff, type Ev, type GameLike, type Input, type Read, type Target, Walker } from '../../../../shared/horror/play'
import { hyp, Mover, Rng, type Spot, turn } from '../../../../shared/horror/world'
import { ARMCHAIR, build, DOORS, FRONT, inRoom, KETTLE, LUMS, type Mirror, mirrors, near, NOOKS, PANTRY, roomAt, SPOTS, START, TABLE } from './map'
import { NAMES, NOTES } from './text'
export interface Tune { lives: number; /** скорость погони */ hunt: number; /** от трёх до шести, секунд */ night: number; /** раз во сколько секунд он идёт завешивать зеркало */ cover: number; /** сколько не лезет после того, как отец не пустил */ cool: number; /** на сколько секунд хватает зеркальца */ mist: number; /** холод от отца, доля в секунду */ cold: number; /** сколько держать балкон на рассвете */ send: number; /** насколько охотно второй идёт в обход отца */ flank: number; /** как быстро отец успевает перейти, м/с */ dad: number; /** сколько секунд он слаб после того, как удержал */ tire: number }
export const TUNE: Record<Diff, Tune> = { norm: { lives: 3, hunt: 3.35, night: 300, cover: 32, cool: 9, mist: 3.8, cold: 0.55, send: 12, flank: 2.4, dad: 2, tire: 7 }, hard: { lives: 2, hunt: 3.7, night: 360, cover: 20, cool: 6, mist: 3, cold: 0.8, send: 15, flank: 3, dad: 1.8, tire: 7.7 } }
export const SET = ['bread', 'glass', 'candle', 'portrait'] as const, HIS = ['half', 'mitten', 'mug'] as const, CLUES = ['marks', 'lab', 'tape2'] as const
export type SonSt = 'shut' | 'still' | 'roam' | 'search' | 'hunt' | 'held' | 'flee' | 'cover'
export interface Item { id: string; x: number; y: number; z: number; in: string }
interface Hot { id: string; x: number; y: number; z: number; r?: number; label: string; ok: boolean; /** секунд держать */ hold?: number }
export interface Save { v: 1; diff: Diff; seed: number; part: number; time: number; clock: number; lives: number; warm: number; x: number; z: number; yaw: number; did: string[]; bag: string[]; table: string[]; seen: string[]; open: string[]; items: Item[]; port: number[] }
const back = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), PD = { x: PANTRY.x, z: 7.35 }
export class Game implements GameLike {
  w = build(); p = new Walker(START.x, START.z); ev: Ev[] = []; end: string | null = null; time = 0; seen = new Set<string>(); did = new Set<string>(); /** в карманах */ bag = new Set<string>(); /** на столе */ table = new Set<string>(); items: Item[] = []
  part = 0; /** часы третьей части, 0..1 */ clock = 0; lives: number; warm = 1; torch = false; hand = false; mist = 0; fog = false; mir = mirrors(); caught = 0; who: 'dad' | 'son' = 'son'; work = { id: '', k: 0 }; boil = 0; lum: number[] = LUMS.map(() => 1); send = 0; six = 0
  dad = { m: new Mover(14.6, 8.7), gaze: 0, st: 'post' as 'post' | 'come' | 'linger', t: 0, /** держит */ strong: false, /** где его видно игроку */ seen: null as Mirror | 'hand' | 'kettle' | null, yaw: Math.PI, rest: 0, on: false, to: null as Spot | null, /** слаб ещё столько секунд */ weak: 0 }
  son = { m: new Mover(11.5, 10.4), st: 'shut' as SonSt, t: 0, cool: 0, cover: 0, think: 0, lost: 0, goal: { x: 11.5, z: 10 } as Spot, nook: -1, mir: null as Mirror | null, near: 0, tease: 8 }
  /** мокрые следы */ prints: { x: number; z: number; yaw: number; t: number; left: boolean }[] = []
  K: Tune; r: Rng; private room = ''; private foot = false
  constructor(public seed: number, public diff: Diff, s?: Save) {
    this.K = TUNE[diff]; this.r = new Rng(seed || 1); this.lives = this.K.lives; this.p.yaw = Math.atan2(START.x - FRONT.x, START.z - FRONT.z); this.p.yaw = -0.75; for (const [id, l] of Object.entries(SPOTS)) this.items.push({ id, ...this.r.pick(l) })
    if (s) { Object.assign(this, { seed: s.seed, part: s.part, time: s.time, clock: s.clock, lives: s.lives, warm: Math.max(0.5, s.warm), did: new Set(s.did), bag: new Set(s.bag), table: new Set(s.table), seen: new Set(s.seen), items: s.items.map(i => ({ ...i })) }); this.r = new Rng((s.seed ^ Math.round(s.time * 60)) | 1); this.p.x = s.x; this.p.z = s.z; this.p.yaw = s.yaw; for (const m of this.mir) if (m.kind === 'wall') m.k = +(m.open = s.open.includes(m.id)); const q = this.mir.find(m => m.kind === 'port')!;[q.x, q.z, q.nx, q.nz] = s.port; q.open = !this.did.has('carry') && !this.did.has('fell'); this.torch = this.did.has('torch'); if (this.part) this.w.walls.find(q => q.id === 'front')!.off = false; this.dad.on = this.did.has('first'); if (this.part >= 2) { this.out(); this.son.cool = 12; if (!this.did.has('fuse')) this.lum.fill(0) } for (const i of ['black', 'balcony']) if (this.did.has(i)) this.open(i) }
  }
  save(): Save { const q = this.port; return { v: 1, diff: this.diff, seed: this.seed, part: this.part, time: this.time, clock: this.clock, lives: this.lives, warm: this.warm, x: this.p.x, z: this.p.z, yaw: this.p.yaw, did: [...this.did], bag: [...this.bag], table: [...this.table], seen: [...this.seen], open: this.mir.filter(m => m.kind === 'wall' && m.open).map(m => m.id), items: this.items.map(i => ({ ...i })), port: [q.x, q.z, q.nx, q.nz] } }
  get port() { return this.mir.find(m => m.kind === 'port')! }
  say(s: string, at?: Spot, n = 1) { this.ev.push({ t: 'say', s, n, ...(at && { x: at.x, y: 1.4, z: at.z }) }) } sfx(s: string, at?: Spot, n = 0.8, y = 1) { this.ev.push({ t: 'sfx', s, n, ...(at && { x: at.x, y, z: at.z }) }) } msg(s: string) { this.ev.push({ t: 'msg', s }) }
  private open(id: string, on = true) { this.w.walls.find(q => q.id === id)!.off = on; this.w.touch(); this.son.m.forget(); this.dad.m.forget() }
  /** второй на свободе */
  private out() { this.open('pantry'); this.son.st = 'roam'; const f = this.far(); this.son.m.x = f.x; this.son.m.z = f.z; this.son.goal = f; this.son.cover = this.K.cover }
  /** минуты от полудня для надписи */
  get hour() { const m = this.part < 2 ? 21 * 60 + 5 + (this.table.size * 32 + +this.did.has('note') * 6 + +this.did.has('kettle') * 9 + +this.did.has('phone') * 6 + +this.bag.has('hand') * 8 + +this.bag.has('folder') * 14) : this.part === 2 ? 24 * 60 + 5 + CLUES.filter(c => this.did.has(c)).length * 45 + +this.did.has('fuse') * 12 : this.part === 3 ? 27 * 60 + this.clock * 180 : 30 * 60; const h = Math.floor(m / 60) % 24; return `${h}:${String(Math.floor(m % 60)).padStart(2, '0')}` }
  muff(x: number, z: number) { return this.w.sight(this.p.x, this.p.z, x, z, 1.6) ? 0 : 0.55 }
  // ---------- отражения
  /** видно ли точку в зеркале m из глаза игрока */
  private inMirror(m: Mirror, x: number, z: number, y = 1.45) {
    const p = this.p, c = Math.cos(p.pitch), dir = [-Math.sin(p.yaw) * c, Math.sin(p.pitch), -Math.cos(p.yaw) * c]; let q: number[]
    if (m.kind === 'water') { const s = (p.eye - m.y0) / (p.eye - m.y0 + y - m.y0); q = [p.x + (x - p.x) * s, m.y0, p.z + (z - p.z) * s]; if (Math.abs(q[0] - m.x) > m.hw || Math.abs(q[2] - m.z) > 0.7 || !inRoom('bath', x, z)) return false }
    else { const a = (p.x - m.x) * m.nx + (p.z - m.z) * m.nz, b = (x - m.x) * m.nx + (z - m.z) * m.nz; if (a < 0.1 || b < 0.1) return false; const fx = x - 2 * b * m.nx, fz = z - 2 * b * m.nz, s = a / (a + b); q = [p.x + (fx - p.x) * s, p.eye + (y - p.eye) * s, p.z + (fz - p.z) * s]; if (Math.abs((q[0] - m.x) * m.nz - (q[2] - m.z) * m.nx) > m.hw || q[1] < m.y0 - 0.15 || q[1] > m.y1 + 0.1) return false; const o = [q[0] + m.nx * 0.08, q[2] + m.nz * 0.08]; if (!this.w.sight(p.x, p.z, o[0], o[1], 1.6) || !this.w.sight(o[0], o[1], x, z, 1.6)) return false }
    const v = [q[0] - p.x, q[1] - p.eye, q[2] - p.z], L = Math.hypot(...v); return L < 9 && (v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]) / L > 0.85
  }
  /** где игрок сейчас видит эту точку: в чём отражается */
  reflect(x: number, z: number): Mirror | 'hand' | 'kettle' | null {
    const p = this.p; if (this.hand) { const dx = x - p.x, dz = z - p.z; return hyp(dx, dz) < 9 && Math.abs(back(Math.atan2(dx, dz) - p.yaw)) < 0.6 && this.w.sight(p.x, p.z, x, z, 1.5) ? 'hand' : null }
    if (near(KETTLE, p.x, p.z) < 1.7 && this.w.sight(KETTLE.x, 12.3, x, z, 1.5)) { const c = Math.cos(p.pitch), dx = KETTLE.x - p.x, dy = KETTLE.y - p.eye, dz = KETTLE.z - p.z, L = Math.hypot(dx, dy, dz); if ((-Math.sin(p.yaw) * c * dx + Math.sin(p.pitch) * dy - Math.cos(p.yaw) * c * dz) / L > 0.96) return 'kettle' }
    for (const m of this.mir) if (m.open && this.inMirror(m, x, z)) return m; return null
  }
  /** стоит ли точка перед открытым зеркалом */
  covered(x: number, z: number) { return this.mir.some(m => { if (!m.open || (m.kind !== 'wall' && m.kind !== 'port')) return false; const dx = x - m.x, dz = z - m.z, d = dx * m.nx + dz * m.nz, l = Math.abs(dx * m.nz - dz * m.nx); return d > 0.15 && d < 9 && l < m.hw + d * 0.8 && this.w.sight(m.x + m.nx * 0.12, m.z + m.nz * 0.12, x, z, 1.5) }) }
  get lit() { const id = roomAt(this.p.x, this.p.z).id; return LUMS.some((l, i) => l.room === id && this.lum[i] > 0.4) || (id === 'living' && this.did.has('candle')) }
  // ---------- что под прицелом
  hots(): Hot[] {
    const l: Hot[] = [], d = this.did, add = (id: string, x: number, y: number, z: number, label: string, ok = true, r?: number, hold?: number) => l.push({ id, x, y, z, label, ok, r, hold }), P = this.part
    if (!P) { add('front', 3.2, 1.2, 9.2, 'Открыть квартиру', true, 0.5); add('lift', 1.7, 1.2, 12.8, 'Лифт не работает с ноября', false, 0.4); return l }
    for (const i of this.items) if (this.wants(i.id)) add('i:' + i.id, i.x, i.y + 0.07, i.z, NAMES[i.id][0], true, 0.1)
    for (const m of this.mir) { if (m.kind === 'wall' && !(m.id === 'm0' && !d.has('note'))) add('m:' + m.id, m.x + m.nx * 0.06, (m.y0 + m.y1) / 2, m.z + m.nz * 0.06, m.open ? 'Завесить зеркало' : 'Снять простыню', true, m.hw, 1.2); else if (m.kind === 'port' && !d.has('carry')) add('port', m.x + m.nx * 0.05, d.has('fell') ? 0.2 : 0.7, m.z + m.nz * 0.05, d.has('fell') ? 'Поднять зеркало' : 'Взять складное зеркало', true, 0.22) }
    if (!d.has('note')) add('note', 4.45, 1.45, 10.28, 'Записка на простыне', true, 0.2); else {
      if (!d.has('kettle')) add('kettle', KETTLE.x, KETTLE.y, KETTLE.z, 'Поставить чайник', true, 0.13); else if (!d.has('tea')) add('kettle', KETTLE.x, KETTLE.y, KETTLE.z, this.boil < 9 ? 'Чайник греется' : 'Снять чайник', this.boil >= 9 && d.has('first'), 0.13); else add('kettle', KETTLE.x, KETTLE.y, KETTLE.z, this.warm < 0.9 ? 'Выпить горячего чаю' : 'Чай ещё горячий', this.warm < 0.9, 0.13, 1.5)
      if (d.has('tea') && !d.has('phone')) add('phone', 6.36, 0.82, 9.45, 'Прослушать автоответчик', true, 0.14)
      if (d.has('phone') && !this.bag.has('hand')) add('hand', 13.35, 0.9, 5.88, 'Мамино зеркальце', true, 0.12)
      if (d.has('phone') && !this.bag.has('folder')) add('desk', 8, 0.6, 2.38, this.bag.has('key') ? 'Открыть ящик стола' : 'Ящик заперт. Ключ где-то в квартире', this.bag.has('key'), 0.28)
    }
    if (!d.has('torch')) add('torch', 6.45, 0.95, 9.3, 'Фонарик', true, 0.1)
    const can = [...SET, ...HIS].filter(i => this.bag.has(i)); if (can.length) add('table', TABLE.x, 0.85, TABLE.z, can.some(i => HIS.includes(i as never)) ? 'Поставить Лёне' : 'Поставить на стол', true, 0.55); else if (P === 1 && SET.every(i => this.table.has(i)) && this.bag.has('folder') && this.bag.has('hand')) add('light', TABLE.x, 0.95, TABLE.z, 'Зажечь свечу', true, 0.45, 1.5); else if (P >= 3 && !this.seen.has('n5')) add('letter', TABLE.x, 0.85, TABLE.z, 'Серая папка раскрыта', true, 0.5)
    if (P === 1) add('pantry', 11.5, 1.2, 8.0, d.has('phone') ? 'Кладовка. Цепь снаружи, внутри скребётся' : 'Кладовка. Закрыта на цепь', false, 0.4); add('front', 3.4, 1.2, 9.2, P === 1 ? 'Вы обещали остаться до утра' : 'Уйти из квартиры', P > 1, 0.45, 2.5)
    if (P >= 2) { if (!d.has('fuse')) add('fuse', 6.55, 1.5, 8.55, 'Включить пробки', true, 0.22, 1.5); if (!d.has('marks')) add('marks', 12.25, 1.4, 8.45, 'Зарубки на косяке', true, 0.35); if (!d.has('lab')) add('lab', 4.6, 1.7, 12.85, this.lum[11] > 0.3 ? 'Снимки на верёвке' : 'Снимки. Темно, не разобрать', this.lum[11] > 0.3 || this.torch, 0.5); if (this.bag.has('tape2') && !d.has('tape2')) add('phone', 6.36, 0.82, 9.45, 'Поставить вторую кассету', true, 0.14) }
    if (P >= 3 && !d.has('black')) add('black', 9.7, 1.2, 13.05, 'Отодвинуть засов', true, 0.45, 1.5); if (P === 4) add('balcony', 4.2, 1.2, 1.4, 'Открыть балкон и проводить', true, 0.5, this.K.send)
    for (const [i, x, y, z] of [[2, 16.95, 0.8, 9.95], [3, 11.75, 0.35, 10.9], [6, 5.98, 0.97, 7.8], [7, 13.0, 0.93, 5.75]] as const) if (!this.seen.has('n' + i) && (i !== 3 || P >= 2)) add('n:' + i, x, y, z, NOTES[i].title, true, 0.12)
    return l
  }
  wants(id: string) { if (this.bag.has(id) || this.table.has(id) || this.did.has('used:' + id)) return false; return SET.includes(id as never) || id === 'key' ? this.part === 1 && this.did.has('phone') : id === 'tape2' ? this.part >= 2 : this.part >= 3 && this.seen.has('n5') }
  private hot() { return this.caught > 0 || this.hand ? null : aim(this.p, this.hots(), this.w, 1.75) }
  look(): Target | null { const h = this.hot(); return h && { label: h.label, ok: h.ok, hold: !!h.hold } }
  act(): Read | void {
    const h = this.hot(); if (!h) return; if (!h.ok) { this.sfx(h.id === 'pantry' ? 'chain' : 'nope', h, 0.6); if (h.id === 'pantry' && this.did.has('phone') && !this.did.has('pap')) { this.did.add('pap'); this.say('l1', { x: 11.5, z: 9 }, 0.7) } return } if (h.hold) return; const d = this.did, id = h.id
    if (id[0] === 'i') { const k = id.slice(2); this.bag.add(k); this.sfx('pick'); this.msg(NAMES[k][1]); return } if (id[0] === 'n' && id[1] === ':') { this.seen.add('n' + id.slice(2)); this.sfx('paper'); return NOTES[+id.slice(2)] }
    if (id === 'front') { this.part = 1; this.p.x = 4.1; this.p.z = 9.2; this.p.yaw = -Math.PI / 2; this.sfx('door', FRONT); this.ev.push({ t: 'zone', s: 'Квартира 34' }, { t: 'wake' }, { t: 'save' }) }
    else if (id === 'note') { d.add('note'); this.seen.add('n0'); this.sfx('paper'); this.ev.push({ t: 'save' }); return NOTES[0] } else if (id === 'torch') { d.add('torch'); this.torch = true; this.sfx('click') }
    else if (id === 'kettle') { if (!d.has('kettle')) { d.add('kettle'); this.sfx('gas', KETTLE); this.msg('Пока греется, посмотрите на чайник.') } else { d.add('tea'); this.sfx('pour', KETTLE); this.warm = 1; this.ev.push({ t: 'ring' }, { t: 'save' }) } }
    else if (id === 'phone') { const n = d.has('phone') ? 2 : 1; d.add(n === 1 ? 'phone' : 'tape2'); if (n === 2) { d.add('used:tape2'); this.bag.delete('tape2') } this.ev.push({ t: 'tape', n }, { t: 'save' }); if (n === 2) this.clue() }
    else if (id === 'hand') { this.bag.add('hand'); this.sfx('pick'); this.msg('Мамино зеркальце. Поднимите его, чтобы видеть, что за спиной.'); this.ev.push({ t: 'save' }) } else if (id === 'desk') { this.bag.add('folder'); this.bag.delete('key'); d.add('used:key'); this.sfx('drawer', h); this.msg('Серая папка: паспорт, справки, договор на квартиру. На дне заклеенный конверт: «Открыть, если не удержу».'); this.ev.push({ t: 'save' }) }
    else if (id === 'port') { d.add('carry'); d.delete('fell'); this.port.open = false; this.sfx('pick'); this.msg('Складное зеркало можно поставить на пол где угодно.') }
    else if (id === 'table') { let n = 0; for (const i of [...SET, ...HIS]) if (this.bag.delete(i)) { this.table.add(i); n++; if (HIS.includes(i as never)) this.clock = Math.min(1, this.clock + 0.06) } this.sfx('put', TABLE); this.msg(HIS.every(i => this.table.has(i)) ? 'На столе два прибора. Теперь ждите шести утра.' : n > 1 ? 'Поставили на стол.' : 'Стоит на столе.'); this.ev.push({ t: 'save' }) }
    else if (id === 'marks') { d.add('marks'); this.clue(); this.seen.add('n4'); return NOTES[4] } else if (id === 'lab') { d.add('lab'); this.seen.add('n1'); this.clue(); return NOTES[1] } else if (id === 'letter') { this.seen.add('n5'); this.sfx('paper'); this.ev.push({ t: 'save' }); return NOTES[5] }
  }
  private clue() { this.sfx('paper'); this.ev.push({ t: 'save' }) }
  private finish(id: string) { // додержали
    const d = this.did; if (id[0] === 'm') { const m = this.mir.find(q => q.id === id.slice(2))!; m.open = !m.open; this.sfx('sheet', m, 0.9); this.noise(m.x, m.z, 4.5); if (m.open && !d.has('sheet')) { d.add('sheet'); if (this.part < 2) this.msg('Рая просила не открывать. В зеркале обычная комната. Почти.') } if (this.part >= 2 && this.mir.filter(q => q.kind === 'wall' && q.open).length === 5 && m.open) this.msg('Осталась одна простыня. Холодильник замолчал.') }
    else if (id === 'kettle') { this.warm = 1; this.sfx('sip') } else if (id === 'light') { this.midnight() } else if (id === 'fuse') { d.add('fuse'); this.sfx('fuse', { x: 6.5, z: 8.55 }); this.ev.push({ t: 'save' }) } else if (id === 'black') { d.add('black'); this.open('black'); this.sfx('door', { x: 9.7, z: 13.1 }) } else if (id === 'front') this.over('early')
    else if (id === 'balcony') { d.add('balcony'); this.open('balcony'); this.over(HIS.every(i => this.table.has(i)) ? 'both' : 'place') }
  }
  private over(e: string) { if (this.end) return; this.end = e; this.ev.push({ t: 'end', s: e }) }
  private midnight() { this.did.add('candle'); this.part = 2; this.lum.fill(0); for (const m of this.mir) if (m.kind === 'wall' && m.open) m.open = false; this.out(); this.son.m.x = 11.5; this.son.m.z = 7.4; this.son.goal = { x: 16, z: 7.2 }; this.son.cool = 25; this.sfx('chime', { x: 3.35, z: 5.9 }); this.ev.push({ t: 'card', s: 'Полночь', sub: 'Во всей квартире погас свет. В коридоре упала цепь.', n: 4.5 }, { t: 'midnight' }, { t: 'save' }) }
  // ---------- шаг
  noise(x: number, z: number, r: number) { const s = this.son; if (this.part < 2 || s.st === 'shut') return; const d = near(s.m, x, z) / (this.w.sight(s.m.x, s.m.z, x, z, 1.5) ? 1 : 0.62); if (d > r || s.st === 'hunt' || s.st === 'held' || s.st === 'flee') return; if (s.cool > 0 && d > 2.5) return; if (this.part > 2 && d < r * 0.55) this.hunt(); else if (s.st !== 'still' || d < r * 0.5) { s.st = 'search'; s.goal = { x, z }; s.t = 5; s.nook = -1 } }
  hunt() { const s = this.son; if (s.st === 'hunt') return; const was = s.st; s.st = 'hunt'; s.lost = 0; s.think = 0; s.nook = -1; s.m.forget(); this.sfx('spot', s.m, 1, 1.6); if (was === 'still') this.sfx('sheet', s.m) }
  step(dt: number, i: Input) {
    if (this.end) return; this.time += dt; const p = this.p, S = this.son, F = this.dad
    if (this.caught > 0) { this.caught += dt; if (this.caught > 3.3) this.wake(); return }
    // зеркальце
    const up = i.held.has('hand') && this.bag.has('hand') && !this.fog; if (up !== this.hand) { this.hand = up; this.sfx('cloth', undefined, 0.25) } const bad = 1 + (this.K.lives - this.lives) * 0.22; if (up) { this.mist += dt / this.K.mist * bad * (near(F.m, p.x, p.z) < 1.1 ? 1.35 : 1); if (this.mist >= 1) { this.mist = 1; this.fog = true; this.sfx('crack', undefined, 0.3) } } else { this.mist = Math.max(0, this.mist - dt / (this.K.mist * 1.9)); if (this.mist < 0.3) this.fog = false }
    p.move(dt, i, this.w, n => { this.ev.push({ t: 'step', s: ['balcony', 'black', 'stair'].includes(roomAt(p.x, p.z).id) ? 'stone' : inRoom('corr', p.x, p.z) ? 'rug' : 'step', n }); this.noise(p.x, p.z, n > 0.9 ? 9.5 : n > 0.5 ? 3.2 : 0.8) }, (up ? 0.62 : 1) * (this.warm < 0.25 ? 0.8 : 1))
    const h = i.use ? this.hot() : null; if (h?.ok && h.hold) { if (this.work.id !== h.id) this.work = { id: h.id, k: 0 }; const k0 = this.work.k; this.work.k += dt / h.hold; if (k0 === 0 || Math.floor(this.work.k * h.hold / 1.1) !== Math.floor(k0 * h.hold / 1.1)) this.sfx(h.id[0] === 'm' ? 'cloth' : h.id === 'balcony' ? 'frame' : 'click', h, 0.5); if (this.work.k >= 1) { this.work = { id: '', k: 0 }; this.finish(h.id); if (this.end) return } } else if (this.work.id === 'balcony') this.work.k = Math.max(0, this.work.k - dt * 0.03); else this.work.k = 0
    for (const m of this.mir) m.k += ((m.open ? 1 : 0) - m.k) * Math.min(1, dt * 4)
    if (this.did.has('kettle') && !this.did.has('tea')) { const b = this.boil; this.boil += dt; if (b < 9 && this.boil >= 9) this.sfx('whistle', KETTLE, 0.7) } if (this.did.has('kettle') && !F.on) { F.on = true; F.m.x = 14.6; F.m.z = 8.75; F.yaw = Math.PI }
    if (F.on) this.stepDad(dt); if (this.part >= 2) this.stepSon(dt); else if (this.part === 1 && this.did.has('phone')) { S.tease -= dt; if (S.tease < 0) { S.tease = 14 + this.r.next() * 16; if (near(PANTRY, p.x, p.z) < 7) this.sfx('scratch', { x: 11.5, z: 8.6 }, 0.55) } }
    this.warm = Math.min(1, this.warm + dt * (inRoom('kitchen', p.x, p.z) && this.did.has('kettle') ? 0.05 : 0.012)); if (this.warm <= 0 && this.caught <= 0) this.grab('dad')
    const off = this.part >= 2 && !this.did.has('fuse'); LUMS.forEach((l, j) => { const by = this.part >= 2 && (inRoom(l.room, S.m.x, S.m.z) || near(S.m, l.x, l.z) < 1.6), to = off || by ? 0 : 1; this.lum[j] += Math.max(-dt * 3.5, Math.min(dt * 0.6, to - this.lum[j])) })
    if (this.part === 2 && CLUES.every(c => this.did.has(c))) { this.part = 3; this.sfx('chime', { x: 3.35, z: 5.9 }); this.ev.push({ t: 'card', s: 'Три часа', sub: 'На столе в гостиной раскрылась серая папка.', n: 4 }, { t: 'save' }); S.cool = 10 }
    if (this.part === 3 && (this.clock += dt / this.K.night) >= 1) { this.part = 4; this.sfx('chime', { x: 3.35, z: 5.9 }); this.ev.push({ t: 'card', s: 'Шесть утра', sub: 'Пора провожать. Откройте балкон в гостиной.', n: 4 }, { t: 'save' }) }
    if (this.part >= 2 && this.mir.every(m => m.kind !== 'wall' || m.open)) { if (!this.six) { this.ev.push({ t: 'six' }); this.sfx('scream', S.m, 1) } if ((this.six += dt) > 2.6) this.over('sheets') } else this.six = 0
    const R = roomAt(p.x, p.z); if (R.id !== this.room) { this.room = R.id; F.rest = 0 }
  }
  // ---------- отец
  private stepDad(dt: number) {
    const F = this.dad, p = this.p, S = this.son, late = this.part >= 2, d = near(F.m, p.x, p.z); F.seen = this.reflect(F.m.x, F.m.z); F.weak = Math.max(0, F.weak - dt); F.strong = late && F.weak <= 0 && (F.seen === 'hand' || this.covered(F.m.x, F.m.z)); F.rest -= dt
    if (F.seen) { F.gaze = Math.min(2.5, F.gaze + dt); if (F.gaze > 0.45 && !this.did.has('first')) { this.did.add('first'); this.ev.push({ t: 'first' }); this.msg('В чайнике видно дверь за вашей спиной. В дверях кто-то стоит.') } } else F.gaze = Math.max(0, F.gaze - dt * 0.8)
    if (F.gaze > 1.1 && F.st !== 'come') { F.st = 'come'; if (!late && !this.did.has('turn')) { this.did.add('turn'); this.msg('Он повернулся. Не смотрите на него долго.') } this.ev.push({ t: 'turned', x: F.m.x, y: 1.4, z: F.m.z }) }
    if (late) { if (F.st !== 'post' && !F.seen && (F.t -= dt) < 0) F.st = 'post'; else if (F.seen) F.t = 1; if (F.rest <= 0) { F.rest = 0.3; F.to = this.guard(F.st === 'come' ? 1.0 : 1.6) } const q = F.to; if (q) { const n = near(F.m, q.x, q.z); if (n > 0.15) { if (!F.seen && n > 0.8) { F.m.x = q.x; F.m.z = q.z; F.m.forget() } else F.m.go(this.w, q.x, q.z, this.K.dad, dt, undefined, () => this.sfx('creak', F.m, 0.25, 0)) } } }
    else if (F.st === 'come') { if (F.seen) F.t = 1.6; else if ((F.t -= dt) < 0) { F.st = 'linger'; F.t = 3.5; F.gaze = 0 } if (d > 0.3) F.m.go(this.w, p.x, p.z, this.diff === 'hard' ? 1.35 : 1.05, dt, undefined, () => this.sfx('creak', F.m, 0.3, 0)) }
    else if (F.st === 'linger') { if ((F.t -= dt) < 0) { F.st = 'post'; F.rest = 0 } } else if (F.rest <= 0 && !F.seen) { F.rest = 6; const q = this.post(); if (q && near(F.m, q.x, q.z) > 0.5) { F.m.x = q.x; F.m.z = q.z; F.m.forget() } }
    const to = F.st === 'come' && (!late || F.gaze > 1.8 && S.st !== 'hunt') ? p : late ? S.m : PD; F.yaw = turn(F.yaw, Math.atan2(to.x - F.m.x, to.z - F.m.z), dt * (F.st === 'come' ? 2.2 : 6))
    if (d < 0.78) { this.warm -= dt * (late ? 0.045 : this.K.cold); if (!late && !this.did.has('cold')) { this.did.add('cold'); this.msg('Ледяной воздух. Вы прошли сквозь кого-то.') } } else if (d < 1.4 && late) this.warm -= dt * 0.02
  }
  /** первая половина: встаёт в дверях, через которые идти к кладовке */
  private post(): Spot | null { const p = this.p, l = this.w.path(p.x, p.z, PD.x, PD.z); if (!l) return null; const r = roomAt(p.x, p.z).id; if (r === 'corr' || r === 'hall' || r === 'coats' || r === 'pantry') return { x: 11.4, z: 7.6 }; for (const q of l) if (hyp(q.x - p.x, q.z - p.z) > 1.2) { const o = DOORS.find(o => hyp(o.x - q.x, o.z - q.z) < 0.4 && o.id !== 'open'); if (o) return { x: o.x, z: o.z } } return { x: 11.4, z: 7.6 } }
  /** вторая половина: шаг-другой от вас навстречу второму */
  private guard(far: number): Spot | null { const p = this.p, S = this.son.m, l = this.son.st === 'hunt' && S.path.length ? [...S.path].reverse().concat({ x: S.x, z: S.z }) : this.w.path(p.x, p.z, S.x, S.z); if (!l || !l.length) return null; let s = 0, a: Spot = p; const L = l.reduce((n, q, i) => n + hyp(q.x - (l[i - 1] ?? p).x, q.z - (l[i - 1] ?? p).z), 0), D = Math.min(far, L * 0.55); for (const q of l) { s += hyp(q.x - a.x, q.z - a.z); a = q; if (s >= D) return q } return l[l.length - 1] }
  // ---------- второй
  private far(): Spot { const l = [[2, 2], [8.5, 4], [12, 5.2], [16.5, 4], [17, 7.2], [14.5, 11], [9, 12.3], [5.5, 12], [5, 9]].map(([x, z]) => ({ x, z })).filter(q => near(this.p, q.x, q.z) > 6); return this.r.pick(l) }
  private stepSon(dt: number) {
    const S = this.son, m = S.m, p = this.p, F = this.dad, K = this.K, d = near(m, p.x, p.z), los = this.w.sight(m.x, m.z, p.x, p.z, 1.2), rage = this.part === 2 ? 0 : this.part === 4 ? 1.35 : 0.4 + this.clock * 0.6; S.cool -= dt; S.t -= dt; S.cover -= dt; S.think -= dt
    const walk = (x: number, z: number, v: number) => m.go(this.w, x, z, v, dt, F.strong && S.st !== 'flee' ? (a, b) => hyp(a - F.m.x, b - F.m.z) < 1.3 ? K.flank : 0 : undefined, () => { this.foot = !this.foot; this.prints.push({ x: m.x + Math.cos(m.yaw) * (this.foot ? 0.09 : -0.09), z: m.z - Math.sin(m.yaw) * (this.foot ? 0.09 : -0.09), yaw: m.yaw, t: this.time, left: this.foot }); if (this.prints.length > 70) this.prints.shift(); this.sfx('wet', m, S.st === 'hunt' ? 1 : 0.75, 0) }, 0.7)
    if (los && d < 8 && this.six) return
    // отец не пускает
    const fd = near(m, F.m.x, F.m.z); if (F.strong && fd < 1.45 && S.st !== 'held' && S.st !== 'flee' && S.st !== 'still' && ((p.x - m.x) * (F.m.x - m.x) + (p.z - m.z) * (F.m.z - m.z) > 0 || fd < 0.8)) { S.st = 'held'; S.t = 1.5; m.speed = 0; if (!this.did.has('held')) { this.did.add('held'); this.msg('Он остановился. Между вами кто-то стоит.') } else if (!this.did.has('weak')) { this.did.add('weak'); this.msg('Отец удержал, но ослаб. Пока он не соберётся с силами, прячьтесь.') } this.ev.push({ t: 'held', x: m.x, y: 1.5, z: m.z }) }
    // видит
    const ang = Math.abs(back(Math.atan2(p.x - m.x, p.z - m.z) - m.yaw)), range = (this.torch ? 8.5 : this.lit ? 6.5 : 2.8) * (p.crouch ? 0.6 : 1) * (this.part === 2 ? 0.5 : 1); if (los && (S.st === 'roam' || S.st === 'search' || S.st === 'cover') && (d < 1.7 || (d < range && ang < 1.25)) && (S.cool <= 0 || d < 1.9)) this.hunt()
    switch (S.st) {
      case 'held': m.yaw = turn(m.yaw, Math.atan2(F.m.x - m.x, F.m.z - m.z), dt * 6); if (S.t < 0) { F.weak = K.tire; S.st = 'flee'; S.goal = this.far(); S.t = 7; S.cool = K.cool / (this.part === 4 ? 2.6 : 1); m.forget() } break
      case 'flee': if (walk(S.goal.x, S.goal.z, 2.7) || S.t < 0) { S.st = 'roam'; S.t = 0 } break
      case 'hunt': if (S.think < 0) { S.think = 0.35; m.forget() } if (los || this.part === 4) S.lost = 0; else if ((S.lost += dt) > 3.2 + rage) { S.st = 'search'; S.t = 5; S.goal = { x: p.x, z: p.z }; break } walk(p.x, p.z, (this.part === 2 ? 2.35 : K.hunt)); if (d < 0.82 && los) this.grab('son'); break
      case 'search': if (walk(S.goal.x, S.goal.z, 1.7) || S.t < -6) { m.yaw += dt * 1.8; if (S.t < 0) { S.st = 'roam'; S.t = 0 } } break
      case 'cover': { const q = S.mir!; if (!q.open) { S.st = 'roam'; S.t = 0; break } if (walk(q.x + q.nx * 0.55, q.z + q.nz * 0.55, 1.7)) { m.yaw = turn(m.yaw, Math.atan2(q.x - m.x, q.z - m.z), dt * 6); if (S.near === 0) this.sfx('cloth', m); S.near += dt; if (S.near > 1.8) { q.open = false; if (q.kind === 'port') { this.did.add('fell'); this.sfx('fall', q, 1) } else this.sfx('sheet', q); S.st = 'roam'; S.t = 0; S.cover = K.cover * (1.15 - rage * 0.35); S.near = 0 } } break }
      case 'still': { const n = NOOKS[S.nook]; m.yaw = Math.atan2(n.nx, n.nz); if (d < 1.9 && los) S.near += dt; else S.near = Math.max(0, S.near - dt); if (S.near > (this.part === 2 ? 1.5 : 0.8) || (d < 0.8 && los)) this.hunt(); else if (S.t < 0 && (d > 3 || !los)) { S.st = 'roam'; S.t = 0; S.nook = -1 } break }
      case 'roam': if (S.cover < 0) { const l = this.mir.filter(q => q.open && (q.kind === 'wall' || (q.kind === 'port' && this.did.has('ported')))); if (l.length) { S.mir = l.sort((a, b) => near(m, a.x, a.z) - near(m, b.x, b.z))[0]; S.st = 'cover'; S.near = 0; break } S.cover = 6 } if (S.t < 0) { S.t = 11; const r = this.r.next(), lure = S.cool <= 0 && r < 0.3 + rage * 0.45; if (lure) S.goal = { x: p.x + (this.r.next() - 0.5) * 3, z: p.z + (this.r.next() - 0.5) * 3 }; else if (r > 0.72) { const l = NOOKS.map((n, i) => [n, i] as const).filter(([n]) => near(p, n.x, n.z) > 4 && !this.w.sight(p.x, p.z, n.x, n.z, 1.5)); if (l.length) { S.nook = this.r.pick(l)[1]; S.goal = NOOKS[S.nook] } } else S.goal = this.far() } if (walk(S.goal.x, S.goal.z, 1.15 + rage * 0.5)) { if (S.nook >= 0) { S.st = 'still'; S.t = 9 + this.r.next() * 9; S.near = 0; m.x = NOOKS[S.nook].x; m.z = NOOKS[S.nook].z; this.sfx('sheet', m, 0.5) } else if (S.t > 1.5) S.t = 1.5 } else if (S.nook >= 0 && S.t < 0.1) S.t = 0.1
    }
  }
  private grab(who: 'dad' | 'son') { this.who = who; this.caught = 0.01; this.hand = false; this.work = { id: '', k: 0 }; if (who === 'son') this.lives--; this.ev.push({ t: 'catch' }) }
  private wake() {
    if (this.who === 'son' && this.lives <= 0) { this.over('taken'); return } this.caught = 0; const p = this.p, S = this.son; Object.assign(p, { x: ARMCHAIR.x, z: ARMCHAIR.z, yaw: Math.atan2(ARMCHAIR.x - 8, ARMCHAIR.z - 2), pitch: 0, run: 1, tired: false }); this.warm = 0.75; this.dad.st = 'post'; this.dad.gaze = 0; this.dad.rest = 0; this.dad.weak = 0; if (this.part >= 2) { const f = this.far(); S.m.x = f.x; S.m.z = f.z; S.st = 'roam'; S.t = 0; S.nook = -1; S.cool = 12; S.m.forget() }
    // то, что было в карманах, снова где-то в квартире
    if (this.who === 'dad') { for (const it of this.items) if (this.bag.has(it.id) && it.id !== 'tape2') { this.bag.delete(it.id); Object.assign(it, this.r.pick(SPOTS[it.id])) } if (this.part >= 2) for (const m of this.mir) if (m.kind === 'wall') m.open = false }
    this.ev.push({ t: 'wake' }, { t: 'save' })
  }
  /** поставить складное зеркало перед собой, лицом к себе */
  put() { if (!this.did.has('carry')) return; const p = this.p, a = p.ahead, x = p.x + a.x * 0.75, z = p.z + a.z * 0.75; if (!this.w.fits(x, z, 0.16) || !this.w.sight(p.x, p.z, x, z, 0.4)) { this.msg('Здесь не встанет.'); return } this.did.delete('carry'); this.did.add('ported'); Object.assign(this.port, { x, z, nx: -a.x, nz: -a.z, open: true }); this.sfx('put', { x, z }); this.noise(x, z, 3) }
  /** строка цели */
  goal(): string {
    const d = this.did, left = (l: readonly string[]) => l.filter(i => !this.table.has(i)), one = (i: string) => this.bag.has(i) ? `${NAMES[i][2]} (у вас)` : NAMES[i][2]
    if (!this.part) return 'Войти в квартиру 34'; if (this.part === 1) { if (!d.has('note')) return 'Прочитать записку на зеркале в прихожей'; if (!d.has('kettle')) return 'Поставить чайник на кухне'; if (!d.has('tea')) return d.has('first') ? 'Снять чайник' : 'Посмотреть на чайник'; if (!d.has('phone')) return 'Прослушать автоответчик в прихожей'; if (!this.bag.has('hand')) return 'Взять мамино зеркальце в спальне'; const l = left(SET), t = l.length ? `Накрыть стол в гостиной: ${l.map(one).join(', ')}` : '', f = this.bag.has('folder') ? '' : this.bag.has('key') ? 'Открыть ящик стола в кабинете' : 'Найти ключ от стола в кабинете'; return [t, f].filter(Boolean).join('. ') || 'Зажечь свечу на столе' }
    if (this.part === 2) return !d.has('fuse') ? 'Включить пробки в прихожей' : 'Понять, кто вышел: ' + [!d.has('marks') && 'осмотреть кладовку', !d.has('lab') && 'снимки в тёмной комнате', !d.has('tape2') && (this.bag.has('tape2') ? 'поставить вторую кассету' : 'найти вторую кассету')].filter(Boolean).join(', ')
    if (this.part === 3) { if (!this.seen.has('n5')) return 'Прочитать письмо в серой папке, гостиная'; const l = left(HIS); return l.length ? `Накрыть Лёне: ${l.map(one).join(', ')}` : 'Продержаться до шести' } return 'Гостиная: открыть балкон и держать'
  }
}

