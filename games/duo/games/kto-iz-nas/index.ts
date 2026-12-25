import type { GameDef } from "../../server/types.ts";
import type { Role } from "../../shared/view.ts";
import { cover, desk, s1, s3, s4, s5, storm } from "./art.ts";
import { ITEMS } from "./common.ts";
import { k1, k2, k3, k4, k5 } from "./scenes1.ts";
import { k10, k11, k6, k7, k8, k9 } from "./scenes2.ts";

const walk: GameDef["walk"] = (v) => {
  const W: Role = v % 2 ? "B" : "A", H: Role = v % 2 ? "A" : "B", slow = v >= 2;
  return {
    k1: [["A", "open:clock"], ["B", "open:clock", "open:book"], ["A", "open:candle", "feel"], ["B", "log:7"], ["A", "open:panel", "set:7", "go"]],
    k2: [["B", "open:book"], ["A", "open:b1", "tilt:0", "open:b2", "tilt:1", "open:b3", "tilt:2", "open:therm", "therm", "open:b2", "pour:1"], ["B", "open:stove", "needle:5", "fire"]],
    k3: [["A", "open:buffet"], ["B", "open:buffet", "open:book", "open:lock"], ["A", "open:shelf", "feel:0", "feel:1", "feel:2", "feel:3", "open:cal"], ["B", "d0:2", "d1:1", "d2:3", "try"], ["A", "open:buffet", "mug"]],
    k4: [["B", "open:who", "open:wall", "open:list"], ["A", "open:who", "open:scale", "w:5"], ["B", "gear:tul", "gear:ski", "gear:bag", "sign"]],
    k5: [["A", "open:chain", "open:print", "f:far", "f:near", "f:len", "f:frost"], ["B", "open:chain", "open:book", "who:3", "dir:1", "h:4", "sign"]],
    k6: [["A", "open:board", "pull:5", "pull:3", "open:head"], ["B", "open:grid", "open:book", "word:труба", "open:call", "ring:3", "call"]],
    k7: [["A", "open:log", "open:tapes"], ["B", "open:table"], ["A", "tape:3"], ["B", "open:books", "ill:4", "dx"]],
    k8: [["B", "open:book"], ["A", "open:vent", "open:lever", "air:B", "open:valves"], ["A", "open:lever", "air:A"], ["B", "open:gauges"], ["A", "open:valves", "shut:2", "shut:1", "shut:4", "shut:3"]],
    k9: [["A", "open:pocket", "tell"], ["B", "open:card", "tell", "open:door"], ["A", "open:door", `go:${W}`], ["B", `go:${W}`]],
    k10: [[H, "open:map", "open:memo", "open:reel", "rope:3"], [W, "open:r1", "feel:r1", ...(slow ? ["go:1"] : []), "open:r2", "feel:r2", "go:2"], [H, "rope:4"], [W, ...(slow ? ["open:fire", "go:fire"] : []), "open:self", "feel:wind", "go:left"], [H, "rope:2"], [W, "open:v1", "feel:v1", "open:v3", "feel:v3", "go:v3", "open:m1", "feel:m1", "go:m1"], [H, "rope:1"], [W, "open:self", "feel:wind", "go:back", "open:hut", "go:hut"]],
    k11: [["A", "open:clock", "t:7"], ["B", "open:clock", "t:7", "open:book", `w:${1 + (v % 3)}`], ["A", "open:book", `w:${1 + ((v + 1) % 3)}`]],
  };
};
const game: GameDef = {
  id: "kto-iz-nas", title: "Кто из нас", tagline: "Полярная станция, 1979 год. Вы смотрите на одно и то же и видите разное. Кому-то из двоих врут глаза.", minutes: "60-80", mood: "паранойя и холод",
  cover,
  theme: {
    A: { bg: "#10191f", panel: "#1b2930", line: "#48606a", acc: "#f0b04f", ink: "#ece4d0", btn: "#2a3c45", paper: "#e6dcc0", paperInk: "#26241d" },
    B: { bg: "#111a1f", panel: "#1d2b31", line: "#4c666c", acc: "#9fd0d8", ink: "#ece8dc", btn: "#2c4047", paper: "#e6dcc0", paperInk: "#26241d" },
  },
  voices: { lykov: "Лыков" },
  chapters: ["Проснулись", "Третий", "Кто из нас", "Труба"],
  roles: {
    A: { name: "Панин", intro: "Механик, 51 год. Моя половина станции: железо, запасы, генератор. От докторской её отделяет сетка, поставили от медведя. Видно всё, а руками не дотянуться. Говорите вслух, что видите: это может оказаться важнее, чем кажется." },
    B: { name: "Дёмина", intro: "Врач, 29 лет, первая зимовка. Моя половина станции: журналы, справочники, аптечка. Вторая за сеткой, у механика. Видно всё, а руками не дотянуться. Говорите вслух, что видите: это может оказаться важнее, чем кажется." },
  },
  items: ITEMS, scenes: [k1, k2, k3, k4, k5, k6, k7, k8, k9, k10, k11], variants: 4, walk,
  outro(f) {
    const w = f.walker === "A" ? "К трубе ходил Панин. Одной рукой нашёл трос, другой ничего не чувствовал. Дёмина держала конец и два часа не давала ему замолчать." : "К трубе ходила Дёмина. Первый раз в пургу и сразу одна. Панин держал трос и говорил без остановки, хотя за всю зимовку не сказал и половины этого.";
    const l = f.late ? "Лыков жив. Дорогу искали долго, и пальцы он обморозил. Два из них весной не гнулись, на гитаре он с тех пор играл хуже, а анекдотов рассказывал больше." : "Лыкова нашли быстро. Он отделался насморком и всю весну рассказывал, как спас станцию стуком.";
    return `${w}\n\n${l}\n\nВ журнале за 14 января две строки.\n«${f.wA ?? ""}» Панин\n«${f.wB ?? ""}» Дёмина\n\nПро угарный газ честно. В игре он меняет цифры и надписи, на самом деле так не бывает: от него болит голова, тошнит, путаются мысли, клонит в сон. У него нет ни цвета, ни запаха, и человек сам этого не замечает. Если дома есть печь, котёл или газовая колонка, поставьте датчик угарного газа. Если голова заболела сразу у всех, выходите на воздух и звоните 112.`;
  },
  pairs: [
    { title: "Который час", a: "Панин видел четыре часа.", b: "Дёмина видела семь. Права была свеча.", svgA: s1(4, true), svgB: s1(7, true) },
    { title: "Третья кружка", a: "Панин видел три кружки.", b: "Дёмина видела две.", svgA: s3("A", false), svgB: s3("B", false) },
    { title: "Человек у двери", a: "Панин видел вешалку.", b: "Дёмина видела человека, который не моргает.", svgA: s4("A", false), svgB: s4("B", false) },
    { title: "Следы", a: "Панин видел, что кто-то вошёл.", b: "Дёмина видела, что кто-то вышел.", svgA: s5("A"), svgB: s5("B") },
    { title: "На голосе", a: "Один шёл сквозь пургу.", b: "Второй держал трос и карту.", svgA: storm(0, "A", false), svgB: desk(1, "B") },
  ],
};
export default game;
