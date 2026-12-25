// Образец на две сцены: как устроена игра. В меню не попадает (папка начинается с подчёркивания).
import type { GameDef, Scene } from "../../server/types.ts";
import { zone } from "../../server/types.ts";
import { btn, btns, C, draw, hit, note, rect, share, slot, text, txt } from "../../server/ui.ts";
import type { Theme } from "../../shared/view.ts";

const ITEMS: GameDef["items"] = { key: { t: "Ключ", d: "Маленький, от шкафа.", svg: `<circle cx="30" cy="50" r="16" fill="none" stroke="#d9b65a" stroke-width="8"/><path d="M46 50H86V66M70 50V62" stroke="#d9b65a" stroke-width="8" fill="none"/>` } };
const room = (light: boolean) => `<rect width="1600" height="900" fill="${light ? "#5b5a48" : "#1c2326"}"/><rect y="640" width="1600" height="260" fill="#3a2d22"/><rect x="980" y="240" width="300" height="420" rx="10" fill="#6b4a33"/><circle cx="1240" cy="460" r="12" fill="#d9b65a"/><rect x="300" y="300" width="160" height="220" rx="12" fill="#9aa7a0"/>`;

/** Общее состояние: A крутит рубильник, и у B загорается свет. */
type S1 = { light: boolean; open: boolean };
const s1: Scene<S1> = {
  id: "d1", chapter: 1, title: "Тёмная комната", minutes: 3, amb: "hum",
  init: () => ({ light: false, open: false }),
  start(c) { c.line("sys", "Щелчок. Свет погас."); c.give("key", "A"); },
  bg: (_r, s) => room(s.light), bgAlt: (r) => (r === "A" ? "Щитовая" : "Комната со шкафом"),
  goal: (r, s) => (r === "A" ? (s.light ? "Передать напарнику ключ" : "Включить нужный рубильник") : s.open ? "Подождать" : "Открыть шкаф"),
  zones: (r, s) => (r === "A" ? [zone("board", "Щиток", 24, 45, 14, 28)] : s.light ? [zone("shelf", "Шкаф", 70, 50, 20, 46)] : [zone("wall", "Стена", 24, 45, 14, 28)]),
  panel(r, z, s, l) {
    if (z === "board") return [draw(120, "Три рубильника", [rect(0, 0, 360, 120, C.metal), ...[1, 2, 3].flatMap((i) => [txt(i * 100 - 20, 60, i, 30), hit(`sw:${i}`, `Рубильник ${i}`, i * 100 - 50, 20, 60, 80)])]), ...(s.light && l.has("key") ? [btns([btn("send", "Отправить ключ по трубе")])] : [])];
    if (z === "wall") return [text("На стене нацарапано: «Мой рубильник второй»."), share("Нужен второй рубильник")];
    return [text(s.open ? "Шкаф открыт." : "Шкаф заперт."), ...(s.open ? [] : [slot("lock", "Замок шкафа", ITEMS, ["key"])]), note("Замочная скважина маленькая.")];
  },
  act(_r, a, s, c) {
    if (a.startsWith("sw:")) { if (a === "sw:2") { s.light = true; c.fx("relay", "both"); c.speak("Есть свет?"); } else c.miss("Щёлкнуло, но ничего не изменилось."); }
    if (a === "send") { c.drop("key"); c.give("key", "B"); c.speak("Лови ключ."); }
    if (a === "lock:key") { if (c.has("key")) { s.open = true; c.drop("key"); c.fx("ok", "both"); } else c.miss("Ключа у меня нет."); }
  },
  done: (s) => s.open, onDone(c) { c.line("B", "Открылось!"); },
  solve(s, c) { s.light = s.open = true; c.drop("key", "A"); c.drop("key", "B"); },
  hints: (r) => (r === "A" ? ["Посмотрите на щиток.", "Номер знает напарник.", "Включите рубильник 2, потом отправьте ключ."] : ["Посмотрите на стену.", "Расскажите напарнику, что там написано.", "Возьмите ключ и нажмите на замок шкафа."]),
  solution: "На стене у одного был номер рубильника другого.",
};
const s2: Scene<{ a?: string; b?: string }> = {
  id: "d2", chapter: 2, title: "Выход", minutes: 1,
  init: () => ({}), bg: () => room(true), bgAlt: () => "Комната", goal: () => "Решить вместе: уйти или остаться",
  zones: () => [zone("door", "Дверь", 70, 50, 20, 46)],
  panel: (r, _z, s) => [btns([btn("go", "Уйти", (r === "A" ? s.a : s.b) === "go"), btn("stay", "Остаться", (r === "A" ? s.a : s.b) === "stay")])],
  act(r, a, s, c) { if (r === "A") s.a = a; else s.b = a; if (s.a && s.a === s.b) c.flag({ ending: a }); },
  done: (s) => !!s.a && s.a === s.b, solve(s, c) { s.a = s.b = "go"; c.flag({ ending: "go" }); },
  hints: () => ["Подойдите к двери.", "Ответ должен совпасть.", "Выберите оба «Уйти» или оба «Остаться»."], solution: "Любой общий выбор верен.",
};
const theme: Theme = { bg: "#12181a", panel: "#1e282b", line: "#3c4b50", acc: "#d9b65a", ink: "#ece6d6", btn: "#2b383c" };
const game: GameDef = {
  id: "_demo", title: "Образец", tagline: "Две сцены для проверки движка.", minutes: "5", mood: "пример", cover: room(true), theme: { A: theme, B: theme }, items: ITEMS, scenes: [s1, s2], chapters: ["Начало", "Конец"],
  roles: { A: { name: "Щитовая", intro: "У вас рубильники." }, B: { name: "Комната", intro: "У вас шкаф." } }, variants: 2,
  walk: (v) => ({ d1: [["B", "open:wall"], ["A", "open:board", "sw:1", "sw:2", "send"], ["B", "open:shelf", "lock:key"]], d2: [["A", "open:door", v ? "stay" : "go"], ["B", "open:door", v ? "stay" : "go"]] }),
  outro: (f) => (f.ending === "stay" ? "Вы остались." : "Вы ушли."), pairs: [{ title: "Тёмная комната", a: "Видел щиток.", b: "Видел стену.", svgA: room(false), svgB: room(true) }],
};
export default game;
