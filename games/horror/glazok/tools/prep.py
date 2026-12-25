"""Готовит img/*.png из img/raw: чистит артефакты и выравнивает варианты по контуру основы."""
import os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'img'); R = os.path.join(D, 'raw')
op = lambda f: Image.open(os.path.join(R, f)).convert('RGBA')
def clean(im, top=0):
    px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if y < top or (y > h - 14 and r > 165 and g > 165 and b > 165): px[x, y] = (0, 0, 0, 0)
    return im
def fit(var, base):
    """Вырезать вариант по контуру и растянуть на контур основы."""
    bb, vb = base.getbbox(), var.getbbox(); out = Image.new('RGBA', base.size)
    out.alpha_composite(var.crop(vb).resize((bb[2] - bb[0], bb[3] - bb[1]), Image.NEAREST), (bb[0], bb[1])); return out
def down(im):
    """Сдвинуть вниз, чтобы низ фигуры был у нижнего края: срез уходит за край глазка."""
    dy = im.size[1] - im.getbbox()[3]; out = Image.new('RGBA', im.size); out.alpha_composite(im, (0, dy)); return out, dy
def snow(im, seed):
    """Снег на верхних краях фигуры: макушка и плечи."""
    import random; rnd = random.Random(seed); px = im.load(); w, h = im.size; out = Image.new('RGBA', im.size); po = out.load()
    for x in range(w):
        for y in range(1, h - 30):
            if px[x, y][3] > 200 and px[x, y - 1][3] < 60 and rnd.random() < .75:
                for k in range(rnd.choice((1, 2, 2, 3))):
                    if y + k < h: po[x, y + k] = (228, 236, 232, 255) if rnd.random() < .8 else (190, 205, 205, 255)
                if rnd.random() < .3 and y > 1: po[x, y - 1] = (228, 236, 232, 255)
    return out
def fade(im, n=22):
    """Низ фигуры плавно уходит в темноту."""
    px = im.load(); w, h = im.size
    for y in range(h - n, h):
        k = (h - y) / n
        for x in range(w):
            r, g, b, a = px[x, y]; px[x, y] = (int(r * k), int(g * k), int(b * k), a)
    return im
TOP = {'lyokha': 12}
for i, n in enumerate(['marina', 'matvey', 'lyokha', 'olya', 'palych', 'zina']):
    base, dy = down(clean(op(n + '_1.png'), TOP.get(n, 0))); fade(base.copy()).save(os.path.join(D, n + '.png')); print(n, 'dy', dy)
    snow(base, i).save(os.path.join(D, n + '_snow.png'))
    for t in ['eyes', 'smile']: fade(fit(clean(op(f'{n}_{t}_1.png'), TOP.get(n, 0)), base)).save(os.path.join(D, f'{n}_{t}.png'))
pairs = {'hand': ('hand_2.png', None), 'hand7': ('hand7_3.png', 'hand'), 'closet': ('closet_1.png', None), 'closet_open': ('closet_open_1.png', 'closet'),
         'mirror': ('mirror_1.png', None), 'mirror_fig': ('mirror_fig_3.png', 'mirror'), 'photo': ('photo_3.png', None), 'photo4': ('photo4_1.png', 'photo'),
         'rack': ('rack_1.png', None), 'rack3': ('rack3_1.png', 'rack'), 'boots': ('boots_2.png', None), 'boots2': ('boots2_1.png', 'boots')}
for name, (f, base) in pairs.items():
    im = clean(op(f)); im = fit(im, Image.open(os.path.join(D, base + '.png'))) if base and name not in ('boots2', 'rack3', 'hand7') else im
    im.save(os.path.join(D, name + '.png'))
for f in ['landing_1.png', 'hall_1.png']: op(f).save(os.path.join(D, f.replace('_1', '')))
print('ok', sorted(os.listdir(D)))
