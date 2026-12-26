"""Люди: отец (dad), второй (son), вы (me). Каждая часть с началом в суставе, перёд на +z, имена как в shared/horror/figure.ts. Выполняется из things.py"""
G2 = lambda x, y, x0, y0, sx, sy: math.exp(-((x - x0) / sx) ** 2 - ((y - y0) / sy) ** 2)
def lerp(t, L):
    for (a, p), (b, q) in zip(L, L[1:]):
        if t <= b: k = (t - a) / (b - a); k = k * k * (3 - 2 * k); return p + (q - p) * k
    return L[-1][1]
def head(m, tex, side, S, feat, hair=None, hairline=.8, tint=0xffffff, nu=60, nv=46):
    """S: полуширина, высота от подбородка до темени, глубина. feat: где на рисунке глаза, нос, рот в долях, и сила рельефа"""
    W, H, Z = S; ey, ex, ny, my = feat['ey'], feat['ex'], feat['ny'], feat['my']; YH = H * hairline; old = feat.get('old', 0); wide = feat.get('wide', 1)
    def pt(u, v, grow=0, rel=1): # u: 0..1 вокруг, .5 перёд; v: 0 низ, 1 темя
        a = (u - .5) * 2 * P; t = v; y = H * t
        w = W * lerp(t, [(0, .3), (.08, .56 * feat.get('jaw', 1)), (.25, .82 * feat.get('jaw', 1)), (.45, .97), (.65, 1), (.82, .86), (.93, .55), (1, .02)]); f = Z * lerp(t, [(0, .62), (.07, .92), (.2, .9), (.45, .92), (.7, 1), (.85, .84), (.94, .52), (1, .02)]); b = Z * lerp(t, [(0, .1), (.1, .35), (.25, .7), (.45, 1.05), (.7, 1.18), (.86, .95), (.95, .55), (1, .02)])
        c, s = math.cos(a), math.sin(a); x = w * s * (1 + .06 * abs(c * s)); z = (f if c > 0 else b) * c; fx = x / W; fy = y / YH
        if c > 0 and rel:
            n = max(0, c) ** .5; q = lambda *g: G2(abs(fx), fy, *g); e = ex
            z += n * (.0045 * q(e, ey + .1, .3, .05) * (1 + old) - .0105 * q(e, ey, .2, .06) * feat.get('sock', 1) + .0065 * q(e, ey - .005, .13, .035) + .006 * q(.62, ey - .13, .2, .09) - .005 * q(.52, my + .1, .17, .1) * (.5 + old) + .0075 * G2(fx, fy, 0, my, .33 * wide, .045) - .003 * G2(fx, fy, 0, my, .3 * wide, .008) + .007 * G2(fx, fy, 0, .05, .26, .07) - .004 * G2(fx, fy, 0, my - .09, .3, .03))
            rise = max(0, min(1, (ey + .03 - fy) / max(.01, ey + .03 - ny))) if fy > ny - .015 else max(0, 1 - (ny - .015 - fy) / .045); nw = .1 + .15 * rise ** 2; z += n * feat.get('nose', 1) * (.006 + .021 * rise ** 1.3) * math.exp(-(fx / nw) ** 2) * (1 if fy < ey + .03 else max(0, 1 - (fy - ey - .03) / .1)) * (rise > 0 or fy > ny); z += n * .004 * q(.17, ny + .01, .07, .03) * feat.get('nose', 1)
            z += n * old * .0011 * math.sin(fy * 95) * q(0, .93, .7, .07)
        z += .0012 * nz((x * 30, y * 30, z * 30), 1, 2) * (1 + old); k = 1 + grow; return Vector((x * k, y + grow * (y - H * .5) * .7, z * k))
    V = [tuple(pt(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)]; Fa, Ua, Fb, Ub = [], [], [], []; X = nu + 1; mx = .28; sk = SCALE[side]
    for j in range(nv):
        for i in range(nu):
            f = (j * X + i, j * X + i + 1, (j + 1) * X + i + 1, (j + 1) * X + i); u0 = (i + .5) / nu
            if abs(u0 - .5) < mx: Fa.append(f); Ua.append([(.5 + (q % X / nu - .5) / (2 * mx) * .97, min(.985, max(.012, V[q][1] / YH))) for q in f])
            else: Fb.append(f); Ub.append([(q % X / nu * 6 * W * sk + 1, V[q][1] * sk + 1) for q in f])
    k = len(V); m.add(V, Fa + Fb, Ua + Ub, tex, tint=tint, sharp=80) if False else (m.add(V, Fa, Ua, tex, tint=tint, sharp=85), m.add(V, Fb, Ub, side, tint=tint, sharp=85))
    if hair: # волосы: корка поверх черепа
        mt, low, thick, hc = hair; n2 = 64
        for j in range(18): pass
        def hf(u, v):
            a = abs(u - .5) * 2; edge = hairline - .02 + .03 * math.sin(u * 60) * .3 if a < .3 else lerp(a, [(.3, hairline - .02), (.42, .62), (.5, .5), (.62, low), (1, low)]); t = edge + (1 - edge) * v; g = thick * min(1, v * 5) * (1 + .35 * nz((u * 25, v * 6, 1), 1, 2)); return pt(u, min(.999, t), g, 0) + Vector((0, 0, .002))
        m.sheet(hf, n2, 14, mt, (5, 1.4), tint=hc, both=False)
    return pt
def ear(m, W, y, mat, tint): [(m.soft(.013, .056, .034, (s * (W * 1.02), y, -.012), mat, (0, s * .35, 0), tint, .7, 6, .002), m.ring(.017, .0038, (s * (W * 1.02 + .008), y + .006, -.012), mat, (0, 0, Q), 12, 5, tint, squash=1)) for s in (-1, 1)]
def hand(m, mat, L=1., curl=.35, tint=0xffffff, thin=1, nail=None):
    """левая кисть: от запястья вниз, ладонь к телу (-x), большой палец вперёд"""
    m.lathe([(.021 * thin, -.02), (.02 * thin, .0), (.024 * thin, .02)], (0, -.01, 0), mat, 12, tint=tint); m.soft(.032 * thin, .1 * L, .082, (0, -.055 * L, 0), mat, e=.6, n=8, lump=.003, tint=tint)
    for i in range(4):
        z = .03 - i * .0205; l = [.078, .088, .08, .062][i] * L; pts = [(0, -.095 * L, z)]; a = .08; p = Vector(pts[0])
        for k in range(5): a += curl * (.5 + k * .22) * .6; p = p + Vector((-math.sin(a), -math.cos(a), (z * .25))) * l / 5; pts.append(tuple(p))
        m.tube(pts, lambda t: (.0092 - .0028 * t + .0012 * (abs(t - .4) < .11) + .0012 * (abs(t - .8) < .11)) * (.8 + .2 * thin), mat, 9, tint); m.ball(.0066 * (.8 + .2 * thin), pts[-1], mat, n=8, tint=tint)
        if nail: q = Vector(pts[-1]); m.soft(.004, .016, .01, tuple(q + Vector((.006, .002, 0))), 'wax', (0, 0, -a * .6), nail, .5, 5, 0)
    m.tube([(-.004, -.02, .034), (-.012, -.05 * L, .056), (-.02, -.08 * L, .064), (-.028, -.105 * L, .062)], lambda t: .0118 - .004 * t, mat, 9, tint); m.ball(.0078, (-.028, -.105 * L, .062), mat, n=8, tint=tint)
def limb(m, L, r0, r1, mat, bulge=0, tint=0xffffff, fold=.0, seed=0, uv=(2, 2), sq=1, cuff=0):
    def f(u, v): a = -u * 2 * P; r = (r0 + (r1 - r0) * v + bulge * math.sin(min(1, v * 1.4) * P)) * (1 + fold * math.sin(v * 26 + math.sin(a + seed) * 2.5) * (.4 + v * .6)); r += cuff * (v > .93); return Vector((math.sin(a) * r, .03 - (L + .03) * v, math.cos(a) * r * sq))
    m.sheet(f, 18, 18, mat, uv, tint=tint, both=False)
    m.ball((r0 * 1.0, r0 * .9, r0 * sq), (0, .025, 0), mat, n=14, tint=tint); m.ball((r1 * .98, r1 * .7, r1 * sq * .98), (0, -L, 0), mat, n=12, tint=tint)
def trunk(m, rings, mat, uv=(5, 5), tint=0xffffff, fold=.0, both=False, nv=26):
    """rings: [(y, полуширина, перёд, зад, сдвиг z)] снизу вверх"""
    def f(u, v): a = u * 2 * P; y = rings[0][0] + (rings[-1][0] - rings[0][0]) * v; g = [lerp(y, [(r[0], r[i]) for r in rings]) for i in (1, 2, 3, 4)]; s, c = math.sin(a), math.cos(a); k = 1 + fold * nz((s * 2, y * 9, c * 2), 1.6, 2); return Vector((g[0] * abs(s) ** .85 * (1 if s >= 0 else -1) * k, y, (g[1] if c > 0 else g[2]) * abs(c) ** .9 * (1 if c >= 0 else -1) * k + g[3]))
    m.sheet(f, 34, nv, mat, uv, tint=tint, both=both)
def shoe(m, mat, tint, L=.26, w=.088, y=-.05): m.soft(w, .07, L, (0, y + .02, L * .24), mat, e=.6, n=9, lump=.003, tint=tint); m.box(w * .98, .018, L * .98, (0, y - .012, L * .24), 'bakelite', .006); m.lathe([(.04, 0), (.045, .05), (.043, .075), (.036, .075)], (0, y + .03, 0), mat, 14, tint=tint)
def dad():
    C = 0xb4c0cc; F_ = {'ey': .63, 'ex': .42, 'ny': .4, 'my': .25, 'old': 1, 'jaw': 1.04}; F_.update(FACE.get('dad', {}))
    m = M('dad_head', False).at(0, -.012, .012); head(m, 'dadface', 'skin', (.08, .24, .1), F_, ('greyhair', .3, .06, 0xd0d4d8), .8, C); ear(m, .08, .115, 'skin', C); m.at()
    m = M('dad_neck', False); m.lathe([(.075, -.05), (.062, -.02), (.056, .03), (.058, .09), (.05, .12)], (0, 0, -.004), 'skin', 18, tint=C); m.lathe([(.078, -.045), (.082, -.02), (.076, .015), (.07, .012), (.066, -.03)], (0, 0, -.002), 'knit', 22)
    m = M('dad_torso', False); trunk(m, [(-.12, .175, .15, .11, .01), (.04, .178, .165, .112, .012), (.2, .182, .145, .115, .008), (.34, .19, .125, .12, -.002), (.43, .165, .095, .1, -.006), (.475, .085, .07, .075, -.004)], 'knit', (4, 2.4), fold=.05); m.lathe([(.176, -.13), (.183, -.12), (.18, -.07), (.172, -.065)], (0, 0, .02), 'knit', 26, squash=.77, tint=0xd0c8c0)
    m = M('dad_hips', False); trunk(m, [(-.12, .165, .1, .12, 0), (0, .17, .135, .118, .008), (.09, .165, .14, .105, .01)], 'trousers', (3, 1), fold=.02)
    m = M('dad_arm', False); limb(m, .29, .062, .05, 'knit', .004, fold=.035, uv=(1.4, 1.5)); m = M('dad_fore', False); limb(m, .245, .05, .036, 'knit', .004, fold=.03, uv=(1.2, 1.4), cuff=.006); m = M('dad_hand', False); hand(m, 'skin', 1.05, .3, C)
    m = M('dad_thigh', False); limb(m, .43, .088, .066, 'trousers', .004, fold=.02, uv=(1.6, 1.8)); m = M('dad_shin', False); limb(m, .41, .066, .058, 'trousers', .002, fold=.05, seed=2, uv=(1.5, 1.8)); m = M('dad_foot', False); shoe(m, 'plaid', 0xc0b0a0)
    # ладонь, которой он закрывает вам глаза
    m = M('palm', False); m.soft(.105, .11, .034, (0, 0, 0), 'skin', e=.6, n=10, lump=.004, tint=C)
    for i in range(4): x = -.039 + i * .026; l = [.075, .09, .085, .065][i]; m.tube([(x, .045, 0), (x * 1.08, .045 + l * .5, .006), (x * 1.12, .045 + l, .016)], lambda t: .0128 - .003 * t, 'skin', 10, C); m.ball(.0098, (x * 1.12, .045 + l, .016), 'skin', n=9, tint=C); [m.tube([(x * 1.08 - .009, .045 + l * k, .0125), (x * 1.08 + .009, .045 + l * k, .0125)], .0012, 'skin', 5, 0x807880) for k in (.35, .7)]
    m.tube([(.045, -.03, .005), (.075, .0, .012), (.09, .035, .02)], lambda t: .0165 - .005 * t, 'skin', 10, C); m.ball(.0115, (.09, .035, .02), 'skin', n=9, tint=C); m.tube([(0, -.04, 0), (0, -.12, -.01), (0, -.2, -.03)], lambda t: .034 + .006 * t, 'skin', 14, C); m.tube([(0, -.13, -.012), (0, -.42, -.1)], lambda t: .046 + .012 * t, 'knit', 16)
def son():
    F_ = {'ey': .6, 'ex': .42, 'ny': .44, 'my': .22, 'old': .25, 'jaw': 1.12, 'nose': .55, 'sock': 1.3, 'wide': 1.7}; F_.update(FACE.get('son', {})); C = 0xffffff
    m = M('son_head', False).at(0, -.02, .015); pt = head(m, 'sonface', 'drowned', (.098, .285, .112), F_, ('hair', .22, .05, 0xffffff), .86, C); ear(m, .098, .125, 'drowned', C)
    for i in range(26): # мокрые пряди на лоб и щёки
        u = .5 + (i - 12.5) / 26 * .62; a = abs(u - .5); t0 = .9 - .1 * (i % 2); L = (.12 + .1 * m.r.random()) * (1.7 if a > .17 else .55); m.tube([tuple(pt(u + .004 * math.sin(k + i), max(.02, t0 - L * k / 6 / .285 * 1.0), .05, 1 if k > 1 else 0) + Vector((0, 0, .003))) for k in range(7)], lambda t: .0055 * (1 - t) + .0008, 'hair', 5)
    m.at(); m = M('son_maw', False) # раскрытая пасть, поверх губ
    def f(u, v): a = u * 2 * P; r = v; x = math.sin(a) * r * .058; y = math.cos(a) * r * .052; return Vector((x, y, -.016 * (1 - r ** 2) - .03 * (x / .058) ** 2 + .12 * y))
    m.sheet(f, 28, 8, 'mouth', both=False); V, F, UV, *_ = m.parts[-1]; m.parts[-1] = (V, F, [[(.5 + V[i][0] / .12, .5 + V[i][1] / .108) for i in q] for q in F], *m.parts[-1][3:]); m.tube([(math.sin(i / 30 * 2 * P) * .06, math.cos(i / 30 * 2 * P) * .054, -.03 * math.sin(i / 30 * 2 * P) ** 2 + .001 + .0065 * math.cos(i / 30 * 2 * P)) for i in range(30)], .0065, 'drowned', 8, 0xb0a8c0, True)
    m = M('son_neck', False); m.lathe([(.055, -.06), (.043, .0), (.041, .08), (.045, .14), (.04, .17)], (0, 0, -.004), 'drowned', 16); [m.tube([(s * .03, -.04, .022), (s * .022, .06, .034), (s * .034, .14, .02)], .007, 'drowned', 7) for s in (-1, 1)]
    m = M('son_torso', False); trunk(m, [(-.02, .128, .085, .09, .0), (.14, .136, .098, .1, .0), (.34, .152, .105, .115, -.006), (.5, .15, .088, .105, -.012), (.57, .062, .055, .06, -.012)], 'childknit', (3, 2.2), fold=.05, both=True); trunk(m, [(-.2, .11, .07, .08, 0), (-.08, .102, .066, .078, 0), (.06, .118, .08, .088, 0)], 'drowned', (3, 1.4), fold=.06); [m.tube([(math.sin(a) * .128, .03 + i * .0, math.cos(a) * .09) for a in [k / 24 * 2 * P for k in range(24)]], .008, 'childknit', 6, 0xb0b0b0, True) for i in range(1)]
    [m.tube([(s * (.02 + .09 * math.sin(k / 8 * P)), -.03 - i * .03 + .012 * math.cos(k / 8 * P), .076 - .03 * (k / 8)) for k in range(9)], .0045, 'drowned', 6) for s in (-1, 1) for i in range(2)]
    m = M('son_hips', False); trunk(m, [(-.12, .118, .075, .09, 0), (0, .122, .08, .09, 0), (.07, .112, .078, .082, 0)], 'trousers', (2, 1), 0x8088a0, fold=.05)
    m = M('son_arm', False); limb(m, .42, .043, .03, 'childknit', .002, fold=.05, uv=(1, 2)); m = M('son_foreL', False); limb(m, .2, .03, .028, 'childknit', .001, fold=.07, uv=(1, 1), cuff=.003); limb(m, .42, .024, .019, 'drowned', .003, uv=(1, 2)); LIB['son_foreL'].name = 'son_fore'; LIB['son_fore'] = LIB.pop('son_foreL')
    m = M('son_handL', False); hand(m, 'drowned', 1.65, .22, C, .75, 0x8a90a0); m = M('son_handR', False); m.soft(.075, .15, .1, (0, -.075, 0), 'knit', e=.6, n=9, lump=.006, tint=0xe08070); m.soft(.035, .07, .035, (-.02, -.06, .055), 'knit', (-.6, 0, 0), 0xe08070, .6, 6, .003); m.soft(.055, .05, .062, (0, .01, 0), 'knit', e=.5, n=7, lump=.003, tint=0xf0e0d0); m.tube([(0, .02, .03), (.03, .12, .04), (.01, .3, .05), (.03, .46, .03)], .0035, 'linen', 5)
    m = M('son_thigh', False); limb(m, .54, .06, .043, 'trousers', .002, 0x8088a0, .06, uv=(1.2, 2)); m = M('son_shin', False); limb(m, .2, .044, .046, 'trousers', 0, 0x8088a0, .07, uv=(1.2, 1)); limb(m, .53, .034, .026, 'drowned', .005, uv=(1, 2)); m = M('son_foot', False); m.soft(.085, .055, .27, (0, -.045, .07), 'drowned', e=.6, n=9, lump=.005); [m.soft(.019, .02, .045, (-.033 + i * .0165, -.055, .2 - abs(i - 1) * .008), 'drowned', e=.7, n=5, lump=.001) for i in range(5)]
def me():
    m = M('me_head', False); m.soft(.15, .215, .18, (0, .1, 0), 'skin', e=.8, n=10, lump=.002, tint=0x705850)
    def f(u, v): a = (u - .5) * 2 * P * .84 + P; r = 1 + .16 * math.sin(v * P); y = -.04 + v * .3; w = .1 * r * (1 - max(0, v - .72) ** 2 * 7); return Vector((math.sin(a) * w, y - .02 * math.cos(a) * v, math.cos(a) * w * 1.18 - .004 + .05 * v * max(0, -math.cos(a) + .0) * 0))
    m.sheet(f, 34, 16, 'hoodie', (1.6, .9)); L = [tuple(f(0, k / 14) + Vector((0, 0, .006))) for k in range(15)] + [tuple(f(1, 1 - k / 14) + Vector((0, 0, .006))) for k in range(15)]; m.tube(L, .011, 'hoodie', 8); m.soft(.2, .1, .22, (0, .235, -.01), 'hoodie', e=.7, n=8, lump=.006); m.lathe([(.075, -.02), (.09, .0), (.088, .055), (.074, .075), (.07, .03)], (0, 0, .004), 'plaid', 20, squash=1.1)
    m = M('me_neck', False); m.lathe([(.06, -.03), (.055, .1)], (0, 0, 0), 'skin', 12); m.lathe([(.09, -.05), (.1, -.02), (.088, .02), (.07, .0)], (0, 0, -.01), 'hoodie', 20)
    m = M('me_torso', False); trunk(m, [(-.12, .17, .12, .115, 0), (.05, .17, .13, .115, 0), (.25, .178, .13, .12, 0), (.36, .182, .115, .12, 0), (.44, .15, .09, .1, 0), (.48, .075, .065, .07, 0)], 'hoodie', (3, 2), fold=.06); m.soft(.2, .11, .03, (0, .0, .122), 'hoodie', (-.05, 0, 0), e=.4, n=7, lump=.004); [m.tube([(s * .03, .43, .1), (s * .034, .3, .137), (s * .03, .22, .139)], .0035, 'linen', 6) for s in (-1, 1)]
    m = M('me_hips', False); trunk(m, [(-.12, .155, .1, .118, 0), (0, .16, .11, .115, 0), (.09, .16, .11, .105, 0)], 'trousers', (3, 1), 0x9098b0, fold=.03)
    m = M('me_arm', False); limb(m, .29, .062, .05, 'hoodie', .003, fold=.05, uv=(1.2, 1.3)); m = M('me_fore', False); limb(m, .245, .05, .038, 'hoodie', .003, fold=.05, uv=(1, 1.2), cuff=.004); m = M('me_hand', False); hand(m, 'skin', 1, .3)
    m = M('me_thigh', False); limb(m, .43, .082, .062, 'trousers', .003, 0x9098b0, .025, uv=(1.5, 1.8)); m = M('me_shin', False); limb(m, .41, .062, .052, 'trousers', .002, 0x9098b0, .05, uv=(1.4, 1.8)); m = M('me_foot', False); shoe(m, 'knit', 0xc8b8a8)
    # кулак в кадре: держит ручку зеркальца или фонарик, рукоять вдоль y
    m = M('fist', False); m.soft(.05, .092, .066, (.004, 0, -.028), 'skin', e=.6, n=9, lump=.003)
    for i in range(4): y = .033 - i * .0215; m.tube([(.022, y, -.03), (.03, y, .002), (.018, y - .001, .024), (-.006, y - .002, .029), (-.021, y - .002, .014)], lambda t: .0108 - .002 * t, 'skin', 9); m.ball(.0088, (-.021, y - .002, .014), 'skin', n=8)
    m.tube([(-.012, .02, -.034), (-.025, .046, -.012), (-.02, .066, .008)], lambda t: .0125 - .003 * t, 'skin', 9); m.ball(.0095, (-.02, .066, .008), 'skin', n=8); m.tube([(.006, -.03, -.045), (.02, -.09, -.1), (.05, -.2, -.2)], lambda t: .027 + .006 * t, 'skin', 13); m.tube([(.03, -.12, -.135), (.075, -.3, -.3)], lambda t: .043 + .014 * t, 'hoodie', 16)
FACE = {} # подгонка рельефа под нарисованные лица
dad(); son(); me()
