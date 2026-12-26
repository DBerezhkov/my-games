import { type Api, type Hud, run } from '../../../shared/horror/shell'
import type { Ev } from '../../../shared/horror/play'
import { hyp } from '../../../shared/horror/world'
import { Game, type Save } from './sim/game'
import { IN, local } from './sim/map'
import { ENDS, LINES, NOTES } from './sim/text'
import { View } from './view/scene'
import './style.css'
let view: View, song = 6, cold = 0, told = new Set<string>(), whose: Game | null = null
const spot = (e: Ev) => ({ t: 'at', x: e.x, y: -1.5, z: e.z })
function on(e: Ev, a: Api<Game>) {
  const g = a.game, d = e.x === undefined ? 0 : hyp(e.x - g.p.x, e.z! - g.p.z), at = spot(e), once = (k: string, s: string) => { if (!told.has(k)) { told.add(k); a.msg(s) } }
  switch (e.t) {
    case 'wind': a.play('wind', 1, at); view.crackle(e.x!, e.z!, g.met ? g.R.wind : 3); if (d < 4) { a.kick(0.5); if (g.met) once('wind', 'Лёд запел под вами. Бегите вбок') } break
    case 'hit': a.play('hit', 1, at); if (d < 8) a.play('sting', 0.5); break
    case 'hunt': a.play('hunt', 1, at); once('hunt', 'Оно под вами. Уходите с чистого льда на снег'); break
    case 'under': a.play('under', 0.9, at); if (d < 9) once('under', g.bare ? 'Оно внизу. Уйдите на снег' : 'Оно кружит прямо внизу. На снегу не видит. Не топайте'); break
    case 'away': a.play('away', 0.7, at); break; case 'groan': a.play('groan', 0.7, at); break
    case 'flag': a.play('flag', 0.9, { t: 'at', x: e.x, y: 0.5, z: e.z }); if (d < 12) once('flag', 'На жерлице поднялся флажок. Внизу проплыло'); break
    case 'host': a.play('host', 0.9, { t: 'at', x: e.x, y: 0.6, z: e.z }); a.msg('У хозяина задёргалась рука. Он сообщил, что у него гость'); break
    case 'tug': a.play('tug', 0.8); a.kick(0.35); break; case 'cut': a.play('groan', 1, at); a.kick(0.3); break
    case 'splash': a.play('splash', 1); break; case 'climb': a.play('climb', 0.9); a.later(1300, () => a.play('shiver', 0.7)); break
    case 'lamp': a.play('sting', 0.7); a.later(1700, () => a.msg('Лампа ещё горит. Она светила на чистом льду, и её нашли')); a.later(8000, () => a.msg(a.touch ? 'Держите «Снег»: сыплет на чистый лёд. На снегу вас снизу не видно' : 'Держите Q: сыплет снег на чистый лёд. На снегу вас снизу не видно')); break
    case 'radio': a.say('d0'); a.later(7200, () => a.say('d1')); a.later(11500, () => a.say('d2')); break
    case 'rocket': a.play('rocket', 1); view.rocket(); break; case 'engine': a.play('rummage', 1); break
    case 'boom': a.play('boom', 1); view.boom(); a.later(1500, () => a.play('die', 1, at)); a.later(6500, () => a.msg('Лески обвисли у всех сразу. Стало очень тихо')); break
    case 'catch': a.play('catch', 1); a.later(1400, () => a.play('splash', 0.6)); break; case 'wake': a.play('gasp', 0.9); break
  }
}
function hud(g: Game): Hud {
  const b = g.b, bare = g.bare, d = g.dist, w = b.st === 'wind' && hyp(b.tx - g.p.x, b.tz - g.p.z) < g.R.hit + 1, state = [g.goal()], bars: NonNullable<Hud['bars']> = [{ name: g.wet > 0 ? 'Тепло уходит, одежда мокрая' : 'Тепло', k: g.warm, show: g.warm < 0.85 || !!g.tent }]
  if (w) state.push('!Лёд ломается. В сторону'); else if (bare && g.level) state.push(g.lamp ? '!Чистый лёд: вас видно, фонарь светит вниз' : '!Чистый лёд: вас видно'); if (g.have.has('bucket') || g.have.has('sled')) state.push(`Снега: ${g.load} из ${g.cap}`); const l = [g.fish && `рыба ${g.fish}`, g.flares && `шашки ${g.flares}`, g.have.has('plank') && 'доска', g.have.has('vest') && 'жилет'].filter(Boolean).join(', '); if (l) state.push(l[0].toUpperCase() + l.slice(1))
  const do_ = g.doing; if (do_) bars.push({ name: do_[0], k: do_[1], show: true }); if (g.have.has('battery') && g.thaw < 1 && !g.called) bars.push({ name: 'Аккумулятор греется', k: g.thaw, show: g.thaw > 0 || !!g.tent })
  const warn = g.boat > 0 ? `Катер подойдёт через ${Math.ceil(g.boat)} с` : g.boat === 0 ? 'Катер у края' : g.buran.run > 0 ? 'Мотор зовёт его. Дальше, ещё дальше' : ''
  return { warn, state, bars, danger: g.dead ? 0 : g.swim ? 0.85 : w ? 1 : b.st === 'hunt' ? 0.75 : Math.max(b.see * 0.6, d < 9 && b.st === 'check' ? 0.4 : 0), lit: g.lamp ? ['lamp'] : [], hide: [...(g.have.has('bucket') || g.have.has('sled') ? [] : ['snow']), ...(g.flares ? [] : ['flare'])] }
}
function ambient(g: Game, dt: number, a: Api<Game>) {
  if (whose !== g) { whose = g; told = new Set(g.met ? ['wind', 'hunt', 'under', 'flag'] : []) } const s = a.snd, p = g.p, b = g.b, t = g.tent, at = { x: b.x, y: -2, z: b.z }, d = g.dist, near = g.dead ? 0 : Math.max(0, 1 - d / 22)
  s.loop('storm', t ? 0.12 : 0.34); s.loop('deep', g.dead ? 0 : 0.25 + near * 0.9, at, t ? 0.3 : 0); s.loop('dread', (b.st === 'hunt' || b.st === 'wind' ? 0.6 : b.st === 'check' && d < 12 ? 0.32 : 0) * (g.dead ? 0 : 1) + (g.level > 2 ? 0.08 : 0)); s.loop('swimloop', g.swim ? 0.7 : 0)
  const q = g.m.tents.find(q => hyp(q.x - p.x, q.z - p.z) < 9), st = q && local(q, IN.stove[0], IN.stove[1]); s.loop('stovefire', st && g.stove[q!.i] > 0 ? 0.6 : 0, st ? { x: st.x, y: 0.5, z: st.z } : undefined, t || !q ? 0 : 0.5); const f = g.fires[0]; s.loop('burn', f ? 0.6 : 0, f ? { x: f.x, y: 0.2, z: f.z } : undefined); s.loop('engine', g.buran.run > 0 ? 1 : 0, { x: g.m.buran.x, y: 0.6, z: g.m.buran.z }); s.loop('boatmotor', g.boat >= 0 ? 0.85 : 0, { x: g.m.boat.x + Math.cos(g.m.way) * g.boat * 3.2, y: 0.5, z: g.m.boat.z + Math.sin(g.m.way) * g.boat * 3.2 })
  if ((song -= dt) < 0) { song = 9 + Math.random() * 17 - g.level * 1.5; const r = Math.random() * 6.28, L = 12 + Math.random() * 30; a.play('song', 0.5, { t: 'at', x: p.x + Math.cos(r) * L, y: 0, z: p.z + Math.sin(r) * L }) } if (g.warm < 0.3 && (cold -= dt) < 0) { cold = 6 + Math.random() * 5; a.play('shiver', 0.4) }
}
void run<Game>({
  key: 'podlednoe', title: 'Подлёдное', tagline: 'Ночная рыбалка. Лёд оторвало от берега, а снизу на вас смотрят.', loading: 'Сверлим лунку', ask: 'Насколько тонкий лёд?', diffs: { norm: 'Один раз отпустит. Перед ударом есть секунда с лишним', hard: 'Видит дальше, бьёт быстрее, холод злее, вытащить из воды себя почти не успеть' },
  goal: 'Найдите, чем позвать помощь, и дойдите до края льдины живым.', rules: ['Через чистый чёрный лёд снизу виден ваш силуэт. На снегу вы невидимы, но шаги и бег слышно и там.', 'Фонарь светит вам и ему. На чистом льду гасите.', 'Лёд запел и побелел под ногами: уходите вбок, сейчас ударит.', 'Провалились: держите E, пока не выберетесь. Мокрым замерзаете вдвое быстрее. Греют печки в палатках.', 'Дёрнуло леску на рукаве: оно знает, где вы. Встаньте на снег и переждите.'], crouch: true, crouchHelp: 'идти тихо, тонкий лёд держит дольше',
  keys: [{ id: 'snow', code: 'KeyQ', cap: 'Q (держать)', touch: 'Снег', help: 'на снегу набрать, перед чистым льдом сыпать', hold: true }, { id: 'lamp', code: 'KeyF', cap: 'F', touch: 'Фонарь', help: 'включить или погасить' }, { id: 'flare', code: 'KeyG', cap: 'G', touch: 'Шашка', help: 'бросить: оно плывёт на огонь' }],
  sounds: ['snow', 'ice', 'thin', 'mat', 'plank', 'song', 'groan', 'under', 'away', 'hunt', 'wind', 'hit', 'break', 'crackle', 'splash', 'climb', 'shiver', 'flag', 'tug', 'host', 'snap', 'saw', 'drill', 'rummage', 'rod', 'take', 'paper', 'gulp', 'scoop', 'pour', 'plankdown', 'plop', 'click', 'clink', 'ignite', 'rocket', 'boom', 'catch', 'die', 'heart', 'gasp', 'storm', 'deep', 'stovefire', 'burn', 'engine', 'boatmotor', 'swimloop', 'dread', 'static', 'sting'], many: { snow: 4, ice: 4, thin: 4, mat: 2, plank: 2, song: 4 }, lines: LINES,
  view: c => (view = new View(c)), make: (seed, d, s?: Save) => new Game(seed, d, s),
  intro: [['Минус восемнадцать', 'Восемь палаток, лёд в полметра, до берега километр. Приехали на две ночи.', 5], ['Час ночи', 'Лёха ушёл к себе. Вы намотали леску на рукав, чтобы не проспать.', 5, 'i0'], ['Три ночи', 'Проснулись от того, что пол качнулся.', 4.5, 'break']], introLoop: 'storm',
  where: s => s.dead ? 'Внизу тихо.' : `Льдину несёт ${Math.max(1, Math.round(s.time / 60))} мин.${s.called ? ' Катер вызван.' : ''}`, notes: NOTES, on, press: (id, a) => a.game.press(id), hud, ambient,
  ends: { hook: { ...ENDS.hook, cue: [[300, 'boatmotor'], [2600, 'tug']], wait: 4600 }, free: { ...ENDS.free, cue: [[300, 'boatmotor'], [2200, 'break'], [3200, 'song0']], wait: 5000 }, kill: { ...ENDS.kill, cue: [[300, 'boatmotor'], [2800, 'groan']], wait: 5200 }, rod: { ...ENDS.rod, cue: [[200, 'rod'], [1500, '@a2'], [3600, 'tug']], wait: 5200 }, under: { ...ENDS.under, cue: [[100, '@u2'], [1800, 'deep'], [2600, 'ice1'], [3300, 'ice2']], wait: 5000 } },
})
