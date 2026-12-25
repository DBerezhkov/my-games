// Картинки без браузера: npx tsx tools/preview.tsx <игра> [сцена] [--step N] [--open зона] -> tmp/preview/<игра>/*.png
// Фон каждой роли с рамками зон, открытый крупный план, вещи. --step N: после N действий из walk.
process.env.GAME ??= process.argv[2];
import { mkdirSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
const { GAMES } = await import("../server/games.ts"), { Widgets } = await import("../client/src/widgets.tsx"), { jump, run, views } = await import("../tests/kit.ts");
const [, , id, only, ...rest] = process.argv, g = GAMES.get(id); if (!g) throw new Error(`нет игры ${id}`);
const opt = (n: string) => { const all = [only, ...rest], i = all.indexOf(n); return i >= 0 ? all[i + 1] : undefined; };
const dir = `tmp/preview/${id}`; mkdirSync(dir, { recursive: true });
const NS = `xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"`, esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const save = async (name: string, svg: string) => { await sharp(Buffer.from(svg)).png().toFile(`${dir}/${name}.png`); console.log(`${dir}/${name}.png`); };
await save("cover", `<svg ${NS} viewBox="0 0 1600 900" width="960" height="540">${g.cover}</svg>`);
for (const s of g.scenes) {
  if (only && !only.startsWith("--") && s.id !== only) continue;
  const r = jump(g, s.id), steps = (g.walk(0)[s.id] ?? []).flatMap(([role, ...a]) => a.map((x) => [role, x] as const)).slice(0, Number(opt("--step") ?? 0));
  for (const [role, a] of steps) if (r.scene === s.id) run(g, r, role, a);
  const v = views(g, r), z0 = opt("--open");
  for (const x of ["A", "B"] as const) {
    if (z0 && v[x].zones.some((z) => z.id === z0)) { run(g, r, x, `open:${z0}`); v[x] = views(g, r)[x]; }
    const zs = v[x].zones.map((z) => `<rect x="${z.x * 16}" y="${z.y * 9}" width="${z.w * 16}" height="${z.h * 9}" fill="none" stroke="#ff4fd8" stroke-width="3" stroke-dasharray="12 8"/><text x="${z.x * 16 + 8}" y="${z.y * 9 + 30}" font-size="26" fill="#ff4fd8" stroke="#000" stroke-width=".6">${esc(z.label)}</text>`).join("");
    await save(`${s.id}_${x}`, `<svg ${NS} viewBox="0 0 1600 900" width="1120" height="630">${v[x].bg.svg}${zs}</svg>`);
    const ds = (v[x].panel?.ws ?? []).filter((w) => w.w === "draw");
    for (const [i, w] of ds.entries()) { const m = renderToStaticMarkup(h(Widgets, { ws: [w], act: () => {} })).replace("<svg", `<svg ${NS} width="720" height="${(w.vh / w.vw) * 720}" font-family="PT Serif, serif"`); await save(`${s.id}_${x}_${v[x].panel!.id}${i || ""}`, m.replace(/(<rect[^>]*rx="4"[^>]*)(><\/rect><\/g>)/g, `$1 fill="none"$2`)); }
  }
}
const it = Object.entries(g.items).filter(([, i]) => i.svg);
if (it.length) await save("items", `<svg ${NS} width="${Math.min(8, it.length) * 130}" height="${Math.ceil(it.length / 8) * 150}"><rect width="100%" height="100%" fill="${g.theme.A.panel}"/>${it.map(([k, i], n) => `<svg x="${(n % 8) * 130 + 15}" y="${Math.floor(n / 8) * 150 + 8}" width="100" height="100" viewBox="0 0 100 100">${i.svg}</svg><text x="${(n % 8) * 130 + 65}" y="${Math.floor(n / 8) * 150 + 130}" font-size="14" text-anchor="middle" fill="${g.theme.A.ink}">${esc(k)}</text>`).join("")}</svg>`);
process.exit(0);
