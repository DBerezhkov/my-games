"""Вещи «Подлёдного» -> public/things.bin. Запуск: tools/blender.sh tools/things.py [имя ...]"""
import math, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../tools'); sys.path.insert(0, H)
from kit3d import *
SCALE.update(tent=.62, wood=1.1, iron=1.6, steel=2, zinc=3, coat=2.2, parka=1.7, pants=2, fur=4, felt=4, flesh=6, knit=4.5, plastic=1.4, sled=1, blue=3, buran=1.2, rubber=3, blanket=1.4, rope=7, iceside=.8, snow=.5, loose=1, water=1, skin=.55, belly=.6, paper=2, ice=.5, thin=.6)
P = math.pi; Q = P / 2; W = 0xffffff
def B(m, x0, x1, y0, y1, z0, z1, mat, **k): return m.box(x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat, **k)
def g(d, s): return math.exp(-(d / s) ** 2)
def face(m, w, h, at, mat, rot=(0, 0, 0), tint=W): m.pic(w, h, at, mat, rot, tint=tint)
# ---------- палатка: куб 3.8 м, вход на +z
def tents():
    H2, T = 1.9, 2.05
    m = M('tent')
    def wall(fx, fz, ax, az, hole):
        """полотно от угла до угла, выгнутое наружу крестом дуг"""
        def f(u, v, k=1):
            b = .16 * math.sin(u * P) * math.sin(v * P) - .05 * abs(math.sin(u * 2 * P)) * math.sin(v * P); y = v * T; s = 1 - .10 * v ** 3; x = (fx + ax * (u - .5) * 2 * H2) * s; z = (fz + az * (u - .5) * 2 * H2) * s; n = Vector((fx, 0, fz)).normalized(); w = .012 * nz((x * 3, y * 3, z * 3), 1)
            return Vector((x, y, z)) + n * (b + w)
        if not hole: m.sheet(f, 18, 12, 'tent', (2.4, 1.3)); return
        for u0, u1, v0, v1, nu, nv in ((0, .345, 0, 1, 7, 12), (.655, 1, 0, 1, 7, 12), (.345, .655, .87, 1, 6, 2)):
            m.sheet(lambda u, v: f(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v), nu, nv, 'tent', (2.4 * (u1 - u0), 1.3 * (v1 - v0)))
        for u in (.345, .655): m.tube([tuple(f(u, i / 8 * .87) + Vector((0, 0, .015))) for i in range(9)], .016, 'rubber', 5)
        m.tube([tuple(f(.345 + .31 * i / 6, .87) + Vector((0, 0, .015))) for i in range(7)], .016, 'rubber', 5)
        m.tube([tuple(f(.33, .06 + i / 10 * .8) + Vector((0, 0, .09))) for i in range(11)], lambda t: .055 + .015 * math.sin(t * 20), 'tent', 9, warp=.25) # закатанный полог
        for v in (.25, .5, .75): m.ring(.066, .008, tuple(f(.33, .06 + v * .8) + Vector((0, 0, .09))), 'rope', n=10, m=4)
    wall(0, H2, 1, 0, True); wall(0, -H2, -1, 0, False); wall(H2, 0, 0, -1, False); wall(-H2, 0, 0, 1, False)
    r = H2 * .9; m.sheet(lambda u, v: Vector(((u - .5) * 2 * r, T + .3 * math.sin(u * P) * math.sin(v * P), (.5 - v) * 2 * r)), 14, 14, 'tent', (2.2, 2.2))
    m = M('tentbones', False)
    for a, b in (((-1, -1), (1, 1)), ((-1, 1), (1, -1))): m.tube([(a[0] * r * (1 - 2 * t), T - .03 + .29 * math.sin(t * P) ** 1.4, a[1] * r * (1 - 2 * t)) for t in np.linspace(0, 1, 11)], .013, 'steel', 6)
    for k in range(4):
        c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][k]; m.tube([((c * H2 + s * H2) * (1 - .1 * t ** 3) * .985, T * t, (-s * H2 + c * H2) * (1 - .1 * t ** 3) * .985) for t in np.linspace(0, 1, 7)], .014, 'steel', 6)
        for q in (-1, 1):
            if k != 1 or True: m.tube([tuple(Vector((s * (H2 - .06) + c * q * (1 - 2 * t) * H2 * .96, T * t, c * (H2 - .06) - s * q * (1 - 2 * t) * H2 * .96)) * 1 + Vector((s, 0, c)) * (.1 * math.sin(t * P))) for t in np.linspace(.02, .98, 9)], .009, 'steel', 5) if k else None
    m = M('skirt') # юбка, присыпанная снегом
    for k in range(4):
        for i in range(9):
            t = (i + .5) / 9 * 2 - 1
            if k == 0 and abs(t) < .36: continue
            c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][k]; w = m.r.uniform(.2, .32); m.ball((w * 1.1, w * .55, w), (c * t * H2 + s * (H2 + .1), .02, -s * t * H2 + c * (H2 + .1)), 'loose', (0, m.r.random() * 3, 0), n=9, warp=.3)
    for x, z in ((2.6, 2.6), (-2.6, 2.6), (2.6, -2.6), (-2.6, -2.6)): m.tube([(x * .7, 1.75, z * .7), (x, .06, z)], .006, 'rope', 4); m.cyl(.012, .2, (x, .08, z), 'steel', n=6, rot=(.3, 0, .3))
    m = M('mat'); m.box(1.5, .025, .62, (0, .0125, 0), 'felt', .008, warp=.012, cut=.25, tint=0xa8b890)
def camp():
    m = M('hole'); m.lathe([(.36, .0), (.31, .035), (.24, .055), (.17, .035), (.155, 0), (.15, -.12), (.15, -.4)], (0, 0, 0), 'loose', 22, warp=.13, sharp=80); m.lathe([(0, -.05), (.155, -.05)], (0, 0, 0), 'water', 18)
    m = M('stool'); B(m, -.19, .19, .05, .4, -.19, .19, 'wood', bev=.01); m.soft(.42, .09, .42, (0, .43, 0), 'fur', lump=.02); [B(m, x - .02, x + .02, 0, .08, -.19, .19, 'wood') for x in (-.14, .14)]
    m = M('stove'); m.lathe([(0, .13), (.2, .13), (.215, .15), (.215, .6), (.2, .62), (0, .62)], (0, 0, 0), 'iron', 22, tint=0x9a9a9a, squash=.95); [m.tube([(math.cos(a) * .17, .16, math.sin(a) * .17), (math.cos(a) * .23, 0, math.sin(a) * .23)], .012, 'iron', 6) for a in (.8, 2.35, 3.9, 5.5)]
    m.lathe([(.05, .6), (.05, 1.4), (.052, 1.42), (.05, 2.55), (.075, 2.56), (.02, 2.68), (0, 2.68)], (0, 0, -.06), 'steel', 12, tint=0x807870); m.ring(.055, .008, (0, 1.4, -.06), 'steel', n=14)
    m.sheet(lambda u, v: Vector((math.sin((u - .5) * 1.25) * .219, .18 + v * .38, math.cos((u - .5) * 1.25) * .209 + .002)), 8, 3, 'stove', both=False); m.lathe([(0, .62), (.09, .62), (.1, .65), (.1, .73), (.07, .77), (.02, .775), (.02, .8), (0, .8)], (.07, 0, .06), 'zinc', 16); m.tube([(.15, .7, .06), (.2, .74, .06), (.215, .76, .06)], .012, 'zinc', 6)
    m = M('stoveglow'); m.sheet(lambda u, v: Vector((math.sin((u - .5) * .62) * .222, .33 + v * .035, math.cos((u - .5) * .62) * .213 + .003)), 5, 1, 'glow', both=False, tint=0xff7a20)
    m = M('lantern', False); m.lathe([(0, -.14), (.06, -.14), (.07, -.12), (.065, -.09), (.045, -.085)], (0, 0, 0), 'iron', 16); m.lathe([(.045, .06), (.06, .065), (.05, .1), (.02, .12), (0, .12)], (0, 0, 0), 'iron', 16); m.lathe([(.03, -.08), (.05, -.04), (.052, .0), (.04, .05), (.03, .06)], (0, 0, 0), 'glow', 14, tint=0xffc070); [m.tube([(math.cos(a) * .058, -.1, math.sin(a) * .058), (math.cos(a) * .066, 0, math.sin(a) * .066), (math.cos(a) * .058, .08, math.sin(a) * .058)], .004, 'steel', 5) for a in (0, 1.57, 3.14, 4.71)]
    m.tube([(math.cos(a) * .06, .08 + math.sin(a) * .13, 0) for a in np.linspace(0, P, 12)], .0035, 'steel', 5); m.tube([(0, .2, 0), (.004, .28, 0), (0, .36, 0)], .004, 'rope', 5)
    m = M('box'); B(m, -.27, .27, .03, .3, -.2, .2, 'wood', bev=.008); B(m, -.28, .28, .3, .38, -.21, .21, 'wood', bev=.012, tint=0xd0c4b0); face(m, .53, .26, (0, .165, .2015), 'box'); face(m, .53, .26, (0, .165, -.2015), 'box', (0, P, 0)); m.tube([(-.1, .385, 0), (-.06, .43, 0), (.06, .43, 0), (.1, .385, 0)], .011, 'rope', 7); [B(m, x - .03, x + .03, .28, .34, .205, .222, 'steel', bev=.004) for x in (-.16, .16)]; [B(m, x - .02, x + .02, 0, .04, -.18, .18, 'wood') for x in (-.2, .2)]
    m = M('boxopen'); B(m, -.27, .27, .03, .3, -.2, .2, 'wood', bev=.008); face(m, .53, .26, (0, .165, .2015), 'box'); m.box(.56, .06, .42, (0, .44, -.27), 'wood', .012, (-1.25, 0, 0), 0xd0c4b0); B(m, -.24, .24, .27, .303, -.17, .17, 'rubber', bev=.002); m.tube([(math.cos(i * 1.1) * .1 * (1 + i * .02), .31, math.sin(i * 1.1) * .08) for i in range(18)], .004, 'rope', 4); [B(m, x - .02, x + .02, 0, .04, -.18, .18, 'wood') for x in (-.2, .2)]
    m = M('bag'); m.soft(.36, .46, .26, (0, .23, 0), 'coat', lump=.05, e=.45, sag=.02); m.soft(.24, .2, .1, (0, .17, .15), 'coat', lump=.03, e=.4, tint=0xc8c0b0); m.soft(.37, .1, .28, (0, .45, .01), 'coat', lump=.03, e=.5, tint=0xb8b0a0); [m.tube([(x, .43, .15), (x, .3, .2), (x, .1, .16)], .011, 'rubber', 5) for x in (-.09, .09)]
    m = M('bed'); m.box(.62, .035, 1.55, (0, .018, 0), 'felt', .01, warp=.015, cut=.2, tint=0xa8b890); m.sheet(lambda u, v: Vector(((u - .5) * .66, .05 + .1 * math.sin(u * P) ** .6 * (.75 + .5 * nz((u * 3, v * 5, 1), 1)) , (.5 - v) * 1.15 + .15)), 14, 20, 'blanket', (1, 1.7)); m.soft(.42, .13, .3, (0, .1, -.6), 'fur', lump=.05, e=.5)
    m = M('rod', False); m.tube([(0, -.06, -.16), (0, 0, 0), (0, .02, .1)], lambda t: .017 - .003 * t, 'wood', 8); m.tube([(0, .02, .1), (0, .05, .28), (0, .06, .44), (0, .02, .56)], lambda t: .006 - .004 * t, 'blue', 6); m.cyl(.03, .02, (0, -.02, .02), 'plastic', n=14, rot=(0, 0, Q)); m.tube([(.012, -.02, .02), (.035, -.03, .03)], .003, 'steel', 5)
    m = M('table'); B(m, -.55, .55, .6, .63, -.22, .22, 'wood', bev=.005); [m.tube([(x, 0, z), (x * .85, .6, -z)], .014, 'steel', 7) for x in (-.48, .48) for z in (-.2, .2)]; m.lathe([(0, .63), (.032, .63), (.036, .65), (.038, .72), (.033, .72), (.03, .65), (0, .645)], (.4, 0, .1), 'zinc', 14)
    m.tube([(.436, .7, .1), (.46, .69, .1), (.455, .66, .1), (.434, .655, .1)], .004, 'zinc', 5)
    m = M('thermos'); m.sheet(lambda u, v: Vector((.052 * math.cos(u * 2 * P), .03 + .2 * v, .052 * math.sin(-u * 2 * P))), 20, 3, 'plastic', (1, 1), tint=0xa06060); m.lathe([(0, 0), (.05, 0), (.054, .012), (.054, .03), (.05, .034)], (0, 0, 0), 'steel', 18); m.lathe([(.053, .228), (.05, .245), (.037, .256), (.036, .262), (.045, .264), (.044, .315), (.036, .322), (0, .322)], (0, 0, 0), 'zinc', 18); m.lathe([(0, .004), (.03, .004), (.036, .02), (.038, .07), (.034, .07), (.03, .012), (0, .012)], (.13, 0, .06), 'zinc', 14)
    m = M('netpile'); [m.soft(w, h, d, (x, y, z), 'blanket', rot=(0, a, 0), lump=.07, e=.7, sag=.02, tint=c) for w, h, d, x, y, z, a, c in ((.62, .2, .5, 0, .09, 0, .3, 0x90a888), (.42, .18, .36, .06, .21, -.03, 1.1, 0x809880), (.3, .14, .3, -.16, .16, .12, 0.7, 0x90a888))]; [m.ball((.028, .02, .045), (.3 * math.cos(a), .1 + .05 * (i % 3), .24 * math.sin(a)), 'wood', rot=(0, a, 0), n=10) for i, a in enumerate((.2, 1.1, 1.9, 2.8, 4, 5.2))]; m.tube([(.33 * math.cos(a), .03 + .02 * math.sin(a * 3), .27 * math.sin(a)) for a in np.linspace(0, 6.6, 26)], .008, 'rope', 6)
    m = M('vestpile'); m.soft(.24, .1, .5, (-.13, .07, 0), 'plastic', rot=(0, .12, .1), e=.5, lump=.02); m.soft(.24, .1, .5, (.14, .06, .02), 'plastic', rot=(0, -.15, -.06), e=.5, lump=.02); m.soft(.46, .08, .16, (0, .1, -.24), 'plastic', e=.5, lump=.02); m.tube([(-.24, .1, .1), (-.05, .14, .13), (.12, .13, .1), (.3, .02, .16)], .012, 'rubber', 6)
    m = M('burstand'); m.tube([(0, .02, 0), (0, 1.05, 0)], .016, 'blue', 10); m.tube([(0, 1.05, 0), (.13, 1.08, 0), (.14, 1.22, 0), (.02, 1.25, 0)], .013, 'blue', 8); m.cyl(.022, .12, (0, 1.31, 0), 'rubber', n=12); m.cyl(.02, .1, (.14, 1.15, 0), 'rubber', n=12); m.sheet(lambda u, v: Vector(((.016 + .06 * v) * math.cos(u * 9 * P), .03 + .62 * u, (.016 + .06 * v) * math.sin(u * 9 * P))), 110, 2, 'blue', (6, .4)); [m.box(.075, .035, .006, (s * .04, .02, 0), 'steel', .001, rot=(.4 * s, 0, 0)) for s in (-1, 1)]
    m = M('radio'); B(m, -.24, .24, .63, .88, -.12, .12, 'iron', bev=.012); face(m, .46, .23, (0, .755, .1215), 'radio'); m.tube([(-.18, .88, 0), (-.18, .91, 0), (.18, .91, 0), (.18, .88, 0)], .009, 'rubber', 6); m.tube([(.2, .86, -.05), (.2, 1.5, -.05), (.17, 1.95, -.05)], .004, 'steel', 5); m.tube([(-.24, .68, .05)] + [(-.27 - .02 * math.sin(i * .5), .66 - .001 * i, .05 + .012 * i) for i in range(12)], .004, 'rubber', 5); m.soft(.07, .1, .04, (-.32, .68, .16), 'rubber', lump=.005)
    m = M('battery'); B(m, -.1, .1, 0, .15, -.07, .07, 'rubber', bev=.008); face(m, .19, .13, (0, .078, .0715), 'battery'); [m.cyl(.01, .025, (x, .16, .03), 'steel', n=8) for x in (-.06, .06)]
    m = M('paper'); m.sheet(lambda u, v: Vector(((u - .5) * .21, .008 + .012 * nz((u * 2, v * 2, 3), 1) + .02 * u * v, (.5 - v) * .29)), 6, 8, 'paper', (.4, .5), tint=0xfff4e0)
    m = M('pail'); m.lathe([(0, .01), (.105, .01), (.11, 0), (.112, .015), (.15, .26), (.158, .265), (.155, .275), (.146, .265), (.108, .03), (0, .025)], (0, 0, 0), 'zinc', 22); m.tube([(math.cos(a) * .15, .25 + math.sin(a) * .16, 0) for a in np.linspace(0, P, 14)], .004, 'steel', 5); m.cyl(.012, .09, (0, .41, 0), 'wood', rot=(0, 0, Q), n=8)
    m = M('pailsnow'); m.ball((.143, .06, .143), (0, .245, 0), 'loose', n=14, warp=.25)
def outdoors():
    for k in range(3): # торос: вздыбленные плиты
        m = M(f'ridge{k}'); n = 5 + k
        for i in range(n): a = i / n * 6.28 + k; d = m.r.uniform(.12, .42); s = m.r.uniform(.45, .8); m.box(s * 1.1, m.r.uniform(.13, .22), s * .85, (math.cos(a) * d, m.r.uniform(.1, .62), math.sin(a) * d), 'iceside', .025, (m.r.uniform(-1.1, 1.1), a, m.r.uniform(-.8, .8)), cut=.3, warp=.035)
        for i in range(7): a = m.r.random() * 6.28; w = m.r.uniform(.22, .42); m.ball((w, w * .42, w * .8), (math.cos(a) * .5, .03, math.sin(a) * .5), 'snow', (0, a, 0), n=10, warp=.3)
        for i in range(3): a = i * 2.1 + k; m.ball((.24, .09, .2), (math.cos(a) * .22, .62 + .06 * i, math.sin(a) * .2), 'loose', (0, a, 0), n=10, warp=.35)
    m = M('tip'); B(m, -.3, .3, .06, .085, -.045, .045, 'wood', bev=.004); B(m, -.04, .04, .055, .08, -.25, .25, 'wood', bev=.004); m.cyl(.045, .03, (0, .01, 0), 'plastic', rot=(Q, 0, 0), n=16); m.tube([(0, .07, 0), (0, -.02, 0), (0, -.35, 0)], .002, 'rope', 4)
    m = M('tipflag', False); m.tube([(0, 0, 0), (0, .3, 0), (0, .62, 0)], .004, 'steel', 5); m.sheet(lambda u, v: Vector((.005 + u * .2, .44 + v * .16 - .02 * u, .014 * math.sin(u * 7))), 8, 5, 'plastic', (.6, .5)); m.ball((.016, .018, .016), (0, .63, 0), 'plastic', n=8)
    m = M('sled'); w, L = .3, .62
    m.sheet(lambda u, v: Vector(((u - .5) * 2 * w * (1 - .25 * max(0, v - .75) * 4 * .5), .02 + .2 * abs(2 * u - 1) ** 5 + .24 * max(0, v - .78) ** 1.4 * 6 + .2 * max(0, .06 - v) * 10, (v - .5) * 2 * L)), 16, 16, 'sled', (.7, 1.3)); [m.tube([(x, .005, -L + .1), (x, .005, L * .5), (x, .1, L * .86)], .012, 'sled', 6) for x in (-.17, .17)]; m.tube([(-.2, .27, L), (-.12, .1, L + .3), (0, .03, L + .5), (.12, .1, L + .3), (.2, .27, L)], .007, 'rope', 6)
    m.soft(.34, .12, .5, (0, .1, -.15), 'loose', lump=.06, e=.5); B(m, -.02, .02, .2, .23, -.75, .35, 'wood', bev=.008); m.sheet(lambda u, v: Vector(((u - .5) * .27, .24 + .04 * abs(2 * u - 1), .3 + v * .3)), 6, 6, 'steel')
    m = M('plank'); B(m, -.16, .16, 0, .045, -1.35, 1.35, 'wood', bev=.006, warp=.01)
    m = M('mast'); m.tube([(0, 0, 0), (.02, 1.4, 0), (0, 2.75, 0)], .02, 'wood', 7); m.ball((.22, .1, .2), (0, .02, 0), 'loose', n=10, warp=.3); m.tube([(0, 2.7, 0), (.14, 2.78, 0), (.22, 2.72, 0)], .008, 'steel', 5)
    m = M('mastlight', False); m.lathe([(0, -.09), (.035, -.08), (.045, -.03), (.035, .03), (0, .04)], (.22, 2.62, 0), 'glow', 12)
    m = M('canister'); m.box(.34, .44, .15, (0, .22, 0), 'plastic', .03, seg=2, tint=0xb03020); [face(m, .32, .42, (0, .22, s * .0765), 'canister', (0, 0 if s > 0 else P, 0)) for s in (-1, 1)]; [m.tube([(-.1, .43, z), (-.08, .49, z), (.06, .49, z), (.08, .43, z)], .01, 'iron', 6, 0xc04030) for z in (-.045, 0, .045)]; m.cyl(.028, .05, (.13, .46, 0), 'steel', n=12)
    m = M('flare', False); m.lathe([(0, -.11), (.018, -.11), (.019, -.1), (.019, .1), (.016, .11), (0, .11)], (0, 0, 0), 'flare', 14); m.cyl(.0195, .02, (0, -.1, 0), 'steel', n=14)
    m = M('flarefire', False); m.ball((.028, .055, .028), (0, .15, 0), 'glow', tint=0xff5030, n=8, warp=.4); m.ball((.013, .035, .013), (0, .135, 0), 'glow', tint=0xffe0b0, n=7)
    m = M('fish', False)
    def fb(u, v): t = u; a = v * 2 * P; h = (.115 * math.sin(min(1, t * 1.25) * P) ** .7 + .012) * (1 if t < .82 else 1); th = .035 * math.sin(min(1, t * 1.15) * P) ** .7 + .004; return Vector((-.2 + .4 * t, math.sin(a) * h, math.cos(a) * th))
    m.sheet(lambda u, v: Vector((-.2 + .4 * u, (.5 - v) * -.24 * 1, .028 * math.sin(u * P) ** .6 * math.cos((v - .5) * 2.4))), 12, 8, 'fish!', (1, 1), both=False); m.sheet(lambda u, v: Vector((-.2 + .4 * u, (v - .5) * -.24 * 1, -.028 * math.sin(u * P) ** .6 * math.cos((v - .5) * 2.4))), 12, 8, 'fish!', (1, -1), both=False)
def buran():
    m = M('buran') # перёд на +z, длина 2.7
    m.box(.52, .2, 1.75, (0, .3, -.4), 'rubber', .05, warp=.01); m.tube([(0, .12 + .1 * math.sin(a), -.4 + .87 * math.cos(a)) for a in np.linspace(0, 2 * P, 24)][:-1], .06, 'rubber', 8, loop=True)
    for s in (-1, 1): m.tube([(s * .2, .12 + .11 * math.sin(a), -.4 + .87 * math.cos(a)) for a in np.linspace(0, 2 * P, 24)][:-1], .05, 'rubber', 7, loop=True)
    def hood(u, v):
        x = (u - .5) * 2; f = v; w = .36 * (1 - .35 * f ** 2.5); y = .46 + .42 * (1 - f ** 2.2) * (1 - .32 * abs(x) ** 3.2) - .3 * max(0, abs(x) - .8) * 5 * .5; return Vector((x * w, y, .1 + f * .95 - .12 * abs(x) ** 3 * f))
    m.sheet(hood, 18, 14, 'buran', (1, 1)); m.box(.64, .2, .95, (0, .42, .5), 'buran', .05, seg=2, tint=0xb0a8a0); m.box(.66, .05, 1.05, (0, .52, .5), 'rubber', .015)
    m.soft(.36, .2, .95, (0, .62, -.52), 'rubber', lump=.02, e=.4, sag=.03); m.soft(.34, .3, .1, (0, .8, -1.0), 'rubber', lump=.02, e=.4); m.box(.4, .18, 1.0, (0, .47, -.52), 'buran', .03, tint=0xc0b8b0)
    m.sheet(lambda u, v: Vector(((u - .5) * .44, .86 + .3 * v, .2 + .1 * v * v + .1 * (1 - abs(2 * u - 1) ** 2))), 10, 5, 'steel', tint=0x90a0a8); face(m, .34, .19, (0, .84, .055), 'steel', (-.5, P, 0)); m.tube([(-.36, .9, -.12), (-.14, .92, .02), (.14, .92, .02), (.36, .9, -.12)], .013, 'steel', 7); [m.tube([(s * .36, .9, -.12), (s * .27, .908, -.055)], .02, 'rubber', 8) for s in (-1, 1)]
    for s in (-1, 1):
        m.lathe([(0, 0), (.075, 0), (.085, .02), (.08, .05), (0, .055)], (s * .15, .66, .93), 'steel', 16, rot=(Q - .25, 0, 0)); m.disc(.07, (s * .15, .674, .984), 'eye', (-.25, 0, 0), tint=0xc0c8c8)
        m.tube([(s * .32, .32, .7), (s * .38, .2, .8), (s * .38, .1, .8)], .02, 'steel', 7); m.sheet(lambda u, v, s=s: Vector((s * .38 + (u - .5) * .13, .03 + .03 * abs(2 * u - 1) + .25 * max(0, v - .75) ** 1.5 * 5, .2 + v * 1.15)), 5, 14, 'buran', (.3, 1.6)); m.box(.13, .03, .8, (s * .36, .3, -.45), 'iron', .008)
    for i in range(6): m.ball((m.r.uniform(.12, .22), .035, m.r.uniform(.12, .2)), (m.r.uniform(-.2, .2), [.9, .9, .85, .73, .73, .73][i] - (.1 if i > 2 else 0), [.25, .4, .6, -.35, -.6, -.2][i]), 'snow', n=9, warp=.3)
def boat():
    m = M('boat') # нос на +z, длина 5.4, вода на 0
    def hull(u, v): t = v; x = (u - .5) * 2; w = .95 * (1 - max(0, t - .55) ** 2 * 4.4); k = abs(x) ** 1.8; return Vector((x * w, -.35 + .95 * k + .35 * max(0, t - .5) ** 2 * 3 * (.4 + k), -2.7 + t * 5.4))
    m.sheet(hull, 16, 20, 'zinc', (2, 5)); m.tube([tuple(hull(0, t)) for t in np.linspace(0, .98, 16)] + [tuple(hull(1, t)) for t in np.linspace(.98, 0, 16)], .055, 'rubber', 7); m.sheet(lambda u, v: Vector((hull(u, 0).x, hull(u, 0).y * (1 - v) + .6 * v, -2.68)), 16, 3, 'zinc', (1, .5)); m.box(.98, .05, 3.6, (0, -.02, -.7), 'wood', .01, warp=.01)
    m.box(.95, .75, .5, (0, .55, .35), 'zinc', .05, seg=2); m.sheet(lambda u, v: Vector(((u - .5) * 1.1, .92 + .55 * v, .65 - .15 * v)), 6, 4, 'steel', tint=0x8898a4); m.ring(.17, .014, (0, .95, .02), 'rubber', (1.1, 0, 0), 18); [m.box(1.4, .08, .35, (0, .42, z), 'wood', .012) for z in (-.8, -1.7)]
    m.box(.42, .75, .4, (0, .5, -2.95), 'rubber', .06, seg=2); m.lathe([(0, 0), (.11, 0), (.13, .03), (.13, .16), (0, .17)], (0, 1.62, .62), 'steel', 16, rot=(Q, 0, 0)); m.disc(.115, (0, 1.62, .795), 'glow', tint=0xf4f0dc, n=18); m.tube([(0, .92, .55), (0, 1.55, .62)], .02, 'steel', 6); m.ring(.3, .055, (.72, .55, -.4), 'plastic', (0, 0, Q), 18, 8)
def hands():
    def mitten(m, T): # кисть смотрит на -z, сжата вокруг палки по y=0
        m.soft(.1, .085, .13, (0, 0, -.02), 'knit', lump=.012, e=.5); m.tube([(.045, .02, .02), (.052, .042, -.02), (.028, .06, -.05)], lambda t: .022 - .004 * t, 'knit', 8); m.lathe([(.042, 0), (.05, .01), (.05, .05), (.046, .07)], (0, 0, .03), 'knit', 14, rot=(Q, 0, 0)); m.lathe([(.055, 0), (.068, .02), (.075, .2), (.085, .42)], (0, 0, .075), 'parka', 16, rot=(Q, 0, 0), warp=.08)
    m = M('torchhand', False); mitten(m, 0); m.lathe([(0, -.12), (.018, -.12), (.021, -.1), (.021, .06), (.034, .1), (.036, .135), (.032, .137), (0, .13)], (0, .045, -.04), 'rubber', 16, rot=(-Q, 0, 0))
    m = M('torchlens', False); m.disc(.031, (0, .045, -.1775), 'glow', (0, P, 0), tint=0xfff0d0, n=18)
    m = M('linehand', False); mitten(m, 0); [m.ring(.056 + .001 * (i % 3), .0022, (0, 0, .1 + i * .006), 'rope', (Q + .06 * (i % 3 - 1), 0, 0), 18, 4) for i in range(7)]; m.tube([(-.05, -.02, .115), (-.06, -.05, .1), (-.05, -.09, .08)], .0022, 'rope', 4)
    m = M('sinker', False); m.tube([(0, 0, 0), (0, -.05, 0)], .002, 'steel', 4)
def people():
    """рыбаки: части с началом в суставе, перёд на +z. Лица рисованные, форма вылеплена под рисунок"""
    for who, body, skirt, hat in ((0, 'coat', 'pants', 'fur'), (1, 'parka', 'pants', 'fur'), (2, 'coat', 'blanket', 'knit')):
        n = f'm{who}_'; fat = (1.08, 1, .96)[who]
        m = M(n + 'hips', False); m.soft(.38 * fat, .27, .29, (0, -.02, 0), skirt, lump=.03, e=.5)
        m = M(n + 'torso', False); m.lathe([(.0, -.1), (.17, -.1), (.185, -.06), (.175, .05), (.19, .2), (.2, .32), (.17, .43), (.1, .49), (0, .5)], (0, 0, 0), body, 26, squash=.74, warp=.09, sharp=80, tint=W); m.ring(.105, .042, (0, .475, .005), 'fur' if who != 1 else body, n=18, m=8, squash=.9); m.tube([(0, .42, .145), (0, .2, .155), (0, -.05, .15)], .006, 'steel', 5); [m.soft(.12, .11, .03, (s * .1, .02, .135), body, (0, s * .3, 0), lump=.01, tint=0xd8d0c8) for s in (-1, 1)]
        [m.ball((.09, .085, .095), (s * .17, .4, 0), body, n=12, warp=.1) for s in (-1, 1)]
        m = M(n + 'neck', False); m.tube([(0, -.03, 0), (0, .1, .012)], .058, 'flesh', 12)
        m = M(n + 'head', False); V, F, U, C = [], [], [], []; a, b = 28, 22
        for i in range(b + 1):
            t = P * i / b
            for j in range(a):
                w = 2 * P * j / a; d = Vector((math.sin(t) * math.sin(w), -math.cos(t), math.sin(t) * math.cos(w))); x, y, z = d; fr = max(0, z); p = Vector((x * .078, .1 + y * .118, z * .098)); Y = p.y - .1
                if y < 0: p.x *= 1 - .22 * y * y
                p.z += fr * (.024 * g(p.x, .013) * g(Y + .012, .028) + .012 * g(Y - .034, .014) * g(p.x, .05) - .014 * (g(p.x - .031, .016) + g(p.x + .031, .016)) * g(Y - .013, .013) + .008 * g(p.x, .03) * g(Y + .05, .012) + .01 * g(p.x, .024) * g(Y + .094, .018) - .008 * g(p.x, .02) * g(Y + .052, .005)); p.z -= fr * .006 * g(Y - .02, .1) * g(abs(p.x) - .065, .015)
                V.append(tuple(p)); C.append(1)
        for i in range(b):
            for j in range(a):
                q = [i * a + j, i * a + (j + 1) % a, (i + 1) * a + (j + 1) % a, (i + 1) * a + j]; F.append(tuple(q)); U.append([(max(.02, min(.98, .5 + V[k][0] / .168)), max(.02, min(.98, (V[k][1] - .1) / .25 + .5))) for k in q])
        front = [i for i, f in enumerate(F) if sum(V[k][2] for k in f) / 4 > .012]; s = set(front); m.add(V, [F[i] for i in front], [U[i] for i in front], f'face{who}', sharp=80); m.add(V, [f for i, f in enumerate(F) if i not in s], [[(q[0] * 1.5, q[1] * 1.5) for q in U[i]] for i in range(len(F)) if i not in s], 'flesh', sharp=80)
        if hat == 'fur': # ушанка
            m.lathe([(.098, .0), (.104, .03), (.098, .085), (.07, .125), (0, .135)], (0, .135, -.012), 'coat' if who == 0 else 'rubber', 20, squash=1.12, warp=.05, sharp=80); m.sheet(lambda u, v: Vector((math.sin((u - .5) * 2.7) * .106, .148 + v * .072, math.cos((u - .5) * 2.7) * .117 - .012 + .006)), 14, 4, 'fur', (2, .6)); [m.soft(.045, .15, .11, (s * .1, .1, -.012), 'fur', (0, 0, s * .1), lump=.02, e=.5) for s in (-1, 1)]; m.soft(.2, .1, .05, (0, .12, -.115), 'fur', lump=.02, e=.5)
        else: m.lathe([(.104, -.01), (.108, .02), (.1, .08), (.07, .125), (0, .14)], (0, .135, -.01), 'knit', 22, squash=1.12, warp=.04, sharp=80); m.ring(.108, .017, (0, .14, -.01), 'knit', n=22, m=7, squash=1.12); m.soft(.21, .15, .2, (0, .03, -.03), 'blanket', lump=.03, e=.5)
        m = M(n + 'arm', False); m.tube([(0, .03, 0), (.005, -.1, 0), (0, -.2, .003), (0, -.31, 0)], lambda t: .078 - .016 * t, body, 14, warp=.12); m = M(n + 'fore', False); m.tube([(0, .02, 0), (0, -.1, .004), (0, -.22, 0)], lambda t: .066 - .01 * t, body, 14, warp=.12); m.ring(.055, .012, (0, -.215, 0), body, n=14, m=6)
        m = M(n + 'hand', False); m.soft(.075, .095, .042, (0, -.045, .005), 'flesh', lump=.006, e=.5) # голая, примёрзшая к удилищу
        for i in range(4): x = -.028 + i * .0185; m.tube([(x, -.08, .01), (x, -.112, .02), (x * .95, -.118, .042), (x * .9, -.095, .055)], lambda t: .0098 - .0025 * t, 'flesh', 7)
        m.tube([(.034, -.03, .012), (.048, -.06, .032), (.03, -.082, .055)], lambda t: .0115 - .003 * t, 'flesh', 7)
        m = M(n + 'thigh', False); m.tube([(0, .03, 0), (0, -.2, .008), (0, -.45, 0)], lambda t: .102 - .03 * t, skirt, 16, warp=.1); m = M(n + 'shin', False); m.tube([(0, .02, 0), (0, -.12, -.004), (0, -.2, 0)], lambda t: .074 + .004 * t, skirt, 14, warp=.1); m.tube([(0, -.13, 0), (0, -.25, -.003), (0, -.42, 0)], lambda t: .083 - .012 * t, 'felt', 14, warp=.05)
        m = M(n + 'foot', False); m.soft(.12, .1, .29, (0, -.035, .06), 'felt', lump=.012, e=.5); m.soft(.125, .03, .295, (0, -.08, .06), 'rubber', lump=.004, e=.5)
    m = M('lineloop', False); [m.ring(.062 + .002 * (i % 2), .0022, (0, -.19 + i * .008, 0), 'rope', n=16, m=4) for i in range(6)]
if __name__ == '__main__':
    tents(); camp(); outdoors(); buran(); boat(); hands(); people()
    if os.path.exists(H + '/beast.py'): from beast import beast; beast()
    save(H + '/../public/things.bin' if len(sys.argv) < 2 else os.environ.get('THINGS', '/tmp/things.bin'), sys.argv[1:] or None)
