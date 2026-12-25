import { t } from "../../../../content/i18n.ts";
import { SIGNS } from "../../../../content/letters.ts";
import type { Shape } from "../../../../shared/view.ts";
import { zone, type Scene } from "../../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hit, icon, img, line, main, note, paper, path, photo, rect, say, text, toggle, txt } from "../../ui.ts";

// ---------------------------------------------------------------- 07
const CUTS: Record<number, { hole: "round" | "oval"; up: boolean | null; subj: string }> = {
  1: { hole: "round", up: null, subj: t`Девочка в клетчатом и мужчина в плаще.` },
  2: { hole: "oval", up: true, subj: t`Один мальчик, снят в профиль, почти тень.` },
  3: { hole: "round", up: false, subj: t`Девочка в клетчатом, одна. Край кадра обрезан по плечу.` },
  4: { hole: "oval", up: false, subj: t`Девочка в клетчатом, одна. У края приоткрытая дверь.` },
};
const SPOTS: Record<string, [string, string, number, number]> = {
  hem: [t`Подол`, t`В проёме мужской плащ. Вместо нижней пуговицы белая катушка.`, 0.888, 0.61],
  belt: [t`Пояс`, t`На поясе ключ. Такой же, как от кассы.`, 0.897, 0.54],
  tray: [t`У ванночки`, t`В глубине, у открытой двери сушильной, Лида прячет конверт под ванночку.`, 0.77, 0.44],
};
/** Настоящее увеличение участка снимка. */
const lens = (id: string, [title, , u, v]: [string, string, number, number], k = 4) =>
  draw(200, title, [grp([grp([img(id, 0, 0, 360, 270, { fit: "cover" })], { x: 180 - u * 360 * k, y: 100 - v * 270 * k, scale: k })], { clip: [0, 0, 360, 200] }), rect(1, 1, 358, 198, undefined, { stroke: C.lamp, sw: 2 })]);
type A7 = { mark: number; clips: number[]; ok: boolean; seen: boolean };
type B7 = { pockets: number[]; sent: boolean; put: number; rot: number; ok: boolean; spots: string[] };

const edge = (x: number, y: number, n: number, half = false): Shape[] => {
  const c = CUTS[n];
  return [
    rect(x, y, 76, 150, "#20282a", { stroke: C.fog }),
    ...[25, 75, 125].map((dy): Shape => half
      ? c.hole === "round" ? path(`M${x} ${y + dy - 8}a8 8 0 0 1 0 16`, C.pale, 1, C.pale) : path(`M${x} ${y + dy - 12}a7 12 0 0 1 0 24`, C.pale, 1, C.pale)
      : c.hole === "round" ? circ(x + 14, y + dy, 8, C.pale) : rect(x + 8, y + dy - 12, 12, 24, C.pale, { rx: 6 })),
    ...(c.up === null ? [] : half ? [line(x, y + 60, x + 70, y + (c.up ? 12 : 108), C.paper, 3)] : [line(x + 26, y + (c.up ? 110 : 50), x + 72, y + (c.up ? 50 : 110), C.paper, 3)]),
  ];
};

export const s07: Scene<A7, B7> = {
  id: "s07", chapter: 3, title: t`То, что осталось за краем`, minutes: 9, water: 1,
  bg: (r) => `dry_${r}`,
  init: () => ({ A: { mark: 0, clips: [], ok: false, seen: false }, B: { pockets: [], sent: false, put: 0, rot: 0, ok: false, spots: [] } }),
  start(c) { c.line("A", t`Сушильная. Верёвки пустые, а три кадра так и висят под стеклом.`, "A"); c.line("B", t`Вот обрезки из автомата. Четыре штуки, все вперемешку.`, "B"); },
  goalA: (a, b) => (!a.seen ? t`Рассмотреть край третьего кадра` : !b.sent ? t`Дождаться пробы с обрезками` : !a.ok ? t`Найти подходящую кромку и зажать стык` : t`Рассказать маме о стыке`),
  goalB: (b) => (!b.sent ? t`Снять пробу со всех обрезков` : !b.ok ? t`Восстановить четвёртый кадр` : t`Осмотреть кадр целиком`),
  zonesA: () => [zone("three", t`Три кадра под стеклом`, 52, 73, 42, 14), zone("cass", t`Кассета в стене`, 84, 56, 10, 20)],
  zonesB: () => [zone("cuts", t`Четыре обрезка`, 14, 80, 26, 20), zone("cass", t`Кассета в стене`, 84, 56, 10, 20), zone("enl", t`Стол увеличителя`, 53, 50, 20, 52)],
  panelA(z, a, b) {
    if (z === "three") return [photo("photo_alibi_top", t`Три кадра: мужчина в плаще и девочка в клетчатом`), text(t`Край третьего кадра под лупой:`),
      draw(170, t`Половина овальной дырки, белая царапина идёт вниз вправо, клетчатый рукав`, [rect(60, 10, 120, 150, "#2b2f2e"), ...[0, 1, 2, 3, 4].flatMap((i) => [line(60, 30 + i * 28, 110, 30 + i * 28, C.fog, 2), line(62 + i * 12, 12, 62 + i * 12, 158, C.fog, 1)]), ...[35, 85, 135].map((y) => path(`M180 ${y - 12}a7 12 0 0 0 0 24`, C.pale, 1, C.pale)), line(130, 30, 180, 70, C.paper, 3), line(180, 10, 180, 160, C.red, 2, { dash: "6 4" })]),
      note(t`Половина овальной дырки. Косая царапина вниз вправо. Клетчатый рукав.`)];
    if (!b.sent) return [text(t`В кассете пусто.`)];
    return [
      text(t`Проба пожелтела, сюжеты выцвели. Остались только кромки.`),
      draw(180, t`Четыре кромки: 1 круглые дырки; 2 овальные, царапина вверх; 3 круглые; 4 овальные, царапина вниз`, [1, 2, 3, 4].flatMap((n, i) => [...edge(10 + i * 88, 5, n), txt(48 + i * 88, 174, n, 18), hit(`mark:${n}`, t`Кромка ${n}`, 10 + i * 88, 5, 76, 170, a.mark === n)])),
      ...(a.mark ? [text(t`Кромка ${a.mark} приложена к третьему кадру.`), draw(170, t`Стык третьего кадра и кромки ${a.mark}`, [rect(104, 10, 76, 150, "#2b2f2e"), ...[35, 85, 135].map((y) => path(`M180 ${y - 12}a7 12 0 0 0 0 24`, C.pale, 1, C.pale)), line(140, 38, 180, 70, C.paper, 3), ...edge(180, 10, a.mark, true), ...a.clips.map((i) => img("obj_clip", 160, i ? 120 : 0, 44, 44, { fit: "contain" }))]),
        btns([btn("clip:0", t`Верхний зажим`, a.clips.includes(0)), btn("clip:1", t`Нижний зажим`, a.clips.includes(1))])] : []),
    ];
  },
  panelB(z, b) {
    if (z === "cuts") return [
      text(t`Кромки у обрезков засвечены до черноты, разобрать можно только сюжеты.`), ...[1, 2, 3, 4].map((n) => note(`${n}. ${CUTS[n].subj}`)),
      btns([1, 2, 3, 4].map((n) => btn(`pocket:${n}`, t`Обрезок ${n} в карман листа`, b.pockets.includes(n)))), btns([b.pockets.length === 4 && !b.sent && main("proof", t`Снять пробу и оставить в кассете`)]),
    ];
    if (z === "cass") return [text(b.sent ? t`Проба в кассете.` : t`Та же ниша, только со стороны сушильной. Пусто.`)];
    const rots = [0, 90, 180, 270];
    return [
      text(t`На рамке три кадра подряд. Справа место для четвёртого.`), btns([1, 2, 3, 4].map((n) => btn(`put:${n}`, t`Обрезок ${n}`, b.put === n))),
      draw(220, t`Четвёртый кадр, поворот ${rots[b.rot]} градусов`, [rect(10, 60, 90, 100, C.metal), txt(55, 118, "1-2-3", 22), rect(120, 10, 200, 200, "#1a1211", { stroke: C.red, sw: 3 }),
        ...(b.put ? [grp([grp([img("photo_four", 135, 46, 170, 128, { fit: "cover", gray: true, op: b.put === 4 ? 1 : 0.25 })], { rot: 180, cx: 220, cy: 110 }), ...(b.put === 4 ? [rect(135, 60, 8, 22, C.lamp), rect(135, 135, 8, 22, C.lamp)] : [txt(220, 115, t`не тот сюжет`, 16)])], { rot: rots[b.rot], cx: 220, cy: 110 })] : []), rect(326, 45, 12, 34, C.lamp), rect(326, 130, 12, 34, C.lamp), txt(332, 200, t`петли`, 13)]),
      btns([btn("rot", t`Повернуть негатив`), !b.ok && main("set", t`Закрепить кадр`)]),
      ...(b.ok ? [photo("photo_four", t`Четвёртый кадр: девочка смотрит на вышедшего отца, в проёме его плащ`), btns(Object.entries(SPOTS).map(([k, v]) => btn(`spot:${k}`, v[0], b.spots.includes(k))), t`Увеличить`), ...(b.spots.length ? [lens("photo_four", SPOTS[b.spots.at(-1)!])] : []), ...b.spots.map((k) => note(`${SPOTS[k][0]}. ${SPOTS[k][1]}`))] : []),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (act === "open:three") a.seen = true;
    if (k === "mark") { a.mark = +v; a.clips = []; c.fx("paper"); }
    if (k === "clip") {
      a.clips = toggle(a.clips, +v); c.fx("click");
      if (a.clips.length === 2) {
        if (a.mark === 4) { a.ok = true; c.toast(t`Дырка стала целой, царапина прошла через стык одной линией.`); c.note("edge", t`Стык кадров`, t`К третьему кадру подходит кромка 4: овальная дырка, царапина вниз.`, "photo_alibi_top"); }
        else { a.clips = []; c.toast(CUTS[a.mark].hole === "round" ? t`Половинки дырки не складываются: одна овальная, другая круглая.` : t`Дырка сошлась, а царапина ломается: слева она идёт вниз, справа вверх.`); }
      }
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "pocket") b.pockets = toggle(b.pockets, +v);
    if (k === "proof") { b.sent = true; c.fx("paper"); c.toast(t`Проба со всеми четырьмя кромками лежит в металлической кассете.`); }
    if (k === "put") { b.put = +v; b.ok = false; b.rot = 0; }
    if (k === "rot") { b.rot = (b.rot + 1) % 4; b.ok = false; }
    if (k === "set") {
      if (!b.put) c.toast(t`Рамка пустая.`);
      else if (b.put !== 4) c.toast(t`Кадр дрожит в рамке: петлям двери не с чем совпасть. Какая кромка подходит, видно только на пробе.`);
      else if (b.rot !== 2) c.toast(t`Петли двери на кадре и настоящие петли справа не совпали.`);
      else { b.ok = true; c.fx("flash"); }
    }
    if (k === "spot" && !b.spots.includes(v)) {
      b.spots.push(v);
      if (v === "hem") { c.speak(t`Я эту катушку сама ему пришила. Пуговица в щель в полу укатилась.`); c.note("coat", t`Плащ с катушкой`, t`На четвёртом кадре девочка одна. В проёме плащ Климова, вместо нижней пуговицы белая катушка.`, "photo_four"); }
      if (v === "tray") c.note("hidden", t`Конверт Лиды`, t`В глубине кадра Лида прячет конверт под ванночку.`, "photo_four");
    }
  },
  done: (a, b) => a.ok && b.ok && b.spots.length === 3,
  onDone(c) { c.line("A", t`Он вышел из кабины раньше. Но это ещё не значит, что он что-то сделал.`); },
  solve(a, b, ca, cb) {
    Object.assign(a, { mark: 4, clips: [0, 1], ok: true, seen: true }); Object.assign(b, { pockets: [1, 2, 3, 4], sent: true, put: 4, rot: 2, ok: true, spots: Object.keys(SPOTS) });
    ca.note("edge", t`Стык кадров`, t`К третьему кадру подходит кромка 4: овальная дырка, царапина вниз.`, "photo_alibi_top");
    cb.note("coat", t`Плащ с катушкой`, t`На четвёртом кадре девочка одна. В проёме плащ Климова, вместо нижней пуговицы белая катушка.`, "photo_four"); cb.note("hidden", t`Конверт Лиды`, t`В глубине кадра Лида прячет конверт под ванночку.`, "photo_four");
  },
  hints: [t`Сравните стыки.`, t`Проверьте направление царапины.`, t`Четвёртый обрезок. Ане два зажима на кромку 4, Вере повернуть кадр дважды, чтобы петли оказались справа, и осмотреть три места.`],
  solution: t`К третьему кадру подходит обрезок 4. После поворота петли двери справа, а в проёме виден плащ с белой катушкой.`,
};

// ---------------------------------------------------------------- 08
const GOAL8 = { f: 4, l: 2, r: 3 } as const;
type Par = { f: number; l: number; r: number };
const MASKS = { edge: t`Край`, paper: t`Бумага`, horizon: t`Горизонт` };
const PART: Record<string, keyof Par> = { edge: "f", paper: "l", horizon: "r" };
type A8 = { view: number; mask: string; fixed: string[]; back: boolean };
type B8 = Par & { prints: Par[]; big: boolean; signed: boolean };

const notches = (n: number): Shape[] => Array.from({ length: n }, (_, i) => line(20 + i * 16, 112, 20 + i * 16, 128, C.lamp, 5));
const part8 = (k: keyof Par, p: Par): Shape[] => {
  const d = p[k] - GOAL8[k], n = Math.abs(d);
  const base: Shape[] = [rect(0, 0, 112, 132, C.dark, { rx: 3 }), rect(8, 8, 96, 96, C.paper)];
  if (k === "f") return [...base, txt(56, 70, "Кл", 46, C.ink), ...(d < 0 ? [txt(56 + n * 4, 70 + n * 2, "Кл", 46, C.ink, "middle", { op: 0.45 })] : d > 0 ? Array.from({ length: 24 + n * 20 }, (_, i) => circ(14 + ((i * 37) % 86), 14 + ((i * 53) % 86), 2.2, C.ink, { op: 0.6 })) : []), ...notches(n)];
  if (k === "l") return [...base, ...[30, 48, 66, 84].map((y) => line(18, y, 94, y, C.ink, 3, { op: d < 0 ? Math.max(0.05, 0.5 + d * 0.22) : 1 })), ...(d > 0 ? [rect(8, 8, 96, 96, "#0b0b0b", { op: Math.min(0.88, 0.3 + n * 0.15) })] : d < 0 ? [rect(8, 8, 96, 96, "#f4efe2", { op: 0.6 })] : []), ...notches(n)];
  return [...base, grp([line(16, 56, 96, 56, C.ink, 4), rect(40, 34, 32, 22, C.metal)], { rot: d * 8, cx: 56, cy: 56 }), ...notches(n)];
};

/** Маска держится, только пока последняя проба под ней чистая. */
const held = (a: A8, b: B8) => a.fixed.filter((m) => b.prints.at(-1)?.[PART[m]] === GOAL8[PART[m]]);

export const s08: Scene<A8, B8> = {
  id: "s08", chapter: 3, title: t`Слепая печать`, minutes: 10, water: 1,
  bg: (r) => `dry_${r}`,
  init: () => ({ A: { view: -1, mask: "", fixed: [], back: false }, B: { f: 1, l: 5, r: 0, prints: [], big: false, signed: false } }),
  start(c) { c.line("B", t`Под ванночкой негатив. Лида сняла обе ведомости. Печатать придётся почти вслепую: красный свет, а результат я разгляжу только через час.`); },
  goalA: (a, b) => (!b.prints.length ? t`Дождаться первой пробы` : held(a, b).length < 3 ? t`Рассказать о дефектах и закрыть исправленное масками` : !b.signed ? t`Сказать маме, что всё совпало` : t`Посмотреть оборот отпечатка`),
  goalB: (b) => (!b.big ? t`Настроить увеличитель по словам Ани` : t`Подписать последнюю пробу`),
  zonesA: () => [zone("cass", t`Кассета с пробами`, 84, 56, 10, 20), zone("table", t`Световой стол`, 52, 73, 42, 14)],
  zonesB: () => [zone("enl", t`Увеличитель`, 53, 50, 20, 52), zone("memo", t`Крышка с памяткой`, 14, 80, 26, 20), zone("cass", t`Кассета в стене`, 84, 56, 10, 20)],
  panelA(z, a, b) {
    if (z === "table") return [text(t`Три маски из чёрного картона: «Край», «Бумага», «Горизонт». Каждая закрывает свой исправленный фрагмент и держит его.`)];
    if (!b.prints.length) return [text(t`Кассета пустая. Пахнет фиксажем, хотя двадцать лет прошло.`)];
    const i = a.view >= 0 && a.view < b.prints.length ? a.view : b.prints.length - 1, p = b.prints[i];
    const fr = (["edge", "paper", "horizon"] as const);
    return [
      btns(b.prints.map((_, n) => btn(`view:${n}`, t`Проба ${n + 1}`, n === i)).slice(-8)),
      draw(150, t`Три увеличения пробы. Насечек: ${fr.map((m) => Math.abs(p[PART[m]] - GOAL8[PART[m]])).join(", ")}`, fr.flatMap((m, n) => [grp(part8(PART[m], p), { x: 2 + n * 122, y: 4 }), ...(held(a, b).includes(m) && i === b.prints.length - 1 ? [rect(2 + n * 122, 4, 112, 132, C.dark, { op: 0.75, stroke: C.lamp, sw: 3 }), txt(58 + n * 122, 74, MASKS[m], 17, C.lamp)] : []), hit(`on:${m}`, [t`Левый фрагмент`, t`Средний фрагмент`, t`Правый фрагмент`][n], 2 + n * 122, 4, 112, 132)])),
      ...fr.map((m, n) => note(`${n + 1}. ${descr(PART[m], p)}`)),
      btns(Object.entries(MASKS).sort((x, y) => x[1].localeCompare(y[1])).map(([m, s]) => btn(`mask:${m}`, t`Маска «${s}»`, a.mask === m)), t`Возьмите маску, потом коснитесь фрагмента`),
      ...(b.signed ? [btns([btn("back", t`Перевернуть последний лист`)]), ...(a.back ? [paper(t`«Выше воды». Мамин почерк.`)] : [])] : []),
    ];
  },
  panelB(z, b) {
    if (z === "memo") return [paper(t`Двойной край: увеличь фокус.\nСажа: убавь свет.\nЗавал влево: крути вправо.`), note(t`Если дефект обратный, то и ход обратный.`)];
    if (z === "cass") return [text(t`В кассете проб: ${b.prints.length}. Новая ложится поверх старой.`)];
    return [
      draw(120, t`Красный свет, на столе увеличителя неясное пятно`, [rect(0, 0, 360, 120, "#220a0a"), circ(180, 60, 46, C.red, { op: 0.5 }), rect(130, 35, 100, 50, "#3a1414"), txt(180, 66, t`не видно`, 16, C.ochre)]),
      dial("f", t`Фокус`, b.f, 0, 6), dial("l", t`Свет`, b.l, 0, 6), dial("r", t`Поворот`, b.r, 0, 6), btns([!b.big && btn("proof", t`Сделать пробу и отложить в кассету`), !b.big && b.prints.length > 0 && main("big", t`Большой отпечаток`)]),
      ...(b.big ? [photo("photo_mail", t`Случайный второй кадр: камеры хранения, тень почтовой тележки`, [icon("whale", 40, 30, 60, C.pale)]), text(t`Первой вышла ведомость: внизу подпись «А. Климов». Вторым шёл случайный кадр: тень почтовой тележки у камеры с рисунком кита.`), btns([!b.signed && main("sign", t`Подписать пробу «Выше воды»`)])] : []),
    ];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":"), last = b.prints.at(-1);
    if (last) a.fixed = a.fixed.filter((m) => last[PART[m]] === GOAL8[PART[m]]);
    if (k === "view") a.view = +v === b.prints.length - 1 ? -1 : +v;
    if (k === "mask") a.mask = v;
    if (k === "on" && last) {
      if (!a.mask) return c.toast(t`Сначала возьмите маску.`);
      if (a.view >= 0) return c.toast(t`Это старая проба. Маски кладут на последнюю.`);
      if (a.mask !== v) return c.toast(t`Маска «${MASKS[a.mask as keyof typeof MASKS]}» не подходит по вырезу.`);
      if (last[PART[v]] !== GOAL8[PART[v]]) return c.toast(t`Маска поднялась: под ней ещё есть дефект.`);
      if (!a.fixed.includes(v)) a.fixed.push(v); c.fx("click"); if (a.fixed.length === 3) c.toast(t`Все три маски лежат. Скажите маме.`);
    }
    if (k === "back") { a.back = true; c.note("hand", t`Выше воды`, t`На обороте пробы мамин почерк: «Выше воды».`, "obj_paper"); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "f" || k === "l" || k === "r") b[k] = +v;
    if (k === "proof") { b.prints.push({ f: b.f, l: b.l, r: b.r }); if (b.prints.length > 40) b.prints.shift(); c.fx("paper"); c.toast(t`Проба в кассете. Что на ней, скажет Аня.`); }
    if (k === "big") {
      if (b.f === 4 && b.l === 2 && b.r === 3) { b.prints.push({ f: 4, l: 2, r: 3 }); b.big = true; c.fx("flash"); c.give("sheet"); c.note("sheet", t`Ведомость с подписью`, t`Подпись Климова на возвратной ведомости. На соседнем кадре почтовая тележка у камеры с китом.`, "photo_mail"); }
      else c.toast(t`Подпись не разобрать, лист испорчен. Сначала три чистых фрагмента на пробе.`);
    }
    if (k === "sign") { b.signed = true; c.toast(t`Подписанная проба лежит в кассете.`); }
  },
  done: (a, b) => held(a, b).length === 3 && b.big && b.signed && a.back,
  onDone(c) { c.line("A", t`Мам, я узнала твой почерк.`); },
  solve(a, b, ca, cb) {
    Object.assign(b, { f: 4, l: 2, r: 3, big: true, signed: true }); b.prints.push({ f: 4, l: 2, r: 3 }); Object.assign(a, { view: -1, fixed: Object.keys(MASKS), back: true });
    cb.give("sheet"); cb.note("sheet", t`Ведомость с подписью`, t`Подпись Климова на возвратной ведомости. На соседнем кадре почтовая тележка у камеры с китом.`, "photo_mail"); ca.note("hand", t`Выше воды`, t`На обороте пробы мамин почерк: «Выше воды».`, "obj_paper");
  },
  hints: [t`Одна видит дефекты, другая знает регулировки.`, t`Считайте насечки: это расстояние до нормы. Закрывайте исправленное.`, t`Фокус 4, свет 2, поворот 3. Ане наложить три маски, Вере напечатать и подписать, Ане перевернуть лист.`],
  solution: t`Фокус 4, свет 2, поворот 3. На ведомости подпись Климова.`,
};
function descr(k: keyof Par, p: Par): string {
  const d = p[k] - GOAL8[k], n = Math.abs(d);
  if (!d) return { f: t`Край чёткий`, l: t`Бумага чистая`, r: t`Линия ровная` }[k];
  const what = k === "f" ? (d < 0 ? t`Край двоится` : t`Зернистое пятно`) : k === "l" ? (d < 0 ? t`Почти белый лист` : t`Сажа`) : d < 0 ? t`Завал влево` : t`Завал вправо`;
  return t`${what}, насечек: ${n}`;
}

// ---------------------------------------------------------------- 09
const SECT = ["bird", "house", "river"]; // сверху вниз, схема Ани
export const HATCH = ["house", "river", "bird"]; // слева направо, люки Веры
const DANGER: Record<string, string> = { silt: t`ил`, holes: t`сквозные отверстия`, mice: t`мыши` };
const REAL: Record<string, string> = { bird: "mice", house: "holes", river: "silt" };
export const MAT: Record<string, string> = { env: t`Бумажный конверт`, frame: t`Стеклянная рамка без задней стенки`, tin: t`Жестяная коробка от фотобумаги` };
const DISC = ["river", "house", "bird", "eye"], LOCK = ["river", "house", "bird"];
const fate = (m: string, s: string) => s === "river" ? t`Ил залил всё до крышки. Негатив слипся в бурый ком.` : s === "house" ? t`Сверло прошло через отсек насквозь. Посередине негатива дыра.` : m === "env" ? t`От конверта осталась труха, негатив изгрызен.` : m === "frame" ? t`Стекло цело, но сзади было открыто. Мыши добрались до плёнки.` : "";
type A9 = { look: string[]; mark: Record<string, string>; fm: string; fs: string; dials: string[]; open: boolean; seen: number; wiped: boolean; bread: boolean };
type B9 = { dup: boolean; mat: string; sec: string; put: { m: string; s: string; v: number } | null };
const intact = (b: B9) => !!b.put && b.put.m === "tin" && b.put.s === "bird";

export const s09: Scene<A9, B9> = {
  id: "s09", chapter: 3, title: t`Выше воды`, minutes: 12, water: 1,
  bg: (r) => `dry_${r}`,
  init: () => ({ A: { look: [], mark: {}, fm: "", fs: "", dials: ["eye", "eye", "eye"], open: false, seen: 0, wiped: false, bread: false }, B: { dup: false, mat: "", sec: "", put: null } }),
  start(c) { c.line("B", t`Негатив со мной таскать нельзя: там вода. Надо спрятать его так, чтобы ты нашла.`); },
  goalA: (a, b) => (Object.keys(REAL).some((s) => a.mark[s] !== REAL[s]) ? t`Узнать, что случится с каждым отсеком` : !b.put ? t`Подсказать маме место и материал` : !a.open ? t`Открыть старый сервисный люк` : a.seen !== b.put.v || !intact(b) ? t`Проверить, что уцелело` : t`Прочесть записку`),
  goalB: (b) => (!b.dup ? t`Сделать второй отпечаток` : !b.put ? t`Спрятать негатив на двадцать лет` : t`Узнать у Ани, всё ли цело`),
  zonesA: (a) => [zone("slit", t`Щель над люком`, 84, 36, 10, 14), zone("act", t`Старый акт`, 14, 80, 26, 20), zone("scheme", t`Схема шкафа`, 52, 73, 42, 14), zone("hatch", t`Сервисный люк`, 84, 57, 10, 20), ...(a.bread ? [zone("grille", t`Трубка`, 94, 52, 11, 50)] : [])],
  zonesB: (b) => [zone("enl", t`Увеличитель`, 53, 46, 18, 44), zone("table", t`Материалы на столе`, 14, 80, 26, 20), zone("hatch", t`Три люка в стене`, 84, 56, 10, 20), zone("door", t`Внутренняя сторона дверцы`, 94, 52, 11, 70), ...(b.put ? [zone("grille", t`Трубка`, 8, 36, 14, 34)] : [])],
  panelA(z, a, b, l) {
    if (z === "slit") return [
      text(t`За накладкой щель. Фонарик достаёт до трёх отсеков.`), btns(SECT.map((s) => btn(`look:${s}`, [t`Верхний`, t`Средний`, t`Нижний`][SECT.indexOf(s)], a.look.at(-1) === s))),
      ...(a.look.length ? [draw(150, t`Отсек в свете фонаря`, [rect(0, 0, 360, 150, "#0d1314"), circ(180, 75, 70, "#39474a"), ...(a.look.at(-1) === "river" ? [rect(110, 80, 140, 65, "#4a3a28"), path("M110 80q35 -12 70 0t70 0", C.ochre, 3)] : a.look.at(-1) === "house" ? [0, 1, 2].map((i) => circ(140 + i * 40, 75, 11, C.pale)) : [0, 1, 2, 3, 4, 5].map((i) => circ(135 + i * 18, 80 + (i % 2) * 12, 4, C.ink)))]),
        text({ bird: t`Сухо, крышка цела. На дне чёрные крупинки и мелкие следы лап.`, house: t`Сухо. В крышке три сквозных отверстия, они совпадают с крепежом панели.`, river: t`Линия ила проходит под самым верхом отсека.` }[a.look.at(-1)!]!)] : []),
    ];
    if (z === "act") return [paper(t`Акт списания, 1994 год\n\nГрызуны уничтожили всё, кроме жести. Нижний ярус под илом. Панель закреплена на сквозных болтах через средний ярус.`)];
    if (z === "scheme") return [
      text(t`Схема шкафа, сверху вниз. Обведите по одной опасности в каждом отсеке.`),
      ...SECT.flatMap((s) => [draw(56, t`Отсек со знаком: ${SIGNS[s]}`, [rect(10, 3, 340, 50, C.metal), icon(s, 24, 8, 40), txt(200, 35, a.mark[s] ? DANGER[a.mark[s]] : t`не отмечено`, 18)]), btns(Object.entries(DANGER).map(([k, v]) => btn(`mark:${s}:${k}`, v, a.mark[s] === k)))]),
      btns(Object.entries(MAT).map(([k, v]) => btn(`fm:${k}`, v, a.fm === k)), t`Прогноз: во что положить`), btns(SECT.map((s) => btn(`fs:${s}`, SIGNS[s], a.fs === s, s)), t`Прогноз: куда`),
      ...(a.fm && a.fs ? [note(fate(a.fm, a.fs) || t`По всем признакам вещь уцелеет.`)] : []),
    ];
    if (z === "grille") return [text(t`Мама на том конце.`), btns([!l.said("q1") && say("opt:q1", t`«Посидеть ещё немного»`), l.said("happyQ") && !l.said("happyA") && say("opt:a1", t`«Сейчас да»`)])];
    if (!a.open) return [
      text(t`Шкаф давно зашит панелью. Сбоку старый люк, на нём три диска со знаками.`), draw(120, t`Диски: ${a.dials.map((d) => SIGNS[d]).join(", ")}`, [rect(0, 0, 360, 120, C.metal, { rx: 6 }), ...a.dials.flatMap((d, i) => [circ(65 + i * 115, 60, 46, C.dark, { stroke: C.fog, sw: 3 }), icon(d, 37 + i * 115, 32, 56)])]),
      ...[0, 1, 2].map((i) => dial(`d${i}`, t`Диск ${i + 1}`, DISC.indexOf(a.dials[i]), 0, 3, DISC.map((d) => SIGNS[d]))), btns([main("turn", t`Потянуть люк`)]),
    ];
    if (!b.put) return [text(t`Люк открыт. Внутри все три отсека пустые.`)];
    if (a.seen !== b.put.v) return [text(t`В глубине что-то есть. Вспышка: минуту назад отсек выглядел иначе.`), btns([main("see", t`Достать`)])];
    if (!intact(b)) return [text(fate(b.put.m, b.put.s), "warn"), text(t`Опишите маме, что случилось с вещью, и пусть перепрячет.`)];
    return [draw(170, t`Проржавевшая жестяная коробка`, [img("obj_tin", 95, 0, 170, 170, { fit: "contain" }), rect(110, 55, 140, 60, "#8a4b22", { op: a.wiped ? 0.15 : 0.7 }), ...(a.wiped ? [txt(180, 92, t`Для Сёмги`, 24, C.paper)] : [])]),
      ...(a.wiped ? [paper(t`Внутри целый негатив и записка: «Купи по дороге хлеба».`), ...(a.bread ? [] : [btns([say("buy", t`«Куплю»`), say("self", t`«Мам, я уже двадцать лет сама покупаю хлеб»`)])])] : [btns([main("wipe", t`Протереть крышку`)])])];
  },
  panelB(z, b, l) {
    if (z === "enl") return [text(b.dup ? t`Второй отпечаток готов, он поедет в диспетчерскую.` : t`Настройки те же. Можно сделать второй экземпляр.`), btns([!b.dup && main("dup", t`Напечатать копию`)])];
    if (z === "table") return [text(t`Из чего собрать тайник?`), ...Object.entries(MAT).map(([k, v]) => draw(90, v, [img({ env: "obj_envelope", frame: "obj_plate", tin: "obj_tin" }[k]!, 10, 5, 80, 80, { fit: "contain" }), txt(105, 50, v.split(" ").slice(0, 2).join(" "), 17, C.paper, "start"), hit(`mat:${k}`, v, 0, 0, 360, 90, b.mat === k)]))];
    if (z === "door") return [paper(t`От воды к крыше, от крыши к небу.`), text(t`Выдавлено на внутренней стороне дверцы. Инструкция для тех, кто чинил люк.`)];
    if (z === "grille") return [text(t`Аня на том конце.`), btns([l.said("q1") && !l.said("happyQ") && say("opt:q2", t`«Ты счастлива?»`)])];
    return [
      text(t`Три люка в ряд. Знаки слева направо:`), draw(110, t`Люки: ${HATCH.map((s) => SIGNS[s]).join(", ")}`, HATCH.flatMap((s, i) => [rect(6 + i * 119, 5, 110, 100, C.wood, { rx: 4 }), icon(s, 31 + i * 119, 22, 60), hit(`sec:${s}`, SIGNS[s], 6 + i * 119, 5, 110, 100, b.sec === s)])),
      note(t`Материал: ${b.mat ? MAT[b.mat] : t`не выбран`}. Люк: ${b.sec ? SIGNS[b.sec] : t`не выбран`}.`), btns([main("hide", b.put ? t`Перепрятать` : t`Убрать негатив и закрыть`)]),
      ...(b.put ? [text(t`Сейчас негатив здесь: ${MAT[b.put.m]}, люк «${SIGNS[b.put.s]}».`)] : []),
    ];
  },
  actA(act, a, b, c) {
    const [k, v, w] = act.split(":");
    if (k === "look") a.look = [...a.look.filter((x) => x !== v), v];
    if (k === "mark") a.mark[v] = w;
    if (k === "fm") a.fm = v;
    if (k === "fs") a.fs = v;
    if (/^d[0-2]$/.test(k)) { a.dials[+k[1]] = DISC[+v]; c.fx("click"); }
    if (k === "turn") { if (a.dials.join() === LOCK.join()) { a.open = true; c.fx("clank"); } else c.toast(t`Люк не поддаётся. Знаки надо выставить по порядку, а порядок написан на той стороне дверцы.`); }
    if (k === "see" && b.put) { a.seen = b.put.v; a.wiped = false; c.fx("flash"); if (!intact(b)) c.drop("negative"); if (!intact(b)) c.note("spoiled", t`Испорченный тайник, версия ${b.put.v}`, `${MAT[b.put.m]}, ${SIGNS[b.put.s]}. ${fate(b.put.m, b.put.s)}`); }
    if (k === "wipe") { a.wiped = true; c.give("negative"); c.note("neg", t`Негатив из жести`, t`Коробка «Для Сёмги». Внутри целый негатив и записка: «Купи по дороге хлеба».`, "obj_tin"); }
    if (k === "buy" || k === "self") {
      a.bread = true; c.flag({ boughtBread: k === "buy" }); c.give("bandage");
      c.speak(k === "buy" ? t`Куплю.` : t`Мам, я уже двадцать лет сама покупаю хлеб.`); if (k === "self") c.line("B", t`Знаю. Я всё равно напишу.`);
    }
    if (act === "opt:q1") { c.speak(t`Посидим ещё немного?`, "q1"); }
    if (act === "opt:a1") { c.speak(t`Сейчас да. А ты помнишь папу?`, "happyA"); c.line("B", t`Он у меня на всех фотографиях за камерой.`); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "dup") { b.dup = true; c.give("copy"); c.fx("paper"); }
    if (k === "mat") b.mat = v;
    if (k === "sec") b.sec = v;
    if (k === "hide") {
      if (!b.dup) return c.toast(t`Сначала копия для диспетчерской. Потом негатива под рукой не будет.`);
      if (!b.mat || !b.sec) return c.toast(t`Нужны и материал, и люк.`);
      b.put = { m: b.mat, s: b.sec, v: (b.put?.v ?? 0) + 1 }; c.fx("clank"); c.speak(t`Закрываю. ${MAT[b.mat]}, знак «${SIGNS[b.sec]}».`);
    }
    if (act === "opt:q2") c.speak(t`Ты счастлива?`, "happyQ");
  },
  done: (a, b) => b.dup && intact(b) && a.seen === b.put!.v && a.wiped && a.bread,
  onDone(c) { c.fx("knock", "B"); c.line("sys", t`Из решётки доносится стук. Кто-то бьёт снизу по трубе.`, "B"); c.line("B", t`Ань, я бы сейчас очень хотела тебя как следует рассмотреть.`); c.line("A", t`Я тоже.`); },
  solve(a, b, ca, cb) {
    Object.assign(b, { dup: true, mat: "tin", sec: "bird", put: { m: "tin", s: "bird", v: (b.put?.v ?? 0) + 1 } }); Object.assign(a, { mark: { ...REAL }, dials: [...LOCK], open: true, seen: b.put!.v, wiped: true });
    cb.give("copy"); ca.give("negative"); ca.note("neg", t`Негатив из жести`, t`Коробка «Для Сёмги». Внутри целый негатив и записка: «Купи по дороге хлеба».`, "obj_tin");
  },
  hints: [t`Осмотрите стенки отсеков.`, t`В верхнем сухо, но бумагу съедят мыши.`, t`Вере: копия, жесть, птица. Ане: диски река, дом, птица, протереть крышку и ответить на записку.`],
  solution: t`Наверху сухо, но там мыши, а жесть им не по зубам. Диски: река, дом, птица.`,
};
