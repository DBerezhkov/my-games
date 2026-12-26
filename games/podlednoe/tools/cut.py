"""Рисунки Codex на чёрном фоне -> webp с прозрачностью по яркости. python3 tools/cut.py (после tools/tex.py podlednoe)"""
import os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); S = H + '/../../../sources/tex/podlednoe/'; O = H + '/../public/tex/'
# имя: (сторона, порог чёрного, усиление, сшить края)
L = {'crack': (512, 10, 1.5, 'x'), 'crackle': (512, 14, 1.4, ''), 'fissure': (512, 22, 1.6, 'xy'), 'bubbles': (512, 26, 1.6, 'xy'), 'fish': (512, 9, 6, ''), 'moon': (512, 6, 1.3, ''), 'shore': (1024, 7, 1.7, 'x'), 'bridge': (1024, 7, 1.7, 'x')}
for n, (N, lo, k, sew) in L.items():
    if not os.path.exists(S + n + '.png'): print('нет', n); continue
    a = np.asarray(Image.open(S + n + '.png').convert('RGB').resize((N + 64, N + 64), Image.LANCZOS), float); w = np.linspace(0, 1, 64)
    b = a[:, :N].copy()
    if 'x' in sew: b[:, :64] = a[:, N:] * (1 - w)[None, :, None] + a[:, :64] * w[None, :, None]
    c = b[:N].copy()
    if 'y' in sew: c[:64] = b[N:] * (1 - w)[:, None, None] + b[:64] * w[:, None, None]
    if not sew: c = np.asarray(Image.open(S + n + '.png').convert('RGB').resize((N, N), Image.LANCZOS), float)
    m = c.max(-1); al = np.clip((m - lo) * k, 0, 255); col = c * (255 / np.maximum(m, 1))[..., None] * .92 if n not in ('fish',) else c
    if n in ('moon', 'shore', 'bridge'): col = np.clip(c * (255 / np.maximum(al, 24))[..., None], 0, 255)
    Image.fromarray(np.dstack([col, al]).clip(0, 255).astype('u1')).save(O + n + '.webp', quality=82)
    print(n, os.path.getsize(O + n + '.webp') // 1024, 'КБ')
