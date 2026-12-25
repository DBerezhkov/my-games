// Тени считаются, а не рисуются. Лампа стоит в плоскости z=0, простыня в плоскости z=6, вещь между ними.
// Точка (x, y, z) падает на простыню по лучу из лампы. x растёт вправо для Аси, y вверх. Тень видит всё зеркально.
export type P2 = [number, number];
export type P3 = [number, number, number];
export interface Lamp { x: number; y: number }
/** Кусок силуэта: выпуклый контур и дырки в нём. */
export interface Part { o: P2[]; h?: P2[][] }
export const D = 6;
export const proj = (l: Lamp, [x, y, z]: P3): P2 => [l.x + ((x - l.x) * D) / z, l.y + ((y - l.y) * D) / z];
export function hull(p: P2[]): P2[] {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (q: P2[]) => { const r: P2[] = []; for (const c of q) { while (r.length > 1 && cross(r[r.length - 2], r[r.length - 1], c) <= 1e-9) r.pop(); r.push(c); } r.pop(); return r; };
  return [...half(s), ...half([...s].reverse())];
}
/** Плоская вещь на метке z: каждый кусок проецируется точка в точку. */
export const flat = (l: Lamp, z: number, parts: Part[], at: P2 = [0, 0]): Part[] => parts.map((p) => { const f = (q: P2[]) => q.map(([x, y]) => proj(l, [x + at[0], y + at[1], z])); return { o: f(p.o), h: p.h?.map(f) }; });
/** Объёмная выпуклая вещь: силуэт есть оболочка проекций её точек. */
export const solid = (l: Lamp, pts: P3[]): Part => ({ o: hull(pts.map((p) => proj(l, p))) });
export const spanX = (ps: Part[]): P2 => { const x = ps.flatMap((p) => p.o.map((q) => q[0])); return [Math.min(...x), Math.max(...x)]; };
export const topY = (ps: Part[]) => Math.max(...ps.flatMap((p) => p.o.map((q) => q[1])));
const inside = (poly: P2[], x: number, y: number) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) r = !r; } return r; };
export const covers = (ps: Part[], x: number, y: number) => ps.some((p) => inside(p.o, x, y) && !p.h?.some((h) => inside(h, x, y)));
/** Верхний край силуэта над точкой x, с точностью 0.01. */
export function heightAt(ps: Part[], x: number) { let best = 0; for (const p of ps) for (let i = 0, j = p.o.length - 1; i < p.o.length; j = i++) { const [a, b] = p.o[i], [c, d] = p.o[j]; if (Math.min(a, c) <= x && x <= Math.max(a, c)) best = Math.max(best, a === c ? Math.max(b, d) : b + ((d - b) * (x - a)) / (c - a)); } return Math.round(best * 100) / 100; }
/** Насколько два силуэта совпали: пересечение к объединению внутри окна. */
export function match(a: Part[], b: Part[], [x0, y0, x1, y1]: [number, number, number, number], n = 48) { let i = 0, u = 0; for (let k = 0; k < n; k++) for (let m = 0; m < n; m++) { const x = x0 + ((x1 - x0) * (k + 0.5)) / n, y = y0 + ((y1 - y0) * (m + 0.5)) / n, p = covers(a, x, y), q = covers(b, x, y); if (p && q) i++; if (p || q) u++; } return u ? i / u : 1; }

export const box = (x: number, y: number, w: number, h: number): Part => ({ o: [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]] });
export const ring = (x: number, y: number, r: number, n = 28): P2[] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 2 * Math.PI) * r, y + Math.sin((i / n) * 2 * Math.PI) * r]);
/** Отрезок проволоки как тонкий прямоугольник. */
export const wire = ([a, b]: P2, [c, d]: P2, w: number): Part => { const l = Math.hypot(c - a, d - b) || 1, nx = (-(d - b) / l) * w / 2, ny = ((c - a) / l) * w / 2, ex = ((c - a) / l) * w / 2, ey = ((d - b) / l) * w / 2; return { o: [[a + nx - ex, b + ny - ey], [c + nx + ex, d + ny + ey], [c - nx + ex, d - ny + ey], [a - nx - ex, b - ny - ey]] }; };
export const mirror = (ps: Part[]): Part[] => ps.map((p) => ({ o: p.o.map(([x, y]) => [-x, y] as P2), h: p.h?.map((q) => q.map(([x, y]) => [-x, y] as P2)) }));
