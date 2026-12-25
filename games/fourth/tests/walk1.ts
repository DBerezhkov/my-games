// Прохождение первой редакции: начатые раньше комнаты доигрывают её.
import type { Role } from "../shared/view.ts";

type Step = [Role, ...string[]];
export const SOLVE: Record<string, (ending?: string, truth?: boolean, bread?: boolean) => Step[]> = {
  s01: () => [["A", "open:coin", "token:token", "open:tray"], ["B", "open:keys", "key:moon", "key:fish", "key:key"], ["A", "open:coin", "sh0:4", "sh2:3", "token:token", "open:lens", "hail"], ["B", "open:lever", "lever"]],
  s02: () => [["B", "open:board", "top:1", "bot:1", "print", "open:drawer", "hide"], ["A", "open:glass", "scale:1", "shift:0", "flip", "fit", "open:niche", "take", "turn", "year"], ["B", "open:calendar", "year"], ["A", "open:grille", "ask"], ["B", "open:grille", "name"], ["A", "mom"], ["B", "sit"]],
  s03: (_e, truth) => [["A", "open:uph", truth ? "truth" : "up"], ["B", "open:desk", "pack:env", "pack:glass", "open:shelf", "send"], ["A", "open:niche", "take", "open:mirror", "read", "open:out", "go:hall", "open:sign", "open:jamb", "zoom"], ["B", "open:door", "strip:2", "bolt", "go", "open:sign", "o:3"]],
  s04: () => [["B", "open:safe", "use:cashkey", "open:reg", "pick:port", "put:0", "pick:bor", "put:1", "pick:kosy", "put:2", "pick:ples", "put:3", "save"], ["A", "open:counter", "win:2", "win:4", "win:1", "win:3"]],
  s05: () => [["A", "open:stubs", "cur:port17", "mark", "cur:ples31", "mark", "cur:bor42", "mark", "open:calc", "add:4", "add:5", "add:3", "sum", "per:season", "per:night"], ["B", "open:book", "mark", "nextrow", "nextrow", "nextrow", "mark", "nextrow", "mark", "check", "open:blot", "lift"]],
  s06: () => [["B", "open:disc", "off:8", "ptr:1310", "fix", "open:drawer", "take"], ["A", "open:photo", "at:1302", "open:prot", "st:klimov:check", "st:yudin:ok", "st:zoya:ok", "verify"]],
  s07: () => [["B", "open:cuts", "pocket:1", "pocket:2", "pocket:3", "pocket:4", "proof"], ["A", "open:three", "open:cass", "mark:4", "clip:0", "clip:1"], ["B", "open:enl", "put:4", "rot", "rot", "set", "spot:hem", "spot:belt", "spot:tray"]],
  s08: () => [["B", "open:enl", "proof", "f:4", "l:2", "r:3", "proof"], ["A", "open:cass", "mask:edge", "on:edge", "mask:paper", "on:paper", "mask:horizon", "on:horizon"], ["B", "big", "sign"], ["A", "back"]],
  s09: (_e, _t, bread) => [["B", "open:enl", "dup", "open:table", "mat:tin", "open:hatch", "sec:bird", "hide"], ["A", "open:scheme", "mark:bird:mice", "open:hatch", "d0:0", "d1:1", "d2:2", "turn", "see", "wipe", bread ? "buy" : "self"]],
  s10: () => [["A", "open:wall", "pic:whale", "add", "pic:boot", "add", "pic:sun", "add"], ["B", "open:hook", "tokens", "open:wall", "door:31", "use:tbar", "door:22", "use:tcross", "door:13", "use:tdots"]],
  s11: () => [["B", "open:rec", "play:f4", "keep", "play:f5", "keep", "open:box", "flip"], ["A", "open:board", "add:f1", "add:f2", "add:f3", "add:f4", "add:f5", "add:f6"]],
  s12: () => [["B", "open:way", "go:e", "go:s", "pull", "go:s", "go:e", "pull", "go:e", "go:n", "pull", "go:n"], ["A", "open:map", "mode:spot", "cell:1:1", "cell:2:2", "cell:3:1", "check"]],
  s13: () => [["B", "open:pipes", "knock:0", "knock:1", "knock:2", "open:carts", "cart:duckfly", "bang", "open:floor", "take"], ["A", "open:plan", "x:5", "x:16", "x:8", "open:exh", "ex:spool"]],
  s14: () => (["A", "B"] as const).map((r): Step => [r, r === "A" ? "open:model" : "open:wheel", "l:7", "right", "r:3", "left", "l:-1", "r:-1", "stepR", "stepR", "stop"]),
  s15: () => [["A", "open:folder", "put:stubs", "put:book", "check", "q:1", "put:horns", "put:strip", "check", "q:2", "put:voice", "put:spool", "check", "open:neg", "zoom"], ["B", "open:sheet", "ans:1", "check", "q:1", "ans:2", "check", "q:2", "ans:0", "check", "open:fax", "corner:3", "load", "send"]],
  s16: () => [["B", "open:slots", "w:1", "w:6", "open:lever", "who:lida", "go", "open:slots", "w:1", "w:4", "open:lever", "who:vera", "go"], ["A", "open:wall", "chan:1", "tell"], ["B", "open:wall", "peel", "press:2"]],
  s17: () => [["A", "open:strips", "warn", "open:grille", "grad", "mit"], ["B", "open:grille", "want", "ask1"], ["A", "now"], ["B", "ask2", "open:glass", "keep:mitten"], ["A", "tall", "open:glass", "keep:card"]],
  s18: (e = "home") => [["B", "open:seat", "eye:lens", "shoot"], ["A", "open:niche", "eye:lens", "save"], ["B", "lens:1", "shoot"], ["A", "chair:1", "save"], ["B", "curtain", "palm", "shoot"], ["A", "hand", "save", "open:fate", `vote:${e}`], ["B", "open:fate", `vote:${e}`], ["A", "open:grille", "smile"], ["B", "open:seat", "smileB", "shoot"], ["A", "open:niche", "save"]],
  home: () => [["A", "open:mom", "horns"], ["B", "open:milk", "cheek"]],
  archive: () => [["A", "open:case", "cardigan", "open:glass", "age"], ["B", "open:glass", "hat"]],
};
