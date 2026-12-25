import type { GameDef } from "../../server/types.ts";
import { cover, PIC, room, w1, w3, w9 } from "./art.ts";
import { s1, s2, s3, s4, s5 } from "./scenes1.ts";
import { s10, s6, s7, s8, s9 } from "./scenes2.ts";

const walk = (v: number): ReturnType<GameDef["walk"]> => {
  const sign = v & 1 ? "m:dots" : "m:dot", auth = v & 2 ? "g:stay" : "g:home";
  return {
    s1: [["A", "open:page", "fix"], ["B", "open:door", "pull"], ["A", "acc:hill:1", "acc:door:0"], ["B", "open:door", "take", "open:way", "push"], ["A", "acc:shelf:0"], ["B", "climb", "close"], ["A", "close"]],
    s2: [["B", "open:gate", "squeeze", "open:horse"], ["A", "open:page", "c:0", "c:1", "c:2"], ["B", "open:gate", "ride", "open:guard", "argue"], ["A", "c:p0"], ["B", "argue"], ["A", "c:p1"], ["B", "pass", "close"], ["A", "close"]],
    s3: [["B", "open:bench", "key", "open:door", "go"], ["A", "open:shelf", "open:page", "p:2", "p:1"], ["B", "open:door", "go", "open:dish"], ["A", "q:1"], ["B", "open:door", "go", "close"], ["A", "close"]],
    s4: [["B", "open:chain", "tear"], ["A", "open:page", "w:0", "w:3", "w:1", "w:2"], ["B", "tear"], ["B", "open:cart", "ride", "close"], ["A", "close"]],
    s5: [["B", "open:swamp", "go"], ["A", "open:shelf", "open:page", "w:0", "w:2"], ["B", "go"], ["A", "w:1", "w:3"], ["B", "open:oak"], ["A", "w:3", "w:2"], ["B", "go", "close"], ["A", "close"]],
    s6: [["A", "open:safe", "unlock"], ["B", "open:type", "w:0", "w:1"], ["A", "open:top", "take"], ["B", "w:1", "w:2", "w:2", "w:3"], ["A", "open:chair", "take", "open:safe", "unlock", "read", "close"], ["B", "close"]],
    s7: [["B", "open:smith", "open:widow", "open:inn", "open:boat", "open:mus"], ["A", "open:safe", "open:page", "q:boat", "q:inn"], ["B", "open:inn", "e:L", "e:T", "e:K", "ask", "close"], ["A", "close"]],
    s8: [["A", "open:press", "open:ink", "write"], ["B", "open:boat", "sail", "open:sheet", "g:1"], ["A", "open:page", "g:0", "g:1"], ["B", "g:0", "open:boat", "sail"], ["A", "open:ink", "write", "close"], ["B", "close"]],
    s9: [["B", "open:boat", "go"], ["A", "open:page", "x:not", "x:near", "x:alm"], ["B", "go"], ["A", "x:alm", "x:out", "x:morn"], ["B", "go"], ["A", "x:grd"], ["B", "go"]],
    s10: [["B", "open:house", `l:${v}`], ["A", "open:page", ...[0, 1, 2, 3].filter((i) => i !== v).map((i) => `w:${i}`), `w:${v}`, "set", auth], ["B", "open:inn", auth], ["A", sign], ["B", sign]],
  };
};
const game: GameDef = {
  id: "pravka", title: "Правка", tagline: "Один правит слова в рукописи, второй живёт внутри неё и не понимает, кто передвинул дверь.", minutes: "75-90", mood: "озорно, под конец грустно",
  cover, voices: { inn: "Трактирщик", smith: "Кузнец", widow: "Вдова", boat: "Лодочник", mus: "Музыкант" },
  items: { toy: { t: "Крепость с гвоздя", d: "Игрушечная, с флажком. Помещается в карман шинели.", svg: PIC.toy }, key: { t: "Ключ", d: "Обыкновенный. Зато написан без ошибок.", svg: PIC.key } },
  theme: {
    A: { bg: "#141a2b", panel: "#1f2740", line: "#46527a", acc: "#f0c56a", ink: "#f1ead8", btn: "#303b60", paper: "#f6edd6", paperInk: "#26241d" },
    B: { bg: "#241c14", panel: "#35291c", line: "#7a6544", acc: "#eba775", ink: "#f3e8cd", btn: "#4c3b26", paper: "#f6edd6", paperInk: "#26241d" },
  },
  roles: {
    A: { name: "Дарья", intro: "Редактор. Ночь, рукопись без последней главы, сдавать утром. Видит только текст: может переставить слово, запятую или точку, но не дописать своё. Что из этого вышло, узнаёт по телефону." },
    B: { name: "Сухарев", intro: "Капитан и герой романа. Видит мир, каким его сделали слова, ходит по нему и трогает всё руками. Самих слов не видит." },
  },
  chapters: ["Опечатка", "Дорога к башне", "Лист в машинке", "Последняя страница"], scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], walk, variants: 4,
  outro(f) {
    const last = `${f.last ?? "Наконец Сухарев был дома"}${f.sign === "dots" ? "..." : "."}`;
    const s = f.sign === "dots"
      ? "Книга вышла с многоточием. Критики спорят, что автор имел в виду. Телефон в редакции теперь звонит около полуночи. Капитан рассказывает, что посадил у крыльца яблоню, и просит не трогать слово «яблоня»: оно ему нравится как есть."
      : "Книга вышла с точкой. Трубка с тех пор молчит, гудок в ней самый обыкновенный. Утром на подоконнике Дарья нашла игрушечную крепость с флажком. Она стоит у лампы, и правки лучше делать, когда её видно.";
    const a = f.author === "stay"
      ? "Полозов остался в трактире. Раз в месяц в редакцию приходит конверт с чернильным пятном, а в нём новая глава, законченная. И отдельно письмо жене. Она отвечает, что суп он всё равно пропустил."
      : "Полозов вернулся в понедельник. Съел суп, попросил прощения и сел писать про вдову, у которой муж просто долго не шёл. Говорит «кладу». Почти всегда.";
    return `«${last}»\n\n${s}\n\n${a}`;
  },
  pairs: [
    { title: "На двери висел замок", a: "На странице это была одна чёрточка над буквой.", b: "Капитан снял крепость с гвоздя и положил в карман.", svgA: room(), svgB: w1({ side: "R", door: "castle", hill: "castle" }) },
    { title: "Медведь спал у двери", a: "Дарья передвинула точку на три слова влево.", b: "Медведь переехал к очагу и не проснулся.", svgA: room({ cat: "desk" }), svgB: w3(1, 1, false) },
    { title: "Пять слов", a: "Дарья вычеркнула пять слов и ни одного не дописала.", b: "Капитан успел к лодке.", svgA: room({ ink: "full", dawn: true }), svgB: w9({ run: true, first: true, hull: "leak", guard: true, lie: false, storm: "swell", friends: true, loyal: true }) },
  ],
};
export default game;
