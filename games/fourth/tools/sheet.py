#!/usr/bin/env python3
"""Контрольный лист: python3 tools/sheet.py выход.png ширина_клетки столбцов id1 id2 ..."""
import sys
from PIL import Image, ImageDraw
out, w, cols, ids = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = []
for i in ids:
    try: ims.append((i, Image.open(f"assets/game/{i}.png")))
    except FileNotFoundError: print("нет", i)
h = max(round(w * im.height / im.width) for _, im in ims)
h = min(h, int(w * 1.3))
s = Image.new("RGB", (cols * w, -(-len(ims) // cols) * h), (90, 110, 120)); d = ImageDraw.Draw(s)
for n, (i, im) in enumerate(ims):
    t = im.convert("RGBA"); t.thumbnail((w - 6, h - 6)); s.paste(t, (n % cols * w + 3, n // cols * h + 3), t); d.text((n % cols * w + 6, n // cols * h + 4), f"{i} {im.size} {im.mode}", fill=(255, 220, 0))
s.save(out)
