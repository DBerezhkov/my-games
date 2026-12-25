// Озвучка реплик из assets/voice (делает tools/voice.py). Имя файла - хеш говорящей и текста: по адресу ничего не прочесть.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../../assets/voice/", import.meta.url));
const files = new Map((existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith(".mp3")).map((f) => [f, Math.round(statSync(dir + f).mtimeMs)]));

export const voiceKey = (who: string, text: string) => `${createHash("sha256").update(`${who}\n${text}`).digest("hex").slice(0, 16)}.mp3`;
/** Адрес меняется вместе с файлом, поэтому перезаписанная реплика не берётся из кеша браузера. */
export const voice = (who: string, text: string): string | undefined => { const f = voiceKey(who, text), m = files.get(f); return m ? `/fourth/v/${f}?${m}` : undefined; };
export const voiceFile = (name: string): string | null => (files.has(name) ? dir + name : null);
