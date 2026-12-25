// Список реплик для озвучки: собирается из сцен, печатается в JSON для tools/voice.py.
import { readFileSync } from "node:fs";
import { SIGNS } from "../content/letters.ts";
import { TAPE8 } from "../server/src/scenes/ch3.ts";
import { HATCH, MAT } from "../server/src/scenes/v1/ch3.ts";
import { FR, TAPE } from "../server/src/scenes/v1/ch4.ts";
import { voiceKey } from "../server/src/voice.ts";

export interface Line { who: string; t: string; f: string; scene: string; v: 1 | 2; tape?: true }

export function voiceLines(): Line[] {
  const out = new Map<string, Line>();
  let v: 1 | 2 = 2;
  const add = (who: string, t: string, scene: string, tape?: true) => { const f = voiceKey(who, t); if (!out.has(f)) out.set(f, { who, t, f, scene, v, tape }); };
  // Сначала новая редакция, потом старая: её реплики нужны только комнатам, начатым раньше.
  for (const [ed, n] of [...[1, 2, 3, 4, 5].map((i) => [2, i]), ...[1, 2, 3, 4, 5, 6].map((i) => [1, i])] as [1 | 2, number][]) {
    v = ed;
    const s = readFileSync(new URL(`../server/src/scenes/${v === 1 ? "v1/" : ""}ch${n}.ts`, import.meta.url), "utf8");
    for (const m of s.matchAll(/\b(c|ca|cb)\.(speak|line)\(/g)) {
      let i = m.index + m[0].length, depth = 1, quoted = false;
      const from = i;
      for (; depth; i++) { if (s[i] === "`") quoted = !quoted; else if (!quoted) depth += s[i] === "(" ? 1 : s[i] === ")" ? -1 : 0; }
      const args = s.slice(from, i - 1), before = s.slice(0, m.index);
      const who = m[2] === "line" ? args.match(/^"(\w+)"/)![1] : m[1] === "ca" ? "A" : m[1] === "cb" ? "B" : before.lastIndexOf("actA(") > before.lastIndexOf("actB(") ? "A" : "B";
      if (who === "sys") continue;
      const scene = ([...before.matchAll(/id: "(\w+)"/g)].at(-1) ?? s.slice(i).match(/id: "(\w+)"/)!)[1];
      for (const [, t] of args.matchAll(/\bt`([^`]*)`/g)) {
        if (t.startsWith("Закрываю. ${")) for (const x of Object.values(MAT)) for (const h of HATCH) add(who, `Закрываю. ${x}, знак «${SIGNS[h]}».`, scene);
        else if (t.includes("${")) throw new Error(`не знаю, чем заполнить: ${t}`);
        else add(who, t, scene);
      }
    }
    if (v === 2 && n === 3) for (const x of Object.values(TAPE8)) add(x.who, x.say, "s08", true);
    if (v === 1 && n === 4) for (const [k, f] of Object.entries(FR)) add(TAPE[k], f.t, "s11", true);
  }
  return [...out.values()];
}
if (process.argv[1]?.endsWith("voice.ts")) console.log(JSON.stringify(voiceLines(), null, 1));
