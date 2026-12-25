"""Лист для проверки: python3 tools/sheet.py куда.png картинка..."""
import sys
from PIL import Image, ImageDraw
f = sys.argv[2:]; c = 7; S = Image.new('RGB', (c * 260, -(-len(f) // c) * 280)); d = ImageDraw.Draw(S)
for i, p in enumerate(f): S.paste(Image.open(p).convert('RGB').resize((256, 256)), (i % c * 260, i // c * 280)); d.text((i % c * 260 + 4, i // c * 280 + 260), p.split('/')[-1], fill='white')
S.save(sys.argv[1])
