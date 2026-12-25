"""Выжившие, Двойник и аксессуары: части тел с началом в суставе, лицом на +Z."""
import math
from kit3d import *
P = math.pi; Q = P / 2
def g(d, s): return math.exp(-(d / s) ** 2)
def lerp(a, b, t): return a + (b - a) * t
PARTS = ['pelvis', 'torso', 'head', 'armL', 'armR', 'foreL', 'foreR', 'thighL', 'thighR', 'shinL', 'shinR']

def face(m, skin, fem=0, stub=None, brow=0x3a2a20, eye=0x4a6a70, age=0, lip=0xb06a5c):
    """голова: подбородок 0.045, макушка 0.335"""
    n, k = 26, 22; V, F, UV, C = [], [], [], []; jw = .82 if fem else .92; sk = hexa(skin); lp = hexa(lip) / sk
    for i in range(k + 1):
        t = P * i / k
        for j in range(n):
            a = 2 * P * j / n; x, y, z = math.sin(t) * math.sin(a), -math.cos(t), math.sin(t) * math.cos(a); f = max(0, z); c = np.ones(3)
            p = Vector((x * .102, .19 + y * .145, z * .122 - .004))
            if y < 0: p.x *= 1 - (1 - jw * .86) * (-y) ** 1.3; p.z -= max(0, -z) * -y * -.05; p.z += .012 * f * -y
            h = p.y; w = p.x
            p.z += f * (.030 * g(w, .013) * g(h - .158, .017) + .017 * g(w, .011) * g(h - .183, .020)) # нос
            p.z += f * (.008 * g(h - .216, .012) * g(abs(w) - .035, .03)) - f * .013 * sum(g(w - s * .038, .019) * g(h - .196, .013) for s in (-1, 1)) # брови, глазницы
            for s in (-1, 1): p.x += s * .006 * g(w - s * .066, .02) * g(h - .168, .02) * f; p.z += .004 * g(w - s * .052, .02) * g(h - .165, .02) * f
            m1 = g(w, .024) * f; p.z += .007 * m1 * (g(h - .122, .006) + 1.1 * g(h - .109, .007)) - .005 * m1 * g(h - .1155, .003); p.z += .009 * g(w, .02) * g(h - .068, .016) * f # губы, подбородок
            c = c * (1 - .35 * (m1 * g(h - .1155, .003))); q = min(1, m1 * 1.1 * (g(h - .122, .006) + g(h - .109, .008))) * (.9 if fem else .5); c = c * (1 - q) + lp * q; c = c * (1 - .16 * sum(g(w - s * .038, .02) * g(h - .194, .014) for s in (-1, 1)) * f); c = c * np.array([1 + .08 * g(abs(w) - .055, .02) * g(h - .155, .02) * f, 1, 1])
            if stub: q = max(0, min(1, (.142 - h) / .02)) * (1 if z > -.1 else 0) * (1 - .8 * g(w, .02) * g(h - .115, .01)); c = c * (1 - .72 * q) + hexa(stub) / sk * .72 * q
            if age: c = c * (1 - .1 * age * (abs(nz((w * 60, h * 90, 0), 1))) * f)
            V.append(tuple(p)); C.append(c)
    for i in range(k):
        for j in range(n): b, d = i * n + j, i * n + (j + 1) % n; F.append((b, d, d + n, b + n)); UV.append([(j / n * 2, i / k), ((j + 1) / n * 2, i / k), ((j + 1) / n * 2, (i + 1) / k), (j / n * 2, (i + 1) / k)])
    m.add(V, F, UV, 'skin', tint=skin, sharp=80, vc=C)
    m.loft([(-.035, 0, -.012, .058, .056), (.0, 0, -.012, .054, .053), (.05, 0, -.008, .05, .052), (.1, 0, -.01, .052, .055)], 'skin', 14, tint=skin)
    for s in (-1, 1):
        m.ball((.0165, .0125, .0125), (s * .038, .195, .0985), 'gloss', tint=0xf0ece4, n=12); m.ball((.0078, .0078, .005), (s * .0375, .1945, .1085), 'gloss', tint=eye, n=10); m.ball((.0038, .0038, .003), (s * .0375, .1945, .1118), 'gloss', tint=0x080808, n=8)
        m.tube([(s * .058, .197, .092), (s * .048, .206, .105), (s * .036, .2085, .110), (s * .022, .203, .107)], lambda t: .0032 + (.0012 if fem else 0), 'flat' if fem else 'skin', 5, 0x1c1410 if fem else skin)
        m.tube([(s * .062, .216, .094), (s * .048, .2245, .110), (s * .032, .224, .1175), (s * .018, .219, .118)], lambda t: (.0036 if fem else .0056) * math.sin(.5 + t * 2.3), 'hair', 6, brow)
        m.ball((.012, .031, .02), (s * .101, .183, -.008), 'skin', (0, s * .35, s * -.1), skin, 10, .08); m.ball((.006, .017, .01), (s * .109, .183, -.002), 'skin', (0, s * .35, 0), 0xb08068, 8)
def shell(m, tint, line, thick=.016, back=.05, waves=9, n=26, k=11, crown=(0, 0), amp=.006, both=0):
    """волосы шапкой: line(угол) - нижний край по высоте"""
    V, F, UV, C = [], [], [], []; sd = m.r.random() * 9
    for i in range(k + 1):
        for j in range(n):
            a = 2 * P * j / n; h0 = line(a); t = i / k; y = lerp(h0, .345, 1 - (1 - t) ** 1.7); u = max(-1, min(1, (y - .19) / .152)); r = math.sqrt(max(0, 1 - u * u)); th = thick * min(1, .35 + t * 4) + amp * nz((math.sin(a) * waves + sd, t * 1.5, math.cos(a) * waves), 1)
            p = Vector((math.sin(a) * (.102 * r + th), y + (thick * .5 if t > .9 else 0), math.cos(a) * (.122 * r + th) - .004 - (back * .2 * max(0, -math.cos(a))))); V.append(tuple(p)); C.append(.72 + .4 * t + .5 * nz((math.sin(a) * 14, t, math.cos(a) * 14), 1))
    for i in range(k):
        for j in range(n): b, d = i * n + j, i * n + (j + 1) % n; F.append((b, d, d + n, b + n)); UV.append([(j / n * 5, i / k), ((j + 1) / n * 5, i / k), ((j + 1) / n * 5, (i + 1) / k), (j / n * 5, (i + 1) / k)])
    m.add(V, F, UV, 'hair', tint=tint, sharp=80, vc=C)
def lock(m, pts, r, tint, n=5): m.tube(pts, lambda t: r * (math.sin(.35 + t * 2.6)) + .0006, 'hair', n, tint)
def hand(m, L, s, skin, glove=None, w=.044, k=1.18):
    mt, c = ('leather', glove) if glove else ('skin', skin); y = -L
    m.loft([(y - .098 * k, 0, .006, w * .8 * .42, .036 * k), (y - .088 * k, 0, .006, .017 * k, .042 * k), (y - .05 * k, 0, .004, .019 * k, .043 * k), (y - .015, 0, 0, .021 * k, .033 * k), (y + .02, 0, 0, .022 * k, .028 * k)], mt, 10, tint=c)
    for i in range(4): z = .031 - i * .0205; q = (.062, .072, .068, .052)[i] * k; m.tube([(0, y - .085 * k, z * k), (-s * .004, y - .085 * k - q * .45, z * k * 1.06), (-s * .014, y - .085 * k - q * .8, z * k * 1.06), (-s * .026, y - .085 * k - q, z * k * 1.05)], lambda t: .0098 * k * (1 - .22 * t), mt, 5, c)
    m.tube([(0, y - .025 * k, .03 * k), (-s * .008, y - .05 * k, .052 * k), (-s * .016, y - .082 * k, .058 * k)], lambda t: .0118 * k * (1 - .2 * t), mt, 7, c)
def boot(m, L, tint, sole=0x1c1a18, k=1.0):
    y = -L; m.loft([(y + .0, 0, .055, .046 * k, .13), (y + .022, 0, .055, .05 * k, .134)], 'flat', 16, tint=sole, e=.8, sharp=40)
    m.loft([(y + .02, 0, .055, .046 * k, .128), (y + .05, 0, .056, .047 * k, .124), (y + .075, 0, .035, .045 * k, .098), (y + .1, 0, .008, .047 * k, .066), (y + .16, 0, -.004, .05 * k, .058), (y + .2, 0, -.004, .053 * k, .06), (y + .206, 0, -.004, .044 * k, .05)], 'leather', 16, tint=tint, e=.9)
    for i in range(4): m.tube([(-.022, y + .082 + i * .022, .1 - i * .017), (0, y + .088 + i * .022, .106 - i * .017), (.022, y + .082 + i * .022, .1 - i * .017)], .0032, 'cloth', 4, 0xb0a080)
def folds(a, b, amp, sd): return lambda ang, t, p: 1 + amp * nz((math.sin(ang) * a + sd, p.y * b, math.cos(ang) * a), 1, 2)

def person(id, skin, jacket, pants, boots, fem=0, slim=1.0, hem=.15, glove=None, dark=None, sleeve=None, matl='cloth', trim=None, skirt=0, pantmat='cloth', roll=0):
    N = lambda q: M(f'{id}.{q}', False); dk = dark or jacket; sl = sleeve or jacket; w = slim
    m = N('pelvis'); m.loft([(-.115, 0, 0, .05 * w, .06), (-.075, 0, 0, .12 * w, .1), (0, 0, -.005, .158 * w, .118), (.07, 0, 0, .15 * w, .11), (.13, 0, 0, .14 * w, .1)], pantmat, 18, tint=pants, disp=folds(4, 12, .03, 1))
    if skirt: # полы плаща
        H = skirt; V = lambda u, v: Vector((math.sin(.09 + u * (2 * P - .18)) * (.172 * w + v * .075 + .012 * v * math.sin(u * 40)), .1 - v * H, math.cos(.09 + u * (2 * P - .18)) * (.132 + v * .07 + .012 * v * math.sin(u * 40)))); m.sheet(lambda u, v: V(1 - u, v), 36, 7, matl, (3, 1), tint=jacket)
        m.sheet(lambda u, v: V(1 - u, .955 + v * .05) * 1.006, 36, 1, matl, (3, .1), tint=dk)
    m = N('torso'); vy = lambda p: 1 - .10 * (abs(p.x) < .008 and p.z > 0)
    m.loft([(-hem, 0, 0, .168 * w, .126), (-hem + .012, 0, 0, .176 * w, .134), (-hem + .05, 0, 0, .172 * w, .13), (0, 0, 0, (.15 if fem else .165) * w, .12), (.1, 0, .004, (.158 if fem else .176) * w, .126 + .008 * fem), (.21, 0, .006, (.176 if fem else .196) * w, .132 + .014 * fem), (.32, 0, 0, .206 * w, .124), (.37, 0, -.004, .212 * w, .112), (.41, 0, -.006, .205 * w, .096), (.44, 0, -.008, .17 * w, .084), (.462, 0, -.01, .125, .074), (.485, 0, -.01, .078, .066)], matl, 22, tint=jacket, e=.88, disp=folds(5, 9, .055, 3), vc=vy)
    m.box(.012, hem + .42, .006, (0, (.42 - hem) / 2, .137), 'iron', .002, (.0, 0, 0), 0x8a8a88, cut=.08) if not skirt else [m.cyl(.011, .008, (.03, .36 - i * .1, .134), 'flat', rot=(Q, 0, 0), tint=dk, n=10, bev=.002) for i in range(5)]
    m.tube([(math.sin(a) * .172 * w, -hem + .012, math.cos(a) * .13) for a in [i / 24 * 2 * P for i in range(24)]], .009, matl, 6, dk, loop=True)
    for s in (-1, 1):
        m.soft(.1, .11, .022, (s * .095 * w, -.055, .128), matl, (.0, s * .32, 0), jacket, .35, 3, .003); m.box(.106, .03, .014, (s * .096 * w, .002, .134), matl, .004, (-.06, s * .32, 0), dk)
        m.soft(.085, .075, .016, (s * .09 * w, .235, .131), matl, (-.08, s * .3, 0), jacket, .35, 3, .002) if not skirt else 0
    # воротник
    m.sheet(lambda u, v: Vector((math.sin(.35 + u * (2 * P - .7)) * (.082 + v * .022 - .02 * v * v), .44 + v * .075 - .02 * math.cos(u * 2 * P) * 1, -.008 + math.cos(.35 + u * (2 * P - .7)) * (.074 + v * .02))), 22, 3, matl, (2, .3), tint=trim or dk)
    if trim: m.loft([(.4, 0, .0, .098, .088), (.44, 0, 0, .084, .076), (.49, 0, 0, .066, .062)], 'knit', 14, tint=trim)
    for s, q in ((1, 'L'), (-1, 'R')):
        m = N('arm' + q); m.limb(.28, .07 * w, .056, matl, 14, sl, .006, top=.72, disp=folds(9, 16, .09, s * 2))
        m = N('fore' + q)
        if roll: m.limb(.24, .054, .036, 'skin', 12, skin, .003); m.loft([(-.075, 0, 0, .06, .06), (-.07, 0, 0, .067, .067), (-.03, 0, 0, .069, .069), (.0, 0, 0, .061, .061), (.04, 0, 0, .04, .04)], matl, 12, tint=dk, disp=folds(9, 30, .1, 4))
        else: m.limb(.215, .06, .044, matl, 14, sl, .004, disp=folds(9, 18, .1, s * 5)); m.loft([(-.246, 0, 0, .036, .036), (-.244, 0, 0, .05, .05), (-.205, 0, 0, .052, .052), (-.2, 0, 0, .044, .044)], matl, 14, tint=dk)
        hand(m, .245, s, skin, glove, k=1.12 if fem else 1.25)
        m = N('thigh' + q); m.limb(.43, .092 * w, .07, pantmat, 14, pants, .004, disp=folds(6, 14, .05, s * 3), squash=1.06)
        m = N('shin' + q); m.limb(.28, .07, .054, pantmat, 14, pants, .008, disp=folds(7, 20, .07, s * 7)); m.loft([(-.3, 0, -.004, .058, .064), (-.285, 0, -.004, .064, .07), (-.25, 0, -.002, .06, .064)], pantmat, 14, tint=pants, disp=folds(8, 40, .1, 2)); boot(m, .45, boots, k=.94 if fem else 1.04)
    return N('head')

def heroes():
    h = person('marcus', 0xd8a888, 0xb8562a, 0x4a4238, 0x6a4a34, dark=0x7a3a22, trim=0x4a4a44, glove=0x9a7448, slim=1.06)
    face(h, 0xd8a888, stub=0x5a3420, brow=0x5a3018, age=.5); shell(h, 0x7a3e20, lambda a: .235 + .02 * math.cos(a * 2) if math.cos(a) > .1 else (.2 if abs(math.sin(a)) > .8 else .115 + .06 * abs(math.sin(a))), .014)
    [lock(h, [(x, .3, .08), (x + .012, .3, .118), (x + .03, .268, .128)], .013, 0x8a4824) for x in (-.05, -.03, -.01, .01, .03)] # чёлка набок
    h.tube([(-.034, .124, .112), (-.016, .1325, .1275), (0, .1345, .1315), (.016, .1325, .1275), (.034, .124, .112)], lambda t: .003 + .0055 * math.sin(t * P), 'hair', 6, 0x7a4426)
    m = LIB['marcus.pelvis']; m.tube([(math.sin(a) * .176, .055, math.cos(a) * .138) for a in [i / 28 * 2 * P for i in range(28)]], .0165, 'leather', 6, 0xc09060, loop=True); m.box(.05, .042, .014, (0, .055, .15), 'iron', .004, tint=0xc0c0b8)
    m.soft(.1, .13, .05, (.17, -.0, .06), 'leather', (0, .95, 0), 0xb08050, .3, 5, .004); m.soft(.09, .11, .045, (-.175, .0, .055), 'leather', (0, -.95, 0), 0xb08050, .3, 5, .004)
    m.cyl(.011, .2, (.182, .03, .085), 'wood', rot=(.12, 0, .1), tint=0xe0b080, n=8); m.box(.028, .028, .1, (.176, .135, .092), 'iron', .006, tint=0xb0b0b0) # молоток
    m.box(.024, .19, .009, (-.19, .05, .07), 'iron', .003, (0, .5, -.1), 0xb8b8b8); m.ring(.017, .007, (-.2, .15, .07), 'iron', (Q, 0, 0), 10, 5, 0xb8b8b8); m.cyl(.013, .09, (-.17, .09, .1), 'gloss', tint=0xc03020, n=8); m.ring(.045, .009, (-.12, -.02, -.13), 'gloss', (Q, 0, 0), 16, 6, 0xd0a020)
    [LIB['marcus.torso'].box(.35, .03, .004, (0, y, z), 'gloss', .001, tint=0xe0d8a0, cut=.05) for y, z in ()]
    for q, s in (('armL', 1), ('armR', -1)): LIB['marcus.' + q].loft([(-.17, 0, 0, .072, .072), (-.168, 0, 0, .0735, .0735), (-.142, 0, 0, .0745, .0745), (-.14, 0, 0, .073, .073)], 'gloss', 14, tint=0xd8d0a0)
    m = LIB['marcus.torso']; m.tube([(math.sin(a) * .2, .11, math.cos(a) * .137) for a in [i / 30 * 2 * P for i in range(30)]], lambda t: .012, 'gloss', 6, 0xd8d0a0, loop=True)

    h = person('emily', 0xecc4a8, 0xd8cfb8, 0x3c4450, 0x4a3a34, fem=1, slim=.9, hem=.06, dark=0xa89c80, skirt=.42)
    face(h, 0xecc4a8, fem=1, brow=0x5a3a22, eye=0x3a6a58, lip=0xb85a58); shell(h, 0xc08a48, lambda a: .235 if math.cos(a) > .55 else .14 if math.cos(a) > .1 else .04, .02, waves=6)
    for i in range(13): a = .62 + i / 12 * (2 * P - 1.24); x, z = math.sin(a), math.cos(a); lock(h, [(x * .1, .26, z * .115), (x * .125, .16, z * .13 - .006), (x * .12, .06, z * .12 - .012), (x * .1 + .012 * math.sin(i * 2), .0 - .012 * (i % 3), z * .1 - .014)], .023, (0xc89050, 0xb07c3c, 0xd09c5c)[i % 3])
    [lock(h, [(s * .012, .325, .06), (s * .055, .292, .105), (s * .098, .225, .078), (s * .108, .15, .05)], .017, 0xd09c5c) for s in (-1, 1)]
    m = LIB['emily.torso']; m.tube([(math.sin(a) * .162, .0, math.cos(a) * .13) for a in [i / 26 * 2 * P for i in range(26)]], .014, 'cloth', 6, 0x8a7c60, loop=True); m.box(.04, .04, .012, (0, 0, .145), 'iron', .004)
    m.tube([(-.13, .42, .06), (-.06, .3, .142), (.05, .14, .146), (.14, .0, .13), (.19, -.1, .06)], .011, 'leather', 6, 0x9a5a34); m.tube([(-.13, .42, -.06), (-.04, .28, -.134), (.08, .1, -.134), (.19, -.1, -.03)], .011, 'leather', 6, 0x9a5a34)
    m.soft(.085, .17, .21, (.235, -.17, .01), 'leather', (0, 0, .06), 0xb84a3a, .3, 8, .006); m.soft(.09, .08, .216, (.238, -.115, .01), 'leather', (0, 0, .06), 0xa03c30, .35, 7, .003); m.box(.004, .024, .075, (.287, -.17, .01), 'flat', .001, (0, 0, .06), 0xf0ece0); m.box(.004, .075, .024, (.287, -.17, .01), 'flat', .001, (0, 0, .06), 0xf0ece0)

    h = person('jake', 0xb07a58, 0x2f62a0, 0x3a3e44, 0xc0bcb0, dark=0x1c3a62, slim=.96, sleeve=0x2f62a0, hem=.1, trim=0x8a8e92)
    face(h, 0xb07a58, brow=0x1c1410, eye=0x3a2414, lip=0x8a4a3c); shell(h, 0x2c1e16, lambda a: .25 if math.cos(a) > .2 else (.205 if abs(math.sin(a)) > .75 else .14), .02, waves=12, amp=.012)
    for i in range(16): a = i * 2.4; r = .02 + .07 * (i % 4) / 3; x, z = math.sin(a) * r, math.cos(a) * r; y = .185 + .16 * math.sqrt(max(0, 1 - (r / .118) ** 2)); lock(h, [(x, y, z), (x * 1.2, y + .024, z * 1.2 + .006), (x * 1.5, y + .02 - r * .2, z * 1.5 + .016)], .019, (0x34241a, 0x241812)[i % 2])
    h.tube([(math.sin(a) * .113, .247 - .006 * math.cos(a), math.cos(a) * .128 - .006) for a in [i / 26 * 2 * P for i in range(26)]], .0135, 'knit', 6, 0xe8e0d0, loop=True); h.tube([(math.sin(a) * .1155, .247 - .006 * math.cos(a), math.cos(a) * .1305 - .006) for a in [i / 26 * 2 * P for i in range(26)]], .0085, 'knit', 5, 0xc83028, loop=True)
    [lock(h, [(s * .012, .245, -.14), (s * .03, .2, -.165), (s * .035, .13, -.16)], .016, 0xc83028) for s in (-1, 1)]
    m = LIB['jake.torso']; [m.tube([(s * .08, .43, .072), (s * .13, .3, .128), (s * .172, .1, .098), (s * .168, -.08, .092)], .0055, 'cloth', 5, 0xe8e4d8) for s in (-1, 1)]; [LIB['jake.' + q].tube([(s * .078, .02, 0), (s * .072, -.14, 0), (s * .062, -.28, 0)], .0065, 'cloth', 5, 0xe8e4d8) for q, s in (('armL', 1), ('armR', -1))]
    m.sheet(lambda u, v: Vector((math.sin(P * .5 + u * P) * (.11 + .035 * math.sin(v * P)), .46 - v * .11, -.05 + math.cos(P * .5 + u * P) * (.07 + .06 * math.sin(v * P)))), 14, 6, 'cloth', (1, .4), tint=0x26528a)

    h = person('sofia', 0xd0a080, 0x2f5a3c, 0x54483c, 0x3a3230, fem=1, slim=.9, dark=0x1c3a28, hem=.12, trim=0xc8a040)
    face(h, 0xd0a080, fem=1, brow=0x20140e, eye=0x4a3018, lip=0xa85048); shell(h, 0x3a2418, lambda a: .245 if math.cos(a) > .45 else .175 if math.cos(a) > 0 else .1 + .05 * abs(math.sin(a)), .014, waves=5, amp=.003)
    [lock(h, [(s * .02, .33, .05), (s * .06, .3, .1), (s * .1, .235, .07), (s * .104, .18, -.02)], .016, 0x44291a) for s in (-1, 1)]
    for i in range(6): t = i / 5; y, z = .165 - t * .185, -.142 - .012 * math.sin(t * P) - t * .012; [h.ball((.021 - .006 * t, .025, .019 - .004 * t), (s * .011 * (1 - .3 * t), y - (s > 0) * .015, z), 'hair', (0, 0, s * .6), 0x4a2e1e if s > 0 else 0x382216, 8) for s in (-1, 1)]
    h.ring(.012, .006, (0, -.045, -.168), 'cloth', n=10, m=5, tint=0xc8a040); lock(h, [(0, -.045, -.168), (.004, -.075, -.17), (0, -.1, -.162)], .017, 0x3a2418)
    m = LIB['sofia.torso']; [m.box(.012, .05, .02, (s * .09, .4, .098), 'leather', .003, tint=0x8a6040) for s in (-1, 1)]; m.tube([(.14, .4, .03), (.05, .26, .14), (-.09, .06, .138), (-.17, -.06, .06)], .009, 'leather', 5, 0x7a5a3c); m.soft(.05, .1, .12, (-.195, -.1, .02), 'leather', (0, 0, -.08), 0x7a5a3c, .35, 6, .004)
    LIB['sofia.foreL'].ring(.05, .009, (0, -.19, 0), 'leather', n=12, m=5, tint=0x5a4030)

def monster():
    N = lambda q: M(f'monster.{q}', False); SK = 0x969e98; bone = lambda f, a: (lambda ang, t, p: 1 + a * 1.5 * nz((math.sin(ang) * f, p.y * 9, math.cos(ang) * f), 1, 3))
    vein = lambda p: np.array([1, 1, 1]) * (1 - .35 * max(0, nz((p.x * 9, p.y * 7, p.z * 9), 1, 3))); R = (0x5a2e20, 0x3a4048, 0x2c3a30)
    def rag(m, f, nu, nv, c): # лохмотья с рваным краем
        m.sheet(lambda u, v: f(u, v * (1 - .45 * abs(nz((u * 7, m.r.random() * 0 + 3, 0), 1, 3)) * (v > .5))), nu, nv, 'cloth', (1.5, 1), tint=c)
    m = N('pelvis'); m.loft([(-.12, 0, -.01, .06, .06), (-.08, 0, -.01, .12, .085), (-.02, 0, -.01, .155, .1), (.04, 0, -.01, .15, .09), (.1, 0, 0, .1, .075), (.16, 0, 0, .085, .07)], 'pale', 20, tint=0x8c948e, disp=bone(6, .12), vc=vein); [m.ball((.03, .05, .04), (s * .125, .05, .045), 'pale', (0, 0, s * .4), tint=SK, n=10) for s in (-1, 1)]
    rag(m, lambda u, v: Vector((math.sin(u * 2 * P) * (.165 + v * .05), .08 - v * .34, math.cos(u * 2 * P) * (.115 + v * .05) + .012 * math.sin(u * 30))), 30, 7, 0x4a4a48); m.tube([(math.sin(a) * .17, .07 + .01 * math.sin(a * 3), math.cos(a) * .118) for a in [i / 24 * 2 * P for i in range(24)]], .011, 'leather', 5, 0x6a5040, loop=True)
    m = N('torso')
    def ribs(a, t, p):
        y = p.y; q = max(0, min(1, (y - .2) / .06)) * max(0, min(1, (.56 - y) / .08)); w = math.sin((y + .05 * abs(math.sin(a)) - .02 * math.cos(a)) * 105); return 1 + .055 * q * w * (1 - .75 * g(math.sin(a), .22)) - .07 * q * g(math.sin(a), .12) * (math.cos(a) > 0) + .05 * nz((p.x * 9, y * 9, p.z * 9), 1, 2)
    ys = [i / 34 for i in range(35)]; prof = lambda t: (.085 + .012 * math.sin(t * 9) if t < .22 else 0); RR = []
    for t in ys: y = -.06 + t * .74; w = np.interp(t, [0, .15, .3, .5, .7, .82, .9, 1], [.09, .078, .12, .165, .185, .17, .1, .055]); d = np.interp(t, [0, .15, .3, .5, .7, .82, .9, 1], [.072, .062, .1, .135, .13, .105, .075, .05]); RR.append((y, .02 * math.sin(t * 4), -.045 * math.sin(t * P) + .035 * t, w, d))
    m.loft(RR, 'pale', 30, tint=SK, disp=ribs, vc=lambda p: vein(p) * (.78 if .2 < p.y < .54 and math.sin((p.y + .05 * abs(p.x) / .17) * 105) < -.4 else 1))
    for i in range(13): t = i / 12; m.ball((.017, .02, .024), (.02 * math.sin(t * 4), -.02 + t * .66, -.045 * math.sin(t * P) + .035 * t - np.interp(t, [0, .15, .5, .8, 1], [.08, .068, .14, .12, .055])), 'pale', (.3, 0, 0), 0xc0c0b4, 8)
    for s, x, y in ((1, .3, .6), (-1, -.26, .46)): m.tube([(s * .03, .6, .06), (x * .5, y + .02, .08), (x * .8, y + .012, .03), (x, y, 0)], lambda t: .026 + .03 * t, 'pale', 9, SK, warp=.2); m.tube([(s * .05, .6, -.05), (x * .55, y + .0, -.08), (x, y, -.01)], lambda t: .05 + .018 * t, 'pale', 10, SK, warp=.25); m.tube([(s * .14, .36, 0), (x * .85, y - .1, .0), (x, y, 0)], lambda t: .075 - .015 * t, 'pale', 10, SK, warp=.2); m.ball((.07, .062, .075), (x, y, 0), 'pale', tint=SK, n=14, warp=.2)
    rag(m, lambda u, v: Vector((.02 + math.sin(-.4 + u * 3.9) * (.205 + .02 * v), .5 - v * .46 + .06 * u, -.03 + math.cos(-.4 + u * 3.9) * (.165 + .012 * math.sin(u * 22)))), 26, 9, R[0]); rag(m, lambda u, v: Vector((-.12 - .14 * u, .57 - .1 * u - .02 * v, .12 - v * .24)), 8, 8, R[0]); rag(m, lambda u, v: Vector((.06 + .22 * u, .64 - .0 * u - .015 * math.sin(v * 9), .1 - v * .2)), 7, 7, 0x4a6a88)
    m.tube([(-.12, .6, .1), (.03, .42, .13), (.14, .2, .115), (.1, .0, .09)], .009, 'cloth', 5, 0xb03028)
    m = N('head') # провал вместо лица
    n, k = 30, 24; V, F, UV, C = [], [], [], []
    for i in range(k + 1):
        t = P * i / k
        for j in range(n):
            a = 2 * P * j / n; x, y, z = math.sin(t) * math.sin(a), -math.cos(t), math.sin(t) * math.cos(a); p = Vector((x * .1, .2 + y * .19, z * .125 + .02)); q = math.exp(-((x / .52) ** 2 + ((y + .12) / .62) ** 2) ** 1.6) * (z > 0); p.z -= .17 * q; e = math.exp(-((math.hypot(x / .62, (y + .12) / .74) - 1) / .16) ** 2) * (z > .15); p.z += .02 * e; p *= 1 + .035 * nz((x * 3, y * 3, z * 3), 1, 3); w = 1 - .97 * min(1, q * 1.5); V.append(tuple(p)); C.append(np.array([w, w * (1 - .3 * e), w * (1 - .3 * e)]))
    for i in range(k):
        for j in range(n): b, d = i * n + j, i * n + (j + 1) % n; F.append((b, d, d + n, b + n)); UV.append([(j / n * 2, i / k), ((j + 1) / n * 2, i / k), ((j + 1) / n * 2, (i + 1) / k), (j / n * 2, (i + 1) / k)])
    m.add(V, F, UV, 'pale', tint=0x9ca49e, sharp=80, vc=C); m.loft([(-.04, 0, 0, .052, .05), (.06, .004, .004, .046, .044), (.12, 0, .01, .05, .05)], 'pale', 14, tint=SK, disp=bone(9, .16))
    for i in range(15): a = i / 15 * 2 * P; r = 1; x, y = math.sin(a) * .052, .178 + math.cos(a) * .108; m.tube([(x, y, .118), (x * .82, .178 + (y - .178) * .84, .1), (x * .55, .178 + (y - .178) * .6, .07 - .01 * (i % 2))], lambda t: .0062 * (1 - t) + .0008, 'pale', 5, 0xc8c0a8) # загнутые внутрь зубцы
    for i in range(16): a = P * .5 + i / 15 * P; x, z = math.sin(a), math.cos(a); y0 = .33 - .05 * (i % 3); lock(m, [(x * .07, y0 + .03, z * .08 + .02), (x * .115, y0 - .07, z * .14 + .01), (x * .11, y0 - .2 - .04 * (i % 4), z * .13)], .009, 0x2a2624, 5)
    for s, q in ((1, 'L'), (-1, 'R')):
        k = 1.12 if s > 0 else .95; m = N('arm' + q); m.limb(.52, .064 * k, .046, 'pale', 13, SK, .012, mid=9, top=.8, disp=bone(9, .18), vc=vein); rag(m, lambda u, v: Vector((math.sin(u * 2 * P) * (.082 * k + .01 * math.sin(u * 25)), .05 * abs(math.cos(u * P)) - v * (.34 if s > 0 else .22), math.cos(u * 2 * P) * .088 * k)), 18, 6, 0x4a6a88 if s > 0 else R[0])
        m = N('fore' + q); m.limb(.42, .052, .03, 'pale', 12, SK, .01, mid=8, disp=bone(10, .2), vc=vein); m.ball((.03, .05, .036), (0, .0, -.028), 'pale', tint=SK, n=10); m.loft([(-.56, 0, .0, .014, .044), (-.52, 0, 0, .024, .052), (-.46, 0, 0, .025, .04), (-.41, 0, 0, .026, .03)], 'pale', 12, tint=SK, disp=bone(9, .1))
        for i in range(4): # пальцы: каждый раздваивается
            z = .042 - i * .028; L = (.2, .26, .24, .17)[i] * k; b = (-s * .02, -.54 - L * .5, z * 1.5); m.tube([(0, -.53, z), (s * .012, -.54 - L * .25, z * 1.3), b], lambda t: .0125 - .003 * t, 'pale', 6, SK, warp=.2); m.ball(.0125, b, 'pale', n=7); [m.tube([b, (b[0] - s * .012, b[1] - L * .3, b[2] + q2 * .022), (b[0] - s * .04, b[1] - L * .62, b[2] + q2 * .03)], lambda t: .0095 * (1 - t) + .0012, 'pale', 5, 0x8a8078) for q2 in (-1, 1)]
        m.tube([(0, -.44, .03), (-s * .01, -.5, .08), (-s * .02, -.58, .1), (-s * .045, -.64, .09)], lambda t: .013 * (1 - t) + .002, 'pale', 6, SK)
        m = N('thigh' + q); m.limb(.57, .078, .054, 'pale', 14, SK, .01, mid=9, disp=bone(8, .16), vc=vein); rag(m, lambda u, v: Vector((math.sin(u * 2 * P) * .094, .03 - v * (.5 if s > 0 else .3), math.cos(u * 2 * P) * (.094 + .012 * math.sin(u * 19)))), 18, 7, 0x3a3e44)
        m = N('shin' + q); m.limb(.5, .056, .032, 'pale', 13, SK, .008, mid=9, disp=bone(10, .18), vc=vein); m.ball((.034, .04, .025), (0, -.01, .04), 'pale', tint=SK, n=10); m.loft([(-.57, 0, .05, .03, .1), (-.55, 0, .05, .036, .108), (-.525, 0, .03, .032, .075), (-.49, 0, 0, .03, .035)], 'pale', 12, tint=SK, disp=bone(9, .1)); [m.tube([(x, -.55, .12), (x * 1.5, -.548, .19), (x * 1.9, -.566, .24 - abs(x))], lambda t: .013 * (1 - t * .75), 'pale', 6, 0xc8c0b8) for x in (-.028, 0, .028)]; m.ball((.024, .022, .03), (0, -.548, -.045), 'pale', tint=SK, n=8)

def accs():
    m = M('acc.0', False); c = 0xc02c28; pts = [(math.sin(a) * (.095 + .008 * math.sin(a * 3)), .455 + .018 * math.sin(a * 2 + 1), -.008 + math.cos(a) * .09) for a in [i / 22 * 2 * P for i in range(22)]]; m.tube(pts, .033, 'knit', 9, c, loop=True, warp=.25); m.tube([(math.sin(a) * .1, .43, -.004 + math.cos(a) * .098) for a in [i / 22 * 2 * P for i in range(22)]], .024, 'knit', 8, 0x9a2420, loop=True, warp=.25)
    [m.sheet(lambda u, v, x=x, L=L: Vector((x + (u - .5) * .075 + .01 * math.sin(v * 5), .43 - v * L, .13 + .035 * math.sin(v * 2.2) + .006 * math.sin(u * 9))), 4, 7, 'knit', (.5, 1.6), tint=c) for x, L in ((.05, .3), (-.02, .22))]
    m = M('acc.1', False); c = 0xd8a030; m.loft([(.23, 0, -.004, .118, .136), (.234, 0, -.004, .126, .144), (.262, 0, -.004, .126, .143), (.274, 0, -.004, .118, .136), (.31, 0, -.006, .108, .124), (.345, 0, -.01, .08, .092), (.366, 0, -.012, .044, .05), (.374, 0, -.012, .012, .014)], 'knit', 22, tint=c, cap=(0, 1)); m.ball(.034, (0, .392, -.012), 'knit', tint=0xe8e0d0, n=12, warp=.3, rough=20)
    m = M('acc.2', False); m.tube([(math.sin(a) * .115, .252, math.cos(a) * .131 - .005) for a in [i / 24 * 2 * P for i in range(24)]], .0115, 'cloth', 6, 0x282c30, loop=True); m.tube([(0, .252 + .12 * math.sin(t * P), .13 - .265 * t) for t in [i / 10 for i in range(11)]], .008, 'cloth', 5, 0x282c30); m.box(.06, .045, .03, (0, .256, .143), 'gloss', .008, tint=0xd0d030); m.cyl(.021, .022, (0, .256, .164), 'iron', rot=(Q, 0, 0), n=14); m.disc(.017, (0, .256, .1762), 'glow', tint=0xfff0c8, n=14); m.box(.05, .035, .025, (0, .252, -.146), 'gloss', .006, tint=0x303438)
    m = M('acc.3', False); c = 0x7a7040; m.soft(.3, .4, .17, (0, .2, -.215), 'cloth', (.04, 0, 0), c, .4, 9, .015); m.soft(.29, .12, .19, (0, .4, -.205), 'cloth', (.1, 0, 0), 0x5a5430, .45, 7, .008); m.soft(.2, .16, .07, (0, .12, -.315), 'cloth', tint=0x5a5430, e=.4, n=6, lump=.006); m.cyl(.055, .34, (0, .475, -.2), 'cloth', rot=(0, 0, Q), tint=0x3c5a78, n=12, bev=.01, warp=.06)
    [(m.tube([(s * .11, .43, -.1), (s * .125, .46, -.02), (s * .13, .4, .09), (s * .14, .25, .142), (s * .175, .1, .08), (s * .17, .04, -.1)], .014, 'cloth', 6, 0x3c3824), m.box(.02, .1, .006, (s * .07, .3, -.312), 'leather', .002, tint=0x8a6040)) for s in (-1, 1)]
def big(n, k): m = LIB[n]; m.parts = [([v * k for v in p[0]],) + p[1:] for p in m.parts]
def build(): heroes(); monster(); accs(); [big(n, 1.12) for n in ('marcus.head', 'emily.head', 'jake.head', 'sofia.head', 'acc.1', 'acc.2')]
NAMES = [f'{h}.{p}' for h in ('marcus', 'emily', 'jake', 'sofia', 'monster') for p in PARTS] + [f'acc.{i}' for i in range(4)]
