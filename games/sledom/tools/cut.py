"""Рисунки, которым мало общей обработки: вырезать фон, оставить крупный размер. Из корня: python3 games/sledom/tools/cut.py"""
import os
import numpy as np
from PIL import Image, ImageFilter
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = os.path.join(G, '../../sources/tex/sledom'); T = os.path.join(G, 'public/tex')
def src(n, size): return np.asarray(Image.open(f'{S}/{n}.png').convert('RGB').resize((size, size), Image.LANCZOS), float)
def put(n, a, q=82): Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'{T}/{n}.webp', quality=q)
for n in ('branch', 'bush', 'print'): # розовый фон в прозрачность, розовую кайму по краю убрать
    if not os.path.exists(f'{S}/{n}.png'): continue
    a = src(n, 512); r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = np.clip((np.minimum(r, b) - g) / 150, 0, 1); al = np.clip((.62 - k) * 3.2, 0, 1) * 255
    m = np.minimum(r, b) - g; fix = np.clip(m, 0, None); a[..., 0] -= fix * .95; a[..., 2] -= fix * .8
    if n == 'print': # след должен совпасть с краями вырезанной сетки
        ys, xs = np.where(al > 128); im = Image.fromarray(np.dstack([a, al]).clip(0, 255).astype('u1')).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); h = 500; w = int(im.width * h / im.height); o = Image.new('RGBA', (512, 512)); o.paste(im.resize((w, h), Image.LANCZOS), ((512 - w) // 2, 6)); a = np.asarray(o, float); al = a[..., 3]; a = a[..., :3]
    # под прозрачным - цвет соседей, чтобы не светилась кайма
    o = Image.fromarray(np.dstack([a, al]).clip(0, 255).astype('u1')); bg = np.zeros((512, 512, 3)); w8 = np.zeros((512, 512, 1))
    for rad in (4, 16, 64): pre = np.asarray(Image.fromarray((a * (al[..., None] / 255)).clip(0, 255).astype('u1')).filter(ImageFilter.GaussianBlur(rad)), float); wa = np.asarray(Image.fromarray(al.astype('u1')).filter(ImageFilter.GaussianBlur(rad)), float)[..., None] / 255; q = np.clip(wa * 20, 0, 1) * (1 - w8); bg += pre / np.maximum(wa, .01) * q; w8 += q
    put(n, np.dstack([np.where(al[..., None] > 200, a, bg), al]), 84)
if os.path.exists(f'{S}/flame.png'): a = src('flame', 512); al = np.clip(a.max(-1) * 1.5 - 20, 0, 255); put('flame', np.dstack([a / np.maximum(al[..., None] / 255, .15), al]))
for n in ('sky', 'dawn'): # небо видно крупно, края по кругу сшить
    if not os.path.exists(f'{S}/{n}.png'): continue
    a = src(n, 1152)[64:1088]; k = np.linspace(0, 1, 128)[None, :, None]; b = a[:, :1024].copy(); b[:, :128] = a[:, 1024:] * (1 - k) + a[:, :128] * k; put(n, b, 80)
