"""Временные картинки вместо рисунков, которых ещё нет в sources/tex/podlednoe: python3 tools/stand.py (после tex.py и cut.py)"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); S = H + '/../../../sources/tex/podlednoe/'; O = H + '/../public/tex/'; N = 512; random.seed(4); R = np.random.default_rng(4)
src = lambda n, c=(1, 1, 1): Image.fromarray((np.asarray(Image.open(S + n + '.png').convert('RGB').resize((N, N)), float) * c).clip(0, 255).astype('u1'))
def fog(n, k): # бесшовные пятна
    y, x = np.mgrid[0:n, 0:n] / n * 2 * math.pi; a = 0
    for i in range(1, 9): a = a + math.sin(i * 7.1) / i * np.sin(R.integers(1, 2 + i) * x + R.integers(1, 2 + i) * y + R.random() * 6) + np.cos(R.integers(1, 2 + i) * x - i * y + i) / i
    a = (a - a.min()) / (a.max() - a.min()); return a ** k
def cut(im): a = np.asarray(im.convert('RGB'), float); m = a.max(-1); return Image.fromarray(np.dstack([a * (255 / np.maximum(m, 1))[..., None], m]).clip(0, 255).astype('u1'))
def star(d, c=26):
    for i in range(c):
        a = i / c * 6.28; p = [(256, 256)] + [(256 + math.cos(a + random.uniform(-.09, .09)) * k * 30, 256 + math.sin(a + random.uniform(-.09, .09)) * k * 30) for k in range(1, 9)]
        for k in range(8): d.line(p[k:k + 2], fill=(230 - k * 22,) * 3, width=max(1, 4 - k // 2))
def black(f, w=N): im = Image.new('RGB', (w, w)); f(ImageDraw.Draw(im)); return im
def face(d, w, dark): [d.ellipse([x - 44, 190, x + 44, 236], fill=dark) for x in (165, 347)]; d.ellipse([190, 345, 322, 385], fill=dark); d.polygon([(256, 210), (222, 315), (290, 315)], fill=w)
def fissure(d):
    P = [(random.random() * N, random.random() * N) for _ in range(40)]
    for p in P:
        for q in sorted(P, key=lambda q: math.dist(p, q))[1:4]: d.line([p, q], fill=(255,) * 3, width=2)
def bubbles(d):
    for _ in range(60): r = random.choice([3, 5, 8, 14, 24]); x, z = random.uniform(30, 480), random.uniform(30, 480); d.ellipse([x - r, z - r, x + r, z + r], fill=(130,) * 3, outline=(230,) * 3)
def lights(c, y, step, w=1024):
    def f(d):
        d.rectangle([0, y, w, y + 14], fill=(12, 14, 18))
        for x in range(8, w, step): k = random.randint(0, 10); d.ellipse([x - 2, y - 2 - k, x + 2, y + 2 - k], fill=c)
    return f
def crack(): y = np.linspace(0, 1, N)[:, None]; g = np.clip(255 * (1.1 - 1.4 * y - .9 * np.kron(R.random((32, 128)), np.ones((16, 4))) * y ** .5), 0, 255); return cut(Image.fromarray(np.dstack([g] * 3).astype('u1')).filter(ImageFilter.GaussianBlur(3)))
def on(base, f): im = base.copy(); f(ImageDraw.Draw(im)); return im.filter(ImageFilter.GaussianBlur(1))
def eye():
    y, x = np.mgrid[-1:1:512j, -1:1:512j]; r = np.hypot(x, y); a = np.arctan2(y, x); v = 205 + 14 * np.sin(a * 46) * r - 150 * np.exp(-(r / .2) ** 4); return Image.fromarray((np.dstack([v, v * 1.02, v * 1.0]) * (r < 1)[..., None]).clip(0, 255).astype('u1'))
def fish(d): d.ellipse([20, 170, 410, 342], fill=(150, 150, 135)); d.polygon([(390, 256), (500, 170), (470, 256), (500, 342)], fill=(120, 115, 100)); d.ellipse([70, 225, 92, 247], fill=(20, 20, 20))
def sonar(d): d.rectangle([0, 400, N, N], fill=(190, 70, 20)); d.arc([20, 190, 490, 520], 190, 350, fill=(235, 225, 120), width=34); d.ellipse([235, 150, 275, 190], fill=(250, 245, 190)); [d.line([(x, 0), (x, 220)], fill=(110, 150, 200)) for x in range(60, 480, 58)]
def scheme(d):
    d.ellipse([60, 270, 450, 420], outline=(60, 60, 70), width=4); d.ellipse([240, 300, 270, 330], outline=(60, 60, 70), width=4); d.line([(30, 170), (480, 180)], fill=(60, 60, 70), width=4)
    for x in range(70, 470, 56): d.rectangle([x, 145, x + 24, 170], outline=(60, 60, 70), width=3); d.line([(x + 12, 170), (x + 12, 290)], fill=(90, 90, 100), width=2)
def photo(d):
    d.rectangle([24, 24, 488, 488], fill=(196, 188, 170)); d.rectangle([24, 24, 488, 230], fill=(176, 178, 170))
    for i in range(7): x = 70 + i * 60; d.rectangle([x - 18, 240, x + 18, 380], fill=(70 + i * 6, 72, 80)); d.ellipse([x - 13, 208, x + 13, 240], fill=(190, 150, 125))
sky = lambda: Image.fromarray((np.dstack([26 * k + 5 for k in [fog(N, 1.6)]] * 3) * (.8, 1, 1.35)).clip(0, 255).astype('u1'))
MAKE = {'crack': crack, 'crackle': lambda: cut(black(star)), 'fissure': lambda: cut(black(fissure)), 'bubbles': lambda: cut(black(bubbles)), 'sky': sky, 'eye': eye, 'maw': lambda: src('belly', (.75, .8, .72)), 'shore': lambda: cut(black(lights((255, 190, 110), 512, 23), 1024)), 'bridge': lambda: cut(black(lights((255, 150, 60), 512, 34), 1024)), 'fish': lambda: cut(black(fish)),
        **{f'face{i}': (lambda i=i: on(src('flesh', (.92, .84 + .02 * i, .8)), lambda d: face(d, (165, 135, 125), (70, 48, 46)))) for i in range(3)}, 'buran': lambda: src('steel', (1.1, .95, .6)), 'rubber': lambda: src('felt', (.3, .3, .32)), 'box': lambda: src('wood', (.95, .85, .7)), 'canister': lambda: src('plastic', (.8, .7, .7)), 'battery': lambda: src('felt', (.35, .37, .42)), 'flare': lambda: src('plastic', (1, .75, .7)),
        'stove': lambda: on(src('iron', (.6, .6, .6)), lambda d: d.rectangle([130, 130, 380, 330], outline=(255, 120, 30), width=8)), 'radio': lambda: on(src('steel', (.6, .65, .6)), lambda d: (d.ellipse([40, 110, 250, 390], fill=(30, 32, 32)), d.rectangle([300, 120, 470, 210], fill=(20, 40, 30)), d.ellipse([310, 280, 370, 380], fill=(25, 25, 25)), d.ellipse([400, 280, 460, 380], fill=(25, 25, 25)))),
        'sonar': lambda: on(Image.new('RGB', (N, N), (14, 26, 70)), sonar), 'scheme': lambda: on(src('paper'), scheme), 'photo': lambda: on(src('paper'), photo)}
for n, f in MAKE.items():
    if not os.path.exists(S + n + '.png'): f().save(O + n + '.webp', quality=80); print('временно:', n)
