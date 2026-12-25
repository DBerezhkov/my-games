import { t } from "../../../content/i18n.ts";
import { SIGN, SIGNS } from "../../../content/letters.ts";
import type { Shape } from "../../../shared/view.ts";
import { art } from "../art.ts";
import { ITEMS } from "../items.ts";
import { zone, type Ctx, type Look, type Scene } from "../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hit, icon, img, line, main, note, paper, path, photo, rect, rest, say, share, text, toggle, txt } from "../ui.ts";

export const slot = (act: string, label: string, ids: string[]) =>
  ({ w: "slot" as const, act, label, items: ids.map((id) => ({ id, t: ITEMS[id].t, src: art(ITEMS[id].img), icon: ITEMS[id].icon })) });

// ---------------------------------------------------------------- 01
const FLAG: Record<string, number> = { moon: 4, fish: 1, key: 3, umbrella: 5, shoe: 2 };
const ORDER01 = ["moon", "fish", "key"];
type A1 = { first: boolean; sh: number[]; ok: boolean };
type B1 = { keys: string[]; lever: boolean; miss: number };

export const s01: Scene<A1, B1> = {
  id: "s01", chapter: 1, title: t`Сдачи нет`, minutes: 4,
  bg: (r) => `booth_${r}`,
  init: () => ({ A: { first: false, sh: [1, 1, 1], ok: false }, B: { keys: [], lever: false, miss: -1 } }),
  start(c) {
    for (const i of ["token", "cut", "camera"]) c.give(i);
    c.line("A", t`Завтра здесь будет парковка. Надо было прийти раньше.`, "A");
    c.line("B", t`Уже собиралась выключать свет, а в автомате что-то звякнуло.`, "B");
  },
  goalA: (a) => (!a.first ? t`Опустить жетон в монетник` : !a.ok ? t`Заставить монетник принять жетон` : t`Подождать, пока включат съёмку`),
  goalB: (b) => (b.lever ? t`Подождать жетон` : b.keys.length >= 3 ? t`Назвать номер и включить съёмку` : t`Снять заевшие флажки монетника`),
  zonesA: () => [
    zone("coin", t`Монетник`, 72, 41, 12, 28), zone("tray", t`Лоток возврата`, 50, 74, 40, 18), zone("mirror", t`Окно на причал`, 9, 45, 17, 78),
    zone("lens", t`Объектив`, 50, 33, 23, 44), zone("curtain", t`Штора`, 91, 50, 17, 90),
  ],
  zonesB: () => [zone("keys", t`Щиток монетника`, 28, 37, 18, 38), zone("glass", t`Матовое стекло`, 57, 33, 20, 32), zone("lever", t`Рычажок режима`, 57, 60, 22, 12), zone("curtain", t`Край шторы`, 4, 50, 8, 90)],
  panelA(z, a) {
    if (z === "coin") return [
      draw(170, t`Монетник, рядом сервисный замок из трёх колёсиков: ${a.sh.join("-")}`, [img("obj_acceptor", 4, 5, 150, 160), ...a.sh.flatMap((v, i) => [rect(160 + i * 66, 40, 62, 90, C.metal, { rx: 4 }), rect(167 + i * 66, 50, 48, 70, C.paper), txt(191 + i * 66, 98, v, 38, C.ink)])]),
      text(a.ok ? t`Жетон принят. Автомат гудит, хотя проводов в стене давно нет.` : a.first ? t`Жетон вернулся. Рядом с прорезью сервисный замок: три колёсика с цифрами. Номер знает тот, кто чинит автомат.` : t`Прорезь чистая. Рядом сервисный замок из трёх колёсиков.`),
      ...(a.first && !a.ok ? [0, 1, 2].map((i) => dial(`sh${i}`, [t`Левое колёсико`, t`Среднее колёсико`, t`Правое колёсико`][i], a.sh[i], 1, 5)) : []),
      ...(a.ok ? [] : [slot("token", t`Прорезь монетника`, ["token", "cut", "camera"])]),
    ];
    if (z === "tray") return a.first
      ? [text(t`Вместе с жетоном в лоток выпали три латунных значка. Слева направо:`), draw(110, t`Три значка: месяц, рыба, ключ`, [rect(20, 10, 320, 90, C.wood, { rx: 6 }), ...ORDER01.map((k, i) => icon(k, 50 + i * 95, 25, 60, C.lamp))]),
        note(ORDER01.map((k) => SIGNS[k]).join(" / ")), note(t`Напарник этого не видит. Расскажите ему голосом или в чате.`), share(t`У меня в лотке слева направо: месяц, рыба, ключ`)]
      : [draw(150, t`Пустой латунный лоток`, [img("obj_tray", 105, 0, 150, 150, { fit: "contain" })]), text(t`Пусто. Пыль лежит ровно, только у возврата монет протёрто.`)];
    if (z === "mirror") return [text(t`Дождь, мокрый причал, у дальнего края пустой теплоход. Утром сюда приедут экскаваторы.`)];
    if (z === "lens") return [text(a.first ? t`Из решётки рядом доносится голос. Объектив смотрит прямо на меня.` : t`Овальный объектив. За стеклом темно.`)];
    return [bentMirror(), text(t`За шторой висит узкое изогнутое зеркало: раньше в него смотрели на очередь. Дальше зал и стол приёма вещей, на нём коробка «В архив вокзала. Контрольные отпечатки».`)];
  },
  panelB(z, b) {
    if (z === "keys") return [
      text(t`Монетник опять заело. Посетителю в лоток выпали три значка: нужно нажать те же клавиши, по порядку. Флажки поднимутся и покажут номер для замка у прорези.`),
      btns(Object.keys(FLAG).sort().map((k) => btn(`key:${k}`, SIGNS[k], b.keys.includes(k), k))),
      draw(90, t`Поднятые флажки: ${b.keys.map((k) => FLAG[k]).join(", ") || t`нет`}`, [line(20, 80, 340, 80, C.metal, 4), ...b.keys.flatMap((k, i) => [line(45 + i * 64, 80, 45 + i * 64, 14, C.fog, 3), rect(45 + i * 64, 14, 44, 36, b.miss === i ? C.red : C.lamp), txt(67 + i * 64, 41, FLAG[k], 24, C.ink)])]),
      ...(b.miss >= 0 ? [text(t`Флажок ${b.miss + 1} не сел на место. Переспросите, какой там значок.`, "warn")] : []),
      ...(b.keys.length === 3 ? [share(t`Номер для замка: ${b.keys.map((k) => FLAG[k]).join("-")}`)] : []),
    ];
    if (z === "lever") return [
      draw(120, t`Рычажок, положение ${b.lever ? t`Съёмка` : t`Проба`}`, [img("obj_lever", 130, 10, 100, 100, { fit: "contain" }), txt(70, 66, t`Проба`, 18, b.lever ? C.fog : C.lamp), txt(290, 66, t`Съёмка`, 18, b.lever ? C.lamp : C.fog)]),
      btns([!b.lever && btn("lever", t`Перевести в «Съёмка»`)]),
    ];
    if (z === "curtain") return [bentMirror(), text(t`Изогнутое зеркало для очереди. В нём видно, кто стоит за шторой и кто проходит к лаборатории. Сейчас никого.`)];
    return [draw(200, t`Перевёрнутое изображение пустого стула с газетой`, [rect(60, 5, 240, 190, "#24302f", { stroke: C.wood, sw: 8 }), img("obj_stool", 105, 42, 150, 145)]), text(t`Стул, на нём аккуратно сложенная газета. Голос есть, а наводиться не на кого.`)];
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
        c.line("B", t`Мы закрылись! Слышите меня?`);
        c.line("A", t`Да. А вы меня видите?`);
        c.line("B", t`У меня на стуле газета лежит.`);
        c.line("A", t`Я на ней сижу.`);
        c.line("B", t`Монетник опять заело. Что там у вас в лотке, какие значки?`);
      } else if (a.sh.join("") !== "413") c.miss(t`Жетон вернулся: номер на колёсиках не тот. Его скажут за стеной.`);
      else if (b.keys.join() !== ORDER01.join()) c.miss(t`Номер подошёл, но замок ходит вхолостую: за стеной ещё не сняли нужные флажки.`);
      else { a.ok = true; c.toast(t`Замок сел на место, жетон принят.`); }
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "key") { b.keys = toggle(b.keys, v); b.miss = -1; c.fx("click"); }
    if (k === "lever") {
      if (b.keys.join() === ORDER01.join()) { b.lever = true; c.fx("relay"); }
      else if (b.keys.length < 3) c.miss(t`Рычажок пружинит обратно: поднято мало флажков, нужно три.`);
      else { b.miss = b.keys.length ? Math.max(0, ORDER01.findIndex((x, i) => b.keys[i] !== x)) : -1; if (b.keys.length > 3 && b.miss === 0 && b.keys[0] === ORDER01[0]) b.miss = 3; c.miss(t`Рычажок пружинит обратно: в щитке есть флажок, который не сел на место.`); }
    }
  },
  done: (a, b) => a.ok && b.lever,
  onDone(c) { c.fx("flash", "both"); c.line("sys", t`Вспышка. На стене в зарядной стойке загорелся индикатор: там переносная служебная трубка. По ней слышно лучше, чем через решётку.`); },
  solve(a, b) { Object.assign(a, { first: true, sh: [4, 1, 3], ok: true }); Object.assign(b, { keys: [...ORDER01], lever: true, miss: -1 }); },
  hints: (a, b) => [t`Куда вернулся жетон?`, t`Прочитайте рисунки в лотке слева направо.`, rest([a.first, t`Перед объективом: опустить жетон.`], [b.keys.join() === ORDER01.join(), t`За стеной: нажать месяц, рыбу, ключ.`], [a.ok, t`Перед объективом: поставить 4-1-3 и опустить жетон.`], [b.lever, t`За стеной: перевести рычажок в «Съёмку».`])],
  solution: t`В лотке месяц, рыба, ключ. За стеной им отвечают флажки 4, 1, 3: это номер замка у монетника.`,
};
const bentMirror = () => draw(130, t`Узкое изогнутое зеркало для обзора очереди`, [path("M150 8q60 -10 60 57t-60 57q-18 -57 0 -114z", C.metal, 5, "#26353a"), path("M166 24q26 6 26 40", C.pale, 2, undefined, { op: 0.5 })]);

// ---------------------------------------------------------------- 02
// Широкий кадр photo_boothchild. Верная верхняя рамка идёт по середине банта, нижняя - по второй пуговице.
const PW = 360, PH = 270, TOP = [0.1, 0.25, 0.46], BOT = [0.64, 0.765, 0.89], CUTL = 0.375, CUTR = 0.56;
type A2 = { flip: boolean; ok: boolean; got: boolean; turned: boolean; year: boolean; asked: boolean; mom: boolean };
type B2 = { top: number; bot: number; printed: boolean; hid: boolean; year: boolean; named: boolean; sat: boolean; click: boolean };
const wide = (clip: [number, number, number, number], o: object = {}): Shape => grp([img("photo_boothchild", 0, 0, PW, PH, { fit: "fill", gray: true, ...o })], { clip });

export const s02: Scene<A2, B2> = {
  id: "s02", chapter: 1, title: t`Фотография на память`, minutes: 7,
  bg: (r) => `booth_${r}`,
  init: () => ({
    A: { flip: true, ok: false, got: false, turned: false, year: false, asked: false, mom: false },
    B: { top: 0, bot: 0, printed: false, hid: false, year: false, named: false, sat: false, click: false },
  }),
  goalA: (a, b, l) => (!a.ok ? t`Приложить обрезанный снимок к старому стеклу` : !a.got ? (b.hid ? t`Заглянуть за лоток` : t`Попросить оставить отпечаток за лотком`) : !a.turned ? t`Перевернуть снимок` : !a.year ? t`Назвать год` : l.said("named") ? t`Ответить` : t`Спросить о главном`),
  goalB: (b, l) => (!b.printed ? t`Выставить рамки по чужому снимку и напечатать` : !b.hid ? (l.said("put") ? t`Оставить отпечаток за лотком` : t`Спросить, куда положить отпечаток`) : l.said("yearA") && !b.year ? t`Сверить дату с календарём` : l.said("mom") && !b.sat ? t`Перевести дух` : b.sat ? t`Щёлкнуть, как перед вспышкой` : t`Слушать`),
  zonesA: (a) => [
    zone("glass", t`Старое стекло`, 50, 33, 23, 44), zone("niche", t`Щель за лотком`, 50, 74, 40, 18), zone("mirror", t`Тёмное окно`, 9, 45, 17, 78),
    ...(a.year ? [zone("grille", t`Решётка с голосом`, 28, 36, 13, 24)] : []),
  ],
  zonesB: (b, l) => [
    zone("board", t`Негатив в рамке`, 57, 36, 30, 52), zone("drawer", t`Лоток и щель за ним`, 57, 77, 26, 13), zone("calendar", t`Календарь`, 20, 78, 13, 14),
    ...(b.year || l.said("ask") ? [zone("grille", t`Переговорная решётка`, 88, 33, 13, 24)] : []),
  ],
  panelA(z, a, b, l) {
    if (z === "glass") {
      const x0 = CUTL * PW, x1 = CUTR * PW, y0 = TOP[1] * PH, y1 = BOT[2] * PH, set = b.top === 1 && b.bot === 2;
      return [
        text(t`В рамке стекло, на нём выцвел край другой карточки. Мой обрезок без левого куска. Верх обрезан по половине банта, низ по второй пуговице.`),
        draw(PH, t`Обрезанный снимок девочки ${a.flip ? t`изнанкой, родинка слева` : t`лицом, родинка справа`}`, [
          rect(0, 0, PW, PH, "#1b2629"), ...(set ? [wide([0.2 * PW, y0, x0 - 0.2 * PW, y1 - y0], { op: 0.55 })] : []),
          grp([grp([wide([x0, y0, x1 - x0, y1 - y0])], a.flip ? { x: x0 + x1, flip: true } : {})]),
          rect(x0, y0, x1 - x0, y1 - y0, undefined, { stroke: C.pale, sw: 2 }),
        ]),
        note(set ? (a.ok ? t`Бант сошёлся в один рисунок.` : t`Слева на стекле проступил кусок банта. Сойдётся ли он с моим?`) : t`След на стекле пока не совпадает с моим обрезком: за стеной рамки стоят иначе.`),
        btns([!a.ok && btn("flip", t`Перевернуть вкладыш`, a.flip), !a.ok && main("fit", t`Прижать снимок`)]),
        share(t`Мой снимок обрезан сверху по половине банта, снизу по второй пуговице`),
      ];
    }
    if (z === "niche") {
      if (!b.hid) return [text(t`За лотком узкая железная щель. Пусто.`), btns([a.ok && !l.said("put") && say("put", t`«Положите сюда. За железку. Я проверю одну вещь»`)]), ...(l.said("put") ? [note(t`Пока ничего.`)] : [])];
      if (!a.got) return [text(t`Только что тут было пусто. А теперь из щели торчит пожелтевший угол.`), btns([main("take", t`Вытянуть`)])];
      return [photo("photo_boothchild", t`Пожелтевший широкий снимок. Из-за шторы женщина делает девочке рожки`), text(t`Девочка с бантом, это я. А из-за шторы женщина делает мне рожки.`),
        a.turned ? paper(t`На обороте, чернилами: 12 октября 1986. В. С.`) : btns([main("turn", t`Перевернуть`)]), btns([a.turned && !a.year && say("year", t`«У меня сейчас две тысячи шестой»`)])];
    }
    if (z === "grille") return [
      text(l.said("named") ? t`Так меня называли только дома.` : l.said("yearB") ? t`Родинка. Дата. «В. С.» Я знаю, чьи это буквы.` : t`На том конце шуршат страницы календаря.`),
      btns([l.said("yearB") && !a.asked && say("ask", t`«А как вы меня дома зовёте?»`), l.said("named") && !a.mom && say("mom", t`«Мам»`)]),
    ];
    return [text(t`За окном ночь, стекло отражает, как зеркало. Родинка под левым глазом. В отражении она слева, а на снимке, лицом ко мне, должна быть справа.`)];
  },
  panelB(z, b, l) {
    if (z === "board") return [
      text(t`Сегодняшняя карточка: днём снимала автоспуском. Семье отдали узкий обрезок, негатив остался широкий. Рамки надо поставить так, как обрезан чужой снимок.`),
      draw(PH, t`Широкий негатив: девочка с бантом, родинка справа, у шторы женщина`, [
        wide([0, 0, PW, PH]), ...[TOP[b.top], BOT[b.bot]].map((y) => line(10, y * PH, 350, y * PH, C.lamp, 5)),
      ]),
      note(t`Родинка у девочки на снимке справа.`),
      dial("top", t`Верхняя рамка`, b.top, 0, 2, [t`над бантом`, t`середина банта`, t`глаза`]), dial("bot", t`Нижняя рамка`, b.bot, 0, 2, [t`воротник`, t`первая пуговица`, t`вторая пуговица`]),
      btns([!b.printed && main("print", t`Напечатать целиком`)]), share(t`У девочки на снимке родинка справа`),
    ];
    if (z === "drawer") return b.hid ? [text(t`Отпечаток лежит за железкой, сухой и ровный.`)]
      : b.printed ? [photo("photo_boothchild", t`Свежий широкий отпечаток`), text(l.said("put") ? t`Свежий отпечаток. За лотком железная щель, туда вода не достаёт.` : t`Свежий отпечаток. Куда его деть, чтобы увидели за стеной? Спросите.`), btns([l.said("put") && main("hide", t`Оставить за лотком`)])]
        : [text(t`Пусто. За лотком узкая железная щель.`)];
    if (z === "calendar") return [paper(t`Отрывной календарь. 12 октября 1986, воскресенье.`), btns([l.said("yearA") && !b.year && say("year", t`«А у меня восемьдесят шестой»`)])];
    return [text(l.said("mom") ? (b.sat ? t`Она помнит про язык. Этого на снимках не видно.` : t`В трубке дыхание.`) : t`Голос за стеной взрослый. Незнакомый.`),
      btns([l.said("ask") && !b.named && say("name", t`«Сёмга»`), l.said("mom") && !b.sat && main("sit", t`Сесть`), b.sat && !b.click && main("click", t`Щёлкнуть языком`)])];
  },
  actA(act, a, b, c) {
    if (act === "flip") { a.flip = !a.flip; c.fx("paper"); }
    if (act === "fit") {
      if (b.top !== 1 || b.bot !== 2) c.miss(t`След на стекле не совпадает с обрезом. Опишите, что видно у верхнего и нижнего края вашего снимка.`);
      else if (a.flip) c.miss(t`Бант ломается на стыке. Спросите, с какой стороны у девочки родинка.`);
      else { a.ok = true; c.fx("click"); c.toast(t`Рисунок банта сошёлся.`); }
    }
    if (act === "put") c.speak(t`Положите сюда. За железку. Я проверю одну вещь.`, "put");
    if (act === "take") {
      a.got = true; c.fx("flash"); c.give("strip2"); c.note("strip", t`Широкий снимок`, t`Целый детский снимок. Из-за шторы женщина делает мне рожки.`, "photo_boothchild");
      c.line("A", t`Тут девочка с бантом. Это же я.`); c.line("B", t`А у вас тоже под левым глазом родинка?`); c.speak(t`Да. А откуда вы знаете?`, "strip");
    }
    if (act === "turn") a.turned = true;
    if (act === "year") { a.year = true; c.speak(t`У меня сейчас две тысячи шестой.`, "yearA"); }
    if (act === "ask") { a.asked = true; c.speak(t`Подождите. Если это я... А как вы меня дома зовёте?`, "ask"); }
    if (act === "mom") { a.mom = true; c.speak(t`Мам.`, "mom"); c.flag({ recognized: true }); c.fx("silence", "both"); }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "top") b.top = +v;
    if (k === "bot") b.bot = +v;
    if (k === "print") { if (b.top === 1 && b.bot === 2) { b.printed = true; c.fx("paper"); c.toast(t`Отпечаток в лотке.`); } else c.miss(t`Рамки стоят не так, как обрезан чужой снимок. Спросите, что у него у верхнего и нижнего края.`); }
    if (k === "hide") { b.hid = true; c.fx("click"); }
    if (k === "year") { b.year = true; c.speak(t`А у меня восемьдесят шестой. Двенадцатое октября.`, "yearB"); }
    if (k === "name") { b.named = true; c.speak(t`Сёмга. Ты в три года сказала, что мы Сёмговы.`, "named"); }
    if (k === "sit") { b.sat = true; c.line("sys", t`Скрипнул стул.`); c.speak(t`Ты ж у папы сейчас. Он тебя спать укладывает.`); c.line("A", t`Мам, я вспомнила. Ты перед вспышкой всегда щёлкала языком.`); }
    if (k === "click") { b.click = true; c.fx("tongue", "both"); c.line("sys", t`Тихий щелчок языком.`); }
  },
  done: (_a, b) => b.click,
  solve(a, b, ca, cb) {
    Object.assign(a, { flip: false, ok: true, got: true, turned: true, year: true, asked: true, mom: true });
    Object.assign(b, { top: 1, bot: 2, printed: true, hid: true, year: true, named: true, sat: true, click: true });
    ca.give("strip2"); ca.note("strip", t`Широкий снимок`, t`Целый детский снимок. Из-за шторы женщина делает мне рожки.`, "photo_boothchild");
    ca.speak(t`Подождите. Если это я... А как вы меня дома зовёте?`); cb.speak(t`Сёмга. Ты в три года сказала, что мы Сёмговы.`); cb.flag({ recognized: true }); cb.fx("silence", "both"); ca.speak(t`Мам.`);
  },
  hints: (a, b, l) => [t`Сравните обрезанный снимок и целый портрет.`, t`Как у обрезка срезаны верхний и нижний край? С какой стороны родинка?`, rest(
    [b.top === 1 && b.bot === 2 && b.printed, t`За стеной: верхняя рамка на середину банта, нижняя на вторую пуговицу, напечатать.`], [a.ok, t`Перед объективом: перевернуть вкладыш, чтобы родинка была справа, и прижать.`], [l.said("put"), t`Перед объективом: попросить положить отпечаток в щель за лотком.`], [b.hid, t`За стеной: оставить отпечаток за лотком.`],
    [a.year, t`Перед объективом: достать снимок, перевернуть, назвать год.`], [b.year, t`За стеной: ответить у календаря.`], [a.asked, t`Перед объективом: спросить домашнее имя.`], [b.named, t`За стеной: ответить у решётки.`], [l.said("mom"), t`Перед объективом: сказать одно слово.`], [b.click, t`За стеной: сесть и щёлкнуть языком.`])],
  solution: t`Рамки по середине банта и второй пуговице, родинка справа. Отпечаток пролежал за лотком двадцать лет.`,
};

// ---------------------------------------------------------------- 03
type A3 = { place: string; news: boolean; told: boolean; read: boolean; sign: boolean };
type B3 = { called: boolean; dry: boolean; key: boolean };
const letters = (c: (i: number) => Shape[]) => SIGN.letters.flatMap((ch, i) => [rect(15 + i * 84, 15, 76, 90, C.metal, { rx: 4 }), txt(53 + i * 84, 84, ch, 64, C.paper), ...c(i)]);
const letter = (flip: boolean): Shape[] => [rect(0, 0, 360, 150, C.paper), ...[t`Вер, если меня не будет, загляни`, t`в книгу возвратов. Вложила туда`, t`копию пропуска. Ключ от кассы`, t`в О. Л.`].map((s, i) => txt(180, 35 + i * 31, s, 21, "#3d3560", "middle", { flip }))];
const noteLida = (c: Ctx) => c.note("letter", t`Записка Лиды`, t`«Вер, если меня не будет, загляни в книгу возвратов. Вложила туда копию пропуска. Ключ от кассы в О. Л.»`, "obj_paper");
const noteNews = (c: Ctx) => c.note("clip", t`Газетная вырезка`, t`«В нижнем грузовом отсеке найдены тела кассира Л. Ракитиной и лаборантки В. Сомовой. Проверяется версия о причастности погибших к хищению».`, "obj_news");

export const s03: Scene<A3, B3> = {
  id: "s03", chapter: 1, title: t`Письмо через двадцать лет`, minutes: 6,
  bg: (r, st) => (r === "A" ? `${(st as A3).place}_A` : "booth_B"),
  init: () => ({ A: { place: "booth", news: false, told: false, read: false, sign: false }, B: { called: false, dry: false, key: false } }),
  start(c) { c.give("folder"); },
  goalA: (a, b) => (!a.told ? t`Открыть папку деда и решить, что сказать маме` : !a.read ? (b.dry ? t`Прочесть лист в тёмном окне` : t`Найти, что осталось под стеклом`) : t`Найти нужную букву на вывеске`),
  goalB: (b, l) => (!l.said("told") ? t`Слушать Аню` : !b.called ? t`Позвать на помощь` : !b.dry ? t`Спасти мокрую записку` : !b.key ? t`Найти ключ от кассы` : t`Идти к кассе`),
  zonesA: (a) => a.place === "booth"
    ? [zone("folder", t`Папка деда`, 26, 86, 22, 18), zone("shelf", t`Стекло на полке`, 50, 33, 23, 44), zone("mirror", t`Тёмное окно`, 9, 45, 17, 78), zone("out", t`Выход в зал`, 91, 50, 17, 90)]
    : [zone("sign", t`Снятая вывеска`, 10, 15, 18, 26), zone("back", t`Назад в кабину`, 40, 88, 30, 14)],
  zonesB: () => [zone("phone", t`Служебная связь`, 88, 33, 13, 24), zone("door", t`Главная дверь`, 4, 50, 8, 90), zone("desk", t`Мокрый лист у внутренней двери`, 18, 80, 20, 16), zone("sign", t`Вывеска над внутренней дверью`, 57, 5, 30, 12)],
  panelA(z, a, b, l) {
    if (z === "folder") return [
      draw(250, t`Старая газетная вырезка`, [img("obj_news", 55, 0, 250, 250)]),
      paper(t`После аварии на речном вокзале в нижнем грузовом отсеке найдены тела кассира Л. Ракитиной и лаборантки В. Сомовой. Проверяется версия о причастности погибших к хищению выручки.`),
      text(t`На снимке несколько погрузочных путей. Где именно их нашли, не написано.`),
      ...(a.told ? [] : [note(t`Что сказать маме? Этот выбор останется с вами до конца.`), btns([say("truth", t`«Ты сегодня погибла»`), say("up", t`«Внизу будет вода. Не ходи одна»`)])]),
    ];
    if (z === "shelf") return b.dry
      ? [text(t`Под стеклом сухой лист копирки. Буквы идут справа налево.`), draw(150, t`Зеркальный рукописный текст`, letter(true)), note(t`Прочесть можно в отражении. Подойдёт тёмное окно.`)]
      : [text(t`На верхней полке стекло, под ним бледный прямоугольник: когда-то тут лежало письмо. Теперь пусто. Значит, место сухое.`), share(t`На верхней полке под стеклом сухо, там когда-то лежало письмо`)];
    if (z === "mirror") return a.read ? [draw(150, t`Записка Лиды`, letter(false))] : b.dry ? [text(t`Тёмное стекло отражает, как зеркало.`), btns([main("read", t`Поднести лист к стеклу`)])] : [text(t`За окном ночь, и тёмное стекло отражает, как зеркало.`)];
    if (z === "out" || z === "back") return [text(z === "out" ? t`За шторой зал. Вывеску уже сняли.` : t`Кабина в двух шагах.`), btns([main(z === "out" ? "go:hall" : "go:booth", z === "out" ? t`Выйти в зал` : t`Вернуться в кабину`)])];
    return [draw(120, t`Буквы ФОТО с изнанки, за последней О царапина в виде ключа`, letters((i) => (i === SIGN.key ? [icon("key", 38 + i * 84, 42, 30, C.lamp)] : []))), text(t`Вывеска стоит у стены изнанкой ко мне. За последней О старая царапина в виде ключа. Пока вывеска висела, этого никто не видел.`), share(t`Царапина в виде ключа за последней О`)];
  },
  panelB(z, b, l) {
    if (z === "phone") return b.called ? [text(t`В трубке только повтор: «Внимание, эвакуация. Всем подняться в верхний зал».`)] : [text(t`Линия на пост дежурной. Там сидит Зоя.`), btns([l.said("told") && main("call", t`Вызвать Зою`)])];
    if (z === "door") return [text(t`За стеклом вода, к двери прижало упавший шкаф. Открывать нельзя. Остаётся внутренняя дверь: через кассу и сухую галерею к посту Зои.`)];
    if (z === "desk") return b.dry ? [text(t`Лист лежит под стеклом на верхней полке.`)] : [text(t`Под внутреннюю дверь затекло. На полу мокрый второй экземпляр записки, из-под копирки. Почерк Лидин, но буквы плывут, читать нечего. Если прижать, высохнет ровно.`), btns([main("press", t`Прижать стеклом на верхней полке`)])];
    return [draw(120, t`Вывеска ФОТО, обе буквы О целы`, letters((i) => (i === SIGN.candy || i === SIGN.key ? [hit(`o:${i}`, i === SIGN.candy ? t`Первая буква О` : t`Последняя буква О`, 15 + i * 84, 15, 76, 90)] : []))), text(b.key ? t`Ключ от кассы у меня.` : t`Буквы объёмные, за каждую можно просунуть пальцы.`)];
  },
  actA(act, a, _b, c) {
    if (act === "open:folder" && !a.news) { a.news = true; c.fx("paper"); noteNews(c); }
    if (act === "truth" || act === "up") {
      a.told = true; c.flag({ toldTruth: act === "truth" });
      if (act === "truth") {
        c.speak(t`Ты сегодня погибла.`, "told"); c.line("B", t`А тебя кто вырастил?`); c.line("A", t`Дед.`); c.line("B", t`Хорошо. Давай по порядку. Где нас нашли?`);
        c.line("A", t`Внизу, в грузовом отсеке. Тебя и Лиду. Больше тут ничего нет.`);
      } else { c.speak(t`Мам, внизу будет вода. Пообещай, что не пойдёшь одна.`, "told"); c.line("B", t`Обещать не буду. Лида за пальто не вернулась.`); }
    }
    if (act === "read") { a.read = true; noteLida(c); c.speak(t`Тут письмо от Лиды. Она просит проверить возвраты.`, "read"); }
    if (act.startsWith("go:")) { a.place = act.slice(3); c.fx("relay"); }
    if (act === "open:sign") a.sign = true;
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "call") { b.called = true; c.fx("tape"); c.line("sys", t`В трубке повтор объявления: «Внимание, эвакуация. Всем подняться в верхний зал».`, "B"); c.speak(t`Зоя не отвечает. Пойду к ней сама, через кассу. Там сухо.`); }
    if (k === "press") { b.dry = true; c.fx("paper"); }
    if (k === "o") {
      if (+v === SIGN.candy) c.toast(t`За буквой фантик от «Мишки».`);
      else if (!b.key) { b.key = true; c.give("cashkey"); c.fx("coin"); c.toast(t`За буквой ключ на проволочном кольце.`); }
    }
  },
  done: (a, b) => a.told && a.read && b.called && b.key,
  solve(a, b, ca, cb) {
    Object.assign(a, { news: true, read: true, sign: true, place: "booth" }); Object.assign(b, { called: true, dry: true, key: true });
    cb.give("cashkey"); noteNews(ca); noteLida(ca); if (!a.told) ca.show("folder");
  },
  hints: (a, b) => [t`Посмотрите, что осталось под стеклом.`, t`Прижмите копию и прочтите оттиск в отражении.`, rest([a.told, t`Аня: открыть папку деда и выбрать, что сказать маме.`], [b.called, t`Вера: вызвать Зою по служебной связи.`], [b.dry, t`Вера: положить мокрый лист под стекло.`], [a.read, t`Аня: прочесть лист в тёмном окне.`], [b.key, t`Аня: в зале посмотреть изнанку вывески. Вера: взять ключ за последней О в слове ФОТО.`])],
  solution: t`Копия высохла под стеклом, читается в отражении. Ключ за последней О.`,
};
export type { Look };
