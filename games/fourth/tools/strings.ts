// Собирает ключи словаря в content/ru.json: основа для перевода.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const files = ["content/letters.ts", "server/src/app.ts", "server/src/engine.ts", "server/src/items.ts", "server/src/ui.ts", ...["server/src/scenes", "server/src/scenes/v1"].flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".ts")).map((f) => `${d}/${f}`))];
const keys = new Set<string>();
/** Разбирает шаблонную строку с вложенными ${...}, вложенные t`...` собираются отдельно. */
const read = (s: string, i: number): number => {
  let key = "", n = 0;
  for (; s[i] !== "`"; i++) {
    if (s[i] === "\\") { key += s[i + 1] === "n" ? "\n" : s[i + 1]; i++; }
    else if (s[i] === "$" && s[i + 1] === "{") { key += `{${n++}}`; let d = 1; for (i += 2; d; i++) { if (s[i] === "`") i = /\bt$/.test(s.slice(0, i)) ? read(s, i + 1) : skip(s, i + 1); else if (s[i] === "{") d++; else if (s[i] === "}") d--; } i--; }
    else key += s[i];
  }
  keys.add(key); return i;
};
const skip = (s: string, i: number): number => { const size = keys.size, before = [...keys]; const e = read(s, i); if (keys.size > size) { keys.clear(); before.forEach((k) => keys.add(k)); } return e; };
for (const f of files) { const s = readFileSync(f, "utf8"); for (const m of s.matchAll(/\bt`/g)) read(s, m.index + 2); }
writeFileSync("content/ru.json", JSON.stringify(Object.fromEntries([...keys].map((k) => [k, k])), null, 1) + "\n");
console.log(`ключей: ${keys.size}`);
