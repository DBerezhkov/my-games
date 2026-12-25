import { t } from "../../../../content/i18n.ts";
import { PHRASE, SIGNS } from "../../../../content/letters.ts";
import type { Shape } from "../../../../shared/view.ts";
import { zone, type Scene } from "../../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hhmm, hit, icon, img, line, main, note, paper, path, rect, same, text, toggle, txt } from "../../ui.ts";
import { slot } from "./ch1.ts";

// ---------------------------------------------------------------- 04
/** Пристани в порядке окон 1-4. */
const PIERS = [{ id: "port", n: t`Порт`, s: "anchor" }, { id: "bor", n: t`Бор`, s: "pine" }, { id: "kosy", n: t`Косы`, s: "gull" }, { id: "ples", n: t`Плёс`, s: "wave" }];
const pier = (id: string) => PIERS.find((p) => p.id === id)!;
const WALL = [["gull", 3], ["anchor", 1], ["wave", 4], ["pine", 2]] as const;
const TEETH: Record<number, [number, number]> = { 2: [0, 1], 4: [1, 2], 1: [2, 3], 3: [3, 0] };
const PHRASE_ORDER = [2, 4, 1, 3];
type A4 = { seq: number[]; ok: boolean };
type B4 = { open: boolean; win: (string | null)[]; cur: string | null; saved: boolean };
const good4 = (w: (string | null)[]) => w.every((x, i) => x === PIERS[i].id);

const scrap = (x: number, y: number, w: number, word: string, [l, r]: [number, number]): Shape[] => {
  const h = 60, edge = (n: number, dir: 1 | -1) => Array.from({ length: n }, (_, i) => ({ a: (h / (n + 1)) * (i + 1), dir }));
  let d = `M${x} ${y}H${x + w}`;
  for (const e of edge(r, 1)) d += `V${y + e.a - 6}l9 6l-9 6`;
  d += `V${y + h}H${x}`;
  for (const e of edge(l, 1).reverse()) d += `V${y + e.a + 6}l9 -6l-9 -6`;
  return [path(d + "Z", C.wood, 1.5, C.paper), txt(x + w / 2 + 3, y + 37, word, 15, C.ink, "middle", { bold: true })];
};

export const s04: Scene<A4, B4> = {
  id: "s04", chapter: 2, title: t`Касса без кассира`, minutes: 7,
  bg: (r) => `ticket_${r}`,
  init: () => ({ A: { seq: [], ok: false }, B: { open: false, win: [null, null, null, null], cur: null, saved: false } }),
  start(c) { c.line("A", t`Четыре окна. Таблички сняли, остались только следы на стене.`, "A"); c.line("B", t`Лида всегда запирала кассу. Даже когда выходила на минуту.`, "B"); },
  goalA: (a, b) => (!b.saved ? t`Рассказать, какое окно где` : !a.ok ? t`Сложить фразу из обрывков` : t`Дождаться архива`),
  goalB: (b) => (!b.open ? t`Отпереть кассу` : !good4(b.win) ? t`Заполнить пустой реестр штампами` : !b.saved ? t`Сохранить промокашку` : t`Осмотреть архив`),
  zonesA: () => [zone("signs", t`Следы от табличек`, 53, 22, 66, 12), zone("counter", t`Стекло на стойке`, 50, 74, 50, 16), zone("box", t`Торец приёмника`, 85, 74, 16, 16), zone("clock", t`Старые часы`, 11, 20, 13, 24)],
  zonesB: (b) => [zone("safe", t`Касса`, 20, 76, 18, 18), ...(b.open ? [zone("reg", t`Реестр и штампы`, 50, 76, 30, 18)] : []), zone("clock", t`Вокзальные часы`, 11, 20, 13, 24)],
  panelA(z, a, b) {
    if (z === "signs") return [text(t`От четырёх табличек остались силуэты и номера под ними.`), draw(140, t`Силуэты слева направо: чайка 3, якорь 1, волна 4, сосна 2`, WALL.flatMap(([s, n], i) => [rect(8 + i * 88, 8, 80, 124, C.metal, { rx: 4 }), icon(s, 20 + i * 88, 16, 56, C.fog), txt(48 + i * 88, 118, n, 30, C.pale)])),
      note(WALL.map(([s, n]) => `${SIGNS[s]}: ${n}`).join(" / "))];
    if (z === "box") return [paper(t`Начать с первого окна.`), text(t`Надпись выдавлена на торце приёмника.`)];
    if (z === "clock") return [text(t`Часы стоят. Стрелки приржавели к циферблату.`)];
    if (!b.saved) return [text(t`Под стеклом на стойке пустая промокашка. Она ещё ничего не помнит.`)];
    const ok = good4(b.win);
    return [
      text(t`Под стеклом четыре рваных клочка. На каждом оттиск штампа наоборот и одно слово.`),
      draw(190, t`Четыре клочка с обратными оттисками пристаней`, [3, 1, 4, 2].flatMap((w, i) => {
        const p = b.win[w - 1], x = 12 + (i % 2) * 178, y = 10 + Math.floor(i / 2) * 92;
        return [...scrap(x, y + 22, 150, PHRASE[w], TEETH[w]), txt(x + 75, y + 16, p ? pier(p).n : "-", 15, C.lamp, "middle", { flip: true })];
      })),
      ...(ok ? [] : [text(t`Оттиски спорят со следами на стене. Похоже, штампы стоят не в тех окнах.`, "warn")]),
      btns([1, 2, 3, 4].map((n) => btn(`win:${n}`, t`Окно ${n}`, a.seq.includes(n))), t`Нажимайте окна в порядке фразы`),
      note(a.seq.length ? a.seq.map((n) => PHRASE[n]).join(" ") : t`Фраза пока пустая.`), btns([a.seq.length > 0 && !a.ok && btn("undo", t`Убрать последнее слово`)]),
    ];
  },
  panelB(z, b) {
    if (z === "safe") return b.open ? [text(t`Касса открыта. Денег нет, только штампы пристаней и пустой реестр.`)] : [text(t`Тяжёлая дверца с латунной скважиной.`), slot("use", t`Скважина`, ["cashkey"])];
    if (z === "clock") return [text(t`Идут. Если сверить с радиоточкой, вечно бегут вперёд.`)];
    return [
      text(t`На столе рассыпаны четыре штампа. Выберите штамп, потом окно реестра. Под листом лежит оборванный бланк вместо промокашки.`),
      btns(["ples", "kosy", "port", "bor"].map((p) => btn(`pick:${p}`, `${pier(p).n} (${SIGNS[pier(p).s]})`, b.cur === p, pier(p).s))),
      draw(130, t`Реестр на четыре окна`, b.win.flatMap((p, i) => [rect(6 + i * 89, 8, 82, 114, C.paper, { rx: 3 }), txt(47 + i * 89, 30, t`окно ${i + 1}`, 15, C.ink), ...(p ? [icon(pier(p).s, 24 + i * 89, 40, 46, C.red), txt(47 + i * 89, 110, pier(p).n, 17, C.red)] : []), hit(`put:${i}`, t`Окно ${i + 1}${p ? `: ${pier(p).n}` : ""}`, 6 + i * 89, 8, 82, 114)])),
      btns([!b.saved && main("save", t`Закрыть реестр, промокашку под стекло`)]),
      ...(b.saved ? [text(t`Защёлка сработала, нижняя половина архива открылась.`)] : []),
    ];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k === "undo") a.seq.pop();
    if (k === "win") {
      if (a.seq.includes(+v)) return;
      a.seq.push(+v); c.fx("click");
      if (a.seq.length < 4) return;
      if (!good4(b.win)) { a.seq = []; return c.toast(t`Слова не к чему привязать: оттиски стоят не на своих окнах.`); }
      if (a.seq.join() === PHRASE_ORDER.join()) { a.ok = true; c.fx("clank"); c.toast(t`Приёмник щёлкнул, верхняя половина архива открылась.`); }
      else { a.seq = a.seq.filter((x, i) => x === PHRASE_ORDER[i] && a.seq.slice(0, i).every((y, j) => y === PHRASE_ORDER[j])); c.toast(t`Рваные края не сошлись. Удачное начало фразы осталось.`); }
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "use") { b.open = true; c.fx("clank"); }
    if (k === "pick") b.cur = v;
    if (k === "put") {
      if (!b.cur) return c.toast(t`Сначала возьмите штамп.`);
      b.win = b.win.map((x, i) => (i === +v ? b.cur : x === b.cur ? null : x)); b.cur = null; c.fx("stamp");
    }
    if (k === "save") {
      if (b.win.includes(null)) c.toast(t`В реестре есть пустые окна.`);
      else if (!good4(b.win)) c.toast(t`Защёлка реестра не закрылась: номера окон и пристани не сходятся.`);
      else { b.saved = true; c.fx("paper"); }
    }
  },
  done: (a, b) => a.ok && b.saved,
  onDone(c) { c.line("B", t`Я утром ей денег на такси не дала. Сказала, всё равно вместе домой пойдём.`); },
  solve(a, b) { Object.assign(a, { seq: [...PHRASE_ORDER], ok: true }); Object.assign(b, { open: true, win: PIERS.map((p) => p.id), saved: true }); },
  hints: [t`Не путайте место на стене с номером окна.`, t`У якоря первое окно.`, t`Реестр: Порт, Бор, Косы, Плёс. Фраза из окон 2-4-1-3.`],
  solution: t`Окна 1-4: Порт, Бор, Косы, Плёс. Фраза «Сверить оба края билета» собирается окнами 2-4-1-3.`,
};

// ---------------------------------------------------------------- 05
const ROWS: [string, string, string, number, boolean][] = [ // id, пристань, номер, сумма, край оторван
  ["port17", "port", "17", 4, true], ["bor08", "bor", "08", 3, false], ["kosy17", "kosy", "17", 6, false],
  ["ples31", "ples", "31", 5, true], ["bor42", "bor", "42", 3, true], ["port26", "port", "26", 4, false],
];
const row = (id: string) => ROWS.find((r) => r[0] === id)!;
const title5 = (id: string) => `${pier(row(id)[1]).n} ${row(id)[2]}`;
const BAD = ["port17", "ples31", "bor42"];
const DECK = ["bor42", "port26", "kosy17", "bor08", "port17", "ples31"];
type A5 = { cur: string; pins: string[]; marks: string[]; sort: "" | "pier" | "num"; tape: number[]; sum: boolean; period: "" | "season" | "night" };
type B5 = { cur: number; marks: string[]; checked: boolean; blot: boolean };

const ticket = (x: number, y: number, id: string): Shape[] => {
  const [, p, n, , torn] = row(id);
  return [
    rect(x, y, 118, 74, C.paper, { rx: 2 }), icon(pier(p).s, x + 6, y + 8, 26, C.metal), txt(x + 76, y + 27, pier(p).n, 17, C.ink), txt(x + 59, y + 62, `№ ${n}`, 24, C.ink),
    ...(torn ? [path(`M${x + 118} ${y}l-5 9l6 9l-7 10l7 9l-6 10l6 9l-5 9l4 9`, C.red, 3)] : [rect(x + 118, y, 34, 74, C.paper), line(x + 118, y, x + 118, y + 74, C.metal, 2, { dash: "4 4" }), txt(x + 135, y + 43, n, 14, C.ink)]),
  ];
};

export const s05: Scene<A5, B5> = {
  id: "s05", chapter: 2, title: t`Мёртвые деньги`, minutes: 12,
  bg: (r) => `ticket_${r}`,
  init: () => ({ A: { cur: DECK[0], pins: [], marks: [], sort: "", tape: [], sum: false, period: "" }, B: { cur: 0, marks: [], checked: false, blot: false } }),
  start(c) { c.line("A", t`В маминой коробке была папка. Копии корешков, бабушке их прислали весной восемьдесят седьмого. Имена размыло.`, "A"); c.line("B", t`Возвратная книга. Лида велела проверить возвраты, вот она.`, "B"); },
  goalA: (a) => (!same(a.marks, BAD) ? t`Отобрать спорные корешки` : !a.sum ? t`Пересчитать возвраты` : t`Понять, за какой срок эти деньги`),
  goalB: (b) => (!b.checked ? t`Отметить возвраты, которых не могло быть` : t`Найти, кому ушли деньги`),
  zonesA: () => [zone("stubs", t`Папка с корешками`, 34, 76, 26, 18), zone("memo", t`Памятка контролёра`, 60, 72, 14, 14), zone("calc", t`Счётная машинка`, 84, 76, 18, 18)],
  zonesB: () => [zone("book", t`Возвратная книга`, 34, 76, 26, 18), zone("rule", t`Правило на стене`, 85, 40, 18, 22), zone("blot", t`Промокашка`, 62, 76, 18, 14)],
  panelA(z, a) {
    if (z === "memo") return [paper(t`Памятка. Край отрывают на борту.`)];
    if (z === "calc") return [
      text(t`Механическая, с ручкой. Суммы возвратов знает только книга у мамы.`),
      draw(90, t`Лента машинки: ${a.tape.join(" + ") || "0"}`, [rect(20, 5, 320, 80, C.paper), txt(330, 36, a.tape.join(" + ") || "0", 22, C.ink, "end"), txt(330, 72, a.sum ? `= ${a.tape.reduce((x, y) => x + y, 0)}` : "", 26, C.red, "end")]),
      btns([2, 3, 4, 5, 6, 7].map((n) => btn(`add:${n}`, `+ ${n}`))), btns([btn("clear", t`Сбросить`), main("sum", t`Повернуть ручку`)]),
      ...(a.sum ? [note(t`12 рублей. За какой срок набралась эта сумма?`), btns([btn("per:season", t`За сезон`, a.period === "season"), btn("per:night", t`За один вечер`, a.period === "night")])] : []),
      ...(a.period === "season" ? [draw(150, t`96 пронумерованных контрольных листов`, Array.from({ length: 96 }, (_, i) => txt(16 + (i % 16) * 21.8, 20 + Math.floor(i / 16) * 24, i + 1, 12, C.fog))), text(t`В папке опись: контрольных листов за сезон 96, и суммы на всех разные. Двенадцать рублей только на одном.`, "warn")] : []),
      ...(a.period === "night" ? [text(t`Верно. Один лист, один вечер. А листов в описи 96.`)] : []),
    ];
    const list = [...DECK];
    if (a.sort === "pier") list.sort((x, y) => title5(x).localeCompare(title5(y)));
    if (a.sort === "num") list.sort((x, y) => row(x)[2].localeCompare(row(y)[2]));
    return [
      draw(94, t`Корешок ${title5(a.cur)}, край ${row(a.cur)[4] ? t`оторван` : t`цел`}`, ticket(100, 10, a.cur)),
      text(row(a.cur)[4] ? t`Отрывной край оторван.` : t`Отрывной край цел.`),
      btns(list.map((id) => btn(`cur:${id}`, title5(id) + (a.marks.includes(id) ? " ✓" : ""), a.cur === id)), t`Под лупой один корешок`),
      btns([btn("mark", a.marks.includes(a.cur) ? t`Стереть обводку` : t`Обвести карандашом`), btn("pin", t`Приколоть для сравнения`), btn("sort:pier", t`По пристани`, a.sort === "pier"), btn("sort:num", t`По номеру`, a.sort === "num")]),
      ...(a.pins.length ? [draw(94, t`Приколоты: ${a.pins.map(title5).join(", ")}`, a.pins.flatMap((id, i) => ticket(10 + i * 182, 10, id)))] : []),
      note(t`Обведено: ${a.marks.map(title5).join(", ") || t`ничего`}`),
    ];
  },
  panelB(z, b) {
    if (z === "rule") return [paper(t`Возврат возможен только при целом билете.`)];
    if (z === "blot") return !b.checked ? [text(t`Промокашка приклеилась к последней странице. Сначала разберитесь с книгой.`)]
      : b.blot ? [paper(t`Квитанция\n\n12 руб. передано заведующему на образец подписи.\n\nПодпись: А. Климов`), text(t`Это контрольная страница за один вечер.`)] : [text(t`Под промокашкой что-то есть.`), btns([main("lift", t`Поднять промокашку`)])];
    const r = ROWS[b.cur];
    return [
      draw(110, t`Строка книги: ${title5(r[0])}, ${r[3]} рублей`, [rect(10, 5, 340, 100, C.paper), icon(pier(r[1]).s, 22, 28, 44, C.metal), txt(130, 48, title5(r[0]), 24, C.ink), txt(270, 48, t`${r[3]} руб.`, 24, C.ink), txt(180, 88, t`возвращено в кассе`, 16, C.metal), ...(b.marks.includes(r[0]) ? [path("M30 92L330 20", C.red, 4)] : [])]),
      btns([btn("prev", t`Предыдущая`), btn("nextrow", t`Следующая`), btn("mark", b.marks.includes(r[0]) ? t`Стереть пометку` : t`Оспорить`)]),
      note(t`Строка ${b.cur + 1} из 6. Оспорено: ${b.marks.map(title5).join(", ") || t`ничего`}`), btns([!b.checked && main("check", t`Сверить книгу`)]),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "cur") a.cur = v;
    if (k === "mark") a.marks = toggle(a.marks, a.cur);
    if (k === "pin") a.pins = a.pins.includes(a.cur) ? a.pins.filter((x) => x !== a.cur) : [...a.pins, a.cur].slice(-2);
    if (k === "sort") a.sort = a.sort === v ? "" : (v as "pier" | "num");
    if (k === "add" && a.tape.length < 8 && !a.sum) { a.tape.push(+v); c.fx("click"); }
    if (k === "clear") { a.tape = []; a.sum = false; a.period = ""; }
    if (k === "sum") {
      if (same(a.marks, BAD) && [...a.tape].sort().join() === "3,4,5") { a.sum = true; c.fx("clank"); } else c.toast(t`Машинка печатает: «Сверьте пристань и край». Суммы остались на ленте.`);
    }
    if (k === "per") {
      a.period = v as "season" | "night";
      if (v === "night") c.note("refund", t`Возвраты за уехавших`, t`Одни и те же пассажиры и уплыли, и получили деньги. 12 рублей за один вечер, а контрольных листов за сезон 96.`, "obj_ticket");
    }
  },
  actB(act, b, c) {
    if (act === "prev") b.cur = (b.cur + 5) % 6;
    if (act === "nextrow") b.cur = (b.cur + 1) % 6;
    if (act === "mark") b.marks = toggle(b.marks, ROWS[b.cur][0]);
    if (act === "check") { if (same(b.marks, BAD)) { b.checked = true; c.fx("stamp"); c.toast(t`Сошлось. Под промокашкой что-то хрустнуло.`); } else c.toast(t`Не сходится. Номер без пристани ничего не значит: билет 17 в книге не один.`); }
    if (act === "lift") { b.blot = true; c.fx("paper"); c.note("receipt12", t`Квитанция на 12 рублей`, t`Одни и те же пассажиры и уплыли, и получили деньги. 12 рублей передано заведующему на образец подписи.`, "obj_paper"); c.speak(t`Тут квитанция. «Передано заведующему». Это же Климов.`); }
  },
  done: (a, b) => a.sum && a.period === "night" && b.blot,
  onDone(c) { c.line("A", t`Люди уплыли, а деньги им вернули. Кто мог подойти к кассе?`); },
  solve(a, b, ca, cb) {
    Object.assign(a, { marks: [...BAD], tape: [4, 5, 3], sum: true, period: "night" }); Object.assign(b, { marks: [...BAD], checked: true, blot: true });
    for (const c of [ca, cb]) c.note("refund", t`Возвраты за уехавших`, t`Одни и те же пассажиры и уплыли, и получили деньги. 12 рублей за один вечер передано заведующему.`, "obj_ticket");
  },
  hints: [t`Как отличить пассажира от того, кто сдал билет?`, t`Сверьте оба билета 17.`, t`Порт 17, Плёс 31, Бор 42. Всего 4 + 5 + 3 = 12, за один вечер. Вере поднять промокашку.`],
  solution: t`Край отрывают на борту, значит, Порт 17, Плёс 31 и Бор 42 уплыли. Возврат по ним на 12 рублей фиктивный.`,
};

// ---------------------------------------------------------------- 06
const M = (h: number, m: number) => h * 60 + m;
const PEOPLE = { klimov: { n: t`Климов, заведующий`, q: t`Без десяти десять. Я с дочкой перед объективом.` }, yudin: { n: t`Юдин, механик`, q: t`В момент звонка я отвечал с буксира.` }, zoya: { n: t`Зоя, дежурная`, q: t`Записывала звонок с кассы.` } };
type A6 = { st: Record<string, string>; at: number; ok: boolean; ghost: number };
type B6 = { off: number; ptr: number; fixed: boolean; journal: boolean };

export const s06: Scene<A6, B6> = {
  id: "s06", chapter: 2, title: t`Восемь потерянных минут`, minutes: 11,
  bg: (r) => `ticket_${r}`,
  init: () => ({ A: { st: {}, at: M(21, 50), ok: false, ghost: 0 }, B: { off: 0, ptr: M(21, 40), fixed: false, journal: false } }),
  start(c) { c.line("A", t`В протоколе три показания. И у всех троих алиби на один и тот же звонок.`, "A"); c.line("B", t`Радиоточка сама пишет гудки на ленту. Она не врёт, ей незачем.`, "B"); },
  goalA: (a) => (a.ok ? t`Осмотреть снимок Климова` : t`Проверить три показания по времени`),
  goalB: (b) => (!b.fixed ? t`Найти, на сколько врут вокзальные часы` : !b.journal ? t`Обыскать ящик` : t`Передать данные с лент`),
  zonesA: () => [zone("prot", t`Протокол, три показания`, 34, 76, 26, 18), zone("horns", t`Фотографии с гудками`, 11, 20, 13, 24), zone("photo", t`Снимок Климова с дочкой`, 62, 76, 20, 16), zone("window", t`Тёмное стекло`, 91, 42, 14, 40)],
  zonesB: (b) => [zone("radio", t`Речное радио`, 20, 76, 18, 18), zone("disc", t`Диск синхронизации`, 11, 20, 13, 24), zone("tapes", t`Бумажные ленты`, 50, 76, 24, 16), ...(b.fixed ? [zone("drawer", t`Ящик под стойкой`, 80, 80, 18, 16)] : [])],
  panelA(z, a) {
    if (z === "horns") return [text(t`Две фотографии с причала. На обеих пар из трубы и вокзальные часы.`), draw(150, t`Первый гудок 21:38, второй гудок 21:48 по вокзальным часам`, [38, 48].flatMap((m, i) => clock(95 + i * 170, 68, 52, M(21, m)).concat(txt(95 + i * 170, 144, t`гудок ${i + 1}: 21:${m}`, 16)))), note(t`Часы на фотографиях вокзальные.`)];
    if (z === "prot") return [
      ...Object.entries(PEOPLE).flatMap(([id, p]) => [paper(`${p.n}\n«${p.q}»`), btns([btn(`st:${id}:check`, t`проверить`, a.st[id] === "check"), btn(`st:${id}:ok`, t`подтверждено`, a.st[id] === "ok")])]),
      paper(t`Девочка: «Папа был со мной. Потом я заснула на скамье».`), btns([!a.ok && main("verify", t`Сверить с временем звонка`)]), note(t`Звонок в диспетчерскую был в 21:50. Диспетчерская живёт по радиовремени.`),
    ];
    if (z === "photo") return [
      draw(270, t`Три кадра: мужчина с девочкой. Под третьим полоска клея`, [img("photo_alibi_top", 0, 0, 360, 270, { fit: "cover" }), ...(a.ok ? [rect(40, 252, 280, 14, C.lamp, { op: 0.7 })] : [])]),
      draw(90, t`Шкала времени, снимок стоит на ${hhmm(a.at)}`, [line(20, 50, 340, 50, C.fog, 3), ...[36, 42, 48, 54].flatMap((m) => [line(20 + ((m - 36) / 18) * 320, 42, 20 + ((m - 36) / 18) * 320, 58, C.fog), txt(Math.min(322, Math.max(38, 20 + ((m - 36) / 18) * 320)), 82, `21:${m}`, 14)]), circ(20 + ((a.at - M(21, 36)) / 18) * 320, 50, 11, C.lamp)]),
      dial("at", t`Настоящее время съёмки`, a.at, M(21, 36), M(21, 54), Array.from({ length: 19 }, (_, i) => hhmm(M(21, 36) + i))),
      text(t`Вокзальные часы в кадре показывают 21:50. Кабина делает четыре кадра: на 0, 4, 8 и 12 секунде. Здесь приклеены три.`), ...(a.ok ? [text(t`Снизу свежая полоска клея. Четвёртый кадр отрезали.`, "warn")] : []),
    ];
    return a.ghost === 1 ? [draw(260, t`В стекле стоит тёмная фигура в плаще`, [rect(0, 0, 360, 260, "#0c1214"), img("obj_coat", 80, 0, 200, 260, { fit: "contain", op: 0.75 })]), text(t`В стекле кто-то стоит. Внизу на плаще белая точка.`), btns([btn("touch", t`Коснуться стекла`)])]
      : [text(a.ghost === 2 ? t`Холодно. За стеклом только собственная рука.` : t`Тёмное стекло, в нём отражается зал.`)];
  },
  panelB(z, b) {
    if (z === "radio") return [paper(t`Автозапись речного радио\n\n21:30:00  гудок\n21:40:00  гудок\n\nВремя московское, по сигналу.`), text(t`В динамике шорох, потом два далёких гудка.`), btns([btn("play", t`Прослушать гудки`)])];
    if (z === "disc") return [
      text(t`Два кольца. Внутреннее показывает радиовремя, внешнее вокзальное. На внутреннем отмечены гудки 21:30 и 21:40. Что было на вокзальных часах в те же секунды, знает только свидетель.`),
      draw(250, t`Диск: внутри ${hhmm(M(21, 30))} против ${hhmm(M(21, 30) + b.off)}, ${hhmm(M(21, 40))} против ${hhmm(M(21, 40) + b.off)}`, disc(b.off)),
      dial("off", t`Внешнее кольцо, минут вперёд`, b.off, 0, 12),
      dial("ptr", t`Указатель на внешнем кольце`, b.ptr, M(21, 40), M(21, 55), Array.from({ length: 16 }, (_, i) => hhmm(M(21, 40) + i))),
      note(t`Указатель: вокзальные ${hhmm(b.ptr)}, внутри ${hhmm(b.ptr - b.off)}.`), btns([!b.fixed && main("fix", t`Закрепить кольца и указатель`)]),
    ];
    if (z === "tapes") return [paper(t`Лента 1. Буксир, ответ Юдина\n21:49-21:53`), paper(t`Лента 2. Зоя, непрерывная запись диспетчерской\n21:48-21:54`), note(t`Обе ленты идут по радиовремени.`)];
    return [b.journal ? paper(t`Журнал «Брак и обрезки»\n\n12 октября. Автомат, 4 обрезка. Сдано: сушильная.`) : text(t`В ящике журнал в клеёнчатой обложке.`), btns([!b.journal && main("take", t`Взять журнал`)])];
  },
  actA(act, a, _b, c) {
    const [k, v, w] = act.split(":");
    if (act === "open:window" && a.ghost === 0) { a.ghost = 1; c.fx("drone"); }
    if (k === "touch") a.ghost = 2;
    if (k === "st") a.st[v] = w;
    if (k === "at") a.at = +v;
    if (k === "verify") {
      if (a.at === M(21, 50)) return c.toast(t`Снимок стоит на времени из кадра. Но часы в кадре вокзальные, а ленты писало радио.`);
      if (a.at !== M(21, 42)) return c.toast(t`Это время ничем не подтверждено. Сверьте с мамой оба гудка.`);
      if (Object.keys(a.st).length < 3) return c.toast(t`Отмечены не все показания.`);
      if (a.st.yudin !== "ok" || a.st.zoya !== "ok") return c.toast(t`Про двоих есть ленты, и на них во время звонка слышны их голоса. Спросите, что там за время.`);
      if (a.st.klimov !== "check") return c.toast(t`Снимок сделан раньше звонка. Это ещё алиби?`);
      a.ok = true; c.fx("stamp"); c.note("alibi", t`Восемь минут`, t`Вокзальные часы спешат на восемь минут. Снимок Климова сделан в 21:42, а не в 21:50. Четвёртый кадр отрезан.`, "photo_alibi_top");
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "off") { b.off = +v; b.fixed = false; c.fx("click"); }
    if (k === "ptr") { b.ptr = +v; b.fixed = false; }
    if (k === "play") c.fx("horn");
    if (k === "fix") {
      if (b.off !== 8) c.toast(t`Отметки гудков не совпали. Нужны обе: одна может быть случайностью.`);
      else if (b.ptr !== M(21, 50)) c.toast(t`Кольца сошлись. Теперь поставьте указатель на время, которое видно на часах в снимке Климова. Снимок у Ани.`);
      else { b.fixed = true; c.fx("clank"); c.toast(t`Вокзальные 21:50 - это 21:42 по радио. Под стойкой открылся ящик.`); }
    }
    if (k === "take") { b.journal = true; c.give("journal"); c.note("journal", t`Журнал брака`, t`«Автомат, 4 обрезка. Сдано: сушильная». Обрезок четвёртого кадра надо искать там.`, "obj_paper"); c.speak(t`Обрезки от автомата сдают в сушильную. Если кадр резали, остальное там.`); }
  },
  done: (a, b) => a.ok && b.journal,
  solve(a, b, ca, cb) {
    Object.assign(a, { st: { klimov: "check", yudin: "ok", zoya: "ok" }, at: M(21, 42), ok: true }); Object.assign(b, { off: 8, ptr: M(21, 50), fixed: true, journal: true }); cb.give("journal");
    ca.note("alibi", t`Восемь минут`, t`Вокзальные часы спешат на восемь минут. Снимок Климова сделан в 21:42, а не в 21:50. Четвёртый кадр отрезан.`, "photo_alibi_top");
    cb.note("journal", t`Журнал брака`, t`«Автомат, 4 обрезка. Сдано: сушильная».`, "obj_paper");
  },
  hints: [t`Сравните гудки.`, t`Вокзал спешит.`, t`Вычтите 8 минут: кольцо на 8, указатель на 21:50, снимок на 21:42. Проверить Климова, двое других заняты во время звонка. Вере взять журнал из ящика.`],
  solution: t`Гудки 21:30 и 21:40 по радио вокзал показал как 21:38 и 21:48. Значит, снимок сделан в 21:42, и алиби на звонок нет.`,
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
