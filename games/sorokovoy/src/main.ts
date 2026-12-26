import { run } from '../../../shared/horror/shell'
import './style.css'
import { near } from './sim/map'
import { Game, HIS, SET } from './sim/game'
import { LINES, NOTES } from './sim/text'
import { View } from './view/scene'
export const SOUNDS = ['step', 'rug', 'stone', 'wet', 'door', 'chain', 'nope', 'pick', 'paper', 'click', 'gas', 'pour', 'whistle', 'sip', 'drawer', 'put', 'sheet', 'cloth', 'crack', 'fuse', 'chime', 'spot', 'creak', 'scratch', 'fall', 'frame', 'scream', 'held', 'turned', 'ring', 'beep', 'low', 'heart', 'knock', 'ice', 'steps', 'watch', 'drip', 'breath', 'fridge', 'wind', 'clock', 'boil', 'six', 'cold', 'dawn']
const HOUR = ['Подъезд', 'Вечер', 'После полуночи', 'После трёх', 'Рассвет']
let whisper = 9, creak = 20, knock = 40
void run<Game>({
  key: 'sorokovoy', title: 'Сороковой день', tagline: 'Отец умер сорок дней назад. Сегодня надо переночевать в его квартире. Зеркала завешены, и вас просили их не открывать.', loading: 'Поднимаемся на третий этаж', ask: 'Какая будет ночь?',
  diffs: { norm: 'Второй ловит три раза. Отец держит крепко, ночь идёт пять минут после трёх.', hard: 'Два раза. Второй быстрее, простыни вешает чаще, зеркальце мутнеет скорее, ночь длиннее.' },
  goal: 'Доживите до утра и проводите отца.', crouch: true,
  rules: ['Отца нет в комнате. Он есть только в отражениях: в зеркале, в чайнике, в тёмном окне. Посмотрите дольше секунды, и он пойдёт к вам. От него холодно.', 'Гнаться он не станет, он загораживает проход. Подумайте, кому.', 'Тот, кто дышит в комнате, а в зеркале его нет, опасен. Рядом с ним гаснут лампы, а на полу мокрые босые следы.', 'Зеркальце показывает, что за спиной, но быстро мутнеет. Уберите его, и стекло отойдёт.'],
  keys: [{ id: 'torch', code: 'KeyF', cap: 'F', touch: 'Фонарик', help: 'включить или выключить фонарик' }, { id: 'hand', code: 'KeyQ', cap: 'Q', touch: 'Зеркальце', help: 'держать зеркальце и видеть, что за спиной', hold: true }, { id: 'put', code: 'KeyR', cap: 'R', touch: 'Поставить', help: 'поставить складное зеркало перед собой' }],
  sounds: SOUNDS, many: { step: 4, rug: 4, stone: 4, wet: 3, creak: 3, cloth: 2 }, lines: LINES,
  view: c => new View(c), make: (seed, d, s) => new Game(seed, d, s),
  intro: [['Сороковой день', 'Декабрь. Папа умер сорок дней назад, а похоронами занималась тётя Рая.', 5.5], ['Одна ночь', 'По обычаю сегодня в доме ночует кто-то из родных. Кроме вас, у него никого.', 6], ['Тётя Рая', '«Простыни до утра не снимай. Слышишь? Ни одной».', 5, 'rya']], introLoop: 'wind',
  where: s => `${HOUR[s.part]}, ${s.part < 2 ? 'квартира 34' : s.part === 4 ? 'пора провожать' : 'он вышел из кладовки'}.`, notes: NOTES,
  press(id, a) { const g = a.game; if (id === 'torch') { if (!g.did.has('torch')) a.msg('Фонарика нет. Он лежал у телефона в прихожей.'); else { g.torch = !g.torch; a.play('click', 0.6) } } else if (id === 'put') g.put() },
  on(e, a) {
    const g = a.game; switch (e.t) {
      case 'ring': a.play('ring', 0.9, { t: '', x: 6.36, y: 0.9, z: 9.6 }); a.later(3400, () => a.msg('В прихожей щёлкнул автоответчик.')); break
      case 'tape': { const at = { t: '', x: 6.36, y: 0.9, z: 9.6 }; a.play('beep', 0.6, at); const l = e.n === 1 ? ['a1', 'a2', 'a3'] : ['b1', 'b2', 'b3'], T = e.n === 1 ? [900, 7200, 12600] : [900, 6200, 11800]; l.forEach((s, i) => a.later(T[i], () => a.say(s, 1, at))); if (e.n === 2) a.later(17500, () => a.play('knock', 0.9, { t: '', x: g.son.m.x, y: 1.2, z: g.son.m.z })); break }
      case 'first': a.play('low', 0.8); break
      case 'turned': a.play('turned', 0.7, e); if (g.part >= 2 && Math.random() < 0.4) a.later(900, () => a.say('d2', 0.7, { t: '', x: g.dad.m.x, y: 1.5, z: g.dad.m.z })); break
      case 'held': a.play('held', 1, e); if (Math.random() < 0.6) a.later(500, () => a.say(Math.random() < 0.5 ? 'l7' : 'l1', 0.9, e)); break
      case 'midnight': a.play('low', 1); a.later(3800, () => { a.play('chain', 0.9, { t: '', x: 11.5, y: 1, z: 8 }); a.msg('Щиток в прихожей.') }); break
      case 'six': a.play('six', 1); a.kick(1.2); break
      case 'catch': if (g.who === 'dad') { a.play('cold', 1); setTimeout(() => { if (g.caught > 0) a.say('d1', 1) }, 900) } else { a.play('scream', 1); setTimeout(() => { if (g.caught > 0) a.say('l6', 0.9) }, 1900) } break
      case 'wake': if (g.time > 5 && g.part) a.msg(g.who === 'dad' ? 'Вы в кресле, под пледом. То, что было в карманах, кто-то разложил по местам.' : g.lives > 1 ? 'Вы в кресле. В стекле ваше отражение стало бледнее.' : 'Вы в кресле. В стекле вас почти не видно. Больше ему ловить нельзя.'); break
    }
  },
  hud(g) {
    const late = g.part >= 2, d = late && g.son.st !== 'shut' ? near(g.son.m, g.p.x, g.p.z) : 99, k = g.son.st === 'hunt' ? Math.max(0.5, 1 - d / 9) : Math.max(0, 0.75 - d / 6), use = [...SET, ...HIS].some(i => g.bag.has(i)), carry = g.did.has('carry')
    return { warn: g.work.id === 'balcony' ? 'Держите дверь' : g.part ? g.hour : '', state: [`!${g.goal()}`, ...(late ? [`Отражение: ${['пусто', 'почти стёрлось', 'бледное', 'чёткое'][Math.min(3, g.lives + (g.K.lives === 2 ? 1 : 0))]}`] : []), ...(g.dad.weak > 0 ? ['Отец ослаб'] : []), ...(use && !g.table.size ? ['Стол в гостиной'] : [])], held: carry ? ['Складное зеркало', 'R или «Поставить»: на пол перед собой'] : undefined, bars: [{ name: 'Тепло', k: g.warm }, { name: g.fog ? 'Стекло запотело' : 'Зеркальце', k: 1 - g.mist, show: g.hand }, ...(g.work.k > 0 ? [{ name: g.work.id === 'balcony' ? 'Провожаете' : 'Держите', k: g.work.k * 0.98, show: true }] : [])], danger: g.caught > 0 ? 0 : Math.max(k, g.warm < 0.3 ? 0.6 : 0), lit: [...(g.torch ? ['torch'] : []), ...(carry ? ['put'] : [])], hide: [...(g.did.has('torch') ? [] : ['torch']), ...(g.bag.has('hand') ? [] : ['hand']), ...(carry ? [] : ['put'])] }
  },
  ambient(g, dt, a) {
    const S = g.son, F = g.dad, late = g.part >= 2, at = (x: number, z: number, y = 1.4) => ({ x, y, z }), d = near(S.m, g.p.x, g.p.z), quiet = g.six > 0 || g.mir.filter(m => m.kind === 'wall' && m.open).length >= 5 && late
    a.snd.loop('wind', g.part ? 0.1 : 0.05, at(3, 0.5)); a.snd.loop('fridge', quiet ? 0 : 0.4, at(13.05, 8.6, 0.8), g.muff(13.05, 9.2)); a.snd.loop('clock', 0.4, at(3.35, 5.98, 1.6), g.muff(3.35, 5.4)); a.snd.loop('boil', g.did.has('kettle') && !g.did.has('tea') ? 0.35 : 0, at(15.12, 12.6, 1), g.muff(15.1, 12.2)); a.snd.loop('watch', F.on ? 0.6 : 0, at(F.m.x, F.m.z), g.muff(F.m.x, F.m.z) * 0.6)
    a.snd.loop('breath', late ? (S.st === 'still' ? 0.75 : S.st === 'hunt' ? 1 : 0.55) : g.part === 1 && g.did.has('phone') ? 0.25 : 0, at(S.m.x, S.m.z, 1.8), g.muff(S.m.x, S.m.z), S.st === 'hunt' ? 1.35 : 1); a.snd.loop('drip', late ? 0.5 : 0, at(S.m.x, S.m.z, 0.1), g.muff(S.m.x, S.m.z)); a.snd.loop('low', 0, undefined); a.snd.loop('dawn', g.part === 4 ? 0.35 : 0)
    if (late && (whisper -= dt) < 0) { whisper = 16 + Math.random() * 22; if (S.st !== 'held' && d < 12 && d > 2.2) a.say(['l1', 'l2', 'l3', 'l4', 'l5'][Math.floor(Math.random() * 5)], 0.75, { t: '', ...at(S.m.x, S.m.z, 1.8) }) } if (g.part && (creak -= dt) < 0) { creak = 14 + Math.random() * 26; const q = Math.random() * 6.28; a.play('creak', 0.22, { t: '', ...at(g.p.x + Math.cos(q) * 5, g.p.z + Math.sin(q) * 5, 0) }) } if (g.part && !late && g.did.has('tea') && (knock -= dt) < 0) { knock = 45 + Math.random() * 40; a.play('knock', 0.5, { t: '', x: 11.5, y: 0.6, z: 8.8 }) }
  },
  ends: {
    both: { name: 'Сорок дней', cue: [[300, 'frame'], [900, '@e1'], [4200, 'steps'], [7600, '@e2']], wait: 9800, text: 'Окна посветлели. В стекле балконной двери отец взял за руку того, второго, и второй вдруг стал маленьким, ростом с дверную ручку. Они перешагнули порог, и на снегу остались следы двух пар ног.\n\nНа столе хлеб подсох, а в кружке с корабликом вода ушла до дна. Тётя Рая позвонила в девять и спросила, спали ли вы. Вы сказали: спали.\n\nВ прихожей вы сняли с зеркала простыню и сложили её вчетверо.' },
    place: { name: 'На его месте', cue: [[300, 'frame'], [1000, 'steps'], [4200, 'door'], [5600, '@e3']], wait: 8200, text: 'Отец ушёл один. Лёне не накрыли, и он не понял, что его тоже провожают.\n\nБалкон закрылся. За спиной заскрипел табурет: его поставили у двери кладовки, сиденьем к вам.\n\nТеперь кто-то должен сидеть здесь каждую ночь, спиной к доскам. На косяке кладовки уже есть свежая черта, на палец выше прошлогодней.' },
    sheets: { name: 'Шесть зеркал', cue: [[200, 'scream'], [2100, 'fall'], [3400, 'ice']], wait: 6400, text: 'Шесть зеркал открыты разом, и отец стоит в каждом. Второму некуда встать: куда ни шагни, перед ним отцовская грудь.\n\nСтёкла лопнули одновременно, как лёд. В квартире никого не осталось, ни того, кто пугал, ни того, кто держал.\n\nПроводить отца вы не успели. По ночам в тёмном окне вы ищете его за своим плечом. Там пусто.' },
    early: { name: 'Раньше срока', cue: [[200, 'door'], [1500, 'stone0'], [2300, 'stone1'], [3600, 'wet0'], [4300, 'wet1'], [5200, '@e4']], wait: 7800, text: 'Вы спустились и вышли на снег. Такси приехало быстро.\n\nНа повороте вы посмотрели назад. От подъезда к машине шли ваши следы и рядом ещё одни, босые, длиной в локоть. Они доходили до задней двери.\n\nВ зеркале заднего вида сиденье за вами пустое.' },
    taken: { name: 'Седьмая простыня', cue: [[600, 'sheet'], [2200, 'chain']], wait: 5200, text: 'Утром тётя Рая открыла своим ключом. Чай на столе, свеча догорела, вас нет.\n\nПотом обошла комнаты и пересчитала простыни. Сама вешала шесть. Седьмая стоит в углу гостиной, и под ней кто-то вашего роста.\n\nСнимать её Рая не стала.' },
  },
})
