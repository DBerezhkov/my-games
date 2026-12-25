import type { GameDef } from "../../server/types.ts";
import { cover, cut, F, snd } from "./art.ts";
import { ITEMS, s1, s2, s3, s4, s5 } from "./scenes1.ts";
import { s10, s6, s7, s8, s9 } from "./scenes2.ts";

const times = (n: number, a: string) => Array.from({ length: n }, () => a), up = (i: number, n: number) => Array.from({ length: n }, (_, k) => `n${i}:${k + 1}`);
const walk = (v: number): ReturnType<GameDef["walk"]> => {
  const t = v & 1 ? "t:legend" : "t:name", o = v & 2 ? "o:none" : "o:call";
  return {
    s1: [["B", "open:scope", "run"], ["A", "open:screen", "f:1", "f:2"], ["B", "d:-10", "d:-1", "d:-1", "run", "close"], ["A", "close"]],
    s2: [["A", "open:screen", "f:0", "f:1", "f:2", "f:3"], ["B", "open:scope", "run", "w0:4", "w1:5", "w2:6", "w3:1", "run", "w0:1", "w1:2", "w2:3", "w3:4", "run", "close"], ["A", "close"]],
    s3: [["B", "open:scope", "run"], ["A", "open:screen", "f:1", "open:basket", "take", "open:strip", "look:sB", "ins:sB"], ["B", "run"], ["A", "look:sC", "out", "ins:sC"], ["B", "run", "close"], ["A", "close"]],
    s4: [["B", "open:deck", "run"], ["A", "open:screen", "f:2", "g:1", "g:2", "f:2", "f:5", "f:7"], ["B", "run", "d:-5", "d:-1", "d:-1", "run", "close"], ["A", "close"]],
    s5: [["A", "open:screen", "f:1", "f:2", ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `m:${i}`)], ["B", "open:scope", "open:shelf", "open:cards", "b:0", "h:-10", "pick", ...times(8, "h:-1"), "pick"], ["A", "p:6", "p:2", "close"], ["B", "close"]],
    s6: [["B", "open:scope"], ["A", "open:screen", "f:1", "f:2", "f:4"], ["B", "open:phone", ...up(0, 4), ...up(1, 2), ...up(3, 8), ...up(4, 7), "ring", "n3:9", "ring"], ["A", "f:0", "a:0", "a:2", "a:4", "close"], ["B", "close"]],
    s7: [["A", "open:screen", "z:1", "g:1", "z:3", "g:2"], ["B", "open:shelf", "open:deck", "run", "w0:1", "w0:2", "w0:3", "w1:1", "w1:2", "w2:1", "run", "w2:2", "run", "close"], ["A", "close"]],
    s8: [["B", "open:scope", "run"], ["A", "open:screen", "m:0", "m:4", "m:1", "m:2"], ["B", "run", "close"], ["A", "close"]],
    s9: [["A", "open:screen"], ["B", "open:hall", "n:1", "n:2", "call", "n:3", "n:4", "call", "open:speaker"], ["A", "p:3"], ["B", "show", "u:2", "show"], ["A", "p:5"], ["B", "u:4", "show"], ["A", "p:1"], ["B", "u:1", "show", "q:look", "q:bim"], ["A", "open:guest", "q:why", "q:film"]],
    s10: [["B", "open:deck", "run"], ["A", "open:screen", "f:2"], ["B", ...times(5, "d:1"), "run", v & 1 ? "s:ovation" : "s:heels"], ["A", v & 2 ? "l:empty" : "l:bow", t], ["B", t], ["A", o], ["B", o]],
  };
};
const game: GameDef = {
  id: "rassinkhron", title: "Рассинхрон", tagline: "У одного картинка, у другого звук. Вместе это фильм, в котором пропал не тот человек.", minutes: "70-90", mood: "ночное расследование, тихо и немного печально",
  cover, voices: { pav: "Павловна", orl: "Орлов", bim: "Бим", tape: "Лента" }, items: ITEMS,
  theme: {
    A: { bg: "#1d0f10", panel: "#2f1a1a", line: "#6b3f38", acc: "#f0b07a", ink: "#f4e6d8", btn: "#4a2826", paper: "#ece0c2", paperInk: "#26241d" },
    B: { bg: "#0f1e1a", panel: "#1a302a", line: "#446a5c", acc: "#ffc56a", ink: "#e2f2e9", btn: "#28483f", paper: "#ece0c2", paperInk: "#26241d" },
  },
  roles: {
    A: { name: "Ира", intro: "Монтажёр. Сидит в красном свете и видит всё: лица, руки, обрезки плёнки. Звука у неё нет." },
    B: { name: "Олег", intro: "Звукооператор в соседней комнате. Читает звук по дорожке и подписям: хлопки, шаги, слова. Картинки у него нет. Динамики для игры не нужны." },
  },
  chapters: ["Две бобины", "Помощница", "Весь фокус", "Синхрон"], scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], walk, variants: 4,
  outro(f) {
    const last = `Последний кадр: ${f.last === "empty" ? "пустой шкаф, дверца ещё качается" : "Рита кланяется рядом со шкафом"}. Последний звук: ${f.snd === "ovation" ? "овация, которая наконец досталась кому надо" : "каблуки, длинный и два коротких"}.`;
    const t = f.title === "legend"
      ? "В титрах всё как было: «Орландо входит и не выходит». В зале шептались, спорили, искали люк. В пятом ряду вахтёрша студии слушала, как хорошо они ошибаются. На коробке с копией Олег подписал внутри крышки: «Р. Ланская. Все трюки»."
      : "Титр поставили первым, до режиссёра: «Все трюки исполнила Рита Ланская». Зал сначала не понял. Потом, на поклоне Орландо, кто-то засмеялся и захлопал, и хлопали уже ей. Афишу Павловна забрала домой: имя на полоске бумаги, говорит, держится лучше прежнего.";
    const o = f.orl === "none"
      ? "Орлов прислал леща в газете и записку: «Ассистентке». Слово зачёркнуто, сверху «Рите». Она сказала, что лещ суховат, и доела до хвоста."
      : "Орлов пришёл с попугаем. В темноте, когда дверца шкафа закрылась, скрипучий голос на весь зал сказал: «Рита! Кто там? Рита!» Орлов весь сеанс сидел красный, а после подал ей пальто.";
    return `${last}\n\n${t}\n\n${o}`;
  },
  pairs: [
    { title: "Дубль два", a: "Хлопушка закрылась на 0:40.", b: "Хлопок стоял на 0:52.", svgA: cut(F.clap(true)), svgB: snd([0.25, 0.55, 0.85]) },
    { title: "Семь секунд", a: "Орландо кланялся, а кто-то в его плаще уходил.", b: "Каблуки по доскам, шорох ткани, каблуки дальше.", svgA: cut(F.leave()), svgB: snd([0.12, 0.3, 0.45, 0.6, 0.9]) },
    { title: "Рита", a: "Губы: улыбка, потом широко.", b: "Дырка в ленте длиной в одно имя.", svgA: cut(F.lips("smile")), svgB: snd([0.15, 0.85]) },
    { title: "Длинный, два коротких", a: "Следы на опилках.", b: "Шаги в коридоре.", svgA: cut(F.prints(), { guest: true }), svgB: snd([0.08, 0.36, 0.5, 0.64, 0.92], { lit: true }) },
  ],
};
export default game;
