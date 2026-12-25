import { t } from "../../../content/i18n.ts";
import type { Shape } from "../../../shared/view.ts";
import { zone, type Ctx, type Scene } from "../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hhmm, icon, img, line, main, note, paper, path, photo, rect, rest, same, say, share, text, toggle, txt } from "../ui.ts";
import { slot } from "./ch1.ts";

// ---------------------------------------------------------------- 04
const PIER: Record<string, { n: string; s: string }> = { port: { n: t`Порт`, s: "anchor" }, kosy: { n: t`Косы`, s: "gull" }, ples: { n: t`Плёс`, s: "wave" }, bor: { n: t`Бор`, s: "pine" } };
/** id, пристань, номер, край снят (null: у Ани такой копии нет), возврат в рублях (0: в книге записи нет). */
const ROWS: [string, string, string, boolean | null, number][] = [
  ["port17", "port", "17", true, 4], ["kosy17", "kosy", "17", false, 4], ["ples31", "ples", "31", true, 5], ["bor42", "bor", "42", true, 3], ["port28", "port", "28", true, 0], ["bor12", "bor", "12", false, 3], ["ples08", "ples", "08", null, 5],
];
const BAD = ["port17", "ples31", "bor42"];
const TALONS = ["bor42", "kosy17", "port28", "ples31", "bor12", "port17"], BOOK = ["port17", "kosy17", "ples08", "bor42", "bor12", "ples31"];
const row = (id: string) => ROWS.find((r) => r[0] === id)!;
const name4 = (id: string) => `${PIER[row(id)[1]].n} ${row(id)[2]}`;
const talon = (x: number, y: number, id: string): Shape[] => {
  const [, p, n, torn] = row(id);
  return [
    rect(x, y, 118, 74, C.paper, { rx: 2 }), icon(PIER[p].s, x + 6, y + 8, 26, C.metal), txt(x + 76, y + 27, PIER[p].n, 17, C.ink), txt(x + 59, y + 62, `№ ${n}`, 24, C.ink),
    ...(torn ? [path(`M${x + 118} ${y}l-5 9l6 9l-7 10l7 9l-6 10l6 9l-5 9l4 9`, C.red, 3)] : [rect(x + 118, y, 34, 74, C.paper), line(x + 118, y, x + 118, y + 74, C.metal, 2, { dash: "4 4" }), txt(x + 135, y + 43, n, 14, C.ink)]),
  ];
};
/** План этажа: сухая галерея к посту, затопленный обход снизу, лифт к верхнему залу. */
export const planMap = (extra: Shape[] = []) => draw(190, t`План: касса, сухая аппаратная, лаборатория, пост дежурной; нижний обход затоплен; лифт ведёт к верхнему залу`, [
  rect(5, 5, 350, 180, "#24302f"),
  ...([[10, 50, t`Касса`], [76, 92, t`Аппаратная`], [184, 98, t`Лаборатория`], [298, 48, t`Пост`]] as const).flatMap(([x, w, n]) => [rect(x, 70, w, 40, undefined, { stroke: C.paper, sw: 2 }), txt(x + w / 2, 95, n, 14)]),
  ...[60, 168, 282].map((x) => line(x, 90, x + 16, 90, C.lamp, 4)), txt(180, 60, t`сухо`, 13, C.lamp),
  path("M35 110V160H233V110", C.fog, 4, undefined, { dash: "6 6" }), txt(135, 152, t`нижний обход: вода`, 13, C.fog),
  line(322, 70, 322, 34, C.lamp, 4), txt(255, 30, t`выход наверх от поста`, 13, C.lamp), rect(280, 145, 60, 30, undefined, { stroke: C.paper }), txt(310, 165, t`Лифт`, 12), ...extra,
]);

type A4 = { cur: string; marks: string[]; ok: boolean; back: boolean; env: boolean };
type B4 = { open: boolean; cur: string; marks: string[]; checked: boolean; pass: boolean };
const noteRefund = (c: Ctx) => c.note("refund", t`Возвраты за уехавших`, t`Порт 17, Плёс 31, Бор 42: пассажиры уплыли, а деньги за них вернули. 12 рублей за один день, в описи 96 таких листов. На всех трёх возвратах виза «А. Климов».`, "obj_ticket");

export const s04: Scene<A4, B4> = {
  id: "s04", chapter: 2, title: t`Мёртвые деньги`, minutes: 8,
  bg: (r) => `ticket_${r}`,
  init: () => ({ A: { cur: TALONS[0], marks: [], ok: false, back: false, env: false }, B: { open: false, cur: BOOK[0], marks: [], checked: false, pass: false } }),
  start(c) { c.line("A", t`В папке копии билетов. Одни собрали у пассажиров, другие так и остались в кассе.`, "A"); c.line("B", t`Лида просила проверить возвраты. Книга у неё всегда под рукой.`, "B"); },
  goalA: (a, _b, l) => (!a.ok ? t`Найти талоны, за которые вернули деньги, хотя люди уехали` : l.said("pass") ? t`Найти номер 36 у себя в папке` : t`Дождаться, что найдёт Вера`),
  goalB: (b, l) => (!b.open ? t`Открыть кассу` : !b.checked ? t`Отметить возвраты, которых не могло быть` : !b.pass ? t`Развернуть копию пропуска` : l.said("env") ? t`Идти в аппаратную` : t`Назвать номер конверта`),
  zonesA: () => [zone("stubs", t`Копии билетов`, 34, 76, 26, 18), zone("book", t`Разбухшая книга на полке`, 60, 72, 14, 14), zone("photo", t`Снимок из показаний Климова`, 82, 76, 18, 18), zone("clock", t`Вокзальные часы`, 11, 20, 13, 24)],
  zonesB: (b) => [zone("safe", t`Дверца кассы`, 15, 62, 18, 26), ...(b.open ? [zone("book", t`Книга возвратов`, 43, 73, 16, 14), zone("plan", t`План и табличка у выхода`, 85, 40, 18, 22)] : [])],
  panelA(z, a, b, l) {
    if (z === "stubs") { const r = row(a.cur); return [
      note(t`На копиях один рейс и одна дата: 12 октября, последний. Контрольный край снимает матрос при посадке.`),
      draw(94, t`Талон ${name4(a.cur)}, контрольный край ${r[3] ? t`снят` : t`цел`}`, talon(100, 10, a.cur)),
      text(r[3] ? t`Контрольный край снят.` : t`Контрольный край цел.`),
      btns(TALONS.map((id) => btn(`cur:${id}`, name4(id) + (a.marks.includes(id) ? " ✓" : ""), a.cur === id))),
      btns([!a.ok && btn("mark", a.marks.includes(a.cur) ? t`Убрать из пары` : t`Отложить в спорные`), !a.ok && a.marks.length > 0 && main("check", t`Сверить с книгой`)]),
      share(r[3] ? t`${name4(a.cur)}: край снят` : t`${name4(a.cur)}: край цел`),
      ...(a.ok ? [paper(t`Опись папки: таких листов за сезон 96.`)] : []),
    ]; }
    if (z === "book") return [text(t`Та самая книга возвратов. Чернила расплылись, а карандашные галочки на полях целы.`),
      note(a.marks.length ? a.marks.map((id) => `${name4(id)}: ${b.marks.includes(id) ? t`галочка есть` : t`галочки нет`}`).join("\n") : t`Сначала отложите спорные талоны.`),
      ...(b.marks.some((id) => !a.marks.includes(id)) ? [note(t`Галочек без моей пары: ${b.marks.filter((id) => !a.marks.includes(id)).length}.`)] : [])];
    if (z === "clock") return [text(t`Часы встали много лет назад.`)];
    return a.back
      ? [paper(t`На обороте, карандашом: 36, автомат, серия Б.`), btns([l.said("pass") && !a.env && say("env", t`«Тут тоже тридцать шесть»`)]), ...(a.env ? [text(t`Снимки Климова и кассета Лиды попали в один конверт.`)] : [])]
      : [photo("photo_alibi_top", t`Мужчина в плаще и девочка с уткой в кабине автомата`), text(t`Климов с дочерью. Он приложил снимок к показаниям.`), btns([main("back", t`Перевернуть`)])];
  },
  panelB(z, b) {
    if (z === "safe") return b.open ? [text(t`Касса открыта. Лидин платок, остывший чай.`)] : [text(t`Лида всегда запирает за собой.`), slot("use", t`Замок`, ["cashkey"])];
    if (z === "plan") return [paper(t`К диспетчерской через лабораторию.`), planMap(), text(t`Нижний обход уже под водой. Через аппаратную сухо.`)];
    const r = row(b.cur);
    return [
      paper(t`К возврату принимается билет с контрольным краем.`),
      draw(110, t`Строка книги: ${name4(r[0])}, возврат ${r[4]} рублей`, [rect(10, 5, 340, 100, C.paper), icon(PIER[r[1]].s, 22, 28, 44, C.metal), txt(130, 48, name4(r[0]), 24, C.ink), txt(270, 48, t`${r[4]} руб.`, 24, C.ink), txt(180, 88, t`12 октября, последний рейс`, 16, C.metal), ...(b.marks.includes(r[0]) ? [path("M318 20l8 12l16 -24", C.red, 4)] : [])]),
      btns(BOOK.map((id) => btn(`cur:${id}`, name4(id) + (b.marks.includes(id) ? " ✓" : ""), b.cur === id))),
      ...(b.checked ? [text(t`Три спорных возврата: 4 + 5 + 3, всего 12 рублей. Под каждым одна и та же виза: «А. Климов».`),
        ...(b.pass ? [passView(), share(t`Конверт смены 36`)] : [text(t`Между страниц сложенный листок.`), btns([main("pass", t`Развернуть`)])])]
        : [btns([btn("mark", b.marks.includes(b.cur) ? t`Стереть галочку` : t`Поставить галочку`), b.marks.length > 0 && main("check", t`Подвести итог`)]), share(t`Возврат: ${name4(b.cur)}, ${r[4]} руб.`)]),
    ];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k === "cur") a.cur = v;
    if (k === "mark") { a.marks = toggle(a.marks, a.cur); c.fx("paper"); }
    if (k === "check") {
      const whole = a.marks.find((id) => !row(id)[3]), none = a.marks.find((id) => !row(id)[4]);
      if (whole) c.miss(t`${name4(whole)}: край цел, этот билет могли вернуть честно.`);
      else if (none) c.miss(t`${name4(none)}: человек уехал, но возврата за него никто не оформлял. Спросите у мамы.`);
      else if (a.marks.length < 3) c.miss(t`Есть ещё талон со снятым краем, за который вернули деньги.`);
      else if (!b.checked) c.miss(t`Талоны подходят. Теперь мама должна найти те же три строки в книге.`);
      else { a.ok = true; c.fx("stamp"); noteRefund(c); c.speak(t`За этих троих деньги вернули. А они уже на борту.`, "match"); c.line("B", t`На всех трёх его подпись.`); c.line("A", t`Он мог подписать, не глядя.`); c.line("B", t`Мог. Лида вот поглядела.`); }
    }
    if (k === "back") { a.back = true; c.fx("paper"); }
    if (k === "env") { a.env = true; c.speak(t`На обороте его фотографии тоже тридцать шесть. Автомат, серия Б.`, "env"); c.line("B", t`Я за смену все контрольки в один конверт складываю. Сейчас гляну, кто там был, когда Лида приходила.`); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (act === "use:cashkey") { b.open = true; c.fx("clank"); c.drop("cashkey"); }
    if (k === "cur") b.cur = v;
    if (k === "mark") b.marks = toggle(b.marks, b.cur);
    if (k === "check") {
      const odd = b.marks.find((id) => !BAD.includes(id));
      if (odd === "ples08") c.miss(t`${name4(odd)}: у Ани нет такой копии. Нет данных, спорить не с чем.`);
      else if (odd) c.miss(t`${name4(odd)}: спросите, цел ли у этого билета край. Одного номера мало, смотрите и пристань.`);
      else if (!same(b.marks, BAD)) c.miss(t`Отмечены не все. Спросите Аню, у кого ещё снят край.`);
      else { b.checked = true; c.fx("stamp"); noteRefund(c); }
    }
    if (k === "pass") { b.pass = true; c.give("pass"); c.fx("paper"); c.speak(t`Это Лидин пропуск. «Приём фотоматериалов. Конверт смены тридцать шесть».`, "pass"); }
  },
  done: (a, b) => a.ok && a.env && b.pass,
  solve(a, b, ca, cb) {
    Object.assign(a, { marks: [...BAD], ok: true, back: true, env: true }); Object.assign(b, { open: true, marks: [...BAD], checked: true, pass: true });
    cb.drop("cashkey"); cb.give("pass"); noteRefund(ca); noteRefund(cb);
  },
  hints: (a, b) => [t`Когда снимают контрольный край?`, t`Номер 17 встречается дважды. Сравните и пристань.`, rest([b.open, t`Вера: открыть кассу ключом.`], [b.checked, t`Вера: поставить галочки у Порт 17, Плёс 31, Бор 42 и подвести итог.`], [a.ok, t`Аня: отложить Порт 17, Плёс 31, Бор 42 и сверить с книгой.`], [b.pass, t`Вера: развернуть пропуск в книге.`], [a.env, t`Аня: перевернуть снимок Климова и назвать номер конверта.`])],
  solution: t`Край снимают при посадке. Порт 17, Плёс 31 и Бор 42 уплыли, а деньги за них вернули. Конверт у Лиды и у снимков Климова один: 36.`,
};
const passView = () => draw(150, t`Пропуск на имя Л. Ракитиной`, [rect(10, 5, 340, 140, C.paper), txt(180, 36, t`ПРОПУСК. Л. Ракитина`, 20, C.ink), txt(180, 70, t`Приём фотоматериалов`, 18, C.ink), txt(180, 100, t`Конверт смены 36`, 22, C.red), txt(180, 130, t`12 октября, 21:42`, 15, C.ink)]);

// ---------------------------------------------------------------- 05
const M = (h: number, m: number) => h * 60 + m;
type A5 = { at: number; ok: boolean; cut: boolean };
type B5 = { h1: number; h2: number; corr: number; fixed: boolean };
const noteTime = (c: Ctx) => c.note("alibi", t`Восемь минут`, t`Вокзальные часы спешат на восемь минут. Климов снимался в 21:42, а Лида звонила в 21:50.`, "photo_alibi_top");

export const s05: Scene<A5, B5> = {
  id: "s05", chapter: 2, title: (a) => (a.ok ? t`Восемь потерянных минут` : t`Вокзальные часы`), minutes: 8,
  bg: (r) => `ticket_${r}`,
  init: () => ({ A: { at: M(21, 50), ok: false, cut: false }, B: { h1: M(21, 30), h2: M(21, 40), corr: 0, fixed: false } }),
  start(c) { c.line("A", t`Климов показал: «В двадцать один пятьдесят, когда Ракитина звонила дежурной, я фотографировался с дочерью. Посмотрите на часы».`); c.line("B", t`Вокзальные, что ли? Кто ж по ним живёт.`); },
  goalA: (a, b) => (!b.fixed ? t`Рассказать, что показывают часы на двух гудках` : !a.ok ? t`Поставить снимки Климова на верное время` : t`Осмотреть край его снимков`),
  goalB: (b) => (!b.fixed ? t`Узнать, на сколько врут вокзальные часы` : t`Назвать Ане верное время`),
  zonesA: (a) => [zone("prot", t`Показания`, 34, 76, 26, 18), zone("horns", t`Контрольные снимки часов`, 11, 20, 13, 24), zone("photo", t`Снимки Климова`, 82, 76, 18, 18), ...(a.ok ? [zone("window", t`Тёмное стекло`, 91, 45, 14, 34)] : [])],
  zonesB: () => [zone("radio", t`Журнал радиопоста`, 43, 73, 16, 14), zone("disc", t`Диск времени у часов`, 11, 20, 13, 24), zone("plan", t`План у выхода`, 85, 40, 18, 22)],
  panelA(z, a, b) {
    if (z === "horns") return [text(t`Смотритель снимал часы для проверки. На обороте его рукой: «первый гудок, начало посадки» и «второй гудок, отдать концы».`),
      draw(150, t`Первый гудок 21:38, второй гудок 21:48 по вокзальным часам`, [38, 48].flatMap((m, i) => clock(95 + i * 170, 68, 52, M(21, m)).concat(txt(95 + i * 170, 144, `21:${m}`, 16)))), share(t`На вокзальных часах первый гудок 21:38, второй 21:48`)];
    if (z === "prot") return [paper(t`Климов, заведующий: «В 21:50, когда Ракитина звонила дежурной, я фотографировался с дочерью. Посмотрите на часы».`), paper(t`Девочка: «Мы с папой снимались. Потом я у тёти Нины в буфете сидела».`), note(t`Время звонка записала дежурная, по единой службе времени.`)];
    if (z === "window") return [draw(200, t`В тёмном стекле отражается снимок из папки: плащ со светлой точкой внизу`, [rect(0, 0, 360, 200, "#0c1214"), img("obj_coat", 110, 10, 140, 180, { fit: "contain", op: 0.6 })]), text(t`В стекле отразился снимок из моей папки. Внизу на плаще светлая точка. Пылинка?`)];
    const x = (m: number) => 20 + ((m - 36) / 18) * 320;
    return [
      photo("photo_alibi_top", t`Мужчина с девочкой в кабине. Вокзальные часы в кадре показывают 21:50`, [rect(8, 8, 74, 32, "#101010"), txt(45, 31, "21:50", 20, C.pale)]),
      draw(90, t`Лента времени. Звонок 21:50, снимки ${hhmm(a.at)}`, [line(20, 50, 340, 50, C.fog, 3), ...[36, 42, 48, 54].flatMap((m) => [line(x(m), 42, x(m), 58, C.fog), txt(Math.min(322, Math.max(38, x(m))), 82, `21:${m}`, 14)]), icon("bell", x(50) - 12, 8, 24, C.paper), circ(x(a.at - M(21, 0)), 50, 11, C.lamp)]),
      text(t`Колокольчик: звонок Лиды, 21:50 по единой службе. Жёлтая точка: снимки Климова.`),
      ...(a.ok ? [] : [dial("at", t`Когда он снимался на самом деле`, a.at, M(21, 36), M(21, 54), Array.from({ length: 19 }, (_, i) => hhmm(M(21, 36) + i))), btns([main("verify", t`Закрепить на ленте`)])]),
      ...(a.ok ? [a.cut ? text(t`На полоске три кадра. Нижний край срезан ножницами.`, "warn") : btns([main("cut", t`Осмотреть нижний край полоски`)])] : b.fixed ? [] : [note(t`Верное время пока никто не подтвердил.`)]),
    ];
  },
  panelB(z, b) {
    if (z === "radio") return [paper(t`Журнал радиопоста. Время по единой службе.\n\n21:30  первый гудок, посадка\n21:40  второй гудок, отдать концы\n21:50  звонок из кассы, Ракитина`), btns([btn("play", t`Вспомнить, как гудел`)]), share(t`По радиопосту первый гудок 21:30, второй 21:40`)];
    if (z === "plan") return [planMap(), text(t`Из аппаратной сухой ход в лабораторию. Там лежит конверт 36.`)];
    const at = (min: number) => Array.from({ length: 21 }, (_, i) => hhmm(min + i));
    return [
      text(t`Внутри время единой службы, снаружи вокзальное. Что показывали вокзальные часы на гудках, знает Аня.`),
      draw(250, t`Диск: поправка ${b.corr} минут`, disc(-b.corr)),
      ...(b.fixed ? [] : [dial("h1", t`Первый гудок на вокзальных часах`, b.h1, M(21, 30), M(21, 50), at(M(21, 30))), dial("h2", t`Второй гудок на вокзальных часах`, b.h2, M(21, 30), M(21, 50), at(M(21, 30))), dial("corr", t`Поправка к вокзальным часам, минут`, b.corr, -12, 12)]),
      note(t`Вокзальные 21:50 с поправкой: ${hhmm(M(21, 50) + b.corr)}.`),
      btns([!b.fixed && main("fix", t`Проверить оба гудка`)]), ...(b.fixed ? [share(t`Вокзальные часы спешат на 8 минут`)] : []),
    ];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k === "at") a.at = +v;
    if (k === "verify") {
      if (a.at === M(21, 50)) c.miss(t`Это время с часов в кадре. А часы в кадре вокзальные.`);
      else if (a.at !== M(21, 42)) c.miss(t`С поправкой не сходится. Спросите, сколько получилось у мамы.`);
      else if (!b.fixed) c.miss(t`Похоже на правду. Пусть мама сперва проверит поправку по обоим гудкам.`);
      else { a.ok = true; c.fx("stamp"); noteTime(c); c.line("B", t`В сорок две он ещё здесь.`); c.speak(t`А в пятьдесят мог быть у неё.`, "time"); }
    }
    if (k === "cut") { a.cut = true; c.fx("paper"); c.line("A", t`Тут три кадра, и низ срезан ножницами.`); c.line("B", t`Погоди. Ты говоришь, их трое?`); c.speak(t`Снимков? Да.`); c.line("B", t`А у меня автомат по три не снимает.`); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "h1" || k === "h2" || k === "corr") { b[k] = +v; c.fx("click"); }
    if (k === "play") c.fx("horn");
    if (k === "fix") {
      const one = b.h1 + b.corr === M(21, 30), two = b.h2 + b.corr === M(21, 40);
      if (!one && !two) c.miss(t`Не совпали оба гудка. Часы спешат или отстают?`);
      else if (!one) c.miss(t`Второй гудок сошёлся, первый нет.`);
      else if (!two) c.miss(t`Первый гудок сошёлся, второй нет.`);
      else if (b.corr !== -8) c.miss(t`Гудки сошлись между собой, но не с фотографиями Ани. Переспросите оба времени.`);
      else { b.fixed = true; c.fx("clank"); noteTime(c); c.speak(t`Вокзальные спешат на восемь минут. Оба гудка сошлись.`, "corr"); }
    }
  },
  done: (a, b) => b.fixed && a.cut,
  solve(a, b, ca, cb) { Object.assign(a, { at: M(21, 42), ok: true, cut: true }); Object.assign(b, { h1: M(21, 38), h2: M(21, 48), corr: -8, fixed: true }); noteTime(ca); noteTime(cb); },
  hints: (a, b) => [t`Найдите одинаковые события в обоих годах.`, t`На сколько спешат часы? Проверьте по второму гудку.`, rest([b.fixed, t`Вера: первый гудок 21:38, второй 21:48, поправка минус 8, проверить.`], [a.ok, t`Аня: перенести снимки Климова на 21:42, звонок остаётся на 21:50.`], [a.cut, t`Аня: осмотреть нижний край полоски.`])],
  solution: t`Гудки 21:30 и 21:40 вокзальные часы показали как 21:38 и 21:48: они спешат на восемь минут. Климов снимался в 21:42, за восемь минут до звонка.`,
};
function clock(cx: number, cy: number, r: number, min: number): Shape[] {
  const hand = (deg: number, len: number, w: number) => line(cx, cy, cx + Math.sin((deg * Math.PI) / 180) * len, cy - Math.cos((deg * Math.PI) / 180) * len, C.ink, w);
  return [img("obj_clock", cx - r - 8, cy - r - 8, 2 * r + 16, 2 * r + 16, { fit: "fill" }), hand((min / 720) * 360, r * 0.5, 5), hand((min % 60) * 6, r * 0.75, 3)];
}
function disc(off: number): Shape[] {
  const at = (m: number, r: number): [number, number] => [180 + Math.sin((m * Math.PI) / 30) * r, 125 - Math.cos((m * Math.PI) / 30) * r];
  const ring = (r: number, r1: number, r2: number, fill: string) => Array.from({ length: 60 }, (_, m): Shape => {
    const [x, y] = at(m, r), [a, b] = at(m, r1), [c, d] = at(m, r2);
    return m % 5 ? line(a, b, c, d, fill, 1) : txt(x, y + 5, String(m).padStart(2, "0"), 14, fill);
  });
  const mark = (m: number): Shape => { const [a, b] = at(m, 64), [x, y] = at(m, 82); return line(a, b, x, y, C.lamp, 5); };
  return [circ(180, 125, 122, C.metal), grp(ring(106, 86, 94, C.pale), { rot: -off * 6, cx: 180, cy: 125 }), circ(180, 125, 84, C.wood), ...ring(54, 74, 82, C.paper), mark(30), mark(40), circ(180, 125, 8, C.dark)];
}

// ---------------------------------------------------------------- 06
const PROBES: Record<number, { hole: "round" | "oval"; up: boolean | null }> = { 1: { hole: "round", up: null }, 2: { hole: "oval", up: true }, 3: { hole: "round", up: null }, 4: { hole: "oval", up: false } };
type A6 = { seen: boolean; box: boolean; act: boolean };
type B6 = { put: number; rot: number; ok: boolean; hem: boolean; cuff: string; left: boolean; film: boolean; dev: boolean };
const film = (x: number, n: number): Shape[] => {
  const p = PROBES[n];
  return [rect(x, 5, 76, 150, "#101414", { stroke: C.fog }), ...[25, 75, 125].map((y): Shape => (p.hole === "round" ? circ(x + 14, 5 + y, 8, C.pale) : rect(x + 8, y - 7, 12, 24, C.pale, { rx: 6 }))), ...(p.up === null ? [] : [line(x + 26, p.up ? 115 : 55, x + 72, p.up ? 55 : 115, C.paper, 3)]), txt(x + 38, 174, n, 18)];
};
/** Две похожие ручки: скол у стены. В зеркале правое становится левым. */
const drawer = (x: number, y: number, chip: "left" | "right", flip = false): Shape[] => [
  rect(x, y, 130, 74, C.wood, { rx: 3, stroke: C.paper }), txt(x + 65, y + 30, "К", 22, C.paper, "middle", { flip }), rect(x + 30, y + 46, 70, 12, C.fog, { rx: 5 }),
  path(chip === "left" ? `M${x + 28} ${y + 44}l12 4l-6 6l8 6l-14 1z` : `M${x + 102} ${y + 44}l-12 4l6 6l-8 6l14 1z`, C.red, 2, C.dark),
];
const MX = 180 - 0.77 * 360 * 2.2;
const mirrorCrop = (faded: boolean) => draw(230, t`Крупно: яркая полоса у края кадра. В ней уходит мужчина в плаще, рука опускает конверт в ящик, буква на дверце перевёрнута, ручка сколота слева`, [
  grp([grp([img("photo_four", 0, 0, 360, 270, { fit: "cover", gray: true, op: faded ? 0.45 : 1 })], { x: MX, y: 115 - 0.56 * 270 * 2.2, scale: 2.2 })], { clip: [0, 0, 360, 230] }), ...drawer(115, 148, "left", true),
  ...(faded ? [] : [img("obj_envelope", 150, 118, 60, 60, { fit: "contain", gray: true }), ...cuff(204, 104, "plaid")]),
]);
const cuff = (x: number, y: number, kind: "plaid" | "stripe" | "plain"): Shape[] => [rect(x, y, 60, 34, "#cfc9ba", { stroke: C.dark }), ...(kind === "plain" ? [] : [10, 20, 30, 40, 50].map((d) => line(x + d, y, x + d, y + 34, C.plum, 3))), ...(kind === "plaid" ? [9, 18, 27].map((d) => line(x, y + d, x + 60, y + d, C.plum, 3)) : [])];
const noteFour = (c: Ctx) => c.note("coat", t`Четвёртый кадр`, t`На четвёртом кадре девочка одна. В яркой полосе у края видно, как уходит Климов: вместо нижней пуговицы на плаще белая катушка.`, "photo_four");
const noteLida = (c: Ctx) => c.note("lida6", t`Записка на конверте`, t`«Вер, я к себе. Позвоню Зое из кассы. Л.»`, "obj_envelope");

export const s06: Scene<A6, B6> = {
  id: "s06", chapter: 2, title: t`То, что осталось за краем`, minutes: 8, water: 1,
  bg: (r) => `dry_${r}`,
  init: () => ({ A: { seen: false, box: false, act: false }, B: { put: 0, rot: 0, ok: false, hem: false, cuff: "", left: false, film: false, dev: false } }),
  start(c) { c.line("B", t`Свой экземпляр он обрезал. А контрольки у меня, вот они, карман Б.`); },
  goalA: (a, b) => (!a.seen ? t`Рассмотреть край третьего кадра` : !b.left ? t`Описать край Вере` : !a.box ? t`Понять, какой ящик виден на снимке` : !a.act ? t`Прочесть акт о затоплении` : t`Подождать плёнку`),
  goalB: (b, l) => (!b.ok ? t`Найти четвёртый кадр` : !b.hem || b.cuff !== "lida" ? t`Рассмотреть край кадра` : !b.left ? t`Оставить контрольку Ане` : !b.film ? (l.said("box") ? t`Открыть ящик` : t`Решить с Аней, какой это ящик`) : t`Проявить кассету Лиды`),
  zonesA: () => [zone("three", t`Третий кадр под лупой`, 52, 73, 42, 14), zone("niche", t`Сухой карман под стеклом`, 84, 56, 10, 20), zone("mount", t`Следы креплений у двери`, 95, 45, 9, 50), zone("boxes", t`План и два старых ящика`, 52, 90, 42, 12), zone("act", t`Акты на стене`, 10, 36, 15, 40)],
  zonesB: (b, l) => [zone("cuts", t`Папка контрольных отпечатков`, 9, 45, 16, 34), zone("enl", t`Стол увеличителя`, 53, 50, 20, 46), ...(b.ok ? [zone("niche", t`Сухой карман под стеклом`, 84, 56, 10, 20)] : []), ...(l.said("box") ? [zone("boxes", t`Два ящика`, 53, 90, 42, 12)] : []), ...(b.film ? [zone("tank", t`Бачок для проявки`, 14, 80, 24, 18)] : [])],
  panelA(z, a, b) {
    if (z === "three") return [draw(170, t`Край третьего кадра: половина овальной перфорации, царапина идёт вниз вправо`, [rect(60, 10, 120, 150, "#2b2f2e"), rect(160, 10, 20, 150, "#101414"), ...[35, 85, 135].map((y) => path(`M180 ${y - 12}a7 12 0 0 0 0 24`, C.pale, 1, C.pale)), line(130, 30, 180, 70, C.paper, 3), line(180, 10, 180, 160, C.red, 2, { dash: "6 4" })]),
      text(t`На кромке отпечаталась плёнка: половина овальной дырки и косая царапина, вниз вправо. На соседнем кадре она должна продолжиться.`), share(t`Дырка овальная, царапина идёт вниз вправо`)];
    if (z === "niche") return !b.left ? [text(t`Пустой карман под стеклом. Внутри сухо.`)] : [mirrorCrop(true), text(t`Контролька выцвела. Рука пропала совсем, а ящик виден: ручка сколота слева, буква на дверце смотрит не в ту сторону.`)];
    if (z === "mount") return [draw(150, t`Четыре отверстия и узкий изогнутый светлый след напротив лабораторных ящиков`, [rect(0, 0, 360, 150, C.enamel), path("M160 10q44 -6 44 65t-44 65q-12 -65 0 -130z", C.pale, 3, "#8aa09b", { op: 0.6 }), ...[[160, 14], [196, 20], [160, 136], [196, 130]].map(([x, y]) => circ(x, y, 5, C.dark))]), text(t`Светлый след на краске, узкий и изогнутый. Что-то висело у шторы и смотрело прямо на ящики.`), share(t`У шторы висело что-то узкое и изогнутое, напротив ящиков`)];
    if (z === "boxes") return [
      draw(150, t`Два ящика с буквой К: у окна ручка сколота слева, у сушильного шкафа справа, со стороны стены`, [...drawer(25, 20, "left"), txt(90, 120, t`у окна`, 15), ...drawer(205, 20, "right"), txt(270, 120, t`у сушильного шкафа`, 15)]),
      text(b.left ? t`Который из них на снимке?` : t`Ящики одинаковые, только ручки сколоты с разных сторон.`), btns([b.left && !a.box && btn("box:win", t`У окна`), b.left && !a.box && btn("box:cab", t`У сушильного шкафа`)]), ...(a.box ? [note(t`В зеркале право и лево меняются местами: на снимке ящик у шкафа.`)] : []),
    ];
    return [paper(t`Акт о повреждениях, октябрь 1986.\n\nФотолаборатория. Вода стояла на высоте столешницы.\nНижние шкафы: бумага утрачена.\nВерхняя полка: картон испорчен сыростью, стекло и жесть целы.`), draw(90, t`Разрез комнаты: вода до столешницы`, [rect(0, 0, 360, 90, "#24302f"), rect(0, 52, 360, 38, C.fog, { op: 0.5 }), line(60, 52, 300, 52, C.wood, 6), line(60, 16, 300, 16, C.wood, 6), txt(180, 78, t`вода`, 14), txt(180, 36, t`сыро`, 14)]), btns([!a.act && main("read", t`Запомнить`)])];
  },
  panelB(z, b) {
    if (z === "cuts") return [paper(t`По четыре кадра. Четвёртые пробы класть в карман Б.`), text(t`В кармане четыре контрольки от разных серий. На чёрной кромке видна сама плёнка: дырки, царапины.`),
      draw(184, t`Пробы: 1 круглые дырки; 2 овальные, царапина вверх; 3 круглые; 4 овальные, царапина вниз вправо`, [1, 2, 3, 4].flatMap((n, i) => film(8 + i * 88, n))), btns([1, 2, 3, 4].map((n) => btn(`put:${n}`, t`Пробу ${n} под зажим`, b.put === n)))];
    if (z === "niche") return b.left ? [text(t`Контролька под стеклом.`)] : [text(t`Карман под стеклом, сюда не капает.`), btns([main("leave", t`Оставить контрольку Ане`)])];
    if (z === "boxes") return b.film ? [text(t`Кассета у меня.`)] : [draw(130, t`Два одинаковых ящика с буквой К`, [...drawer(25, 20, "left"), txt(90, 115, t`у окна`, 15), ...drawer(205, 20, "right"), txt(270, 115, t`у сушильного шкафа`, 15)]), btns([btn("open6:win", t`Открыть у окна`), main("open6:cab", t`Открыть у шкафа`)])];
    if (z === "tank") return [img2("obj_tin", t`Бачок`), paper(t`Вер, я к себе. Позвоню Зое из кассы. Л.`), btns([!b.dev && main("dev", t`Зарядить кассету и проявить`)]), ...(b.dev ? [text(t`Плёнка готова. На ней ведомости, лист за листом.`)] : [])];
    if (!b.put) return [text(t`Зажим пустой. Пробы в папке на стене.`)];
    const right = b.put === 4;
    return [
      draw(270, t`Проба ${b.put}, повёрнута на ${b.rot * 90} градусов`, [rect(0, 0, 360, 270, "#1a1211"), grp([img("photo_four", 40, 30, 280, 210, { fit: "cover", gray: true, op: right ? 1 : 0.25 }), rect(60, 44, 84, 26, C.dark, { stroke: C.pale }), txt(102, 63, t`ВЫХОД`, 16, C.pale), ...(right ? [] : [txt(180, 140, t`другая серия`, 18)])], { rot: b.rot * 90, cx: 180, cy: 135 })]),
      ...(b.ok ? [
        text(t`Девочка на стуле одна. Справа у края узкая яркая полоса, и в ней мужская спина.`), btns([btn("hem", t`Плащ внизу`, b.hem), btn("look", t`Рука у ящика`, b.cuff !== "")]),
        ...(b.hem ? [draw(150, t`Белая катушка вместо нижней пуговицы`, [rect(0, 0, 360, 150, "#23282a"), img("obj_spool", 130, 25, 100, 100, { fit: "contain", gray: true })])] : []),
        ...(b.cuff ? [mirrorCrop(false), text(t`Женская рука опускает в ящик конверт. Чей это манжет? На развороте пропуска фото работников.`), draw(80, t`Манжеты: у Лиды клетка, у Зои полоска, у Нины белый`, [...cuff(30, 8, "plaid"), txt(60, 66, t`Лида`, 15), ...cuff(150, 8, "stripe"), txt(180, 66, t`Зоя`, 15), ...cuff(270, 8, "plain"), txt(300, 66, t`Нина`, 15)]),
          btns([["lida", t`Лида`], ["zoya", t`Зоя`], ["nina", t`Нина`]].map(([k, n]) => btn(`cuff:${k}`, n, b.cuff === k))), ...(b.cuff === "lida" ? [note(t`Лида прятала конверт, пока он фотографировался.`), share(t`На снимке Лида опускает конверт в ящик с буквой К, ручка сколота слева`)] : [])] : []),
      ] : [btns([btn("rot", t`Повернуть`), main("set", t`Зажать`)])]),
    ];
  },
  actA(act, a, _b, c) {
    if (act === "open:three") a.seen = true;
    if (act === "box:win") c.miss(t`У этого скол слева, как на снимке. А буква на снимке перевёрнута. Куда смотрело то, что висело у шторы?`);
    if (act === "box:cab") { a.box = true; c.fx("click"); c.speak(t`Мам, там на краю зеркало. Ящик у сушильного шкафа.`, "box"); }
    if (act === "read") { a.act = true; c.note("flood", t`Акт о затоплении`, t`Вода стояла на высоте столешницы. Нижние шкафы погибли. На верхней полке картон отсырел, стекло и жесть целы.`, "obj_paper"); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "put" && !b.ok) { b.put = +v; b.rot = 2; c.fx("paper"); }
    if (k === "rot") { b.rot = (b.rot + 1) % 4; c.fx("click"); }
    if (k === "set") {
      const p = PROBES[b.put];
      if (p.hole === "round") c.miss(t`Круглая дырка. Спросите, какая у Ани.`);
      else if (p.up) c.miss(t`Дырка овальная, но куда идёт царапина? Спросите у Ани.`);
      else if (b.rot) c.miss(t`Проба лежит боком или вверх ногами. Прочтите надпись.`);
      else { b.ok = true; c.fx("flash"); noteFour(c); }
    }
    if (k === "hem" && !b.hem) { b.hem = true; c.speak(t`Белое внизу видишь? Это я ему катушку пришила. На одну смену, пока пуговицу найдёт.`); c.line("A", t`А он так и ходил?`); c.line("B", t`Третий месяц.`); }
    if (k === "look" && !b.cuff) b.cuff = "?";
    if (k === "cuff") { b.cuff = v; if (v !== "lida") c.miss(t`На снимке и вдоль полосы, и поперёк.`); }
    if (k === "leave") { b.left = true; c.fx("paper"); }
    if (act === "open6:win") c.miss(t`Чистые бачки и ветошь. Конверта нет.`);
    if (act === "open6:cab") { b.film = true; c.give("film"); c.fx("clank"); noteLida(c); c.speak(t`Есть. Кассета, подписанная. «Вер, я к себе. Позвоню Зое из кассы». Это в сорок две.`, "film"); }
    if (k === "dev") { b.dev = true; c.fx("drone"); }
  },
  done: (a, b) => a.box && a.act && b.hem && b.cuff === "lida" && b.film && b.dev,
  onDone(c) { c.line("sys", t`В бачке плеснуло. Потом плеснуло ещё раз, уже под дверью.`); },
  solve(a, b, ca, cb) {
    Object.assign(a, { seen: true, box: true, act: true }); Object.assign(b, { put: 4, rot: 0, ok: true, hem: true, cuff: "lida", left: true, film: true, dev: true });
    cb.give("film"); noteFour(cb); noteLida(cb); ca.note("flood", t`Акт о затоплении`, t`Вода стояла на высоте столешницы. Нижние шкафы погибли. На верхней полке картон отсырел, стекло и жесть целы.`, "obj_paper");
  },
  hints: (a, b) => [t`Сравните кромку и наклон царапины.`, t`Прочитайте «ВЫХОД». Где кончается прямой кадр и начинается зеркало?`, rest(
    [b.ok, t`Вера: взять пробу 4, повернуть так, чтобы читалось «ВЫХОД», зажать.`], [b.hem && b.cuff === "lida", t`Вера: рассмотреть плащ и руку, манжет в клетку у Лиды.`], [b.left, t`Вера: оставить контрольку под стеклом.`], [a.box, t`Аня: сверить снимок с ящиками. В зеркале стороны меняются, это ящик у сушильного шкафа.`], [b.film, t`Вера: открыть ящик у сушильного шкафа.`], [b.dev, t`Вера: проявить кассету.`], [a.act, t`Аня: прочесть акт на стене.`])],
  solution: t`Подходит проба 4. На её краю зеркало: в нём уходит Климов, а Лида прячет конверт в ящик у сушильного шкафа.`,
};
const img2 = (id: string, alt: string) => draw(150, alt, [img(id, 105, 0, 150, 150, { fit: "contain" })]);
