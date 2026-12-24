import { CHAPTERS, chapterOf, isBoss, PER } from './chapters'
/** Ведущий: спокойный сотрудник испытательного центра, который слишком давно здесь работает. Шутит над ситуацией, игрока не ругает.
 * Таблица событий: повод, когда звучит, реплики. Файл озвучки называется <повод>-<номер>.mp3 и лежит в src/voice; нет файла - идёт только текст */
export const LINES = {
  floor: ['первая гибель на первом обвале', ['Пол тоже умеет уходить.']],
  door: ['первый обвал за убегающей дверью', ['Дверь отошла. Пол за ней.']],
  first: ['самая первая гибель, если это не первый обвал', ['Первая есть. Дальше пойдёт легче. Нет.']],
  third: ['началась третья попытка в комнате', ['Согласно статистике, эту комнату проходят с третьей попытки.']],
  seventeen: ['началась семнадцатая попытка, и в этой комнате уже звучала third', ['Вы уже на семнадцатой. Мы пересмотрим статистику.']],
  few: ['третья гибель в комнате', ['Три попытки. У нас это называется разведка.', 'Уже почти понятно, где тут опасно. Везде.', 'Не торопитесь. Дверь никуда не денется. Обычно.', 'Хорошая новость: этот способ уже изучен.', 'Вы на верном пути. Просто путь падает.']],
  same: ['третий раз подряд одна и та же ловушка', ['Та же самая. Она не передумает, я спрашивал.', 'Она стоит на месте. Преимущество у вас.', 'Может быть, в этот раз не туда?']],
  ten: ['десятая гибель в комнате', ['Десятая. Юбилей. Торта не будет, он тоже ловушка.', 'Десять попыток. Самое время попробовать наоборот.', 'Десятый дубль. Вы всё ещё в кадре, это главное.']],
  many: ['пятнадцатая, двадцатая и двадцать пятая гибель', ['Упрямство мы тоже записываем. В плюсы.', 'Комната устала первой.', 'Каждая попытка короче предыдущей. Это и есть прогресс.', 'Ещё чуть-чуть. Я тут всё видел, похоже на успех.']],
  thirty: ['тридцатая гибель и дальше каждая десятая', ['Тридцать. Комнату можно пропустить в меню паузы. Я никому не скажу.', 'Стены начали здороваться.', 'За это время некоторые построили бы вторую дверь.']],
  clean: ['прошёл без гибелей, каждый третий раз', ['С первого раза. Подозрительно.', 'Чисто. Комната просит реванш.', 'Ни царапины. Сделаю вид, что так и задумано.', 'Красиво. Следующая уже волнуется.']],
  hard: ['прошёл после пяти и больше гибелей', ['Я всегда в вас верил. Запись первых попыток удалена.', 'Дверь сдалась. Вы нет.', 'Трудно, зато запомнится. Комнате тоже.', 'Получилось. Все прошлые попытки вами гордятся.']],
  bossin: ['вход к боссу', ['У нас здесь довольно низкий потолок.']],
  boss: ['победа над боссом', ['Босс побеждён. Премию ему урезали.', 'Босс уволен. По собственному желанию. Вашему.', 'Минус один начальник. Дальше новая глава.', 'Он просил передать, что поддавался.']],
  total50: ['50 гибелей за игру', ['Полсотни. Разминка окончена.']], total100: ['100 гибелей за игру', ['Сотая. Официально вы местный.']], total250: ['250 гибелей за игру', ['Двести пятьдесят. Уборщица просит тапочки.']],
  total500: ['500 гибелей за игру', ['Пятьсот. О вас рассказывают новым ловушкам.']], total1000: ['1000 гибелей за игру', ['Тысяча. Ловушки выстроились в почётный караул.']],
  mama: ['сцена «Мама босса»', ['Ты зачем маленького обидел?']],
} satisfies Record<string, [when: string, lines: string[]]>
export type Cue = keyof typeof LINES
/** quiet: текст уже на экране подписью ловушки, вторую строку не показываем */
export interface Line { id: string; text: string; quiet?: boolean }
/** подписи ловушек, которые говорит сам ведущий */
const SPOKEN: Record<string, Cue> = { 'Пол тоже умеет уходить.': 'floor', 'Дверь отошла, пол за ней.': 'door' }
export class Talk {
  /** между репликами не меньше стольких секунд */
  static GAP = 20
  private at: Partial<Record<Cue, number>> = {}; private last = ''; private run = 0; private clean = 0; private spoke = -99; private used = new Set<string>()
  constructor(private now: () => number = () => performance.now() / 1000) {}
  /** одна реплика за раз, не чаще паузы, одна шутка на комнату за сессию */
  private say(k: Cue, room: number, quiet = false): Line | null {
    if (this.now() - this.spoke < Talk.GAP) return null
    const all = LINES[k][1], a = this.at[k] ?? 0
    for (let j = 0; j < all.length; j++) { const i = (a + j) % all.length, id = `${k}-${i + 1}`; if (this.used.has(`${room}|${id}`)) continue; this.used.add(`${room}|${id}`); this.at[k] = i + 1; this.spoke = this.now(); return { id, text: all[i], quiet } }
    return null
  }
  /** fails - гибелей в этой комнате вместе с этой, total - за всю игру */
  death(room: number, why: string, fails: number, total: number): Line | null {
    this.run = why === this.last && fails > 1 ? this.run + 1 : 1; this.last = why
    if (SPOKEN[why] && !this.used.has(`${room}|${SPOKEN[why]}-1`)) return this.say(SPOKEN[why], room, true)
    if (`total${total}` in LINES) return this.say(`total${total}` as Cue, room)
    if (total === 1) return this.say('first', room)
    if (fails === 2) return this.say('third', room)
    if (fails === 16 && this.used.has(`${room}|third-1`)) return this.say('seventeen', room)
    if (fails === 10) return this.say('ten', room)
    if (fails >= 30 && fails % 10 === 0) return this.say('thirty', room)
    if (this.run === 3) return this.say('same', room)
    if (fails === 3) return this.say('few', room)
    return fails === 15 || fails === 20 || fails === 25 ? this.say('many', room) : null
  }
  pass(n: number, fails: number): Line | null {
    if (isBoss(n)) return this.say('boss', n)
    if (fails >= 5) return this.say('hard', n)
    return fails === 0 && this.clean++ % 3 === 0 ? this.say('clean', n) : null
  }
  /** реплика сценки звучит всегда */
  cue(k: Cue): Line { this.spoke = this.now(); return { id: `${k}-1`, text: LINES[k][1][0] } }
  enter(n: number): Line | null { return isBoss(n) ? this.say('bossin', n) : null }
}
/** пояснение под названием комнаты: новая глава или босс */
export const heading = (n: number) => n % PER === 1 ? `\nГлава ${chapterOf(n) + 1}. ${CHAPTERS[chapterOf(n)]}` : isBoss(n) ? '\nВпереди босс. Жмите кнопки, пока он занят вами' : ''
