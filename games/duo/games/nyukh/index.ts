import type { GameDef, Look } from "../../server/types.ts";
import type { Role } from "../../shared/view.ts";
import { COVER, ICON } from "./art.ts";
import { s1, s2, s3 } from "./ch1.ts";
import { s4, s5, s6 } from "./ch2.ts";
import { exits, s7, s8 } from "./ch3.ts";
import { s9, s10 } from "./ch4.ts";
const L: Look = { flags: {}, said: () => false, has: () => false };
const game: GameDef = {
  id: "nyukh", title: "Нюх", tagline: "Дед ушёл из дома и не взял телефон. Одна умеет читать, другой умеет нюхать.", minutes: "60-75", mood: "тёплое семейное", cover: COVER,
  roles: { A: { name: "Катя", intro: "Вам двенадцать. Вы читаете, открываете двери, говорите с соседями. Запахов не чувствуете." }, B: { name: "Компот", intro: "Вы пёс. Видите запахи, пролезаете под забор и копаете. Буквы для вас каракули, люди говорят «бу-бу-бу, гулять»." } },
  voices: { zina: "Баба Зина", galya: "Галя из магазина", mama: "Мама", ded: "Дед Егор" },
  theme: { A: { bg: "#211a14", panel: "#2e241b", line: "#5a4632", acc: "#f0b04a", ink: "#f3e9d2", btn: "#45362a", paper: "#e6d9b8", paperInk: "#33241c" }, B: { bg: "#161a24", panel: "#1f2533", line: "#3f4a63", acc: "#7fe0cf", ink: "#e6ebf2", btn: "#2e374b", paper: "#cfd2c2", paperInk: "#22283a" } },
  chapters: ["Сапоги ушли", "Дед был везде", "Мамина дорога", "Пап, я нашлась"],
  items: { jacket: { t: "Дедова куртка", d: "Снята с пугала. Пахнет дёгтем, говорит Компот.", svg: ICON.jacket }, key: { t: "Ключ от сторожки", d: "Мокрый: его принёс Компот.", svg: ICON.key }, toffee: { t: "Ириска «Кис-кис»", d: "Дед раскладывал их вдоль тропы.", svg: ICON.toffee } },
  scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10],
  variants: 2,
  walk: (v) => ({
    sled: [["B", "open:nose", "open:gate", "open:hole", "open:barn"], ["A", "open:shelf", "smell:tar", "smell:mint", "open:note"], ["B", "open:nose", "nose:tar", "nose:smoke", "go", "nose:smoke", "nose:mint", "go"]],
    chert: [["B", "open:bench", "open:gate", "open:swing", "open:bowl", "opt:bowl", "open:stool"], ["A", "open:bench", "open:gate", "open:stool", "open:swing", "roof:1", "wind:1", "wind:2", "ded:1", "ded:2", "ded:3", "check", "ded:4", "check"]],
    gus: [["B", "open:barrel", "go:barrel"], ["A", "open:door", "noise:door"], ["B", "open:barrow", "go:barrow", "open:scare", "go:scare"], ["A", "open:pail", "noise:pail"], ["B", "open:glass", "go:glass", "open:bush", "go:bush", "open:hole", "go:hole"]],
    ploshad: [["B", "open:shop", ...(v ? ["steal"] : []), "open:stop", "open:bridge"], ["A", "open:shop", "ask:when", "ask:what", "open:stop", "open:bridge", "open:pad", "hshop:1", "hshop:2", "hshop:3", "hshop:4", "hstop:1", "hstop:2", "hbridge:1", "sum"]],
    kluch: [["A", "open:door", "open:sill", "look:geran", "lift:geran"], ["B", "open:sill"], ["A", "look:cact", "lift:cact"], ["B", "open:porch", "dig:2", "dig:4"], ["A", "open:door", "unlock"]],
    zhurnal: [["A", "open:log"], ["B", "open:log", "open:floor", "floor"], ["A", "row:3", "row:4"], ["B", "open:phone"], ["A", "open:phone", "key:1", "key:9", "key:8", "key:9", "call"]],
    doroga: [["A", "open:phone"], ["B", "open:p0", "open:p1", "open:p2"], ["A", "open:p0", "path:0"], ["B", "open:p0"], ["A", "open:p1", "path:1"], ["B", "open:p0"], ["A", "open:p0", "path:0"]],
    truby: [["A", "open:plan"], ...["car", "draw", "med", "fire", "T"].map((n, i): [Role, ...string[]] => { const at = ["S", "car", "draw", "med", "fire"][i]; return ["B", `open:x${exits(at).findIndex((e) => e.to === n)}`, `go:${n}`]; }), ["A", "open:gate", "push"]],
    vorota: [["B", "open:ded"], ["A", "open:ded", "say:year", "say:who", "say:lena"], ["B", "near"], ["A", "say:coat"], ["B", "near"], ["A", "say:sit"], ["B", "near"], ["A", "say:sit"], ["B", "head"], ["A", `how:${v ? "found" : "truth"}`], ["B", "open:way", `walk:${v ? "ahead" : "near"}`]],
    kuhnya: [["A", "open:table"], ["B", "open:win", "open:stove", "open:shelf", "open:hang", "open:door", "opt:boot"], ["A", ...Object.entries({ win: 1, stove: 2, shelf: 3, hang: 4, door: 5 }).flatMap(([k, n]) => [`open:${k}`, ...Array.from({ length: n }, (_, i) => `n${k}:${i + 1}`)]), "open:table", "hang"]],
  }),
  outro: (f) => `${f.how === "found" ? "У ворот Катя сказала «Пап, я нашлась». На кухне дед называет её то Леной, то Катей, и она откликается на оба имени. Мама однажды спросила, не обидно ли. «Нет, - сказала Катя. - Меня просто два раза нашли»." : "У ворот Катя сказала деду правду. Каждое утро он читает у окна первый листок, потом идёт в комнату посмотреть на взрослую Лену. Иногда удивляется. Ни разу не расстроился."}\n\n${f.walk === "ahead" ? "Компот теперь ходит на прогулку первым и на каждой развилке оглядывается, все ли на месте." : "Компот теперь ходит у деда под рукой. Если рука пропадает, он останавливается и ждёт."}\n\nКуртку пугалу купили другую. Генерал её охраняет.${f.sausage ? " За сосиску Катя расплатилась." : ""}`,
  pairs: [
    { title: "Двор", a: "Катя видела полку, листок на двери и качели.", b: "Компот видел три нити: к калитке, под навес и к сараю.", svgA: s1.bg("A", s1.init(1, {}), L), svgB: s1.bg("B", s1.init(1, {}), L) },
    { title: "Первая развилка", a: "Катя видела три одинаковых вывороченных пня.", b: "Компот видел петуха, дракона и бабку в платке. Мама в шесть лет видела то же самое.", svgA: s7.bg("A", s7.init(1, {}), L), svgB: s7.bg("B", s7.init(1, {}), L) },
    { title: "Лавка у ворот", a: "Катя видела вежливую улыбку, одинаковую на любые слова.", b: "Компот видел колючки страха и как они тают.", svgB: s9.bg("B", s9.init(1, {}), L) },
  ],
};
export default game;
