import { t } from "../../../content/i18n.ts";
import { cell, COLS, SIGNS } from "../../../content/letters.ts";
import type { Shape } from "../../../shared/view.ts";
import { zone, type Ctx, type Scene } from "../types.ts";
import { btn, btns, C, circ, dial, draw, grp, hit, icon, img, line, main, note, paper, path, rect, rest, say, share, text, toggle, txt } from "../ui.ts";

// ---------------------------------------------------------------- 09
// Столбцы слева направо, ряды сверху вниз, река вверху у обеих.
const WAY = ["0,0", "1,0", "1,1", "1,2", "2,2", "3,2", "3,1", "3,0"];
const FAKE = ["0,0", "1,0", "1,1", "2,1", "3,1", "3,0"];
const MARK: Record<string, string> = { "1,1": "bell", "2,2": "light", "3,1": "grate" };
const DIR: Record<string, [number, number, string]> = { n: [0, -1, t`К реке`], s: [0, 1, t`От реки`], w: [-1, 0, t`Влево`], e: [1, 0, t`Вправо`] };
const at = (id: string) => cell(+id[0], +id[2]);
const GX = (x: number) => 32 + x * 80, GY = (y: number) => 36 + y * 78;
const grid = (f: (id: string, X: number, Y: number) => Shape[]): Shape[] => [
  line(180, 22, 180, 4, C.lamp, 3), path("M174 10l6 -7l6 7", C.lamp, 3), txt(232, 16, t`К реке`, 14, C.lamp), ...COLS.map((c, x) => txt(70 + x * 80, 33, c, 16)), ...[1, 2, 3, 4].map((n, y) => txt(14, 80 + y * 78, n, 18)),
  ...[0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3].flatMap((x) => f(`${x},${y}`, GX(x), GY(y)))),
];
const danger = (X: number, Y: number): Shape[] => [line(X + 18, Y + 17, X + 58, Y + 57, C.red, 5), line(X + 58, Y + 17, X + 18, Y + 57, C.red, 5)];
type A9 = { plan: "" | "win" | "stair" };
type B9 = { x: number; y: number; seen: string[]; bad: string[]; mitten: boolean; out: boolean };

export const s09: Scene<A9, B9> = {
  id: "s09", chapter: 4, title: t`Под залом ожидания`, minutes: 9, water: 2,
  bg: (r, _st, b) => (r === "A" && (b as B9).mitten ? "walk_A2" : `walk_${r}`),
  init: () => ({ A: { plan: "" }, B: { x: 0, y: 0, seen: ["0,0"], bad: [], mitten: false, out: false } }),
  start(c) { c.line("B", t`Воды по щиколотку, настила под ней не видно. Говори, куда ставить ногу.`); c.line("A", t`Мне сверху видно, пол разобрали. Только планов тут два.`); },
  goalA: (a) => (a.plan === "win" ? t`Вести маму по целым секциям` : t`Довести маму до звонка и понять, какой план верный`),
  goalB: () => t`Пройти галерею, где скажет Аня`,
  zonesA: () => [zone("map", t`Галерея сверху`, 44, 50, 50, 64)],
  zonesB: () => [zone("way", t`Идти по галерее`, 50, 60, 36, 44)],
  panelA(_z, a, b, l) {
    const safe = a.plan === "win" ? WAY : a.plan === "stair" ? FAKE : WAY.slice(0, 3), glare = a.plan === "win" && b.x === 2 && b.y === 2 && !l.said("light");
    return [
      text(t`Вход в секции ${at("0,0")}, выход в ${at("3,0")}. Планов два: старый настил и новый. До звонка они одинаковые, дальше рельс уходит в разные стороны.`),
      btns([btn("plan:win", t`План: рельс к круглому окну`, a.plan === "win"), btn("plan:stair", t`План: рельс к лестнице`, a.plan === "stair")]),
      draw(352, t`План настила. Целые секции: ${safe.map(at).join(", ")}`, grid((id, X, Y) => {
        const ok = safe.includes(id), hid = glare && id[0] === "3";
        return [rect(X, Y, 76, 74, ok && !hid ? C.wood : "#05090a", { stroke: C.metal }), ...(hid ? [txt(X + 38, Y + 44, t`блик`, 14, C.fog)] : MARK[id] && (a.plan || id === "1,1") && ok ? [icon(MARK[id], X + 20, Y + 18, 36, C.lamp)] : []), ...(b.bad.includes(id) ? danger(X, Y) : [])];
      })),
      ...(glare ? [note(t`Вода качнулась, крайний столбец залило светом прожектора. Спросите, что у мамы на стене.`)] : []),
      share(t`Целые секции: ${safe.map(at).join(", ")}`),
    ];
  },
  panelB(_z, b, l) {
    const here = `${b.x},${b.y}`, m = MARK[here];
    const near = (id: string) => Math.abs(+id[0] - b.x) + Math.abs(+id[2] - b.y) === 1;
    return [
      draw(130, m ? SIGNS[m] : t`Тёмная вода и сваи`, [rect(0, 0, 360, 130, "#0e1618"), ...(m ? [icon(m, here === "1,1" ? 60 : 140, 25, 80, C.lamp)] : [rect(120, 56, 120, 14, C.wood)]), ...(here === "1,1" ? [circ(260, 50, 34, "#22353c", { stroke: C.paper, sw: 4 }), path("M60 122Q200 120 260 88", C.fog, 5)] : here === "3,1" ? [...hand(300, 104, 1, C.pale), rect(8, 14, 88, 40, C.enamel), txt(52, 39, t`аварий...`, 15)] : [path("M60 108q20 -10 40 0t40 0t40 0t40 0t40 0t40 0", C.fog, 2)])]),
      text(here === "1,1" ? t`Звонок на свае. Под водой нащупала рельс: он поворачивает к стене с круглым окном.` : here === "2,2" ? t`На стене нарисован маяк. Дальше по коридору виднеется решётка.` : here === "3,1" ? t`Решётка у служебной лестницы. На стене мелом детская ладонь, рядом край старой таблички аварийного привода.` : t`Вода и сваи. Ничего приметного.`),
      btns([here === "1,1" && !l.said("win") && say("win", t`«Рельс уходит к круглому окну»`), here === "2,2" && !l.said("light") && say("light", t`«У меня тут маяк нарисован»`)]),
      draw(352, t`Я в секции ${at(here)}`, grid((id, X, Y) => [rect(X, Y, 76, 74, b.seen.includes(id) ? C.wood : "#101a1d", { stroke: C.metal }), ...(id === here ? [circ(X + 38, Y + 37, 14, C.lamp)] : []), ...(b.bad.includes(id) ? danger(X, Y) : []), ...(near(id) ? [hit(`step:${id[0]}:${id[2]}`, t`Шагнуть в ${at(id)}`, X, Y, 76, 74)] : [])])),
      btns(Object.entries(DIR).map(([k, d]) => btn(`go:${k}`, d[2])), t`Шагнуть`), share(t`Я в секции ${at(here)}${m ? `, ${SIGNS[m].toLowerCase()}` : ""}`),
    ];
  },
  actA(act, a, _b, c) { if (act.startsWith("plan:")) { a.plan = act.slice(5) as A9["plan"]; c.fx("paper"); } },
  actB(act, b, c) {
    const [k, v, w] = act.split(":");
    if (k === "win") c.speak(t`Звонок нашла. Рельс после него уходит к стене с круглым окном.`, "win");
    if (k === "light") c.speak(t`У меня тут маяк на стене нарисован. А дальше решётка.`, "light");
    if (k !== "go" && k !== "step") return;
    const x = k === "go" ? b.x + DIR[v][0] : +v, y = k === "go" ? b.y + DIR[v][1] : +w, id = `${x},${y}`;
    if (x < 0 || y < 0 || x > 3 || y > 3) return c.toast(t`Там стена.`);
    if (!WAY.includes(id)) { if (!b.bad.includes(id)) b.bad.push(id); c.fx("crack"); return c.miss(t`Проверила шестом: доска хрустнула и ушла вниз. Стою, где стояла.`); }
    b.x = x; b.y = y; c.fx("step"); if (!b.seen.includes(id)) b.seen.push(id);
    if (id === "3,1" && !b.mitten) { b.mitten = true; c.give("mitten"); c.speak(t`Вот же она. Варежка. С экскурсии. Весь дом обыскали.`); }
    if (id === "3,0") b.out = true;
  },
  done: (_a, b) => b.out,
  onDone(c) { c.line("lida", t`Верка, здесь темно.`); c.line("B", t`Лида! По всем трубам слышно, не пойму, где ты. Я буду стучать. Услышишь прямо у себя, стукни два раза.`); },
  solve(a, b, _ca, cb) { a.plan = "win"; Object.assign(b, { x: 3, y: 0, seen: [...WAY], mitten: true, out: true }); cb.give("mitten"); },
  hints: [t`Сначала дойдите до звонка. В какую сторону уходит рельс?`, t`Аня: выбрать план с круглым окном. Сверьте маяк и решётку.`, t`Вера: идти ${WAY.map(at).join(", ")}. Аня: у звонка выбрать план с окном, маяк на ${at("2,2")}, решётка на ${at("3,1")}.`],
  solution: t`Рельс уходит к круглому окну. Целый путь: ${WAY.map(at).join(", ")}.`,
};
/** Меловая ладонь: пальцы слева направо, scale 1 детская, 1.5 взрослая. */
function hand(cx: number, cy: number, k: number, stroke: string): Shape[] {
  const f = [[-24, -14, -8], [-14, -44, -13], [0, -52, 0], [13, -46, 10], [23, -34, 18]];
  return [circ(cx, cy - 14 * k, 18 * k, undefined, { stroke, sw: 3 }), ...f.map(([x, y, r]) => line(cx + r * 0.7 * k, cy - 26 * k, cx + x * k, cy + y * k, stroke, 8 * k, { op: 0.8 }))];
}

// ---------------------------------------------------------------- 10
const PIPES: { n: string; to: number[]; y: number }[] = [{ n: t`Верхняя труба`, to: [5, 12], y: 30 }, { n: t`Средняя труба`, to: [5, 8, 16], y: 70 }, { n: t`Нижняя труба`, to: [12, 16], y: 110 }];
const CARTS: Record<number, string> = { 5: "goose", 8: "duckswim", 12: "duckfly", 16: "letter" };
const cx10 = (n: number) => 45 + [5, 8, 12, 16].indexOf(n) * 90;
type A10 = { lay: number[] };
type B10 = { knock: number[]; ok: boolean; spool: boolean; drive: boolean };
const noteSpool = (c: Ctx) => c.note("spool", t`Катушка у двери`, t`Белая катушка с плаща Климова, на ней оборванная чёрная нитка. Лежала в пазу двери вагончика 12.`, "obj_spool");

export const s10: Scene<A10, B10> = {
  id: "s10", chapter: 4, title: t`Кто там стучит`, minutes: 8, water: 2,
  bg: (r) => `post_${r}`,
  init: () => ({ A: { lay: [] }, B: { knock: [], ok: false, spool: false, drive: false } }),
  goalA: (_a, b) => (!b.ok ? t`Сложить разводку труб и назвать вагончик` : t`Найти, как сдвинуть тележку`),
  goalB: (b) => (!b.ok ? t`Простучать трубы и найти Лиду` : !b.spool ? t`Открыть дверь` : t`Включить ручной привод`),
  zonesA: (_a, b) => [zone("plan", t`Кальки с разводкой труб`, 18, 25, 26, 28), zone("carts", t`Старая опись тележек`, 50, 74, 88, 34), ...(b.spool ? [zone("wheel", t`Схема ручного колеса`, 94, 42, 11, 28)] : [])],
  zonesB: (b) => [zone("pipes", t`Три трубы`, 18, 25, 26, 28), zone("carts", t`Четыре вагончика`, 50, 72, 88, 30), ...(b.ok ? [zone("door", t`Дверь вагончика с летящей уткой`, 60, 94, 34, 11)] : []), ...(b.spool ? [zone("drive", t`Ручной привод`, 94, 42, 11, 28)] : [])],
  panelA(z, a) {
    if (z === "carts") return [draw(120, t`Опись: 5 гусь, 8 утка на воде, 12 летящая утка, 16 конверт`, [5, 8, 12, 16].flatMap((n) => [rect(cx10(n) - 40, 5, 80, 110, C.paper), icon(CARTS[n], cx10(n) - 26, 14, 52, C.ink), txt(cx10(n), 102, n, 24, C.ink)])), share(t`12: утка летит, крылья подняты. 8: утка сидит на воде.`)];
    if (z === "wheel") return [text(t`Вне площадки дверь упирается в ограждение, ключом её не открыть. Тележку надо прокатить ручным колесом.`), gate(), share(t`Дверь упирается в ограждение. Включи ручной привод, тележку надо сдвинуть`)];
    return [
      text(t`Три кальки, по одной на трубу. Если наложить две, видно, где обе сходятся.`),
      draw(160, t`Разводка. Наложены: ${a.lay.map((i) => PIPES[i].n).join(", ") || t`ничего`}`, [...[5, 8, 12, 16].map((n) => txt(cx10(n), 152, n, 20, a.lay.length > 1 && a.lay.every((i) => PIPES[i].to.includes(n)) ? C.lamp : C.fog)), ...a.lay.flatMap((i) => [line(8, PIPES[i].y, cx10(PIPES[i].to.at(-1)!), PIPES[i].y, [C.lamp, C.fog, C.paper][i], 5), ...PIPES[i].to.map((n) => line(cx10(n) + i * 8 - 8, PIPES[i].y, cx10(n) + i * 8 - 8, 130, [C.lamp, C.fog, C.paper][i], 5))])]),
      btns(PIPES.map((p, i) => btn(`lay:${i}`, p.n, a.lay.includes(i)))), ...a.lay.map((i) => note(`${PIPES[i].n}: ${PIPES[i].to.join(", ")}`)),
    ];
  },
  panelB(z, b) {
    if (z === "pipes") return [
      draw(140, t`Три трубы. Ответ по двум ударам: ${b.knock.filter((i) => i !== 1).map((i) => PIPES[i].n).join(", ") || t`пока нет`}`, PIPES.flatMap((p, i) => [line(10, p.y, 350, p.y, C.metal, 16), ...(b.knock.includes(i) ? (i === 1 ? [txt(180, p.y + 6, t`тихо`, 16)] : [circ(230, p.y, 10, undefined, { stroke: C.lamp, sw: 4 }), circ(262, p.y, 10, undefined, { stroke: C.lamp, sw: 4 }), txt(120, p.y + 6, t`два удара`, 16, C.lamp)]) : [])])),
      btns(PIPES.map((p, i) => btn(`knock:${i}`, p.n)), t`Постучать`), ...(b.knock.length ? [share(b.knock.map((i) => `${PIPES[i].n}: ${i === 1 ? t`тихо` : t`два удара`}`).join(". "))] : []),
    ];
    if (z === "door") return b.spool ? [draw(140, t`Белая катушка с чёрной ниткой в пазу двери`, [rect(0, 60, 360, 30, C.metal), img("obj_spool", 130, 20, 100, 100, { fit: "contain", gray: true })]), text(t`Катушка сидела в пазу. Та самая, я её сама пришивала.`), gate()] : [text(t`Дверь сдвижная, ручка на ней целая.`), btns([main("pull", t`Потянуть дверь`)])];
    if (z === "drive") return [text(t`Колесо ходит от рычага, рычаг стоит на «стоп».`), btns([!b.drive && main("drive", t`Включить ручной привод`)])];
    return [draw(110, t`Вагончики: гусь, утка на воде, летящая утка, конверт`, [5, 8, 12, 16].flatMap((n) => [rect(cx10(n) - 42, 5, 84, 100, C.enamel), icon(CARTS[n], cx10(n) - 30, 24, 60), hit(`cart:${n}`, SIGNS[CARTS[n]], cx10(n) - 42, 5, 84, 100)])), text(b.ok ? t`Лида за дверью с летящей уткой.` : t`Номеров нет, одни рисунки. За какой дверью Лида?`)];
  },
  actA(act, a, _b, c) { if (act.startsWith("lay:")) { a.lay = toggle(a.lay, +act.slice(4)); c.fx("paper"); } },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "knock") { if (!b.knock.includes(+v)) b.knock.push(+v); c.fx("knock"); if (v !== "1") c.fx("knock2"); }
    if (k === "cart") {
      if (v !== "12") { c.fx("thud"); c.miss(t`Тихо. Спросите Аню, где сходятся трубы, которые ответили.`); }
      else if (!b.ok) { b.ok = true; c.fx("knock2"); c.line("lida", t`Вер, ты одна?`); c.speak(t`С дочкой.`, "found"); c.line("lida", t`Ты с ума сошла? Ей же четыре!`); c.line("B", t`Лид, я тебе по дороге расскажу. От двери отойди.`); }
    }
    if (k === "pull") { b.spool = true; c.fx("clank"); noteSpool(c); c.speak(t`Не идёт. В паз что-то попало. Катушка. Ань, это его катушка.`, "spool"); c.line("sys", t`Паз свободен, но дверь упёрлась в ограждение.`); }
    if (k === "drive") { b.drive = true; c.fx("relay", "both"); }
  },
  done: (_a, b) => b.drive,
  solve(a, b, ca, cb) { a.lay = [0, 2]; Object.assign(b, { knock: [0, 1, 2], ok: true, spool: true, drive: true }); noteSpool(cb); void ca; },
  hints: (_a, b) => [t`Попросите Лиду ответить по трубе.`, t`Нужен общий номер двух линий, которые ответили.`, rest([b.knock.length === 3, t`Вера: постучать по всем трём трубам, ответят верхняя и нижняя.`], [b.ok, t`Аня: наложить верхнюю и нижнюю кальки, это 12, летящая утка. Вера: выбрать её вагончик.`], [b.spool, t`Вера: потянуть дверь.`], [b.drive, t`Вера: включить ручной привод.`])],
  solution: t`Ответили верхняя и нижняя трубы, они сходятся у вагончика 12. На нём летящая утка.`,
};
const gate = () => draw(120, t`Вид сверху: дверь вагончика упирается в ограждение, у площадки проём свободен`, [line(10, 100, 350, 100, C.fog, 4), rect(40, 30, 120, 56, C.enamel), rect(150, 20, 10, 76, C.red), txt(100, 64, t`дверь`, 15), rect(250, 20, 90, 76, undefined, { stroke: C.lamp, sw: 3, dash: "6 5" }), txt(295, 64, t`площадка`, 14, C.lamp), path("M172 58H236M228 50l10 8l-10 8", C.paper, 3)]);

// ---------------------------------------------------------------- 11
const STOP: Record<string, number> = { wave: 7, moon: 3, house: 5 };
type A11 = { disc: number; track: "" | "solid" | "fork" };
type B11 = { pos: number; stop: string; stage: number };
const SIGN11 = ["fish", "wave", "moon", "house"];

export const s11: Scene<A11, B11> = {
  id: "s11", chapter: 4, title: t`По одному зубцу`, minutes: 7, water: 3,
  bg: (r) => `post_${r}`,
  init: () => ({ A: { disc: 0, track: "" }, B: { pos: 5, stop: "", stage: 0 } }),
  start(c) { c.line("B", t`Колесо живое. Лид, держись за что-нибудь, поедешь.`); },
  goalA: (a, b) => (b.stage === 0 ? t`Прочесть на чертеже первый ход` : a.track !== "fork" ? t`Узнать, какая метка появилась, и найти свою дорожку` : t`Назвать, что дальше`),
  goalB: (b) => [t`Вывести стопор из паза`, t`Назвать метку и повернуть дальше`, t`Подвести дверь к площадке`, t`Открыть`][b.stage],
  zonesA: () => [zone("draft", t`Чертёж колеса`, 94, 42, 11, 28), zone("carts", t`Ржавая тележка`, 60, 74, 44, 34)],
  zonesB: () => [zone("wheel", t`Колесо ручного привода`, 94, 42, 11, 28), zone("cart", t`Вагончик с летящей уткой`, 60, 74, 22, 34)],
  panelA(z, a) {
    if (z === "carts") return [text(t`Тележка так и стоит у площадки. Двадцать лет назад её кто-то сюда подвёл.`)];
    const on = SIGN11[a.disc] === "wave", sign = (s: string, x: number, y: number) => [circ(x, y, 24, C.dark, { stroke: C.paper, sw: 2 }), icon(s, x - 16, y - 16, 32)];
    return [
      text(t`Инструкция к колесу. Цифры шкалы осыпались, знаки целы. Поверх лежит прозрачный диск: его знак надо совместить со знаком на чертеже.`),
      draw(250, t`Чертёж. Первый знак: волна. ${on ? t`Дальше две дорожки: сплошная и раздвоенная` : t`Остальное закрыто диском`}`, [
        rect(0, 0, 360, 250, "#1d2c33"), txt(60, 24, "1", 18), ...sign("wave", 60, 60), path("M90 60h40M122 52l9 8l-9 8", C.lamp, 3), txt(60, 106, t`вправо`, 14), circ(60, 60, 32, undefined, { stroke: on ? C.lamp : C.fog, sw: 2, dash: "5 4" }),
        ...(on ? [
          line(140, 60, 200, 60, C.paper, 4), txt(170, 46, t`сплошная`, 13), txt(290, 50, t`пустая тележка,`, 13), txt(290, 68, t`короткий возврат`, 13),
          path("M60 120V160H200M60 120V170H200", C.paper, 3), txt(150, 148, t`раздвоенная`, 13), txt(290, 140, t`тяжёлая тележка`, 13), ...(a.track === "fork" ? [...sign("moon", 230, 176), txt(230, 218, t`2. влево`, 14), path("M262 176h26M280 168l9 8l-9 8", C.lamp, 3), ...sign("house", 320, 176), txt(316, 218, t`3. вправо`, 14)] : []), txt(150, 242, t`перед каждым ходом: поставить упор на знак`, 12, C.fog),
        ] : []),
      ]),
      dial("disc", t`Прозрачный диск`, a.disc, 0, 3, SIGN11.map((s) => SIGNS[s])),
      ...(on ? [btns([btn("track:solid", t`Метка сплошная`, a.track === "solid"), btn("track:fork", t`Метка раздвоенная`, a.track === "fork")], t`Какая метка появилась у мамы?`)] : []),
      ...(a.track === "solid" && on ? [note(t`Сплошная метка: тележка пустая, короткий возврат к началу. Внутри никого.`)] : []),
      ...(a.track === "fork" && on ? [note(t`2. Снять упор, поставить на луну, вести влево до щелчка.\n3. Снять упор, вправо до дома, закрепить. Дверь встанет против площадки.`), share(t`Снять упор, поставить на луну, влево до щелчка. Потом снять упор, вправо до дома и закрепить`)] : on ? [] : [share(t`Поставь упор на волну и веди вправо до щелчка`)]),
    ];
  },
  panelB(z, b) {
    if (z === "cart") return [gate(), text([t`Дверь за ограждением, не открыть.`, t`Стопор вышел. Тележка качнулась.`, t`Тележка сошла с упора.`, t`Проём свободен.`][b.stage])];
    const x = (n: number) => 20 + (n - 1) * 40;
    return [
      draw(150, t`Колесо на делении ${b.pos}. Упор: ${b.stop ? SIGNS[b.stop] : t`снят`}. Волна 7, луна 3, дом 5`, [
        img("obj_wheel", 140, 0, 80, 70, { fit: "contain" }), line(20, 100, 340, 100, C.fog, 3), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((n) => [line(x(n), 92, x(n), 108, C.fog), txt(x(n), 144, n, 16)]),
        ...Object.entries(STOP).map(([s, n]) => icon(s, x(n) - 10, 110, 20, C.lamp)), circ(x(b.pos), 100, 10, C.lamp), ...(b.stop ? [rect(x(STOP[b.stop]) - 4, 76, 8, 30, C.red)] : []),
      ]),
      text(t`Надписи об этапах стёрлись, остались знаки: волна у 7, луна у 3, дом у 5.`),
      ...(b.stage ? [draw(60, t`В окошке раздвоенная метка`, [rect(120, 5, 120, 50, C.dark, { stroke: C.paper }), path("M135 30h40M175 30l45 -14M175 30l45 14", C.lamp, 5)]), note(t`Щелчков: ${b.stage}. В окошке метка раздвоенная.`), share(t`Щёлкнуло. Метка раздвоенная`)] : []),
      btns(b.stop ? [btn("unstop", t`Снять упор`)] : Object.keys(STOP).map((s) => btn(`stop:${s}`, t`Упор: ${SIGNS[s]}`, false, s))),
      btns([btn("left", t`Влево на деление`), btn("right", t`Вправо на деление`), btn("run:left", t`Влево до упора`), btn("run:right", t`Вправо до упора`)]),
      btns([b.stage < 3 && main("lock", t`Закрепить колесо`)]),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "disc") { a.disc = +v; a.track = ""; c.fx("click"); }
    if (k === "track") a.track = v as A11["track"];
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "stop") { b.stop = v; c.fx("clank"); }
    if (k === "unstop") { b.stop = ""; c.fx("click"); }
    const dir = k === "left" || v === "left" ? -1 : 1;
    if (k === "left" || k === "right" || k === "run") {
      const stopAt = b.stop ? STOP[b.stop] : 0;
      let n = 0;
      do { if (b.pos === stopAt && n === 0 && (b.stage === 0 ? dir > 0 : dir < 0)) break; const p = b.pos + dir; if (p < 1 || p > 9) break; b.pos = p; n++; if (p === stopAt) break; } while (k === "run");
      if (!n) return c.toast(b.pos === stopAt ? t`Упёрлось.` : t`Дальше шкалы нет.`);
      c.fx("click");
      if (b.stage === 0 && b.stop === "wave" && b.pos === 7) { b.stage = 1; c.fx("clank"); c.speak(t`Щёлкнуло. В окошке метка, раздвоенная.`, "fork"); }
      else if (b.stage === 1 && b.stop === "moon" && b.pos === 3) { b.stage = 2; c.fx("clank"); c.toast(t`Второй щелчок. Тележка пошла.`); }
      else if (!b.stop && ((b.stage === 0 && b.pos === 7) || (b.stage === 1 && b.pos === 3))) c.miss(t`Прошло мимо, без щелчка. Похоже, здесь нужен упор.`);
    }
    if (k === "lock") {
      if (b.stage < 2) c.miss(t`Тележка ещё держится за стопор. Спросите Аню, какой ход следующий.`);
      else if (b.pos !== 5) c.miss(t`Проём не совпал с площадкой. Где на шкале дом?`);
      else { b.stage = 3; c.fx("clank", "both"); }
    }
  },
  done: (_a, b) => b.stage === 3,
  onDone(c) {
    c.line("sys", t`Дверь отъехала. Лида сидит на мешках, снимает ботинок и выливает воду.`); c.line("lida", t`Мне в нём ещё домой идти.`);
    c.line("lida", t`Он меня сюда затолкал. Сказал, пока плёнку не отдам, так и буду сидеть.`); c.line("B", t`Аркадий?`); c.line("lida", t`Ага. Ты бумаги-то успела?`); c.line("B", t`У Зои на посту.`); c.line("lida", t`Тогда я сама скажу. И про деньги, и про это. Вон подъёмник горит, аварийный.`);
  },
  solve(a, b) { Object.assign(a, { disc: 1, track: "fork" }); Object.assign(b, { pos: 5, stop: "", stage: 3 }); },
  hints: (_a, b) => [t`Какая метка появилась после щелчка?`, t`Сверьте раздвоенную дорожку со знаками на колесе.`, rest([b.stage > 0, t`Вера: поставить упор на волну, вести вправо к 7.`], [b.stage > 1, t`Вера: снять упор, поставить на луну, вести влево к 3.`], [b.stage > 2, t`Вера: снять упор, вести вправо к 5 и закрепить. Аня: совместить диск с волной и выбрать раздвоенную метку.`])],
  solution: t`Вправо к волне, влево к луне, вправо к дому: 7, 3, 5. Упор каждый раз переставляют.`,
};

// ---------------------------------------------------------------- 12
const FINGERS = [t`Большой`, t`Указательный`, t`Средний`, t`Безымянный`, t`Мизинец`];
const CH = [{ n: t`Верхний канал`, s: "lamp" }, { n: t`Средний канал`, s: "start" }, { n: t`Нижний канал`, s: "bell" }];
const glyph = (s: string, x: number, y: number): Shape[] => s === "lamp" ? [circ(x, y, 15, undefined, { stroke: C.paper, sw: 3 }), line(x - 10, y - 10, x + 10, y + 10, C.paper, 3), line(x + 10, y - 10, x - 10, y + 10, C.paper, 3)]
  : s === "bell" ? [path(`M${x - 16} ${y + 8}a16 16 0 0 1 32 0z`, C.paper, 3), line(x, y + 8, x, y + 16, C.paper, 3)] : [circ(x, y, 16, undefined, { stroke: C.paper, sw: 3 }), circ(x, y, 8, undefined, { stroke: C.paper, sw: 3 }), circ(x, y, 3, C.paper)];
const look12: Record<string, string> = { lamp: t`Кружок с крестом`, start: t`Точка в двух кольцах`, bell: t`Полукруг с чёрточкой` };
type A12 = { ch: number; told: boolean };
type B12 = { sent: boolean; back: boolean; inside: boolean; tried: boolean; hand: "" | "big" | "small"; finger: number; slid: boolean; up: boolean };
const upTalk = (c: Ctx) => { c.line("B", t`Ань?`); c.line("A", t`Да.`); c.line("B", t`Я наверху. Лида тут. Ты дыши давай.`); c.line("A", t`У меня газета не поменялась. Тут по-прежнему вы обе.`); c.line("B", t`Ань, бумага у тебя. А я где?`); c.line("A", t`В трубке.`); c.line("B", t`Вот и слушай.`); };
const palms = (b: B12, on: boolean) => draw(230, t`На косяке за решёткой две меловые ладони, большая и маленькая`, [
  rect(0, 0, 360, 230, C.enamel), ...hand(110, 170, 1.7, b.hand === "big" ? C.lamp : C.pale), ...hand(255, 170, 1, b.hand === "small" ? C.lamp : C.pale),
  ...(b.slid ? [circ(255, 112, 13, C.red, { stroke: C.paper, sw: 3 })] : []), ...[0, 60, 120, 180, 240, 300, 359].map((x) => line(x, 0, x, 230, C.dark, 3, { op: 0.6 })),
  ...(on ? [hit("hand:big", t`Большая ладонь`, 60, 60, 100, 150, b.hand === "big"), hit("hand:small", t`Маленькая ладонь`, 210, 90, 92, 120, b.hand === "small")] : []),
]);

export const s12: Scene<A12, B12> = {
  id: "s12", chapter: 4, title: t`Лифт на одного`, minutes: 7, water: (b) => (b.up ? 0 : b.inside ? 4 : 3),
  bg: (r) => `lift_${r}`,
  init: () => ({ A: { ch: -1, told: false }, B: { sent: false, back: false, inside: false, tried: false, hand: "", finger: -1, slid: false, up: false } }),
  start(c) { c.line("lida", t`Тут одному-то тесно. И пускают снизу, а я до кнопки не доковыляю.`); },
  goalA: (a, b) => (!b.sent ? t`Осмотреть шахту` : !a.told ? t`Найти, куда ведёт провод пуска` : t`Объяснить, куда нажать`),
  goalB: (b, l) => (!b.sent ? t`Отправить Лиду наверх` : !b.back ? t`Вернуть кабину` : !b.inside ? t`Войти и закрыть решётку` : !b.tried ? t`Дотянуться до пуска` : l.said("hand") ? t`Найти кнопку под ладонью` : t`Рассказать Ане про значки под крышкой`),
  zonesA: (_a, b) => [zone("scheme", t`Табличка подъёмника`, 21, 42, 17, 70), ...(b.sent ? [zone("wall", t`Вскрытая стена`, 88, 42, 15, 52)] : [])],
  zonesB: (b) => [zone("plate", t`Табличка и крышка поста`, 19, 30, 10, 24), ...(b.inside ? [zone("wall", t`Косяк за решёткой`, 7, 45, 12, 44)] : [zone("cab", t`Площадка`, 50, 60, 38, 50)]), zone("lever", t`Нижний пост, пуск`, 83, 48, 10, 46)],
  panelA(z, a, b) {
    if (z === "scheme") return [paper(t`Один человек.\nНижний пост: пуск.\nВерхний пост: возврат пустой кабины.`), text(t`Кабины давно нет. Видно, что от решётки до нижнего поста рукой не достать.`)];
    return [
      text(t`Штукатурку сбили, видно три кабельных канала. Каждый можно проследить до конца.`),
      draw(200, t`Три канала. Прослежен: ${a.ch < 0 ? t`ни один` : CH[a.ch].n}`, [rect(0, 0, 360, 200, "#33454a"), ...CH.flatMap((c, i) => [path(`M20 ${40 + i * 55}H150q30 0 40 ${[-6, 10, -8][i]}H300`, a.ch === i ? C.lamp : C.fog, a.ch === i ? 7 : 4), ...(a.ch === i ? glyph(c.s, 325, [34, 105, 142][i]) : [circ(325, [34, 105, 142][i], 4, C.fog)])])]),
      btns(CH.map((c, i) => btn(`chan:${i}`, c.n, a.ch === i)), t`Проследить`),
      ...(a.ch >= 0 ? [text(a.ch === 1 ? t`Клемма: ${look12.start}. Канал кончается у неподвижного косяка, за внутренней решёткой. Там закрашенная накладка, а поверх неё мелом обведена маленькая ладонь. Накладка ровно под средним пальцем.` : a.ch === 0 ? t`Клемма: ${look12.lamp}. Провод уходит вверх, к патрону под потолком.` : t`Клемма: ${look12.bell}. Провод уходит вниз, к чашке на стене.`), share(t`${CH[a.ch].n}, значок: ${look12[CH[a.ch].s]}`)] : []),
      btns([b.tried && !a.told && a.ch >= 0 && say("tell", t`«Мам, помнишь, ты мою руку мелом обвела?»`)]),
    ];
  },
  panelB(z, b, l) {
    if (z === "plate") return [paper(t`Один человек.\nНижний пост: пуск.\nВерхний пост: возврат пустой кабины.`), draw(110, t`Под крышкой: кружок с крестом, свет; точка в двух кольцах, пуск; полукруг с чёрточкой, звонок`, (["lamp", "start", "bell"] as const).flatMap((s, i) => [...glyph(s, 60 + i * 120, 40), txt(60 + i * 120, 92, [t`свет`, t`пуск`, t`звонок`][i], 18)])), share(t`Точка в двух кольцах: пуск. Кружок с крестом: свет. Полукруг: звонок`)];
    if (z === "cab") return [text(!b.sent ? t`Площадка узкая, на одного. Решётку закрывают изнутри, пуск снаружи.` : !b.back ? t`Кабина наверху. Слышно, как там стучат по двери спасатели.` : t`Пустая кабина снова внизу.`),
      btns([!b.sent && main("send", t`Отправить Лиду`), b.sent && !b.back && main("ret", t`Крикнуть: «Лида, возврат!»`), b.back && main("enter", t`Войти и закрыть решётку`)])];
    if (z === "lever") return b.inside ? [text(b.tried ? t`Не достать. Пальцы не доходят на две ладони.` : t`Пуск снаружи, за решёткой.`), btns([!b.tried && main("reach", t`Дотянуться через решётку`)])] : [text(t`Рукоятка пуска. Работает, только когда решётка закрыта.`)];
    if (!l.said("hand")) return [palms(b, false), text(t`На косяке мел. Сюда я её ладошку обводила, когда с экскурсией приходили.`)];
    return [
      palms(b, true), btns([btn("hand:big", t`Большая ладонь`, b.hand === "big"), btn("hand:small", t`Маленькая ладонь`, b.hand === "small")]),
      ...(b.hand ? [btns(FINGERS.map((f, i) => btn(`finger:${i}`, f, b.finger === i)), t`Надавить под пальцем`)] : []),
      btns([b.hand === "small" && b.finger === 2 && !b.slid && main("slide", t`Сдвинуть накладку`), b.slid && main("press", t`Нажать`)]),
    ];
  },
  actA(act, a, _b, c) {
    const [k, v] = act.split(":");
    if (k === "chan") { a.ch = +v; c.fx("click"); }
    if (k === "tell") {
      if (a.ch !== 1) return c.miss(t`Этот провод не туда. Спросите, какой значок у пуска: он под крышкой поста.`);
      a.told = true; c.speak(t`Мам, помнишь, ты мою руку мелом обвела?`, "hand"); c.line("B", t`Тут две. Твоя и моя.`); c.line("A", t`Моя. Под средним пальцем. Надави.`);
    }
  },
  actB(act, b, c) {
    const [k, v] = act.split(":");
    if (k === "send") { b.sent = true; c.fx("clank"); c.line("sys", t`Решётка, гул. Кабина ушла наверх, с ней Лида.`); }
    if (k === "ret") { b.back = true; c.fx("relay"); c.line("lida", t`Жму! Лови.`); }
    if (k === "enter") { b.inside = true; c.fx("clank"); c.show("lever"); }
    if (k === "reach") { b.tried = true; c.speak(t`Ань, я не дотянусь.`, "stuck"); c.line("A", t`Подожди. У меня тут стену разобрали.`); c.line("B", t`Сколько у тебя времени?`); c.line("A", t`У меня-то сколько угодно.`); }
    if (k === "hand") { b.hand = v as "big" | "small"; b.finger = -1; }
    if (k === "finger") {
      b.finger = +v; c.fx("thud");
      if (b.hand === "big") c.miss(t`Глухо. Это же моя ладонь.`); else if (v === "1" || v === "3") c.toast(t`Металл пружинит. Рядом.`); else if (v !== "2") c.miss(t`Глухо.`); else c.toast(t`Под краской шевельнулась накладка.`);
    }
    if (k === "slide") { b.slid = true; c.fx("click"); }
    if (k === "press") {
      b.up = true; c.fx("relay", "both"); c.fx("silence", "both"); c.line("sys", t`Подъёмник загудел. В трубке тишина. В руке у Ани всё та же вырезка.`);
      upTalk(c);
    }
  },
  done: (_a, b) => b.up,
  solve(a, b, _ca, cb) { Object.assign(a, { ch: 1, told: true }); Object.assign(b, { sent: true, back: true, inside: true, tried: true, hand: "small", finger: 2, slid: true, up: true }); cb.fx("relay", "both"); cb.line("sys", t`Под детской ладонью нашлась кнопка. Подъёмник загудел.`); upTalk(cb); },
  hints: (a, b) => [t`Кто может вернуть пустую кабину?`, t`Узнайте, как обозначен пуск, и проследите провод от клеммы.`, rest([b.sent, t`Вера: отправить Лиду.`], [b.back, t`Вера: попросить Лиду вернуть кабину.`], [b.inside, t`Вера: войти и закрыть решётку.`], [a.told, t`Аня: проследить средний канал, точка в двух кольцах, и сказать про ладонь.`], [b.up, t`Вера: маленькая ладонь, средний палец, сдвинуть накладку, нажать.`])],
  solution: t`Лида вернула пустую кабину. Провод пуска вёл к накладке под средним пальцем детской ладони.`,
};
