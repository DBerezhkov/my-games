import { t } from "../../../../content/i18n.ts";
import { SIGNS } from "../../../../content/letters.ts";
import type { Shape } from "../../../../shared/view.ts";
import { zone, type Scene } from "../../types.ts";
import { btn, btns, C, circ, dial, draw, hit, icon, img, line, main, note, paper, path, rect, same, shuffled, text, toggle, txt } from "../../ui.ts";

// ---------------------------------------------------------------- 13
const PIPES: [string, [number, number], boolean][] = [[t`Верхняя`, [5, 12], true], [t`Средняя`, [5, 16], false], [t`Нижняя`, [8, 12], true]];
const CARTS: [number, string][] = [[8, "letter"], [12, "duckfly"], [5, "goose"], [16, "duckswim"]];
const EXH = { spool: t`Деревянная катушка с чёрной нитью`, bobbin: t`Металлическая шпулька`, button: t`Белая пуговица` };
type A13 = { cross: number[]; ex: string };
type B13 = { heard: number[]; last: number; pick: string; ok: boolean; spool: boolean };

export const s13: Scene<A13, B13> = {
  id: "s13", chapter: 5, title: t`Кто там стучит`, minutes: 7, water: 3,
  bg: (r) => `post_${r}`,
  init: () => ({ A: { cross: [], ex: "" }, B: { heard: [], last: -1, pick: "", ok: false, spool: false } }),
  start(c) { c.line("B", t`Четыре почтовых вагончика, все одинаковые. Лида в одном из них, голос гуляет по трубам.`); },
  goalA: (a, b) => (!same(a.cross, [5, 16, 8]) ? t`Вычеркнуть пустые вагончики` : !b.spool ? t`Описать маме эмблему` : t`Найти мамину находку в описи`),
  goalB: (b) => (b.heard.length < 3 ? t`Простучать три трубы` : !b.ok ? t`Выбрать нужный вагончик` : t`Осмотреть пол у двери`),
  zonesA: (_a, b) => [zone("plan", t`Чертёж труб`, 18, 25, 26, 28), zone("carts", t`Вагончики после наводнения`, 50, 74, 88, 34), ...(b.spool ? [zone("exh", t`Опись вещдоков`, 78, 27, 18, 16)] : [])],
  zonesB: (b) => [zone("pipes", t`Три трубы`, 18, 25, 26, 28), zone("carts", t`Четыре вагончика`, 50, 72, 88, 30), ...(b.ok ? [zone("floor", t`Пол у двери`, 60, 94, 34, 11)] : [])],
  panelA(z, a, b) {
    if (z === "plan") return [
      draw(190, t`Верхняя труба связана с 5 и 12, средняя с 5 и 16, нижняя с 8 и 12`, PIPES.flatMap(([n, [p, q]], i) => [txt(8, 36 + i * 60, n, 16, C.paper, "start"), line(95, 30 + i * 60, 170, 30 + i * 60, C.fog, 8), line(170, 30 + i * 60, 220, 18 + i * 60, C.fog, 5), line(170, 30 + i * 60, 220, 44 + i * 60, C.fog, 5), txt(250, 25 + i * 60, p, 22), txt(250, 53 + i * 60, q, 22)])),
      text(t`Каждая труба проходит через два вагончика. Вычеркните те, где никого нет.`), btns([5, 8, 12, 16].map((n) => btn(`x:${n}`, t`Вагончик ${n}`, a.cross.includes(n)))), ...(a.cross.length === 3 && !same(a.cross, [5, 16, 8]) ? [note(t`Сверьтесь: не противоречит ли это ответам труб, которые слышала мама?`)] : []),
    ];
    if (z === "exh") return [text(t`Фотографии вещдоков 1986 года. Какая похожа на мамину находку?`), btns(shuffled(Object.entries(EXH), 11).map(([k, v]) => btn(`ex:${k}`, v, a.ex === k)))];
    return [text(t`Вагончики сдвинуло водой. Номера и эмблемы сохранились.`), draw(170, t`Номера и эмблемы: ${CARTS.map(([n, s]) => `${n} ${SIGNS[s]}`).join("; ")}`, CARTS.flatMap(([n, s], i) => [rect(4 + i * 89, 10, 84, 110, C.metal, { stroke: C.fog }), icon(s, 16 + i * 89, 22, 60), txt(46 + i * 89, 112, n, 24), ...(a.cross.includes(n) ? [line(8 + i * 89, 14, 84 + i * 89, 116, C.red, 5)] : [])])),
      ...CARTS.map(([n, s]) => note(`${n}: ${SIGNS[s]}`)), ...(b.ok ? [text(t`На двенадцатом проступила вся надпись мелом: «ПОЧТА 12».`)] : [])];
  },
  panelB(z, b) {
    if (z === "pipes") return [paper(t`Глухо: пусто. Двойной ответ: человек.`), btns(PIPES.map(([n], i) => btn(`knock:${i}`, t`${n} труба`, b.last === i)), t`Постучать`),
      ...(b.last >= 0 ? [draw(80, PIPES[b.last][2] ? t`Двойной ответный стук` : t`Тишина`, PIPES[b.last][2] ? [140, 220].map((x) => circ(x, 40, 28, undefined, { stroke: C.lamp, sw: 5 })) : [line(120, 40, 240, 40, C.metal, 5)]), note(`${PIPES[b.last][0]}: ${PIPES[b.last][2] ? t`двойной ответ` : t`глухо`}`)] : [])];
    if (z === "floor") return b.spool ? [draw(140, t`Белая деревянная катушка`, [img("obj_spool", 110, 0, 140, 140, { fit: "contain" })]), text(t`Белая катушка, в одной дырке чёрная нитка. Под дверью зажат обрывок такого же чёрного сукна.`)] : [text(t`Под дверью что-то белеет.`), btns([main("take", t`Поднять`)])];
    return [
      draw(150, t`Вагончики: ${CARTS.map((c) => SIGNS[c[1]]).join("; ")}`, ["duckswim", "goose", "duckfly", "letter"].flatMap((s, i) => [rect(4 + i * 89, 10, 84, 120, "#4c5a3c", { stroke: C.metal, sw: 3 }), icon(s, 16 + i * 89, 35, 60), hit(`cart:${s}`, SIGNS[s], 4 + i * 89, 10, 84, 120, b.pick === s)])),
      note(b.pick ? SIGNS[b.pick] : t`Номеров на бортах нет, только эмблемы.`), btns([b.pick !== "" && !b.ok && main("bang", t`Стучать в этот борт`)]),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "x") a.cross = toggle(a.cross, +v);
    if (k === "ex") { a.ex = v; if (v === "spool") { c.fx("stamp"); c.note("spoolA", t`Вещдок: катушка`, t`Деревянная катушка с чёрной нитью найдена у почтового вагончика 12. Такая же на плаще Климова.`, "obj_spool"); } else c.toast(t`Не похоже. Переспросите, из чего она и что в дырке.`); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "knock") { b.last = +v; if (!b.heard.includes(+v)) b.heard.push(+v); c.fx(PIPES[+v][2] ? "knock2" : "thud"); }
    if (k === "cart") b.pick = v;
    if (k === "bang") {
      if (b.pick === "duckfly") { b.ok = true; c.fx("knock2"); c.line("lida", t`Здесь! Я здесь!`, "B"); c.speak(t`Нашла. Она отвечает.`); }
      else c.toast(t`Глухо. За дверью только вода плещет.`);
    }
    if (k === "take") { b.spool = true; c.give("spool"); c.note("spool", t`Катушка у вагончика`, t`Белая деревянная катушка с чёрной ниткой лежала у двери вагончика. Под дверью обрывок чёрного сукна.`, "obj_spool"); }
  },
  done: (a, b) => same(a.cross, [5, 16, 8]) && b.ok && b.spool && a.ex === "spool",
  onDone(c) { c.line("lida", t`А ты чего с телефоном? Кому ты всё рассказываешь?`, "both"); c.line("B", t`Дочке.`); },
  solve(a, b, ca, cb) {
    Object.assign(a, { cross: [5, 16, 8], ex: "spool" }); Object.assign(b, { heard: [0, 1, 2], pick: "duckfly", ok: true, spool: true }); cb.give("spool");
    ca.note("spoolA", t`Вещдок: катушка`, t`Деревянная катушка с чёрной нитью найдена у почтового вагончика 12. Такая же на плаще Климова.`, "obj_spool"); cb.note("spool", t`Катушка у вагончика`, t`Белая деревянная катушка с чёрной ниткой лежала у двери вагончика.`, "obj_spool");
  },
  hints: [t`Обведите пары с ответом.`, t`Какой номер встречается в обеих?`, t`Вагончик 12, утка в полёте. Поднять находку у двери, в описи выбрать деревянную катушку с чёрной нитью.`],
  solution: t`Отвечают верхняя и нижняя трубы, общий у них вагончик 12 с летящей уткой.`,
};

// ---------------------------------------------------------------- 14
const MARK: Record<number, string> = { 1: "drop", 3: "moon", 5: "house", 7: "wave" };
type A14 = { l: number; r: number; pos: number; stage: number };
type B14 = { pos: number; l: number; r: number; stage: number };
const OFF = -1;
const ruler = (pos: number, l: number, r: number, signs: boolean): Shape[] => [
  line(20, 100, 340, 100, C.fog, 4), ...Array.from({ length: 9 }, (_, i) => [line(28 + i * 38, 92, 28 + i * 38, 108, C.paper, 3), txt(28 + i * 38, 130, i, 17), ...(signs && MARK[i] ? [icon(MARK[i], 14 + i * 38, 136, 28, C.lamp)] : [])]).flat(),
  ...(l >= 0 ? [path(`M${28 + l * 38} 60v34M${28 + l * 38} 62h16`, C.red, 6)] : []), ...(r >= 0 ? [path(`M${28 + r * 38} 60v34M${28 + r * 38} 62h-16`, C.ochre, 6)] : []),
  img("obj_cart", 28 + pos * 38 - 32, 18, 64, 70, { fit: "contain" }), circ(28 + pos * 38, 100, 7, C.lamp),
];
const STOPS = [t`снят`, ...Array.from({ length: 9 }, (_, i) => String(i))];

export const s14: Scene<A14, B14> = {
  id: "s14", chapter: 5, title: t`По одному зубцу`, minutes: 8, water: 3,
  bg: (r) => `post_${r}`,
  init: () => ({ A: { l: OFF, r: OFF, pos: 2, stage: 0 }, B: { pos: 2, l: OFF, r: OFF, stage: 0 } }),
  start(c) { c.line("B", t`Дверь открывается только у площадки. Вагончик надо подогнать колесом.`); },
  goalA: (a) => (a.stage < 3 ? t`Рассчитать ход вагончика на макете` : t`Продиктовать маме установки`),
  goalB: (b) => [t`Подвести вагончик к левому упору`, t`Откатить до правого упора`, t`Снять упоры и вернуть к белой черте`, t`Открыть дверь`][b.stage],
  zonesA: () => [zone("model", t`Старый макет пути`, 62, 74, 66, 34), zone("inst", t`Инструкция с рисунками`, 50, 33, 22, 22)],
  zonesB: () => [zone("wheel", t`Колесо и упоры`, 94, 42, 11, 28), zone("plate", t`Табличка на полу`, 40, 94, 40, 11)],
  panelA(z, a) {
    if (z === "inst") return [text(t`Жестяная табличка, остались только рисунки:`), draw(90, t`Волна, затем луна, затем дом`, ["wave", "moon", "house"].flatMap((s, i) => [icon(s, 30 + i * 120, 15, 60), ...(i < 2 ? [path(`M${105 + i * 120} 45h30l-8 -8m8 8l-8 8`, C.fog, 3)] : [])])), note(t`Волна, месяц, дом.`)];
    return [
      text(t`Макет: линейка с числами, без рисунков. Левый упор останавливает ход вправо, правый останавливает ход влево.`), draw(170, t`Макет: тележка на ${a.pos}`, ruler(a.pos, a.l, a.r, false)),
      dial("l", t`Левый упор`, a.l, -1, 8, STOPS), dial("r", t`Правый упор`, a.r, -1, 8, STOPS),
      btns([btn("right", t`Вправо до упора`), btn("left", t`Влево до упора`), btn("stepL", t`Шаг влево`), btn("stepR", t`Шаг вправо`), a.stage === 2 && main("stop", t`Стоп: белая черта`)]), note(t`Защёлок на макете: ${a.stage} из 3.`),
    ];
  },
  panelB(z, b) {
    if (z === "plate") return [paper(t`Сначала подвести к левому упору, затем откатить до правого, вернуть к белой черте.`), note(t`Левый упор останавливает ход вправо. Правый останавливает ход влево.`)];
    return [
      draw(170, t`Путь: вагончик на ${b.pos}. Насечки: 1 капля, 3 месяц, 5 дом, 7 волна`, ruler(b.pos, b.l, b.r, true)), dial("l", t`Левый упор`, b.l, -1, 8, STOPS), dial("r", t`Правый упор`, b.r, -1, 8, STOPS),
      draw(80, t`Колесо`, [img("obj_wheel", 140, 0, 80, 80, { fit: "contain" })]), btns([btn("stepL", t`Зубец влево`), btn("stepR", t`Зубец вправо`), btn("left", t`Влево до упора`), btn("right", t`Вправо до упора`), b.stage === 2 && main("stop", t`Совместить`)]), note(t`Защёлок: ${b.stage} из 3.`),
    ];
  },
  actA(act, a, _b, c) { move14(act, a, c.toast, () => c.fx("click")); },
  actB(act, b, c) { move14(act, b, c.toast, () => c.fx("clank")); },
  done: (a, b) => a.stage === 3 && b.stage === 3,
  onDone(c) { c.line("sys", t`Дверь распахнута. Сначала видны только ботинки. Потом Лида поднимается с пола и выливает воду из одного.`, "B"); c.line("lida", t`Мне в нём ещё домой идти.`, "both"); },
  solve(a, b) { for (const s of [a, b]) Object.assign(s, { l: OFF, r: OFF, pos: 5, stage: 3 }); },
  hints: [t`Переведите рисунки в номера.`, t`Сначала вправо, затем назад.`, t`Левый упор 7, вправо до упора. Правый 3, влево до упора. Снять оба, остановить на 5. Сделать это обеим.`],
  solution: t`Волна 7, луна 3, дом 5: вправо до семи, назад до трёх, вернуть на пять.`,
};
function move14(act: string, s: A14, toast: (x: string) => void, click: () => void) {
  const [k, v] = act.split(":");
  if (s.stage === 3 || !["l", "r", "stop", "left", "right", "stepL", "stepR"].includes(k)) return;
  if (k === "l" || k === "r") { s[k] = +v; return; }
  if (k === "stop") {
    if (s.l !== OFF || s.r !== OFF) toast(t`Упоры ещё стоят, черта не совмещается.`);
    else if (s.pos === 5) { s.stage = 3; click(); } else { s.stage = 1; toast(t`Мимо черты. Вторая защёлка соскочила, первая держит.`); }
    return;
  }
  const dir = k === "right" || k === "stepR" ? 1 : -1, all = k === "right" || k === "left";
  const lim = dir > 0 ? (s.l >= s.pos ? s.l : 8) : s.r >= 0 && s.r <= s.pos ? s.r : 0;
  const was = s.pos;
  s.pos = all ? lim : dir > 0 ? Math.min(lim, s.pos + 1) : Math.max(lim, s.pos - 1);
  if (s.stage === 0 && dir > 0 && s.pos === 7 && s.l === 7) { s.stage = 1; click(); toast(t`Щелчок. Первая защёлка держит.`); }
  else if (s.stage === 1 && dir < 0 && s.pos === 3 && s.r === 3) { s.stage = 2; click(); toast(t`Щелчок. Вторая защёлка держит.`); }
  else if (was === s.pos) toast(t`Дальше не идёт.`);
  else if (all) toast(t`Остановился, но щелчка нет.`);
}

// ---------------------------------------------------------------- 15
const Q = [t`Как исчезали деньги?`, t`Почему фото не даёт алиби?`, t`Кто пришёл и где побывал?`];
const CARDS: Record<string, [number, string]> = { stubs: [0, t`Контрольные края билетов`], book: [0, t`Книга возвратов`], horns: [1, t`Радиогудки`], strip: [1, t`Полоска из четырёх кадров`], voice: [2, t`Разговор с Зоей`], spool: [2, t`Катушка: снимок плаща и находка`] };
const ANS: [string, boolean][][] = [
  [[t`Кража мешка на причале`, false], [t`Фиктивные возвраты за состоявшиеся поездки`, true], [t`Продажа мест дважды`, false]],
  [[t`Часы отстали`, false], [t`Девочка солгала`, false], [t`Съёмка была в 21:42, отец ушёл до последней вспышки`, true]],
  [[t`Климов вошёл в кассу и был у почтового вагона`, true], [t`Юдин вернулся с буксира`, false], [t`Лида спрятала катушку дома`, false]],
];
const PROVES = [t`Деньги списывали дважды. Кто забрал их, пока неизвестно.`, t`У снимка другое время. Это опровергает алиби, но не доказывает нападение.`, t`Запись помещает Климова в кассу, катушка связывает его с вагончиком. Теперь нужно показание Лиды.`];
const CORNERS = [t`левый верхний`, t`правый верхний`, t`левый нижний`, t`правый нижний`];
type A15 = { q: number; put: Record<string, number>; ok: number[]; zoom: boolean };
type B15 = { q: number; ans: number[]; ok: number[]; corner: number; loaded: boolean; sent: boolean };

export const s15: Scene<A15, B15> = {
  id: "s15", chapter: 5, title: t`Дело против Климова`, minutes: 8, water: 3,
  bg: (r) => `fax_${r}`,
  init: () => ({ A: { q: 0, put: {}, ok: [], zoom: false }, B: { q: 0, ans: [-1, -1, -1], ok: [], corner: -1, loaded: false, sent: false } }),
  start(c) { c.line("lida", t`Тут служебный лифт, он выходит в верхний зал. И аппарат: снимки по проводу в центральную.`, "both"); c.line("A", t`Тогда отправим всё сейчас. Пока бумага сухая.`); },
  goalA: (a) => (a.ok.length < 3 ? t`Разложить улики по вопросам` : !a.zoom ? t`Рассмотреть подпись на негативе` : t`Объяснить маме, какой угол расправить`),
  goalB: (b) => (b.ok.length < 3 ? t`Сформулировать три вывода` : !b.sent ? t`Отправить отпечаток в диспетчерскую` : t`Дочитать расписку`),
  zonesA: () => [zone("folder", t`Папка с делом`, 76, 62, 32, 16), zone("neg", t`Негатив на просвет`, 86, 41, 13, 20)],
  zonesB: () => [zone("sheet", t`Лист обвинения`, 86, 37, 14, 16), zone("fax", t`Аппарат фотопередачи`, 74, 56, 32, 18)],
  panelA(z, a) {
    if (z === "neg") return [draw(200, t`Негатив ведомости, в правом нижнем углу подпись`, [rect(40, 10, 280, 180, "#1b1512", { stroke: C.ochre, sw: 4 }), ...[40, 65, 90, 115].map((y) => line(60, y, 300, y, C.ochre, 2, { op: 0.6 })), ...(a.zoom ? [circ(270, 160, 34, "#2e241c", { stroke: C.lamp, sw: 3 }), path("M246 166q10 -22 18 0t16 -4t14 -2", C.lamp, 3)] : [])]), text(a.zoom ? t`Подпись Климова в правом нижнем углу, целиком.` : t`Ведомость мелкая. Где-то по краю есть подпись.`), btns([!a.zoom && main("zoom", t`Посмотреть через лупу`)])];
    return [
      btns(Q.map((q, i) => btn(`q:${i}`, q + (a.ok.includes(i) ? " ✓" : ""), a.q === i)), t`Вопрос`),
      btns(shuffled(Object.entries(CARDS), 7).map(([k, v]) => btn(`put:${k}`, v[1] + (a.put[k] !== undefined ? ` (${a.put[k] + 1})` : ""), a.put[k] === a.q)), t`Две улики к этому вопросу`),
      btns([!a.ok.includes(a.q) && main("check", t`Скрепить пару`)]), ...a.ok.map((i) => note(`${Q[i]} ${PROVES[i]}`)),
    ];
  },
  panelB(z, b) {
    if (z === "sheet") return [btns(Q.map((q, i) => btn(`q:${i}`, q + (b.ok.includes(i) ? " ✓" : ""), b.q === i)), t`Вопрос`), btns(shuffled(ANS[b.q].map((x, i) => [x, i] as const), 5 + b.q).map(([x, i]) => btn(`ans:${i}`, x[0], b.ans[b.q] === i)), t`Вывод`), btns([b.ans[b.q] >= 0 && !b.ok.includes(b.q) && main("check", t`Записать вывод`)]), ...b.ok.map((i) => note(PROVES[i]))];
    if (b.sent) return [paper(t`Принято. Центральная. 22:21`), text(t`Аппарат отстучал расписку.`)];
    return [
      text(t`Барабан для снимков. Отпечаток отволгл, углы загнулись.`), draw(180, t`Отпечаток с загнутыми углами`, [rect(60, 10, 240, 160, C.paper), ...[40, 65, 90, 115].map((y) => line(80, y, 280, y, C.metal, 2)), ...CORNERS.map((_, i) => { const x = i % 2 ? 300 : 60, y = i > 1 ? 170 : 10, sx = i % 2 ? -1 : 1, sy = i > 1 ? -1 : 1; return b.corner === i ? path(i === 3 ? "M246 156q10 -22 18 0t16 -4t14 -2" : `M${x + sx * 10} ${y + sy * 10}h${sx * 20}`, C.ink, 3) : path(`M${x} ${y}h${sx * 44}L${x} ${y + sy * 44}z`, C.metal, 1, "#a89c82"); }), ...CORNERS.map((n, i) => hit(`corner:${i}`, t`Угол: ${n}`, i % 2 ? 240 : 60, i > 1 ? 110 : 10, 60, 60, b.corner === i))]),
      btns([!b.loaded && btn("load", t`Вложить отпечаток в барабан`), b.loaded && main("send", t`Передать`)]),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "q") a.q = +v;
    if (k === "put") { if (a.put[v] === a.q) delete a.put[v]; else if (!a.ok.includes(a.put[v])) a.put[v] = a.q; }
    if (k === "check") {
      const mine = Object.keys(a.put).filter((x) => a.put[x] === a.q);
      if (mine.length !== 2) return c.toast(t`К вопросу нужны ровно две улики.`);
      if (mine.every((x) => CARDS[x][0] === a.q)) { a.ok.push(a.q); c.fx("stamp"); c.toast(PROVES[a.q]); } else c.toast(t`Эти две улики вместе на вопрос не отвечают.`);
    }
    if (k === "zoom") a.zoom = true;
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "q") b.q = +v;
    if (k === "ans" && !b.ok.includes(b.q)) b.ans[b.q] = +v;
    if (k === "check") { if (ANS[b.q][b.ans[b.q]][1]) { b.ok.push(b.q); c.fx("stamp"); c.toast(PROVES[b.q]); } else c.toast(t`Лида качает головой: «Это нам никто не подтвердит».`); }
    if (k === "corner" && !b.loaded) b.corner = +v;
    if (k === "load") { if (b.ok.length < 3) return c.toast(t`Сначала закончите лист обвинения: без него снимок ни о чём не скажет.`); if (b.corner < 0) return c.toast(t`Углы загнуты, часть листа не пройдёт.`); b.loaded = true; c.line("lida", t`Мою фамилию первой поставь. Это я нашла.`, "both"); }
    if (k === "send") { if (b.corner !== 3) { b.loaded = false; return c.toast(t`Центральная отвечает: «Не вижу подписи». Расправлен не тот угол.`); } b.sent = true; c.fx("tape"); c.drop("copy"); c.give("receipt"); c.note("receipt", t`Расписка о передаче`, t`«Принято. Центральная. 22:21». Копия ведомости с подписью ушла.`, "obj_paper"); }
  },
  done: (a, b) => a.ok.length === 3 && a.zoom && b.sent,
  onDone(c) { c.line("lida", t`Я всё расскажу. Где угодно и кому угодно.`, "both"); },
  solve(a, b, _ca, cb) {
    Object.assign(a, { put: Object.fromEntries(Object.entries(CARDS).map(([k, v]) => [k, v[0]])), ok: [0, 1, 2], zoom: true }); Object.assign(b, { ans: ANS.map((x) => x.findIndex((y) => y[1])), ok: [0, 1, 2], corner: 3, loaded: true, sent: true });
    cb.drop("copy"); cb.give("receipt"); cb.note("receipt", t`Расписка о передаче`, t`«Принято. Центральная. 22:21». Копия ведомости с подписью ушла.`, "obj_paper");
  },
  hints: [t`Разделите деньги, время и присутствие.`, t`К часам приложите фотографию.`, t`Корешки с книгой, гудки с полоской, запись с катушкой. Выводы: фиктивные возвраты, 21:42, Климов. Расправить правый нижний угол и передать.`],
  solution: t`Возвраты за состоявшиеся поездки, съёмка в 21:42, Климов в кассе и у вагончика. Подпись в правом нижнем углу.`,
};
