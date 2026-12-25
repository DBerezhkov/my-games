"""Текстуры дома, бесшовные. python3 tools/textures.py [папка для листа проверки]"""
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tex'); N = 512; R = np.random.default_rng(11)
def nz(beta=1.6, n=N, sx=1, sy=1):
    f = np.fft.fftfreq(n)[:, None] * sy, np.fft.fftfreq(n)[None] * sx; k = np.hypot(*f); k[0, 0] = 1; a = np.fft.ifft2(np.fft.fft2(R.standard_normal((n, n))) / k ** beta).real; a -= a.mean(); return a / a.std()
Y, X = np.mgrid[0:N, 0:N] / N
def col(c, m): return np.array(c, float)[None, None] * m[..., None]
def grime(a, k=.12, spots=.5):
    m = 1 + k * nz(1.7) + .03 * nz(.3); s = nz(2.0); m *= 1 - spots * np.clip(s - 1.0, 0, 1) * .55; return a * np.clip(m, .15, 1.6)[..., None]
def save(n, a, q=82): Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'{O}/{n}.webp', quality=q)
def draw(fn, base, ss=2):
    i = Image.new('RGB', (N * ss, N * ss), base); d = ImageDraw.Draw(i)
    def w(shape): # рисунок с заворотом через край
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1): shape(d, ox * N * ss, oy * N * ss, ss)
    fn(w); return np.asarray(i.resize((N, N), Image.LANCZOS), float)
def floral(base, flower, leaf, seed, n=16):
    r = np.random.default_rng(seed)
    def f(w):
        for gx in range(4):
            for gy in range(4):
                cx, cy = gx * 128 + (64 if gy % 2 else 0) + 32, gy * 128 + 64
                def s(d, ox, oy, k):
                    for a in range(4): t = a * math.pi / 2 + .5; x, y = cx + math.cos(t) * 30, cy + math.sin(t) * 30; d.ellipse([(x - 9) * k + ox, (y - 4) * k + oy, (x + 9) * k + ox, (y + 4) * k + oy], fill=leaf)
                    d.line([(cx * k + ox, cy * k + oy), ((cx + 26) * k + ox, (cy + 52) * k + oy)], fill=leaf, width=2 * k)
                    for a in range(6): t = a * math.pi / 3; x, y = cx + math.cos(t) * 13, cy + math.sin(t) * 13; d.ellipse([(x - 9) * k + ox, (y - 9) * k + oy, (x + 9) * k + ox, (y + 9) * k + oy], fill=flower)
                    d.ellipse([(cx - 5) * k + ox, (cy - 5) * k + oy, (cx + 5) * k + ox, (cy + 5) * k + oy], fill=(150, 120, 60))
                w(s)
    return draw(f, base)
def drips(a, k=.35): return a * (1 - k * np.clip(nz(1.5, sx=3.5, sy=.35) - .7, 0, 1.4) / 1.4)[..., None]
save('floral', drips(grime(floral((150, 138, 108), (128, 70, 62), (92, 104, 72), 1), .14)))
save('blueroom', drips(grime(floral((112, 124, 132), (150, 140, 110), (74, 92, 100), 2), .15)))
st = np.where((X * 16 % 1) < .5, 1.0, .82) * np.where((X * 16 % 1) < .06, .6, 1); save('stripe', drips(grime(col((134, 112, 78), st), .15)))
save('green', drips(grime(col((74, 98, 82), 1 + .05 * nz(.8)), .12, .8), .5))
save('plaster', drips(grime(col((158, 152, 138), 1 + .04 * nz(.9)), .12, .9), .25)); save('ceil', grime(col((140, 134, 120), 1 + .03 * nz(.8)), .12, 1.1))
def planks(c, n, var=.16, gap=.25, horiz=False):
    A = X if not horiz else Y; i = (A * n).astype(int); v = R.uniform(1 - var, 1 + var, n)[i]; g = nz(1.1, sx=9, sy=.5) if not horiz else nz(1.1, sx=.5, sy=9); m = v * (1 + .13 * g); e = A * n % 1; m = np.where((e < .035) | (e > .975), m * gap, m)
    if not horiz: off = R.integers(0, N, n)[i]; j = ((Y * N + off) % N); m = np.where(j < 3, m * .35, m)
    return col(c, m)
save('floor', grime(planks((104, 72, 46), 14), .14)); save('wood', grime(planks((84, 52, 32), 5, .08, .6), .1)); save('pale', grime(planks((142, 112, 76), 6, .1, .5), .1)); save('grey', grime(planks((104, 98, 88), 12, .18, .15), .16))
lg = np.sin((Y * 8 % 1) * math.pi) ** .6; save('log', grime(col((92, 70, 50), (.28 + .8 * lg) * (1 + .15 * nz(1.1, sx=.4, sy=6))), .14))
def tiles(c, n, g=.03): a, b = X * n % 1, Y * n % 1; e = (a < g) | (b < g); v = R.uniform(.86, 1.06, (n, n))[(Y * n).astype(int), (X * n).astype(int)]; return col(c, np.where(e, .35, v))
save('tile', drips(grime(tiles((156, 164, 156), 10), .14, .9), .4)); save('concrete', grime(col((92, 90, 86), 1 + .07 * nz(.6)), .2, .9))
r = (Y * 12).astype(int); bx = (X * 6 + (r % 2) * .5) % 6; e = (bx % 1 < .045) | (Y * 12 % 1 < .09); v = R.uniform(.7, 1.15, (12, 6))[r, bx.astype(int)]; save('brick', grime(np.where(e[..., None], 58., col((116, 62, 46), v * (1 + .08 * nz(.7)))), .16, .8))
save('metal', grime(np.where((nz(1.6) > .75)[..., None], col((104, 58, 34), 1 + .2 * nz(.8)), col((92, 98, 100), 1 + .05 * nz(.6))), .14)); save('snow', col((196, 206, 224), 1 + .035 * nz(1.5) + .02 * nz(.4)))
# ковёр: целиком на вещь
u, w = np.abs(X - .5) * 2, np.abs(Y - .5) * 2; m = np.maximum(u, w); D = u + w; k = np.zeros((N, N, 3)) + (112, 22, 26)
for lo, hi, c in ((.93, 1, (40, 22, 20)), (.86, .93, (150, 120, 70)), (.80, .86, (34, 26, 40)), (.62, .66, (150, 120, 70))): k[(m > lo) & (m <= hi)] = c
k[(D < .82) & (D > .74)] = (150, 120, 70); k[D < .55] = (30, 34, 58); k[(D < .36) & (D > .29)] = (160, 130, 80); k[D < .2] = (124, 26, 28); f = np.sin(X * 60) * np.sin(Y * 60); k[(m > .66) & (m < .80) & (f > .45)] = (154, 124, 76); k[(D > .86) & (m < .62) & (np.sin(X * 38) * np.sin(Y * 38) > .6)] = (150, 116, 66)
save('rug', grime(k * (1 + .10 * np.sin(X * N * 1.57) * np.sin(Y * N * 1.57))[..., None], .15))
q = 8; pc = np.array([(122, 40, 40), (60, 74, 104), (146, 128, 92), (70, 92, 66), (104, 64, 92), (150, 104, 54)])[R.integers(0, 6, (q, q))][(Y * q).astype(int), (X * q).astype(int)].astype(float); a, b = X * q % 1, Y * q % 1; pc *= np.where((a < .04) | (b < .04), .45, 1 + .12 * np.sin(a * 25) * np.sin(b * 25))[..., None]; save('quilt', grime(pc, .14))
save('linen', grime(col((168, 164, 150), 1 + .05 * nz(1.5, sx=3, sy=.6)), .1, .8)); save('sofa', grime(col((86, 48, 40), 1 + .1 * np.sin(X * 400) * np.sin(Y * 400) + .06 * nz(1)), .16)); save('coal', col((30, 29, 32), 1 + .5 * np.clip(nz(1.2), -1, 2)))
# фотографии: 8 лиц, у каждого следующего глаза темнее, последняя рамка пустая; лист 4x2
W = Image.new('RGB', (1024, 512), (20, 16, 12))
for i in range(8):
    r = np.random.default_rng(40 + i); im = Image.new('L', (256, 256), 70 + int(r.integers(0, 30))); d = ImageDraw.Draw(im); cx = 128 + int(r.integers(-6, 6)); wd = int(r.integers(38, 48)) if i else 36; kid = i == 0
    d.ellipse([cx - 95, 190, cx + 95, 360], fill=46); d.rectangle([cx - 16, 150, cx + 16, 205], fill=128)
    d.ellipse([cx - wd - 7, 38, cx + wd + 7, 150], fill=38); d.ellipse([cx - wd, 62 if not kid else 56, cx + wd, 176 if not kid else 160], fill=168)
    for s in (-1, 1): x = cx + s * 17; d.ellipse([x - 10, 98, x + 10, 118], fill=95); d.ellipse([x - 6, 102, x + 6, 114], fill=22 if i else 40)
    d.polygon([(cx, 112), (cx - 7, 136), (cx + 7, 136)], fill=138)
    if kid: d.arc([cx - 14, 126, cx + 14, 148], 20, 160, fill=70, width=4)
    else: d.line([cx - 15, 150, cx + 15, 150], fill=70, width=4)
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(3.2)), float) + r.normal(0, 7, (256, 256))
    if i == 7: a = np.full((256, 256), 34.) + r.normal(0, 5, (256, 256))
    yy, xx = np.mgrid[0:256, 0:256] / 255 - .5; a *= 1 - 1.3 * (xx ** 2 + yy ** 2)
    if 0 < i < 7: # выцарапанные глаза
        t = Image.fromarray(np.clip(a, 0, 255).astype('u1')); d = ImageDraw.Draw(t)
        for s in (-1, 1):
            for _ in range(9): x, y = cx + s * 17 + r.normal(0, 4), 108 + r.normal(0, 3); d.line([x - 12, y + r.normal(0, 7), x + 12, y + r.normal(0, 7)], fill=int(r.integers(190, 235)), width=2)
        a = np.asarray(t, float)
    rgb = np.stack([a * 1.02, a * .88, a * .68], -1); W.paste(Image.fromarray(np.clip(rgb, 0, 255).astype('u1')), (i % 4 * 256, i // 4 * 256))
W.save(f'{O}/photos.webp', quality=84)
n = sorted(os.listdir(O)); print(len(n), sum(os.path.getsize(f'{O}/{f}') for f in n) // 1024, 'КБ')
if len(sys.argv) > 1:
    S = Image.new('RGB', (1500, 800))
    for i, f in enumerate(n): S.paste(Image.open(f'{O}/{f}').convert('RGB').resize((210, 195) if f != 'photos.webp' else (420, 195)), (i % 7 * 213, i // 7 * 198))
    S.save(sys.argv[1] + '/tex.png')
