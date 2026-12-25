// Картинки из assets/game. Клиенту уходит только непрозрачное имя: по нему не видно ни роли, ни сюжета.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = fileURLToPath(new URL("../../assets/game/", import.meta.url));
const cache = fileURLToPath(new URL("../../data/art/", import.meta.url));
const byId = new Map<string, string>();
const files = new Map<string, string>();

for (const f of existsSync(dir) ? readdirSync(dir) : []) {
  if (!/\.(png|webp)$/.test(f)) continue;
  const st = statSync(dir + f);
  const hash = createHash("sha256").update(`${f}:${st.size}:${st.mtimeMs}`).digest("hex").slice(0, 16);
  byId.set(f.replace(/\.\w+$/, ""), `/fourth/a/${hash}.webp`);
  files.set(`${hash}.webp`, f);
}

export const art = (id: string): string | undefined => byId.get(id);

/** Оптимизированная копия делается при первом запросе и лежит в data/art. */
export async function artFile(name: string): Promise<string | null> {
  const f = files.get(name);
  if (!f) return null;
  if (f.endsWith(".webp")) return dir + f;
  const out = cache + name;
  if (!existsSync(out)) {
    mkdirSync(cache, { recursive: true });
    const small = /^(obj|cast)_/.test(f);
    await sharp(dir + f).resize({ width: small ? 512 : 1280, withoutEnlargement: true }).webp({ quality: 84 }).toFile(out);
  }
  return out;
}
