"""sources/tex/*.png -> apps/client/public/tex/*.webp, 512 px, края сшиты. python3 tools/tex.py"""
import os
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); N = 512; O = f'{R}/apps/client/public/tex'; os.makedirs(O, exist_ok=True)
GREY = {'cloth': .72, 'knit': .7, 'hair': .62, 'paintmetal': .74, 'skin': .86, 'leather': .7, 'pale': .78, 'wood': .6}  # средняя яркость: оттенок даёт цвет вершин
for f in sorted(os.listdir(f'{R}/sources/tex')):
    n = f[:-4]; im = Image.open(f'{R}/sources/tex/{f}').convert('RGB')
    if n in ('evac', 'notice'): im.resize((N, N), Image.LANCZOS).save(f'{O}/{n}.webp', quality=82); continue
    if n == 'notches': w, h = im.size; k = min(h, w // 2); im.crop(((w - 2 * k) // 2, (h - k) // 2, (w + 2 * k) // 2, (h + k) // 2)).resize((1024, 512), Image.LANCZOS).save(f'{O}/{n}.webp', quality=84); continue
    if n == 'spruce':
        a = np.asarray(im.resize((N, N), Image.LANCZOS), float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.clip((np.minimum(r, b) - g) / 90, 0, 1); al = 1 - m; g2 = a.copy(); lim = g * 1.08; g2[..., 0] = np.minimum(r, lim); g2[..., 2] = np.minimum(b, g * .95); g2[al < .3] = (28, 48, 34); Image.fromarray(np.dstack([g2, al * 255]).clip(0, 255).astype('u1')).save(f'{O}/{n}.webp', quality=82); continue
    a = np.asarray(im.resize((N + 64, N + 64), Image.LANCZOS), float); k = np.linspace(0, 1, 64); b = a[:, :N].copy(); b[:, :64] = a[:, N:] * (1 - k)[None, :, None] + a[:, :64] * k[None, :, None]; c = b[:N].copy(); c[:64] = b[N:] * (1 - k)[:, None, None] + b[:64] * k[:, None, None]; a = c
    if GREY.get(n): l = a.mean(-1, keepdims=True); a = (l + (a - l) * (.5 if n == 'wood' else .2 if n in ('skin', 'leather') else .25)) * GREY[n] * 255 / l.mean(); a = np.clip(a.mean((0, 1)) + (a - a.mean((0, 1))) * .8, 0, 255)
    Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'{O}/{n}.webp', quality=78)
print(sum(os.path.getsize(p.path) for p in os.scandir(O)) // 1024, 'КБ')
