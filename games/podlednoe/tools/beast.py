"""То, что плавает снизу. Лицо смотрит вверх (+y), подбородок вперёд (+z), тело назад. Рисунок maw ложится на лепку сверху, поэтому места глаз и рта взяты с рисунка"""
import math
from kit3d import *
P = math.pi
def g(d, s): return math.exp(-(d / s) ** 2)
# места на рисунке: доли ширины и высоты снизу
EX, EY, ER = .25, .60, .105      # глаз: от края, высота, радиус
MY, MW, MD = .30, .36, .045      # рот: высота середины, полуширина, насколько углы выше середины
NX, NY = .045, .455              # ноздри
RX, RZ = 1.6, 1.72               # полуширина и полудлина морды, м
def lip(u): t = (u - .5) / MW; return MY + MD * t * t
def height(u, v):
    """высота морды над осью, м; u, v - доли рисунка"""
    x, z = (u - .5) * 2, (v - .5) * 2; r = math.sqrt(min(1, x * x * .98 + z * z * .98)); h = .62 * (1 - r ** 3.2) ** .55
    for s in (EX, 1 - EX):
        d = math.hypot(u - s, v - EY); h += .17 * g(d - ER * 1.25, ER * .34) - .20 * g(d, ER * .92); h += .07 * g(d - ER * 1.8, ER * .3) * (v > EY)
        h -= .05 * g(math.hypot((u - (.5 + (s - .5) * .55)), v - NY), .07)                    # впадины у носа
    h += .13 * g(u - .5, .05) * g(v - .52, .10) + .06 * g(u - .5, .16) * g(v - .82, .10); h -= .10 * min(1, sum(g(math.hypot(u - .5 - s * NX, (v - NY) * 1.4), .015) for s in (-1, 1)))
    d = v - lip(u); k = max(0, 1 - (abs(u - .5) / (MW * 1.08)) ** 4); h += k * (.13 * g(abs(d) - .035, .024) - .15 * g(d, .012)); h += .05 * g(u - .5, .2) * g(v - .13, .08)
    h += .045 * nz((u * 5, v * 5, 2), 1, 3) + .014 * nz((u * 22, v * 22, 5), 1, 2); return h
def pt(u, v): x, z = (u - .5) * 2, (v - .5) * 2; return Vector((x * RX, height(u, v), -z * RZ))
JAW = (0, .05, .1)
def beast():
    n = 96; V, UV = [], []
    # круг вместо квадрата: сетка сжата к кругу
    for j in range(n + 1):
        for i in range(n + 1):
            a, b = i / n * 2 - 1, j / n * 2 - 1; x, z = a * math.sqrt(1 - b * b / 2), b * math.sqrt(1 - a * a / 2); u, v = .5 + x * .497, .5 + z * .497; V.append(pt(u, v)); UV.append((u, v))
    F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    up, lo = [], []
    for f in F: u, v = (sum(UV[k][c] for k in f) / 4 for c in (0, 1)); (lo if v < lip(u) and abs(u - .5) < MW * 1.05 or v < lip(.5 + MW) - .10 else up).append(f)
    def part(m, L, off): m.add([tuple(p - Vector(off)) for p in V], L, [[UV[k] for k in f] for f in L], 'maw', sharp=80)
    def under(m, sel, off): # низ головы
        for k0, tint in ((0, 0xffffff),):
            W, FF, UU = [], [], []; seg = 48; rr = 10
            for i in range(rr + 1):
                t = i / rr
                for j in range(seg): a = 2 * P * j / seg; r = 1 - t; y = -.62 * (1 - r ** 2.6) ** .6 + .02; W.append(Vector((math.sin(a) * r * RX * .995, y, math.cos(a) * r * RZ * .995)))
            for i in range(rr):
                for j in range(seg):
                    q = (i * seg + j, (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg); z = sum(W[k].z for k in q) / 4
                    if (z > .55) == sel: FF.append(q); UU.append([(W[k].x * .5 + 1, W[k].z * .5 + 1) for k in q])
            m.add([tuple(p - Vector(off)) for p in W], FF, UU, 'belly', sharp=80)
    m = M('b_head', False); part(m, up, (0, 0, 0)); under(m, False, (0, 0, 0))
    # пасть изнутри: мешок
    m.sheet(lambda u, v: Vector(((u - .5) * 2 * RX * .78 * math.sin(max(.02, v) * P) ** .5, .30 - .62 * math.sin(v * P) + .0, .05 + v * 1.05)), 22, 14, 'flesh', (3, 2), both=True, tint=0x903840)
    r = m.r
    def tooth(m, u, off, s, L): # кривая игла из губы
        p = pt(u, lip(u) + s * .014) - Vector(off); d = Vector((r.uniform(-.05, .05), .16 * L, s * .16 * L)); m.tube([tuple(p - Vector((0, .07, -s * .015))), tuple(p + d * .45 + Vector((0, .02, 0))), tuple(p + d)], lambda t: .021 * (1 - t) ** .8 + .0015, 'belly', 6, 0xe8dcb0, cap=False)
    for i in range(24): tooth(m, .5 + (i - 11.5) / 11.5 * MW * .93, (0, 0, 0), 1, r.uniform(.7, 1.6))
    def hook(m, p, a, k): # ржавый крючок в губе с обрывком лески
        c = Vector(p); pts = [c + Vector((math.cos(a) * x * k, y * k, math.sin(a) * x * k)) for x, y in ((.0, .34), (0, .12), (.02, 0), (.09, -.05), (.16, 0), (.17, .09))]; m.tube([tuple(q) for q in pts], lambda t: .012 * (1 - t * .5), 'iron', 6, 0xc09070); m.tube([tuple(pts[0]), tuple(pts[0] + Vector((.05, .06, .12)) * k), tuple(pts[0] + Vector((.0, .02, .3)) * k), tuple(pts[0] + Vector((.1, -.06, .5)) * k)], .004, 'rope', 4)
    for u in (.20, .31, .44, .60, .74, .82): hook(m, pt(u, lip(u) + .035), u * 9, r.uniform(.8, 1.3))
    m = M('b_jaw', False); part(m, lo, JAW); under(m, True, JAW)
    for i in range(20): tooth(m, .5 + (i - 9.5) / 9.5 * MW * .9, JAW, -1, r.uniform(.6, 1.35))
    for u in (.27, .52, .69): hook(m, pt(u, lip(u) - .04) - Vector(JAW), u * 7 + 2, r.uniform(.8, 1.2))
    # глаз отдельно: следит. Начало в центре шара
    R = ER * 2 * RX; m = M('b_eye', False); N = 28; k = 12; VV, FF, UU = [], [], []
    for i in range(k + 1):
        t = i / k * 1.45
        for j in range(N): a = 2 * P * j / N; VV.append((math.sin(t) * math.sin(a) * R, math.cos(t) * R, math.sin(t) * math.cos(a) * R)); UU.append((.5 + math.sin(a) * i / k * .49, .5 + math.cos(a) * i / k * .49))
    for i in range(k):
        for j in range(N): q = (i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N); FF.append(q if i else (q[0], q[1], q[2]))
    m.add(VV, FF, [[UU[q] for q in f] for f in FF], 'eye', sharp=80)
    # тело: семь кусков, каждый начинается в своём суставе и тянется назад (-z)
    def rad(t): return 1.28 * (1 - t) ** .75 * (1 + .25 * g(t - .14, .1)) + .05
    for s in range(7):
        m = M(f'b_seg{s}', False); L = 1.55; seg = 30; VV, FF, UU, C = [], [], [], []
        for i in range(9):
            z = i / 8 * 1.12 - .06; t = (s + z) / 7; q = rad(min(.995, t))
            for j in range(seg):
                a = 2 * P * j / seg; x, y = math.sin(a), math.cos(a); rb = .035 * max(0, math.sin((s + z) * 9)) * abs(x) * (1 if t < .5 else .3); sp = .10 * g(a if a < P else 2 * P - a, .16) * (.6 + .4 * math.sin((s + z) * 14)); w = 1 + .05 * nz((x * 2, y * 2, (s + z) * 1.5), 1, 3)
                VV.append((x * (q + rb) * w, y * (q * .68 + sp) * w - .08, -z * L)); UU.append((j / seg * 3, (s + z) * 1.1))
        for i in range(8):
            for j in range(seg): b, c = i * seg + j, i * seg + (j + 1) % seg; FF.append((b, b + seg, c + seg, c))
        top = [f for f in FF if sum(VV[k][1] for k in f) / 4 > -.25 * rad(s / 7)]; ts = set(top); fuv = lambda f: [(UU[k][0] + (3 if f[0] % seg == seg - 1 and k % seg == 0 else 0), UU[k][1]) for k in f]; m.add(VV, top, [fuv(f) for f in top], 'skin', sharp=80); m.add(VV, [f for f in FF if f not in ts], [fuv(f) for f in FF if f not in ts], 'belly', sharp=80)
        if s < 6: # гребень из лучей с перепонкой
            m.sheet(lambda u, v, s=s: Vector((.03 * math.sin(u * 20) * v, rad((s + u) / 7) * .68 - .02 + v * (.34 + .1 * math.sin(u * 25)) * (1 - s * .09), -(u + .12 * v) * L)), 18, 4, 'skin', (1.6, .5), tint=0xb0a898)
    m = M('b_tail', False); m.sheet(lambda u, v: Vector((.05 * math.sin(v * 9) * u, (v - .5) * (.25 + 2.3 * u ** .8) * (1 - .25 * math.sin(v * 22) ** 2 * u), -u * (1.7 - .7 * math.sin(v * P)))), 16, 26, 'skin', (1.2, 2), tint=0xc0b8a8)
    # плавник, похожий на руку: пять длинных пальцев с перепонкой. Правый, растёт в +x
    m = M('b_fin', False); T = [[(0, 0, 0), (.55, .05, .12), (1.15 + .28 * math.sin(i / 4 * P), .02, .35 - i * .22), (1.75 + .5 * math.sin(i / 4 * P), -.12, .72 - i * .5)] for i in range(5)]
    for i, p in enumerate(T): m.tube(p, lambda t: .13 * (1 - t) ** .8 + .022, 'belly', 9, warp=.12); m.ball((.05, .045, .05), p[2], 'belly', n=9, warp=.2); m.tube([p[3], tuple(Vector(p[3]) + Vector((.09, -.02, .03))), tuple(Vector(p[3]) + Vector((.15, -.08, .04)))], lambda t: .022 * (1 - t) + .003, 'felt', 6, 0x605848)
    def web(u, v):
        i = min(3, int(v * 4)); f = v * 4 - i
        def along(p, t): k = min(2, int(t * 3)); q = t * 3 - k; return Vector(p[k]).lerp(Vector(p[k + 1]), q)
        a, b = along(T[i], u * (.93 - .14 * math.sin(f * P))), along(T[i + 1], u * (.93 - .14 * math.sin(f * P))); return a.lerp(b, f) + Vector((0, -.04 * math.sin(f * P), 0))
    m.sheet(web, 12, 28, 'skin', (1.2, 1.2), tint=0xa8a090); m.ball((.3, .2, .3), (.05, 0, 0), 'skin', n=12, warp=.15)
