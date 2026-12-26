import './style.css'
import { run, type Api } from '../../../shared/horror/shell'
import { type Diff } from '../../../shared/horror/play'
import { hyp } from '../../../shared/horror/world'
import { Game, type Save, TOOL } from './sim/game'
import { floorY, houseAt, JOBS, PAD, placeName } from './sim/map'
import { ENDS, INTRO, LINES, NOTES } from './sim/text'
import { View } from './view/scene'
export const SOUNDS = 'step crust wood hwood ice door slam bang crack bolt plank canister take page j_box j_diesel j_ice j_winch j_radio j_plank dstart diesel wind storm wind1 gust stove hum dread fire light heliloop heli heart cross scream ring static breath'.split(' ')
const NIGHTS = ['первая', 'вторая', 'третья', 'четвёртая'], BASE = ['', 'b2', 'b3', 'b4', 'b5']
let zone = '', breath = 0
/** на «Прям пиздец» секунд не видно, только слова */
const far = (g: Game) => g.diff === 'norm' ? `Отстаёт на ${Math.max(0, Math.round(g.gap))} с` : g.gap > 32 ? 'Далеко' : g.gap > 16 ? 'Подходит' : 'Рядом'
const time = (s: number) => s <= 0 ? 'Срок прошёл' : `До срока ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
void run<Game>({
  key: 'sledom', title: 'Следом', tagline: 'Метеостанция в тайге. Вы здесь один,\nа следов на снегу вдвое больше.', loading: 'Заметает следы', ask: 'Насколько близко', diffs: { norm: 'Видно, на сколько секунд оно отстаёт. Два раза вас отпустят', hard: 'Секунд не видно, держится ближе, работы больше. Отпустят один раз' } satisfies Record<Diff, string>,
  goal: 'Четыре ночи снимать показания и выходить в эфир. На четвёртую выбраться.', crouch: false,
  rules: ['Оно идёт вашей дорогой с опозданием и не сворачивает. Идёте: отстаёт так же. Стоите: догоняет. Бежите по тропе: отрываетесь, но не дальше обычного.', 'Наступили на свой свежий след: оно срежет петлю. Где оно уже прошло, следы глубже и темнее, там ходить можно.', 'Работу можно бросить на середине и доделать потом. Засов и сдвинутая доска задержат его один раз.'],
  keys: [{ id: 'put', code: 'KeyQ', cap: 'Q', touch: 'Поставить', help: 'поставить канистру, чтобы бежать' }], runHelp: 'бежать, по глубокому снегу не выйдет',
  sounds: SOUNDS, many: { step: 4, crust: 4, wood: 3, hwood: 3, ice: 3 }, lines: LINES, view: c => new View(c), make: (seed, d, s) => new Game(seed, d, s as Save | undefined), intro: INTRO, introLoop: 'wind', notes: NOTES, ends: ENDS,
  where: s => `Ночь ${NIGHTS[s.night - 1]}. ${s.lives > 1 ? 'Пока отпускало.' : 'Больше не отпустит.'}`, press: (id, a) => { if (id === 'put') a.game.put() },
  hud(g) { const out = g.out; return { warn: g.tail.closed ? '' : out ? far(g) : undefined, state: [...g.todo(), out && !g.tail.closed ? time(g.left) : ''].filter(Boolean), held: g.have.has('can') ? ['Канистра', 'Q: поставить'] : g.have.has('ins') ? ['Изолятор'] : undefined, bars: [{ name: 'Работа', k: g.busy ? (g.prog[g.busy] ?? 0) / g.need(g.busy) : 1, show: !!g.busy }], danger: g.danger, hide: g.have.has('can') ? [] : ['put'], lit: g.have.has('can') ? ['put'] : [] } },
  on(e, a: Api<Game>) {
    const g = a.game; if (e.t === 'cross') { a.play('cross', 0.75); a.kick(0.7) } else if (e.t === 'done') { if (e.s === 'diesel') a.play('dstart', 0.9, e); else if (e.s!.startsWith('fire')) a.play('light', 1, e); else a.play('take', 0.6) } else if (e.t === 'radio') { const n = e.n!; a.say('m' + n); a.later(5600, () => { a.play('static', 0.4, e); a.say(BASE[n], 1, e) }) }
    else if (e.t === 'catch') { a.snd.hush(); a.play('scream', 1); a.later(1500, () => a.say(g.lives ? 'c0' : 'c1')) } else if (e.t === 'closed') a.play('ring', 0.9); else if (e.t === 'rise') a.play('hwood', 0.5, { t: '', x: g.tail.x, y: 0.3, z: g.tail.z }); else if (e.t === 'land') a.kick(0.6); else if (e.t === 'night') zone = ''
  },
  ambient(g, dt, a) {
    const p = g.p, s = a.snd, home = !!houseAt(p.x, p.z), dz = JOBS.diesel, m = g.muff(dz.x, dz.z), dd = hyp(p.x - dz.x, p.z - dz.z), t = g.tail; s.loop('wind', g.night === 3 ? 0 : home ? 0.1 : 0.32, undefined, home ? 0.7 : 0); s.loop('storm', g.night === 3 ? home ? 0.22 : 0.7 : 0, undefined, home ? 0.75 : 0); s.loop('diesel', g.power && dd < 60 ? 0.75 : 0, { x: dz.x, y: 1, z: dz.z }, m); s.loop('stove', hyp(p.x - 41, p.z - 45) < 14 ? 0.5 : 0, { x: 41, y: 0.6, z: 45 }, g.muff(41, 46)); s.loop('hum', g.power && hyp(p.x - 51, p.z - 47) < 8 ? 0.35 : 0, { x: 51.2, y: 1.1, z: 47 })
    const k = t.on && !t.closed ? Math.max(0, 1 - g.gap / 40) : 0; s.loop('dread', Math.max(k * 0.55, g.danger * 0.8), undefined, 0, 0.9 + g.danger * 0.25); const w = g.busy ? TOOL[g.busy] : ''; for (const j of new Set(Object.values(TOOL))) s.loop(j, w === j ? 0.55 : 0)
    let f = 99, fi = 0; for (let i = 0; i < 3; i++) if (g.done.has('fire' + i)) { const d = hyp(p.x - JOBS['fire' + i].x, p.z - JOBS['fire' + i].z); if (d < f) { f = d; fi = i } } s.loop('fire', f < 30 ? 0.8 : 0, { x: JOBS['fire' + fi].x, y: 1, z: JOBS['fire' + fi].z }); s.loop('heliloop', g.heli >= 0 && g.heli < 26 ? 1 : 0, { x: PAD.x + g.heli * 5, y: floorY(PAD.x, PAD.z) + 3 + g.heli * 3, z: PAD.z + g.heli * 2 })
    if (p.tired && (breath -= dt) < 0) { breath = 2.1; a.play('breath', 0.5) } const n = placeName(p.x, p.z); if (n && n !== zone) { if (zone) g.ev.push({ t: 'zone', s: n }); zone = n }
  },
})
