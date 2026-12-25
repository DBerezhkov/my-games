// Словарь: ключ - русский оригинал, подстановки - {0}, {1}. Новый язык: content/<lang>.json с теми же ключами
// (список ключей собирает `npm run strings`), запуск с GAME_LANG=<lang>.
import { existsSync, readFileSync } from "node:fs";

const lang = process.env.GAME_LANG ?? "ru";
const file = new URL(`./${lang}.json`, import.meta.url);
const dict: Record<string, string> = lang !== "ru" && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};

export function t(s: TemplateStringsArray, ...v: (string | number)[]): string {
  const key = s.reduce((r, part, i) => r + (i ? `{${i - 1}}` : "") + part, "");
  return (dict[key] ?? key).replace(/\{(\d+)\}/g, (_, i) => String(v[+i]));
}
