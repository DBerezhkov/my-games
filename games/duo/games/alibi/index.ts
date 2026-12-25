import type { GameDef } from "../../server/types.ts";
import { cover, pairArt } from "./art.ts";
import { ITEMS } from "./items.ts";
import { s1, s2, s3, s4, s5, s6 } from "./scenes1.ts";
import { s10a, s10b, s11, s7, s8, s9 } from "./scenes2.ts";

type Steps = ReturnType<GameDef["walk"]>;
/** Рябов уходит после каждого ответа, поэтому перед ответом его открывают заново. */
const ask = (st: Steps[string]): Steps[string] => st.map(([r, ...a]) => [r, ...a.filter((x) => x !== "open:ry").flatMap((x) => (/^(a:|wait)/.test(x) ? ["open:ry", x] : [x]))]);
const walk = (v: number): Steps => {
  const signA = !!(v & 1), signB = !!(v & 2), lie = !!(v & 4), told = !lie;
  const rescue: Steps[string] = signA
    ? [["A", "open:table", "p:3"], ["B", "open:papers", "p:door"], ["A", "p:0"], ["B", "p:photo"], ["A", "p:1"], ["B", "p:prot"], ["B", "p:boat"], ["A", "p:2"]]
    : [["B", "open:papers", "p:0"], ["A", "open:table", "p:photo", "p:prot"], ["B", "p:1"], ["B", "p:2"], ["A", "p:boat"]];
  return {
    s1: ask([["A", "open:pipe", "knock"], ["B", "open:pipe", "reply", "open:coat"], ["A", "open:coat", "open:ry", "a:il"], ["B", "open:ry", "a:os"], ["A", "a:nav"], ["B", "a:gull"], ["A", "a:mar"], ["B", "a:sep"], ["A", "a:sep"], ["B", "a:sep", "close"]]),
    s2: ask([["A", "open:board"], ["B", "open:folder", "open:shelf"], ["A", "open:ry", "a:kino"], ["B", "open:ry", "a:kino"], ["A", "a:pier"], ["B", "a:pier"], ["A", "open:ry", "wait", "open:table"], ["B", "open:ry", "a:hat"], ["A", "open:ry", "a:hat", "close"]]),
    s3: ask([["A", "open:table"], ["B", "open:shelf"], ["A", "open:ry", "a:s"], ["B", "open:ry", "a:mark"], ["A", "a:gull"], ["B", "a:after"], ["A", "open:window"], ["B", "open:coat"], ["A", "open:ry", "a:gull"], ["B", "open:ry", "a:gull", "close"]]),
    s4: [["A", "open:board"], ["B", "open:shelf"], ["A", "open:door", "ready"], ["B", "open:door", "ready", "open:lift", "send:bone", "send:salve", "open:door"], ["A", "open:lift", "send:key", "send:brush", "send:torch", "open:door", "ready"], ["B", "ready", "close"], ["A", "close"]],
    s5: ask([["A", "open:table", "open:board"], ["B", "open:shelf"], ["A", "open:ry", "a:post"], ["B", "open:ry", "a:gram"], ["A", "a:school"], ["B", "a:gram"], ["A", "a:watch"], ["B", "open:ry", "a:b2", "close"]]),
    s6: [["A", "open:ry", "talk", "talk", "talk", "open:table"], ["B", "open:folder", "open:envelope", "open"], ["A", "p:2"], ["B", "d:jew"], ["A", "p:3"], ["B", "d:jew", "close"], ["A", "close"]],
    s7: [["B", "open:coat", "open:sheet"], ["A", "open:window", "open:ry", "t:right", "t:tea"], ["B", "open:board", "n:light", "n:water"], ["A", "t:waves"], ["B", "n:pier"], ["A", "t:gran"], ["B", "n:fish", "n:land", "open:phone", "call", "close"], ["A", "close"]],
    s8: [["A", "open:table", "take:tin", "take:specs", "open:lift", "send:tin", "send:specs"], ["B", "open:scale", "weigh:specs", "norm:75", "weigh:tin", "norm:150", "norm:190"], ["A", "open:piano", "sugar:12"], ["B", "open:lift", "send:tin", "send:specs"], ["A", "open:table", "put:tin", "put:specs", "close"], ["B", "close"]],
    s9: [["A", "open:table"], ["B", "open:papers"], ["B", "open:coat"], ["A", "m:1", "check", "m:3", "check", "open:coat"], ["B", "open:papers", "m:0", "m:4", "check"], ["A", "open:ry", signA ? "sign" : "no"], ["B", "open:ry", signB ? "sign" : "no"]],
    s10a: [["A", "open:board"], ["B", "open:shelf"], ["A", "open:ry", "a:2100"], ["B", "open:papers", "a:2100", "a:2105"], ["A", "a:2100"], ["A", "a:w"], ["B", "a:y"], ["B", "a:rom"], ["A", "a:val", "close"], ["B", "close"]],
    s10b: [...rescue, ["A", "close"], ["B", "close"]],
    s11: [["A", "open:fake", "sugar"], ["B", "open:insp", "give:necklace"], ...(told && !signA ? [["A", "open:mate", "opt:tell"]] as Steps[string] : []), ...(told && !signB ? [["B", "open:mate", "opt:tell"]] as Steps[string] : []), ["A", "open:insp", lie ? "a:lie" : "a:true"], ["B", "open:insp", lie ? "a:lie" : "a:true"]],
  };
};
const base = { line: "#43585c", ink: "#f2e8cf", paper: "#ead9b0", paperInk: "#1d1a14" };
const game: GameDef = {
  id: "alibi", title: "Алиби на двоих", tagline: "Двух подозреваемых посадили за соседние стены. Врать придётся одинаково.", minutes: "60-75", mood: "ироничный детектив",
  cover, voices: { R: "Рябов", T: "Рябова", D: "Директор" }, items: ITEMS,
  theme: { A: { ...base, bg: "#0f1d1f", panel: "#17302f", acc: "#e3b45c", btn: "#24484a" }, B: { ...base, bg: "#1d1213", panel: "#33201d", line: "#6b4a41", acc: "#efb06a", btn: "#4d2f29" } },
  roles: {
    A: { name: "Марк", intro: "Пианист гостиницы. Длинный, вежливый, боится чаек. Сидит в бильярдной: доска объявлений, снимки и всё, что Рябов выболтает лично ему." },
    B: { name: "Соня", intro: "Портье и будущий штурман. Сидит в кабинете директора: журналы, описи и папка Рябова, которую он вечно забывает на столе." },
  },
  chapters: ["Батарея", "Корзина", "Чай с сахаром", "Первый катер"],
  scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10a, s10b, s11],
  follow: (id, f) => (id === "s9" ? (f.signA || f.signB ? "s10b" : "s10a") : id === "s10a" ? "s11" : undefined),
  walk, variants: 8,
  outro(f) {
    const t = f.ending === "true"
      ? "Адмирал числится свидетелем по делу о колье. Свидетеля положено кормить, поэтому директор раз в неделю сам носит ему кости на северный мыс и каждый раз остаётся на чай. Тётя Зина говорит, что из двух старых ворчунов пёс приятнее."
      : "В протоколе навсегда остался граммофон, который гавкает и вздыхает. Адмирал живёт у тёти Зины под фамилией Граммофонов. Директор до сих пор спрашивает, не видел ли кто его пса. Вся гостиница отвечает одинаково, слово в слово. Научились.";
    const s = f.signA && f.signB ? "Бумаги, которые вы подписали друг на друга, Рябова вернула обоим. Марк сложил из своей кораблик. Соня поправила: таким курсом он сядет на мель. Больше об этом не говорили, но кораблик стоит на рояле."
      : f.signA ? "Свою подпись Марк съел прямо в вестибюле, запивая чаем Жорки. Соня смеялась до слёз. Простила на второй странице. С тех пор он ничего не подписывает, даже открытки."
      : f.signB ? "Соня порвала бумагу на четыре части и три дня носила Марку завтраки. На четвёртый он признался, что не обижался ни минуты, но завтраки были хорошие."
      : "Рябова спросила, как это вы оба отказались подписывать, не сговариваясь. Вы ответили, что стены в гостинице капитальные.";
    const k = f.ending === "true" ? "" : f.toldA && f.toldB ? "\n\nДруг другу вы рассказали всё ещё той ночью." : !f.toldA && !f.toldB ? "\n\nПо дороге на мыс Соня спросила наконец, кто был в корзине. А Марк спросил, чей это дом. Ответ на оба вопроса вышел навстречу и вздохнул." : f.toldA ? "\n\nЧей был дом, Марк узнал только весной, когда тётя Зина позвала его чинить пианино." : "\n\nКто был в корзине, Соня узнала через неделю. Он сидел у тёти на её любимом кресле.";
    return `${s}\n\n${t}${k}\n\nПункт четырнадцать про романы между служащими директор вычеркнул сам. Сказал, что ему надоело притворяться слепым.`;
  },
  pairs: [
    { title: "Одна батарея", a: "Бильярдная: доска объявлений, снимки на сукне, Рябов с карандашом.", b: "Кабинет директора: журналы, описи и забытая папка.", svgA: pairArt.billiard(), svgB: pairArt.office() },
    { title: "Одна корзина", a: "Марк с самого начала знал, кто в ней сидит. И не знал, куда её несёт.", b: "Соня знала, чей это дом. И боялась спросить, что внутри дышит.", svgA: pairArt.basketDog, svgB: pairArt.house },
  ],
};
export default game;
