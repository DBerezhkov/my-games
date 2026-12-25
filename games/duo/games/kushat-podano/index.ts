import type { GameDef, Look } from "../../server/types.ts";
import { COVER, ICON } from "./art.ts";
import { s1, s2, s3 } from "./act1.ts";
import { s4, s5, s6 } from "./act2.ts";
import { s7, s8, s9 } from "./act3.ts";

const L: Look = { flags: {}, said: () => false, has: () => false };
/** Что вспомнит критик, если такая накладка была. */
const CRIT: [string, string][] = [["oak", "столетний дуб, улетающий на юг"], ["sign", "табличка «БУФЕТ», сошедшая с небес"], ["coco", "лошадь, стучащая в дверь"], ["balcony", "граф, штурмующий нарисованный балкон"], ["dagger", "кинжал, который согнулся от жалости"], ["semkiss", "поцелуй дворецкого"], ["horn", "автобус восемнадцатого века"], ["mother", "матушка графа, женщина-кузнец"], ["boo", "призрак, заблудившийся в декорациях"], ["ladyhat", "шляпа поверх парика"], ["half", "ночь, наступающая по частям"], ["love", "граф, который передумал никого не любить"], ["heart", "граф со здоровым сердцем и больной совестью"]];
const review = (g: string[]) => { const x = CRIT.filter(([k]) => g.includes(k)).slice(0, 3).map(([, t]) => t); return !g.length ? "Критик написал: «Безупречно. Даже подозрительно»." : `Критик написал: «Смелая режиссура. ${x.length ? `Особенно хороши ${x.join(", ")}` : "Запомнилось всё"}. Накладок: ${g.length}. Каждая, разумеется, задумана».`; };
const game: GameDef = {
  id: "kushat-podano", title: "Кушать подано", tagline: "Курьер принёс пиццу, а его вытолкнули на сцену играть графа. Один перед залом, вторая за кулисами.", minutes: "55-70", mood: "комедия", cover: COVER,
  roles: { A: { name: "Лёва", intro: "Вы курьер, которого приняли за графа. Стоите на сцене, видите декорации, партнёров и зал. Пьесу не читали." }, B: { name: "Тамара", intro: "Вы помощник режиссёра. У вас пьеса, верёвки, шумы и реквизит. Сцену от вас закрывает задник." } },
  voices: { iz: "Герцогиня", non: "Тётушка", sem: "Дворецкий", bar: "Барон", rok: "Рокотов", vad: "Вадим", hall: "Зал", lady: "Дама с папкой", tape: "Человек с рулеткой" },
  theme: { A: { bg: "#241016", panel: "#33161f", line: "#6a3040", acc: "#f0c04a", ink: "#fbeed2", btn: "#4e2430", paper: "#fbf0d2", paperInk: "#2a1620" }, B: { bg: "#121829", panel: "#1c2540", line: "#3b4a72", acc: "#ffd98a", ink: "#e8ecf6", btn: "#2a3658", paper: "#f3ead0", paperInk: "#22283a" } },
  chapters: ["Действие первое", "Действие второе", "Действие третье", "Поклоны"],
  items: { page: { t: "Страница с каблуком", d: "Последнее явление. Пустая, внизу «21:40, зал должен уходить. Р.»", svg: ICON.page }, key: { t: "Ключ от гардеробной", d: "На бирке буква Р.", svg: ICON.key }, plan: { t: "Чертёж магазина", d: "«Всё по 99». Согласовано: А. Рокотов.", svg: ICON.plan } },
  scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9], variants: 2,
  walk: (v) => ({
    vyhod: [["A", "open:non", "open:iz", "open:sem"], ["B", "open:stand", "open:poster"], ...(v ? [["A", "do:sem:kiss", "fix:0"], ["B", "beam:sem"], ["A", "open:sem"]] as ["A" | "B", ...string[]][] : []), ["A", "do:sem:hat", "open:non", "do:non:bow", "open:iz", "do:iz:kiss", "open:iz"], ["B", "open:stand", "flip:mother", "flip:glove"], ...(v ? [["A", "line:mother"], ["B", "beam:iz"], ["A", "fix:1", "open:iz"]] as ["A" | "B", ...string[]][] : []), ["A", "line:glove"]],
    verevki: [...[0, 1, 2, 3, 4].map((i): ["B", ...string[]] => ["B", `open:r${i}`, `tug:${i}`]), ["A", "open:moon", "open:me"], ["B", "open:stand", ...(v ? ["open:r0", "pull:0"] : [])], ...(v ? [["A", "fix:0"], ["B", "beam:sem", "open:r0", "pull:0"]] as ["A" | "B", ...string[]][] : []), ["B", "open:r1", "pull:1", "open:r2", "pull:2", "open:r3", "pull:3"], ["A", "open:me", "night"]],
    shumy: [["A", "open:me", "chu", "open:clock"], ["B", "open:stand", "open:sounds", "inst:gong", "n:2", "bang", "n:3", "n:4", "bang"], ["A", "open:me", "chu", "open:coach"], ["B", ...(v ? ["inst:horn", "bang"] : [])], ...(v ? [["A", "fix:1"], ["B", "beam:hall", "open:sounds"]] as ["A" | "B", ...string[]][] : []), ["B", "inst:coco", "n:3", "bang"], ["A", "open:me", "chu", "open:sky"], ["B", "inst:sheet", "n:2", "bang"]],
    yad: [["A", "open:dagger", "open:cups", "open:balcony"], ["B", "open:a1", "open:a3"], ["A", "open:me"], ...(v ? [["A", "die:balcony", "fix:1"], ["B", "beam:bar"], ["A", "open:me"]] as ["A" | "B", ...string[]][] : []), ["A", "die:poison"], ["B", "open:lever", "dark"]],
    shchel: [["A", "open:f1"], ["B", "open:p1", "ask:2", "open:p4", "ask:1"], ["A", "pull"]],
    antrakt: [["A", "open:shop", "open:tape", "hear:tape", "open:lady", "hear:lady"], ["B", "open:plan", "open:keys", "key:4", "key:7"], ["A", "open:shop", "grab"], ["B", "open:vad", "opt:vad"]],
    kladbishe: [["A", "open:d0", "open:d1", "open:d2", "open:d3", ...(v ? ["open:me", "boo", "fix:0"] : [])], ...(v ? [["B", "beam:bar"] as ["B", ...string[]]] : []), ["B", "open:stand", "open:t0", "rot:0", "rot:0", "open:t2", "rot:2", "rot:2", "open:t3", "rot:3", "open:t2", "swap:2", "open:t1", "swap:1", "open:t0", "swap:0", "open:t2", "swap:2", "open:t1", "swap:1"], ["A", "open:me", "boo"]],
    finale: [["A", "open:rok", "open:me", "fact:moon"], ["B", "open:table", "prop:page"], ["A", "say", "fact:shoes", "say"], ["B", "prop:key"], ["A", "fact:hic", "say", "fact:tape"], ["B", "prop:plan"], ["A", "say", `vote:${v ? "expose" : "leave"}`], ["B", "open:stand", `vote:${v ? "expose" : "leave"}`]],
    poklon: [["B", "open:rules"], ["A", "open:non", "open:iz", "bow:iz", "open:non", "undo", "bow:non", "open:sem", "bow:sem", "open:iz", "bow:iz", "open:bar", "bow:bar", "open:cur", "opt:call"], ["B", "open:gap", "go", "open:face", "line"]],
  }),
  outro: (f) => `${f.ending === "expose" ? "Рокотова назвали по имени, и зал решил, что это лучший ход сезона. Наутро следователь тоже оценил. Рокотов дал показания, а потом попросил автограф у Семёна Ильича: оказалось, никогда не брал." : "Рокотов ушёл через зал, и его проводили хлопками: думали, так надо. Чертёж он порвал сам. Весной прислал из Кинешмы открытку: ставит «Колобка» в детском саду, лиса хороша."}

Театр не закрыли. Дама с папкой берёт билеты в первый ряд, человек с рулеткой перемерил сцену и сколотил новый балкон, настоящий.

Лёва играет графа по вторникам. Тамара каждый вечер говорит со сцены одну реплику и ни разу больше её не забыла.

${review(f.gaffes ?? [])}`,
  pairs: [
    { title: "Пять верёвок", a: "Лёва видел, что качается, и не знал, что нужно по пьесе.", b: "Тамара знала пьесу, а видела пять одинаковых верёвок.", svgA: s2.bg("A", s2.init(1, {}), L), svgB: s2.bg("B", s2.init(1, {}), L) },
    { title: "Покойник видит всё", a: "Лёва лежал на полу и видел шесть пар обуви.", b: "Тамара видела шестерых людей, и все они стояли за ящиками. В обратном порядке.", svgA: s5.bg("A", s5.init(1, {}), L), svgB: s5.bg("B", s5.init(1, {}), L) },
  ],
};
export default game;
