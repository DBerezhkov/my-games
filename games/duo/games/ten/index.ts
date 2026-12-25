import type { GameDef } from "../../server/types.ts";
import { cover } from "./art.ts";
import { ITEMS } from "./common.ts";
import { a1, a2, a4, b1, b2, b4, t1, t2, t3, t4, t5 } from "./scenes1.ts";
import { a10, a7, a8, b10, b7, b8, t10, t6, t7, t8, t9 } from "./scenes2.ts";

const walk: GameDef["walk"] = (v) => {
  const e = v % 2 ? "wait" : "go", told = v >= 2 ? 2 : 1;
  return {
    t1: [["B", "open:dark", "call"], ["A", "open:match", "take", "open:lamp", "light", "open:sheet"], ["B", "open:knot", "open:shade"], ["A", "open:things", "thing:spoon", "side:1"], ["B", "open:shade", "open:knot"], ["A", "thing:scissors"], ["B", "cut"]],
    t2: [["B", "open:gap", "meas"], ["A", "open:table", "thing:ruler"], ["B", "open:cast"], ["A", "m:1"], ["B", "open:self", "go"], ["A", "m:2"], ["B", "open:cast", "open:self", "go"]],
    t3: [["B", "open:hole", "open:cast"], ["A", "open:drawer", "open:stand", "top:ring", "mid:pencil", "low:comb"], ["B", "open:cast", "open:self", "turn"], ["A", "dir:right"], ["B", "turn"]],
    t4: [["B", "open:ditch", "open:back"], ["A", "open:saucer", "d:3", "open:books", "H:-1", "H:-1"], ["B", "open:back", "open:self", "go"], ["A", "open:cat", "pet"], ["B", "go"]],
    t5: [["B", "open:hole", "open:pale"], ["A", "open:candle", "cover:candle"], ["B", "open:pale"], ["A", "candle:-1", "open:torch", "torch:1"], ["B", "open:pale", "open:self", "go"]],
    t6: [["B", "open:s0", "open:s1", "open:s2"], ["A", "open:trunk", "open:table", "put:0:mug", "d:0:4", "ray:1", "put:1:kettle", "d:1:3", "ray:2", "put:2:vase", "d:2:2"], ["B", "open:s2", "open:self", "go"]],
    t7: [["B", "open:c0", "open:c1", "open:c2"], ["A", "open:stage", "open:hooks", "spot:bowl:low", "rot:bowl:0", "sel:funnel", "spot:funnel:high", "rot:funnel:0", "sel:plate", "spot:plate:left", "rot:plate:2"], ["B", "open:c0", "board", "open:ahead"], ["A", "open:lamp", "sway:l"], ["B", "open:ahead"], ["A", "sway:u"], ["B", "open:ahead"], ["A", "sway:r"], ["B", "open:ahead"], ["A", "sway:d"]],
    t8: [["A", "open:marks", "open:rod", "cm:15", "cm:15"], ["B", "open:rod"], ["A", "cm:15", "cm:3"], ["B", "level"], ["A", "open:marks", "name:3", "open:lamps", "torch"], ["B", "open:small", "aside"]],
    t9: [["B", "open:lines"], ["A", "open:tag", "open:table", "flip:0", "d:0:2", "d:1:4"], ["B", "num:417"], ["A", "open:bed", `tell:${told}`]],
    t10: [["B", "open:win"], ["A", "open:win", "open", "open:lamp", "out"], ["B", "open:self", "climb", `pick:${e}`], ["A", "open:sheet", `pick:${e}`]],
  };
};
const s1 = { call: true, match: true, lit: true, thing: "scissors", side: 1, ok: false }, s2 = { thing: "ruler" as const, m: 2, meas: true, ok: false }, s4 = { H: 3, d: 3, pet: true, ok: false }, s7 = { sel: "bowl" as const, spot: { bowl: "low", funnel: "high", plate: "left" }, rot: { bowl: 0, funnel: 0, plate: 2 }, fit: true, pos: 0, ok: false }, s8 = { cm: 163, seen: true, named: true, torch: true, aside: false, ok: false }, s10 = { out: true, cur: true, road: true, pick: { A: "", B: "" }, ok: false };
const game: GameDef = {
  id: "ten", title: "Тень за простынёй", tagline: "Одна двигает лампу и вещи. Другая ходит по их теням. Друг друга они не видят.", minutes: "55-70", mood: "тихо и сумеречно", cover,
  theme: {
    A: { bg: "#1d1b33", panel: "#2b2946", line: "#6a6394", acc: "#f2c66d", ink: "#f6ecd6", btn: "#3b3860", paper: "#f0dfb8", paperInk: "#33261d" },
    B: { bg: "#17121c", panel: "#2a2028", line: "#7d5a48", acc: "#f0b67a", ink: "#f8ead2", btn: "#40302f", paper: "#f0dfb8", paperInk: "#33261d" },
  },
  voices: { vera: "Вера, по телефону" }, chapters: ["Простыня в двери", "Коридор и чердак", "Верина комната", "Рассвет"],
  roles: {
    A: { name: "Ася", intro: "Мне одиннадцать. Мама на дежурстве, пробки выбило, лампу я зажгу сама. У меня в руках свет и все вещи дома. Что из них выходит на той стороне простыни, мне не видно." },
    B: { name: "Тень", intro: "Я плоская, чёрная и с косой. Хожу только по чёрному, вижу только края. Какая вещь их бросила, не знаю. До рассвета мне надо к хозяину, а чья я, забыла." },
  },
  items: ITEMS, scenes: [t1, t2, t3, t4, t5, t6, t7, t8, t9, t10], variants: 4, walk,
  outro(f) {
    const e = f.ending === "wait"
      ? "Тень осталась на простыне. Мама вернулась с дежурства, посмотрела на ткань, на Асю, ещё раз на ткань и сказала, что сейчас всем нужен чай. Вера приехала в субботу первым автобусом. Встала в дверях, на то самое место, и у её ног легла тень с косой, ровно, как будто и не отходила."
      : "Тень ушла по лучу. Почтальон потом рассказывал, что всю дорогу до станции рядом с машиной по забору бежала девочка, а на обочине никого не было. Трубку в училище сняли с четвёртого гудка. Проговорили сорок минут, и из них первые пять обе молчали.";
    const t = f.told === 2 ? "Афишу склеили. Шов виден, и теперь на нём написано: «антракт»." : "«Уезжай, без тебя лучше» Ася взяла назад. Вера сказала, что назад не принимает, но на полку положит, рядом с афишей.";
    return `${e}\n\n${t}\n\nА теперь о том, чего вы могли не знать. Пока Ася ставила линейку, Тень шла по мосту. Пока Тень пробиралась по спине чудовища, Ася чесала за ухом кота. И с самого начала за простынёй их было двое: маленькая тень пряталась за спиной у большой.`;
  },
  pairs: [
    { title: "Узел", a: "Ася держала ножницы.", b: "Тень видела остриё у самой верёвки.", svgA: a1(s1), svgB: b1(s1) },
    { title: "Мостик", a: "Ася поставила линейку на вторую метку.", b: "Тень перешла пропасть.", svgA: a2(s2), svgB: b2(s2) },
    { title: "Боцман", a: "Ася чесала кота.", b: "Тень шла по чьей-то спине.", svgA: a4(s4), svgB: b4(s4) },
    { title: "Лодка под луной", a: "Миска, воронка и блюдце на нитках.", b: "Лодка, парус и луна.", svgA: a7(s7), svgB: b7(s7) },
    { title: "Чья ты", a: "Ася зажгла второй огонь.", b: "Тень узнала, что была не одна.", svgA: a8(s8), svgB: b8(s8) },
    { title: "Рассвет", a: "Машина за окном.", b: "Дорога из света.", svgA: a10(s10), svgB: b10(s10) },
  ],
};
export default game;
