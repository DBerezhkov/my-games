// Общее для сцен: допрос по очереди, тайны, батарея.
import type { Ctx, Look } from "../../server/types.ts";
import { other, zone } from "../../server/types.ts";
import { btn, btns, main, note, say, text } from "../../server/ui.ts";
import type { Role, Widget } from "../../shared/view.ts";

export type Opt = [id: string, t: string];
export interface Q { a: [string, Opt[]]; b: [string, Opt[]]; judge(a: string, b: string): string | null; win: [string, string][] }
export interface Talk { at: Role | null; q: number; A: string | null; B: string | null }
export const talk0 = (at: Role | null = "A"): Talk => ({ at, q: 0, A: null, B: null });

/** Где что стоит в комнатах. */
export const ZA = {
  ry: () => zone("ry", "Рябов", 20, 56, 14, 56), board: () => zone("board", "Доска объявлений", 36, 36.500, 15, 25), window: () => zone("window", "Окно", 57, 34, 17, 28), lift: () => zone("lift", "Бельевой лифт", 77, 37, 12, 24),
  coat: () => zone("coat", "Моё пальто", 92, 34, 9, 29), pipe: () => zone("pipe", "Батарея", 91, 65.500, 16, 23), table: () => zone("table", "Бильярдный стол", 53, 74, 40, 15), door: () => zone("door", "Дверь", 11, 50, 13, 50),
};
export const ZB = {
  ry: () => zone("ry", "Рябов", 81, 56, 14, 56), shelf: () => zone("shelf", "Полка с журналами", 65, 35, 18, 36), window: () => zone("window", "Окно", 42, 34, 15, 28), lift: () => zone("lift", "Бельевой лифт", 22, 37, 12, 24),
  coat: () => zone("coat", "Моё пальто", 7.500, 32, 9, 34), pipe: () => zone("pipe", "Батарея", 9, 65.500, 16, 23), folder: () => zone("folder", "Папка Рябова", 48.500, 74, 12, 11), papers: () => zone("papers", "Бумаги на столе", 63, 74, 14, 11), phone: () => zone("phone", "Телефон", 38, 70, 8, 11), door: () => zone("door", "Дверь", 89, 50, 13, 50),
};

/** Крупный план Рябова: вопрос, ответы, отсрочка. */
export function askPanel(r: Role, s: Talk, qs: Q[]): Widget[] {
  const q = qs[s.q];
  if (!q) return [text("Рябов дописывает страницу и шевелит усами.")];
  const [t, o] = r === "A" ? q.a : q.b;
  return [text(t, "paper"), ...(s[r] ? [note(`У него записано: «${o.find((x) => x[0] === s[r])![1]}». Можно передумать.`)] : []), btns(o.map(([id, x]) => say(`a:${id}`, x)), "Что ответить"), btns([btn("wait", "«Дайте минуту подумать»")]), note("Сначала сверьтесь через батарею: он сравнит оба ответа.")];
}
export function askAct(r: Role, act: string, s: Talk, c: Ctx, qs: Q[], bad?: (n: number) => void): void {
  const q = qs[s.q], to = other(r), room = to === "A" ? "в бильярдную" : "в кабинет";
  if (!q) return;
  if (act === "wait") { s.at = to; c.line("R", pick(s.q, ["Думайте. Минуту. Я считаю в уме.", "Подумайте, подумайте. А я пока вашего сообщника навещу.", "Хорошо. Но думайте вслух, я буду слышать молчание."])); c.line("sys", `Рябов ушёл ${room}.`); c.fx("step", "both"); return; }
  const id = act.slice(2), o = (r === "A" ? q.a : q.b)[1].find((x) => x[0] === id);
  if (!o) return;
  s[r] = id; c.line(r, o[1], r); c.fx("paper");
  if (!s[to]) { s.at = to; c.line("sys", pick(s.q + (r === "B" ? 2 : 0), [`Рябов записал, лизнул карандаш и ушёл ${room}.`, `Рябов хмыкнул в усы и понёс листок ${room}.`, `Рябов поставил точку, сломал грифель и ушёл ${room}.`, `Рябов переспросил, записал и зашаркал ${room}.`])); return; }
  const no = q.judge(s.A!, s.B!); s.A = s.B = null; s.at = to;
  if (no) { c.line("R", no); c.miss("Ответы не сошлись. Рябов спросит обоих заново."); c.fx("wrong", "both"); bad?.(s.q); return; }
  q.win.forEach(([w, t]) => c.line(w, t)); s.q++; s.at = qs[s.q] ? "A" : r; c.fx("stamp", "both");
}
export const lower = (t: string) => t[0].toLowerCase() + t.slice(1);
export const pick = <T>(i: number, a: T[]): T => a[i % a.length];
/** Свой ответ уже записан: игроку видно, что ждём второго. */
export const waitGoal = (r: Role, s: Talk, t: string) => (!s[r] ? t : s.at === r ? "Рябов вернулся ко мне: повторить ответ или передумать" : "Мой ответ записан. Теперь очередь напарника.");

/** Личные тайны: Марк знает, что несли, Соня знает куда. Рассказывать или нет, каждый решает сам. */
export const tell = (r: Role, l: Look): Widget[] => {
  if (l.flags[r === "A" ? "toldA" : "toldB"]) return [note(r === "A" ? "Про корзину Соня уже знает." : "Про дом с подковой Марк уже знает.")];
  return [btns([btn("opt:tell", r === "A" ? "Признаться, кто сидел в корзине" : "Признаться, чей это был дом")], "Только если сами захотите")];
};
/** Тайна роли r больше не тайна: напарник записывает её в альбом. */
export function learn(r: Role, c: Ctx): void {
  c.flag(r === "A" ? { toldA: true } : { toldB: true });
  if (r === "A") c.note("dog", "Что было в корзине", "Адмирал, старый пёс директора. Четырнадцать лет, больные лапы. Директор велел утром усыпить.", undefined, "B");
  else c.note("aunt", "Куда мы её отнесли", "К Сониной тёте Зине, в дом с подковой на двери, у северного мыса.", undefined, "A");
}
export function tellAct(r: Role, act: string, c: Ctx): boolean {
  if (act !== "opt:tell") return false;
  if (r === "A" && !c.flags.toldA) {
    c.line("A", "Соня. В корзине был пёс. Адмирал, директорский. Повар сунул и сказал: тебе ни слова, расстроишься.");
    c.line("B", "Адмирал?! А я думала... Марк, я весь вечер думала, что мы украли что-то живое и дорогое.");
    c.line("A", "Так и есть.");
    learn("A", c);
  } else if (r === "B" && !c.flags.toldB) {
    c.line("B", "Марк, дом с подковой тёти Зинин. Она сказала: веди своего пианиста с корзиной, спрячу хоть чёрта.");
    c.line("A", "А я думал, сдаём краденое. Старушка так быстро закрыла дверь.");
    c.line("B", "Она всегда так закрывает. Сквозняк.");
    learn("B", c);
  }
  return true;
}
export const secretNotes = (c: Ctx) => {
  c.note("dog", "Что было в корзине", "Адмирал, старый пёс директора. Утром его хотели усыпить. Повар Гена просил Соне не говорить. Чей это был дом с подковой, я не знаю.", undefined, "A");
  c.note("aunt", "Куда мы её отнесли", "К моей тёте Зине, в дом с подковой у северного мыса. Что внутри, Марк не сказал. Оно дышало.", undefined, "B");
};
export const pipeSay = (act: string, t: string) => btns([main(act, t)]);
