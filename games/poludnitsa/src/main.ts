import { run, type Api } from '../../../shared/horror/shell'
import './style.css'
import { Game, type Save } from './sim/game'
import { inCellar, inRye, PUMP, YARD } from './sim/map'
import { ENDS, LINES, NOTES } from './sim/text'
import { View } from './view/scene'
const SOUNDS = 'robe whet tear crack hiss nailed hatch drink glint umbrella paper pick nope door water zinc start burn keys reap car horn pry hammer cord rummage bell heart scream slash sting hunt breeze crickets zenith rustle motor flies drone cellar roof scrape gust oven'.split(' '), STAGE = { day: 'Утро.', shut: 'Скоро полдень.', noon: 'Полдень.', after: 'После полудня.' }
const hours = (h: number) => `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`
let hush = 1, gust = 9, tick = 6, bang = 0
const ANSWERS = ['a1', 'a2', 'a3']
void run<Game>({
  key: 'poludnitsa', title: 'Полудница', tagline: 'Дом деда надо продать до вечера.\nОна видит только то, что на солнце.', loading: 'Солнце поднимается', ask: 'Насколько жарко',
  diffs: { norm: 'Две поимки. Она быстрая, но её можно обмануть.', hard: 'Две поимки. Доски летят, вода кончается, ошибиться можно один раз.' },
  goal: 'Подготовить дом к продаже и дожить до вечера. Держитесь в тени.',
  rules: ['Она ходит только по солнцу и видит только то, что освещено. В тень не войдёт, но с края достаёт серпом на шаг.', 'Тени ползут. К полудню они прячутся под предметы, в полдень тени нет нигде.', 'Кузнечики замолкают, когда она рядом.', 'На солнце вы перегреваетесь. Остудят тень, вода и погреб.', 'Рожь прячет, если сидеть. Шорох она слышит.'], crouch: true, crouchHelp: 'присесть: ниже ржи и тише',
  keys: [{ id: 'mirror', code: 'KeyF', cap: 'F', touch: 'Зеркало', help: 'пустить зайчика туда, куда смотрите: она пойдёт за ним' }, { id: 'drink', code: 'KeyQ', cap: 'Q', touch: 'Вода', help: 'глоток из фляги' }, { id: 'umb', code: 'KeyG', cap: 'G', touch: 'Зонт', help: 'раскрыть или закрыть зонт, издали под ним не видно' }, { id: 'a1', code: 'Digit1', cap: '1, 2, 3', touch: '1', help: 'ответить ей через дверь' }, { id: 'a2', code: 'Digit2', cap: '2', touch: '2', help: 'второй ответ' }, { id: 'a3', code: 'Digit3', cap: '3', touch: '3', help: 'третий ответ' }],
  sounds: [...SOUNDS, 'earth', 'wood', 'rye', 'grass'], many: { earth: 3, wood: 4, rye: 4, grass: 4 }, lines: LINES, view: c => new View(c), make: (seed, d, s) => new Game(seed, d, s as Save | undefined),
  intro: [['', 'Июль. Девять часов в дороге, последние сорок километров без связи.', 4.6, 'motor'], ['', 'Дед умер зимой. Соседи говорят, он сорок лет жил с заколоченными окнами.', 5.6], ['', 'У самых ворот вскипел радиатор.', 3.4, 'hiss'], ['7 утра', 'Покупатели будут в семь вечера. Снимите доски, найдите бумаги, проверьте воду.', 7, 'agent']], introLoop: 'crickets',
  where: s => `${hours((s as Save).clock)}. ${STAGE[(s as Save).stage]}`, notes: NOTES,
  on(e, a) {
    const g = a.game; switch (e.t) {
      case 'note': a.read(NOTES[e.n!]); break; case 'sting': a.play('sting', 0.9); a.kick(0.3); break; case 'rise': a.play('gust', 0.35, e); break; case 'vanish': a.play('gust', 0.5, e, 1.3); break; case 'hunt': a.play('hunt', 1, e); a.kick(0.35); break; case 'slash': a.play('slash', 1, e); break; case 'flash': break
      case 'board': bang = 1; break; case 'told': a.play('nope', 0.25, undefined, 1.8); break; case 'twist': a.play('sting', 0.7, undefined, 0.8); break; case 'bell': a.play('bell', 1); (a as Api<Game> & { view?: unknown }); break; case 'one': a.play('bell', 0.7, undefined, 1.25); a.play('gust', 0.7); break; case 'buyers': a.later(6000, () => a.say('child', 0.7, { t: '', x: 71, y: 1, z: 22 })); break
      case 'catch': a.snd.hush(); a.play('scream', 1); a.play('slash', 0.9); break; case 'wake': a.play('oven', 0.5); break; case 'sun': if (g.time > 3) a.play('oven', 0.22); break; case 'shade': break
    }
  },
  press(id, a) { const g = a.game; if (id === 'mirror') g.flash(); else if (id === 'drink') g.drink(); else if (id === 'umb') g.shadeUp(); else if (g.talk) { if (g.talk.speak <= 0) g.answer(ANSWERS.indexOf(id)) } },
  hud(g) {
    const k = g.talk, d = g.dist, near = g.near && !g.talk ? Math.max(0, 1 - d / (g.her.st === 'hunt' ? 22 : 8)) : 0, inv = [g.up ? 'Зонт раскрыт' : '', g.has.has('mirror') ? `Зеркало: ${g.shots}` : '', `Вода: ${g.gulps}`].filter(Boolean).join('. ')
    return {
      warn: k ? k.speak > 0 ? 'Вы рассказываете. Не отходите от двери.' : `Что было дальше? Осталось ${Math.ceil(k.t)} с\n${k.opts.map((o, i) => `${i + 1}. ${o}`).join('\n')}` : g.sitting ? 'Вы сидите. День идёт быстрее.' : g.sunny && !g.up ? 'На солнце' : '',
      state: [`${hours(g.clock)}`, '!' + g.goal(), g.lives === 1 ? 'Рука обожжена. Второй раз она не отпустит' : ''].filter(Boolean), held: g.done.has('full') ? ['Полное ведро', 'Бегом не получится'] : [inv],
      bars: [{ name: 'Прохлада', k: 1 - g.heat, show: g.heat > 0.15 }, { name: k ? 'Рассказ' : 'Держите', k: k ? g.told / 14 : g.prog, show: !!k || g.prog > 0.01 }].filter(b => b.name !== 'Держите' || b.show), danger: g.stage === 'noon' && g.flood > 0 ? 0.8 : near, lit: [g.up ? 'umb' : '', g.heat > 0.6 && g.gulps ? 'drink' : ''].filter(Boolean),
      hide: [g.has.has('mirror') ? '' : 'mirror', g.has.has('umbrella') ? '' : 'umb', ...(k && k.speak <= 0 ? [] : ANSWERS)].filter(Boolean),
    }
  },
  ambient(g, dt, a) {
    const p = g.p, h = g.her, s = a.snd, cell = inCellar(p.x), home = g.home, out = cell ? 0 : home ? 0.3 : 1, d = g.dist, at = { x: h.x, y: 1.5, z: h.z }, m = g.muff(h.x, h.z), noon = g.stage === 'noon', quiet = g.near && d < 17 && h.st !== 'pact'; hush += ((quiet ? 0 : 1) - hush) * Math.min(1, dt * (quiet ? 5 : 0.7))
    s.loop('crickets', 0.5 * out * hush * (noon ? 0.25 : 1), undefined, home ? 0.5 : 0); s.loop('breeze', out * (0.16 + (inRye(p.x, p.z) ? 0.16 : 0)), undefined, home ? 0.6 : 0); s.loop('rustle', !cell && inRye(p.x, p.z) && p.moving ? (p.crouch ? 0.22 : 0.55) : 0); s.loop('zenith', cell ? 0 : (noon ? 0.3 : 0) + g.heat * g.heat * 0.4); s.loop('drone', g.near && d < 22 ? 0.5 * (1 - d / 22) + (h.st === 'hunt' ? 0.25 : 0) : 0, at, m, h.st === 'hunt' ? 1.25 : 1); s.loop('motor', g.done.has('pump') && p.x < YARD ? 0.5 : 0, { x: PUMP.x, y: 0.5, z: PUMP.z }, home ? 0.6 : cell ? 0.9 : 0); s.loop('flies', home ? 0.1 : 0); s.loop('cellar', cell ? 0.4 : 0)
    if ((gust -= dt) < 0) { gust = 14 + Math.random() * 20; if (!cell && !noon) a.play('gust', 0.3 * out, { t: '', x: p.x + 18 * (Math.random() - 0.5), y: 3, z: p.z + 12 }) } if ((tick -= dt) < 0) { tick = 11 + Math.random() * 17; if (home) a.play('roof', 0.45, { t: '', x: p.x + 3 * (Math.random() - 0.5), y: 2.8, z: p.z + 2 }) }
    if (noon && home && g.near && h.speed > 0.3 && (bang -= dt) < 0) { bang = 3 + Math.random() * 4; a.play('scrape', 0.7, { t: '', ...at }) }
  },
  ends: { sold: { ...ENDS.sold, cue: [[300, 'horn'], [1800, '@child']], wait: 5600 }, tale: { ...ENDS.tale, cue: [[200, 'car'], [2600, 'crickets']], wait: 5200 }, reap: { ...ENDS.reap, cue: [[100, 'reap'], [900, 'gust'], [2200, 'crickets']], wait: 5000 }, keeper: { ...ENDS.keeper, cue: [[200, 'burn'], [2200, 'nailed'], [3400, 'nailed']], wait: 5400 }, noon: { ...ENDS.noon, cue: [[200, 'oven'], [1500, 'bell']], wait: 5000 } },
})
