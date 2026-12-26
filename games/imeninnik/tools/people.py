"""Семья, именинник, костюмы и лапы. Части тела отдельно, начало каждой в суставе, как ждёт shared/horror/figure.ts"""
import math, random
from kit3d import *
P = math.pi; Q = P / 2; R = random.Random(11)
def g(d, s): return math.exp(-(d / s) ** 2)
def ss(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def loft(m, rings, mat, n=26, tint=0xffffff, fold=0, k=9, sharp=80, vc=None):
    """кольца (y, cx, cz, rx, rz) снизу вверх, между ними сглажено"""
    N = max(8, len(rings) * 4); K = SCALE.get(mat, 1); rows = []
    for i in range(N + 1):
        t = i / N * (len(rings) - 1); a = min(len(rings) - 2, int(t)); f = t - a; p = [rings[max(0, min(len(rings) - 1, a + o))] for o in (-1, 0, 1, 2)]
        rows.append([.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * f + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * f * f + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * f ** 3) for c in range(5)])
    V, F, UV = [], [], []; W = max(1, round(P * (max(r[3] for r in rings) + max(r[4] for r in rings)) * K)); L = 0
    for i, (y, cx, cz, rx, rz) in enumerate(rows):
        for j in range(n): a = 2 * P * j / n; w = 1 + fold * math.sin(a * k + 2 * math.sin(y * 5)) * ss(1, 0, i / N) ; V.append((cx + math.sin(a) * max(.001, rx) * w, y, cz + math.cos(a) * max(.001, rz) * w))
    for i in range(N):
        d = math.dist(rows[i][:3], rows[i + 1][:3]) * K
        for j in range(n): b, c = i * n + j, i * n + (j + 1) % n; F.append((b, c, c + n, b + n)); UV.append([(j / n * W, L), ((j + 1) / n * W, L), ((j + 1) / n * W, L + d), (j / n * W, L + d)])
        L += d
    for q, o in ((0, -1), (N, 1)): ids = tuple(range(q * n, q * n + n))[::o]; F.append(ids); UV.append([(V[i][0] * K, V[i][2] * K) for i in ids])
    return m.add(V, F, UV, mat, tint=tint, sharp=sharp, vc=vc)
def tufts(m, pts, mat, L=.03, w=.012, tint=0xffffff):
    """клочья меха: pts [(точка, нормаль)]"""
    V, F, U = [], [], []
    for p, n in pts:
        p, n = Vector(p), Vector(n).normalized(); a = n.cross(Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1)))).normalized(); q = p + n * L * R.uniform(.3, .6) + Vector((0, -L * R.uniform(.5, 1), 0)); k = len(V); u = R.random(); V += [tuple(p + a * w - n * .003), tuple(p - a * w - n * .003), tuple(q), tuple(p + a * w - n * .003), tuple(p - a * w - n * .003), tuple(q)]
        F += [(k, k + 1, k + 2), (k + 5, k + 4, k + 3)]; U += [[(u, .1), (u + .06, .1), (u + .03, .25)], [(u + .03, .25), (u + .06, .1), (u, .1)]]
    return m.add(V, F, U, mat, tint=tint, sharp=89)
def surf(rings, n):
    out = []
    for _ in range(n):
        t = R.random() * (len(rings) - 1); a = int(t); f = t - a; y, cx, cz, rx, rz = [rings[a][c] * (1 - f) + rings[a + 1][c] * f for c in range(5)]; w = R.random() * 6.283; out.append(((cx + math.sin(w) * rx, y, cz + math.cos(w) * rz), (math.sin(w), .1, math.cos(w))))
    return out
def fur(m, rings, mat, n=260, tint=0xffffff, L=.035): loft(m, rings, mat, 24, tint); tufts(m, surf(rings, n), mat, L, tint=tint)
# ---------- головы
def skull(a, t, S):
    """a - вокруг, 0 спереди; t - 0 низ, 1 верх. Возвращает точку. Рост головы около 0.235"""
    w, h, d = S.get('w', .074), S.get('h', .118), S.get('d', .094); th = P * t; y = -math.cos(th); r = math.sin(th) ** .8; sx, cz = math.sin(a), math.cos(a); jaw = S.get('jaw', .74); q = ss(-.1, -1, y); nar = 1 - (1 - jaw) * q
    x = sx * w * r * nar; z = cz * d * r * (1 - .14 * q * (cz > 0) - (.42 * q if cz < 0 else 0)); fr = max(0, cz) ** .7; fl = S.get('flat', .1); z -= fl * d * fr * r * (cz > 0) * (1 - abs(sx)) * .6; X = x / w; Y = y; o = S.get('open', 0)
    if cz > 0:
        e = S.get('sock', 1); z += .021 * S.get('nose', 1) * g(X, .13) * (g(Y + .16, .13) + .55 * g(Y - .02, .16)) + .007 * g(X, .19) * g(Y + .2, .07); z -= .0105 * e * (g(X - .4, .2) + g(X + .4, .2)) * g(Y - .1, .12); z += .0055 * (g(X - .4, .3) + g(X + .4, .3)) * g(Y - .28, .1); z += .0042 * e * (g(X - .4, .1) + g(X + .4, .1)) * g(Y - .1, .07)
        z += .0055 * S.get('cheek', 1) * (g(X - .55, .2) + g(X + .55, .2)) * g(Y + .18, .2); z += .006 * g(X, .28) * g(Y + .45, .08) + .01 * g(X, .3) * g(Y + .84, .16); z -= .004 * g(X, .4) * g(Y + .36, .035)
        if o: z -= .03 * o * g(X, .42) * g(Y + .52, .2); y -= .34 * o * ss(-.4, -.75, Y) * fr
    return Vector((x, y * h, z))
HC = (0, .1, .012) # середина головы относительно сустава
def head(name, tex, S, ears=True, hair=None, k=1, ey=.1, tv=.56, zoom=1.0):
    """ey, tv: на какой высоте глаза на лепке и на рисунке"""
    m = M(name, False); na, nt = 50, 36; V, F, U = [], [], []; pt = [[skull(-P + 2 * P * i / na, j / nt, S) for i in range(na + 1)] for j in range(nt + 1)]
    def uv(i, j): a = -P + 2 * P * i / na; aa = min(abs(a), P * .62); u = .5 + math.copysign((math.sin(min(aa, 1.15)) * .4 + max(0, aa - 1.15) * .12), a) * zoom; y = -math.cos(P * j / nt); return (max(.01, min(.99, u)), max(.01, min(.99, tv + (y - ey) * .5 * S.get('vz', .92) * zoom)))
    for j in range(nt + 1): V += [tuple(p * k + Vector(HC) * k) for p in pt[j]]
    W = na + 1
    for j in range(nt):
        for i in range(na): f = (j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i); F.append(f); U.append([uv(i, j), uv(i + 1, j), uv(i + 1, j + 1), uv(i, j + 1)])
    m.add(V, F, U, tex, sharp=89)
    if ears:
        for s in (-1, 1): c = Vector((s * S.get('w', .074) * .99, .004, -.008)) * k + Vector(HC) * k; m.soft(.012 * k, .056 * k, .034 * k, c, 'skin', (.1, -s * .5, s * .12), e=.5, n=6, lump=.003, tint=S.get('ear', 0xf0d0c0)); m.ring(.017 * k, .004 * k, c + Vector((s * .007, .004, 0)) * k, 'skin', (.15, -s * .5, Q + s * .1), 14, 6, S.get('ear', 0xf0d0c0), squash=.65)
    if hair: hair(m, pt, S, k, V)
    return m
def cap(mat, thick, line, tint=0xffffff, wave=.0, tail=None):
    """волосы: оболочка поверх черепа. line(a) - высота кромки -1..1, thick(a, y) - толщина"""
    def f(m, pt, S, k, V0):
        nt, na = len(pt) - 1, len(pt[0]) - 1; V, F, U = [], [], []
        for j in range(nt + 1):
            for i in range(na + 1): a = -P + 2 * P * i / na; y = -math.cos(P * j / nt); p = pt[j][i]; n = Vector((p.x * 1.4, p.y * .7, p.z)).normalized(); e = ss(-.02, .16, y - line(a)); t = -.012 + (.012 + thick(a, y)) * e; t += wave * math.sin(a * 23 + y * 4) * e; V.append(tuple((p + n * t + Vector(HC)) * k))
        for j in range(nt):
            for i in range(na): F.append((j * (na + 1) + i, j * (na + 1) + i + 1, (j + 1) * (na + 1) + i + 1, (j + 1) * (na + 1) + i)); U.append([((i + a) / na * 3, (j + b) / nt * 1.4) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))])
        m.add(V, F, U, mat, tint=tint, sharp=89); tail and tail(m, k, mat, tint)
    return f
def bun(m, k, mat, t): c = Vector((0, .15, -.115)) * k; m.ball((.05 * k, .046 * k, .042 * k), c, mat, tint=t, n=18, warp=.12); [m.ring(.034 * k, .011 * k, c + Vector((0, 0, -.018 * k)), mat, (Q + i * .3, i * .5, 0), 18, 7, t) for i in range(2)]
def bob(m, k, mat, t):
    for i in range(26):
        a = Q * .72 + i / 25 * (2 * P - 2 * Q * .72); x, z = math.sin(a), math.cos(a); m.tube([Vector((x * .08, .15, z * .096 + .01)) * k, Vector((x * .096, .07, z * .1 + .008)) * k, Vector((x * .092, .0, z * .09 + .01)) * k, Vector((x * .076, -.035, z * .075 + .016)) * k], lambda u: .0165 * k * (1 - .55 * u), mat, 7, t)
def grannybun(m, k, mat, t): m.ball((.036 * k, .034 * k, .036 * k), Vector((0, .235, -.045)) * k, mat, tint=t, n=16, warp=.15); m.tube([Vector((-.07, .25, -.05)) * k, Vector((.07, .23, -.04)) * k], .0025, 'iron', 5)
def curls(m, k, mat, t):
    for i in range(70): a = R.uniform(-P, P); y = R.uniform(-.25, .95); f = math.cos(a) > .3 and y < .55; r = math.sqrt(max(0, 1 - y * y)); (not f) and m.ball(R.uniform(.016, .024) * k, (Vector((math.sin(a) * .08 * r, y * .118, math.cos(a) * .096 * r)) + Vector(HC)) * k, mat, (a, y, 0), t, 8, .3)
def specs(m, c, k=1):
    for s in (-1, 1): m.ring(.0215, .0016, (s * .031, .113, .102), 'brass', (Q, 0, 0), 20, 5); m.tube([(s * .052, .115, .1), (s * .077, .112, .03)], .0014, 'brass', 5)
    m.tube([(-.01, .116, .103), (0, .12, .107), (.01, .116, .103)], .0014, 'brass', 5)
# ---------- тело
def hand(name, mat='skin', tint=0xffffff, long=1, k=1):
    m = M(name, False); m.soft(.03 * k, .088 * k, .07 * k, (0, -.045 * k, .004), mat, e=.5, n=7, lump=.003, tint=tint)
    for i in range(4):
        z = (.028 - i * .0185) * k; L = (.074, .083, .077, .06)[i] * long * k; b = -.086 * k; pts = [(0, b + .012, z), (-.002, b - L * .4, z * 1.08), (-.008, b - L * .75, z * 1.1), (-.017, b - L, z * 1.08)]; m.tube(pts, lambda t: (.0092 - .0028 * t + .0012 * g(t - .38, .08) + .001 * g(t - .7, .07)) * k, mat, 9, tint); m.ball((.005 * k, .007 * k, .006 * k), pts[-1], mat, tint=tint, n=8)
    m.tube([(-.004, -.02 * k, .03 * k), (-.012, -.05 * k, .052 * k), (-.018, -.08 * k * long, .06 * k)], lambda t: (.0125 - .004 * t) * k, mat, 9, tint); return m
def limb(name, mat, a, b, L, tint=0xffffff, n=16, cuff=None, bulge=.12, fold=.02):
    m = M(name, False); m.ball((a, a * .9, a), (0, 0, 0), mat, tint=tint, n=n); loft(m, [(-L, 0, 0, b, b), (-L * .7, 0, 0, b * 1.06, b * 1.06), (-L * .35, 0, 0, (a + b) / 2 * (1 + bulge), (a + b) / 2 * (1 + bulge)), (0, 0, 0, a, a)], mat, n, tint, fold, 5)
    m.ball((b, b * .8, b), (0, -L, 0), mat, tint=tint, n=n)
    if cuff: m.cyl(b * 1.12, .045, (0, -L + .012, 0), cuff, n=18)
    return m
def shoe(name, mat='leather', heel=0, tint=0xffffff):
    m = M(name, False); m.soft(.085, .07, .25, (0, -.055 + heel, .05), mat, (heel * 3, 0, 0), e=.5, n=9, lump=.004, tint=tint); m.soft(.08, .1, .1, (0, -.02 + heel, -.02), mat, e=.5, n=7, tint=tint); m.box(.082, .016, .25, (0, -.087 + heel * .5, .05), 'leather', .006, (heel * 3, 0, 0))
    if heel: m.cyl(.012, heel + .03, (0, -.08 + heel * .3, -.05), 'leather', .02, n=9)
    return m
def nek(who, mat='skin', tint=0xffffff, a=.05): m = M(who + '_neck', False); loft(m, [(-.06, 0, -.01, a * 1.25, a * 1.2), (0, 0, 0, a, a), (.06, 0, .008, a * .93, a * .95), (.13, 0, .012, a * .9, a)], mat, 20, tint)
def torso(who, mat, w=.165, d=.105, sh=.18, bust=0, belly=0, tint=0xffffff):
    m = M(who + '_torso', False); r = [(-.08, 0, 0, w * .95, d * 1.05 + belly * .5), (.04, 0, belly * .4, w * .9 + belly * .4, d + belly), (.16, 0, belly * .3, w * .93 + belly * .2, d * 1.03 + belly * .7), (.29, 0, .012 + bust * .5, w * 1.05, d * 1.12 + bust), (.38, 0, 0, sh, d * .98), (.435, 0, -.012, sh * .74, d * .75), (.475, 0, -.012, .062, .06)]
    loft(m, r, mat, 34, tint, .012, 7); [m.ball((.062, .06, .06), (s * sh, .39, 0), mat, tint=tint, n=16) for s in (-1, 1)]; return m
def mother():
    who = 'mother'; torso(who, 'poppies', .14, .09, .155, .028); m = M('mother_hips', False); loft(m, [(-.52, 0, .0, .3, .27), (-.4, 0, 0, .27, .235), (-.2, 0, 0, .215, .175), (-.05, 0, 0, .17, .13), (.05, 0, 0, .138, .1), (.12, 0, 0, .13, .095)], 'poppies', 60, fold=.07, k=13); m.cyl(.137, .035, (0, .075, 0), 'satin', n=28); m.parts[-1] = (*([Vector((v.x, v.y, v.z * .74)) for v in m.parts[-1][0]],), *m.parts[-1][1:])
    nek(who, tint=0xf6e2d6, a=.041); limb('mother_arm', 'skin', .044, .034, .29, 0xf6e2d6); m = LIB['mother_arm']; m.soft(.12, .13, .125, (0, -.03, 0), 'poppies', e=.5, n=9, lump=.012); limb('mother_fore', 'skin', .034, .023, .26, 0xf6e2d6); hand('mother_hand', tint=0xf6e2d6, long=1.12, k=.92); limb('mother_thigh', 'skin', .07, .048, .43, 0xe8d0c4); limb('mother_shin', 'skin', .047, .03, .42, 0xe8d0c4, bulge=.25); shoe('mother_foot', 'satin', .035); [m.ball(.0085, (math.sin(a) * .05, .462 - .012 * math.cos(a), .012 + math.cos(a) * .056), 'porcelain', n=7) for m in (LIB['mother_torso'],) for a in [i * .3 - 1.8 for i in range(13)]]
    H = cap('hairdark', lambda a, y: .014 + .012 * max(0, y), lambda a: .52 - .1 * math.cos(a * 2) if abs(a) < 1.15 else (-.1 if abs(a) < 1.6 else -.75), tail=bob); S = dict(w=.07, h=.116, jaw=.66, nose=.85); head('mother_head', 'facemother', S, True, H); head('mother_mad', 'madmother', dict(S, open=.55, sock=1.8, jaw=.8), True, H)
def father():
    m = torso('father', 'suit', .172, .115, .195, 0, .02); V = lambda s: [(s * .006, .1, .148), (s * .052, .36, .118), (s * .06, .455, .06)]
    m.sheet(lambda u, v: Vector(((u - .5) * 2 * (.006 + .055 * v), .12 + v * .33, .153 - .012 * (u * 2 - 1) ** 2 - .055 * v ** 2.2)), 8, 12, 'shirt', (.4, 1)); [m.tube([(0, .435 - i * .022, .102 + min(.055, i * .0075)) for i in range(14)], lambda t: .009 + .008 * t, 'satin', 8, 0xa02020)]; m.ball((.016, .015, .012), (0, .437, .108), 'satin', tint=0xa02020, n=10)
    for s in (-1, 1): m.sheet(lambda u, v, s=s: Vector((s * (.008 + .05 * v + u * .05 * math.sin(v * P * .8 + .3)), .1 + v * .36, .158 - .06 * v ** 2.2 - .02 * u)), 5, 12, 'suit', (.1, .5), tint=0xd8d8d8); m.soft(.04, .034, .075, (s * .036, .46, .042), 'shirt', (.3, s * .6, s * .25), e=.25, n=6)
    [m.ball(.007, (.012, y, .162), 'leather', n=7) for y in (.02, .08)]; m.box(.055, .02, .006, (.095, .3, .118), 'shirt', .002, (0, .5, .1))
    m = M('father_hips', False); loft(m, [(-.16, 0, 0, .19, .14), (-.06, 0, .004, .185, .14), (.05, 0, .01, .172, .13), (.12, 0, .01, .168, .128)], 'suit', 32, fold=.015); nek('father', tint=0xe8c8b8, a=.056); limb('father_arm', 'suit', .062, .052, .29); limb('father_fore', 'suit', .052, .042, .235, cuff='shirt'); hand('father_hand', tint=0xe8c8b8, k=1.1, long=1.1); limb('father_thigh', 'suit', .092, .068, .43); limb('father_shin', 'suit', .068, .056, .42, bulge=.02); shoe('father_foot')
    H = cap('hairdark', lambda a, y: .008 + .01 * max(0, y) * (1 + math.cos(a)), lambda a: .5 + .06 * math.cos(a * 3) if abs(a) < 1.1 else (.12 if abs(a) < 1.9 else -.55)); S = dict(w=.077, h=.12, jaw=.86, nose=1.15, ear=0xe0b8a8); head('father_head', 'facefather', S, True, H); head('father_mad', 'madfather', dict(S, open=.6, sock=1.9), True, H)
def gran():
    m = torso('gran', 'roses', .16, .11, .16, .03, .03, 0xc8b8c0); L = M('gran_hips', False); loft(L, [(-.72, 0, 0, .27, .25), (-.5, 0, 0, .245, .22), (-.2, 0, 0, .21, .175), (0, 0, .01, .18, .15), (.12, 0, .02, .165, .145)], 'roses', 50, 0xa898a0, .05, 11)
    m.sheet(lambda u, v: (lambda a, q: Vector((math.sin(a) * (.075 + .135 * q) * 1.05, .475 - .27 * v * (1 + .35 * max(0, math.cos(a)) ** 4), math.cos(a) * (.07 + .095 * q) + .012)))(u * 2 * P, math.sin(min(1, v * 1.6) * Q)), 60, 14, 'shawl', (3, 1), tint=0xffffff); [m.tube([(math.sin(a) * .215, .2 - .09 * max(0, math.cos(a)) ** 4, math.cos(a) * .17 + .012), (math.sin(a) * .222, .15 - .09 * max(0, math.cos(a)) ** 4, math.cos(a) * .178 + .012)], .003, 'shawl', 4) for a in [i * .15 for i in range(42)]]; m.ball((.014, .018, .006), (0, .4, .125), 'brass', n=10)
    nek('gran', tint=0xdcc4b4, a=.044); limb('gran_arm', 'roses', .05, .042, .29, 0xc8b8c0); limb('gran_fore', 'roses', .042, .034, .24, 0xc8b8c0); hand('gran_hand', tint=0xdcc4b4, long=1.2); limb('gran_thigh', 'cloth', .07, .05, .43, 0xb0a098); limb('gran_shin', 'shawl', .046, .036, .42, 0xc0b0a0); shoe('gran_foot', 'velour')
    def tl(m, k, mat, t): grannybun(m, k, mat, t); specs(m, 0)
    H = cap('hairgrey', lambda a, y: .008 + .01 * max(0, y), lambda a: .5 - .06 * math.cos(a * 2) if abs(a) < 1.2 else (0 if abs(a) < 1.7 else -.6), tail=tl); S = dict(w=.071, h=.112, jaw=.72, cheek=1.6, ear=0xd8b8a8); head('gran_head', 'facegran', S, True, H); head('gran_mad', 'madgran', dict(S, open=.6, sock=2), True, H)
def guests():
    m = torso('aunt', 'mustard', .165, .115, .165, .045, .03); [m.ball(.008, (0, y, .158), 'brass', n=8) for y in (.02, .1, .18)]; L = M('aunt_hips', False); loft(L, [(-.14, 0, 0, .19, .15), (-.04, 0, .01, .19, .155), (.06, 0, .015, .17, .145), (.12, 0, .015, .165, .14)], 'velour', 30); nek('aunt', tint=0xf0d8c8); limb('aunt_arm', 'mustard', .056, .046, .29); limb('aunt_fore', 'mustard', .046, .036, .24); hand('aunt_hand', tint=0xf0d8c8); limb('aunt_thigh', 'velour', .098, .078, .43); limb('aunt_shin', 'velour', .076, .05, .42); shoe('aunt_foot', 'leather', .02)
    H = cap('hairfair', lambda a, y: .014, lambda a: .45 if abs(a) < 1.1 else -.4, 0xc87848, tail=curls); head('aunt_head', 'faceguesta', dict(w=.077, h=.112, jaw=.82, cheek=1.7), True, H)
    m = torso('uncle', 'shirt', .185, .125, .195, 0, .06, 0xd8e4f0); [m.tube([(s * .08, -.06, .17), (s * .085, .15, .205), (s * .1, .33, .14), (s * .1, .44, .02), (s * .07, .3, -.12), (s * .04, 0, -.12)], .009, 'leather', 6, 0xb05030) for s in (-1, 1)]; m.at(0, .43, .085); bow(m, .055, 0x3050a0); m.at(); L = M('uncle_hips', False); loft(L, [(-.16, 0, 0, .2, .15), (-.05, 0, .02, .2, .175), (.05, 0, .025, .19, .17), (.12, 0, .025, .185, .165)], 'coats', 30, 0xc0a890); nek('uncle', tint=0xe8c4b0, a=.06); limb('uncle_arm', 'shirt', .064, .054, .29, 0xd8e4f0); limb('uncle_fore', 'shirt', .054, .042, .24, 0xd8e4f0); hand('uncle_hand', tint=0xe8c4b0, k=1.1); limb('uncle_thigh', 'coats', .1, .075, .43, 0xc0a890); limb('uncle_shin', 'coats', .074, .06, .42, 0xc0a890, bulge=.02); shoe('uncle_foot')
    H = cap('hairgrey', lambda a, y: .007 * (abs(a) > 1.2 and y < .72), lambda a: 2 if abs(a) < 1.25 else (.1 if abs(a) < 1.9 else -.55), 0xb0a090); head('uncle_head', 'faceguestb', dict(w=.082, h=.118, jaw=.95, nose=1.25, cheek=1.5), True, H)
def bow(m, w, t=0xd02020): [m.soft(w, w * .62, .016, (s * w * .52, 0, 0), 'satin', (0, 0, s * .1), t, .5, 6) for s in (-1, 1)]; m.soft(w * .3, w * .36, .022, (0, 0, .003), 'satin', tint=t, e=.5, n=5)
def boy():
    K = 1.42; m = torso('boy', 'shirt', .15, .1, .155); m.at(0, .455, .078); bow(m, .06); m.at(); [m.ball(.006, (0, y, .113 + .004 * (y > .2)), 'porcelain', n=7) for y in (0, .1, .2, .3)]; [m.tube([(s * .065, -.06, .108), (s * .07, .2, .118), (s * .085, .36, .1), (s * .085, .43, 0), (s * .06, .25, -.11), (s * .05, -.05, -.108)], .008, 'coats', 6) for s in (-1, 1)]
    L = M('boy_hips', False); loft(L, [(-.15, 0, 0, .178, .135), (-.04, 0, 0, .172, .13), (.06, 0, 0, .156, .115), (.12, 0, 0, .152, .11)], 'coats', 30); nek('boy', tint=0xf4e0d4, a=.046); limb('boy_arm', 'shirt', .056, .046, .29); limb('boy_fore', 'shirt', .046, .036, .25, cuff='shirt'); hand('boy_hand', tint=0xf4e0d4, long=1.25, k=1.05)
    T = limb('boy_thigh', 'skin', .066, .05, .43, 0xf0dcd0); loft(T, [(-.27, 0, 0, .1, .1), (-.12, 0, 0, .1, .1), (0, 0, 0, .092, .092)], 'coats', 22); S_ = limb('boy_shin', 'skin', .05, .036, .42, 0xf0dcd0, bulge=.2); loft(S_, [(-.42, 0, 0, .04, .04), (-.25, 0, 0, .055, .057), (-.1, 0, 0, .053, .054)], 'cloth', 18); shoe('boy_foot')
    H = cap('hairfair', lambda a, y: .011 + .008 * max(0, y), lambda a: .42 + .03 * math.sin(a * 9) if abs(a) < 1.1 else (.0 if abs(a) < 1.7 else -.55), wave=.0012); S = dict(w=.083, h=.1, jaw=.74, nose=.5, cheek=1.9, d=.093); head('boy_head', 'faceboy', S, True, H, K); head('boy_true', 'facetrue', dict(S, h=.125, jaw=.95, nose=.2, sock=2.6, open=.8, cheek=.4), True, H, K * 1.04)
# ---------- костюмы
def mask(name, tex, f, ears, S, n=420):
    """голова костюма: полый шар, лицо спереди рисунком, снизу видно изнанку"""
    m = M(name, False); W, Hh, Dd = S; na, nt = 48, 30; V, F, U, F2, U2 = [], [], [], [], []
    for j in range(nt + 1):
        t = P * (.13 + .87 * j / nt); y = -math.cos(t)
        for i in range(na + 1): a = -P + 2 * P * i / na; r = math.sin(t) ** .85; q = 1 + .03 * nz((math.sin(a) * 2, y * 2, math.cos(a) * 2)); sn = .05 * g(math.sin(a), .3) * g(y + .22, .28) * (math.cos(a) > 0); V.append((math.sin(a) * W * r * q, Hh + y * Hh, math.cos(a) * Dd * r * q + sn))
    for j in range(nt):
        for i in range(na):
            ids = (j * (na + 1) + i, j * (na + 1) + i + 1, (j + 1) * (na + 1) + i + 1, (j + 1) * (na + 1) + i); a = -P + 2 * P * (i + .5) / na
            if abs(a) < 1.2: F.append(ids); U.append([(.5 + V[q][0] / W * .47, .5 + (V[q][1] / Hh - 1) * .47) for q in ids])
            else: F2.append(ids); U2.append([((i + x) / na * 3, (j + y) / nt * 1.5) for x, y in ((0, 0), (1, 0), (1, 1), (0, 1))])
    m.add(V, F, U, tex, sharp=89); m.add(V, F2, U2, f, sharp=89); m.lathe([(W * .42, .01), (W * .9, Hh * .7), (W * .85, Hh * 1.5), (0, Hh * 1.9)][::-1], (0, 0, 0), 'lining', 24, squash=Dd / W, sharp=80)
    if n: tufts(m, [((math.sin(a) * W * r, Hh + y * Hh, math.cos(a) * Dd * r), (math.sin(a), y, math.cos(a))) for a, y in ((R.uniform(-P, P), R.uniform(-.8, .98)) for _ in range(n)) for r in (math.sqrt(1 - y * y),) if abs(a) > .95 or y > .72 or y < -.7], f, .045, .014)
    ears(m, W, Hh, Dd); return m
def earhare(m, W, H, D):
    for s in (-1, 1): b = 0 if s < 0 else 1; pts = [(s * .06, H * 1.85, 0), (s * .085, H * 2.4, -.01), (s * (.11 + .05 * b), H * 3.0, -.01), (s * (.13 + .17 * b), H * (3.45 - .55 * b), .03 + .05 * b)]; m.tube(pts, lambda t: .02 + .026 * math.sin(min(1, t * 1.15) * P) ** .7, 'furwhite', 12); m.tube([(x, y, z + .026) for x, y, z in pts[1:]], lambda t: .017 * (1 - t * .7), 'satin', 8, 0xe8a8a0)
    m.ball((.03, .021, .02), (0, H * .86, D + .052), 'satin', tint=0xe09090, n=14)
def earbear(m, W, H, D): [m.soft(.11, .11, .05, (s * W * .72, H * 1.78, 0), 'furbrown', (0, 0, -s * .5), e=.5, n=8, lump=.01) for s in (-1, 1)]; m.ball((.06, .045, .05), (0, H * .75, D * .98), 'furbrown', n=14); m.ball((.03, .021, .02), (0, H * .88, D + .045), 'leather', n=12)
def earclown(m, W, H, D):
    for s in (-1, 1): [m.ball(.045, (s * W * (.95 + .12 * (i % 2)), H * (1.0 + .16 * i), -.03 + .03 * (i % 3)), 'furwhite', (i, 0, 0), 0xe06020, 10, .5, 8) for i in range(6)]
    m.ball(.034, (0, H * .85, D + .045), 'satin', tint=0xff2020, n=16); m.lathe([(.07, 0), (.072, .004), (0, .2)], (.04, H * 1.93, 0), 'polka', 20, (0, 0, -.25)); m.ball(.022, (.09, H * 1.93 + .19, 0), 'furwhite', n=9, tint=0xffd040)
def earhen(m, W, H, D): [(m.ball((.036, .036, .02), (s * W * .42, H * 1.32, D * .86), 'porcelain', (0, s * .4, 0), 0xff9020, 14), m.ball((.016, .016, .012), (s * W * .44, H * 1.32, D * .86 + .018), 'leather', n=10)) for s in (-1, 1)]; [m.soft(.03, .09, .06, (0, H * (2.02 - .1 * abs(i)), .02 + i * .045), 'satin', (0, 0, 0), 0xc02020, .5, 7) for i in (-1, 0, 1, 2)]; m.lathe([(.05, 0), (.03, .05), (0, .1)], (0, H * .85, D + .0), 'mustard', 14, (Q, 0, 0), 0xffb030, .6); [m.soft(.025, .08, .03, (s * .018, H * .55, D + .012), 'satin', (0, 0, 0), 0xc02020, .5, 6) for s in (-1, 1)]
def suits():
    for id, f, tex, ears, S in (('hare', 'furwhite', 'harehead', earhare, (.17, .17, .165)), ('bear', 'furbrown', 'bearhead', earbear, (.18, .17, .17)), ('clown', 'polka', 'clownhead', earclown, (.145, .17, .15)), ('hen', 'feather', 'henhead', earhen, (.15, .165, .15))):
        mask('head_' + id, tex, f, ears, S, 0 if id == 'clown' else 420); m = M('suit_' + id); fluff = 0 if id == 'clown' else 420; fat = 1.18 if id == 'bear' else 1
        body = [(.5, 0, .02, .1, .09), (.58, 0, .03, .21 * fat, .17 * fat), (.8, 0, .05, .25 * fat, .2 * fat), (1.05, 0, .04, .21 * fat, .17 * fat), (1.28, 0, .0, .19, .13), (1.4, 0, -.01, .09, .08)]; loft(m, body, f, 30, fold=.03, k=6); fluff and tufts(m, surf(body, fluff), f, .045, .014)
        if id in ('hare', 'bear'): m.soft(.26, .34, .05, (0, .82, .235 * fat), 'cloth', e=.5, n=10, lump=.01, tint=0xe8d8c0 if id == 'hare' else 0xc8a070)
        if id == 'clown': [m.ball(.035, (0, y, z), 'furwhite', n=10, warp=.3, tint=0xe04030) for y, z in ((.75, .25), (.95, .235), (1.13, .185))]; m.lathe([(.08, 0), (.2, .02), (.21, .025), (.08, .04)], (0, 1.36, -.01), 'shirt', 40, warp=.3)
        for s in (-1, 1):
            arm = [(s * .17, 1.3, 0), (s * .25, 1.12, .02), (s * .27, .9, .06), (s * .26, .72, .1)]; m.tube(arm, lambda t: .062 + .012 * math.sin(t * 9), f, 14, warp=.08); m.soft(.13, .15, .11, (s * .26, .63, .11), f if id != 'clown' else 'shirt', (.3, 0, s * .1), e=.5, n=8, lump=.012)
            leg = [(s * .11, .62, .02), (s * .13, .42, .05), (s * .12, .22, .06), (s * .13, .12, .06)]; m.tube(leg, lambda t: .088 - .012 * t + .008 * math.sin(t * 12), f, 14, warp=.08); m.soft(.15, .1, .29, (s * .135, .075, .11), 'leather' if id == 'clown' else ('mustard' if id == 'hen' else f), (0, s * .15, 0), 0xc02820 if id == 'clown' else (0xffb040 if id == 'hen' else 0xffffff), .5, 9, .012)
            if fluff: tufts(m, [(Vector(arm[k]).lerp(Vector(arm[k + 1]), R.random()) + Vector(n) * .06, n) for k in (0, 1, 2) for n in [(lambda a: (math.sin(a), 0, math.cos(a)))(R.random() * 6.28) for _ in range(45)]], f, .04, .012)
        m.tube([(0, 1.36, -.06), (0, 1.62, -.16), (0, 1.75, -.22)], .006, 'leather', 5); [m.box(.03, .004, .004, (R.uniform(-.004, .004), .66 + i * .045, -.16 + .0 * i), 'coats', .001, (0, 0, R.uniform(-.4, .4))) for i in range(14)]
        m = M('pile_' + id); [m.soft(w, h, d, (x, y, z), f, (0, a, 0), e=.5, n=10, lump=.05, rough=7) for x, y, z, w, h, d, a in ((0, .08, 0, .6, .2, .45, .2), (.15, .16, .08, .35, .16, .4, 1), (-.22, .07, .16, .22, .13, .5, -.5))]; fluff and tufts(m, [((R.uniform(-.28, .28), R.uniform(.1, .2), R.uniform(-.2, .24)), (R.uniform(-.5, .5), 1, R.uniform(-.5, .5))) for _ in range(200)], f, .05, .014)
    # заяц целиком, чтобы сидеть за столом
    f = 'furwhite'; m = M('hare_torso', False); fur(m, [(-.1, 0, 0, .2, .16), (.05, 0, .03, .23, .19), (.22, 0, .02, .21, .17), (.38, 0, 0, .2, .13), (.46, 0, 0, .09, .08)], f, 420); m.soft(.24, .3, .05, (0, .1, .2), 'cloth', e=.5, n=9, tint=0xe8d8c0)
    m = M('hare_hips', False); fur(m, [(-.17, 0, 0, .2, .15), (0, 0, .01, .21, .17), (.1, 0, 0, .19, .15)], f, 150)
    for n, a, b, L in (('arm', .075, .068, .29), ('fore', .068, .062, .26), ('thigh', .105, .088, .43), ('shin', .088, .075, .42)): limb('hare_' + n, f, a, b, L, bulge=.06); tufts(LIB['hare_' + n], surf([(-L, 0, 0, b, b), (0, 0, 0, a, a)], 130), f, .035)
    m = M('hare_hand', False); m.soft(.1, .15, .13, (0, -.07, 0), f, e=.5, n=9, lump=.012); [m.soft(.06, .1, .05, (0, -.15, (i - 1) * .045), f, e=.5, n=7) for i in range(3)]; m = M('hare_foot', False); m.soft(.14, .1, .32, (0, -.045, .07), f, e=.5, n=9, lump=.012)
def paw():
    m = M('paw', False); f = 'furwhite' # лапа от первого лица: пальцы к -z, ладонь вниз
    m.soft(.12, .075, .13, (0, 0, -.02), f, e=.5, n=12, lump=.008); [m.soft(.045, .05, .085, ((i - 1) * .042, .002, -.1 - .012 * (i == 1)), f, (.12, (1 - i) * .14, 0), e=.5, n=9, lump=.005) for i in range(3)]; m.soft(.045, .048, .08, (.066, -.004, -.02), f, (0, -.7, 0), e=.5, n=8, lump=.005)
    m.ball((.03, .012, .026), (0, -.036, -.03), 'satin', tint=0xe8a8a0, n=12); [m.ball((.013, .008, .014), ((i - 1) * .042, -.024, -.115), 'satin', tint=0xe8a8a0, n=10) for i in range(3)]
    pts = [(0, 0, .03), (0, -.005, .12), (0, -.012, .28), (0, -.02, .5)]; m.tube(pts, lambda t: .052 + .02 * t + .004 * math.sin(t * 25), f, 18, warp=.06); m.ring(.058, .009, (0, 0, .055), 'cloth', (Q, 0, 0), 20, 7, 0xd8d0c0)
    tufts(m, [((math.sin(a) * .06, math.cos(a) * .05, z), (math.sin(a), math.cos(a), .4)) for a, z in ((R.uniform(-P, P), R.uniform(.05, .48)) for _ in range(330))], f, .024, .006); tufts(m, [((x, .034, z), (x * 4, 1, .3)) for x, z in ((R.uniform(-.055, .055), R.uniform(-.13, .04)) for _ in range(130))], f, .016, .005)
def make(): mother(); father(); gran(); guests(); boy(); suits(); paw()
