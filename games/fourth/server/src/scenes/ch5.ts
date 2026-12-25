import { t } from "../../../content/i18n.ts";
import type { Shape, Widget } from "../../../shared/view.ts";
import { zone, type Ctx, type Look, type Scene } from "../types.ts";
import { btn, btns, C, dial, draw, grp, hit, img, line, main, note, paper, photo, rect, rest, say, text, txt } from "../ui.ts";

// ---------------------------------------------------------------- 13
/** Выпускной: на новой версии рядом с дедом проступает Вера. */
const grad = (mom: boolean) => photo("photo_grad", mom ? t`Выпускной: Аня, дед и мама, мама поправляет ей чёлку` : t`Выпускной: Аня и дед, рядом пустое место`, mom ? [img("cast_vera", 4, 78, 150, 210, { fit: "contain", gray: true, op: 0.92 })] : []);
type A13 = { grad: boolean; box: 0 | 1 | 2; now: boolean; tall: boolean };
type B13 = { mit: boolean };
const noteGrad = (c: Ctx) => c.note("grad", t`Выпускной втроём`, t`Раньше на снимке были мы с дедом. Теперь рядом мама, поправляет мне чёлку.`, "photo_grad");
const trial = (c: Ctx) => { c.line("B", t`Пока карточка у нас, я этот разговор помню.`); c.line("A", t`А если отдать, останется только фотография.`); c.line("B", t`Зато я тебя растила. Это-то уже было?`); c.line("A", t`Да. Ты там мне весь вечер чёлку поправляла.`); };

export const s13: Scene<A13, B13> = {
  id: "s13", chapter: 5, title: t`Сёмга`, minutes: 5, linger: true,
  bg: (r) => `booth_${r}`,
  init: () => ({ A: { grad: false, box: 0, now: false, tall: false }, B: { mit: false } }),
  start(c) { c.line("B", t`Лида с людьми, её чаем поят. Я у спасателя минуту выпросила. Он в дверях стоит.`); },
  goalA: (a, _b, l) => (!a.grad ? t`Посмотреть, что творится с выпускным снимком` : a.box < 2 ? t`Проверить, что делает архивная коробка` : l.said("ask1") ? t`Рассказать о себе` : t`Слушать маму`),
  goalB: (b, l) => (!l.said("back") ? t`Слушать Аню` : !b.mit ? t`Достать варежку` : t`Расспросить Аню`),
  zonesA: (a) => [zone("folder", t`Папка с фотографиями`, 26, 86, 22, 18), ...(a.grad ? [zone("box", t`Коробка для архива`, 50, 74, 40, 18)] : []), ...(a.box === 2 ? [zone("grille", t`Трубка`, 28, 36, 13, 24)] : [])],
  zonesB: (_b, l) => [zone("box", t`Коробка для архива на стойке`, 18, 80, 20, 16), zone("grille", t`Трубка`, 88, 33, 13, 24), ...(l.said("back") ? [zone("pocket", t`Карман кофты`, 57, 77, 26, 13)] : [])],
  panelA(z, a, _b, l) {
    if (z === "folder") return [grad(a.grad), a.grad ? text(t`Теперь нас трое. Она поправляет мне чёлку.`) : text(t`Мы с дедом. Слева всегда было пусто, а сейчас там что-то проступает.`), btns([!a.grad && main("look", t`Всмотреться`)])];
    if (z === "box") return [
      paper(t`В архив вокзала. Контрольные отпечатки.`),
      photo("photo_boothchild", a.box === 1 ? t`Снимок за матовой крышкой: рожек не видно` : t`Широкий детский снимок с рожками`, a.box === 1 ? [rect(0, 0, 360, 270, "#aeb9b6", { op: 0.55 }), rect(130, 0, 62, 70, "#8d9996", { op: 0.95 })] : []),
      paper(a.box === 1 ? t`Дома меня звали ...` : t`Дома меня звали Сёмгой.`), text(a.box === 1 ? t`За матовой крышкой пропали рожки. И слово пропало, только что было на языке.` : a.box === 2 ? t`Снимок снова у меня. И слово на месте.` : t`В крышке прозрачный карман, по размеру как раз под мой снимок.`),
      btns([a.box === 0 && main("put", t`Вложить детский снимок и закрыть крышку`), a.box === 1 && main("take", t`Вынуть снимок`)]),
    ];
    return [text(a.tall ? t`Она там двигает стул. Слышно, как скрипит.` : t`Мама спрашивает.`), btns([l.said("ask1") && !a.now && say("now", t`«Чёлку до сих пор сама стригу»`), l.said("ask2") && !a.tall && say("tall", t`«Я тебя уже на полголовы переросла»`)])];
  },
  panelB(z, b, l) {
    if (z === "box") return [paper(t`В архив вокзала. Контрольные отпечатки.`), text(l.said("lost") && !l.said("back") ? t`Как же я её дома... Только что ведь сама сказала.` : l.said("back") ? t`Пока карточка у Ани, я помню всё до слова.` : t`Завтра заберут вместе с остальными бумагами.`)];
    if (z === "pocket") return [draw(160, t`Детская варежка на верёвочке`, [img("obj_mitten", 100, 0, 160, 160, { fit: "contain" })]), text(b.mit ? t`Возьмём её в кадр.` : t`Варежка высохла. Маленькая, на четыре года.`), btns([!b.mit && main("mit", t`Показать в трубку, какая она`)])];
    return [text(l.said("back") ? t`Она взрослая. Сначала молчит, потом говорит сразу всё.` : t`В трубке шуршит бумага.`), btns([b.mit && !l.said("ask1") && say("ask1", t`«Расскажи мне, какая ты теперь»`), l.said("now") && !l.said("ask2") && say("ask2", t`«Ну хоть высокая?»`)])];
  },
  actA(act, a, _b, c) {
    if (act === "look") { a.grad = true; c.fx("paper"); noteGrad(c); c.speak(t`Ты мне на выпускном сказала, что я криво подстриглась.`, "grad"); c.line("B", t`Каком ещё выпускном?`); c.line("A", t`Я только что вспомнила. Мам, ты там была.`); }
    if (act === "put") { a.box = 1; c.fx("paper", "both"); c.line("sys", t`Шорох, будто кто-то провёл ладонью по бумаге.`); c.speak(t`Подожди... Как ты меня назвала?`, "lost"); c.line("B", t`Я... сейчас. Вертится ведь.`); }
    if (act === "take") { a.box = 2; c.fx("paper", "both"); c.speak(t`Вынула. Мам, ещё раз.`, "back"); c.line("B", t`Сёмга. Господи, Сёмга.`); trial(c); }
    if (act === "now") { a.now = true; c.speak(t`Чёлку до сих пор сама стригу. А так на тебя похожа.`, "now"); }
    if (act === "tall") { a.tall = true; c.speak(t`Я тебя уже на полголовы переросла.`, "tall"); c.line("B", t`Тогда стул опустить придётся.`); }
  },
  actB(act, b, c) {
    if (act === "mit") { b.mit = true; c.speak(t`А варежка твоя у меня. Серая нитка на пальце.`); c.line("A", t`Дед мне такие варежки вязал. Одну даже летом в карман совал.`); }
    if (act === "ask1") c.speak(t`Расскажи мне, какая ты теперь.`, "ask1");
    if (act === "ask2") c.speak(t`Ну хоть высокая?`, "ask2");
  },
  done: (a, b) => a.box === 2 && a.tall && b.mit,
  solve(a, b, ca, cb) {
    const had = a.box;
    Object.assign(a, { grad: true, box: 2, now: true, tall: true }); b.mit = true; cb.give("mitten"); ca.give("strip2"); noteGrad(ca);
    if (had < 2) { ca.line("sys", t`Аня кладёт детский снимок в архивную коробку. За матовой крышкой пропадают рожки, и обе забывают одно слово. Она вынимает снимок.`); ca.line("B", t`Сёмга. Господи, Сёмга.`); trial(ca); }
  },
  hints: (a, b, l) => [t`Посмотрите, кто появился на выпускном.`, t`Проверьте, что происходит с памятью, когда закрывается архивная крышка.`, rest([a.grad, t`Аня: всмотреться в выпускной снимок.`], [a.box === 2, t`Аня: вложить детский снимок в коробку и вынуть обратно.`], [b.mit, t`Вера: достать варежку.`], [l.said("ask1"), t`Вера: спросить Аню, какая она теперь.`], [a.tall, t`Договорите по трубке.`])],
  solution: t`Обе живы. Пока снимок дома, они помнят этот разговор. Если он уйдёт в архив, забудут.`,
};

// ---------------------------------------------------------------- 14
const MARK_Y = 109;
const VOTES: Record<string, string> = { home: t`Оставить снимок дома`, archive: t`Передать снимок в архив` };
const LEVEL = [t`Нижняя отметка`, t`Средняя отметка`, t`Верхняя отметка`];
type A14 = { chair: number; palm: number; saved: number };
type B14 = { lens: number; curtain: boolean; palm: number; prints: number; click: boolean };
const agreed = (l: Look) => !!l.flags.ending;
const votePanel = (l: Look, me: "A" | "B"): Widget[] => {
  if (agreed(l)) return [text(t`Решено: ${VOTES[l.flags.ending!].toLowerCase()}.`), note(t`Осталась последняя вспышка.`)];
  const mine = l.votes[me], his = l.votes[me === "A" ? "B" : "A"];
  return [
    text(t`Вера и Лида спасены. Аня выросла с мамой при любом выборе.`),
    paper(t`Оставить снимок дома.\nВы обе будете помнить разговор через двадцать лет. Аня запомнит и то, как выросла без мамы.`),
    paper(t`Передать снимок в архив.\nВы сохраните общую жизнь и забудете эту ночь у кабины. В музее останется единственная фотография, где вы почти ровесницы.`),
    btns(Object.entries(VOTES).map(([k, v]) => btn(`vote:${k}`, v, mine === k))),
    note(!mine ? t`Выбор напарника вы увидите, когда ответите сами.` : his ? t`Напарник выбрал: ${VOTES[his].toLowerCase()}.` : t`Напарник ещё думает.`),
    ...(mine && his && mine !== his ? [text(t`Вы выбрали по-разному. Обсудите, что хотите сохранить.`, "warn")] : []),
  ];
};
const vote = (v: string, c: Ctx) => {
  if (agreed(c)) return;
  c.vote(v);
  if (c.votes.A !== c.votes.B) return;
  c.flag({ ending: v as "home" | "archive" });
  if (v === "home") { c.line("B", t`Ты точно хочешь помнить и те годы?`); c.line("A", t`Хочу помнить, как дед со мной справился.`); }
  else { c.line("A", t`А вдруг мы потом мимо пройдём?`); c.line("B", t`Ты мимо своей фотографии? Сомневаюсь.`); }
};
const HY = [186, 150, 114];
const left = (b: { lens: number; palm: number }, o: { op?: number } = {}): Shape[] => [
  rect(0, 0, 360, 270, "#15100e"), grp([img("cast_vera", 6, 40 - 16 * (1 - b.lens), 170, 225, { fit: "contain", gray: true, ...o })], { clip: [0, 0, 180, 270] }), ...(b.palm >= 0 ? [img("obj_handB", 122, HY[b.palm] - 34, 56, 70, { fit: "contain", gray: true, ...o })] : []), line(180, 0, 180, 270, C.fog, 1, { dash: "4 6" }),
];
const right = (a: A14): Shape[] => [grp([img("cast_anna", 184, 40 - 34 * (1 - a.chair), 170, 225, { fit: "contain", gray: true })], { clip: [180, 0, 180, 270] }), ...(a.palm >= 0 ? [img("obj_handA", 182, HY[a.palm] - 34, 56, 70, { fit: "contain", gray: true })] : [])];
const eyes: Shape[] = [line(0, MARK_Y, 360, MARK_Y, C.lamp, 2, { dash: "10 6" }), rect(174, MARK_Y - 6, 12, 12, C.lamp)];

export const s14: Scene<A14, B14> = {
  id: "s14", chapter: 5, title: t`Четвёртый снимок`, minutes: 6,
  bg: (r) => `booth_${r}`,
  init: () => ({ A: { chair: 0, palm: -1, saved: 0 }, B: { lens: 0, curtain: false, palm: -1, prints: 0, click: false } }),
  start(c) { c.line("B", t`Закрою правую половину и снимусь слева. А ты потом доснимешь себя.`); },
  goalA: (a, b, l) => (a.saved === 3 && !agreed(l) ? t`Решить вместе, что будет со снимком` : a.saved === 3 && !l.said("smile") ? t`Попросить маму улыбнуться` : b.prints > a.saved ? t`Дополнить кадр ${a.saved + 1}` : t`Подождать отпечаток ${a.saved + 1}`),
  goalB: (b, l) => (b.prints === 3 && !agreed(l) ? t`Решить вместе, что будет со снимком` : b.prints < 4 ? t`Снять кадр ${b.prints + 1}` : t`Посмотреть, что получилось`),
  zonesA: (a, _b, l) => [zone("niche", t`Стекло и щель за лотком`, 50, 74, 40, 18), zone("rules", t`Метки на шторках`, 91, 50, 17, 90), ...(a.saved >= 3 ? [zone("fate", t`Судьба снимка`, 9, 45, 17, 78)] : []), ...(agreed(l) && a.saved === 3 ? [zone("grille", t`Трубка`, 28, 36, 13, 24)] : [])],
  zonesB: (b) => [zone("seat", t`Место перед объективом`, 57, 36, 30, 52), zone("rules", t`Метки на шторках`, 4, 50, 8, 90), ...(b.prints >= 3 ? [zone("fate", t`Судьба снимка`, 18, 80, 20, 16)] : [])],
  panelA(z, a, b, l) {
    if (z === "fate") return votePanel(l, "A");
    if (z === "rules") return shutters();
    if (z === "grille") return [text(l.said("smile") ? t`Щёлкнуло. И я улыбаюсь раньше вспышки.` : t`Последняя вспышка. Ей надо что-то сказать.`), btns([!l.said("smile") && say("smile", t`«Мам, улыбнись. У нас получилось»`)])];
    if (a.saved === 4) return [photo("photo_together", t`Две женщины рядом, ладони касаются на границе кадра`)];
    const n = a.saved + 1;
    if (b.prints < n) return [text(a.saved ? t`Готово кадров: ${a.saved}. За стеклом пока пусто.` : t`За стеклом пусто. Ждём первый отпечаток.`), ...(a.saved ? [draw(270, t`Предыдущий кадр`, [...left({ lens: b.lens, palm: a.saved === 3 ? b.palm : -1 }), ...right(a)])] : [])];
    return [
      text([t`Слева мамин отпечаток, справа моё отражение в стекле. Камера снимет их вместе.`, t`Глаза должны прийти на жёлтую отметку. Мама двигает объектив, я стул.`, t`Мамина ладонь у самого стыка. Моя должна лечь напротив.`, t`Она улыбается. Осталось нажать.`][a.saved]),
      n === 4 ? photo("photo_together", t`Две женщины рядом, между ними стык`, [rect(178, 0, 4, 270, C.pale, { op: 0.5 })]) : draw(270, t`Слева мама на старом отпечатке, справа вы`, [...left({ lens: b.lens, palm: n === 3 ? b.palm : -1 }, { op: 0.85 }), ...right({ ...a, palm: n === 3 ? a.palm : -1 }), ...(n === 2 ? eyes : []), ...(n === 3 ? HY.flatMap((y, i) => [line(240, y, 262, y, C.lamp, 3), hit(`palm:${i}`, LEVEL[i], 182, y - 23 + (i - 1) * -11, 100, 48, a.palm === i)]) : [])]),
      ...(n === 2 ? [dial("chair", t`Опустить стул, делений`, a.chair, 0, 3)] : []), ...(n === 3 ? [btns(LEVEL.map((s, i) => btn(`palm:${i}`, s, a.palm === i)), t`Моя ладонь`)] : []),
      btns([main("save", n === 4 ? t`Снять` : t`Снять кадр ${n}`)]),
    ];
  },
  panelB(z, b, l) {
    if (z === "fate") return votePanel(l, "B");
    if (z === "rules") return shutters();
    const n = b.prints + 1;
    if (l.said("seen")) return [photo("photo_together", t`Вся полоска целиком: рядом взрослая дочь`), text(t`Целая полоска. Рядом со мной взрослая женщина, и это моя дочь.`)];
    if (n > 4) return [text(t`Отпечаток под стеклом. Теперь Аня.`)];
    return [
      text([t`Правая половина закрыта шторкой, там пусто. Первый кадр пробный.`, t`На втором кадре глаза должны прийти на жёлтую отметку.`, t`Теперь руку к стыку. Штора мешает.`, agreed(l) ? (l.said("smile") ? t`Она просит улыбнуться.` : t`Аня собирается что-то сказать.`) : t`Последний кадр. Сначала решим вдвоём, что с ним будет.`][n - 1]),
      draw(270, t`Видоискатель: вы слева, справа пусто`, [...left(b), rect(182, 0, 178, 270, "#0b0908"), ...(b.curtain ? [] : [rect(150, 0, 30, 270, C.plum)]), ...(n === 2 ? eyes : []), ...(n === 3 && b.curtain ? HY.flatMap((y, i) => [line(98, y, 120, y, C.lamp, 3), hit(`palm:${i}`, LEVEL[i], 80, y - 23 + (i - 1) * -11, 100, 48, b.palm === i)]) : [])]),
      ...(n === 2 ? [dial("lens", t`Поднять объектив, делений`, b.lens, 0, 3)] : []),
      ...(n === 3 ? [btns([!b.curtain && btn("curtain", t`Отвести штору`)]), ...(b.curtain ? [btns(LEVEL.map((s, i) => btn(`palm:${i}`, s, b.palm === i)), t`Моя ладонь`)] : [])] : []),
      btns([n < 4 && main("shoot", t`Снять кадр ${n}`), n === 4 && l.said("smile") && !b.click && main("click", t`Щёлкнуть языком`), n === 4 && b.click && main("shoot", t`Улыбнуться в пустую половину и нажать спуск`)]),
    ];
  },
  actA(act, a, b, c) {
    const [k, v] = act.split(":");
    if (k === "vote") vote(v, c);
    if (k === "chair") a.chair = +v;
    if (k === "palm") a.palm = +v;
    if (k === "smile") c.speak(t`Мам, улыбнись. У нас получилось.`, "smile");
    if (k === "save" && b.prints > a.saved) {
      const n = a.saved + 1;
      if (n === 2 && a.chair !== 1) return c.miss(a.chair < 1 ? t`Мои глаза выше отметки.` : t`Теперь я ниже отметки.`);
      if (n === 3 && a.palm !== b.palm) return c.miss(t`Ладони не встретились. Мамина на другой отметке.`);
      a.saved = n; c.fx(n === 4 ? "piano4" : "piano", n === 4 ? "both" : "A");
      if (n === 1) c.line("A", t`Я выше тебя. Сильно.`);
      if (n === 3) { c.line("B", t`Так?`); c.line("A", t`Ещё чуть-чуть. Вот.`); }
      if (n === 4) { c.note("together", t`Четвёртый снимок`, t`Мы вдвоём. Двадцать лет и один стык посередине.`, "photo_together"); c.fx("flash", "both"); c.speak(t`Есть. Смотри.`, "seen"); c.line("B", t`И правда высокая.`); c.line("sys", c.flags.ending === "archive" ? t`Аня кладёт снимок в коробку выставки и пишет: «Передать в музей».` : t`Аня кладёт снимок в папку.`); }
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "vote") vote(v, c);
    if (k === "lens") b.lens = +v;
    if (k === "curtain") { b.curtain = true; c.fx("paper"); }
    if (k === "palm") b.palm = +v;
    if (k === "click") { b.click = true; c.fx("tongue", "both"); c.line("sys", t`Щелчок языком. Аня улыбается, вспышки ещё не было.`); }
    if (k === "shoot") {
      const n = b.prints + 1;
      if (n === 2 && b.lens !== 1) return c.miss(b.lens < 1 ? t`Глаза выше отметки. Если поднять объектив, лицо в кадре опустится.` : t`Теперь глаза ниже отметки.`);
      if (n === 3 && b.palm < 0) return c.miss(t`Рука ещё не в кадре.`);
      b.prints = n; c.fx("flash"); c.toast(t`Отпечаток ${n} под стеклом.`);
    }
  },
  done: (a, b, l) => a.saved === 4 && b.prints === 4 && agreed(l),
  solve(a, b, ca) {
    // Пропуск доводит до выбора: судьбу снимка и последнюю вспышку игроки всё равно решают сами.
    Object.assign(b, { lens: 1, curtain: true, palm: b.palm < 0 ? 1 : b.palm, prints: Math.max(3, b.prints) }); Object.assign(a, { chair: 1, palm: b.palm, saved: Math.max(3, a.saved) }); ca.fx("piano", "both");
  },
  hints: (a, b, l) => [t`Первый снимок пробный. Сравните высоту глаз.`, t`Пользуйтесь отметкой по центру и совместите руки у шторы.`, rest(
    [a.saved > 0, t`Вера снимает пробный кадр, Аня дополняет.`], [b.prints > 1, t`Вера: поднять объектив на 1 и снять.`], [a.saved > 1, t`Аня: опустить стул на 1 и снять.`], [b.prints > 2, t`Вера: отвести штору, выбрать отметку для ладони, снять.`], [a.saved > 2, t`Аня: ладонь на ту же отметку.`],
    [agreed(l), t`Выбор за вами: обе выбирают одно и то же.`], [l.said("smile"), t`Аня: попросить улыбнуться.`], [b.prints > 3, t`Вера: щёлкнуть языком и снять.`], [a.saved > 3, t`Аня: снять последний кадр.`])],
  solution: t`Глаза на одной линии, ладони у стыка. Осталось решить судьбу снимка и снять четвёртый.`,
};
const shutters = (): Widget[] => [draw(130, t`Схема: закрыть правую половину, снять слева, потом наоборот`, [rect(20, 15, 140, 100, undefined, { stroke: C.paper, sw: 3 }), rect(90, 15, 70, 100, C.plum), txt(55, 72, "1", 30), rect(200, 15, 140, 100, undefined, { stroke: C.paper, sw: 3 }), rect(200, 15, 70, 100, C.plum), txt(305, 72, "2", 30)]), text(t`Две шторки закрывают кадр пополам. Сначала снимается одна половина, потом другая.`)];

// ---------------------------------------------------------------- эпилоги
const base = { chapter: 6, minutes: 3, hints: [t`Осмотрите всё, что вас окружает.`, t`Досмотрите до конца.`, t`Коснитесь последней вещи.`] as [string, string, string], solution: "" };
type HomeA = { page: number; bread: boolean; done: boolean };
type HomeB = { page: number; done: boolean };
const PAGES = (me: 0 | 1, page: number): Widget[] => page === 0 ? [photo("photo_school", t`Первое сентября`), note([t`Первый класс`, t`Чёлку отрезала сама`][me]), btns([main("page", t`Перевернуть страницу`)])] : [grad(true), note(t`Выпускной. Втроём.`)];
const family = () => draw(260, t`Новый семейный снимок: мама щурится, дочь показывает ей рожки`, [rect(0, 0, 360, 260, "#b98f68"), img("cast_vera48", 20, 30, 190, 230, { fit: "contain" }), img("cast_anna", 160, 24, 190, 236, { fit: "contain" }), img("obj_horns", 74, 0, 80, 80, { fit: "contain" })]);

export const home: Scene<HomeA, HomeB> = {
  ...base, id: "home", title: t`Дома`,
  bg: (r) => `kitchen_${r}`,
  init: () => ({ A: { page: 0, bread: false, done: false }, B: { page: 0, done: false } }),
  start(c) {
    c.line("sys", t`12 октября 2006 года.`);
    if (c.flags.toldTruth) { c.line("B", t`Я потом двадцать лет хотела спросить. Как ты решилась мне такое сказать?`); c.line("A", t`Я ещё раз хотела тебя услышать.`); }
    else { c.line("B", t`Ты мне тогда так и не сказала, что было в газете.`); c.line("A", t`Ты бы всё равно пошла.`); c.line("B", t`Пошла бы.`); }
    if (!c.flags.boughtBread) c.line("B", t`Ну вот. Опять без хлеба.`);
  },
  goalA: (a, b, l) => (a.done ? t`Смотреть на снимок` : !a.page ? t`Перевернуть страницу альбома` : l.flags.boughtBread && !a.bread ? t`Поставить хлеб` : b.done ? t`Поставить камеру на автоспуск` : t`Подождать маму`),
  goalB: (b) => (b.done ? t`Завтракать` : !b.page ? t`Перевернуть страницу альбома` : t`Проверить молоко`),
  zonesA: () => [zone("album", t`Альбом`, 24, 82, 24, 18), zone("mom", t`Мама напротив`, 52, 42, 24, 38), zone("table", t`Стол`, 52, 78, 28, 26)],
  zonesB: () => [zone("album", t`Альбом`, 50, 78, 32, 26), zone("fridge", t`Снимки на холодильнике`, 48, 28, 20, 32), zone("milk", t`Бутылка молока`, 21, 58, 10, 42)],
  panelA(z, a, b, l) {
    if (z === "album") return PAGES(0, a.page);
    if (z === "table") return l.flags.boughtBread ? [draw(130, t`Хлеб`, [img("obj_bread", 115, 0, 130, 130, { fit: "contain" })]), btns([!a.bread && main("bread", t`Поставить хлеб на стол`)])] : [text(t`Две тарелки и молоко.`)];
    return a.done ? [family()] : [draw(260, t`Мама за столом щурится перед улыбкой`, [img("cast_vera48", 80, 20, 200, 240, { fit: "contain" })]), btns([b.done && main("horns", t`Автоспуск и рожки`)]), ...(b.done ? [] : [text(t`Она взяла бутылку молока.`)])];
  },
  panelB(z, b, l) {
    if (z === "album") return PAGES(1, b.page);
    if (z === "fridge") return [l.said("shot") ? family() : text(t`На дверце лодка, школа и вокзал, которого уже нет.`)];
    return [draw(170, t`Бутылка молока`, [img("obj_milk", 100, 0, 160, 170, { fit: "contain" })]), btns([!b.done && main("cheek", t`Приложить к щеке`)])];
  },
  actA(act, a, _b, c) {
    if (act === "page") { a.page = 1; c.fx("paper"); }
    if (act === "bread") { a.bread = true; c.line("B", t`И хлеб купила. Надо же.`); }
    if (act === "horns") { a.done = true; c.fx("flash", "both"); c.fx("piano4", "both"); c.speak(t`Мам, смотри сюда. Четыре секунды.`, "shot"); c.line("sys", t`Вспышка. На кухне смеются двое. На стол падает новый снимок.`); }
  },
  actB(act, b, c) { if (act === "page") { b.page = 1; c.fx("paper"); } if (act === "cheek") { b.done = true; c.speak(t`В самый раз.`); } },
  done: (a, b) => a.done && b.done,
  solve(a, b) { a.page = b.page = 1; a.done = b.done = true; },
};

type Mus = { cardigan: boolean; palm: boolean; done: boolean };
export const archive: Scene<Mus, Mus> = {
  ...base, id: "archive", title: t`В архиве`,
  bg: (r) => `museum_${r}`,
  init: () => ({ A: { cardigan: false, palm: false, done: false }, B: { cardigan: false, palm: false, done: false } }),
  start(c) { c.line("sys", t`Декабрь 2006 года. Музей речного транспорта, выставка о закрытом вокзале. Мать и дочь стоят у витрины с двух сторон.`); },
  goalA: (a, _b, l) => (!a.cardigan ? t`Рассмотреть снимок в витрине` : !a.palm ? t`Приложить ладонь к стеклу` : l.said("hat") ? t`Постоять ещё немного` : t`Спросить маму`),
  goalB: (b, l) => (b.done ? t`Улыбнуться сотруднику с камерой` : l.said("palm") && !b.palm ? t`Повторить жест` : l.said("age") ? t`Ответить` : t`Рассмотреть снимок в витрине`),
  zonesA: () => [zone("case", t`Витрина`, 50, 66, 22, 26), zone("glass", t`Отражение в стекле`, 50, 47, 38, 11), zone("bag", t`Сумка`, 88, 80, 18, 24)],
  zonesB: () => [zone("case", t`Витрина`, 49, 58, 22, 26), zone("glass", t`Отражение в стекле`, 49, 37, 42, 14)],
  panelA(z, a, b, l) {
    if (z === "bag") return [grad(true), text(t`Выпускной, мы втроём. Снимок всегда со мной.`)];
    if (z === "case") return [...exhibit(), btns([!a.cardigan && say("cardigan", t`«Смотри, у неё твоя кофта»`)])];
    return [mirror("cast_anna", a.palm, b.palm, b.done), btns([a.cardigan && !a.palm && main("palm", t`Приложить ладонь к стеклу`), a.palm && b.palm && !l.said("age") && say("age", t`«Мам, ты сейчас сколько лет мне дашь?»`)])];
  },
  panelB(z, b, l) {
    if (z === "case") return exhibit();
    return [mirror("cast_vera48", l.said("palm"), b.palm, b.done), btns([l.said("palm") && !b.palm && main("palmB", t`Приложить свою с этой стороны`), l.said("age") && !b.done && main("hat", t`Поправить на ней шапку`)])];
  },
  actA(act, a, _b, c) {
    if (act === "cardigan") { a.cardigan = true; c.speak(t`Смотри, у неё твоя кофта.`); c.line("B", t`Таких полгорода носило.`); }
    if (act === "palm") { a.palm = true; c.speak(t`И руку так же держит. Вот.`, "palm"); }
    if (act === "age") { a.done = true; c.speak(t`Мам, ты сейчас сколько лет мне дашь?`, "age"); }
  },
  actB(act, b, c) {
    if (act === "palmB") { b.palm = true; c.fx("piano", "both"); c.line("sys", t`На секунду отражения совпали с рисунком на снимке.`); }
    if (act === "hat") { b.done = true; c.speak(t`Четыре. Пока шапку не наденешь.`, "hat"); c.fx("tongue", "both"); c.fx("piano4", "both"); c.line("sys", t`Сотрудник музея поднимает камеру. Вера, не задумываясь, щёлкает языком.`); }
  },
  done: (a, b) => a.done && b.done,
  solve(a, b) { for (const x of [a, b]) Object.assign(x, { cardigan: true, palm: true, done: true }); },
};
const exhibit = (): Widget[] => [photo("photo_together", t`Двойная экспозиция: две женщины касаются ладонями`), paper(t`Неизвестный автор. Двойная экспозиция. Предположительно мать и дочь.`)];
const mirror = (me: string, pa: boolean, pb: boolean, hat: boolean) => draw(260, t`Два отражения в стекле витрины`, [rect(0, 0, 360, 260, "#4d5d60"), img("cast_vera48", 20, 30, 170, 230, { fit: "contain", op: me === "cast_vera48" ? 0.7 : 0.4 }), img("cast_anna", 170, 30, 170, 230, { fit: "contain", op: me === "cast_anna" ? 0.7 : 0.4 }), ...(pb ? [img("obj_handB", 122, 120, 56, 70, { fit: "contain", op: 0.8 })] : []), ...(pa ? [img("obj_handA", 182, 120, 56, 70, { fit: "contain", op: 0.8 })] : []), ...(hat ? [img("obj_hat", 205, 5, 100, 90, { fit: "contain", op: 0.8 })] : [])]);

// ---------------------------------------------------------------- титры и добровольная папка
const CASE: { q: string; a: [string, string][]; ok: string }[] = [
  { q: t`Климов говорит: «Я не знал, что эти люди уехали».`, ok: "edge", a: [["edge", t`Контрольный край снят, а под возвратами его виза`], ["clock", t`Вокзальные часы спешили`], ["spool", t`Катушка с плаща`]] },
  { q: t`Климов говорит: «В 21:50 я снимался с дочерью».`, ok: "clock", a: [["edge", t`Три спорных возврата`], ["clock", t`Гудки: вокзальные часы спешат на восемь минут`], ["bread", t`Записка про хлеб`]] },
  { q: t`Климов говорит: «Я не видел Ракитину».`, ok: "voice", a: [["pass", t`Пропуск в лабораторию`], ["voice", t`Его голос на дежурной записи и слова самой Лиды`], ["four", t`Девочка на стуле одна`]] },
];
type Cr = { pick: Record<number, string> };
const ENDZ = [zone("news", t`Газета от 18 октября 1986-го`, 32, 60, 26, 24), zone("card", t`Открытка`, 64, 60, 24, 24), zone("file", t`Материалы дела`, 48, 88, 24, 16)];
const endPanel = (z: string, st: Cr): Widget[] => z === "news"
  ? [draw(170, t`Газетная вырезка`, [img("obj_news", 95, 0, 170, 170)]), paper(t`«Речная заря», 18 октября 1986\n\nЛидия Ракитина дала показания. По факту хищений на речном вокзале возбуждено дело. А. П. Климов отстранён от должности.`), note(t`Дежурная Зоя передала следствию запись разговора и копии ведомостей.`)]
  : z === "card" ? [photo("photo_boat", t`Две смеющиеся женщины в лодке`), paper(t`С двадцатой годовщиной нашего второго дня рождения. Лида`)]
    : [text(t`Папка для тех, кому хочется разобрать дело до конца. Чем ответить на слова Климова?`), ...CASE.flatMap((q, i) => [paper(q.q), btns(q.a.map(([k, v]) => btn(`case:${i}:${k}`, v, st.pick[i] === k))), ...(st.pick[i] ? [note(st.pick[i] === q.ok ? t`Да, этого он не объяснит.` : t`Правда, но на эти слова не отвечает.`)] : [])])];
const pickCase = (act: string, st: Cr) => { const [k, i, v] = act.split(":"); if (k === "case") st.pick[+i] = v; };

export const creditsScene: Scene<Cr, Cr> = {
  ...base, id: "credits", title: t`Четвёртый снимок`,
  bg: (r) => `hall_${r}`,
  init: () => ({ A: { pick: {} }, B: { pick: {} } }),
  goalA: () => t`Игра пройдена`, goalB: () => t`Игра пройдена`,
  zonesA: () => ENDZ, zonesB: () => ENDZ,
  panelA: endPanel, panelB: endPanel,
  actA: pickCase, actB: pickCase, done: () => false, solve() {},
};
