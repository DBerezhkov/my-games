import type { GameDef, Look } from "../../server/types.ts";
import { COVER, ICON } from "./art.ts";
import { s1, s2, s3 } from "./ch1.ts";
import { s4, s5 } from "./ch2.ts";
import { s6, s7 } from "./ch3.ts";
import { s8, s9, s10 } from "./ch4.ts";

const L: Look = { flags: {}, said: () => false, has: () => false };
const game: GameDef = {
  id: "tridcat-mm", title: "Тридцать миллиметров", tagline: "Брат чихнул и стал ростом с напёрсток. Сестра видит весь стол, он видит каждую царапину, и говорят они про одно и то же.", minutes: "60-75", mood: "уютная сказка", cover: COVER,
  roles: { A: { name: "Майя", intro: "Вам пятнадцать, вы обычного роста. Видите всю мастерскую и двигаете вещи, а мелочей не различаете." }, B: { name: "Гриша", intro: "Вам одиннадцать, и вы ростом с напёрсток. Читаете гравировку и ходите внутри механизмов, но не всегда понимаете, возле чего стоите." } },
  voices: { ars: "Арсений Павлович" },
  theme: { A: { bg: "#0f2f35", panel: "#17424a", line: "#3f7a7c", acc: "#ffcf70", ink: "#fdf3dc", btn: "#225a62", paper: "#f6ebcd", paperInk: "#2a2016" }, B: { bg: "#2e1c10", panel: "#432a18", line: "#7a5230", acc: "#8fe0d2", ink: "#fdf0da", btn: "#5a3a22", paper: "#f6ebcd", paperInk: "#2a2016" } },
  chapters: ["Не чихать", "Ключ у часов в кармане", "Наоборот", "Полночь"],
  items: { tube: { t: "Слуховая трубка", d: "Без неё того, кто ростом с напёрсток, не слышно.", svg: ICON.tube }, key: { t: "Ключ от башни", d: "И запаянная табакерка: «Обратный. На крайний случай».", svg: ICON.key } },
  scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], variants: 2,
  walk: (v) => ({
    gde: [["B", "open:lake", "feel:lake", "open:pole", "feel:pole"], ["A", "open:pillow", "lens:pillow", "open:vest", "lens:vest"]],
    girki: [["A", "open:book"], ["B", "open:w0", "open:w2", "open:w4"], ["A", "open:row", "w:0", "w:2", "open:pend", "swing", "open:row", "w:0", "w:4", "open:pend", "swing"]],
    mosty: [["B", "open:rose", "met:rose", "open:sun", "met:sun", "open:anchor", "met:anchor"], ["A", "open:cup", "open:things", "open:sun", "put:sun:pencil", "open:things", "fish", "open:sun", "put:sun:knife", "back:sun", "put:sun:ruler", "open:anchor", "put:anchor:knife", "open:rose", "put:rose:lath"], ["B", "open:box", "go"]],
    shkatulka: [["A", "open:tape", "open:box", "play"], ["B", "open:drum", "open:g12", "open:g6", "pull:6"], ["A", "play"], ["B", "open:g8", "pull:8"], ["A", "open:spare", "give:1", "give:3"]],
    ciferblat: [["A", "open:list", "open:watch"], ["B", ...Array.from({ length: 11 }, () => ["open:left", "go:1"]).flat()], ["A", "open:bag", "word:ЯАМТНИК", "word:маятник"]],
    yashiki: [["A", "open:hole", "look:-1", "look:1"], ["B", "open:com", "turn", "open:wall", "turn", "open:com", "dr:7"], ["A", "up"], ["B", "dr:4"]],
    strelki: [["B", "open:watch", "open:big", "big:1", "big:1", "big:1", "open:small", "small:1", "small:1", "small:1", "small:1", "small:1"], ["A", "open:dial", "wipe", "open:latch", "latch"], ["B", "open:brake", "ring"]],
    stranicy: [["A", "open:leaf", "open:fish", "open:key", "open:drop", "open:star"], ["B", "open:leaf", "open:fish", "open:key", "open:desk", "put:leaf", "clear", "put:key", "put:star", "put:leaf", "put:drop", "put:fish", "check"]],
    vint: [["A", "open:top", "open:shaft", "met", "low", "open:ars", "opt:ars"], ["B", "open:row0", "sel:3", "scr:3"], ["A", "open:top", "free"], ["B", "open:row1", "sel:8", "scr:8", "open:chain", "wind"], ["A", "open:pen", "push"]],
    shchepotka: [["A", "open:bag", "saw", "open:let", "open:me", "tell"], ["B", "open:queue", "saw", "open:shop", "open:me", "tell"], ["A", "open:n0", "tug:0", "open:n1", "tug:1", "open:n2", "tug:2", "open:n3", "tug:3"], ["B", "open:me", "open:kuku"], ["A", "open:n2", "hook:2", "open:n0", "hook:0", "open:n3", "hook:3"], ["B", "chime"], ["A", "open:val", "unhook", "open:n2", "hook:2", "open:n3", "hook:3", "open:n0", "hook:0"], ["B", "chime", "open:me", `vote:${v ? "stay" : "home"}`], ["A", "open:me", `vote:${v ? "stay" : "home"}`]],
  }),
  outro: (f) => `${f.ending === "stay" ? "Арсений Павлович остался при башне. По пятницам Гриша поднимает на карниз корзинку: письма, мармелад, разрезанный на шестнадцать частей, и новости. Ответы приходят на обороте почтовых марок, и Майя читает их брату вслух: лупа теперь всегда у неё в кармане.\n\nТабакерка стоит на полке. В первый снег крышка открылась сама. То есть, конечно, не сама: он соскучился." : "Арсений Павлович вернулся. Утром очередь стояла до фонтана. Он сидит в кресле, пьёт из большой кружки и говорит: «Левее. Теперь дыши». Держит Майя. Гриша отвечает за всё, что мельче горошины, и за пироги.\n\nИногда у мастера падает отвёртка. Кто ближе, тот поднимает, и никто не делает вид, что не заметил."}\n\nЭлектрические часы вернули на склад. Башня спешит на полминуты, и весь город живёт на полминуты раньше.\n\nНа двери мастерской осталась одна записка: «Не чихать».`,
  pairs: [
    { title: "Где ты?", a: "Майя видела стол, на котором лежат четыре красные вещи.", b: "Гриша видел красное поле, серебряное озеро и столб до неба.", svgA: s1.bg("A", s1.init(1, {}), L), svgB: s1.bg("B", s1.init(1, {}), L) },
    { title: "Дом за циферблатом", a: "Майя, маленькая, видела, как дрожит каждая линия, и не могла прочитать ни слова.", b: "Гриша, большой, читал слова и не видел дрожи.", svgA: s8.bg("A", s8.init(1, {}), L), svgB: s8.bg("B", s8.init(1, {}), L) },
  ],
};
export default game;
