#!/usr/bin/env python3
"""Детали интерфейса у Codex: рамы по эпохам (2x2), материалы для схем и недостающие предметы (3x2).

  python3 tools/ui_art.py run future|past|mat|obj    заказать art/source/ui_<лист>.png
  python3 tools/ui_art.py slice              нарезать всё, что есть
"""
import subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART, OUT = ROOT / "art", ROOT / "client/src/ui"
CODEX = "/usr/lib/chatgpt/resources/codex"
LOOK = {
    "future": ("booth_A", "corroded dark steel with remnants of chipped teal enamel, rust in the seams, cold light"),
    "past": ("booth_B", "dark varnished walnut wood bound with worn aged brass, warm lamp light"),
}
PARTS = ["frame", "slot", "slot_on", "button"]
PROMPT = """Codex, сгенерируй готовые элементы интерфейса для игры «Четвёртый снимок» встроенным инструментом генерации изображений. Верни изображение PNG, а не код отрисовки.
Один PNG 1:1, четыре отдельных элемента в точной сетке 2 столбца x 2 строки, по одному в центре каждой квадратной ячейки. Вокруг каждого элемента пустое прозрачное поле около 8% ячейки. Без разделителей, без теней наружу, без свечения наружу.
Референс - {ref}.png: материалы и палитра.
Общий стиль: Original cinematic pixel art, 1990s point and click game inventory interface, hand crafted heavy physical object, {mat}, strictly frontal orthographic view, straight edges parallel to the canvas, symmetrical, no text, no glyphs, no digits, no logos, no watermark, no neon, no 3D render.

1 (сверху слева). Square ornate inventory panel frame. Massive border of even thickness, about 14% of the side, forged corner brackets with rivets only in the corners, plain repeating straight edges between the corners. The inside is a flat very dark worn surface, almost uniform, no objects.
2 (сверху справа). Square empty inventory slot. Thin bevelled metal rim about 8% of the side, deep recessed dark interior with inner shadow, empty.
3 (снизу слева). The same slot, same size and rim, but selected: the rim is polished bright, the recess is softly lit from inside with warm amber light.
4 (снизу справа). Wide horizontal rectangular blank button plate, proportion 3:1, bevelled rim, one small rivet at the middle of the left edge and one at the middle of the right edge, calm dark empty middle for a caption.

Технически: сгенерируй одно изображение и скопируй итоговый PNG с альфа-каналом в source/ui_{era}.png (текущая папка - art). Другие файлы не трогай, код не пиши."""

STYLE = "Original cinematic pixel art, 1990s Eastern European point and click psychological mystery, Soviet provincial river terminal built in 1962, hand clustered pixels, subtle ordered dithering, low saturation, matte worn surfaces, no text, no glyphs, no digits, no logos, no watermark, no neon, no 3D render"
MATS = ["steel", "enamel", "wood", "paper", "green", "dark"]
OBJS = ["obj_acceptor", "obj_stool", "obj_door", "obj_camera", "obj_sponge", "obj_clock"]
HEAD = "Codex, сгенерируй готовую игровую графику для «Четвёртого снимка» встроенным инструментом генерации изображений. Верни изображение PNG, а не код отрисовки. Референс - booth_B.png: фактура и палитра.\n"
TAIL = "\n\nТехнически: сгенерируй одно изображение и скопируй итоговый PNG в source/ui_{era}.png (текущая папка - art). Другие файлы не трогай, код не пиши."
SHEETS = {
    "mat": HEAD + f"""Один непрозрачный PNG 3:2. Шесть плоских фактур в точной сетке 3 столбца x 2 строки, каждая целиком заполняет свою квадратную ячейку до краёв, без полей, рамок и разделителей. Это материалы для заливки деталей: равномерный ровный свет, фронтальный вид, без предметов, без крупных пятен и без виньетки, контраст низкий, чтобы поверх читались значки.
Стиль: {STYLE}.
Слева направо, сначала верх: 1 dark blue-grey brushed steel plate, light scratches. 2 muted grey-teal enamel paint with tiny chips. 3 dark brown varnished wooden planks with horizontal grain. 4 aged cream paper with faint fibres and stains. 5 dull olive green painted metal. 6 almost black wet concrete.""",
    "obj": HEAD + f"""Один прозрачный PNG 3:2. Шесть отдельных предметов в точной сетке 3 столбца x 2 строки, по одному в центре квадратной ячейки, вокруг каждого пустое прозрачное поле не менее 8%. Без разделителей, теней и свечения наружу.
Стиль: {STYLE}, strictly frontal view, soft upper left light.
Слева направо, сначала верх: 1 coin acceptor of an old photo booth: worn steel plate with four screws and one narrow vertical slot in the centre. 2 simple round wooden photo booth stool with a folded newspaper on the seat, side view at eye level. 3 tall narrow old brown wooden service door, closed, three dark steel hinges on its left edge at one sixth, one half and five sixths of the height, no handle, no bolt. 4 compact silver digital camera of 2005, front view. 5 wet yellow laboratory sponge. 6 round station wall clock, blank cream dial with twelve small dot marks, steel rim, WITHOUT hands.""",
}


def run(era):
    ref, mat = LOOK.get(era, ("booth_B", ""))
    target = ART / f"source/ui_{era}.png"
    if not target.exists():
        r = subprocess.run([CODEX, "exec", "-s", "workspace-write", "--skip-git-repo-check", "-C", str(ART), "-i", str(ROOT / f"assets/game/{ref}.png"), "-"],
                           input=(SHEETS[era] + TAIL if era in SHEETS else PROMPT).format(ref=ref, mat=mat, era=era), text=True, capture_output=True, timeout=900)
        (ART / f"review/ui_{era}.log").write_text(r.stdout[-4000:] + "\n---\n" + r.stderr[-4000:])
    print(era, "ok" if target.exists() else "НЕТ ФАЙЛА, см. art/review")


def cut():
    OUT.mkdir(exist_ok=True)
    for era in LOOK:
        im = Image.open(ART / f"source/ui_{era}.png").convert("RGBA")
        w, h = im.size
        for i, name in enumerate(PARTS):
            c, r = i % 2, i // 2
            cell = im.crop((w * c // 2, h * r // 2, w * (c + 1) // 2, h * (r + 1) // 2))
            cell = cell.crop(cell.getchannel("A").point(lambda a: 255 if a > 200 else 0).getbbox())
            size = (384, 384) if name == "frame" else (384, round(384 * cell.height / cell.width)) if name == "button" else (160, 160)
            cell.resize(size, Image.LANCZOS).save(OUT / f"{era}_{name}.webp", quality=88)
            print(era, name, cell.size, "->", size)
    pub = ROOT / "client/public/ui"
    for era, names in (("mat", MATS), ("obj", OBJS)):
        src = ART / f"source/ui_{era}.png"
        if not src.exists():
            continue
        im = Image.open(src).convert("RGBA")
        w, h = im.size
        for i, name in enumerate(names):
            c, r = i % 3, i // 3
            cell = im.crop((w * c // 3, h * r // 2, w * (c + 1) // 3, h * (r + 1) // 2))
            if era == "obj":
                cell.putalpha(cell.getchannel("A").point(lambda a: 255 if a > 200 else 0))  # вокруг вещей бывает свечение
                cell.crop(cell.getchannel("A").point(lambda a: 255 if a > 200 else 0).getbbox()).save(ROOT / f"assets/game/{name}.png")
                continue
            m = cell.width // 30  # край ячейки может захватить соседнюю
            cell = cell.convert("RGB").crop((m, m, cell.width - m, cell.height - m)).resize((240, 240), Image.LANCZOS)
            tile = Image.new("RGB", (480, 480))  # зеркальная укладка: повтор без швов
            for k, t in enumerate((cell, cell.transpose(Image.FLIP_LEFT_RIGHT), cell.transpose(Image.FLIP_TOP_BOTTOM), cell.transpose(Image.ROTATE_180))):
                tile.paste(t, (k % 2 * 240, k // 2 * 240))
            pub.mkdir(parents=True, exist_ok=True)
            tile.save(pub / f"{name}.webp", quality=82)


if __name__ == "__main__":
    run(sys.argv[2]) if sys.argv[1] == "run" else cut()
