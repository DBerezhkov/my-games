import { t } from "../../../../content/i18n.ts";
import { cell, COLS, LEVERS, SIGNS } from "../../../../content/letters.ts";
import type { Shape } from "../../../../shared/view.ts";
import { zone, type Scene } from "../../types.ts";
import { btn, btns, C, circ, draw, hit, icon, img, line, main, note, paper, path, rect, same, text, toggle, txt } from "../../ui.ts";
import { voice } from "../../voice.ts";
import { slot } from "./ch1.ts";

// ---------------------------------------------------------------- 10
const PICS = ["whale", "apple", "moon", "house", "boot", "fish", "fir", "cat", "sun"];
const TRAIL = ["whale", "boot", "sun"];
const DOORS = ["11", "12", "13", "21", "22", "23", "31", "32", "33"];
const LOCKS: Record<string, string> = { "31": "tbar", "22": "tcross", "13": "tdots" };
const INSIDE: Record<string, string> = { "31": t`Записка Лиды: «Зоя, не стирай разговор».`, "22": t`Катушка с обрезками магнитной ленты.`, "13": t`План технического коридора. На обороте буквы ${LEVERS.bell}. ${LEVERS.light}. ${LEVERS.grate}.` };
type A10 = { cur: string; line: string[]; ok: boolean };
type B10 = { tokens: boolean; door: string; open: string[] };

export const s10: Scene<A10, B10> = {
  id: "s10", chapter: 4, title: t`Гардероб для забытых вещей`, minutes: 9, water: 1,
  bg: (r) => `locker_${r}`,
  init: () => ({ A: { cur: "", line: [], ok: false }, B: { tokens: false, door: "", open: [] } }),
  start(c) { c.line("A", t`Камеры хранения. На дверцах детские рисунки, их делали после ремонта.`, "A"); c.line("B", t`Камеры хранения. Номера свежие, а рисунков тут никаких.`, "B"); },
  goalA: (a) => (a.ok ? t`Описать маме места и рельефы` : t`Найти, куда ведут рисунки`),
  goalB: (b) => (!b.tokens ? t`Найти сервисные жетоны` : t`Открыть нужные камеры`),
  zonesA: () => [zone("wall", t`Дверцы с рисунками`, 50, 50, 38, 64), zone("bench", t`Скамья`, 8, 88, 15, 20)],
  zonesB: () => [zone("wall", t`Дверцы с номерами`, 50, 52, 38, 62), zone("hook", t`Крючок у диспетчерской`, 91, 45, 17, 44), zone("plate", t`Планка над шкафом`, 50, 13, 38, 12)],
  panelA(z, a) {
    if (z === "bench") return [text(t`Под скамьёй пусто. На спинке процарапано: «Кит главный».`)];
    return [
      draw(330, t`Девять рисунков: ${PICS.map((p) => SIGNS[p]).join(", ")}`, [
        ...PICS.flatMap((p, i) => { const x = 18 + (i % 3) * 110, y = 4 + Math.floor(i / 3) * 110; return [rect(x, y, 104, 104, C.enamel, { stroke: C.metal, sw: 3 }), icon(p, x + 22, y + 18, 60, C.pale, { op: 0.85 }), ...(a.ok && TRAIL.includes(p) ? relief(TRAIL.indexOf(p), x + 52, y + 92) : [])]; }),
        ...a.line.slice(1).map((p, i) => { const f = PICS.indexOf(a.line[i]), g = PICS.indexOf(p); return line(70 + (f % 3) * 110, 56 + Math.floor(f / 3) * 110, 70 + (g % 3) * 110, 56 + Math.floor(g / 3) * 110, C.lamp, 4, { op: 0.8 }); }),
        ...PICS.map((p, i) => hit(`pic:${p}`, SIGNS[p], 18 + (i % 3) * 110, 4 + Math.floor(i / 3) * 110, 104, 104, a.cur === p)),
      ]),
      ...(a.cur ? [note(`${SIGNS[a.cur]}. ${{ whale: t`Под краской стрелка, ведёт к сапогу.`, boot: t`Под краской стрелка, ведёт к солнцу.`, sun: t`Под краской замкнутый круг.` }[a.cur] ?? t`Под краской ничего.`}`)] : []),
      btns([!a.ok && a.cur !== "" && btn("add", t`Провести линию через этот рисунок`), !a.ok && a.line.length > 0 && btn("clear", t`Стереть линию`)]),
      ...(a.ok ? [text(t`На трёх дверцах проступил рельеф. Кит: горизонтальная риска. Сапог: крест. Солнце: две точки.`)] : []),
    ];
  },
  panelB(z, b, l) {
    if (z === "plate") return [paper(t`После ремонта верхний ряд стал нижним. Лево и право без перемен.`)];
    if (z === "hook") return b.tokens ? [text(t`Крючок пуст.`)] : [text(t`На крючке три сервисных жетона, на каждом свой рельеф.`), btns([main("tokens", t`Снять жетоны`)])];
    return [
      draw(330, t`Девять дверец с номерами`, DOORS.flatMap((d, i) => { const x = 18 + (i % 3) * 110, y = 4 + Math.floor(i / 3) * 110; return [rect(x, y, 104, 104, b.open.includes(d) ? C.dark : C.enamel, { stroke: C.metal, sw: 3 }), txt(x + 52, y + 64, d, 34, b.open.includes(d) ? C.lamp : C.paper), hit(`door:${d}`, t`Дверца ${d}`, x, y, 104, 104, b.door === d)]; })),
      ...(b.door ? (b.open.includes(b.door) ? [paper(INSIDE[b.door])] : b.tokens ? [slot("use", t`Паз дверцы ${b.door}`, ["tbar", "tcross", "tdots"].filter((x) => l.has(x)))] : [text(t`В дверце паз под сервисный жетон.`)]) : []),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "pic") a.cur = v;
    if (k === "clear") a.line = [];
    if (k === "add") {
      a.line = [...a.line.filter((x) => x !== a.cur), a.cur];
      if (a.line.join() === TRAIL.join()) { a.ok = true; c.fx("flash"); c.note("trail", t`Кит, сапог, солнце`, t`Кит, верхний ряд слева: риска. Сапог, середина: крест. Солнце, нижний ряд справа: две точки.`); }
      else if (a.line.length >= 3) { a.line = []; c.toast(t`Линия ни к чему не привела. Под краской есть стрелки.`); }
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "tokens") { b.tokens = true; ["tbar", "tcross", "tdots"].forEach(c.give); c.fx("coin"); }
    if (k === "door") b.door = v;
    if (k === "use") {
      if (LOCKS[b.door] !== v) return c.toast(t`Жетон не садится в паз.`);
      b.open.push(b.door); c.drop(v); c.fx("clank");
      if (b.door === "22") c.give("tape");
      if (b.door === "13") { c.give("plan"); c.note("plan", t`План коридора`, t`На обороте три буквы по порядку: ${LEVERS.bell}. ${LEVERS.light}. ${LEVERS.grate}. Похоже на названия ориентиров: звонок, маяк, решётка.`, "obj_paper"); }
      if (b.door === "31") c.note("lidanote", t`Записка в камере 31`, t`«Зоя, не стирай разговор». Почерк Лиды.`, "obj_paper");
    }
  },
  done: (a, b) => a.ok && b.open.length === 3,
  solve(a, b, ca, cb) {
    Object.assign(a, { line: [...TRAIL], ok: true }); Object.assign(b, { tokens: true, open: ["31", "22", "13"] }); ["tbar", "tcross", "tdots"].forEach(cb.drop); cb.give("tape"); cb.give("plan");
    cb.note("plan", t`План коридора`, t`На обороте три буквы по порядку: ${LEVERS.bell}. ${LEVERS.light}. ${LEVERS.grate}. Похоже на названия ориентиров: звонок, маяк, решётка.`, "obj_paper"); cb.note("lidanote", t`Записка в камере 31`, t`«Зоя, не стирай разговор». Почерк Лиды.`, "obj_paper");
  },
  hints: [t`Начните с животного со снимка.`, t`Переверните порядок рядов.`, t`Кит, сапог, солнце. 31 с риской, 22 с крестом, 13 с двумя точками.`],
  solution: t`Кит, сапог, солнце. После ремонта ряды поменялись местами, поэтому у Веры это 31, 22 и 13.`,
};
const relief = (i: number, x: number, y: number): Shape[] => i === 0 ? [line(x - 16, y, x + 16, y, C.lamp, 5)] : i === 1 ? [line(x - 9, y - 9, x + 9, y + 9, C.lamp, 4), line(x + 9, y - 9, x - 9, y + 9, C.lamp, 4)] : [circ(x - 10, y, 5, C.lamp), circ(x + 10, y, 5, C.lamp)];

// ---------------------------------------------------------------- 11
type J = "start" | "arc" | "tooth" | "wave" | "square" | "end";
export const FR: Record<string, { i: string; a: J; b: J; t: string }> = {
  f1: { i: "bell", a: "start", b: "arc", t: t`Диспетчерская, Зоя. Двадцать один пятьдесят.` },
  f2: { i: "cup", a: "arc", b: "tooth", t: t`Зой, это я. Он опять вернул за тех, кто уехал.` },
  f3: { i: "steps", a: "tooth", b: "wave", t: t`Тише. Кто там у тебя?` },
  f4: { i: "door", a: "wave", b: "arc", t: t`Заведующий. Аркадий Павлович, я копии уже...` },
  f5: { i: "keys", a: "arc", b: "square", t: t`Где она печатала? Пойдём. Покажешь.` },
  f6: { i: "horn", a: "square", b: "end", t: t`Лид? Лида!` },
};
/** Кто говорит на обрывке: для озвучки. */
export const TAPE: Record<string, string> = { f1: "zoya", f2: "lida", f3: "zoya", f4: "lida", f5: "klimov", f6: "zoya" };
const JN: Record<J, string> = { start: t`начало`, arc: t`дуга`, tooth: t`зубец`, wave: t`волна`, square: t`квадрат`, end: t`конец` };
const HEAP = ["f4", "f2", "f6", "f1", "f5", "f3"];
const TAGS = [t`время`, t`голос`, t`требование`];
type A11 = { chain: string[]; ok: boolean };
type B11 = { cur: string; heard: string[]; tags: Record<string, number>; keep: string[]; box: boolean };

const joint = (j: J, x: number, y: number, dir: 1 | -1): Shape[] => {
  const p = { start: `M${x} ${y}v40`, end: `M${x} ${y}v40`, arc: `M${x} ${y}q${14 * dir} 20 0 40`, tooth: `M${x} ${y}v10l${12 * dir} 10l${-12 * dir} 10v10`, wave: `M${x} ${y}q${12 * dir} 10 0 20t0 20`, square: `M${x} ${y}v12h${10 * dir}v16h${-10 * dir}v12` }[j];
  return [path(p, C.lamp, 4)];
};
const piece = (id: string, x: number, y: number): Shape[] => [rect(x, y, 84, 40, C.wood), ...joint(FR[id].a, x, y, 1), ...joint(FR[id].b, x + 84, y, 1), icon(FR[id].i, x + 29, y + 5, 30)];

export const s11: Scene<A11, B11> = {
  id: "s11", chapter: 4, title: t`Вырезанный разговор`, minutes: 11, water: 1,
  bg: (r) => `radio_${r}`,
  init: () => ({ A: { chain: [], ok: false }, B: { cur: "", heard: [], tags: {}, keep: [], box: false } }),
  start(c) { c.line("B", t`Зоя ушла наверх за помощью, трубка снята. А на коробке её рукой: «Сделала копию. Аркадий увидел, порезал её и забрал оригинал. Обрезки я подобрала».`); },
  goalA: (a) => (a.ok ? t`Добавить запись в дело` : t`Собрать обрывки по форме разреза`),
  goalB: (b) => (b.heard.length < 6 ? t`Прослушать все обрывки` : !same(b.keep, ["f4", "f5"]) ? t`Сохранить две главные реплики` : t`Осмотреть коробку из-под ленты`),
  zonesA: () => [zone("board", t`Магнитная доска`, 47, 77, 38, 18), zone("inv", t`Опись склеек`, 8, 64, 15, 30)],
  zonesB: () => [zone("rec", t`Магнитофон`, 50, 67, 33, 34), zone("phone", t`Снятая трубка`, 24, 73, 17, 26), zone("box", t`Коробка от ленты`, 8, 64, 15, 30)],
  panelA(z, a) {
    if (z === "inv") return [paper(t`Опись. Снято с обрывков из камеры 22. Речь утрачена из-за намокания. Сохранились метки воском и форма разреза.`), ...Object.keys(FR).sort((x, y) => HEAP.indexOf(x) - HEAP.indexOf(y)).map((f) => note(t`${SIGNS[FR[f].i]}: слева ${JN[FR[f].a]}, справа ${JN[FR[f].b]}`))];
    const left = HEAP.filter((f) => !a.chain.includes(f));
    return [
      draw(Math.max(60, 60 * Math.ceil(a.chain.length / 3)), t`Собранная цепочка: ${a.chain.map((f) => SIGNS[FR[f].i]).join(", ") || t`пусто`}`, a.chain.flatMap((f, i) => piece(f, 14 + (i % 3) * 118, 10 + Math.floor(i / 3) * 60))),
      note(t`Осталось обрывков: ${left.length}.`),
      draw(60 * Math.ceil(left.length / 3) || 10, t`Свободные обрывки`, left.flatMap((f, i) => { const x = 14 + (i % 3) * 118, y = 10 + Math.floor(i / 3) * 60; return [...piece(f, x, y), hit(`add:${f}`, t`Обрывок «${SIGNS[FR[f].i]}»: слева ${JN[FR[f].a]}, справа ${JN[FR[f].b]}`, x - 8, y - 4, 108, 50)]; })),
      btns([a.chain.length > 0 && !a.ok && btn("undo", t`Отсоединить последний`)]),
    ];
  },
  panelB(z, b) {
    if (z === "phone") return [text(t`В трубке тишина диспетчерской. Провод не перерезан.`)];
    if (z === "box") return b.box ? [paper(t`Карандашом внутри: «Почту грузили через нижнюю галерею».`)] : [text(t`Пустая коробка. На крышке: «Открывается жетоном с крестом».`), btns([main("flip", t`Перевернуть коробку`)])];
    return [
      btns(HEAP.map((f) => btn(`play:${f}`, SIGNS[FR[f].i] + (b.heard.includes(f) ? " ✓" : ""), b.cur === f, FR[f].i)), t`Обрывки, как лежали`),
      ...(b.cur ? [draw(70, t`Две катушки крутятся`, [img("obj_reel", 90, 0, 70, 70, { fit: "contain" }), img("obj_reel", 200, 0, 70, 70, { fit: "contain" })]), paper(`«${FR[b.cur].t}»`),
        btns(TAGS.map((s, i) => btn(`tag:${i}`, s, b.tags[b.cur] === i)), t`Ваша пометка`), btns([btn("keep", b.keep.includes(b.cur) ? t`Не сохранять` : t`Сохранить эту реплику`, b.keep.includes(b.cur))])] : []),
      note(t`На копию войдут две реплики: кто вошёл и что он искал. Выбрано: ${b.keep.map((f) => SIGNS[FR[f].i]).join(", ") || t`ничего`}.`),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "undo") a.chain.pop();
    if (k === "add") {
      const last = a.chain.at(-1), need: J = last ? FR[last].b : "start";
      if (FR[v].a !== need) return c.toast(need === "end" ? t`Дальше ленты нет: эта цепочка уже кончилась.` : t`Края не сошлись. Нужен левый край «${JN[need]}».`);
      a.chain.push(v); c.fx("click");
      if (v === "f6" && a.chain.length < 6) c.toast(t`Лента кончилась, а на столе ещё лежат обрывки: ${6 - a.chain.length}. Где-то рано свернули.`);
      if (a.chain.length === 6) { a.ok = true; c.fx("clank"); c.note("order", t`Порядок разговора`, t`Колокольчик, чашка, шаги, дверь, ключи, гудок. Сначала входит заведующий, потом требует отвести его туда, где печатали.`, "obj_reel"); c.toast(t`Одна непрерывная лента без остатка.`); }
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "play") { b.cur = v; if (!b.heard.includes(v)) b.heard.push(v); c.fx("tape"); const x = voice(TAPE[v], FR[v].t); if (x) c.fx(x); }
    if (k === "tag") b.tags[b.cur] = +v;
    if (k === "keep") {
      b.keep = b.keep.includes(b.cur) ? b.keep.filter((x) => x !== b.cur) : [...b.keep, b.cur].slice(-2);
      if (same(b.keep, ["f4", "f5"])) { c.toast(t`Вот оно. Его назвали по должности, и он спросил про плёнку.`); c.note("voice", t`Разговор с Зоей`, t`Лида: «Заведующий. Аркадий Павлович...» Мужчина: «Где она печатала? Пойдём. Покажешь».`, "obj_reel"); }
      else if (b.keep.length === 2) c.toast(t`Нужны две: кто вошёл и что он искал.`);
    }
    if (k === "flip") b.box = true;
  },
  done: (a, b) => a.ok && same(b.keep, ["f4", "f5"]) && b.box,
  onDone(c) { c.fx("knock", "B"); c.line("sys", t`Три глухих удара снизу.`, "B"); c.line("B", t`Аня, там стучат. Там живой человек.`); c.line("A", t`Тогда хватит бумаг. Вытаскиваем её.`); },
  solve(a, b, ca, cb) {
    Object.assign(a, { chain: Object.keys(FR), ok: true }); Object.assign(b, { heard: [...HEAP], keep: ["f4", "f5"], box: true });
    ca.note("order", t`Порядок разговора`, t`Колокольчик, чашка, шаги, дверь, ключи, гудок. Сначала входит заведующий, потом требует отвести его туда, где печатали.`, "obj_reel"); cb.note("voice", t`Разговор с Зоей`, t`Лида: «Заведующий. Аркадий Павлович...» Мужчина: «Где она печатала? Пойдём. Покажешь».`, "obj_reel");
  },
  hints: [t`Сравнивайте звук с метками.`, t`Ключи ведут прямо к концу.`, t`Колокольчик, чашка, шаги, дверь, ключи, гудок. Сохранить дверь и ключи, перевернуть коробку.`],
  solution: t`Колокольчик, чашка, шаги, дверь, ключи, гудок. Климова назвали по должности, и он искал плёнку.`,
};

// ---------------------------------------------------------------- 12
// Столбцы слева направо, строки сверху вниз; 1 - целая секция.
const FLOOR = ["1101", "0101", "1111", "1010"].map((r) => [...r].map(Number));
const SPOT: Record<string, "bell" | "light" | "grate"> = { "1,1": "bell", "2,2": "light", "3,1": "grate" };
const PULL = ["bell", "light", "grate"];
const DIR: Record<string, [number, number, string]> = { n: [0, -1, t`Север`], s: [0, 1, t`Юг`], w: [-1, 0, t`Запад`], e: [1, 0, t`Восток`] };
type A12 = { mode: "path" | "spot"; path: string[]; spots: string[]; ok: boolean; hand: number };
type B12 = { x: number; y: number; seen: string[]; pulled: string[]; mitten: boolean; out: boolean; finds: string[] };

export const s12: Scene<A12, B12> = {
  id: "s12", chapter: 4, title: t`Когда вода по щиколотку`, minutes: 10, water: 2,
  bg: (r, st) => (r === "A" && (st as A12).ok ? "walk_A2" : `walk_${r}`),
  init: () => ({ A: { mode: "path", path: [], spots: [], ok: false, hand: 0 }, B: { x: 0, y: 0, seen: ["0,0"], pulled: [], mitten: false, out: false, finds: [] } }),
  start(c) { c.line("A", t`Пол вскрыли при демонтаже, мне сверху видно, какие секции целы.`, "A"); c.line("B", t`Галерея. Воды по щиколотку, настила под ней не видно. Веди меня.`); },
  goalA: (a) => (a.ok ? t`Довести маму до выхода` : t`Провести маму и отметить три тяги`),
  goalB: (b) => (b.pulled.length < 3 ? t`Найти и закрепить три тяги по плану` : t`Дойти до выхода`),
  zonesA: () => [zone("map", t`Вскрытый настил`, 44, 50, 50, 64), zone("nail", t`Гвоздь на балке`, 75, 52, 10, 28)],
  zonesB: () => [zone("way", t`Идти по галерее`, 50, 60, 36, 44), zone("beam", t`Табличка на балке`, 50, 18, 26, 18)],
  panelA(z, a) {
    if (z === "nail") return [text(a.hand === 1 ? t`Из-под пола тянется детская ладонь в варежке. Моя.` : a.hand === 2 ? t`Тень от ржавого гвоздя и отпечаток шерсти на дереве. Варежки на нём больше нет.` : t`Ржавый гвоздь в балке. На нём висит что-то вязаное, ссохшееся. Отсюда не дотянуться.`), btns([a.hand === 1 && btn("zoom", t`Приблизить`)])];
    return [
      text(t`Сверху видно только, где настил цел. Вход в секции ${cell(0, 0)}, выход в ${cell(3, 0)}.`),
      draw(340, t`Карта настила, целые секции: ${FLOOR.flatMap((r, y) => r.flatMap((v, x) => (v ? [cell(x, y)] : []))).join(", ")}`, [
        ...COLS.map((c, x) => txt(70 + x * 80, 18, c, 18)), ...[1, 2, 3, 4].map((n, y) => txt(14, 70 + y * 78, n, 18)),
        ...FLOOR.flatMap((r, y) => r.flatMap((v, x) => { const id = `${x},${y}`, X = 32 + x * 80, Y = 26 + y * 78; return [rect(X, Y, 76, 74, v ? C.wood : "#05090a", { stroke: C.metal }), ...(v ? [] : [path(`M${X + 10} ${Y + 40}q14 -10 28 0t28 0`, C.metal, 2)]), ...(a.path.includes(id) ? [circ(X + 38, Y + 37, 9, C.pale)] : []), ...(a.spots.includes(id) ? [path(`M${X + 12} ${Y + 12}h52v50h-52z`, C.lamp, 4)] : []), ...(v ? [hit(`cell:${x}:${y}`, t`Секция ${cell(x, y)}`, X, Y, 76, 74)] : [])]; })),
      ]),
      btns([btn("mode:path", t`Карандаш: путь`, a.mode === "path"), btn("mode:spot", t`Карандаш: тяга`, a.mode === "spot"), btn("wipe", t`Стереть всё`), !a.ok && main("check", t`Сверить три тяги со следами на балках`)]),
      note(t`Мама говорит, где нашла тягу, вы отмечаете. Отмечено: ${a.spots.map((s) => cell(+s[0], +s[2])).join(", ") || t`ничего`}.`),
    ];
  },
  panelB(z, b) {
    const here = `${b.x},${b.y}`, sp = SPOT[here];
    const look: Shape[] = sp === "bell" ? [icon("bell", 140, 30, 80, C.lamp)] : sp === "light" ? [icon("light", 140, 30, 80, C.lamp)] : sp === "grate" ? [icon("grate", 140, 30, 80, C.lamp)] : [rect(120, 60, 120, 14, C.wood), path("M60 110q20 -10 40 0t40 0t40 0t40 0t40 0t40 0", C.fog, 2)];
    if (z === "beam") return [draw(110, t`Табличка: ${cell(b.x, b.y)}`, [rect(110, 10, 140, 90, C.enamel, { rx: 6 }), txt(180, 74, cell(b.x, b.y), 52)]), text(t`Такие таблички на каждой балке: буква столбца и номер ряда.`)];
    return [
      draw(140, sp ? SIGNS[sp] : t`Тёмная вода и балки`, [rect(0, 0, 360, 140, "#0e1618"), ...look]),
      note(t`Сектор ${cell(b.x, b.y)}. ${sp ? t`Здесь на стене ${{ bell: t`звонок`, light: t`рисунок маяка`, grate: t`решётка` }[sp]}, рядом тяга.` : t`Ничего приметного.`}`),
      btns(Object.entries(DIR).map(([k, d]) => btn(`go:${k}`, d[2])), t`Шагнуть`), btns([sp && !b.pulled.includes(sp) && main("pull", t`Потянуть и закрепить тягу`)]),
      ...(b.finds.length ? [text(b.finds.at(-1)!)] : []), note(t`Закреплено тяг: ${b.pulled.length} из 3.`),
    ];
  },
  actA(act, a, b, c) {
    const [k, v, w] = act.split(":");
    if (k === "mode") a.mode = v as "path" | "spot";
    if (k === "wipe") { a.path = []; if (!a.ok) a.spots = []; }
    if (k === "cell") { const id = `${v},${w}`; if (a.mode === "path") a.path = toggle(a.path, id); else if (!a.ok) a.spots = toggle(a.spots, id); }
    if (k === "check") {
      if (b.pulled.length < 3) return c.toast(t`Следов на балках пока меньше трёх. Мама ещё не закрепила все тяги.`);
      if (same(a.spots, Object.keys(SPOT))) { a.ok = true; a.hand = 1; c.fx("drone"); c.toast(t`Три отметки легли точно на следы крепежа. У гвоздя на балке что-то шевельнулось.`); } else c.toast(t`Отметки не совпали со следами на балках. Переспросите сектора.`);
    }
    if (k === "zoom") a.hand = 2;
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "go") {
      const [dx, dy] = DIR[v], x = b.x + dx, y = b.y + dy;
      if (x < 0 || y < 0 || x > 3 || y > 3) return c.toast(t`Стена.`);
      if (!FLOOR[y][x]) { c.fx("crack"); return c.toast(t`Доска хрустит и уходит вниз. Назад!`); }
      if (x === 3 && y === 0 && b.pulled.length < 3) return c.toast(t`Заслонка на выходе закрыта. Держат ещё тяги: ${3 - b.pulled.length}.`);
      b.x = x; b.y = y; c.fx("step");
      const id = `${x},${y}`, first = !b.seen.includes(id); if (first) b.seen.push(id);
      if (first && id === "0,3") b.finds.push(t`На балке обрывок верёвки. Отец научил меня завязывать морской узел.`);
      if (first && id === "2,3") b.finds.push(t`Под ногами мел. Тот самый, которым я обвела её ладонь у лифта.`);
      if (x === 3 && y === 0) b.out = true;
    }
    if (k === "pull") {
      const sp = SPOT[`${b.x},${b.y}`], want = PULL[b.pulled.length];
      if (sp !== want) return c.toast(t`Тяга не идёт, её держит предыдущая. На плане был порядок букв.`);
      b.pulled.push(sp); c.fx("clank");
      if (sp === "grate") { b.mitten = true; c.give("mitten"); c.speak(t`Тут на гвозде твоя варежка. С экскурсии. Весь дом обыскали.`); }
    }
  },
  done: (a, b) => a.ok && b.out,
  onDone(c) { c.line("lida", t`Верка, здесь темно.`, "B"); c.line("B", t`Это Лида. Я её слышу, живую.`); },
  solve(a, b, _ca, cb) { Object.assign(a, { spots: Object.keys(SPOT), ok: true, hand: 2 }); Object.assign(b, { x: 3, y: 0, pulled: [...PULL], mitten: true, out: true }); cb.give("mitten"); },
  hints: [t`Сверьте букву и ряд.`, t`После звонка идите вниз, потом направо.`, t`Восток, юг, юг, восток, восток, север, север. Закрепить звонок, маяк, решётку. Ане отметить ${cell(1, 1)}, ${cell(2, 2)}, ${cell(3, 1)}.`],
  solution: t`Путь ${["0,0", "1,0", "1,1", "1,2", "2,2", "3,2", "3,1", "3,0"].map((s) => cell(+s[0], +s[2])).join(", ")}. Тяги: звонок, маяк, решётка.`,
};
