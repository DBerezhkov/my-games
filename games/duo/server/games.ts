// Каждая папка games/<id>/index.ts с default-экспортом GameDef попадает в меню сама. Сломанная игра не мешает остальным.
import { existsSync, readdirSync } from "node:fs";
import type { GameDef } from "./types.ts";
const dir = new URL("../games/", import.meta.url), only = process.env.GAME;
export const GAMES = new Map<string, GameDef>();
export const FAILED: string[] = [];
for (const id of readdirSync(dir).sort()) {
  if (!existsSync(new URL(`${id}/index.ts`, dir)) || (id.startsWith("_") && !only) || (only && !only.split(",").includes(id))) continue;
  try { const g = (await import(new URL(`${id}/index.ts`, dir).href)).default as GameDef; if (g.id !== id) throw new Error(`id игры ${g.id} не совпадает с папкой`); GAMES.set(id, g); } catch (e) { FAILED.push(id); console.error(`Игра ${id} не загрузилась:`, e); }
}
