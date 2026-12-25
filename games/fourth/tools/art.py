#!/usr/bin/env python3
"""Графика: разбор запросов из docs/SCENARIO-v1.md, заказ у Codex, нарезка листов.

  python3 tools/art.py extract          запросы -> art/requests, art/QUEUE.md
  python3 tools/art.py run C01 C02      заказать (готовые исходники пропускает)
  python3 tools/art.py slice [C01 ...]  нарезать исходники в assets/game
"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART, SRC, REQ, OUT = ROOT / "art", ROOT / "art/source", ROOT / "art/requests", ROOT / "assets/game"
CODEX = "/usr/lib/chatgpt/resources/codex"


def orders():
    text = (ROOT / "docs/SCENARIO-v1.md").read_text()
    res = {}
    for m in re.finditer(r"^### (C\d\d) · (.+?)\n(.*?)```text\n(.*?)```", text, re.S | re.M):
        cid, ids, note, prompt = m.groups()
        ids = [i.strip() for i in ids.split("·")]
        refs = re.search(r"^Референсы.*$", prompt, re.M).group(0)
        res[cid] = dict(ids=ids, note=note.strip(), prompt=prompt.strip(), refs=re.findall(r"(\w+)\.png", refs))
    return res


def grid(cid):
    n = int(cid[1:])
    return (1, 2) if n <= 12 else (2, 2) if n <= 14 else (3, 2) if n <= 19 else (1, 1)


def manifest(all_orders):
    data = []
    for cid, o in all_orders.items():
        src = SRC / f"{cid}.png"
        size = Image.open(src).size if src.exists() else None
        for i, name in enumerate(o["ids"]):
            p = OUT / f"{name}.png"
            data.append(dict(id=name, order=cid, cell=i, source_size=size, depends=o["refs"],
                             size=Image.open(p).size if p.exists() else None,
                             status="ready" if p.exists() else "missing", path=f"assets/game/{name}.png", note=o["note"]))
    (ART / "manifest.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    lines = ["# Очередь графики", "", "| Заказ | Файлы | Зависит от | Исходник |", "|---|---|---|---|"]
    for cid, o in all_orders.items():
        lines.append(f"| {cid} | {', '.join(o['ids'])} | {', '.join(o['refs']) or '-'} | {'есть' if (SRC / f'{cid}.png').exists() else 'нет'} |")
    (ART / "QUEUE.md").write_text("\n".join(lines) + "\n")


def is_transparent(im):
    return im.mode == "RGBA" and im.getchannel("A").getextrema()[0] < 20


def slice_one(cid, o):
    im = Image.open(SRC / f"{cid}.png")
    cols, rows = grid(cid)
    w, h = im.size
    for i, name in enumerate(o["ids"]):
        c, r = i % cols, i // cols
        cell = im.crop((w * c // cols, h * r // rows, w * (c + 1) // cols, h * (r + 1) // rows))
        if int(cid[1:]) in range(13, 20):
            cell = cell.convert("RGBA")
            if is_transparent(cell):
                box = cell.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
                cell = cell.crop(box) if box else cell
        else:
            cell = cell.convert("RGB")
            ratio = 16 / 9 if rows == 2 else 4 / 3
            cw, ch = cell.size
            if cw / ch > ratio:
                nw = round(ch * ratio); cell = cell.crop(((cw - nw) // 2, 0, (cw - nw) // 2 + nw, ch))
            else:
                nh = round(cw / ratio); cell = cell.crop((0, (ch - nh) // 2, cw, (ch - nh) // 2 + nh))
        cell.save(OUT / f"{name}.png")


def run(cid, o):
    target = SRC / f"{cid}.png"
    if target.exists():
        return True
    cmd = [CODEX, "exec", "-s", "workspace-write", "--skip-git-repo-check", "-C", str(ART)]
    for ref in o["refs"]:
        p = OUT / f"{ref}.png"
        if p.exists():
            cmd += ["-i", str(p)]
    text = o["prompt"] + f"\n\nТехнически: сгенерируй одно изображение и скопируй итоговый PNG в source/{cid}.png (текущая папка - art). Другие файлы не трогай, код не пиши."
    r = subprocess.run(cmd + ["-"], input=text, text=True, capture_output=True, timeout=900)
    (ART / "review" / f"{cid}.log").write_text(r.stdout[-4000:] + "\n---\n" + r.stderr[-4000:])
    print(cid, "ok" if target.exists() else "НЕТ ФАЙЛА", flush=True)
    return target.exists()


if __name__ == "__main__":
    cmd, ids = sys.argv[1], sys.argv[2:]
    allo = orders()
    if cmd == "extract":
        for cid, o in allo.items():
            (REQ / f"{cid}.md").write_text(f"# {cid}\n\nФайлы: {', '.join(o['ids'])}\n\n{o['note']}\n\n```text\n{o['prompt']}\n```\n")
    for cid in ids or allo:
        if cmd == "run":
            if not run(cid, allo[cid]):
                print("остановлено: см. art/review/" + cid + ".log"); break
            slice_one(cid, allo[cid])
        if cmd == "slice" and (SRC / f"{cid}.png").exists():
            slice_one(cid, allo[cid])
    manifest(allo)
