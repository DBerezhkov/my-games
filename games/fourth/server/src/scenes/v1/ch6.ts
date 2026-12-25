import { t } from "../../../../content/i18n.ts";
import type { Shape } from "../../../../shared/view.ts";
import { zone, type Ctx, type Look, type Scene } from "../../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hit, img, line, main, note, paper, path, photo, rect, say, text, toggle, txt } from "../../ui.ts";
import { slot } from "./ch1.ts";

// ---------------------------------------------------------------- 16
const W = [1, 2, 4, 6];
const FINGERS = [t`большой`, t`указательный`, t`средний`, t`безымянный`, t`мизинец`];
type A16 = { pick: number[]; sums: number[]; chan: number; ok: boolean };
type B16 = { who: string; w: number[]; trip: number; inside: boolean; peel: boolean; up: boolean };
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const weights = (act: string, on: number[]): Shape[] => W.flatMap((n, i) => [img("obj_weight", 8 + i * 89, 5, 78, 78, { fit: "contain", op: on.includes(n) ? 1 : 0.55 }), circ(47 + i * 89, 54, 17, C.dark, { op: 0.8 }), txt(47 + i * 89, 62, n, 24, on.includes(n) ? C.lamp : C.paper), hit(`${act}:${n}`, t`Гиря ${n}`, 8 + i * 89, 5, 78, 78, on.includes(n))]);
const palm = (x: number, y: number, k = 1): Shape => grp([path("M20 70C14 50 4 44 8 40S22 46 26 50L22 18q4 -6 9 0l4 26 2 -34q5 -6 10 0l0 34 6 -28q6 -4 9 2l-5 32 8 -16q6 -2 7 4L62 66q-4 22 -22 22T20 70z", C.pale, 2)], { x, y, scale: k });

export const s16: Scene<A16, B16> = {
  id: "s16", chapter: 6, title: t`Лифт на одного`, minutes: 6, water: 4,
  bg: (r) => `lift_${r}`,
  init: () => ({ A: { pick: [], sums: [], chan: -1, ok: false }, B: { who: "", w: [], trip: 0, inside: false, peel: false, up: false } }),
  start(c) { c.line("B", t`Вода дошла до надписи «ПОЧТА». Лифт берёт одного. На стене мелом девочка и женщина держатся за руки.`); },
  goalA: (a, b) => (b.trip < 2 ? t`Подобрать гири на схеме` : !a.ok ? t`Найти способ вызвать лифт изнутри` : t`Ждать`),
  goalB: (b) => (b.trip === 0 ? t`Отправить наверх Лиду` : b.trip === 1 ? t`Уравнять лифт для себя` : !b.up ? t`Найти кнопку внутри кабины` : t`Отдышаться`),
  zonesA: (_a, b) => [zone("scheme", t`Схема лифта`, 21, 42, 17, 70), ...(b.trip >= 2 ? [zone("wall", t`Обвалившаяся штукатурка`, 88, 42, 15, 52)] : [])],
  zonesB: (b) => [zone("dial", t`Табличка и нагрузка`, 19, 30, 10, 24), zone("slots", t`Гнёзда противовеса`, 50, 80, 38, 18), zone("lever", t`Рычаг снаружи`, 83, 48, 10, 46), ...(b.inside ? [zone("wall", t`Рисунок на стенке кабины`, 7, 45, 12, 44)] : [])],
  panelA(z, a, _b) {
    if (z === "wall") return [
      text(t`Под штукатуркой табличка «Внутренний вызов» и три канала под провода.`), draw(190, t`Три канала, цел только средний, он ведёт к рисунку ладони`, [line(20, 35, 150, 35, C.fog, 6), line(175, 35, 210, 35, C.red, 4, { dash: "4 6" }), line(20, 95, 250, 95, C.lamp, 6), line(20, 155, 110, 155, C.fog, 6), path("M125 145l20 20m0 -20l-20 20", C.red, 4), palm(262, 50), ...[0, 1, 2].map((i) => hit(`chan:${i}`, t`Канал ${i + 1}`, 10, 10 + i * 60, 240, 50, a.chan === i))]),
      ...(a.chan === 1 ? [text(t`Провод цел до самого конца: до рисунка маленькой ладони на внутренней стенке кабины, под средний палец.`), btns([!a.ok && say("tell", t`«Мам, под ладошкой. Надави на средний палец»`)])] : a.chan >= 0 ? [text(t`Этот перебит.`)] : []),
    ];
    return [
      text(t`Схема: кабина поднимется, если две гири вместе равны нагрузке. Гири 1, 2, 4 и 6. Нагрузку видно только внизу.`), draw(90, t`Четыре гири`, weights("pick", a.pick)),
      note(a.pick.length === 2 ? t`${a.pick[0]} + ${a.pick[1]} = ${sum(a.pick)}` : t`Выберите две гири.`), btns([a.pick.length === 2 && btn("save", t`Записать эту пару`)]), ...(a.sums.length ? [note(t`Записано для нагрузок: ${a.sums.join(", ")}`)] : []),
    ];
  },
  panelB(z, b) {
    if (z === "dial") return [paper(t`Один пассажир за рейс.\nУправление только с нижней площадки.`), note(t`Лида в мокрой одежде: 7 делений.`), note(t`Вера с сумкой: 5 делений.`)];
    if (z === "slots") return [text(t`Два гнезда под гири. После каждого рейса гири выпадают обратно.`), draw(90, t`Четыре гири`, weights("w", b.w)), note(b.w.length ? t`В гнёздах: ${b.w.join(" и ")}.` : t`Гнёзда пустые.`)];
    if (z === "lever") return b.trip < 2
      ? [btns([b.trip === 0 && btn("who:lida", t`Поедет Лида`, b.who === "lida"), btn("who:vera", t`Поеду я`, b.who === "vera")]), draw(100, t`Рычаг`, [img("obj_lever", 130, 0, 100, 100, { fit: "contain" })]), btns([main("go", t`Отправить кабину`)])]
      : [text(b.up ? t`Рычаг остался внизу.` : t`Рычаг снаружи. Из кабины до него не достать.`)];
    return [
      text(b.peel ? t`Под краем рисунка пять чуть заметных мест, по одному под каждым пальцем.` : t`Обведённая мелом маленькая ладонь. Край бумаги отстал от стенки.`), draw(220, t`Рисунок маленькой ладони`, [rect(80, 5, 200, 210, C.paper), grp([path("M20 70C14 50 4 44 8 40S22 46 26 50L22 18q4 -6 9 0l4 26 2 -34q5 -6 10 0l0 34 6 -28q6 -4 9 2l-5 32 8 -16q6 -2 7 4L62 66q-4 22 -22 22T20 70z", C.plum, 2)], { x: 90, y: 10, scale: 2.2 })]),
      btns(b.peel ? FINGERS.map((f, i) => btn(`press:${i}`, t`Надавить: ${f}`)) : [main("peel", t`Отогнуть край`)]),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "pick") a.pick = toggle(a.pick, +v).slice(-2);
    if (k === "save" && !a.sums.includes(sum(a.pick))) a.sums.push(sum(a.pick));
    if (k === "chan") a.chan = +v;
    if (k === "tell") { a.ok = true; c.speak(t`Мам, под ладошкой. Надави на средний палец.`, "palm"); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "who") { if (b.trip === 0 && v === "vera") return c.line("B", t`Лида сейчас на ногах не стоит. Кто меня отправит?`, "B"); b.who = v; }
    if (k === "w") b.w = toggle(b.w, +v).slice(-2);
    if (k === "go") {
      if (!b.who) return c.toast(t`Кто поедет?`);
      const need = b.who === "lida" ? 7 : 5;
      if (b.w.length < 2) return c.toast(t`Нужны две гири: гнёзда противовеса не должны пустовать.`);
      if (sum(b.w) !== need) return c.toast(sum(b.w) > need ? t`Кабина дёрнулась вверх и заклинила. Противовес тяжелее.` : t`Кабина просела. Противовес легче.`);
      b.w = []; b.trip++; c.fx("clank");
      if (b.trip === 1) { b.who = ""; c.line("lida", t`Я вам кабину сразу обратно. Верка, не задерживайся.`, "both"); c.toast(t`Лида наверху. Пустая кабина вернулась.`); }
      else { b.inside = true; c.speak(t`Ань, я не дотянусь. Рычаг снаружи, а я уже внутри.`); }
    }
    if (k === "peel") b.peel = true;
    if (k === "press") { if (v === "2") { b.up = true; c.fx("silence", "both"); c.fx("relay"); } else c.toast(t`Под этим пальцем просто бумага.`); }
  },
  done: (a, b) => a.ok && b.up,
  onDone(c) { c.line("sys", t`В трубке тишина.`); c.line("B", t`А я всё думала, зачем ты тогда тут руку обвела.`); c.line("B", t`Я у кабины. Галерея шла по кругу под вокзалом.`); },
  solve(a, b) { Object.assign(a, { sums: [7, 5], chan: 1, ok: true }); Object.assign(b, { trip: 2, inside: true, peel: true, up: true }); },
  hints: [t`Первой поднимается Лида.`, t`Найдите сохранившийся канал на схеме Ани.`, t`1 + 6 для Лиды, затем 1 + 4 для Веры. Вере нажать кнопку под средним пальцем маленькой ладони.`],
  solution: t`Гири 1 и 6, потом 1 и 4. Кнопка внутреннего вызова под средним пальцем ладошки.`,
};

// ---------------------------------------------------------------- 17
type A17 = { warn: boolean; grad: boolean; now: boolean; tall: boolean; gave: string };
type B17 = { gave: string };
export const s17: Scene<A17, B17> = {
  id: "s17", chapter: 6, title: t`Сёмга`, minutes: 5,
  bg: (r) => `booth_${r}`,
  init: () => ({ A: { warn: false, grad: false, now: false, tall: false, gave: "" }, B: { gave: "" } }),
  start(c) { c.line("B", t`Лида уже с людьми. А я на один сеанс останусь.`); c.line("sys", t`Внизу гаснут лампы нижнего этажа. Сверху слышны голоса спасателей.`, "B"); },
  goalA: (a) => (!a.warn ? t`Прочесть предупреждение на полосках` : !a.grad ? t`Рассказать о дедушке` : t`Сохранить то, о чём просит мама`),
  goalB: (_b, l) => (!l.said("grad") ? t`Слушать Аню` : t`Расспросить Аню и сохранить то, о чём она просит`),
  zonesA: (a) => [zone("strips", t`Две полоски в лотке`, 50, 74, 40, 18), zone("grille", t`Трубка`, 28, 36, 13, 24), ...(a.grad ? [zone("glass", t`Стекло`, 50, 33, 23, 44)] : [])],
  zonesB: (_b, l) => [zone("grille", t`Трубка`, 88, 33, 13, 24), ...(l.said("grad") ? [zone("glass", t`Предметное стекло`, 57, 36, 30, 52)] : [])],
  panelA(z, a, _b, l) {
    if (z === "strips") return [draw(150, t`Две прозрачные полоски, сложенные вместе`, [rect(40, 20, 280, 110, C.paper, { op: 0.9 }), txt(180, 62, t`После проявления останется`, 17, C.ink), txt(180, 86, t`одна жизнь. Вторая сохранится`, 17, C.ink), txt(180, 110, t`только на бумаге.`, 17, C.ink)]), btns([!a.warn && say("warn", t`Пересказать маме`)])];
    if (z === "glass") return [text(a.gave ? t`Фотография под стеклом.` : t`Под стекло можно положить одну вещь на память.`), ...(a.gave ? [] : [slot("keep", t`Положить под стекло`, ["token", "card", "bandage"])])];
    return [
      ...(a.warn && !a.grad ? [photo("photo_grad", t`Выпускной: девушка и седой дедушка в светлом пиджаке`), btns([say("grad", t`«Это мы с дедом в день выпускного»`)])] : []),
      btns([a.grad && !l.said("a:mit") && say("mit", t`«Варежки мне дед вязал»`), l.said("ask1") && !a.now && say("now", t`«Чёлку до сих пор сама стригу»`), l.said("ask2") && !a.tall && say("tall", t`«Я тебя уже на полголовы переросла»`)]), ...(a.tall ? [text(t`Дальше только снимок.`)] : []),
    ];
  },
  panelB(z, b, l) {
    if (z === "glass") return [text(b.gave ? t`Варежка под стеклом.` : t`Под стекло можно положить одну вещь на память.`), ...(b.gave ? [] : [slot("keep", t`Положить под стекло`, ["wrap", "button", "mitten"].filter((x) => x !== "mitten" || l.has("mitten")))])];
    return [text(l.said("grad") ? t`Она взрослая. Говорит, как дедушка: сначала молчит, потом сразу всё.` : t`Трубка тёплая от руки.`),
      btns([l.said("grad") && !l.said("want") && say("want", t`«Хочу, чтобы осталось, как я смешила тебя из-за шторы»`), l.said("grad") && !l.said("ask1") && say("ask1", t`«Расскажи мне, какая ты теперь»`), l.said("now") && !l.said("ask2") && say("ask2", t`«Ну хоть высокая?»`)])];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "warn") { a.warn = true; c.speak(t`Мам, тут предупреждение. После проявления останется одна жизнь. Вторая сохранится только на бумаге.`, "warn"); }
    if (k === "grad") { a.grad = true; c.speak(t`У меня есть снимок. Мы с дедом в день выпускного.`, "grad"); c.line("B", t`Песочный пиджак, да? Он в нём тебя из роддома забирал.`); c.note("grad", t`Мы с дедом`, t`Выпускной. Теперь я знаю, почему дед так берёг этот пиджак.`, "photo_grad"); }
    if (k === "mit") c.speak(t`Варежки мне дед вязал. Даже летом одну в карман совал.`, "a:mit");
    if (k === "now") { a.now = true; c.speak(t`Чёлку до сих пор сама стригу. А так на тебя похожа.`, "now"); }
    if (k === "tall") { a.tall = true; c.speak(t`Я тебя уже на полголовы переросла.`, "tall"); }
    if (k === "keep") {
      if (v === "token") return c.speak(t`Это папина сдача.`);
      if (v === "bandage") return c.speak(t`Я порезалась, пока коробку открывала.`);
      if (!c.said("want")) return c.toast(t`Сначала спросите маму, что она хочет унести с собой.`);
      a.gave = v; c.fx("click");
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "want") c.speak(t`Хочу, чтобы осталось, как я смешила тебя из-за шторы.`, "want");
    if (k === "ask1") c.speak(t`Расскажи мне, какая ты теперь.`, "ask1");
    if (k === "ask2") c.speak(t`Ну хоть высокая?`, "ask2");
    if (k === "keep") {
      if (v === "wrap") return c.speak(t`С горбушки я всегда начинала.`);
      if (v === "button") return c.speak(t`Таких у нас целая банка.`);
      if (!c.said("a:mit")) return c.toast(t`Сначала спросите Аню, что дорого ей.`);
      b.gave = v; c.fx("click");
    }
  },
  done: (a, b) => a.gave === "card" && b.gave === "mitten" && a.tall,
  solve(a, b, ca, cb) {
    Object.assign(a, { warn: true, grad: true, now: true, tall: true, gave: "card" }); b.gave = "mitten";
    ca.speak(t`После проявления останется одна жизнь. Вторая сохранится только на бумаге.`); cb.speak(t`Расскажи мне, какая ты теперь.`); ca.speak(t`Чёлку до сих пор сама стригу. А так на тебя похожа.`); cb.speak(t`Ну хоть высокая?`); ca.speak(t`Я тебя уже на полголовы переросла.`);
  },
  hints: [t`Скажите, что хотите унести.`, t`Вспомните шутку и дедов подарок.`, t`Аня кладёт детское фото, Вера варежку. Остальное договорите по трубке.`],
  solution: t`Под стеклом детский снимок и варежка: рожки из-за шторы и дедов подарок.`,
};

// ---------------------------------------------------------------- 18
type A18 = { eye: string; chair: number; hand: boolean; saved: number };
type B18 = { eye: string; lens: number; curtain: boolean; palm: boolean; smile: boolean; prints: number };
const VOTES: Record<string, string> = { home: t`Оставить снимок нам`, archive: t`Отдать снимок в архив`, both: t`Увидеть оба` };
const EYES: Record<string, string> = { down: t`вниз`, lens: t`прямо в объектив`, side: t`на штору` };
const votePanel = (l: Look, me: "A" | "B") => {
  const o = me === "A" ? "B" : "A";
  return [
    text(t`Обе спасены, улики дошли. Осталось решить судьбу снимка.`),
    paper(t`Оставить снимок нам. Двадцать лет вместе, и только вы двое помните ночь разговора. Снимок останется дома.\n\nОтдать снимок в архив. Двадцать лет вместе, но разговор останется лишь на музейном снимке. Вы обе забудете ночь у кабины.`),
    btns(Object.entries(VOTES).map(([k, v]) => btn(`vote:${k}`, v, l.votes[me] === k))), note(t`Выбор напарника: ${l.votes[o] ? VOTES[l.votes[o]!] : t`пока нет`}.`),
    ...(l.votes.A && l.votes.B && l.votes.A !== l.votes.B ? [text(t`Вы выбрали разное. Обсудите, времени сколько угодно.`, "warn")] : []),
  ];
};
const agreed = (l: Look) => !!l.votes.A && l.votes.A === l.votes.B;
const half = (n: number, b: { lens: number }): Shape[] => [rect(0, 0, 360, 270, "#15100e"), grp([img("cast_vera", 12, 40 - b.lens * 16, 170, 225, { fit: "contain", gray: true })], { clip: [0, 0, 180, 270] }), ...(n >= 3 ? [img("obj_handB", 120, 130, 60, 80, { fit: "contain", gray: true })] : []), line(180, 0, 180, 270, C.fog, 1, { dash: "4 6" })];

export const s18: Scene<A18, B18> = {
  id: "s18", chapter: 6, title: t`Четвёртый снимок`, minutes: 4,
  bg: (r) => `booth_${r}`,
  init: () => ({ A: { eye: "side", chair: 0, hand: false, saved: 0 }, B: { eye: "side", lens: 0, curtain: false, palm: false, smile: false, prints: 0 } }),
  start(c) { c.line("A", t`Четыре вспышки. Ты снимаешься слева, я потом доснимаю себя справа.`); },
  goalA: (a, b, l) => (a.saved === 3 && !agreed(l) ? t`Решить судьбу снимка вместе` : a.saved === 3 && !l.said("smile") ? t`Сказать маме главное` : b.prints > a.saved ? t`Совместить кадр ${a.saved + 1}` : t`Рассказать маме, как встать`),
  goalB: (b, l) => (b.prints === 3 && !agreed(l) ? t`Решить судьбу снимка вместе` : b.prints < 4 ? t`Сняться для кадра ${b.prints + 1}` : t`Ждать Аню`),
  zonesA: (a) => [zone("niche", t`Ниша с отпечатками`, 50, 74, 40, 18), ...(a.saved >= 3 ? [zone("fate", t`Судьба снимка`, 9, 45, 17, 78), zone("grille", t`Трубка`, 28, 36, 13, 24)] : [])],
  zonesB: (b) => [zone("seat", t`Место перед объективом`, 57, 36, 30, 52), ...(b.prints >= 3 ? [zone("fate", t`Судьба снимка`, 18, 80, 20, 16)] : [])],
  panelA(z, a, b, l) {
    if (z === "fate") return votePanel(l, "A");
    if (z === "grille") return [text(agreed(l) ? t`Осталась последняя вспышка.` : t`Сначала решите, что будет со снимком.`), btns([agreed(l) && !l.said("smile") && say("smile", t`«Мам, улыбнись. У нас получилось»`)])];
    const n = a.saved + 1;
    if (a.saved === 4) return [photo("photo_together", t`Две женщины рядом, ладони касаются на границе кадра`)];
    if (b.prints < n) return [text(n === 1 ? t`Ниша пустая. Ждём первый отпечаток.` : t`Сохранено кадров: ${a.saved}. Следующий отпечаток мама ещё не оставила.`), note([t`На первом обе смотрят прямо.`, t`На втором надо выровнять лица: мама поднимет объектив, вы опустите стул.`, t`На третьем откройте штору и протяните руку с двух сторон.`, t`На четвёртом она должна улыбнуться.`][a.saved])];
    const fixed = n === 1 ? a.eye === "lens" : n === 2 ? a.chair === 1 : n === 3 ? a.hand : true;
    return [
      text(t`Отпечаток ${n}. Слева мама, справа пусто. Камера из салона доснимет правую половину.`),
      n === 4 ? photo("photo_together", t`Две женщины рядом, ладони касаются на границе кадра`) : draw(270, t`Коллаж: слева мама, справа вы`, [...half(n, b), grp([img("cast_anna", 188, (n === 1 ? 24 : 24 - 16 * (1 - a.chair) + 0), 170, 225, { fit: "contain", gray: true, op: fixed ? 1 : 0.75 })]), ...(n === 2 ? [line(0, 92, 180, 92, C.lamp, 2), line(180, a.chair === 1 ? 92 : 76, 360, a.chair === 1 ? 92 : 76, C.lamp, 2)] : []), ...(n === 3 && a.hand ? [img("obj_handA", 180, 130, 60, 80, { fit: "contain", gray: true })] : [])]),
      ...(n === 1 ? [btns(Object.entries(EYES).map(([k, v]) => btn(`eye:${k}`, t`Смотреть ${v}`, a.eye === k)))] : []), ...(n === 2 ? [dial("chair", t`Опустить стул, шагов`, a.chair, 0, 3)] : []), ...(n === 3 ? [btns([btn("hand", t`Подставить ладонь`, a.hand)])] : []), btns([main("save", t`Сохранить коллаж`)]),
    ];
  },
  panelB(z, b, l) {
    if (z === "fate") return votePanel(l, "B");
    const n = b.prints + 1;
    if (n > 4) return [text(t`Четвёртый отпечаток в нише. Теперь всё у Ани.`)];
    return [
      draw(270, t`Видоискатель: вы слева, правая половина пустая`, [...half(b.palm ? 3 : 1, b), ...(b.curtain ? [] : [rect(0, 0, 26, 270, C.plum)]), ...(n === 2 ? [line(0, 92, 180, 92, C.lamp, 2)] : []), ...(b.smile ? [txt(90, 258, t`улыбка`, 14)] : [])]),
      ...(n === 1 ? [btns(Object.entries(EYES).map(([k, v]) => btn(`eye:${k}`, t`Смотреть ${v}`, b.eye === k)))] : []), ...(n === 2 ? [dial("lens", t`Поднять объектив, делений`, b.lens, 0, 3)] : []), ...(n === 3 ? [btns([btn("curtain", t`Отвести штору`, b.curtain), btn("palm", t`Приложить ладонь к краю`, b.palm)])] : []),
      ...(n === 4 ? [btns([l.said("smile") && btn("smileB", t`Улыбнуться в пустую половину`, b.smile)]), ...(!agreed(l) ? [text(t`Перед последним снимком решите вместе, что с ним будет.`)] : !l.said("smile") ? [text(t`Аня молчит в трубку. Подождите.`)] : [])] : []), btns([main("shoot", t`Спуск`)]),
    ];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k === "vote") { c.vote(v); if (c.votes.A && c.votes.A === c.votes.B) c.flag({ ending: v as "home" }); }
    if (k === "eye") a.eye = v;
    if (k === "chair") a.chair = +v;
    if (k === "hand") a.hand = !a.hand;
    if (k === "smile") c.speak(t`Мам, улыбнись. У нас получилось.`, "smile");
    if (k === "save" && b.prints > a.saved) {
      const n = a.saved + 1;
      if (n === 1 && a.eye !== "lens") return c.toast(t`Вы смотрите мимо. На этом кадре обе смотрят прямо.`);
      if (n === 2 && a.chair !== 1) return c.toast(t`Линии глаз не сошлись.`);
      if (n === 3 && !a.hand) return c.toast(t`Мамина ладонь на краю кадра, а с вашей стороны пусто.`);
      a.saved = n; c.fx(n === 4 ? "piano4" : "piano"); c.toast(t`Кадр ${n} сохранён.`);
      if (n === 4) c.note("together", t`Четвёртый снимок`, t`Мы вдвоём. Двадцать лет и одна граница посередине.`, "photo_together");
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "vote") { c.vote(v); if (c.votes.A && c.votes.A === c.votes.B) c.flag({ ending: v as "home" }); }
    if (k === "eye") b.eye = v;
    if (k === "lens") b.lens = +v;
    if (k === "curtain") { b.curtain = !b.curtain; if (!b.curtain) b.palm = false; }
    if (k === "palm") { if (!b.curtain) return c.toast(t`Штора закрывает край кадра.`); b.palm = !b.palm; }
    if (k === "smileB") b.smile = true;
    if (k === "shoot") {
      const n = b.prints + 1;
      if (n === 1 && b.eye !== "lens") return c.toast(t`Вы смотрите мимо объектива.`);
      if (n === 2 && b.lens !== 1) return c.toast(t`Глаза не на линии. Объектив нужно сдвинуть на одно деление.`);
      if (n === 3 && !b.palm) return c.toast(t`Аня просила протянуть руку к краю.`);
      if (n === 4 && !agreed(c)) return c.toast(t`Сначала решите вместе, что будет со снимком.`);
      if (n === 4 && !b.smile) return c.toast(t`Ещё рано. Дождитесь Ани.`);
      b.prints = n; c.fx("flash"); c.toast(t`Отпечаток ${n} в нише.`);
    }
  },
  done: (a, b, l) => a.saved === 4 && b.prints === 4 && agreed(l),
  solve(a, b, ca) {
    // Пропуск доводит до выбора: судьбу снимка, улыбку и последнюю вспышку игроки всё равно решают сами.
    Object.assign(a, { eye: "lens", chair: 1, hand: true, saved: Math.max(3, a.saved) }); Object.assign(b, { eye: "lens", lens: 1, curtain: true, palm: true, prints: Math.max(3, b.prints) }); ca.fx("piano");
  },
  hints: [t`Подровняйте лица.`, t`Откройте штору и протяните руку.`, t`Первый кадр: обе прямо. Второй: объектив на 1, стул на 1. Третий: штора и ладони. Потом выберите один вариант вдвоём, Аня просит улыбнуться, Вера снимает, Аня сохраняет.`],
  solution: t`Лица на одной линии, ладони на границе кадра. Осталось решить судьбу снимка и снять четвёртый.`,
};

// ---------------------------------------------------------------- эпилоги
const ALBUM = [["photo_school", t`Первый класс`, t`Она сама отрезала чёлку`], ["photo_grad", t`Выпускной`, t`Папа дожил`], ["photo_together", t`Мы одного роста`, t`Мы одного роста`]] as const;
type E = { seen: string[]; done: boolean; asked?: boolean };
const base = { chapter: 7, minutes: 3, hints: [t`Осмотрите всё, что вас окружает.`, t`Досмотрите до конца.`, t`Коснитесь последней вещи.`] as [string, string, string], solution: "" };
const album = (role: 0 | 1, i: string) => ALBUM.flatMap((p, n) => (String(n) === i ? [photo(p[0], p[1 + role]), note(p[1 + role])] : []));

export const home: Scene<E, E> = {
  ...base, id: "home", title: t`Дома`,
  bg: (r) => `kitchen_${r}`,
  init: () => ({ A: { seen: [], done: false }, B: { seen: [], done: false } }),
  start(c) {
    c.line("B", c.flags.toldTruth ? t`Спасибо, что тогда сказала.` : t`Ты всё-таки вывела меня наверх.`);
    if (!c.flags.boughtBread) c.line("B", t`Ну вот. Опять без хлеба.`);
  },
  goalA: (a) => (a.done ? t`Смотреть на снимок` : t`Досмотреть альбом и подурачиться`), goalB: (b) => (b.done ? t`Завтракать` : t`Проверить молоко`),
  zonesA: () => [zone("album", t`Семейные снимки`, 24, 82, 24, 18), zone("mom", t`Мама напротив`, 52, 42, 24, 38), zone("table", t`Стол`, 52, 78, 28, 26)],
  zonesB: () => [zone("album", t`Семейные снимки`, 48, 28, 20, 32), zone("milk", t`Бутылка молока`, 21, 58, 10, 42), zone("table", t`Стол`, 50, 78, 32, 26)],
  panelA(z, a, _b, l) {
    if (z === "album") return [btns(ALBUM.map((p, i) => btn(`ph:${i}`, p[1], a.seen.at(-1) === String(i)))), ...album(0, a.seen.at(-1) ?? "")];
    if (z === "table") return [text(l.flags.boughtBread ? t`Две тарелки и хлеб. Горбушку уже срезали.` : t`Две тарелки. Хлеба нет.`), ...(l.flags.boughtBread ? [draw(130, t`Хлеб`, [img("obj_bread", 115, 0, 130, 130, { fit: "contain" })])] : [])];
    return [draw(260, t`Мама за столом`, [img("cast_vera48", 80, 20, 200, 240, { fit: "contain" }), ...(a.done ? [img("obj_horns", 190, 0, 90, 90, { fit: "contain" })] : [])]), btns([!a.done && main("horns", t`Сделать маме рожки`)])];
  },
  panelB(z, b, l) {
    if (z === "album") return [btns(ALBUM.map((p, i) => btn(`ph:${i}`, p[2], b.seen.at(-1) === String(i)))), ...album(1, b.seen.at(-1) ?? "")];
    if (z === "table") return [text(l.flags.boughtBread ? t`Две тарелки. Аня принесла хлеб.` : t`Две тарелки. Хлеба нет, зато есть молоко.`)];
    return [draw(170, t`Бутылка молока`, [img("obj_milk", 100, 0, 160, 170, { fit: "contain" })]), text(b.done ? t`Тёплое. Можно пить.` : t`Надо проверить, не горячее ли.`), btns([!b.done && main("cheek", t`Приложить к щеке`)])];
  },
  actA(act, a, _b, c) { if (act.startsWith("ph:")) a.seen.push(act.slice(3)); if (act === "horns") { a.done = true; c.fx("piano4", "both"); c.line("sys", t`На кухне смеются двое.`); } },
  actB(act, b, c) { if (act.startsWith("ph:")) b.seen.push(act.slice(3)); if (act === "cheek") { b.done = true; c.line("B", t`В самый раз.`); if (c.flags.boughtBread) c.line("B", t`И хлеб купила. Надо же.`); } },
  done: (a, b) => a.done && b.done,
  solve(a, b) { a.done = b.done = true; },
};

export const archive: Scene<E, E> = {
  ...base, id: "archive", title: t`В архиве`,
  bg: (r) => `museum_${r}`,
  init: () => ({ A: { seen: [], done: false, asked: false }, B: { seen: [], done: false } }),
  start(c) { c.line("sys", t`Музей речного транспорта. Витрина стоит посередине зала, и люди смотрят в неё с двух сторон.`); },
  goalA: (a) => (a.asked ? t`Послушать ответ` : t`Рассмотреть снимок в витрине`), goalB: (b) => (b.done ? t`Идти домой` : t`Рассмотреть снимок в витрине`),
  zonesA: () => [zone("case", t`Витрина`, 50, 66, 22, 26), zone("glass", t`Отражение в стекле`, 50, 47, 38, 11)],
  zonesB: () => [zone("case", t`Витрина`, 49, 58, 22, 26), zone("glass", t`Отражение в стекле`, 49, 37, 42, 14)],
  panelA(z, a) {
    if (z === "case") return [photo("photo_together", t`Двойная экспозиция: две женщины касаются ладонями`), paper(t`Неизвестный автор. Двойная экспозиция. Предположительно мать и дочь.`), btns([!a.seen.includes("k") && say("cardigan", t`«Смотри, у неё твоя кофта»`)])];
    return [mirror("cast_anna", a.done), btns([a.seen.includes("k") && !a.asked && say("age", t`«Мам, ты сейчас сколько лет мне дашь?»`)])];
  },
  panelB(z, b, l) {
    if (z === "case") return [photo("photo_together", t`Двойная экспозиция: две женщины касаются ладонями`), paper(t`Неизвестный автор. Двойная экспозиция. Предположительно мать и дочь.`)];
    return [mirror("cast_vera48", b.done), btns([l.said("age") && !b.done && main("hat", t`Поправить на ней шапку`)])];
  },
  actA(act, a, _b, c) {
    if (act === "cardigan") { a.seen.push("k"); c.speak(t`Смотри, у неё твоя кофта.`); c.line("B", t`Таких полгорода носило.`); }
    if (act === "age") { a.asked = a.done = true; c.speak(t`Мам, ты сейчас сколько лет мне дашь?`, "age"); }
  },
  actB(act, b, c) { if (act === "hat") { b.done = true; c.speak(t`Четыре. Пока шапку не наденешь.`); c.fx("piano4", "both"); } },
  done: (a, b) => a.done && b.done,
  onDone(c: Ctx) { c.line("sys", t`В стекле две фигуры складываются в одно целое отражение.`); },
  solve(a, b) { a.done = b.done = true; a.asked = true; },
};
const mirror = (me: string, hat: boolean) => draw(260, t`Два отражения в стекле витрины`, [rect(0, 0, 360, 260, "#4d5d60"), img("cast_vera48", 20, 30, 170, 230, { fit: "contain", op: me === "cast_vera48" ? 0.7 : 0.35 }), img("cast_anna", 170, 30, 170, 230, { fit: "contain", op: me === "cast_anna" ? 0.7 : 0.35 }), ...(hat ? [img("obj_hat", 205, 5, 100, 90, { fit: "contain", op: 0.8 })] : [])]);

export const creditsScene: Scene<{}, {}> = {
  ...base, id: "credits", title: t`Четвёртый снимок`,
  bg: (r) => `hall_${r}`,
  init: () => ({ A: {}, B: {} }),
  goalA: () => t`Дело закрыто`, goalB: () => t`Дело закрыто`,
  zonesA: () => ENDZ, zonesB: () => ENDZ,
  panelA: (z) => endPanel(z), panelB: (z) => endPanel(z),
  actA() {}, actB() {}, done: () => false, solve() {},
};
const ENDZ = [zone("news", t`Газета от 18 октября 1986-го`, 32, 60, 26, 24), zone("card", t`Открытка`, 64, 60, 24, 24)];
const endPanel = (z: string) => z === "news"
  ? [paper(t`«Речная заря», 18 октября 1986\n\nКассир Ракитина дала показания. Возбуждено дело о хищениях на речном вокзале. От должности отстранён А. П. Климов.`)]
  : [photo("photo_boat", t`Две смеющиеся женщины в лодке`), paper(t`От Лиды. С двадцатой годовщиной нашего второго дня рождения.\n\nШтамп: 2006`)];
