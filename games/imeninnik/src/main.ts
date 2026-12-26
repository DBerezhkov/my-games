import { run } from '../../../shared/horror/shell'
import './style.css'
import { Game, type Gest, type Save } from './sim/game'
import { DOORS, floorY, suits } from './sim/map'
import { ENDS, LINES, NAMES, notes, PHASES } from './sim/text'
import { Mask } from './view/mask'
import { View } from './view/scene'
const ASK: Record<Gest, string> = { wave: 'ПОМАШИ', jump: 'ПРЫГАЙ', sing: 'СПОЙ', still: 'ЗАМРИ' }, clock = (n: number) => `${Math.floor(Math.max(0, n) / 60)}:${String(Math.floor(Math.max(0, n) % 60)).padStart(2, '0')}`
let mask: Mask, puff = 0
class Eyes extends View { constructor(c: HTMLCanvasElement) { super(c); mask = new Mask(c) } override frame(g: Game, dt: number, face: number) { super.frame(g, dt, face); mask.frame(face > 0 ? null : g, dt) } override menu(dt: number) { super.menu(dt); mask.frame(null, dt) } }
let view: Eyes
void run<Game>({
  key: 'imeninnik', title: 'Именинник', tagline: 'Вас наняли зайцем на детский праздник.\nИмениннику шесть. На всех фото за тридцать лет ему тоже шесть.', loading: 'Надуваем шары', ask: 'Какой будет праздник', diffs: { norm: 'Терпеливая семья. Поймают один раз, и вы ещё сможете сбежать', hard: 'Меньше отдыха, глаза острее. Попались, и вас сразу зашивают' },
  goal: 'Дотяните до конца праздника и найдите, как из этого дома уйти.',
  rules: ['Пока голова зайца на вас, семья вас любит. Видно только через прорези, и сетка потеет.', 'Без головы видно всё, можно брать мелкие вещи и читать. Но попадаться на глаза нельзя: для них вы еда.', 'Заметили? Уйдите с глаз и наденьте голову. Они сразу успокоятся.', 'Просят помахать, прыгнуть, спеть или замереть: делайте, пока идёт счёт. Между играми есть время обойти дом.', 'Когда зовут в гостиную, приходите в голове.'],
  crouch: true, keys: [{ id: 'head', code: 'KeyF', cap: 'F', touch: 'Голова', help: 'снять или надеть голову зайца' }, { id: 'jump', code: 'Space', cap: 'Пробел', touch: 'Прыжок', help: 'прыгнуть' }, { id: 'wave', code: 'KeyQ', cap: 'Q', touch: 'Махать', help: 'помахать лапой' }, { id: 'sing', code: 'KeyR', cap: 'R', touch: 'Петь', help: 'спеть' }], runHelp: 'бежать, при гостях не стоит',
  sounds: 'paws rustle0 rustle1 rustle2 grass shoe small claw headoff headon jump hum clap sour giggle honk gasp gaspout inhale blow mybreath sniff crack shriek scream sting pick paper nope door shut creak cut drip glass thud engine bell shutter heart party partybad house cellar night chase hide'.split(' '), many: { paws: 4, grass: 3, shoe: 3, small: 3, claw: 4 }, lines: LINES, notes,
  view: c => view = new Eyes(c), make: (seed, d, s) => new Game(seed, d, s as Save | undefined),
  intro: [['Агентство «Ушастик»', 'Заказ на вечер: день рождения, шесть лет. Загородный дом. Оплата тройная.', 4.5], ['', 'Ворота закрылись за фургоном сами. Ключи отец взял «переставить машину».', 4.6, 'engine'], ['', 'Голову нужно надеть до того, как войдёте к детям. Ребёнок в доме один, но в заказе написано «к детям».', 5.4, 'rustle1']], introLoop: 'night',
  where: s => `${PHASES[s.ph as keyof typeof PHASES]}.`,
  on(e, a) {
    if (e.t === 'door') { const open = a.game.w.walls.some(w => w.id === e.s && w.off); view.door(e.s!, open); a.play(open ? 'door' : 'shut', 0.7, e); if (e.s === 'gate') a.play('creak', 1, e) }
    if (e.t === 'hunt') a.kick(0.5); if (e.t === 'catch') { a.play(e.s === 'boy' ? 'scream' : 'shriek', 1); if (e.s !== 'boy') a.later(500, () => a.say('got', 0.9)) } if (e.t === 'wake') a.play('headon', 0.8)
  },
  press: (id, a) => a.game.press(id),
  hud(g) {
    const c = g.cmd, q = g.begun, ph = g.ph; let warn = ''
    if (c) warn = `${ASK[c.g]} ${'•'.repeat(Math.max(1, Math.ceil(c.t)))}`; else if (g.wish > 0) warn = `Все закрыли глаза: ${Math.ceil(g.wish)}`; else if (g.hunt) warn = g.bare ? 'Бегите к входной двери' : g.off ? 'Уйдите с глаз и наденьте голову' : 'Не попадайтесь, пока не остынут'; else if (g.bare) warn = 'Входная дверь открыта вашим ключом'; else if (ph === 'hello') warn = g.head > 0.9 ? 'Идите в гостиную' : 'Наденьте голову зайца'; else if (g.window) warn = `Отдых ${clock(g.left)}`; else if (!q) warn = 'Вас зовут в гостиную'; else if (ph === 'blind') warn = `Идите на смех: ${g.catches} из 3   ${clock(g.left)}`; else if (ph === 'find') warn = `Найдите Лёню   ${clock(g.left)}`; else if (ph === 'seek') warn = g.count > 0 ? `Прячьтесь: ${Math.ceil(g.count)}` : `Он ищет   ${clock(g.left)}`
    const pocket = g.items.filter(i => i.st === 'have').map(i => NAMES[i.id]), boy = g.who('boy'), d = boy.st === 'crawl' ? Math.hypot(boy.x - g.p.x, boy.z - g.p.z) : 99, crawl = boy.st === 'crawl' ? Math.max(0, 1 - d / 11) : 0, bad = g.off || g.bare, spot = bad ? Math.max(0, ...g.people.map(n => n.spot / g.D.spot)) : 0
    return { warn, state: [g.hid >= 0 ? 'Вы в тайнике. Не шевелитесь' : '', ...pocket, g.lives > 1 ? '' : g.diff === 'hard' ? '' : '!Второй раз зашьют совсем'].filter(Boolean), bars: ph === 'hello' || g.bare ? [] : [{ name: 'Вас любят', k: g.mood, show: g.head > 0.5 }, { name: 'Воздух в голове', k: 1 - g.fog, show: g.fog > 0.55 && g.head > 0.5 }], danger: Math.min(1, Math.max(crawl, spot, g.hunt ? Math.max(0.35, 1 - g.near / 9) : 0)), lit: [...(c ? c.g === 'still' ? [] : [c.g] : []), ...(ph === 'hello' && g.head < 0.5 ? ['head'] : []), ...(g.fog > 0.9 ? ['head'] : [])], hide: g.off || g.bare ? ['jump', 'wave', 'sing', ...(g.bare ? ['head'] : [])] : [] }
  },
  ambient(g, dt, a) {
    const s = a.snd, r = g.room, deep = floorY(g.p.x, g.p.z) < -0.8, out = r === 'garden' || r === 'exit', seek = g.ph === 'seek' && g.begun, calm = g.hunt ? 0 : 1, box = { x: 9.9, y: 0.8, z: 14.4 }, quiet = seek || g.ph === 'cake' && g.begun || g.wish > 0
    s.loop('party', deep || quiet ? 0 : 0.75 * (calm || 0.15), box, g.muff(box.x, box.z)); s.loop('partybad', deep && !seek ? 0.7 : 0, { x: 38.4, y: -1.7, z: 15.6 }, g.muff(38.4, 15.6)); s.loop('house', out ? 0.12 : deep ? 0.1 : 0.4); s.loop('cellar', deep ? 0.75 : 0); s.loop('night', out ? 0.6 : 0.05); s.loop('chase', g.hunt || (seek && g.who('boy').spot > 0.5) ? 0.7 : 0); s.loop('hide', seek ? 0.6 : 0); s.loop('mybreath', g.head > 0.5 ? 0.28 + g.fog * 0.4 : g.hid >= 0 ? 0.08 : 0, undefined, 0, g.p.running || g.hunt ? 1.35 : 1)
    if ((puff -= dt) <= 0) { puff = 9 + Math.random() * 14; const l = suits.filter(q => !g.cut.has(q.id) && (q.id === 'bear' || q.id === 'clown')); if (l.length && r !== 'pantry' && !g.hunt) { const q = l[Math.floor(Math.random() * l.length)], n = q.id === 'bear' ? 'rustle2' : 'giggle'; s.play(n, 0.5, { x: q.x, y: 1.4, z: q.z }, g.muff(q.x, q.z), q.id === 'bear' ? 0.7 : 0.6) } } void DOORS
  },
  ends: { car: { ...ENDS.car, cue: [[100, 'engine'], [1500, 'grass0']], wait: 4600 }, candles: { ...ENDS.candles, cue: [[100, 'blow'], [2200, 'pick']], wait: 5200 }, father: { ...ENDS.father, cue: [[300, 'shutter'], [2200, 'clap']], wait: 4800 }, free: { ...ENDS.free, cue: [[200, 'thud'], [1300, '@free'], [4800, 'scream']], wait: 7600 }, stay: { ...ENDS.stay, cue: [[200, 'cut'], [900, 'cut'], [1700, 'cut'], [2600, '@wake']], wait: 6200 } },
})
