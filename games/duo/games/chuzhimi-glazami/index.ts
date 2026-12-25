import type { GameDef } from "../../server/types.ts";
import { cover, s10view, s1view, s3arch, s3ward, s4arch, s4ward, s9view } from "./art.ts";
import { ITEMS } from "./common.ts";
import { c1, c2, c3, c4, c5 } from "./scenes1.ts";
import { c10, c6, c7, c8, c9 } from "./scenes2.ts";
import { screen } from "./art.ts";

const rep = (n: number, a: string) => Array.from({ length: n }, () => a);
const walk: GameDef["walk"] = (v) => {
  const e = v % 2 ? "keep" : "cut";
  return {
    c1: [["B", "open:h_right", "wave:1"], ["A", "open:h_left", "wave:0", "open:e_sign"], ["B", "open:e_sign", "open:h_left", "up:0:3", "open:h_btn", "press"], ["A", "open:h_right", "up:1:2", "open:h_btn", "press"]],
    c2: [["B", "open:e_poster", "open:e_tray"], ["A", "open:e_door", "open:e_vials", "open:h_tray", "fuse:2", "open:h_box", "put"], ["B", "open:h_shelf", "vial:1", "open:h_cont", "wipe", "open:h_lever", "lever"]],
    c3: [["A", "open:h_head", "look:2"], ["B", "open:e_disk", "open:h_head", "look:0", "open:h_curt", "draw"], ["A", "open:e_wall", "open:h_disk", ...rep(3, "fwd"), "push", ...rep(5, "fwd"), "push", ...rep(3, "back"), "push"]],
    c4: [["B", "open:e_c12", "open:h_hands", "up:left"], ["A", "open:e_mirror", "open:h_drawers", "dr:21", "dr:12", "open:h_lift", "send"], ["B", "open:h_lift", "take"]],
    c5: [["A", "open:h_head", "look:0"], ["B", "open:e_plan", "open:h_head", "look:0"], ["A", "open:e_plan", "open:h_head", "look:1"], ["B", "open:e_here"], ["A", "open:h_path", "go:u", "go:u", "go:r", "go:d", "go:r", "go:r", "go:u", "open:h_wall", "find"], ["A", "open:h_head", "look:0"], ["B", "open:h_head", "look:1"], ["A", "open:e_here"], ["B", "open:h_path", "go:l", "go:u", "go:u", "go:l", "go:d", "go:l", "go:u", "open:h_wall", "find"]],
    c6: [["B", "open:e_order", "open:e_break"], ["A", "open:h_break", "off:1", "open:e_wires"], ["B", "open:h_fruit", "hold:dots"], ["A", "open:e_held"], ["B", "hold:stripes", "hold:zig", "open:h_wires", "cut:3", "cut:1", "cut:4"]],
    c7: [["A", "open:e_door", "open:h_draw", "dr:26"], ["B", "open:e_card", "open:h_ask", v >= 2 ? "ask:1" : "ask:2"], ["A", "slot", "open:h_tell", "tell"], ["B", "open:h_plate"], ["A", "open:h_mem"], ["B", "open:h_keys", "word:свет"]],
    c8: [["A", "open:e_wave", "open:e_aim"], ["B", "open:e_wave", "open:e_aim"], ["A", "open:h_k1", ...rep(3, "n:1"), "open:h_k2", ...rep(3, "h:1")], ["B", "open:h_k1", ...rep(2, "n:-1"), "open:h_k2", ...rep(2, "h:-1")]],
    c9: [["B", "open:h_walk", ...rep(3, "walk:1")], ["A", "open:e_self", "open:h_helm", "clip:1", "clip:3", "clip:0", "clip:2", "open:h_walk", ...rep(3, "walk:1")], ["B", "open:h_helm", "clip:2", "clip:0", "clip:3", "clip:1"]],
    c10: [["A", "open:h_hand", "hold", "open:h_sw"], ["B", "open:h_hand", "hold", "open:h_sw", `pick:${e}`], ["A", `pick:${e}`]],
  };
};
const none = { side: 0, n: 0, wave: false }, T1 = ["ГЛЕБ: ЛЕВАЯ РУКА", "3 ПАЛЬЦА"], T2 = ["НИНА: ПРАВАЯ РУКА", "2 ПАЛЬЦА"];
const both = (a: string, b: string, sat = 0) => ({ svgA: screen("A", a, [], "", sat), svgB: screen("B", b, [], "") });
const game: GameDef = {
  id: "chuzhimi-glazami", title: "Чужими глазами", tagline: "Вы проснулись и видите комнату напарника. А он вашу. Руки при этом у каждого свои.", minutes: "70-90", mood: "тревожно, потом нежно", cover,
  theme: {
    A: { bg: "#0d1115", panel: "#1c2126", line: "#5b4650", acc: "#e7a3ae", ink: "#efe8e2", btn: "#2e3138", paper: "#efe4c6", paperInk: "#2a2620" },
    B: { bg: "#0d1115", panel: "#1a2128", line: "#43566b", acc: "#9cc3ea", ink: "#efe8e2", btn: "#26323e", paper: "#efe4c6", paperInk: "#2a2620" },
  },
  voices: { auto: "Репродуктор", lunc: "Профессор Лунц" },
  keepStage: true, chapters: ["Не моя комната", "Два этажа", "Операторская", "Лестница"],
  roles: {
    A: { name: "Нина", intro: "26 лет. Записалась на опыт в институт сна и уснула в кресле. Проснусь в другом месте. Мои рукава в горошек. Большая картинка: то, что видит Глеб. Тёмная полоса внизу: мои собственные руки." },
    B: { name: "Глеб", intro: "31 год, водитель троллейбуса. Поспать за сорок рублей, чего проще. Мои рукава в полоску. Большая картинка: то, что видит Нина. Тёмная полоса внизу: мои собственные руки." },
  },
  items: ITEMS, scenes: [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10], variants: 4, walk,
  outro(f) {
    const e = f.ending === "keep"
      ? "Связь осталась. Глеб сдал троллейбус и устроился в депо диспетчером: диспетчеру нужен голос. По утрам Нина читает ему вслух дорогу, потому что его дорога у неё перед глазами. А он выбирает, куда повернуть голову, чтобы ей было на что посмотреть. В музей они ходят вдвоём, он встаёт перед картиной и терпит, сколько она скажет."
      : "Связь разорвали. Глеб вернулся на седьмой маршрут. Нина снова ничего не видит, и это прежняя темнота, она в ней дома. По субботам она садится у него за кабиной, и он объявляет: «Следующая остановка Садовая, слева жёлтый дом, жёлтый как лимон». Пассажиры привыкли.";
    const t = (f.asked === 1 ? "Он спросил её сам, и она не обиделась." : f.asked === 2 ? "Он прочёл её карточку и дождался, пока она скажет сама." : "Про глаза она сказала ему сама, раньше, чем он решился спросить.") + (f.hands ? " Ручку рубильника они повернули левыми: правые были заняты." : "");
    return `${e}\n\n${t}\n\nПрофессор Лунц написала отчёт на сорока страницах. В разделе «Выводы» одна строка: «Участники справились без нас».\n\nА теперь о том, чего вы могли не знать. Нина не видела с шести лет. Всё, что было на её экране, она видела впервые за двадцать лет: серым, пока не сказала правду, и цветным, когда привыкла.`;
  },
  pairs: [
    { title: "Чья это рука", a: "Нина видела палату и руку Глеба.", b: "Глеб видел подвал и руку Нины.", ...both(s1view("B", { ...none, side: 0, n: 3 }, T1, false), s1view("A", { ...none, side: 1, n: 2 }, T2, false)) },
    { title: "Замок в подвале", a: "Нина видела код, написанный у Глеба.", b: "Глеб видел диск, который крутила Нина.", ...both(s3ward(0, true), s3arch(2, 9, 0, false)) },
    { title: "Чьё это лицо", a: "Нина видела Глеба в зеркале.", b: "Глеб видел карточки в подвале.", ...both(s4ward("left"), s4arch(0, false)) },
    { title: "Лицом к лицу", a: "Нина видела себя.", b: "Глеб видел себя.", ...both(s9view("A", 0, []), s9view("B", 0, []), 2) },
    { title: "Шесть утра", a: "Рассвет глазами Глеба.", b: "Рассвет глазами Нины.", ...both(s10view("A"), s10view("B"), 3) },
  ],
};
export default game;
