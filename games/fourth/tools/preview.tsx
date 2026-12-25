// Статический просмотр без браузера: npx tsx tools/preview.tsx [сцена,...]. Кладёт листы в tmp/preview.
import { existsSync, mkdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { Widgets } from "../client/src/widgets.tsx";
import { artFile } from "../server/src/art.ts";
import * as E from "../server/src/engine.ts";
import type { Role } from "../shared/view.ts";
import { advance, fresh, go, solve } from "../tests/walk.ts";

const pick = process.argv[2]?.split(",");
mkdirSync("tmp/preview", { recursive: true });
const cache = new Map<string, string>();
const data = async (src: string) => {
  if (!cache.has(src)) cache.set(src, "data:image/png;base64," + (await sharp((await artFile(src.slice(3)))!).resize({ width: 480, withoutEnlargement: true }).png().toBuffer()).toString("base64"));
  return cache.get(src)!;
};
const inline = async (svg: string) => { for (const m of new Set(svg.match(/\/a\/\w+\.webp/g) ?? [])) svg = svg.replaceAll(m, await data(m)); for (const m of new Set(svg.match(/\/ui\/\w+\.webp/g) ?? [])) if (existsSync(`client/public${m}`)) svg = svg.replaceAll(m, "data:image/png;base64," + (await sharp(`client/public${m}`).png().toBuffer()).toString("base64")); return svg.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll("currentColor", "#D3C6AA").replace(/<g class="hit/g, '<g fill="none" class="hit'); };
const tile = async (svg: string, w: number) => sharp(Buffer.from(await inline(svg)), { density: 96 }).resize({ width: w }).flatten({ background: "#1b2529" }).png().toBuffer();
const sheet = async (tiles: Buffer[], w: number, cols: number, out: string) => {
  const hs = await Promise.all(tiles.map(async (t) => (await sharp(t).metadata()).height!)), ys = Array(cols).fill(0), comp = tiles.map((input, i) => { const c = ys.indexOf(Math.min(...ys)), top = ys[c]; ys[c] += hs[i] + 8; return { input, left: c * (w + 8), top }; });
  if (tiles.length) await sharp({ create: { width: cols * (w + 8), height: Math.max(...ys), channels: 3, background: "#000" } }).composite(comp).png().toFile(out);
};

const r = fresh(), zones: Buffer[] = [];
while (r.scene !== "credits") {
  const id = r.scene, on = !pick || pick.includes(id), draws: Buffer[] = [], seen = new Set<string>();
  const grab = async (role: Role) => {
    for (const z of E.gameView(r, role).zones) {
      go(r, role, `open:${z.id}`);
      for (const w of E.gameView(r, role).panel!.ws) if (w.w === "draw") {
        const svg = renderToStaticMarkup(<Widgets ws={[w]} act={() => {}} />).replace('class="draw"', `width="${w.vw}" height="${w.vh}" font-family="PT Serif, serif"`);
        if (!seen.has(svg)) { seen.add(svg); draws.push(await tile(svg, 360)); }
      }
    }
  };
  if (on) for (const role of ["A", "B"] as const) {
    const v = E.gameView(r, role); if (!v.bg.src) continue;
    const bg = await data(v.bg.src), rects = v.zones.map((z) => `<rect x="${z.x * 4.8}" y="${z.y * 2.7}" width="${z.w * 4.8}" height="${z.h * 2.7}" fill="none" stroke="#ffd24a" stroke-width="2"/><text x="${z.x * 4.8 + 4}" y="${z.y * 2.7 + 14}" font-size="12" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${z.label}</text>`).join("");
    zones.push(await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><image href="${bg}" width="480" height="270"/>${rects}<text x="440" y="262" font-size="14" fill="#ff0">${id}${role}</text></svg>`)).png().toBuffer());
  }
  if (on) { await grab("A"); await grab("B"); }
  solve(r);
  if (on) { await grab("A"); await grab("B"); await sheet(draws, 360, 5, `tmp/preview/${id}.png`); }
  advance(r);
}
for (let i = 0; i < zones.length; i += 12) await sheet(zones.slice(i, i + 12), 480, 3, `tmp/preview/zones${i / 12}.png`);
