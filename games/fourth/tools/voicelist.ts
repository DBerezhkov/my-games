// Перечень реплик для дозаписи: npx tsx tools/voicelist.ts > docs/VOICE.md
import { execFileSync } from "node:child_process";
import { voiceLines } from "./voice.ts";

const NAME: Record<string, string> = { A: "Аня", B: "Вера", lida: "Лида", zoya: "Зоя", klimov: "Климов" };
// Что было озвучено в первой редакции: она лежит рядом, поэтому сравниваем с ней, а не с историей.
const all = voiceLines(), was = new Set(execFileSync("git", ["ls-tree", "--name-only", "7f83d30:assets/voice"], { encoding: "utf8" }).split("\n"));
const rows = (l: typeof all) => ["| Сцена | Кто | Реплика |", "|---|---|---|", ...l.map((x) => `| ${x.scene} | ${NAME[x.who]}${x.tape ? ", с ленты" : ""} | ${x.t} |`)].join("\n");
const now = all.filter((x) => x.v === 2), old = all.filter((x) => x.v === 1);
console.log(`# Реплики

Все голоса сейчас синтезированы (Vosk). Живым актрисам нужны первые две таблицы. Условие реплики смотрите в WALKTHROUGH.md.

## Новые: ${now.filter((x) => !was.has(x.f)).length}

${rows(now.filter((x) => !was.has(x.f)))}

## Сохранены из первой редакции: ${now.filter((x) => was.has(x.f)).length}

${rows(now.filter((x) => was.has(x.f)))}

## Отменены: ${old.length}

В новых комнатах не звучат. Файлы оставлены для партий, начатых в старой редакции.

${rows(old)}`);
