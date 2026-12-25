import { t } from "../../../../content/i18n.ts";
import { SIGN, SIGNS } from "../../../../content/letters.ts";
import type { Shape } from "../../../../shared/view.ts";
import { ITEMS } from "../../items.ts";
import { art } from "../../art.ts";
import { zone, type Look, type Scene } from "../../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hit, icon, img, line, main, note, paper, path, photo, rect, say, text, toggle, txt } from "../../ui.ts";

export const slot = (act: string, label: string, ids: string[]) =>
  ({ w: "slot" as const, act, label, items: ids.map((id) => ({ id, t: ITEMS[id].t, src: art(ITEMS[id].img), icon: ITEMS[id].icon })) });

// ---------------------------------------------------------------- 01
const FLAG: Record<string, number> = { moon: 4, fish: 1, key: 3, umbrella: 5, shoe: 2 };
const ORDER01 = ["moon", "fish", "key"];
type A1 = { first: boolean; sh: number[]; ok: boolean; hailed: boolean };
type B1 = { keys: string[]; lever: boolean };

export const s01: Scene<A1, B1> = {
  id: "s01", chapter: 1, title: t`Сдачи нет`, minutes: 5,
  bg: (r) => `booth_${r}`,
  init: () => ({ A: { first: false, sh: [1, 1, 1], ok: false, hailed: false }, B: { keys: [], lever: false } }),
  start(c) {
    c.give("token"); c.give("card"); c.give("camera");
    c.line("A", t`Завтра здесь будет парковка. Надо было прийти раньше.`, "A");
    c.line("B", t`Уже собиралась выключать свет, а в автомате что-то звякнуло.`, "B");
  },
  goalA: (a) => (!a.first ? t`Опустить жетон в монетник` : !a.ok ? t`Подобрать номер на замке монетника` : t`Прислушаться к голосу за стеной`),
  goalB: (b) => (b.lever ? t`Посмотреть на матовое стекло` : b.keys.length === 3 ? t`Передать числа и включить съёмку` : t`Разобраться, кто сидит в кабине`),
  zonesA: () => [
    zone("coin", t`Монетник`, 72, 41, 12, 28), zone("tray", t`Лоток под монетой`, 50, 74, 40, 18), zone("mirror", t`Окно на причал`, 9, 45, 17, 78),
    zone("lens", t`Объектив`, 50, 33, 23, 44), zone("curtain", t`Штора`, 91, 50, 17, 90),
  ],
  zonesB: () => [
    zone("keys", t`Щиток с клавишами`, 28, 37, 18, 38), zone("glass", t`Матовое стекло`, 57, 33, 20, 32), zone("lever", t`Рычажок режима`, 57, 60, 22, 12),
    zone("tray", t`Выдвижной лоток`, 57, 77, 26, 13),
  ],
  panelA(z, a) {
    if (z === "coin") return [
      draw(170, t`Монетник с прорезью, рядом замок из трёх колёсиков: ${a.sh.join("-")}`, [img("obj_acceptor", 4, 5, 150, 160), ...a.sh.flatMap((v, i) => [rect(160 + i * 66, 40, 62, 90, C.metal, { rx: 4 }), rect(167 + i * 66, 50, 48, 70, C.paper), txt(191 + i * 66, 98, v, 38, C.ink)])]),
      text(a.ok ? t`Жетон снова в лотке возврата. Автомат гудит, хотя проводов в стене давно нет.` : a.first ? t`Жетон вернулся. Механика внутри живая: что-то подалось и встало.` : t`Электричества в здании нет, но прорезь чистая.`),
      text(t`Рядом с прорезью замок из трёх колёсиков с цифрами. Пока номер не набран, автомат возвращает жетон.`),
      ...[0, 1, 2].map((i) => dial(`sh${i}`, [t`Левое колёсико`, t`Среднее колёсико`, t`Правое колёсико`][i], a.sh[i], 1, 5)),
      slot("token", t`Прорезь монетника`, ["token", "card", "camera"]),
    ];
    if (z === "tray") return a.first
      ? [text(t`Под монетой в латуни пробиты три знака. Слева направо:`), draw(110, t`Три пробитых знака: месяц, рыба, ключ`, [rect(20, 10, 320, 90, C.wood, { rx: 6 }), ...ORDER01.map((k, i) => icon(k, 50 + i * 95, 25, 60, C.lamp))]),
        text(ORDER01.map((k) => SIGNS[k]).join(" / "), "note")]
      : [draw(150, t`Пустой латунный лоток`, [img("obj_tray", 105, 0, 150, 150, { fit: "contain" })]), text(t`Пусто. Пыль лежит ровно, только у возврата монет протёрто.`)];
    if (z === "mirror") return [text(t`Дождь, мокрый причал, у дальнего края пустой теплоход. Утром сюда приедут экскаваторы.`)];
    if (z === "lens") return [text(a.first ? t`Из решётки рядом доносится голос. Объектив смотрит поверх головы.` : t`Овальный объектив. За стеклом темно.`), btns([a.ok && !a.hailed && say("hail", t`«Вы меня видите?»`)])];
    return [text(t`Плотная сливовая штора. Если задвинуть, шум дождя становится тише.`)];
  },
  panelB(z, b, l) {
    if (z === "keys") return [
      text(t`Пять клавиш со знаками. Каждая поднимает флажок с числом. Флажки встают в том порядке, в каком нажимаешь. На крышке щитка написано: «Номер замка монетника - по флажкам».`),
      btns(Object.keys(FLAG).sort().map((k) => btn(`key:${k}`, SIGNS[k], b.keys.includes(k), k))),
      draw(90, t`Поднятые флажки: ${b.keys.map((k) => FLAG[k]).join(", ") || t`нет`}`, [line(20, 80, 340, 80, C.metal, 4), ...b.keys.flatMap((k, i) => [line(45 + i * 64, 80, 45 + i * 64, 14, C.fog, 3), rect(45 + i * 64, 14, 44, 36, C.lamp), txt(67 + i * 64, 41, FLAG[k], 24, C.ink)])]),
    ];
    if (z === "lever") return [
      draw(120, t`Рычажок, положение ${b.lever ? t`Съёмка` : t`Проба`}`, [img("obj_lever", 130, 10, 100, 100, { fit: "contain" }), txt(70, 66, t`Проба`, 18, b.lever ? C.fog : C.lamp), txt(290, 66, t`Съёмка`, 18, b.lever ? C.lamp : C.fog)]),
      btns([!b.lever && btn("lever", t`Перевести в «Съёмка»`)]),
    ];
    if (z === "glass") return [draw(200, t`Перевёрнутое изображение пустого стула с газетой`, [rect(60, 5, 240, 190, "#24302f", { stroke: C.wood, sw: 8 }), img("obj_stool", 105, 42, 150, 145)]),
      text(l.said("hail") || b.lever ? t`Пустой стул, на нём аккуратно сложенная газета. Голос есть, а наводиться не на кого.` : t`Стул, на нём сложенная газета. Никого.`)];
    return [text(t`Сюда падают готовые полоски. Сейчас пусто.`)];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k.startsWith("sh")) { a.sh[+k[2]] = +v; c.fx("click"); }
    if (k === "token" && v !== "token") c.toast(t`Не лезет. Это не для монетника.`);
    if (act === "token:token") {
      c.fx("coin");
      if (!a.first) {
        a.first = true;
        c.line("sys", t`Жетон звякнул обратно в лоток. В решётке треск.`, "A");
        c.line("B", t`Опять кто-то там сидит? Мы закрылись!`);
        c.line("B", t`Девушка, у вас лицо слишком высоко. Опустите стул.`);
      } else if (a.sh.join("") !== "413") c.toast(t`Жетон вернулся: номер на колёсиках не тот. Его должны знать за стеной.`);
      else if (b.keys.join() !== ORDER01.join()) c.toast(t`Номер подошёл, но замок ходит вхолостую. Похоже, с той стороны подняты не те флажки.`);
      else { a.ok = true; c.toast(t`Замок сел на место.`); }
    }
    if (act === "hail") { a.hailed = true; c.speak(t`Вы меня видите?`, "hail"); c.line("B", t`Странно. Я вас слышу, а наводиться не на кого.`); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "key") { b.keys = toggle(b.keys, v); c.fx("click"); }
    if (k === "lever") {
      if (b.keys.join() === ORDER01.join()) { b.lever = true; c.fx("relay"); }
      else c.toast(t`Рычажок пружинит обратно. Сначала нужен полный набор знаков, слева направо, как их видит посетитель.`);
    }
  },
  done: (a, b) => a.ok && b.lever && a.hailed,
  onDone(c) { c.fx("flash", "both"); c.line("sys", t`Вспышка. На стене остались две служебные трубки: по ним слышно лучше, чем через решётку.`); },
  solve(a, b, ca) { Object.assign(a, { first: true, sh: [4, 1, 3], ok: true, hailed: true }); Object.assign(b, { keys: [...ORDER01], lever: true }); ca.line("B", t`Странно. Я вас слышу, а наводиться не на кого.`); },
  hints: [t`Осмотрите возврат монет.`, t`Значки читаются со стороны посетителя, слева направо.`, t`За стеной нажать месяц, рыбу, ключ. На колёсиках монетника набрать 4-1-3, снова опустить жетон, спросить у объектива. Рычажок перевести в «Съёмка».`],
  solution: t`Под монетой пробиты месяц, рыба, ключ. Флажки 4, 1, 3 - это номер на колёсиках монетника. Потом жетон и рычажок «Съёмка».`,
};

// ---------------------------------------------------------------- 02
// Ориентиры портрета cast_kid в долях высоты; верные - бант и вторая пуговица.
const TOP = [0.02, 0.11, 0.3], BOT = [0.755, 0.92, 0.99];
const SCALE = [0.78, 1, 1.22], SHIFT = [0, 26, 52];
type A2 = { scale: number; shift: number; flip: boolean; ok: boolean; got: boolean; turned: boolean; year: boolean; asked: boolean; mom: boolean };
type B2 = { top: number; bot: number; printed: boolean; hid: boolean; year: boolean; named: boolean; sat: boolean };
const KW = 208, KH = 260;

const mole = (x: number, y: number, r = 3): Shape => circ(x, y, r, "#2a1a14");
/** Портрет девочки; родинка всегда отдельным слоем, чтобы зеркальность читалась однозначно. */
const kid = (x: number, y: number, k: number, flip: boolean): Shape => grp([
  img("cast_kid", 0, 0, KW, KH, { fit: "fill", gray: true }), mole(KW * 0.637, KH * 0.438, 4),
], flip ? { x: x + KW * k, y, scale: k, flip: true } : { x, y, scale: k });

export const s02: Scene<A2, B2> = {
  id: "s02", chapter: 1, title: t`Фотография на память`, minutes: 7,
  bg: (r) => `booth_${r}`,
  init: () => ({
    A: { scale: 0, shift: 2, flip: false, ok: false, got: false, turned: false, year: false, asked: false, mom: false },
    B: { top: 0, bot: 2, printed: false, hid: false, year: false, named: false, sat: false },
  }),
  goalA: (a, b) => (!a.ok ? t`Совместить детскую карточку с царапинами на стекле` : !a.got ? (b.hid ? t`Открыть нишу за лотком` : t`Дождаться отпечатка`) : !a.turned ? t`Рассмотреть полоску с обеих сторон` : !a.year ? t`Назвать год` : t`Спросить о главном`),
  goalB: (b, l) => (!b.printed ? t`Выставить границы портрета и напечатать` : !b.hid ? t`Спрятать отпечаток за лотком` : !b.year ? t`Сверить дату с календарём` : l.said("mom") && !b.sat ? t`Перевести дух` : t`Слушать`),
  zonesA: (a, b) => [
    zone("glass", t`Старое стекло`, 50, 33, 23, 44), zone("niche", t`Ниша за лотком`, 50, 74, 40, 18), zone("mirror", t`Тёмное окно`, 9, 45, 17, 78),
    ...(a.turned ? [zone("grille", t`Решётка с голосом`, 28, 36, 13, 24)] : []),
  ],
  zonesB: (b) => [
    zone("board", t`Планшет с портретом`, 57, 36, 30, 52), zone("drawer", t`Лоток и полка за ним`, 57, 77, 26, 13), zone("calendar", t`Календарь`, 20, 78, 13, 14),
    ...(b.year ? [zone("grille", t`Переговорная решётка`, 88, 33, 13, 24)] : []),
  ],
  panelA(z, a, b, l) {
    if (z === "glass") {
      const k = SCALE[a.scale], x = 180 - (KW * k) / 2, y = 10 + SHIFT[a.shift];
      return [
        text(t`На стекле две старые царапины от упоров. Карточка должна лечь под них.`),
        draw(360, t`Детская карточка под стеклом с двумя царапинами`, [
          rect(0, 0, 360, 360, "#1b2629"), grp([kid(x, y, k, a.flip)], { clip: [0, 0, 360, 360] }),
          line(30, 10 + TOP[b.top] * KH, 330, 10 + TOP[b.top] * KH, C.pale, 3), line(30, 10 + BOT[b.bot] * KH, 330, 10 + BOT[b.bot] * KH, C.pale, 3),
        ]),
        dial("scale", t`Размер`, a.scale, 0, 2, [t`мелкий`, t`средний`, t`крупный`]), dial("shift", t`Высота`, a.shift, 0, 2, [t`вверху`, t`посередине`, t`внизу`]),
        btns([btn("flip", t`Отразить`, a.flip), main("fit", t`Прижать карточку`)]),
      ];
    }
    if (z === "niche") {
      if (!b.hid) return [text(t`Тугая металлическая крышка. Через щель видно пустую кассету.`)];
      if (!a.ok) return [text(t`В щели что-то белеет, но крышка держится на защёлке стекла. Сначала уложите карточку.`)];
      if (!a.got) return [text(t`В щели белеет бумага. Минуту назад там было пусто.`), btns([main("take", t`Сдвинуть крышку`)])];
      return [photo("photo_boothchild", t`Пожелтевшая полоска. На недостающем кадре женщина из-за шторы делает ребёнку рожки.`), text(t`Тот самый оборванный кадр. Женщина выглядывает из-за шторы и делает ребёнку рожки.`),
        a.turned ? paper(t`На обороте, чернилами: 12 октября 1986`) : btns([btn("turn", t`Перевернуть`)]), btns([a.turned && !a.year && main("year", t`Назвать год`)])];
    }
    if (z === "grille") return [
      text(!a.year ? t`Сначала назовите год.` : !l.said("yearB") ? t`На том конце шуршат страницы календаря.` : a.mom ? t`Дождя не слышно.` : t`Она ждёт.`),
      btns([a.year && l.said("yearB") && !a.asked && say("ask", t`«А вы дома меня как зовёте?»`), l.said("named") && !a.mom && say("mom", t`«Мам»`)]),
    ];
    return [text(t`За окном ночь, и стекло отражает как зеркало. Родинка под левым глазом: в отражении она тоже слева.`)];
  },
  panelB(z, b, l) {
    if (z === "board") return [
      paper(t`Верх по банту, низ по второй пуговице.`),
      draw(290, t`Контрольный портрет девочки с двумя рамками`, [
        rect(0, 0, 360, 290, "#2a1d18"), kid(76, 10, 1, true),
        line(60, 10 + TOP[b.top] * KH, 300, 10 + TOP[b.top] * KH, C.lamp, 4), line(60, 10 + BOT[b.bot] * KH, 300, 10 + BOT[b.bot] * KH, C.lamp, 4),
        ...(b.top === 1 && b.bot === 1 ? [] : [rect(304, 120, 52, 40, C.red), txt(330, 145, t`косо`, 16)]),
      ]),
      text(t`Родинка на этом экране слева.`),
      dial("top", t`Верхняя рамка`, b.top, 0, 2), dial("bot", t`Нижняя рамка`, b.bot, 0, 2), btns([!b.printed && main("print", t`Печать`)]),
    ];
    if (z === "drawer") return b.hid
      ? [text(t`Кассета за лотком закрыта. Отпечаток внутри, сухой и ровный.`)]
      : b.printed ? [photo("photo_boothchild", t`Свежая полоска с девочкой и рожками из-за шторы`), text(t`Свежий отпечаток. За лотком есть сухая ниша с металлической кассетой, выше следа воды.`), btns([main("hide", t`Спрятать отпечаток за лотком`)])]
        : [text(t`Пусто. За лотком сухая ниша с металлической кассетой.`)];
    if (z === "calendar") return [paper(t`Отрывной календарь. 12 октября 1986, воскресенье.`), btns([b.hid && l.said("strip") && !b.year && main("year", t`Назвать год`)])];
    return [text(l.said("mom") ? t`В трубке дыхание.` : t`Голос за стеной взрослый. Незнакомый.`), btns([l.said("ask") && !b.named && say("name", t`«Сёмга. Ты в три года сказала, что наша фамилия Сёмговы»`), l.said("mom") && !b.sat && main("sit", t`Сесть`)])];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k === "scale") a.scale = +v;
    if (k === "shift") a.shift = +v;
    if (k === "flip") a.flip = !a.flip;
    if (k === "fit") {
      if (b.top !== 1 || b.bot !== 1) c.toast(t`Царапины стоят странно: так голову не снимают. Наверное, упоры с той стороны ещё не выставлены.`);
      else if (a.scale !== 1 || a.shift !== 0) c.toast(t`Бант и вторая пуговица не попали на черты одновременно.`);
      else if (!a.flip) c.toast(t`По размеру ложится, но лицо будто не той стороной. Сверьте родинку.`);
      else { a.ok = true; c.fx("click"); c.toast(t`Карточка щёлкнула в пазах. Крышка ниши ослабла.`); }
    }
    if (k === "take") {
      a.got = true; c.fx("flash"); c.note("strip", t`Целая полоска`, t`Мой детский снимок без обрыва. Из-за шторы женщина делает мне рожки.`, "photo_boothchild");
      c.line("B", t`А у вас тоже под левым глазом родинка?`); c.speak(t`Да. А откуда вы знаете?`, "strip");
    }
    if (k === "turn") a.turned = true;
    if (k === "year") { a.year = true; c.speak(t`У меня две тысячи шестой. А на полоске восемьдесят шестой.`, "yearA"); }
    if (k === "ask") { a.asked = true; c.speak(t`А вы дома меня как зовёте?`, "ask"); }
    if (k === "mom") { a.mom = true; c.speak(t`Мам.`, "mom"); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "top") b.top = +v;
    if (k === "bot") b.bot = +v;
    if (k === "print") {
      if (b.top === 1 && b.bot === 1) { b.printed = true; c.fx("paper"); c.toast(t`Полоска в лотке.`); } else c.toast(t`Из планшета торчит красный край: «косо».`);
    }
    if (k === "hide") { b.hid = true; c.fx("click"); c.toast(t`Крышка закрыта.`); }
    if (k === "year") { b.year = true; c.speak(t`Восемьдесят шестой. Двенадцатое октября. Какой же ещё?`, "yearB"); }
    if (k === "name") { b.named = true; c.speak(t`Сёмга. Ты в три года сказала, что наша фамилия Сёмговы.`, "named"); c.flag({ recognized: true }); c.fx("silence", "both"); }
    if (k === "sit") { b.sat = true; }
  },
  done: (a, b) => a.mom && b.sat,
  onDone(c) { c.line("sys", t`Впервые за всё время смолкает дождь.`); },
  solve(a, b, ca, cb) {
    Object.assign(a, { scale: 1, shift: 0, flip: true, ok: true, got: true, turned: true, year: true, asked: true, mom: true });
    Object.assign(b, { top: 1, bot: 1, printed: true, hid: true, year: true, named: true, sat: true });
    ca.note("strip", t`Целая полоска`, t`Мой детский снимок без обрыва. Из-за шторы женщина делает мне рожки.`, "photo_boothchild");
    ca.speak(t`А вы дома меня как зовёте?`); cb.speak(t`Сёмга. Ты в три года сказала, что наша фамилия Сёмговы.`); cb.flag({ recognized: true }); cb.fx("silence", "both"); ca.speak(t`Мам.`);
  },
  hints: [t`Сначала за стеной надо выставить границы портрета.`, t`Сравните родинку на двух экранах: с какой она стороны?`, t`Рамки: бант и вторая пуговица (обе средние). Карточка: средний размер, вверху, отразить. Отпечаток спрятать за лотком, потом обеим назвать год.`],
  solution: t`Границы по банту и второй пуговице, карточка среднего размера, вверху, отражена. Отпечаток пролежал в нише двадцать лет.`,
};

// ---------------------------------------------------------------- 03
type A3 = { place: string; clip: boolean; told: boolean; got: boolean; read: boolean; sign: boolean; zoom: boolean };
type B3 = { place: string; pack: string[]; sent: "" | "wet" | "dry"; ver: number; strips: number[]; door: boolean; key: boolean };

const letters = (c: (i: number) => Shape[]) => SIGN.letters.flatMap((ch, i) => [rect(15 + i * 84, 15, 76, 90, C.metal, { rx: 4 }), txt(53 + i * 84, 84, ch, 64, C.paper), ...c(i)]);

export const s03: Scene<A3, B3> = {
  id: "s03", chapter: 1, title: t`Письмо через двадцать лет`, minutes: 9,
  // пока газету не сняли, она видна на стене
  bg: (r, st) => (r === "A" && st.place === "booth" && !(st as A3).clip ? "booth_news_A" : `${st.place}_${r}`),
  init: () => ({ A: { place: "booth", clip: false, told: false, got: false, read: false, sign: false, zoom: false }, B: { place: "booth", pack: [], sent: "", ver: 0, strips: [], door: false, key: false } }),
  goalA: (a, b) => (!a.clip ? t`Обыскать кабину` : !a.told ? t`Решить, что сказать маме` : !a.read ? t`Найти и прочесть письмо` : t`Помочь маме выйти к кассам`),
  goalB: (b) => (b.sent !== "dry" ? t`Сохранить слипшуюся копирку` : !b.door ? t`Открыть дверь к кассам` : !b.key ? t`Найти ключ от кассы` : t`Дождаться Аню`),
  zonesA: (a) => a.place === "booth"
    ? [zone("uph", t`Газета под краской`, 24, 71, 15, 26), zone("niche", t`Ниша за лотком`, 53, 74, 32, 18), zone("mirror", t`Тёмное окно`, 9, 45, 17, 78), zone("out", t`Выход в зал`, 91, 50, 17, 90)]
    : [zone("sign", t`Старая вывеска`, 10, 15, 18, 26), zone("jamb", t`Сорванный косяк`, 54, 55, 9, 50), zone("back", t`Назад в кабину`, 40, 88, 30, 14)],
  zonesB: (b) => b.place === "booth"
    ? [zone("desk", t`Стол с копиркой`, 18, 80, 20, 16), zone("shelf", t`Полка за лотком`, 57, 77, 26, 13), zone("door", t`Дверь к кассам`, 95, 50, 10, 84)]
    : [zone("sign", t`Вывеска над кабиной`, 10, 15, 18, 26), zone("bench", t`Скамья`, 57, 66, 24, 18), zone("back", t`Назад в лабораторию`, 40, 90, 30, 12)],
  panelA(z, a, b, l) {
    if (z === "uph") return [
      draw(250, t`Кусок старой газеты с фотографией железной двери`, [img("obj_news", 55, 0, 250, 250)]),
      text(t`Стену когда-то оклеили газетами и закрасили. Краска отошла, и лист снялся целиком. Газета у вас в кармане.`),
      paper(t`«Речная заря», октябрь 1986\n\nДВЕ ПОГИБШИЕ ПОДОЗРЕВАЮТСЯ В ХИЩЕНИИ ВЫРУЧКИ\n\nКассир Л. Ракитина и лаборантка В. Сомова найдены утром в затопленном багажном отделении речного вокзала.`),
      draw(270, t`Газетное фото: дверь с меловой надписью ПОЧТА, номер смыт`, [img("photo_mail", 0, 0, 360, 270, { fit: "cover", gray: true }), txt(180, 90, t`ПОЧТА`, 34, C.pale), path("M258 82q12 -12 24 0t24 0", C.fog, 5)]),
      text(t`Дверь с надписью мелом «ПОЧТА», дальше номер смыт.`),
      ...(a.told ? [] : [note(t`Что сказать маме? Этот выбор останется с вами до конца.`), btns([say("truth", t`«Ты сегодня погибла»`), say("up", t`«Тебе надо выйти наверх»`)])]),
    ];
    if (z === "niche") return [
      ...(b.sent === "dry" ? [a.got ? text(t`Сухой лист у вас. Текст на нём идёт справа налево.`) : text(t`Под крышкой плоский пакет, прижатый стеклом. Внутри сухая копирка.`)] : b.sent === "wet" ? [text(t`Пакет есть, но оттиск внутри расплылся в фиолетовое пятно. Бумага сохла без пресса. Расскажите об этом маме.`)] : [text(t`В кассете пока пусто.`)]),
      ...(a.got ? [draw(120, t`Зеркальный рукописный текст`, letter(true))] : []), btns([b.sent === "dry" && !a.got && main("take", t`Достать лист`)]),
    ];
    if (z === "mirror") return a.read ? [draw(120, t`Записка Лиды`, letter(false)), text(t`«Вера, если пропаду, проверь возвраты. Ключ от кассы в букве О. Лида»`)]
      : [text(t`За окном ночь, и тёмное стекло отражает как зеркало.`), btns([a.got && main("read", t`Поднести лист к стеклу`)])];
    if (z === "out" || z === "back") return [text(z === "out" ? t`Дверь сорвана много лет назад. За проёмом зал.` : t`Кабина в двух шагах.`), btns([main(z === "out" ? "go:hall" : "go:booth", z === "out" ? t`Выйти в зал` : t`Вернуться в кабину`)])];
    if (z === "sign") return [draw(120, t`Вывеска ФОТО, на второй букве О царапина в виде ключа`, letters((i) => (i === SIGN.key ? [icon("key", 38 + i * 84, 42, 30, C.lamp)] : []))), text(t`Буквы облезли. На одной, последней, кто-то выцарапал маленький ключ.`)];
    return [draw(230, t`Косяк двери. Следы задвижки внизу`, [rect(120, 5, 120, 220, C.wood), ...[40, 115, 190].map((y) => rect(112, y, 18, 24, C.metal)), ...(a.zoom ? [rect(128, 180, 60, 18, C.fog), circ(180, 189, 5, C.dark)] : [])]),
      text(a.zoom ? t`Если сравнить с газетным снимком, видно: под краской была задвижка. На уровне нижней петли.` : t`Двери нет, остались три петли. На газетном снимке этот косяк ещё целый.`), btns([!a.zoom && a.clip && btn("zoom", t`Увеличить газетный снимок`)])];
  },
  panelB(z, b) {
    if (z === "desk") return [
      text(t`Три мокрых листа копирки слиплись. Под ними почерк Лиды, но не разобрать.`), paper(t`Инструкция на обложке: «Оттиск проступает после полного высыхания. Хранить под прессом».`),
      text(b.pack.length ? t`Приготовлено: ${b.pack.map((x) => PACK[x]).join(", ")}.` : t`Что взять для пакета?`),
      btns(Object.keys(PACK).map((k) => btn(`pack:${k}`, PACK[k], b.pack.includes(k)))),
    ];
    if (z === "shelf") return [text(b.sent === "dry" ? t`Плоский пакет лежит в кассете под стеклом.` : b.sent === "wet" ? t`Проба в кассете. Оригинал остался, можно уложить иначе.` : t`Сухая полка с кассетой, выше следа воды.`), btns([b.sent !== "dry" && main("send", t`Положить пакет на полку`)])];
    if (z === "door") return [
      draw(260, t`Закрытая дверь, на косяке три бумажные полосы`, [img("obj_door", 100, 5, 160, 250, { fit: "fill" }), ...[0, 1, 2].flatMap((i) => [...(b.strips.includes(i) ? (i === 2 ? [rect(126, 204, 54, 16, C.fog), circ(170, 212, 5, C.dark)] : []) : [rect(116, 37 + i * 78, 120, 34, C.paper), hit(`strip:${i}`, [t`Верхняя полоса`, t`Средняя полоса`, t`Нижняя полоса`][i], 110, 29 + i * 78, 132, 50)])])]),
      text(b.door ? t`Открыто.` : t`Закрыто, а ручка не держит ничего. Косяк заклеен тремя бумажными полосами на уровне петель.`), btns([b.strips.includes(2) && !b.door && main("bolt", t`Отодвинуть задвижку`), b.door && main("go", t`Выйти в зал`)]),
    ];
    if (z === "back") return [text(t`Дверь открыта, до стола два шага.`), btns([main("back", t`Вернуться в лабораторию`)])];
    if (z === "sign") return [draw(120, t`Вывеска ФОТО, обе буквы О целы`, letters((i) => (i === SIGN.candy || i === SIGN.key ? [hit(`o:${i}`, i === SIGN.candy ? t`Первая буква О` : t`Последняя буква О`, 15 + i * 84, 15, 76, 90)] : []))), text(b.key ? t`Ключ у вас.` : t`Буквы объёмные, за каждую можно просунуть пальцы.`)];
    return [text(t`На скамье забытый детский шарф. Вокзальные часы, как всегда, бегут вперёд.`)];
  },
  actA(act, a, b, c) {
    if (act === "open:uph") c.give("clip");
    if (act === "open:uph" && !a.clip) { a.clip = true; c.fx("paper"); c.note("clip", t`Газетная вырезка`, t`«Две погибшие подозреваются в хищении выручки». На фото дверь «ПОЧТА», номер смыт.`, "photo_mail"); }
    if (act === "truth" || act === "up") {
      a.told = true; c.flag({ toldTruth: act === "truth" });
      if (act === "truth") { c.speak(t`Ты сегодня погибла.`); c.line("B", t`Тогда скажи где. Туда и не пойду.`); }
      else { c.speak(t`Тебе надо выйти наверх.`); c.line("B", t`Я уже пробовала. Там с той стороны шкафом прижало.`); }
    }
    if (act === "take") { a.got = true; c.fx("flash"); }
    if (act === "read") { a.read = true; c.note("letter", t`Записка Лиды`, t`«Вера, если пропаду, проверь возвраты. Ключ от кассы в букве О. Лида»`, "obj_paper"); c.speak(t`Тут письмо от Лиды. Она просит проверить возвраты.`); }
    if (act.startsWith("go:")) { a.place = act.slice(3); c.fx("relay"); }
    if (act === "open:sign") a.sign = true;
    if (act === "zoom") a.zoom = true;
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "pack") b.pack = toggle(b.pack, v);
    if (k === "send") {
      if (!b.pack.includes("env")) return c.toast(t`Голые листы прилипнут к полке. Их надо во что-то вложить.`);
      if (b.pack.includes("sponge")) return c.toast(t`С мокрой губкой внутри копирка никогда не высохнет.`);
      b.sent = b.pack.includes("glass") ? "dry" : "wet"; b.ver++; c.fx("paper");
      c.toast(b.sent === "dry" ? t`Пакет прижат стеклом и лежит ровно.` : t`Пробный лист лёг волной. Оригинал пока у вас.`);
    }
    if (k === "strip") { b.strips = toggle(b.strips, +v); c.fx("paper"); c.toast(v === "2" ? t`Под полосой задвижка, закрашенная вместе с косяком.` : t`Под полосой голая доска.`); }
    if (k === "bolt") { b.door = true; c.fx("clank"); c.line("sys", t`Задвижка подалась. За дверью зал и кассы.`, "B"); }
    if (act === "back") { b.place = "booth"; c.fx("relay"); }
    if (act === "go") { b.place = "hall"; c.fx("relay"); }
    if (k === "o") {
      if (+v === SIGN.candy) c.toast(t`За буквой фантик от «Мишки».`);
      else if (!b.key) { b.key = true; c.give("cashkey"); c.fx("coin"); c.toast(t`За буквой ключ на проволочном кольце.`); }
    }
  },
  done: (a, b) => a.read && a.told && b.sent === "dry" && b.door && b.key,
  solve(a, b, ca, cb) {
    ca.give("clip");
    Object.assign(a, { clip: true, got: true, read: true, sign: true, zoom: true }); Object.assign(b, { pack: ["env", "glass"], sent: "dry", strips: [2], door: true, key: true });
    cb.give("cashkey"); ca.note("clip", t`Газетная вырезка`, t`«Две погибшие подозреваются в хищении выручки». На фото дверь «ПОЧТА», номер смыт.`, "photo_mail");
    ca.note("letter", t`Записка Лиды`, t`«Вера, если пропаду, проверь возвраты. Ключ от кассы в букве О. Лида»`, "obj_paper"); a.place = "booth";
  },
  hints: [t`Где бумага переживёт наводнение?`, t`Прижмите копирку и прочтите отражение.`, t`Конверт и стекло, на полку за лотком. Аня читает лист в отражении на тёмном окне. Нижняя полоска у петли, задвижка, затем последняя буква О. Выбор, что сказать маме, за вами: он в газете под краской.`],
  solution: t`Копирка высохла в конверте под стеклом. Ключ за последней буквой О, задвижка под нижней полосой.`,
};
const PACK: Record<string, string> = { env: t`конверт`, glass: t`стекло`, sponge: t`губка` };
const letter = (flip: boolean): Shape[] => [
  rect(0, 0, 360, 120, C.paper),
  ...[t`Вера, если пропаду,`, t`проверь возвраты. Ключ от`, t`кассы в букве О. Лида`].map((s, i) => txt(180, 35 + i * 30, s, 22, "#3d3560", "middle", { flip })),
];
export type { Look };
