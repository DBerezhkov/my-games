import { t } from "../../../content/i18n.ts";
import { SIGNS } from "../../../content/letters.ts";
import type { Shape } from "../../../shared/view.ts";
import { zone, type Ctx, type Scene } from "../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hit, icon, img, line, main, note, paper, rect, rest, say, share, shuffled, text, txt } from "../ui.ts";
import { voice } from "../voice.ts";

// ---------------------------------------------------------------- 07
const FINE = { f: 4, l: 2 } as const;
type Par = { f: number; l: number };
const marks7 = (n: number): Shape[] => Array.from({ length: n }, (_, i) => line(24 + i * 18, 122, 24 + i * 18, 140, C.lamp, 5));
const part7 = (k: keyof Par, p: Par): Shape[] => {
  const d = p[k] - FINE[k], n = Math.abs(d), base = [rect(0, 0, 170, 148, C.dark, { rx: 3 }), rect(8, 8, 154, 104, C.paper)];
  if (k === "f") return [...base, txt(85, 74, t`А. Климов`, 28, C.ink), ...(d < 0 ? [txt(85 + n * 5, 74 + n * 3, t`А. Климов`, 28, C.ink, "middle", { op: 0.45 })] : d > 0 ? Array.from({ length: 24 + n * 20 }, (_, i) => circ(14 + ((i * 37) % 142), 14 + ((i * 53) % 92), 2.2, C.ink, { op: 0.6 })) : []), ...marks7(n)];
  return [...base, ...["17", "31", "42"].map((s, i) => txt(35 + i * 50, 72, s, 26, C.ink, "middle", { op: d < 0 ? Math.max(0.08, 0.5 - n * 0.2) : 1 })), ...(d > 0 ? [rect(8, 8, 154, 104, "#0b0b0b", { op: Math.min(0.9, 0.3 + n * 0.17) })] : []), ...marks7(n)];
};
const tell7 = (k: keyof Par, p: Par) => {
  const d = p[k] - FINE[k], n = Math.abs(d);
  if (!d) return k === "f" ? t`Подпись чёткая, трогать не надо.` : t`Номера видны, бумага чистая.`;
  return k === "f" ? (d < 0 ? t`Подпись двоится, штрихов: ${n}` : t`Подпись рассыпалась в зерно, штрихов: ${n}`) : d > 0 ? t`Поле тёмное, штрихов: ${n}` : t`Номера почти белые, штрихов: ${n}`;
};
const SHELF = ["bird", "house", "river"];
const MAT: Record<string, string> = { env: t`Бумажный конверт`, frame: t`Стеклянная рамка без задней стенки`, tin: t`Жестяная коробка` };
const fate = (m: string, s: string) => s === "river" ? t`Нижний отсек. Ил залил всё, негатив слипся в бурый ком.` : s === "house" ? t`Средний отсек просверлен насквозь. Посередине негатива дыра.` : m === "env" ? t`Верхний отсек. Мыши сгрызли и конверт, и плёнку.` : m === "frame" ? t`Верхний отсек. Стекло цело, но сзади открыто: мыши добрались до плёнки.` : "";
type A7 = { seen: number; lamp: boolean; bread: boolean };
type B7 = Par & { proof: Par | null; big: boolean; mat: string; sec: string; put: { m: string; s: string; v: number } | null };
const whole = (b: Readonly<B7>) => !!b.put && b.put.m === "tin" && b.put.s === "bird";
const noteLists = (c: Ctx) => c.note("sheet", t`Ведомость с подписью`, t`Возвраты по билетам Порт 17, Плёс 31, Бор 42. Внизу подпись «А. Климов».`, "obj_paper");
const noteBread = (c: Ctx) => c.note("bread", t`Жестянка для Сёмги`, t`Двадцать лет под птицей. Внутри целый негатив и записка: «Купи по дороге хлеба».`, "obj_tin");

export const s07: Scene<A7, B7> = {
  id: "s07", chapter: 3, title: t`Выше воды`, minutes: 8, water: 1, linger: true,
  bg: (r) => `dry_${r}`,
  init: () => ({ A: { seen: 0, lamp: false, bread: false }, B: { f: 2, l: 5, proof: null, big: false, mat: "", sec: "", put: null } }),
  start(c) { c.line("B", t`Свет выбило, остался один красный. Мелкое на мокрой пробе сливается, росчерк от номера не отличу. Глянь ты, у тебя она уже высохла.`); },
  goalA: (a, b, l) => (!b.proof ? t`Дождаться пробы в старой рамке` : !b.big ? t`Рассказать, что не так на пробе` : !b.put ? t`Подсказать, где вещь переживёт двадцать лет` : a.seen !== b.put.v || !whole(b) ? t`Проверить тайник` : !a.lamp ? t`Посмотреть негатив на свет` : !a.bread ? t`Ответить про хлеб` : l.said("happyA") ? t`Идти дальше` : t`Можно ещё немного посидеть`),
  goalB: (b, l) => (!b.big ? t`Подобрать фокус и свет по словам Ани` : !b.put ? t`Спрятать негатив на двадцать лет` : !l.said("safe") ? t`Узнать у Ани, всё ли цело` : t`Отнести ведомость Зое на пост`),
  zonesA: (a) => [zone("frame", t`Старая рамка под стеклом`, 52, 73, 42, 14), zone("act", t`Акт на стене`, 10, 36, 15, 40), zone("hatch", t`Старый шкафчик в стене`, 84, 56, 10, 20), ...(a.bread ? [zone("grille", t`Трубка`, 95, 50, 9, 50)] : [])],
  zonesB: (b, l) => [zone("enl", t`Увеличитель`, 53, 46, 20, 44), ...(b.big ? [zone("hatch", t`Три отсека в стене`, 84, 56, 10, 20)] : []), ...(l.said("bread") ? [zone("grille", t`Трубка`, 9, 45, 16, 34)] : [])],
  panelA(z, a, b, l) {
    if (z === "frame") return !b.proof ? [text(t`Пустая рамка под стеклом. Лупа лежит рядом.`)] : [
      draw(160, t`Проба под лупой: ${tell7("f", b.proof)} ${tell7("l", b.proof)}`, [grp(part7("f", b.proof), { x: 6, y: 4 }), grp(part7("l", b.proof), { x: 184, y: 4 })]),
      note(t`Слева подпись. ${tell7("f", b.proof)}`), note(t`Справа номера. ${tell7("l", b.proof)}`), text(t`Жёлтые штрихи под пробой показывают, сколько не хватает до чистой линии.`), share(`${tell7("f", b.proof)} / ${tell7("l", b.proof)}`)];
    if (z === "act") return [paper(t`Акт осмотра, 1994 год. Стенной шкафчик фотолаборатории.\n\nВнизу ил до самой крышки.\nСередина просверлена насквозь под крепёж.\nНаверху мыши. Уцелела только жесть.`), share(t`Внизу ил, середина просверлена, наверху мыши, цела только жесть`)];
    if (z === "grille") return [text(t`Слышно, как у неё капает вода.`), btns([!l.said("q1") && say("opt:q1", t`«Посидим ещё немного?»`), l.said("happyQ") && !l.said("happyA") && say("opt:a1", t`«Сейчас да»`), l.said("happyA") && !l.said("q2") && say("opt:q2", t`«Мам, а ты меня сейчас узнала бы?»`)])];
    if (!b.put) return [text(t`Дверцы давно нет. Три отсека друг над другом, все пустые.`)];
    if (a.seen !== b.put.v) return [text(t`Минуту назад тут было пусто. А теперь в глубине что-то лежит, и пыль на нём старая.`), btns([main("see", t`Достать`)])];
    if (!whole(b)) return [text(fate(b.put.m, b.put.s), "warn"), text(t`Расскажите маме. Она ещё может перепрятать.`), share(fate(b.put.m, b.put.s))];
    return [
      draw(150, t`Жестяная коробка. На крышке: Для Сёмги`, [img("obj_tin", 105, 0, 150, 150, { fit: "contain" }), txt(180, 84, t`Для Сёмги`, 16, C.paper)]),
      ...(a.lamp ? [draw(90, t`Негатив на просвет: 17, 31, 42 и подпись`, [rect(10, 5, 340, 80, "#d9cfae"), ...["17", "31", "42"].map((s, i) => txt(60 + i * 60, 54, s, 28, C.ink)), txt(275, 54, t`А. Климов`, 20, C.ink)]), paper(t`Купи по дороге хлеба.`),
        btns([!a.bread && say("buy", t`«Куплю»`), !a.bread && say("self", t`«Мам, я уже двадцать лет сама покупаю хлеб»`)])]
        : [text(t`Ржавчина только снаружи. Внутри негатив и сложенная записка.`), btns([main("lamp", t`Поднести негатив к лампе`)])]),
    ];
  },
  panelB(z, b, l) {
    if (z === "grille") return [text(t`Пара минут у нас есть.`), btns([l.said("q1") && !l.said("happyQ") && say("opt:ask", t`«Ты счастлива?»`), l.said("q2") && !l.said("look") && say("opt:look", t`«Ты бы сперва дай на тебя посмотреть»`)])];
    if (z === "hatch") return [
      draw(174, t`Три отсека: сверху птица, посередине дом, внизу река`, SHELF.flatMap((s, i) => [rect(60, 4 + i * 56, 240, 52, b.sec === s ? C.lamp : C.metal), icon(s, 76, 12 + i * 56, 36), txt(200, 36 + i * 56, SIGNS[s], 17), hit(`sec:${s}`, t`Отсек со знаком: ${SIGNS[s]}`, 60, 4 + i * 56, 240, 52, b.sec === s)])),
      btns(Object.entries(MAT).map(([k, v]) => btn(`mat:${k}`, v, b.mat === k)), t`Во что положить`),
      ...(b.put ? [note(t`Сейчас негатив лежит здесь: ${SIGNS[b.put.s]}. ${MAT[b.put.m]}.`)] : []),
      btns([!!b.mat && !!b.sec && main("hide", b.put ? t`Перепрятать` : t`Спрятать негатив`)]),
    ];
    return b.big ? [draw(150, t`Чистый отпечаток: три номера и подпись`, [rect(30, 5, 300, 140, C.paper), ...["17", "31", "42"].map((s, i) => txt(90 + i * 90, 60, s, 32, C.ink)), txt(180, 118, t`А. Климов`, 26, C.ink)]), text(t`Копия для Зои готова.`)] : [
      draw(100, t`Красный свет, на столе неясное пятно`, [rect(0, 0, 360, 100, "#220a0a"), circ(180, 50, 42, C.red, { op: 0.5 }), rect(130, 26, 100, 48, "#3a1414")]),
      note(t`Двоится: прибавить фокус. Рассыпалось в зерно: убавить.\nТёмное поле: убавить свет. Бледное: прибавить.\nОдин штрих на пробе, одно деление.`),
      dial("f", t`Фокус`, b.f, 0, 7), dial("l", t`Свет`, b.l, 0, 7),
      btns([btn("proof", t`Оставить пробу в рамке`), !!b.proof && main("big", t`Печатать начисто`)]),
    ];
  },
  actA(act, a, b, c) {
    const [k] = act.split(":");
    if (k === "see") { a.seen = b.put!.v; a.lamp = false; c.fx("clank"); }
    if (k === "lamp") { a.lamp = true; noteBread(c); c.speak(t`Целый. Вижу три номера и подпись.`, "safe"); }
    if (k === "buy" || k === "self") {
      a.bread = true; c.flag({ boughtBread: k === "buy" }); c.note("bread", t`Жестянка для Сёмги`, t`Двадцать лет под птицей. Внутри целый негатив и записка: «Купи по дороге хлеба».`, "obj_tin"); c.give("negative");
      if (k === "buy") c.speak(t`Тут записка. «Купи по дороге хлеба». Куплю.`, "bread");
      else { c.speak(t`Мам, я уже двадцать лет сама покупаю хлеб.`, "bread"); c.line("B", t`Знаю. Я всё равно напишу.`); }
      c.line("A", t`А знаешь, что я про тебя помнила? Ты молоко к щеке прикладывала.`); c.line("B", t`Бутылку? Ну да. Проверяла, холодное ли.`); c.line("A", t`А голос у меня сейчас первый раз.`);
    }
    if (act === "opt:q1") c.speak(t`Посидим ещё немного?`, "q1");
    if (act === "opt:a1") c.speak(t`Сейчас да.`, "happyA");
    if (act === "opt:q2") c.speak(t`Мам, а ты меня сейчас узнала бы?`, "q2");
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "f" || k === "l") b[k] = +v;
    if (k === "proof") { b.proof = { f: b.f, l: b.l }; c.fx("paper"); c.toast(t`Проба в рамке под стеклом. Что на ней, скажет Аня.`); }
    if (k === "big") {
      if (b.f === FINE.f && b.l === FINE.l) { b.big = true; b.proof = { f: b.f, l: b.l }; c.fx("flash"); c.give("lists"); noteLists(c); c.toast(t`Чисто. Копию отнесу Зое, а негатив пусть полежит здесь, повыше.`); }
      else c.miss(t`Лист вышел испорченным. Пусть Аня посмотрит последнюю пробу.`);
    }
    if (k === "sec") b.sec = v;
    if (k === "mat") b.mat = v;
    if (k === "hide") { b.put = { m: b.mat, s: b.sec, v: (b.put?.v ?? 0) + 1 }; c.fx("clank"); c.toast(t`Записку сунула туда же, по привычке. Что там через двадцать лет, скажет Аня.`); }
    if (act === "opt:ask") c.speak(t`Ты счастлива?`, "happyQ");
    if (act === "opt:look") c.speak(t`Ты бы сперва дай на тебя посмотреть.`, "look");
  },
  done: (a, b) => b.big && whole(b) && a.seen === b.put!.v && a.lamp && a.bread,
  solve(a, b, ca, cb) {
    Object.assign(b, { f: 4, l: 2, proof: { f: 4, l: 2 }, big: true, mat: "tin", sec: "bird" }); if (!whole(b)) b.put = { m: "tin", s: "bird", v: (b.put?.v ?? 0) + 1 };
    Object.assign(a, { seen: b.put!.v, lamp: true }); cb.give("lists"); noteLists(cb); ca.give("negative"); noteBread(ca); if (!a.bread) ca.show("hatch");
  },
  hints: (a, b) => [t`Одна видит пробу, другая знает поправки.`, t`Считайте штрихи. Для тайника важны и высота, и материал.`, rest([b.big, t`Вера: фокус 4, свет 2, оставить пробу, напечатать начисто.`], [whole(b), t`Вера: спрятать негатив в жестяную коробку, отсек с птицей.`], [a.lamp, t`Аня: достать коробку из шкафчика и поднести негатив к лампе.`], [a.bread, t`Аня: ответить про хлеб.`])],
  solution: t`Фокус 4, свет 2. Негатив пережил двадцать лет в жести, в верхнем отсеке.`,
};

// ---------------------------------------------------------------- 08
/** Интервалы ленты: метка на слух, чей голос, слова. */
export const TAPE8: Record<string, { mark: string; who: "zoya" | "lida" | "klimov"; name: string; say: string; icon: string }> = {
  bell: { mark: t`Колокольчик линии`, who: "zoya", name: t`Зоя`, say: t`Диспетчерская. Двадцать один пятьдесят.`, icon: "bell" },
  cup: { mark: t`Звон чашки`, who: "lida", name: t`Лида`, say: t`Зой, это я. Он опять вернул за тех, кто уехал.`, icon: "cup" },
  steps: { mark: t`Шаги`, who: "zoya", name: t`Зоя`, say: t`Тише. Кто там у тебя?`, icon: "steps" },
  door: { mark: t`Скрип двери`, who: "lida", name: t`Лида`, say: t`Аркадий Павлович, я копии уже...`, icon: "door" },
  keys: { mark: t`Связка ключей`, who: "klimov", name: t`Мужской голос`, say: t`Где она печатала? Пойдём. Покажешь.`, icon: "keys" },
  horn: { mark: t`Два коротких гудка и один длинный`, who: "zoya", name: t`Зоя`, say: t`Лид? Лида!`, icon: "horn" },
};
const LINES: Record<string, { t: string; i: string }> = { gang: { t: t`Значок: сапог`, i: "boot" }, mail: { t: t`Значок: конверт`, i: "letter" }, bag: { t: t`Значок: ключ`, i: "key" } };
type A8 = { put: string[]; ok: boolean };
type B8 = { open: boolean; heard: string[]; cur: string; who: boolean; line: string; knocks: number; called: boolean; safe: boolean };
const noteTape = (c: Ctx) => c.note("voice", t`Дежурная запись`, t`21:50. Лида звонит Зое. Входит Климов: «Где она печатала? Пойдём. Покажешь». Следом два коротких гудка и длинный: пошла почтовая тележка.`, "obj_reel");
const safeTalk = (c: Ctx) => { c.line("B", c.flags.toldTruth ? t`Я помню, где нас нашли. Поэтому ты меня и поведёшь.` : t`Слышала? Сверху идут. И ты со мной.`); c.line("A", t`Тогда стой. Я сначала посмотрю, куда наступать.`); };
const DOORS = [11, 12, 13, 21, 22, 23, 31, 32, 33];
const wall8 = (cellOf: (i: number) => Shape[]) => Array.from({ length: 9 }, (_, i) => i).flatMap((i) => [rect(30 + (i % 3) * 102, 5 + Math.floor(i / 3) * 72, 96, 66, C.enamel, { stroke: C.dark }), ...cellOf(i)]);

export const s08: Scene<A8, B8> = {
  id: "s08", chapter: 3, title: t`Последний звонок`, minutes: 8, water: 1,
  bg: (r, _st, b) => `${(b as B8).open ? "radio" : "locker"}_${r}`,
  init: () => ({ A: { put: [], ok: false }, B: { open: false, heard: [], cur: "", who: false, line: "", knocks: 0, called: false, safe: false } }),
  start(c) { c.line("B", t`Зои нет. Записка: «Я к спасателям. Дежурная запись в шкафчике с китом. Не стирай конец». А у меня на дверцах одни номера.`); },
  goalA: (_a, b) => (!b.open ? t`Найти кита на плане шкафа` : b.line !== "mail" ? t`Сложить порядок звуков и понять последний сигнал` : t`Быть на связи`),
  goalB: (b) => (!b.open ? t`Открыть шкафчик с записью` : !b.who ? t`Прослушать ленту и узнать, кто вошёл` : b.line !== "mail" ? t`Включить нужную линию на пульте` : b.knocks < 2 ? t`Постучать вниз` : !b.called ? t`Вызвать спасателей` : t`Убрать улики в сухой сейф`),
  zonesA: (_a, b) => b.open ? [zone("sheet", t`Расшифровка деда`, 47, 77, 38, 18), zone("plan", t`Таблица сигналов`, 8, 64, 15, 30)] : [zone("wall", t`Шкаф с рисунками`, 50, 50, 38, 64), zone("repair", t`Запись о ремонте`, 8, 88, 15, 20)],
  zonesB: (b) => b.open ? [zone("rec", t`Магнитофон`, 50, 67, 33, 34), ...(b.heard.length ? [zone("desk", t`Пульт служебных линий`, 24, 73, 17, 26)] : []), ...(b.called ? [zone("safe", t`Высокий сухой сейф`, 8, 64, 15, 30)] : [])] : [zone("wall", t`Шкаф с номерами`, 50, 52, 38, 62), zone("note", t`Записка Зои`, 91, 45, 17, 44)],
  panelA(z, a, b) {
    if (z === "wall") return [draw(226, t`Девять дверец с рисунками. Кит в верхнем ряду слева`, wall8((i) => [icon(["whale", "sun", "cat", "umbrella", "fir", "cup", "boot", "apple", "gull"][i], 58 + (i % 3) * 102, 18 + Math.floor(i / 3) * 72, 40)])), text(t`Рисунки на фасады перенесли при ремонте. Кит вверху слева.`), share(t`Кит в верхнем ряду, слева`)];
    if (z === "repair") return [paper(t`Ремонт, 1988 год. Верхний и нижний ряды поменяли местами. Внутри ряда двери не перевешивали.`), share(t`Верхний и нижний ряды потом поменяли местами`)];
    if (z === "plan") return [paper(t`Сигналы вокзала.\n\nОдин длинный: пассажирский трап.\nДва коротких и длинный: ход почтовой тележки.\nТри коротких: багажный подъёмник.`), share(t`Два коротких и длинный: ход почтовой тележки`)];
    const free = shuffled(["door", "keys", "horn"], 5);
    return [
      paper(t`Дедова рука: «Дали послушать начало. Колокольчик. Чашка. Шаги. Дальше вода съела. Так и не узнал, кто вошёл».`),
      draw(84, t`Порядок звуков: колокольчик, чашка, шаги, ${a.put.map((k) => TAPE8[k].mark).join(", ") || t`дальше пусто`}`, [...["bell", "cup", "steps", ...a.put].flatMap((k, i) => [rect(6 + i * 59, 12, 54, 60, i < 3 ? C.paper : C.lamp), icon(TAPE8[k].icon, 15 + i * 59, 24, 36, C.ink)]), ...[3, 4, 5].slice(a.put.length).map((i) => rect(6 + i * 59, 12, 54, 60, undefined, { stroke: C.fog, dash: "5 4" }))]),
      ...(a.ok ? [note(t`Дверь, ключи, два коротких и длинный.`)] : [text(t`Какие звуки идут дальше, слышит только мама. Расставьте их по её словам.`), btns(free.filter((k) => !a.put.includes(k)).map((k) => btn(`put:${k}`, TAPE8[k].mark, undefined, TAPE8[k].icon))), btns([a.put.length > 0 && btn("wipe", t`Убрать`), a.put.length === 3 && main("check", t`Проверить порядок`)])]),
      ...(b.who ? [note(t`Голос узнала мама: Климов.`)] : []),
    ];
  },
  panelB(z, b) {
    if (z === "note") return [paper(t`Я к спасателям. Дежурная запись в шкафчике с китом. Не стирай конец. Зоя`), text(t`Кита рисовали внутри дверцы, давно. Снаружи его не видно.`)];
    if (z === "wall") return [draw(226, t`Девять дверец: верхний ряд 11, 12, 13; средний 21, 22, 23; нижний 31, 32, 33`, wall8((i) => [txt(78 + (i % 3) * 102, 48 + Math.floor(i / 3) * 72, DOORS[i], 26), hit(`door:${DOORS[i]}`, t`Дверца ${DOORS[i]}`, 30 + (i % 3) * 102, 5 + Math.floor(i / 3) * 72, 96, 66)])), text(t`Первая цифра: ряд сверху. Вторая: место слева.`)];
    if (z === "rec") return [
      text(t`Лента цела. Перемотку заело, слушать можно только кусками, по меткам на диске.`),
      btns(shuffled(Object.keys(TAPE8), 11).map((k) => btn(`play:${k}`, TAPE8[k].mark, b.cur === k, TAPE8[k].icon))),
      ...(b.cur ? [paper(`${TAPE8[b.cur].mark}.\n${TAPE8[b.cur].name}: «${TAPE8[b.cur].say}»`), share(`${TAPE8[b.cur].mark}: «${TAPE8[b.cur].say}»`)] : []),
      btns([b.heard.includes("keys") && !b.who && say("who", t`«Это Климов»`)]), ...(b.heard.length > 3 ? [btns([btn("all", t`Прослушать всё подряд`)])] : []),
    ];
    if (z === "safe") return [text(t`Сейф под потолком, сухой. Зоя откроет его первым делом.`), btns([!b.safe && main("safe", t`Положить ленту и ведомость, сказать об этом по линии`)])];
    return [
      text(t`Три линии вниз. Подписей нет, только значки. Какой сигнал был последним и что он значит на вокзале?`),
      btns(Object.entries(LINES).map(([k, v]) => btn(`line:${k}`, v.t, b.line === k, v.i))),
      draw(80, b.line === "mail" ? t`Стрелка дрожит: линия живая` : t`Стрелка лежит на нуле`, [rect(90, 4, 180, 72, C.paper, { rx: 4 }), line(180, 70, b.line === "mail" ? 226 : 126, 22, C.red, 4), circ(180, 70, 6, C.ink)]),
      btns([b.line === "mail" && b.knocks < 2 && main("knock", b.knocks ? t`Постучать ещё раз` : t`Постучать три раза`), b.knocks >= 2 && !b.called && main("call", t`Вызвать центральную`)]),
    ];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k === "put" && a.put.length < 3) { a.put.push(v); c.fx("paper"); }
    if (k === "wipe") a.put = [];
    if (k === "check") {
      if (a.put.join() !== "door,keys,horn") { c.miss(t`Не складывается. Сначала кто-то должен войти. А последним идёт отбой.`); a.put = []; }
      else if (!["door", "keys", "horn"].every((x) => b.heard.includes(x))) c.miss(t`Похоже на правду. Пусть мама дослушает конец ленты.`);
      else { a.ok = true; noteTape(c); c.fx("click"); }
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "door") {
      if (v !== "31") c.miss(t`Здесь чужие вещи. Спросите Аню, где кит и что было при ремонте.`);
      else { b.open = true; c.give("tape"); c.fx("clank"); c.toast(t`Внутри дверцы нарисован кит. Бобина сухая.`); c.show("rec"); }
    }
    if (k === "play") { b.cur = v; if (!b.heard.includes(v)) b.heard.push(v); if (v === "horn") c.fx("horn"); c.fx(voice(TAPE8[v].who, TAPE8[v].say) ?? "tape"); }
    // «+» ставит запись в очередь за предыдущей, а не вместо неё.
    if (k === "all") Object.values(TAPE8).forEach((x, i) => { const v = voice(x.who, x.say); c.fx(v ? (i ? "+" : "") + v : "tape"); });
    if (k === "who") { b.who = true; noteTape(c); c.speak(t`Это Климов. Он её увёл.`, "who"); }
    if (k === "line") { b.line = v; c.fx("relay"); if (v !== "mail") c.miss(t`Стрелка на нуле, там пусто. Спросите Аню, что означал последний сигнал.`); }
    if (k === "knock") {
      b.knocks++; c.fx("knock", "both");
      if (b.knocks === 1) c.line("sys", t`Три удара вниз. Снизу два, слабых.`);
      else { c.fx("knock2", "both"); c.line("sys", t`Три удара вниз. Снизу четыре.`); c.speak(t`Ань, это не эхо.`, "alive"); c.line("A", t`Ты уверена?`); c.line("B", t`Я три раза. Мне четыре.`); c.line("A", t`Мам, позови кого-нибудь. Сейчас.`); }
    }
    if (k === "call") { b.called = true; c.fx("tape"); c.speak(t`Центральная! В нижней почтовой человек. Спасателей к грузовому лифту.`, "call"); c.line("sys", t`Центральная: «Приняли. Идём сверху. Главную лестницу залило».`); }
    if (k === "safe") {
      b.safe = true; c.drop("tape"); c.drop("lists"); c.drop("film"); c.fx("clank"); c.line("sys", t`Центральная: «Лента и ведомость в сейфе на посту, для Зои. Записали».`);
      safeTalk(c);
    }
  },
  done: (_a, b) => b.who && b.safe,
  solve(a, b, ca, cb) { const was = b.safe; Object.assign(a, { put: ["door", "keys", "horn"], ok: true }); Object.assign(b, { open: true, heard: Object.keys(TAPE8), who: true, line: "mail", knocks: 2, called: true, safe: true }); for (const i of ["tape", "lists", "film"]) cb.drop(i); noteTape(ca); noteTape(cb); if (!was) { cb.line("sys", t`Снизу стучат. Центральная выслала спасателей, лента и ведомость лежат в сейфе.`); safeTalk(cb); } },
  hints: (a, b) => [t`Сверьте ряды шкафа и пометки деда.`, t`Какой звук раздался после ключей? Что он означал на вокзале?`, rest([b.open, t`Вера: открыть дверцу 31.`], [b.who, t`Вера: прослушать «Связку ключей» и узнать Климова.`], [a.ok, t`Аня, если хочется собрать всё: дверь, ключи, два коротких и длинный.`], [b.line === "mail", t`Вера: включить линию с конвертом, это почтовая тележка.`], [b.knocks >= 2, t`Вера: дважды постучать.`], [b.called, t`Вера: вызвать центральную.`], [b.safe, t`Вера: убрать улики в сейф.`])],
  solution: t`Кит за дверцей 31. Лиду увёл Климов, последний сигнал означал ход почтовой тележки. Внизу кто-то живой.`,
};
