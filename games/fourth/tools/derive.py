#!/usr/bin/env python3
"""Производные кадры из утверждённой графики (исходники не меняются)."""
from PIL import Image, ImageFilter
G = "assets/game/"
# Алиби до сцены 07: нижняя часть плаща с катушкой вне кадра.
im = Image.open(G + "photo_alibi.png"); w, h = im.size
ch = int(h * .68); cw = ch * 4 // 3; im.crop((int(w * .2), 0, int(w * .2) + cw, ch)).save(G + "photo_alibi_top.png")
# Настил 2006 после того, как Вера сняла варежку: на балке только гвоздь.
im = Image.open(G + "walk_A.png").convert("RGB"); w, h = im.size
x0, x1, y0, y1 = int(w * .700), int(w * .790), int(h * .425), int(h * .66)
src = im.crop((x0, y0 - (y1 - y0), x1, y0))
mask = Image.new("L", src.size, 0); mask.paste(255, (5, 5, src.width - 5, src.height - 5)); mask = mask.filter(ImageFilter.GaussianBlur(4))
im.paste(src, (x0, y0), mask); im.save(G + "walk_A2.png")
