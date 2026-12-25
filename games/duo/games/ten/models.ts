// Вещи и положение ламп в каждой загадке. Отсюда берут силуэты и картинка Тени, и проверка решения.
import { box, D, flat, heightAt, mirror, ring, solid, wire, type Lamp, type P2, type P3, type Part } from "./geo.ts";

// 0. Узел. Лампа на высоте 1, вещь на метке 3, концом кверху.
export const CUTS: Record<string, Part[]> = {
  scissors: [{ o: [[-0.2, 1.2], [0.02, 1.1], [0.16, 3.25]] }, { o: [[0.2, 1.2], [-0.02, 1.1], [-0.16, 3.25]] }, { o: ring(-0.26, 0.85, 0.3), h: [ring(-0.26, 0.85, 0.18)] }, { o: ring(0.26, 0.85, 0.3), h: [ring(0.26, 0.85, 0.18)] }],
  spoon: [box(0, 1.4, 0.14, 1.9), { o: ring(0, 2.75, 0.36).map(([x, y]) => [x, 2.75 + (y - 2.75) * 1.38]) }],
  peg: [box(-0.17, 2, 0.2, 2.5), box(0.17, 2, 0.2, 2.5), box(0, 2.3, 0.5, 0.2)],
};
export const cutShadow = (t: string, side: number) => (t ? flat({ x: 0, y: 1 }, 3, CUTS[t], [side * 1.4, 0]) : []);

// 1. Мостик. Лампа и вещь на одной высоте 3, поэтому тень тоже на высоте 3.
export const STICK = { ruler: 2, pencil: 1.5, pin: 2.5 } as const;
export type Stick = keyof typeof STICK;
export const stick = (t: Stick, m: number) => flat({ x: 0, y: 3 }, m, [box(0, 3, STICK[t], 0.14)]);

// 2. Ключ на метке 3: увеличение ровно вдвое.
const L2: Lamp = { x: 0, y: 2 };
export const TOP: Record<string, Part[]> = { ring: [{ o: ring(0, 0, 0.42), h: [ring(0, 0, 0.25)] }], button: [{ o: ring(0, 0, 0.42), h: [ring(-0.13, 0, 0.07), ring(0.13, 0, 0.07)] }], spool: [box(0, 0.3, 0.8, 0.16), box(0, 0, 0.4, 0.5), box(0, -0.3, 0.8, 0.16)] };
export const MID: Record<string, Part[]> = { pencil: [box(0, 0, 0.16, 1.5)], thimble: [{ o: [[-0.26, -0.3], [0.26, -0.3], [0.18, 0.3], [-0.18, 0.3]] }] };
const teeth = (n: number): Part[] => [box(0, 0, 0.16, 0.8), ...Array.from({ length: n }, (_, i) => box(0.3, -0.32 + (i * 0.64) / (n - 1), 0.52, 0.09))];
export const LOW: Record<string, Part[]> = { comb: teeth(3), fork: teeth(4) };
export interface Key { top: string; mid: string; low: string; dir: "left" | "right" }
/** Зубцы направлены влево или вправо так, как видит Ася. */
export const keyShadow = (k: Key): [Part[], Part[], Part[]] => [k.top ? flat(L2, 3, TOP[k.top], [0, 3.2]) : [], k.mid ? flat(L2, 3, MID[k.mid], [0, 2.05]) : [], k.low ? flat(L2, 3, k.dir === "right" ? LOW[k.low] : mirror(LOW[k.low]), [0, 1.4]) : []];
export const KEY: Key = { top: "ring", mid: "pencil", low: "comb", dir: "right" };

// 3. Две лампы и стул на метке 3. Клетка i у Тени (слева направо) это X = 5 - i.
export interface Two { candle: number; torch: number; chair: number }
export const chairShadow = (lampX: number, chair: number) => flat({ x: lampX, y: 2 }, 3, [box(chair, 2.4, 1.5, 0.22), box(chair - 0.66, 1.9, 0.14, 1), box(chair + 0.66, 1.9, 0.14, 1), box(chair + 0.66, 2.9, 0.14, 1)]);
export const candleX = (s: Two) => 1 + s.candle, torchX = (s: Two) => -2 + s.torch;
export const cells = (lampX: number, chair: number) => { const c = 5 - (2 * chair - lampX); return [c - 1, c, c + 1]; };

// 4. Кот. Спина на высоте 2, лампа поднимается.
export const cat = (x: number, H: number, d: number): Part[] => flat({ x: 0, y: H }, d, [box(x, 1.6, 1.1, 0.8), box(x - 0.44, 0.7, 0.16, 1.4), box(x + 0.44, 0.7, 0.16, 1.4), { o: [[x - 0.95, 1.7], [x - 0.5, 1.7], [x - 0.5, 2.2], [x - 0.9, 2.2]] }, { o: [[x - 0.92, 2.15], [x - 0.76, 2.15], [x - 0.86, 2.42]] }, { o: [[x - 0.66, 2.15], [x - 0.5, 2.15], [x - 0.54, 2.42]] }, wire([x + 0.5, 1.9], [x + 0.8, 2.5], 0.12), wire([x + 0.8, 2.5], [x + 0.72, 2.8], 0.12)]);
export const back = (x: number, H: number, d: number) => ({ x: (x * D) / d, y: Math.round((H + ((2 - H) * D) / d) * 100) / 100 });

// 5. Лестница. Огонь на высоте 3: кружка ниже него, поэтому у лампы её тень садится, а у остальных растёт.
export const TALL = { mug: 7 / 3, kettle: 3.5, vase: 4 } as const;
export type Tall = keyof typeof TALL;
export const tall = (t: Tall, x: number, d: number) => flat({ x: 0, y: 3 }, d, t === "mug" ? [box(x, 7 / 6, 0.8, 7 / 3), wire([x + 0.4, 1.9], [x + 0.62, 1.6], 0.1), wire([x + 0.62, 1.6], [x + 0.4, 1], 0.1)] : t === "kettle" ? [{ o: [[x - 0.42, 0], [x + 0.42, 0], [x + 0.3, 3.5], [x - 0.3, 3.5]] }, wire([x - 0.36, 1.8], [x - 0.62, 2.8], 0.14), wire([x + 0.34, 2.8], [x + 0.6, 2.2], 0.1), wire([x + 0.6, 2.2], [x + 0.36, 1.2], 0.1)] : [{ o: [[x - 0.3, 0], [x + 0.3, 0], [x + 0.44, 1.4], [x - 0.44, 1.4]] }, { o: [[x - 0.44, 1.4], [x + 0.44, 1.4], [x + 0.24, 2.8], [x - 0.24, 2.8]] }, { o: [[x - 0.24, 2.7], [x + 0.24, 2.7], [x + 0.34, 4], [x - 0.34, 4]] }]);
export type Stand = Record<Tall, { x: number; d: number }>;
export const steps = (s: Stand) => [2, 0, -2].map((X) => heightAt((Object.keys(TALL) as Tall[]).filter((t) => s[t].d).flatMap((t) => tall(t, s[t].x, s[t].d)), X));
export const STEPS = [2, 4, 6];

// 6. Лодка. Точки настоящих тел вращения, повёрнутых в пространстве, на метке 3.
const L6: Lamp = { x: 0, y: 2.4 }, circ = (r: number, y: number, n = 44): P3[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 2 * Math.PI) * r, y, Math.sin((i / n) * 2 * Math.PI) * r]);
const BODY: Record<string, P3[]> = { bowl: [0, 0.03, 0.08, 0.15, 0.25, 0.4, 0.6, 0.8, 1].flatMap((t) => circ(1.05 * Math.sqrt(1 - (1 - t) ** 2 * 0.96), -0.35 + t * 0.7)), funnel: [...circ(0.62, -0.5), [0, 0.7, 0]], plate: [...circ(0.42, 0.04), ...circ(0.42, -0.04)] };
/** Поворот: 0 как стоит, 1 вверх дном, 2 лицом к лампе. */
const turn = (t: number, [x, y, z]: P3): P3 => (t === 0 ? [x, y, z] : t === 1 ? [x, -y, -z] : [x, z, -y]);
export const SPOT: Record<string, P2> = { low: [0, 1.6], high: [0, 2.6], left: [-1.7, 3], right: [1.7, 3] };
export type Thing6 = "bowl" | "funnel" | "plate";
export const boatPart = (t: Thing6, spot: string, rot: number): Part => solid(L6, BODY[t].map((p) => { const [x, y, z] = turn(rot, p), [a, b] = SPOT[spot]; return [x + a, y + b, 3 + z * 0.35]; }));
export const BOAT: [Thing6, string, number][] = [["bowl", "low", 0], ["funnel", "high", 0], ["plate", "left", 2]];

// 7. Рост. Огонь у самого пола, рейка на метке 3. 50 см это одна единица.
export const rod = (cm: number) => flat({ x: 0, y: 0.5 }, 3, [box(1.6, cm / 100, 0.1, cm / 50)]);
export const tallOf = (cm: number) => (cm / 50) * 2 - 0.5;

// 8. Две проволочные рамки: в каждой часть штрихов. Вторая вдвое крупнее первой, поэтому и стоять должна вдвое дальше.
const GL: Record<string, P2[][]> = {
  З: [[[0, 2], [1, 2]], [[1, 2], [1, 1]], [[0.3, 1], [1, 1]], [[1, 1], [1, 0]], [[1, 0], [0, 0]]], В: [[[0, 0], [0, 2]], [[0, 2], [0.8, 2]], [[0.8, 2], [0.8, 1]], [[0, 1], [1, 1]], [[1, 1], [1, 0]], [[1, 0], [0, 0]]], О: [[[0, 0], [0, 2]], [[0, 2], [1, 2]], [[1, 2], [1, 0]], [[1, 0], [0, 0]]],
  Н: [[[0, 0], [0, 2]], [[0, 1], [1, 1]], [[1, 0], [1, 2]]], И: [[[0, 0], [0, 2]], [[0, 0], [1, 2]], [[1, 0], [1, 2]]],
  4: [[[0, 2], [0, 1]], [[0, 1], [1, 1]], [[1, 2], [1, 0]]], 1: [[[0.5, 0], [0.5, 2]], [[0.5, 2], [0.1, 1.5]]], 7: [[[0, 2], [1, 2]], [[1, 2], [0.4, 0]]],
};
const row = (w: string, y: number): P2[][] => [...w].flatMap((ch, i) => GL[ch].map((s) => s.map(([a, b]) => [(i - w.length / 2) * 1.6 + 0.3 + a, y + b] as P2)));
const ALL = [...row("ЗВОНИ", 0.35), ...row("417", -2.35)];
/** Штрихи рамки в плоскости простыни; n: 0 или 1. */
const half = (n: number) => ALL.filter((_, i) => (i * 7 + (i >> 2)) % 2 === n);
export const L8: Lamp = { x: 0, y: 3.7 };
/** Вещь такого размера, чтобы на верной метке (2 и 4) дать нужную тень. */
export const frame = (n: number, flip: boolean): Part[] => { const k = (n ? 4 : 2) / D, ps = half(n).map(([a, b]) => wire([a[0] * k * 1.35, a[1] * k * 1.35], [b[0] * k * 1.35, b[1] * k * 1.35], 0.2 * k)); return flip ? mirror(ps) : ps; };
export const frameShadow = (n: number, d: number, flip: boolean) => flat(L8, d, frame(n, flip), [0, L8.y]);
