#!/usr/bin/env python3
"""Газета в сцене 03: из art/source/news_wall.png берём только пятно на стене, остальная кабина остаётся прежней."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "art/source", ROOT / "assets/game"
base = Image.open(OUT / "booth_A.png").convert("RGB")
W, H = base.size
new = Image.open(SRC / "news_wall.png").convert("RGB").resize((W, H), Image.LANCZOS)
mask = Image.new("L", (W, H))
ImageDraw.Draw(mask).rectangle((W * .185, H * .52, W * .298, H * .86), fill=255)
base.paste(new, (0, 0), mask.filter(ImageFilter.GaussianBlur(5)))
base.save(OUT / "booth_news_A.png")
news = Image.open(SRC / "news.png").convert("RGBA")
news.putalpha(news.getchannel("A").point(lambda a: 255 if a > 200 else 0))
news.crop(news.getchannel("A").getbbox()).resize((512, 512), Image.LANCZOS).save(OUT / "obj_news.png")
