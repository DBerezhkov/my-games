"""Вещи квартиры 34 -> public/things.bin. Запуск: tools/blender.sh tools/things.py [имя ...]"""
import math, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../../../tools', H]
from kit3d import *
import kit3d
from borrow import borrow
SCALE.update(oak=1.1, lacquer=1.0, pine=1.3, iron=1.4, enamel=1, linen=1.1, velour=1.6, plaid=1.2, brass=2, steel=1.5, bakelite=2, crystal=9, china=5, paint=.9, gilt=4, curtain=1, wax=8, crust=5, knit=3, childknit=3, coat=2, trousers=2.5, hoodie=2.5, fur=4, leather=2, skin=5, drowned=5, hair=5, greyhair=6, zinc=1.5, radiator=1.5, mattress=1.2, cardboard=1.2, leaves=5, water=1, snow=.8, jam=6, parcel=1.5, kettle=4, runner=.8, brick=.6, concrete=.6, stain=.8, mouth=1)
P = math.pi; Q = P / 2; BR, DARK, BLACK, IVORY = 0xe0c080, 0x605850, 0x505050, 0xe8dcc0
# у каждой поверхности свой рисунок: гладких материалов нет
SWAP = {'glass': 'crystal', 'gloss': 'bakelite', 'cloth': 'linen', 'patch': 'plaid', 'flat': 'bakelite', 'wool': 'fur'}; SW = dict(SWAP); add0 = M.add
def add(s, V, F, UV, mat, *a, **k): return add0(s, V, F, UV, SW.get(mat, mat), *a, **k)
M.add = add
def B(m, x0, x1, y0, y1, z0, z1, mat, **k): return m.box(x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat, **k)
borrow({'turned', 'knob', 'panel', 'buffet', 'bed', 'table', 'chair', 'dresser', 'clock', 'sofa', 'tub', 'toilet', 'sink', 'horse', 'books'}, globals())
def polished(f, *a, **k): SW['oak'] = 'lacquer'; f(*a, **k); del SW['oak']
def curve(f, n): return [f(i / (n - 1)) for i in range(n)]
def drape(m, w, h, mat='linen', z=0, seed=0, hang=.0, top=.05, n=26, tint=0xffffff, wave=1):
    """полотно свисает от верхнего края (0, 0): складки книзу глубже"""
    def f(u, v):
        x = (u - .5) * w; y = -v * h; a = min(1, v * 2.2); fo = (.016 * math.sin(x * 23 + seed) + .012 * math.sin(x * 41 + seed * 2 + v * 2)) * a * wave + .01 * nz((x * 2 + seed, y * 1.5, 0), 2); edge = abs(u - .5) * 2; return Vector((x * (1 + .03 * a * math.sin(seed + v * 3)), y - (hang * (.5 + .5 * math.sin(x * 9 + seed)) if v > .98 else 0) - .012 * edge ** 4, z + top * min(1, v * 14) ** .5 + fo - .02 * edge ** 6))
    m.sheet(f, n, n + 6, mat, (w * SCALE.get(mat, 1), h * SCALE.get(mat, 1)), tint=tint)
# ---------- зеркала: рама в натуральную величину, начало в середине стекла
FR = {'m0': (.84, 1.6, 'lacquer'), 'm1': (.9, 1.65, 'gilt'), 'm2': (1.0, 1.45, 'gilt'), 'm4': (.68, .85, 'steel'), 'm5': (.7, 1.15, 'oak')}
def frame(m, w, h, mat, t=.055, d=.04, tint=0xffffff):
    for a, b, c in ((-1, 0, 0), (1, 0, 0)): B(m, a * w / 2 - (t if a < 0 else 0), a * w / 2 + (0 if a < 0 else t), -h / 2 - t, h / 2 + t, -.02, d, mat, bev=.014, seg=2, tint=tint); B(m, a * (w / 2 + (t * .15)) - .007, a * (w / 2 + (t * .15)) + .007, -h / 2, h / 2, d - .01, d + .008, mat, bev=.005, tint=tint)
    for a in (-1, 1): B(m, -w / 2, w / 2, a * h / 2 - (t if a < 0 else 0), a * h / 2 + (0 if a < 0 else t), -.02, d, mat, bev=.014, seg=2, tint=tint); B(m, -w / 2, w / 2, a * (h / 2 + t * .15) - .007, a * (h / 2 + t * .15) + .007, d - .01, d + .008, mat, bev=.005, tint=tint)
    B(m, -w / 2, w / 2, -h / 2, h / 2, -.03, -.015, 'oak')
def mirrors():
    for i, (n, (w, h, mat)) in enumerate(FR.items()):
        m = M('frame_' + n, False); frame(m, w, h, mat, .07 if mat == 'gilt' else .05)
        if mat == 'gilt': [m.ball((.05 - abs(k) * .008, .035, .02), (k * .1, h / 2 + .075 + .02 * math.cos(k), .02), mat, warp=.3, n=12) for k in range(-3, 4)]; m.lathe([(0, 0), (.05, .02), (.035, .06), (.05, .1), (0, .14)], (0, h / 2 + .08, .015), mat, 14, squash=.4); [m.tube(curve(lambda t, s=s: (s * (w / 2 - .02 + .06 * math.sin(t * 5)), h / 2 - .1 + .2 * t, .03), 9), lambda t: .018 - .012 * t, mat, 7) for s in (-1, 1)]
        m = M('sheet_' + n, False).at(0, h / 2 + .1, 0); drape(m, w + .24, h + .26, seed=i * 2.1, hang=.05, top=.075); m.sheet(lambda u, v, w=w: Vector(((u - .5) * (w + .24), .004 - .01 * abs(u - .5), .075 * (1 - v) - .03 * v)), 14, 3, 'linen', (1, .1))
    m = M('sheet_m3', False).at(0, .82, 0); drape(m, .74, 1.62, seed=4, hang=.05, top=.05); m.sheet(lambda u, v: Vector(((u - .5) * .74, .004, .05 * (1 - v) - .02 * v)), 12, 2, 'linen', (.8, .1))
    m = M('heap'); m.sheet(lambda u, v: (lambda a, r: Vector((math.cos(a) * r * .42, max(.006, .13 * (1 - r * r) + .05 * nz((math.cos(a) * r * 2, 3, math.sin(a) * r * 2), 2.5, 3) * (1.05 - r)), math.sin(a) * r * .24)))(u * 2 * P, 1 - v), 34, 9, 'linen', (1.4, .5))
    # складное зеркало на ножке
    m = M('frame_port'); m.at(0, .7, 0); frame(m, .48, .9, 'steel', .03, .022); m.at(); [m.tube([(s * .2, .3, -.01), (s * .24, .02, .1)], .012, 'steel', 8) for s in (-1, 1)]; m.tube([(0, .95, -.02), (0, .02, -.26)], .012, 'steel', 8); m.tube([(-.24, .02, .1), (.24, .02, .1)], .01, 'steel', 8); B(m, -.255, .255, .24, 1.16, -.03, -.016, 'leather')
    m = M('hand', False); pts = lambda k: [(math.cos(i / 26 * 2 * P) * .075 * k, math.sin(i / 26 * 2 * P) * .098 * k, 0) for i in range(26)]; m.tube(pts(1.06), .0095, 'brass', 8, loop=True); m.tube(pts(1.13), .004, 'gilt', 6, loop=True); m.tube([(0, -.108, 0), (0, -.13, 0), (0, -.17, .002), (0, -.21, .004), (0, -.235, .004)], lambda t: [.011, .008, .011, .013, .006][round(t * 4)], 'brass', 10); m.sheet(lambda u, v: Vector((math.cos(-u * 2 * P) * .078 * v, math.sin(-u * 2 * P) * .1 * v, -.006)), 26, 2, 'brass', (.3, .3), both=True)
    m = M('shroud'); n = 84 # простыня, под которой стоит он: плечи, голова, край до пола
    def f(u, v):
        a = (.5 - u) * 2 * P; y = 2.17 * (1 - v) ** .96 + .015; k = min(1, max(0, (1.86 - y) / .7)); r = .108 * max(0, 1 - (max(0, y - 2.06) / .125) ** 2) ** .5 if y > 2.06 else .108 + .185 * (lambda q: q * q * (3 - 2 * q))(min(1, (2.06 - y) / .3)) + .055 * k; w = 1 + .1 * math.sin(a * 8 + y * 1.3 + 1.4 * math.sin(y * 2)) * k + .05 * math.sin(a * 15 + 1 - y) * k + .04 * nz((math.sin(a), y * 1.4, math.cos(a)), 1.4, 2) * (.4 + k); return Vector((math.sin(a) * r * 1.16 * w, y, math.cos(a) * r * .74 * w + .05 * max(0, min(1, (y - 1.6) / .4))))
    m.sheet(f, n, 34, 'linen', (2.2, 2.3), both=False)
# ---------- окна, двери, батареи
def window(name, w):
    m = M(name, False); h = 1.55 # начало в нижней середине проёма, комната в +z
    T = 0xf4efe2
    for x in (-w / 2, 0, w / 2): B(m, x - .035, x + .035, 0, h, -.05, .0, 'paint', bev=.008, tint=T)
    for y in (.0, h * .7, h): B(m, -w / 2, w / 2, y - .035, y + .035, -.05, .0, 'paint', bev=.008, tint=T)
    B(m, -w / 2 - .12, w / 2 + .12, -.07, -.03, -.05, .2, 'paint', bev=.012, tint=T); [B(m, s * (w / 2 + .05) - .05, s * (w / 2 + .05) + .05, -.03, h + .1, -.01, .03, 'paint', bev=.01, tint=T) for s in (-1, 1)]; B(m, -w / 2 - .1, w / 2 + .1, h, h + .1, -.01, .035, 'paint', bev=.01, tint=T); m.box(.02, .1, .02, (.05, .45, .01), 'brass', .004, tint=BR)
def curtains(name, w, h, mat='curtain'): # начало у карниза, низ у пола
    m = M(name, False); m.tube([(-w / 2 - .3, 0, .12), (w / 2 + .3, 0, .12)], .018, 'oak', 10); [m.ball(.034, (s * (w / 2 + .32), 0, .12), 'oak') for s in (-1, 1)]
    for s in (-1, 1):
        def f(u, v, s=s): x = s * (w / 2 + .26 - u * (.44 + .1 * v)); return Vector((x, -.03 - v * h, .12 + .035 * math.sin(u * 30 + s) * (.6 + .4 * v) + .012 * math.sin(u * 13 + v * 3)))
        m.sheet(f, 40, 12, mat, (1.2, 2.4)); [m.ring(.024, .004, (s * (w / 2 + .24 - i * .07), -.005, .12), 'brass', (0, 0, Q), 12, 5, BR) for i in range(6)]
def doors():
    def leaf(name, w, h, tex, mat, handle=True, tint=0xffffff):
        m = M(name, False); B(m, 0, w, .01, h, -.022, .022, mat, tint=tint, bev=.004)
        for s in (-1, 1):
            m.pic(w - .008, h - .02, (w / 2, h / 2 + .005, s * .0235), tex, (0, 0 if s > 0 else P, 0))
            if handle: m.lathe([(.022, 0), (.02, .006), (.009, .01), (.009, .03), (0, .03)], (w - .08, 1.02, s * .022), 'brass', 12, (s * Q, 0, 0), BR); m.tube([(w - .08, 1.02, s * .05), (w - .13, 1.022, s * .056), (w - .19, 1.015, s * .05)], .009, 'brass', 8, BR)
        for y in (.3, h - .3): m.cyl(.011, .1, (0, y, .024), 'iron', n=8)
    leaf('leaf', 1.0, 2.2, 'dooroak', 'paint'); leaf('leaf_front', 1.05, 2.2, 'quilted', 'leather'); leaf('leaf_pantry', 1.05, 2.2, 'doorpantry', 'pine', False); leaf('leaf_balcony', .95, 2.3, 'dooroak', 'paint')
    m = M('casing', False); T = 0xf0ead8 # наличник проёма 1.05 x 2.2, начало в середине порога
    for s in (-1, 1):
        for z in (-1, 1): B(m, s * .58 - .055, s * .58 + .055, 0, 2.25, z * .115 - .015, z * .115 + .015, 'paint', bev=.01, tint=T); B(m, s * .58 - .03, s * .58 + .03, .02, 2.24, z * .13 - .006, z * .13 + .006, 'paint', bev=.005, tint=T)
        B(m, s * .518 - .006, s * .518 + .006, 0, 2.195, -.105, .105, 'paint', tint=T)
    for z in (-1, 1): B(m, -.66, .66, 2.2, 2.32, z * .115 - .02, z * .115 + .02, 'paint', bev=.012, tint=T); B(m, -.69, .69, 2.32, 2.35, z * .12 - .03, z * .12 + .03, 'paint', bev=.01, tint=T)
    B(m, -.53, .53, 2.182, 2.194, -.105, .105, 'paint', tint=T); B(m, -.52, .52, 0, .022, -.1, .1, 'oak', bev=.008)
    m = M('chain', False)
    for i in range(16): t = i / 15; m.ring(.017, .0045, (-.3 + t * .6, -.16 * math.sin(t * P), .02), 'iron', (Q if i % 2 else 0, 0, t * 2 - 1), 10, 5)
    [B(m, s * .3 - .04, s * .3 + .04, -.04, .04, -.02, .012, 'iron', bev=.006) for s in (-1, 1)]; B(m, -.035, .035, -.24, -.17, .0, .03, 'brass', bev=.008, tint=BR); m.ring(.022, .005, (0, -.165, .015), 'steel', (Q, 0, 0), 12, 6)
    m = M('chainfall'); [m.ring(.017, .0045, (math.sin(i * .7) * .16 + i * .012 - .1, .008, math.cos(i * .9) * .12), 'iron', (.2 * (i % 3), i * .8, .2), 10, 5) for i in range(20)]; B(m, .1, .17, .0, .03, .06, .13, 'brass', bev=.008, tint=BR)
def radiator():
    m = M('radiator'); n = 9
    for i in range(n): x = (i - (n - 1) / 2) * .085; [m.tube([(x, .14, z), (x, .68, z)], .021, 'radiator', 10) for z in (-.045, .045)]; m.ball((.034, .04, .075), (x, .69, 0), 'radiator', n=10); m.ball((.034, .035, .075), (x, .13, 0), 'radiator', n=10)
    [m.tube([(-.45, y, 0), (.45, y, 0)], .02, 'radiator', 10) for y in (.17, .65)]; m.tube([(-.4, .65, 0), (-.55, .65, 0), (-.57, .8, 0), (-.57, 3.1, 0)], .014, 'radiator', 9); m.tube([(-.4, .17, 0), (-.62, .17, 0), (-.64, 0, 0)], .014, 'radiator', 9)
# ---------- мебель
def shade(m, at, r0, r1, h, mat='shade', uv=(3, 1)): m.sheet(lambda u, v: Vector((at[0] + math.sin(u * 2 * P) * (r1 + (r0 - r1) * v) * (1 + .012 * math.sin(u * 2 * P * 24)), at[1] + h * v, at[2] + math.cos(u * 2 * P) * (r1 + (r0 - r1) * v) * (1 + .012 * math.sin(u * 2 * P * 24)))), 72, 4, mat, uv)
def lamps():
    m = M('chandelier', False); m.cyl(.05, .04, (0, -.02, 0), 'brass', tint=BR); m.tube([(0, 0, 0), (0, -.5, 0)], .006, 'brass', 7, BR); shade(m, (0, -.86, 0), .1, .34, .34); m.ring(.34, .006, (0, -.86, 0), 'brass', n=30, tint=BR); [m.tube([(math.sin(i / 50 * 2 * P) * .34, -.86, math.cos(i / 50 * 2 * P) * .34), (math.sin(i / 50 * 2 * P) * .345, -.93, math.cos(i / 50 * 2 * P) * .345)], .004, 'plaid', 4) for i in range(50)]; m.ball((.035, .05, .035), (0, -.72, 0), 'china', tint=0xfff4d8)
    m = M('floorlamp'); m.lathe([(0, 0), (.14, 0), (.13, .02), (.03, .035), (.013, .06), (.013, 1.45), (0, 1.45)], (0, 0, 0), 'brass', 18, tint=BR); shade(m, (0, 1.4, 0), .12, .22, .26)
    m = M('greenlamp'); m.lathe([(0, 0), (.09, 0), (.085, .015), (.03, .03), (.012, .05), (.01, .16), (.018, .2), (.01, .24), (.01, .33), (0, .34)], (0, 0, 0), 'brass', 18, tint=BR); m.sheet(lambda u, v: Vector((-.17 + .34 * u, .34 + .075 * math.sin((v * 1.1) * P), .11 * math.cos(v * 1.1 * P))), 14, 14, 'lamp', (1, 1)); [m.lathe([(0, 0), (.02, 0), (.015, .012), (0, .02)], (0, .41, 0), 'brass', 10, tint=BR)]
    m = M('tablelamp'); m.lathe([(0, 0), (.06, 0), (.05, .02), (.012, .03), (.012, .2), (0, .2)], (0, 0, 0), 'china', 14); shade(m, (0, .18, 0), .06, .13, .17)
    m = M('bowl', False); m.lathe([(0, -.16), (.06, -.155), (.15, -.12), (.18, -.05), (.175, -.03), (0, -.02)], (0, 0, 0), 'china', 24, tint=0xfff4e0); m.cyl(.19, .03, (0, -.015, 0), 'brass', tint=BR, n=26)
    m = M('kitchenlamp', False); m.tube([(0, 0, 0), (0, -.55, 0)], .005, 'bakelite', 6); m.lathe([(.03, -.55), (.05, -.57), (.2, -.72), (.215, -.76), (.205, -.76), (.19, -.725), (.03, -.6)], (0, 0, 0), 'enamel', 26, tint=0xd86a40); m.ball((.035, .05, .035), (0, -.68, 0), 'china', tint=0xfff4d8)
    m = M('redlamp', False); m.cyl(.03, .05, (0, .02, 0), 'bakelite'); m.tube([(0, 0, -.1), (0, 0, 0)], .012, 'iron', 8); m.ball((.05, .07, .05), (0, -.05, 0), 'crystal', tint=0xff2010); m.cyl(.055, .03, (0, 0, 0), 'steel')
def furniture():
    polished(buffet); polished(clock); table('table', .85, .475, .75, True); chair(); sofa(); polished(dresser, 'dresser', .5, .85); bed(); tub(); toilet(); sink(); horse()
    LIB['clock'].pic(.0, .0, (0, 0, 0), 'lacquer') if False else None
    m = M('wardrobe'); SW['oak'] = 'lacquer'; B(m, -.65, .65, .1, 2.0, -.3, .26, 'lacquer', bev=.012); B(m, -.67, .67, 0, .1, -.29, .27, 'lacquer', tint=0xa09080); B(m, -.69, .69, 2, 2.05, -.31, .29, 'lacquer', bev=.014); panel(m, -.64, -.32, .12, 1.98, .285); panel(m, .32, .64, .12, 1.98, .285); knob(m, -.35, 1.05, .285); knob(m, .35, 1.05, .285); B(m, -.31, .31, .12, .33, .26, .285, 'lacquer'); B(m, -.31, .31, 1.82, 1.98, .26, .285, 'lacquer'); [B(m, s * .305 - .018, s * .305 + .018, .33, 1.82, .26, .3, 'lacquer', bev=.008) for s in (-1, 1)]; del SW['oak']; B(m, -.3, .3, .33, 1.82, .26, .27, 'oak')
    [m.box(.4 - i * .03, .16, .4, (-.3 + i * .55, 2.13, 0), 'leather', .02, (0, .1 - i * .3, 0), [0xffffff, 0xb09080][i]) for i in range(2)]
    m = M('desk'); B(m, -.75, .75, .74, .78, -.36, .35, 'lacquer', bev=.012); [B(m, s * .53 - .2, s * .53 + .2, .06, .74, -.33, .31, 'lacquer', bev=.006) for s in (-1, 1)]; B(m, -.34, .34, .62, .74, -.3, .3, 'lacquer'); B(m, -.33, .33, .635, .73, .3, .32, 'lacquer', bev=.006); knob(m, 0, .68, .32)
    for s in (-1, 1):
        for i in range(3): B(m, s * .53 - .18, s * .53 + .18, .09 + i * .215, .29 + i * .215, .31, .33, 'lacquer', bev=.008); knob(m, s * .53, .19 + i * .215, .33)
    B(m, -.35, .3, .78, .783, -.12, .28, 'leather', tint=0x607858); m.pic(.2, .28, (-.1, .7845, .1), 'letter', (-Q, .0, .2)); m.pic(.2, .28, (.08, .7848, .12), 'letter', (-Q, .0, -.15)); m.box(.24, .1, .18, (.5, .83, -.1), 'lacquer', .02); m.pic(.23, .095, (.5, .83, -.009), 'radio'); m.lathe([(0, 0), (.04, 0), (.042, .09), (.036, .09), (.034, .01), (0, .01)], (-.55, .78, 0), 'crystal', 14); [m.tube([(-.55, .8, 0), (-.55 + .03 * math.cos(i * 2), .95, .03 * math.sin(i * 2))], .004, 'oak', 6) for i in range(4)]; m.box(.15, .05, .21, (.3, .805, -.2), 'leather', .004, (0, .2, 0), 0xa06050); m.pic(.148, .208, (.3, .8315, -.2), 'bookstop', (-Q, 0, .2))
    m = M('armchair'); [m.lathe([(0, 0), (.02, 0), (.03, .1), (0, .1)], (x, 0, z), 'oak', 10) for x in (-.33, .33) for z in (-.3, .3)]; B(m, -.38, .38, .1, .26, -.36, .36, 'velour', bev=.02); m.soft(.54, .2, .6, (0, .36, .06), 'velour', e=.35, n=9, lump=.008, sag=.03); m.soft(.58, .66, .2, (0, .68, -.27), 'velour', (-.16, 0, 0), e=.4, n=9, lump=.01); [m.soft(.15, .42, .7, (s * .335, .42, .02), 'velour', e=.4, n=8, lump=.006) for s in (-1, 1)]
    m.sheet(lambda u, v: Vector(((u - .5) * .56 + .05, (.99 - max(0, v - .1) * .95 if v < .55 else .485 - max(0, v - .85) * 1.6) + .02 + .01 * math.sin(u * 12 + v * 5), (-.36 + v * .9 if v < .1 else -.25 + (v - .1) * .28 if v < .55 else -.1 + min(v - .55, .33) * 1.4))), 16, 26, 'plaid', (.8, 1.6))
    books(); M_ = LIB
    m = M('bookcase'); [B(m, s * .635 - .018, s * .635 + .018, 0, 2.0, -.17, .17, 'lacquer') for s in (-1, 1)]; B(m, -.62, .62, 0, 2, -.17, -.155, 'oak', tint=0x907868); [B(m, -.62, .62, y, y + .022, -.16, .165, 'lacquer', bev=.003) for y in (.06, .44, .82, 1.2, 1.58)]; B(m, -.67, .67, 2, 2.03, -.18, .19, 'lacquer', bev=.01)
    for i, y in enumerate((.082, .462, .842, 1.222, 1.602)):
        x = -.6
        while x < .5:
            w = m.r.uniform(.2, .34); h = m.r.uniform(.23, .3); d = m.r.uniform(.17, .2); 
            if m.r.random() < .18: x += .1; m.box(.14, .1, .2, (x - .02, y + .05, -.02), 'cardboard', .004, (0, .2, 0)); x += .1; continue
            w = min(w, .61 - x); m.box(w, h, d, (x + w / 2, y + h / 2, -.04), 'cardboard', .003, tint=0xd8c8a8); u = m.r.choice((0, .3, .5)); m.pic(w, h, (x + w / 2, y + h / 2, -.04 + d / 2 + .002), 'books', uv=(u, .02, u + .5, .98)); x += w + .004
    m = M('booklow'); [B(m, s * .48 - .02, s * .48 + .02, 0, .88, -.14, .14, 'lacquer') for s in (-1, 1)]; [B(m, -.5, .5, y, y + .025, -.15, .15, 'lacquer', bev=.005) for y in (.05, .46, .87)]; B(m, -.48, .48, 0, .88, -.14, -.125, 'oak'); [m.pic(.46, .3, (x, y, .08), 'books', uv=(k, 0, k + .9, 1)) for x, y, k in ((-.23, .225, 0), (.24, .225, .1), (-.23, .64, .05), (.24, .64, 0))]; [B(m, -.46, .47, y - .15, y + .148, -.1, .078, 'cardboard', tint=0xd8c8a8) for y in (.225, .64)]
    m = M('sidetable'); table('sidetable', .3, .2, .7, mat='oak'); m = LIB['sidetable']; m.pic(.3, .3, (0, .7015, 0), 'map', (-Q, 0, .1))
    table('kiddesk', .5, .3, .7, mat='pine', tint=0xe8d8c0); m = LIB['kiddesk']; m.pic(.34, .34, (.12, .7015, .05), 'map', (-Q, 0, .3)); m.lathe([(0, 0), (.05, 0), (.012, .02), (.012, .06), (0, .06)], (-.35, .7, -.12), 'brass', 12, tint=BR); m.ball(.1, (-.35, .86, -.12), 'map'); m.ring(.106, .004, (-.35, .86, -.12), 'brass', (Q + .3, 0, 0), 24, 5, BR)
    table('ktable', .55, .375, .75, mat='pine', tint=0xf0e0c8); m = LIB['ktable']; B(m, -.56, .56, .75, .756, -.385, .385, 'tiles', bev=.002); m.lathe([(0, 0), (.05, 0), (.11, .02), (.115, .026), (.04, .01), (0, .01)], (.3, .756, .1), 'china', 20); m.lathe([(0, 0), (.03, 0), (.036, .08), (.032, .08), (.028, .012), (0, .012)], (-.05, .756, -.2), 'crystal', 14); m.box(.17, .004, .22, (-.12, .76, -.24), 'cardboard', 0, (0, .3, 0)) if False else None
    m = M('nightstand'); B(m, -.22, .22, .08, .57, -.19, .18, 'lacquer', bev=.008); B(m, -.24, .24, .57, .6, -.2, .2, 'lacquer', bev=.008); panel(m, -.21, .21, .1, .38, .2, 'lacquer', .04); B(m, -.21, .21, .4, .55, .18, .2, 'lacquer', bev=.006); knob(m, 0, .47, .2); knob(m, .14, .25, .2); [B(m, x - .02, x + .02, 0, .08, z - .02, z + .02, 'oak') for x in (-.19, .19) for z in (-.16, .15)]
    LIB['bed'].name = 'bed'
def kid():
    m = M('kidbed'); [B(m, -.45, .45, .2, h, z - .02, z + .02, 'pine', bev=.012, tint=0xe8d8c8) for z, h in ((-.88, .95), (.88, .6))]; [B(m, x - .02, x + .02, .22, .36, -.88, .88, 'pine', tint=0xe8d8c8) for x in (-.43, .43)]; [B(m, x - .03, x + .03, 0, .25, z - .03, z + .03, 'pine') for x in (-.42, .42) for z in (-.87, .87)]; m.soft(.84, .14, 1.72, (0, .38, 0), 'mattress', e=.35, n=9, lump=.01); m.sheet(lambda u, v: Vector(((u - .5) * 1.0, (.475 - max(0, abs(u - .5) - .42) * 1.9) + .012 * nz((u * 4, v * 5, 2), 2), .84 - v * 1.2)), 24, 20, 'plaid', (1.1, 1.3)); m.soft(.56, .13, .34, (0, .5, -.63), 'linen', (.15, .06, 0), e=.5, n=9, lump=.015, sag=.03); m.pic(.7, .28, (0, .4, .902), 'toys')
    m = M('toybox'); B(m, -.4, .4, .02, .43, -.25, .25, 'pine', bev=.012, tint=0xb8d0e0); B(m, -.42, .42, .43, .455, -.27, .27, 'pine', bev=.01, tint=0xc8dce8); m.pic(.74, .38, (0, .225, .2515), 'toys')
    m = M('kidshelf', False); B(m, -.45, .45, 0, .025, -.0, .2, 'pine'); m.pic(.5, .24, (-.15, .15, .15), 'books'); B(m, -.4, .1, .025, .27, .01, .148, 'cardboard'); m.ball(.06, (.25, .085, .1), 'velour', tint=0xe0a070); m.ball(.042, (.25, .175, .1), 'velour', tint=0xe0a070); [m.ball(.018, (.25 + s * .032, .21, .1), 'velour', tint=0xd09060) for s in (-1, 1)]
def hall():
    m = M('coats', False); B(m, -1.1, 1.1, 1.62, 1.74, -.17, -.14, 'oak', bev=.01); B(m, -1.1, 1.1, 1.86, 1.89, -.17, .12, 'oak', bev=.008)
    for i in range(8):
        x = -.95 + i * .27; m.tube([(x, 1.68, -.14), (x, 1.66, -.08), (x, 1.7, -.05)], .007, 'brass', 7, BR)
        if i in (1, 7): continue
        c, mt, L = [(0xffffff, 'coat', 1.05), (0, '', 0), (0xc0a888, 'coat', .85), (0x8898b0, 'coat', 1.1), (0xffffff, 'leather', .8), (0xb09878, 'plaid', .5), (0xffffff, 'coat', 1.0), (0, '', 0)][i]
        def f(u, v, x=x, L=L, i=i): a = (.5 - u) * 2 * P; r = .05 + .1 * min(1, v * 5) ** .6 + .05 * v; fo = 1 + .1 * math.sin(a * 5 + i) * v; return Vector((x + math.sin(a) * r * 1.05 * fo, 1.66 - L * v - .02 * math.cos(a), -.05 + math.cos(a) * r * .62 * fo))
        m.sheet(f, 30, 14, mt, (1.4, 2), tint=c, both=False)
        if mt == 'coat': [m.tube([(x + s * .12, 1.56, -.03), (x + s * .17, 1.25, .0), (x + s * .165, 1.0, .03)], lambda t: .052 - .008 * t, mt, 10, c) for s in (-1, 1)]; [m.disc(.012, (x + .02, 1.45 - k * .14, .07 + .02 * k), 'bakelite', n=10) for k in range(4)]
    m.lathe([(0, 1.89), (.16, 1.89), (.15, 1.92), (.1, 1.93), (.095, 2.02), (0, 2.03)], (-.7, 0, -.02), 'coat', 18); m.ball((.13, .08, .15), (.3, 1.96, -.02), 'fur')
    m = M('shoes'); [B(m, -.7, .7, y, y + .02, -.13, .13, 'pine', tint=0xc8b898) for y in (.12, .33)]; [B(m, s * .69 - .015, s * .69 + .015, 0, .35, -.13, .13, 'pine') for s in (-1, 1)]
    for i, (y, c, mt) in enumerate(((.14, 0x90705a, 'leather'), (.14, 0xffffff, 'leather'), (.0, 0xffffff, 'coat'), (.14, 0x605040, 'leather'), (.0, 0xb09080, 'leather'))):
        for s in (-1, 1): x = -.55 + i * .27 + s * .05; m.soft(.08, .07, .24, (x, y + .04, .02), mt, e=.6, n=7, lump=.004, tint=c); m.lathe([(.03, 0), (.04, .02), (.036, .09 if mt == 'leather' else .22), (.03, .09 if mt == 'leather' else .22), (.028, .03)], (x, y + .04, -.055), mt, 12, tint=c)
    m = M('phonetable'); table('phonetable', .35, .2, .75, mat='oak'); m = LIB['phonetable']; B(m, -.02, .26, .75, .8, -.12, .1, 'bakelite', bev=.01); m.pic(.27, .21, (.12, .8015, -.01), 'machine', (-Q, 0, 0)); K = 0xffffff; m.lathe([(0, 0), (.1, 0), (.105, .02), (.07, .07), (.06, .09), (0, .09)], (-.2, .75, 0), 'bakelite', 20, squash=.95); m.disc(.055, (-.2, .815, .062), 'phone', (-.75, 0, 0)); m.tube([(-.31, .875, 0), (-.27, .865, 0), (-.13, .865, 0), (-.09, .875, 0)], .016, 'bakelite', 10); [m.ball((.028, .022, .028), (-.2 + s * .105, .858, 0), 'bakelite') for s in (-1, 1)]
    m = M('fusebox', False); B(m, -.24, .24, 1.2, 1.78, 0, .1, 'steel', bev=.01); m.pic(.44, .54, (0, 1.49, .1015), 'fuse'); m.box(.47, .57, .012, (-.45, 1.49, .16), 'steel', .004, (0, .65, 0), 0xc8ccc4); [m.tube([(x, 1.78, .04), (x, 3.08, .03)], .008, 'bakelite', 6) for x in (-.08, 0, .08)]
    m = M('chest'); B(m, -.46, .46, .02, .4, -.18, .18, 'oak', bev=.012); B(m, -.475, .475, .4, .5, -.195, .195, 'oak', bev=.02); [B(m, x - .02, x + .02, .0, .505, -.2, .2, 'iron', bev=.004) for x in (-.32, .32)]; B(m, -.04, .04, .33, .45, .18, .2, 'brass', bev=.004, tint=BR); [m.ring(.04, .007, (s * .465, .28, 0), 'iron', (0, 0, Q), 12, 6) for s in (-1, 1)]
    m = M('skis', False); [m.sheet(lambda u, v, x=x: Vector((x + (u - .5) * .07 * (1 if v < .93 else (1 - v) * 14), .02 + v * 2.0, -.12 + (.0 if v < .85 else (v - .85) ** 2 * 5) + .05 * (1 - v))), 2, 24, 'oak', (.07, 2), tint=0xe0a070) for x in (-.05, .05)]; [m.tube([(x, .02, -.02), (x * .8, 1.45, -.12)], .009, 'pine', 8) for x in (-.16, .16)]; [m.ring(.05, .004, (x, .09, -.025), 'leather', n=14, m=5) for x in (-.16, .16)]
    m = M('stool'); m.disc(.17, (0, .452, 0), 'tab', (-Q, 0, 0), 28); m.lathe([(0, .425), (.16, .425), (.172, .435), (.17, .451), (0, .451)], (0, 0, 0), 'oak', 28); [m.tube([(math.cos(a) * .11, .43, math.sin(a) * .11), (math.cos(a) * .16, .0, math.sin(a) * .16)], lambda t: .017 - .004 * t, 'oak', 9) for a in (.8, 2.37, 3.94, 5.5)]; [m.tube([(math.cos(a) * .14, .18, math.sin(a) * .14), (math.cos(a + Q) * .14, .18, math.sin(a + Q) * .14)], .009, 'oak', 7) for a in (.8, 2.37, 3.94, 5.5)]
def wet():
    m = M('washer'); B(m, -.3, .3, .03, .85, -.28, .27, 'enamel', bev=.02, seg=2); m.pic(.58, .8, (0, .44, .2715), 'washer'); m.ring(.15, .02, (0, .42, .275), 'steel', (Q, 0, 0), 30, 8); m.lathe([(0, .85), (.1, .85), (.13, .87), (.12, .95), (.115, .95), (.1, .875), (0, .87)], (.12, 0, -.05), 'zinc', 20)
    m = M('bucket'); m.lathe([(0, .01), (.1, .01), (.105, 0), (.14, .27), (.147, .275), (.137, .275), (.1, .03), (0, .03)], (0, 0, 0), 'zinc', 24); m.disc(.125, (0, .2, 0), 'water', (-Q, 0, 0), 24); m.tube([(math.cos(i / 12 * P) * .14, .26 - .1 * math.sin(i / 12 * P), .03 + math.sin(i / 12 * P) * .1) for i in range(13)], .004, 'steel', 6); m.soft(.2, .05, .16, (.05, .285, .1), 'mattress', (.3, .3, 0), e=.5, n=7, lump=.02)
def kitchen():
    m = M('stove'); B(m, -.3, .3, .06, .84, -.29, .28, 'enamel', bev=.012); B(m, -.28, .28, 0, .06, -.26, .24, 'iron'); m.pic(.58, .76, (0, .455, .2815), 'stovefront'); m.pic(.58, .56, (0, .8415, -.005), 'stovetop', (-Q, 0, 0)); [m.lathe([(.02, 0), (.018, .02), (0, .022)], (-.2 + i * .1, .77, .282), 'bakelite', 12, (Q, 0, 0)) for i in range(5)]; m.tube([(-.2, .66, .3), (-.19, .66, .325), (.19, .66, .325), (.2, .66, .3)], .008, 'steel', 8)
    for x in (-.14, .14):
        for z in (-.14, .13): [m.box(.2, .012, .008, (x, .862, z), 'iron', .002, (0, a, 0)) for a in (.78, -.78)]; m.lathe([(0, .845), (.035, .845), (.033, .853), (0, .855)], (x, 0, z), 'iron', 14)
    B(m, -.3, .3, .84, 1.05, -.295, -.28, 'enamel', bev=.006)
    m = M('kettle', False); m.lathe([(0, 0), (.09, 0), (.1, .012), (.108, .05), (.1, .1), (.075, .135), (.05, .148), (.05, .152), (.052, .156), (.025, .168), (0, .17)], (0, 0, 0), 'kettle', 30); m.ball(.012, (0, .178, 0), 'bakelite', n=10); m.tube([(.095, .05, 0), (.14, .08, 0), (.155, .125, 0), (.17, .14, 0)], lambda t: .021 - .011 * t, 'kettle', 10); m.tube([(math.cos(i / 14 * P) * .085, .125 + math.sin(i / 14 * P) * .1, 0) for i in range(15)], .006, 'steel', 7); m.tube([(math.cos(P * (.32 + .36 * i / 8)) * .087, .125 + math.sin(P * (.32 + .36 * i / 8)) * .102, 0) for i in range(9)], .0115, 'bakelite', 8)
    m = M('counter'); B(m, -1.1, 1.1, 0, .08, -.24, .2, 'pine', tint=0x807060); B(m, -1.1, 1.1, .08, .84, -.27, .25, 'paint', bev=.006)
    for i in range(4): x = -1.09 + i * .5475; panel(m, x + .006, x + .54, .1, .64, .272, 'paint', .06); B(m, x + .006, x + .54, .66, .825, .25, .272, 'paint', bev=.008); knob(m, x + .27, .745, .272); knob(m, x + (.48 if i % 2 == 0 else .06), .42, .272)
    B(m, -1.12, 1.12, .84, .88, -.28, .28, 'oak', bev=.01, tint=0xe8d8c0); m.box(.3, .02, .2, (.55, .89, .05), 'pine', .006, (0, .2, 0)); m.box(.2, .003, .03, (.6, .902, .05), 'steel', .001, (0, .5, 0)); m.box(.11, .016, .022, (.46, .905, -.03), 'oak', .005, (0, .5, 0)); m.lathe([(0, 0), (.09, 0), (.11, .02), (.115, .13), (.12, .135), (.11, .136), (.1, .02), (0, .02)], (-.85, .88, -.05), 'enamel', 22, tint=0xa8c0c8); m.lathe([(0, .13), (.02, .16), (.1, .145), (.118, .136), (.118, .14), (.02, .17), (.015, .185), (0, .19)], (-.85, .88, -.05), 'enamel', 22, tint=0xa8c0c8)
    [m.lathe([(0, 0), (.045, 0), (.05, .1 + i * .02), (.04, .11 + i * .02), (0, .115 + i * .02)], (-.3 + i * .12, .88, -.16), 'china', 16, tint=[0xffffff, 0xffe0d0, 0xe0e8ff][i]) for i in range(3)]
    m = M('hangshelf', False); B(m, -1.05, 1.05, 0, .7, -.12, .18, 'paint', bev=.006); [panel(m, -1.045 + i * .5225, -1.045 + i * .5225 + .517, .01, .69, .2, 'paint', .06) for i in range(4)]; [knob(m, -1.045 + i * .5225 + (.46 if i % 2 == 0 else .06), .12, .2) for i in range(4)]
    m = M('fridge'); m.soft(.64, 1.5, .6, (0, .8, 0), 'enamel', e=.18, n=12, lump=0); [m.cyl(.02, .06, (x, .03, z), 'iron') for x in (-.25, .25) for z in (-.22, .22)]; m.pic(.58, 1.42, (0, .8, .3015), 'fridge'); m.tube([(-.22, .85, .3), (-.22, .87, .335), (-.22, 1.05, .335), (-.22, 1.07, .3)], .011, 'steel', 8); m.box(.34, .012, .3, (0, 1.552, 0), 'linen', .002); m.box(.012, .03, .1, (.2, 1.2, .303), 'cardboard', 0) if False else None
def store():
    m = M('jarshelf'); [B(m, s * .68 - .02, s * .68 + .02, 0, 2.0, -.17, .17, 'pine', tint=0xb0a090) for s in (-1, 1)]; [B(m, -.68, .68, y, y + .03, -.17, .17, 'pine', tint=0xb0a090) for y in (.12, .55, .98, 1.41, 1.84)]
    for j, y in enumerate((.15, .58, 1.01, 1.44)):
        for i in range(8):
            if m.r.random() < .22: continue
            x = -.6 + i * .17; c = [0xffffff, 0xd8e0a0, 0xffd0a0, 0xc0c8c0][(i * 3 + j) % 4]; m.lathe([(0, 0), (.05, 0), (.06, .01), (.061, .15), (.055, .175), (.04, .19), (.04, .205)], (x, y, m.r.uniform(-.05, .06)), 'jam', 12, tint=c); m.lathe([(.044, .2), (.045, .222), (0, .226)], (x, y, m.parts[-1][0][0].z), 'zinc', 12)
    m = M('mattress'); m.soft(1.2, .16, .72, (0, .09, 0), 'mattress', e=.3, n=11, lump=.03, sag=.05); m.sheet(lambda u, v: Vector((-.1 + (u - .5) * .9, .19 + .03 * nz((u * 5, v * 5, 0), 2, 3) - max(0, v - .85) * .9, -.32 + v * .72)), 18, 14, 'plaid', (.9, .8)); m.soft(.36, .1, .26, (-.4, .21, -.1), 'linen', (.1, .4, 0), e=.5, n=8, lump=.02, sag=.03, tint=0xb0a890)
    m = M('marksboard', False); B(m, -.09, .09, 0, 2.3, -.02, .02, 'paint', bev=.006); m.pic(.17, 2.26, (0, 1.15, .0212), 'marks', uv=(.2, 0, .8, 1))
    m = M('boxes'); m.box(.5, .32, .34, (0, .16, 0), 'cardboard', .006, (0, .08, 0)); m.box(.38, .24, .28, (.02, .44, .0), 'cardboard', .006, (0, -.2, 0), 0xd8d0c0); m.box(.2, .06, .16, (-.02, .59, 0), 'parcel', .01, (0, .4, 0))
    m = M('bags'); m.soft(.36, .5, .28, (-.16, .25, 0), 'mattress', e=.5, n=9, lump=.05); m.soft(.32, .36, .26, (.18, .18, .01), 'parcel', e=.5, n=9, lump=.04); [m.box(.09, .16, .05, (.18 + i * .02, .43, .02), 'cardboard', .004, (0, i, .1)) for i in range(2)]
    m = M('sledge'); [m.tube([(s * .16, .02, -.4), (s * .16, .02, .3), (s * .16, .06, .42), (s * .16, .2, .48), (s * .16, .3, .42)], .011, 'steel', 8) for s in (-1, 1)]; [m.tube([(s * .16, .02, z), (s * .16, .28, z)], .009, 'steel', 7) for s in (-1, 1) for z in (-.32, .2)]; [B(m, -.17 + i * .07, -.12 + i * .07, .28, .3, -.4, .38, 'pine', bev=.006, tint=[0xe08060, 0x80a0c0, 0xe0c060, 0x80b070, 0xe08060][i]) for i in range(5)]; [m.tube([(-.17, .27, z), (.17, .27, z)], .009, 'steel', 7) for z in (-.32, .2)]; m.tube([(-.16, .25, .47), (-.1, .06, .7), (.1, .03, .72), (.16, .25, .47)], .005, 'linen', 6)
    m = M('labtable'); B(m, -.85, .85, .74, .78, -.27, .27, 'pine', bev=.006, tint=0xb0a090); [B(m, x - .03, x + .03, 0, .74, z - .03, z + .03, 'pine', tint=0xa09080) for x in (-.8, .8) for z in (-.22, .22)]; [m.box(.32, .045, .26, (x, .802, .06), 'enamel', .012) for x in (-.62, -.24, .14)]; [m.pic(.29, .23, (x, .8262, .06), 'trays', (-Q, 0, 0)) for x in (-.62, -.24, .14)]
    B(m, .4, .8, .78, .8, -.2, .2, 'lacquer', bev=.006); m.tube([(.6, .8, -.14), (.6, 1.5, -.14)], .014, 'steel', 9); m.box(.1, .08, .12, (.6, 1.3, -.1), 'iron', .012); m.lathe([(.03, 0), (.035, .02), (.09, .1), (.095, .22), (.06, .28), (0, .29)], (.6, 1.18, .03), 'steel', 20); m.lathe([(.02, 0), (.03, .01), (.03, .08), (.02, .08)], (.6, 1.11, .03), 'bakelite', 14); m.box(.16, .14, .1, (.0, .85, -.18), 'steel', .01); m.pic(.15, .13, (.0, .85, -.1295), 'enlarger')
    m = M('photoline', False); m.tube([(-1.1 + 2.2 * i / 12, 1.95 - .08 * math.sin(i / 12 * P), 0) for i in range(13)], .003, 'linen', 5)
    for i in range(9): x = -.95 + i * .235; y = 1.95 - .08 * math.sin((x + 1.1) / 2.2 * P); c, r = i % 3, i // 3; m.sheet(lambda u, v, x=x, y=y, c=c, r=r, i=i: Vector((x + (u - .5) * .17, y - .02 - v * .17, .008 + .012 * math.sin(v * 3 + i) + (u - .5) * .02 * (i % 3 - 1))), 4, 4, 'cardboard', (.1, .1), tint=0xf0e8d8); m.pic(.155, .155, (x, y - .105, .028), 'photos', (0, 0, .02 * (i % 3 - 1)), (c / 3 + .02, 1 - (r + 1) / 3 + .02, (c + 1) / 3 - .02, 1 - r / 3 - .02)); m.box(.012, .05, .014, (x, y - .01, .012), 'pine', .003)
def stairwell():
    m = M('lift', False); B(m, -.55, .55, 0, 2.25, -.05, .03, 'iron', bev=.01); m.pic(.9, 2.1, (0, 1.06, .0315), 'liftdoor'); B(m, .6, .72, 1.05, 1.25, -.05, .0, 'steel', bev=.008); m.lathe([(.02, 0), (.018, .012), (0, .014)], (.66, 1.15, 0), 'bakelite', 12, (Q, 0, 0), 0xff8060)
    m = M('mailbox', False); B(m, -.5, .5, 1.0, 1.6, 0, .16, 'steel', bev=.008); m.pic(.98, .58, (0, 1.3, .1615), 'mailbox')
    m = M('flight'); [B(m, -.9 + i * .2, .9, i * .165, i * .165 + .165, -.5, .5, 'concrete', bev=.012) for i in range(9)]; [m.tube([(-.8 + i * .2, .165 * (i + 1), .46), (-.8 + i * .2, .165 * (i + 1) + .85, .46)], .011, 'iron', 7) for i in range(9)]; m.tube([(-.95, .98, .46), (.85, 2.42, .46)], .026, 'oak', 9)
    m = M('rail'); [B(m, -.3, .3, .0 + i * -.0, .02, -.8 + i * .33, -.5 + i * .33, 'concrete') for i in range(5)]; [m.tube([(.3, 0, -.8 + i * .2), (.3, .95, -.8 + i * .2)], .011, 'iron', 7) for i in range(9)]; m.tube([(.3, .96, -.85), (.3, .96, .85)], .024, 'oak', 9)
    m = M('balcony'); [m.tube([(-2.05 + i * .137, 0, 0), (-2.05 + i * .137, 1.05, 0)], .01, 'iron', 6) for i in range(31)]; m.tube([(-2.1, 1.06, 0), (2.1, 1.06, 0)], .025, 'iron', 9); m.sheet(lambda u, v: Vector(((u - .5) * 4.2, 1.08 + .05 * math.sin(v * P) + .01 * nz((u * 20, 0, v), 2), (v - .5) * .09)), 40, 5, 'snow', (3, .1))
def tv():
    m = M('tv'); [m.tube([(a * .36, .5, b * .15), (a * .42, 0, b * .2)], lambda t: .02 - .006 * t, 'oak', 10) for a in (-1, 1) for b in (-1, 1)]; B(m, -.48, .48, .5, .54, -.25, .25, 'lacquer', bev=.01); B(m, -.4, .4, .54, 1.1, -.24, .1, 'lacquer', bev=.02, seg=2); m.pic(.78, .54, (0, .82, .1015), 'tvfront'); m.pic(.36, .36, (0, 1.1025, -.06), 'tulle', (-Q, 0, 0)); m.box(.09, .03, .06, (0, 1.12, -.08), 'bakelite', .008); [m.tube([(s * .02, 1.13, -.08), (s * .2, 1.42, -.09)], .003, 'steel', 6) for s in (-1, 1)]
    m = M('ficus'); m.lathe([(0, 0), (.13, 0), (.17, .3), (.18, .3), (.18, .33), (.16, .33), (.15, .28), (0, .28)], (0, 0, 0), 'brick', 20, tint=0xd8a080); m.tube([(0, .28, 0), (.03, .7, .02), (-.02, 1.2, 0), (.02, 1.55, .03)], lambda t: .018 - .01 * t, 'oak', 8)
    for i in range(26):
        y = .5 + i * .042; a = i * 2.4; L = .17 + .08 * math.sin(i * 1.7); m.sheet(lambda u, v, y=y, a=a, L=L: (lambda r, w: Vector((math.cos(a) * r - math.sin(a) * w, y + .1 * math.sin(v * 2.4) - .1 * v * v, math.sin(a) * r + math.cos(a) * w)))(.02 + v * L, (u - .5) * .11 * math.sin(min(1, v * 1.05) * P) ** .7), 4, 6, 'leaves', (.4, .8))
def wall_():
    m = M('carpet', False); m.sheet(lambda u, v: Vector(((u - .5) * 2.0, (v - .5) * 1.4, .02 + .006 * math.sin(u * 20) * (1 - v))), 24, 8, 'carpet', (1, 1), both=False)
    m = M('rug'); m.sheet(lambda u, v: Vector(((u - .5) * 2.6, .012 + .003 * nz((u * 5, v * 5, 0), 1), (.5 - v) * 2.0)), 10, 8, 'rug', (1, 1), both=False)
    for n, w, h, t, mt in (('picture', .7, .55, 'picture', 'gilt'), ('wedding', .24, .24, 'wedding', 'oak'), ('calendar', .3, .42, 'calendar', 'cardboard'), ('mapwall', .8, .8, 'map', 'oak'), ('newspaper', .3, .3, 'newspaper', 'cardboard')):
        m = M(n, False)
        if mt == 'cardboard': m.sheet(lambda u, v: Vector(((u - .5) * w, (v - .5) * h, .006 + .012 * (1 - v) ** 2)), 4, 6, t, (1, 1), both=False)
        else: m.pic(w, h, (0, 0, .014), t); [B(m, s * w / 2 - .018, s * w / 2 + .018, -h / 2 - .018, h / 2 + .018, 0, .03, mt, bev=.008) for s in (-1, 1)]; [B(m, -w / 2, w / 2, s * h / 2 - .018, s * h / 2 + .018, 0, .03, mt, bev=.008) for s in (-1, 1)]
    m = M('utensils', False); B(m, -.4, .4, -.012, .012, 0, .02, 'oak'); [(m.tube([(-.32 + i * .16, 0, .03), (-.32 + i * .16, -.2, .03)], .006, 'steel', 7), m.lathe([(0, 0), (.03, .005), (.045, .03), (.043, .03), (.028, .008), (0, .004)], (-.32 + i * .16, -.235, .045), 'steel', 14, (.3, 0, 0))) for i in range(5)]
    m = M('cistern', False); B(m, -.22, .22, 1.8, 2.1, 0, .2, 'enamel', bev=.02, seg=2); m.tube([(0, 1.8, .1), (0, .45, .08)], .02, 'radiator', 9); m.tube([(.2, 1.95, .1), (.26, 1.95, .1), (.26, 1.4, .1)], .003, 'iron', 5); m.lathe([(0, 0), (.012, .005), (.015, .05), (0, .06)], (.26, 1.34, .1), 'china', 10)
    m = M('pipes', False); [m.tube([(x, 0, .05), (x, 3.1, .05)], .022 + .012 * (i == 1), 'radiator', 10) for i, x in enumerate((-.08, 0, .09))]
def items():
    m = M('bread'); m.soft(.13, .075, .19, (0, .037, 0), 'crust', e=.5, n=9, lump=.006); m.pic(.1, .055, (0, .037, .0965), 'cardboard', tint=0xb08058)
    m = M('glass'); m.lathe([(0, 0), (.02, 0), (.022, .004), (.028, .07), (.026, .07), (.02, .012), (0, .012)], (0, 0, 0), 'crystal', 12, tint=0xf0f8ff); m.disc(.024, (0, .055, 0), 'water', (-Q, 0, 0), 12, 0xffffff)
    m = M('candle'); m.lathe([(0, 0), (.045, 0), (.05, .008), (.02, .012), (.016, .03), (.01, .03)], (0, 0, 0), 'brass', 16, tint=BR); m.lathe([(0, .02), (.0085, .02), (.008, .2), (.004, .206), (0, .204)], (0, 0, 0), 'wax', 10); m.tube([(0, .2, 0), (.001, .216, 0)], .0012, 'bakelite', 5)
    m = M('portraitf'); m.at(0, .14, 0, (-.2, 0, 0)); m.pic(.18, .22, (0, 0, .008), 'portrait', uv=(.09, 0, .91, 1)); [B(m, s * .1 - .012, s * .1 + .012, -.13, .13, -.006, .014, 'lacquer', bev=.005) for s in (-1, 1)]; [B(m, -.09, .09, s * .12 - .01, s * .12 + .01, -.006, .014, 'lacquer', bev=.005) for s in (-1, 1)]; m.box(.13, .018, .003, (.068, -.092, .0165), 'bakelite', .001, (0, 0, .78)); m.at(); m.tube([(0, .2, -.05), (0, .005, -.12)], .005, 'oak', 6)
    m = M('key'); m.ring(.011, .0025, (-.02, .004, 0), 'brass', n=12, m=6, tint=BR); m.tube([(-.009, .004, 0), (.028, .004, 0)], .0022, 'brass', 6, BR); m.box(.008, .003, .009, (.022, .004, .005), 'brass', .0006, tint=BR); m.tube([(-.03, .004, 0), (-.05, .003, .02), (-.08, .003, .01)], .0018, 'velour', 5)
    m = M('cassette'); m.box(.1, .012, .064, (0, .006, 0), 'bakelite', .002); m.pic(.1, .063, (0, .0123, 0), 'cassette', (-Q, 0, 0), (0, .18, 1, .82))
    m = M('half'); m.sheet(lambda u, v: Vector(((u - .5) * .13, .004 + .01 * (2 * u - 1) ** 2, (.5 - v) * .11)), 6, 5, 'photo', (1, 1))
    m = M('mitten'); m.soft(.07, .035, .11, (0, .02, 0), 'knit', e=.6, n=8, lump=.004, tint=0xe08070); m.soft(.028, .025, .05, (.042, .018, .012), 'knit', (0, .5, 0), 0xe08070, .6, 6, .002); m.soft(.06, .03, .04, (0, .02, -.065), 'knit', e=.5, n=6, lump=.002, tint=0xf0e0d0); m.tube([(0, .02, -.085), (.05, .01, -.13), (-.02, .008, -.17), (.06, .006, -.2)], .003, 'linen', 5)
    m = M('mug'); m.lathe([(0, 0), (.032, 0), (.036, .006), (.037, .08), (.039, .084), (.034, .082), (.032, .01), (0, .01)], (0, 0, 0), 'enamel', 22); m.sheet(lambda u, v: Vector((math.sin((u - .5) * 1.9) * .0378, .012 + .06 * v, math.cos((u - .5) * 1.9) * .0378)), 10, 1, 'toys', (1, 1), both=False); m.tube([(.036, .068, 0), (.06, .062, 0), (.06, .03, 0), (.036, .022, 0)], .005, 'enamel', 8)
    m = M('folder'); B(m, -.12, .12, 0, .022, -.16, .16, 'cardboard', bev=.003, tint=0xd0d0c8); m.pic(.238, .318, (0, .0228, 0), 'folder', (-Q, 0, 0)); m = M('letter'); m.sheet(lambda u, v: Vector(((u - .5) * .2, .004 + .014 * abs(math.sin(v * P * 1.5)), (.5 - v) * .28)), 4, 14, 'letter', (1, 1)); m = M('note', False); m.sheet(lambda u, v: Vector(((u - .5) * .15, (v - .5) * .2, .012 + .01 * (1 - v) ** 2)), 4, 5, 'letter', (1, 1)); m.cyl(.006, .01, (0, .085, .02), 'steel', rot=(Q, 0, 0), n=8)
    m = M('torch'); m.lathe([(0, 0), (.019, 0), (.02, .01), (.018, .1), (.028, .135), (.03, .16), (.026, .16), (.02, .14), (0, .14)], (0, .03, 0), 'steel', 18, (Q, 0, 0)); m.box(.012, .008, .025, (0, .05, .06), 'bakelite', .002)
    m = M('book'); m.box(.15, .02, .21, (0, .01, 0), 'letter', .001); m.pic(.15, .21, (0, .0205, 0), 'bookstop', (-Q, 0, 0)); B(m, -.077, .077, 0, .003, -.107, .107, 'leather')
    m = M('print'); O = [(-.035, -.12), (0, -.13), (.032, -.12), (.036, -.08), (.028, -.02), (.034, .04), (.05, .085), (.03, .11), (-.02, .115), (-.042, .09), (-.032, .03), (-.03, -.05)]; flat = lambda pts: m.add([(x, .004, -z) for x, z in pts], [tuple(range(len(pts)))], [[(x * 4 + .5, z * 4 + .5) for x, z in pts]], 'water')
    flat(O); [flat([(-.036 + i * .021 + math.cos(k / 8 * 2 * P) * (.011 - .0012 * i), .142 - .0025 * i * i + math.sin(k / 8 * 2 * P) * (.016 - .0012 * i)) for k in range(8)]) for i in range(5)] # босой след
    m = M('puddle'); m.sheet(lambda u, v: Vector((math.cos(u * 2 * P) * v * (.42 + .07 * math.sin(u * 19) + .05 * math.sin(u * 31)), .004, math.sin(u * 2 * P) * v * (.3 + .06 * math.sin(u * 25)))), 40, 2, 'water', (1, 1), both=False)
    m = M('tubwater'); m.sheet(lambda u, v: Vector((math.cos(u * 2 * P) * v * .27, .001, math.sin(u * 2 * P) * v * .66)), 36, 3, 'water', (1, 2), both=False)
    m = M('crack0', False); star = lambda x, y, n, r, sd: [m.tube([(x, y, 0), (x + math.cos(a) * r * .5 + .004 * math.sin(a * 7), y + math.sin(a) * r * .5, 0), (x + math.cos(a + .15) * r, y + math.sin(a + .15) * r, 0)], .0006, 'steel', 4) for a in [sd + i * 2 * P / n + .3 * math.sin(i * 5 + sd) for i in range(n)]]; star(.03, .035, 7, .05, 0); m = M('crack1', False); star(-.028, -.03, 9, .06, 1)
    m = M('flame', False); m.lathe([(0, 0), (.004, .004), (.0055, .012), (.003, .024), (0, .034)], (0, 0, 0), 'glow', 10, tint=0xffc070)
polished(mirrors) if False else mirrors(); [window(f'window{i}', w) for i, w in ((0, 1.5), (1, 1.6))]; curtains('curtain0', 1.5, 2.55); curtains('curtain1', 1.6, 2.55); curtains('curtaink', 1.6, 1.35, 'plaid'); doors(); radiator(); lamps(); furniture(); kid(); hall(); wet(); kitchen(); store(); stairwell(); tv(); wall_(); items()
if os.path.exists(H + '/people.py'): exec(compile(open(H + '/people.py').read(), H + '/people.py', 'exec'))
save(os.environ.get('THINGS_OUT', H + '/../public/things.bin'), sys.argv[1:])
