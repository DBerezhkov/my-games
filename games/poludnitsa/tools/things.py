"""Вещи хутора и сама полудница -> public/things.bin. Запуск: tools/blender.sh tools/things.py [имя ...]
Имя материала = имя рисунка Codex из public/tex. glow светится само."""
import math, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../tools')
from kit3d import *
P = math.pi; Q = P / 2
SCALE.update(linen=1.4, robe=1.0, burn=2.4, straw=.8, bark=1.6, barkp=1.2, iron=1.6, steel=2.2, carpaint=.6, carpart=2, carglass=.7, enamel=2, green=1.6, rug=1, quilt=.9, wood=1.3, woodl=1.3, oilcloth=1.1, sack=1.6, rope=6, clay=2, zinc=2, brass=2.5, paper=2, canvas=.6, flax=2.5, plank=.6, logs=.5, shingle=.5, brick=.9, stove=.7, stone=.8, water=.7, ash=1.4, scare=1.6, platok=1.2, ground=.5, floor=.5, ear=2)
def B(m, x0, x1, y0, y1, z0, z1, mat, **k): return m.box(x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat, **k)
def g(d, s): return math.exp(-(d / s) ** 2)
def legs(m, x, z, h, w=.05, mat='wood'): [B(m, a * x - w / 2, a * x + w / 2, 0, h, b * z - w / 2, b * z + w / 2, mat, bev=.006) for a in (-1, 1) for b in (-1, 1)]
def nail(m, x, y, z, rot=(0, 0, 0)): m.ball((.008, .008, .005), (x, y, z), 'iron', rot, n=6)
def cup(m, x, y, z, mat='enamel', r=.04): m.lathe([(0, 0), (r * .8, 0), (r, .01), (r, .08), (r * .92, .08), (r * .9, .012), (0, .012)], (x, y, z), mat, 14); m.ring(.024, .005, (x + r + .015, y + .042, z), mat, (Q, 0, 0), 10, 5)
def jug(m, x, y, z, k=1.0, mat='clay'): m.lathe([(r * k, h * k) for r, h in ((0, 0), (.06, 0), (.09, .05), (.1, .11), (.075, .19), (.05, .24), (.058, .275), (.05, .275), (.042, .24), (.06, .19), (0, .17))], (x, y, z), mat, 18, warp=.02)
def jar(m, x, y, z, k=1.0, inn=0x6a3a1c): m.lathe([(r * k, h * k) for r, h in ((0, 0), (.05, 0), (.055, .01), (.055, .13), (.04, .155), (.04, .17), (0, .17))], (x, y, z), 'clay', 14, tint=inn); m.lathe([(0, 0), (.046 * k, 0), (.044 * k, .012), (0, .016)], (x, y + .17 * k, z), 'paper', 12)
# ---------- дом
def house():
    m = M('stove') # русская печь: устье смотрит в +z, 1.8 x 1.62
    B(m, -.9, .9, 0, .82, -.81, .7, 'stove', bev=.03, cut=.3, warp=.012); B(m, -.9, .9, .82, .9, -.81, .8, 'woodl', bev=.012); B(m, -.9, -.46, .9, 1.55, -.81, .55, 'stove', bev=.03, warp=.01); B(m, .46, .9, .9, 1.55, -.81, .55, 'stove', bev=.03, warp=.01); B(m, -.9, .9, 1.5, 1.66, -.81, .55, 'stove', bev=.03, warp=.01)
    m.sheet(lambda u, v: Vector((-.47 * math.cos(u * P), .92 + .52 * math.sin(u * P) ** .8, .56 - 1.1 * v)), 16, 6, 'brick', (1.6, 1.4), both=True, tint=0x8a7468); B(m, -.46, .46, .9, 1.5, -.62, -.56, 'brick', tint=0x3a302c)
    m.sheet(lambda u, v: Vector((-.62 + 1.24 * u, .9 + (.62 if v else (.53 * math.sin(max(0, min(1, (u * 1.24 - .15) / .94)) * P) ** .8 if .12 < u < .88 else 0)), .565)), 24, 1, 'stove', (1, .5), both=True)
    B(m, -.9, .9, 1.66, 1.72, -.81, .57, 'woodl', bev=.01); m.soft(1.5, .1, 1.1, (0, 1.76, -.12), 'quilt', lump=.03); m.soft(.5, .16, .32, (-.55, 1.86, -.4), 'linen', lump=.02); B(m, -.36, .3, 1.66, 2.7, -.78, -.2, 'stove', bev=.02, warp=.008)
    B(m, -.24, .24, .3, .66, .69, .72, 'iron', bev=.008); m.ball(.018, (.18, .48, .735), 'brass', n=8); m.sheet(lambda u, v: Vector((-.4 + .8 * u, .915 + .02 * nz((u * 5, v * 5, 1), 1), .5 - .9 * v)), 10, 8, 'ash', (1, 1), both=False); jug(m, .3, .9, .66, 1.0); m.lathe([(0, 0), (.08, 0), (.12, .08), (.11, .17), (.09, .18), (.1, .1), (0, .05)], (-.22, .92, .2), 'iron', 16)
    m.tube([(-.75, .9, .72), (-.78, 1.5, .62), (-.8, 2.1, .6)], .012, 'woodl', 7); m.ring(.07, .008, (-.8, 2.16, .6), 'iron', (Q, 0, 0), 12, 6, a=4.6)
    m = M('ktable'); B(m, -.55, .55, .74, .78, -.35, .35, 'oilcloth', bev=.008); B(m, -.52, .52, .64, .74, -.31, .31, 'wood'); legs(m, .48, .28, .64); m.sheet(lambda u, v: Vector((-.555 + 1.11 * u, .775 - .16 * v, .355 + .012 * math.sin(u * 40))), 40, 2, 'oilcloth', (1, .2)); cup(m, .2, .78, .1); cup(m, .05, .78, -.12, 'enamel'); jug(m, -.3, .78, -.05, 1.05); m.lathe([(0, 0), (.1, 0), (.14, .035), (.135, .04), (.09, .01), (0, .008)], (.3, .78, -.12), 'enamel', 20, tint=0xd8e0e8); m.ball((.09, .05, .07), (-.02, .82, .16), 'clay', warp=.12, tint=0xc09060)
    m = M('kshelf')
    for y in (.02, .55, 1.05, 1.5): B(m, -.75, .75, y, y + .03, -.17, .17, 'woodl', bev=.004)
    for x in (-.74, .71): B(m, x, x + .03, 0, 1.7, -.17, .17, 'woodl', bev=.004)
    for i in range(6): jar(m, -.6 + i * .2, .58, m.r.uniform(-.05, .05), m.r.uniform(1.2, 1.7), (0x7a2c1c, 0x8a6a2c, 0x5a3a20)[i % 3])
    for i in range(4): jug(m, -.55 + i * .33, 1.08, 0, m.r.uniform(.8, 1.15))
    m.lathe([(0, 0), (.15, 0), (.17, .02), (.17, .25), (.18, .26), (.16, .26), (.155, .03), (0, .03)], (-.4, .05, 0), 'enamel', 22); m.lathe([(0, 0), (.1, 0), (.13, .1), (.13, .2), (.09, .26), (.03, .29), (0, .3)], (.15, .05, 0), 'enamel', 20, tint=0xc8d8c8); m.lathe([(0, 0), (.09, 0), (.1, .03), (.06, .07), (.11, .13), (.13, .26), (.12, .36), (.07, .4), (.03, .43), (0, .43)], (.5, .05, 0), 'brass', 22); m.tube([(.62, .2, 0), (.68, .19, 0), (.69, .15, 0)], .012, 'brass', 7); [cup(m, -.5 + i * .16, 1.53, .02) for i in range(4)]
    m = M('kstool'); m.cyl(.17, .035, (0, .44, 0), 'woodl', n=20); [m.tube([(math.cos(a) * .15, 0, math.sin(a) * .15), (math.cos(a) * .1, .43, math.sin(a) * .1)], .018, 'woodl', 7) for a in (.4, 1.97, 3.54, 5.1)]
    m = M('table'); B(m, -.8, .8, .72, .76, -.43, .43, 'wood', bev=.008); B(m, -.72, .72, .62, .72, -.36, .36, 'wood'); legs(m, .7, .34, .64, .07)
    m.sheet(lambda u, v: Vector((-.55 + 1.1 * u, .768 if abs(v - .5) < .36 else .768 - (abs(v - .5) - .36) * 1.6, (v - .5) * 1.0 if abs(v - .5) < .43 else math.copysign(.435, v - .5))), 6, 24, 'platok', (1.4, 1.2)); m.lathe([(0, 0), (.07, 0), (.075, .02), (.03, .05), (.028, .1), (.07, .14), (.07, .2), (.04, .23), (.025, .27), (.02, .4), (.03, .41), (.03, .38), (0, .38)], (-.4, .77, .1), 'zinc', 18); m.soft(.24, .1, .16, (.1, .82, .16), 'clay', tint=0xc8a070, lump=.02); B(m, .02, .3, .77, .785, .05, .3, 'woodl', bev=.006); cup(m, .5, .77, -.2)
    for n, w in (('bench', .75), ('yardbench', .75)): m = M(n); B(m, -w, w, .42, .465, -.15, .15, 'woodl', bev=.008, warp=.004); [B(m, s * w * .8 - .02, s * w * .8 + .02, 0, .42, -.13, .13, 'woodl') for s in (-1, 1)]; B(m, -w * .8, w * .8, .2, .25, -.015, .015, 'woodl')
    m = M('chair'); B(m, -.21, .21, .44, .475, -.21, .21, 'wood', bev=.01); legs(m, .18, .18, .44, .036); [m.tube([(s * .18, .44, -.18), (s * .18, .75, -.21), (s * .17, .98, -.26)], .018, 'wood', 7) for s in (-1, 1)]; [B(m, -.18, .18, y, y + .06, -.235 - (y - .6) * .13, -.215 - (y - .6) * .13, 'wood') for y in (.62, .76, .9)]
    m = M('buffet'); B(m, -.65, .65, .06, 1.86, -.25, .235, 'wood', bev=.01); B(m, -.69, .69, 1.86, 1.93, -.27, .27, 'wood', bev=.012); B(m, -.67, .67, 0, .07, -.25, .24, 'wood'); m.pic(1.27, 1.76, (0, .965, .2375), 'buffet'); B(m, -.67, .67, .86, .9, .2, .3, 'wood', bev=.008); [m.ball(.016, (x, .78, .252), 'brass', n=8) for x in (-.33, .33)]; m.lathe([(0, 0), (.05, 0), (.03, .03), (.03, .1), (.05, .14), (0, .16)], (.4, 1.93, 0), 'brass', 14); jug(m, -.3, 1.93, 0)
    m = M('komod'); B(m, -.55, .55, .08, .9, -.25, .235, 'wood', bev=.01); B(m, -.58, .58, .9, .94, -.265, .265, 'wood', bev=.01); m.pic(1.08, .8, (0, .49, .2375), 'komod'); legs(m, .5, .2, .09, .06); [m.ball((.02, .014, .016), (x, .18 + i * .2, .25), 'brass', n=8) for i in range(4) for x in (-.3, .3)]; m.sheet(lambda u, v: Vector((-.4 + .8 * u, .945, -.22 + .44 * v)) + Vector((0, .004 * math.sin(u * 30), 0)), 12, 6, 'rushnik', (1, 1), both=False)
    B(m, .1, .34, .95, .965, -.1, .08, 'wood'); m.box(.2, .27, .016, (.22, 1.09, -.03), 'wood', rot=(-.2, 0, 0)); m.pic(.17, .23, (.22, 1.092, -.018), 'photo', rot=(-.2, 0, 0)); m.lathe([(0, 0), (.035, 0), (.04, .06), (.02, .12), (.025, .15), (0, .15)], (-.25, .945, .02), 'enamel', 12)
    m = M('chest'); B(m, -.475, .475, .04, .46, -.26, .245, 'wood', bev=.01); m.sheet(lambda u, v: Vector((-.485 + .97 * v, .46 + .13 * math.sin(u * P), -.265 * math.cos(u * P))), 14, 4, 'chest', (1, .6)); m.pic(.94, .41, (0, .25, .2475), 'chest'); [B(m, x - .02, x + .02, .04, .47, .245, .256, 'iron', bev=.002) for x in (-.36, .36)]; B(m, -.045, .045, .38, .5, .246, .265, 'iron', bev=.006); [m.ring(.05, .008, (s * .48, .3, 0), 'iron', (0, 0, Q), 14, 6, a=P) for s in (-1, 1)]
    m = M('bed'); [m.lathe([(0, 0), (.02, 0), (.02, 1.0 if z > 0 else .75), (.03, 1.02 if z > 0 else .77), (0, 1.06 if z > 0 else .81)], (x, 0, z), 'zinc', 10) for x in (-.45, .45) for z in (-.92, .92)]; [m.tube([(-.45, y, z), (.45, y, z)], .012, 'zinc', 7) for y, z in ((.95, .92), (.55, .92), (.7, -.92), (.45, -.92))]; [m.tube([(x, .55, .92), (x, .95, .92)], .007, 'zinc', 6) for x in (-.3, -.15, 0, .15, .3)]
    m.soft(.9, .2, 1.8, (0, .42, 0), 'linen', lump=.02); m.soft(.94, .1, 1.3, (0, .54, -.22), 'quilt', lump=.045); m.soft(.6, .15, .38, (0, .6, .68), 'linen', lump=.03, rot=(-.25, 0, 0)); m.sheet(lambda u, v: Vector(((.475) + .01 * math.sin(u * 25), .5 - .3 * v, -.85 + 1.3 * u)), 30, 3, 'quilt', (1.3, .3))
    m = M('shelf')
    for y in (.05, .62, 1.2, 1.7): B(m, -.75, .75, y, y + .035, -.18, .18, 'plank', bev=.004)
    for x in (-.74, .70): B(m, x, x + .04, 0, 1.8, -.18, .18, 'plank', bev=.004)
    for i in range(9): jar(m, -.62 + i * .155, 1.235 if i < 5 else .655, m.r.uniform(-.04, .05), m.r.uniform(1, 1.6), (0x8a3a1c, 0x5a6a2c, 0x8a6a30)[i % 3])
    m.soft(.4, .26, .28, (-.4, .22, 0), 'sack', lump=.03); m.lathe([(0, 0), (.1, 0), (.11, .02), (.11, .16), (.1, .16), (.095, .03), (0, .03)], (.35, .09, 0), 'zinc', 18); [m.tube([(.33 + .02 * i, .24 + .01 * i, -.05), (.36 + .01 * i, .27, .06)], .004, 'iron', 5) for i in range(5)]
    m = M('sacks'); m.soft(.5, .6, .42, (-.12, .3, -.15), 'sack', lump=.05, e=.45); m.soft(.46, .42, .5, (.14, .21, .22), 'sack', lump=.05, e=.45, rot=(0, .5, 0)); m.lathe([(.06, 0), (.03, .05), (.07, .11), (.05, .1)], (-.12, .56, -.15), 'sack', 12, warp=.2); m.ring(.04, .008, (-.12, .61, -.15), 'rope', n=12, m=5)
    m = M('tub'); m.lathe([(0, .04), (.24, .04), (.24, 0), (.27, 0), (.3, .6), (.28, .6), (.255, .08), (0, .08)], (0, 0, 0), 'woodl', 24); [m.ring(r, .01, (0, y, 0), 'iron', n=24, m=5) for r, y in ((.278, .12), (.298, .5))]; m.lathe([(0, 0), (.285, 0)], (0, .5, 0), 'water', 24)
    m = M('hallbench'); B(m, -.7, .7, .42, .465, -.19, .19, 'floor', bev=.01); [B(m, s * .58 - .025, s * .58 + .025, 0, .42, -.16, .16, 'woodl') for s in (-1, 1)]; m.soft(.42, .05, .36, (-.42, .485, 0), 'scare', lump=.02); m.lathe([(0, .0), (.1, 0), (.095, .05), (.05, .09), (0, .1)], (-.4, .52, .02), 'scare', 14, warp=.08); m.sheet(lambda u, v: Vector((-.52 + .24 * u, .53, .02 + .12 * v)), 4, 3, 'scare', (.4, .2))
    m = M('boots'); [(m.tube([(s * .09, .4, -.04), (s * .09, .2, -.03), (s * .09, .09, -.01)], lambda t: .062 - .01 * t, 'carpart', 12, warp=.12), m.ball((.05, .05, .13), (s * .09, .05, .06), 'carpart', warp=.08)) for s in (-1, 1)]
    m = M('hooks', False); B(m, -.45, .45, -.04, .06, 0, .025, 'wood'); [m.tube([(x, 0, .02), (x, 0, .09), (x, .05, .11)], .008, 'iron', 6) for x in (-.36, -.12, .12, .36)]; m.sheet(lambda u, v: Vector((.12 + (.1 + .13 * v) * math.sin(u * 5.2 - 2.6) * .9, .02 - .95 * v, .05 + (.05 + .06 * v) * math.cos(u * 5.2 - 2.6) + .012 * math.sin(u * 30))), 30, 10, 'scare', (1.4, 1.5))
    m = M('iconshelf', False); m.add([(-.36, 0, -.02), (.36, 0, -.02), (0, 0, -.34)], [(0, 1, 2)], [[(0, 0), (1, 0), (.5, .6)]], 'wood'); m.add([(-.36, .02, -.02), (.36, .02, -.02), (0, .02, -.34)], [(0, 1, 2)], [[(0, 0), (1, 0), (.5, .6)]], 'wood'); B(m, -.36, .36, -.005, .025, -.03, -.005, 'wood'); m.box(.3, .38, .03, (0, .24, -.13), 'wood', rot=(-.08, 0, 0)); m.pic(.26, .34, (0, .241, -.112), 'icon', rot=(-.08, 0, 0))
    for s in (-1, 1): m.sheet(lambda u, v, s=s: Vector((s * (.02 + .3 * u + .06 * v * u), .62 - .16 * u * u * 1.2 - .5 * v * (.5 + u * .7), -.1 - .02 * math.sin(u * 14) + .02 * v)), 14, 8, 'rushnik', (1, 1))
    m.lathe([(0, 0), (.025, 0), (.035, .02), (.03, .035), (0, .02)], (.13, .025, -.06), 'brass', 12)
    m = M('clock', False); m.lathe([(0, 0), (.15, 0), (.155, .02), (.14, .035)], (0, 0, 0), 'wood', 28, rot=(Q, 0, 0)); m.disc(.138, (0, 0, .034), 'clock!'); [m.tube([(x, -.13, .01), (x, -.5 - q, .015)], .003, 'iron', 4) for x, q in ((-.05, 0), (.05, .22))]; [m.lathe([(0, 0), (.018, .01), (.022, .05), (.012, .09), (0, .1)], (x, -.6 - q, .015), 'iron', 10) for x, q in ((-.05, 0), (.05, .22))]
    m = M('wheel'); B(m, -.3, .3, .4, .45, -.09, .09, 'woodl', bev=.01, rot=(0, 0, .12)); [m.tube([(x, 0, z), (x * .7, .42, z * .4)], .018, 'woodl', 7) for x, z in ((-.28, .15), (-.28, -.15), (.3, 0))]; m.ring(.24, .022, (.12, .68, 0), 'woodl', (Q, 0, 0), 28, 7); [m.tube([(.12, .68, 0), (.12 + math.cos(a) * .24, .68 + math.sin(a) * .24, 0)], .009, 'woodl', 6) for a in np.arange(8) * P / 4]; m.cyl(.035, .1, (.12, .68, 0), 'woodl', rot=(Q, 0, 0)); [m.tube([(.12, .42, z), (.12, .7, z)], .014, 'woodl', 6) for z in (-.06, .06)]; m.tube([(-.26, .42, 0), (-.26, .95, 0)], .012, 'woodl', 6); m.lathe([(0, 0), (.05, .02), (.075, .12), (.05, .26), (0, .32)], (-.26, .85, 0), 'flax', 14, warp=.2)
    m = M('rug'); m.sheet(lambda u, v: Vector((-.35 + .7 * u, .012 + .006 * nz((u * 4, v * 9, 0), 1), -1.2 + 2.4 * v)), 6, 24, 'rug', (.7, 2.4), both=False)
    m = M('hatch'); [B(m, -.45 + i * .3, -.16 + i * .3, .005, .035, -.45, .45, 'floor', bev=.004) for i in range(3)]; [B(m, -.4, .4, .035, .05, z - .03, z + .03, 'iron', bev=.003) for z in (-.3, .3)]; m.ring(.05, .008, (0, .055, .12), 'iron', n=14, m=6)
    m = M('oillamp'); m.lathe([(0, 0), (.055, 0), (.06, .02), (.05, .07), (.02, .09), (.02, .12), (0, .12)], (0, 0, 0), 'brass', 18); m.tube([(.055, .04, 0), (.09, .06, 0), (.055, .09, 0)], .005, 'brass', 6); m.sheet(lambda u, v: Vector((math.cos(u * 6.2832) * (.026 + .02 * math.sin(v * 3.1)), .125 + .15 * v, math.sin(u * 6.2832) * (.026 + .02 * math.sin(v * 3.1)))), 16, 6, 'mirror', (1, 1)) if False else [m.ring(.03, .003, (0, .13 + i * .13, 0), 'brass', n=16, m=5) for i in (0, 1)]
    m = M('photo', False); B(m, -.17, .17, -.21, .21, 0, .02, 'wood', bev=.006); m.pic(.27, .35, (0, 0, .0215), 'photo'); m = M('photo2', False); B(m, -.24, .24, -.24, .24, 0, .02, 'wood', bev=.006); m.pic(.42, .42, (0, 0, .0215), 'photo2')
    m = M('rushnik', False); m.sheet(lambda u, v: Vector((-.2 + .4 * u, 0 - .95 * v, .02 + .014 * math.sin(u * 16) * (.4 + v))), 20, 10, 'rushnik', (1, 1)); m.tube([(-.24, .01, .02), (.24, .01, .02)], .01, 'wood', 6)
    m = M('curtain', False); m.sheet(lambda u, v: Vector((-.24 + .48 * u, -.62 * v, .02 * math.sin(u * 22) * (.5 + v * .5))), 24, 4, 'linen', (.7, .9))
def openings():
    m = M('frame', False) # окно: проём 1.1 x 1.15, начало в середине низа, наружу +z, стена 0.3
    for s in (-1, 1): B(m, s * .55 - .02, s * .55 + .02, 0, 1.15, -.16, .16, 'woodl', bev=.004); B(m, s * .64 - .07, s * .64 + .07, -.08, 1.24, .15, .185, 'trim', bev=.006)
    B(m, -.57, .57, -.03, .02, -.24, .2, 'woodl', bev=.006); B(m, -.57, .57, 1.13, 1.17, -.16, .16, 'woodl'); B(m, -.72, .72, -.18, -.06, .15, .19, 'trim', bev=.006); m.add([(-.76, 1.18, .2), (.76, 1.18, .2), (.76, 1.42, .2), (.5, 1.52, .2), (0, 1.66, .2), (-.5, 1.52, .2), (-.76, 1.42, .2)], [(0, 1, 2, 3, 4, 5, 6)], [[(0, 0), (1, 0), (1, .55), (.83, .75), (.5, 1), (.17, .75), (0, .55)]], 'trim'); B(m, -.78, .78, 1.15, 1.2, .14, .25, 'trim', bev=.006); [m.tube([(s * .78, 1.42, .2), (s * .5, 1.54, .21), (0, 1.69, .21)], .02, 'trim', 6) for s in (-1, 1)]
    for s in (-1, 1): B(m, s * .52 - .025, s * .52 + .025, .02, 1.13, -.02, .02, 'woodl', bev=.003)
    B(m, -.52, .52, .02, .07, -.02, .02, 'woodl', bev=.003); B(m, -.52, .52, 1.08, 1.13, -.02, .02, 'woodl', bev=.003); B(m, -.018, .018, .06, 1.1, -.015, .015, 'woodl', bev=.003); B(m, -.52, .52, .72, .75, -.015, .015, 'woodl', bev=.003)
    for k in range(2): # доски: нижняя и верхняя половина, начало там же, прибиты изнутри
        m = M(f'boards{k}', False); y = .02 + k * .56
        for i in range(3): B(m, -.68 + m.r.uniform(-.03, .03), .68 + m.r.uniform(-.03, .03), y + i * .19, y + i * .19 + .185, -.215, -.185, 'plank', bev=.004, along=0, rot=(0, 0, m.r.uniform(-.02, .02))); [nail(m, s * .6, y + i * .19 + .05 + q * .09, -.217) for s in (-1, 1) for q in (0, 1)]
    m = M('plank1'); B(m, -.66, .66, 0, .03, -.09, .09, 'plank', along=0, warp=.004); B(m, -.6, .7, .03, .06, -.05, .13, 'plank', along=0, rot=(0, .12, 0)); [m.tube([(s * .58, .03, 0), (s * .59, .09, .01)], .003, 'iron', 5) for s in (-1, 1)]
    m = M('doorleaf', False); B(m, 0, 1.1, .01, 2.04, -.035, .035, 'plank', bev=.006, cut=.6); m.pic(1.09, 2.02, (.55, 1.02, .0365), 'door'); m.pic(1.09, 2.02, (.55, 1.02, -.0365), 'door', rot=(0, P, 0)); [m.ring(.05, .009, (.98, 1.0, s * .055), 'iron', (Q, 0, 0), 14, 6) for s in (-1, 1)]; [B(m, .02, .8, y, y + .05, -.045, .045, 'iron', bev=.004) for y in (.35, 1.65)]
    m = M('porch'); B(m, -1, 1, 0, .12, -.8, 0, 'woodl', bev=.01, along=0); [m.tube([(s * .9, .1, -.72), (s * .9, 2.1, -.72)], .05, 'woodl', 8) for s in (-1, 1)]; [B(m, -1.1, 1.1, 2.12, 2.16, -.95, 0, 'shingle', bev=.004, rot=(-.16, 0, 0))]
# ---------- двор
def yard():
    m = M('well'); [B(m, -.62 - .06 * (i % 2), .62 + .06 * (i % 2), .02 + i * .145, .16 + i * .145, s * .56 - .07, s * .56 + .07, 'logs', bev=.05, seg=2, along=0) for i in range(6) for s in (-1, 1)]; [B(m, s * .56 - .07, s * .56 + .07, .02 + i * .145, .16 + i * .145, -.62 - .06 * (i % 2), .62 + .06 * (i % 2), 'logs', bev=.05, seg=2, along=2) for i in range(6) for s in (-1, 1)]
    m.lathe([(0, 0), (.55, 0)], (0, .3, 0), 'water', 20); [B(m, s * .62 - .05, s * .62 + .05, .8, 2.0, -.05, .05, 'woodl') for s in (-1, 1)]; m.cyl(.09, 1.16, (0, 1.35, 0), 'woodl', rot=(0, 0, Q)); [m.ring(.095, .012, (-.2 + i * .03, 1.35, 0), 'rope', (0, 0, Q), 14, 5) for i in range(9)]; m.tube([(.0, 1.26, .09), (0, .9, .09), (0, .95, .05)], .012, 'rope', 6); m.tube([(.68, 1.35, 0), (.78, 1.35, 0), (.78, 1.1, 0), (.92, 1.1, 0)], .016, 'iron', 7)
    for s in (-1, 1): m.box(2.0, .04, 1.18, (0, 2.24, s * .5), 'shingle', rot=(s * .62, 0, 0), along=0)
    m = M('pump'); B(m, -.34, .34, 0, .08, -.24, .24, 'plank'); m.cyl(.17, .3, (-.1, .36, 0), 'green', rot=(0, 0, Q), n=20); [m.ring(.18, .012, (-.2 + i * .05, .36, 0), 'green', (0, 0, Q), 20, 5) for i in range(5)]; B(m, -.24, .1, .55, .74, -.11, .11, 'green', bev=.03, seg=2); m.cyl(.03, .03, (-.07, .75, 0), 'iron'); m.lathe([(0, 0), (.13, 0), (.15, .03), (.15, .07), (.1, .1), (0, .1)], (.12, .36, 0), 'iron', 22, rot=(0, 0, -Q)); m.tube([(-.3, .4, .1), (-.42, .5, .1), (-.42, .66, .1)], .022, 'iron', 8)
    m.tube([(.3, .3, 0), (.36, .55, .12), (.34, .82, .22), (.34, .8, .34), (.34, .7, .36)], .025, 'zinc', 9); m.tube([(.28, .2, -.05), (-.1, .06, -.3), (-.7, .04, .3), (-1.0, .04, .8)], .035, 'carpart', 9); m.tube([(.2, .36, .16), (.22, .34, .22)], .012, 'wood', 6)
    m = M('cart')
    for i in range(6): B(m, -1.3, 1.3, .72, .75, -.6 + i * .2, -.41 + i * .2, 'plank', along=0)
    for s in (-1, 1):
        for y in (.82, .98): B(m, -1.32, 1.32, y, y + .1, s * .63 - .02, s * .63 + .02, 'plank', along=0)
        [B(m, x - .03, x + .03, .6, 1.12, s * .67 - .025, s * .67 + .025, 'woodl') for x in (-1.1, 0, 1.1)]
        for x in (-.75, .75): # колёса
            c = (x, .42, s * .8); m.ring(.4, .035, c, 'woodl', (Q, 0, 0), 28, 6); m.ring(.435, .014, c, 'iron', (Q, 0, 0), 28, 5); m.cyl(.07, .16, c, 'woodl', rot=(Q, 0, 0)); [m.tube([c, (x + math.cos(a) * .39, .42 + math.sin(a) * .39, s * .8)], .017, 'woodl', 6) for a in np.arange(10) * P / 5]
    B(m, .7, .8, .38, .72, -.7, .7, 'woodl'); B(m, -.8, -.7, .38, .72, -.7, .7, 'woodl'); [m.tube([(1.2, .6, s * .4), (2.0, .34, s * .42), (2.9, .06, s * .36)], .04, 'woodl', 8) for s in (-1, 1)]; m.soft(1.2, .3, .9, (-.5, .86, 0), 'straw', lump=.08); m.soft(.5, .3, .4, (.6, .88, .2), 'sack', lump=.04)
    m = M('privy')
    for a in ((-.6, -.56, -.6, .6), (.56, .6, -.6, .6), (-.6, .6, -.6, -.56), (-.6, -.36, .56, .6), (.36, .6, .56, .6)): B(m, a[0], a[1], 0, 2.2, a[2], a[3], 'plank', cut=.7)
    B(m, -.35, .35, .04, 2.0, .57, .61, 'plank', cut=.7, tint=0xd0c8b8); m.box(1.5, .05, 1.5, (0, 2.3, 0), 'shingle', rot=(.12, 0, 0)); m.lathe([(0, 0), (.06, 0)], (0, 1.6, .612), 'carpart', 14, rot=(Q, 0, 0)); B(m, .24, .3, .95, 1.1, .61, .64, 'woodl')
    m = M('barnbench'); B(m, -1, 1, .82, .9, -.35, .35, 'woodl', bev=.01, along=0, warp=.006); legs(m, .9, .28, .82, .09, 'woodl'); B(m, -.95, .95, .2, .24, -.3, .3, 'plank', along=0); B(m, -.85, -.6, .9, 1.06, .1, .4, 'iron', bev=.012); m.cyl(.014, .3, (-.72, .98, .45), 'iron', rot=(0, 0, Q)); m.soft(.3, .18, .3, (.5, .32, 0), 'sack'); B(m, .2, .6, .9, .98, -.25, -.05, 'woodl'); m.tube([(.0, .92, .1), (.35, .92, .2)], .015, 'woodl', 7); m.box(.1, .03, .05, (.38, .925, .21), 'iron', rot=(0, .3, 0))
    m = M('barrel'); m.lathe([(0, .03), (.22, .03), (.22, 0), (.24, 0), (.29, .3), (.3, .45), (.29, .6), (.24, .9), (.22, .9), (.22, .86), (0, .86)], (0, 0, 0), 'woodl', 24); [m.ring(r, .011, (0, y, 0), 'iron', n=26, m=5) for r, y in ((.258, .1), (.296, .33), (.296, .57), (.258, .8))]
    m = M('plough'); m.tube([(0, .1, .6), (0, .35, .2), (0, .42, -.6)], .05, 'woodl', 8); [m.tube([(0, .3, .3), (s * .2, .6, .55), (s * .26, .85, .8)], .025, 'woodl', 7) for s in (-1, 1)]; m.sheet(lambda u, v: Vector((-.02 + .2 * v * u, .02 + .32 * v, -.1 + .5 * u + .1 * v)), 8, 6, 'iron', (.6, .4))
    m = M('hay'); m.soft(2.1, 1.1, 1.7, (0, .45, 0), 'straw', lump=.14, e=.5, n=14); straws(m, 70, lambda r: (r.uniform(-1, 1), r.uniform(.3, .95), r.uniform(-.8, .85)))
    m = M('ladder'); [m.tube([(s * .2, 0, 0), (s * .2, 2.7, -.02)], .025, 'woodl', 7) for s in (-1, 1)]; [m.tube([(-.2, .3 + i * .33, 0), (.2, .3 + i * .33, 0)], .016, 'woodl', 6) for i in range(8)]
    m = M('cladder'); [m.tube([(s * .22, 0, .35), (s * .22, 2.6, 0)], .028, 'woodl', 7) for s in (-1, 1)]; [m.tube([(-.22, .3 + i * .33, .31 - i * .043), (.22, .3 + i * .33, .31 - i * .043)], .018, 'woodl', 6) for i in range(7)]
    m = M('cshelf')
    for y in (.05, .6, 1.12): B(m, -.9, .9, y, y + .04, -.24, .24, 'plank', along=0)
    for x in (-.86, 0, .86): B(m, x - .035, x + .035, 0, 1.8, -.24, .24, 'woodl')
    for i in range(16): jar(m, -.74 + (i % 8) * .21, (.09, .64)[i // 8], m.r.uniform(-.08, .08), m.r.uniform(1.4, 2), (0x7a2c1c, 0x5a6a2c, 0x8a6a30, 0x4a2430)[i % 4])
    jug(m, .5, 1.16, .02, 1.4); jug(m, .2, 1.16, -.05, 1.0)
    m = M('cbed'); B(m, -.8, .8, .3, .35, -.3, .3, 'plank', along=0); legs(m, .72, .24, .3, .07, 'woodl'); m.soft(1.5, .1, .56, (0, .39, 0), 'sack', lump=.03); m.soft(.36, .1, .4, (-.55, .47, 0), 'scare', lump=.03); m.soft(.9, .06, .56, (.25, .46, 0), 'quilt', lump=.04)
    m = M('bucket'); m.lathe([(0, .01), (.11, .01), (.115, 0), (.15, .27), (.157, .28), (.15, .285), (.142, .27), (.108, .02), (0, .02)], (0, 0, 0), 'zinc', 24); m.tube([(math.cos(i / 12 * P) * .152, .26 + math.sin(i / 12 * P) * .15, 0) for i in range(13)], .005, 'iron', 6); m.lathe([(0, 0), (.138, 0)], (0, .22, 0), 'water', 22)
    m = M('gatepost'); m.tube([(0, 0, 0), (.02, 1, 0), (0, 2.3, .02)], lambda t: .13 - .02 * t, 'bark', 12, warp=.1); m = M('gateleaf'); [B(m, 0, 1.65, y, y + .1, -.02, .02, 'plank', along=0) for y in (.2, .55, .9, 1.25)]; m.box(1.9, .09, .035, (.82, .78, .03), 'plank', rot=(0, 0, .62), along=0); [B(m, x, x + .1, .12, 1.42, -.05, -.02, 'plank') for x in (.02, 1.5)]
    m = M('wattle') # плетень, 1 м вдоль x
    [m.tube([(x, 0, 0), (x + m.r.uniform(-.02, .02), 1.12, 0)], .026, 'bark', 6) for x in (.17, .5, .83)]
    for i in range(20): o = i % 2; m.tube([(x, .03 + i * .049 + m.r.uniform(-.008, .008), .035 * (1 if (k + o) % 2 else -1)) for k, x in enumerate((0, .17, .33, .5, .66, .83, 1.0))], .0265, 'barkp', 5, (0xb0a088, 0xc8b898, 0x9a8c78)[i % 3], cap=False)
def straws(m, n, f):
    for i in range(n): p = Vector(f(m.r)); a = m.r.random() * 6.28; d = Vector((math.cos(a), m.r.uniform(-.5, .7), math.sin(a))) * m.r.uniform(.1, .25); m.tube([p - d, p + d * .3, p + d], .005, 'straw', 3, cap=False)
def big():
    m = M('stack'); E = lambda y: 1.7 * math.sqrt(max(0, 1 - ((y - .375) / 2.72) ** 2)); m.lathe([(E(y) + (.05 if i % 2 else 0), y) for i, y in enumerate((0, .25, .5, .8, 1.1, 1.4, 1.7, 2.0, 2.3, 2.6, 2.85, 3.0))] + [(0, 3.12)], (0, 0, 0), 'straw', 32, warp=.035, sharp=80); m.tube([(0, 2.7, 0), (.03, 3.7, .02)], .04, 'bark', 7)
    def on(r): y = r.uniform(.1, 2.8); q = E(y) - .03; a = r.random() * 6.28; return (math.cos(a) * q, y, math.sin(a) * q)
    straws(m, 110, on)
    m = M('atrunk') # яблоня: ствол и ветви
    m.tube([(0, 0, 0), (.05, .6, .02), (-.04, 1.2, .04), (0, 1.7, 0)], lambda t: .17 - .06 * t + .06 * g(t, .15), 'bark', 12, warp=.18)
    for i in range(6): a = i * 1.05 + .3; q = .9 + .3 * math.sin(i * 2); m.tube([(0, 1.35 + .06 * i, 0), (math.cos(a) * .4, 1.9 + .05 * i, math.sin(a) * .4), (math.cos(a) * q, 2.4 + .12 * i, math.sin(a) * q)], lambda t: .07 - .05 * t, 'bark', 7, warp=.15)
    m = M('ptrunk'); m.tube([(0, 0, 0), (.03, 2, .02), (0, 5, 0), (.02, 8, 0)], lambda t: .24 - .2 * t + .08 * g(t, .06), 'barkp', 12, warp=.1); [m.tube([(0, 1.2 + i * .5, 0), (math.cos(i * 2.4) * .35, 1.9 + i * .5, math.sin(i * 2.4) * .35), (math.cos(i * 2.4) * .5, 2.9 + i * .5, math.sin(i * 2.4) * .5)], lambda t: .045 - .035 * t, 'barkp', 6) for i in range(10)]
    m = M('scarecrow'); m.tube([(0, 0, 0), (.02, 2.05, 0)], .035, 'bark', 8); m.tube([(-.8, 1.5, 0), (0, 1.54, 0), (.8, 1.46, 0)], .025, 'bark', 7)
    def coat(u, v): a = u * 2 * P; f = 1 + .07 * math.sin(a * 7 + v * 4); r = (.17 + .1 * v) * f; return Vector((math.sin(a) * r * 1.25, 1.58 - .85 * v + (.05 * math.sin(a * 5) if v > .95 else 0), math.cos(a) * r * .8))
    m.sheet(coat, 40, 10, 'scare', (1.6, 1.2)); [m.tube([(s * .12, 1.53, 0), (s * .45, 1.5, 0), (s * .74, 1.42, .0)], lambda t: .085 + .02 * t, 'scare', 14, cap=False, warp=.1) for s in (-1, 1)]; [m.lathe([(0, 0), (.03, .01), (.05, -.16), (.0, -.2)], (s * .76, 1.44, 0), 'straw', 8, rot=(0, 0, s * 1.2), warp=.3) for s in (-1, 1)]
    m.ball((.15, .19, .15), (0, 1.86, 0), 'sack', warp=.12); [m.ball((.024, .024, .01), (s * .055, 1.89, .145), 'carpart', n=8) for s in (-1, 1)]; m.tube([(-.07, 1.79, .137), (0, 1.775, .152), (.07, 1.795, .137)], .005, 'carpart', 5); m.lathe([(.36, .0), (.34, .02), (.17, .04), (.155, .2), (.06, .25), (0, .25)], (0, 1.96, 0), 'straw', 22, warp=.1); m.ring(.04, .012, (0, 1.66, 0), 'rope')
    straws(m, 26, lambda r: (r.uniform(-.2, .2), r.uniform(.7, 1.5), r.uniform(-.15, .18)))
    m = M('knot') # залом: пучок ржи, скрученный узлом
    for i in range(46): a = i * 2.4; r0 = .06 + .26 * math.sqrt(i / 46); tw = a + 2.2; m.tube([(math.cos(a) * r0, 0, math.sin(a) * r0), (math.cos(a + .6) * r0 * .7, .4, math.sin(a + .6) * r0 * .7), (math.cos(tw) * .05, .8, math.sin(tw) * .05), (math.cos(tw + .8) * (.1 + r0 * .6), 1.12, math.sin(tw + .8) * (.1 + r0 * .6)), (math.cos(tw + 1.3) * (.2 + r0), 1.02 + .1 * math.sin(i), math.sin(tw + 1.3) * (.2 + r0))], lambda t: .009 + (.012 if t > .85 else 0), 'straw', 4, cap=False)
    [m.ring(.075 + .01 * i, .02, (0, .74 + i * .035, 0), 'straw', (.2 * i, 0, .3 - .2 * i), 14, 5) for i in range(4)]
    m = M('mill') # мельница-столбовка: сруб 3.4, крыша, крылья на восток
    def wall(s): return lambda u, v: None
    for a in range(4): m.sheet(lambda u, v, a=a: (Matrix.Rotation(a * Q, 3, 'Y') @ Vector((-1.7 + 3.4 * u, 7 * v, 1.7))), 7, 12, 'plank', (2.1, 4.2), both=False)
    for s in (-1, 1): m.sheet(lambda u, v, s=s: Vector((-2.0 + 4.0 * (u if s > 0 else 1 - u), 7 - .1 + 1.75 * v, s * (2.0 - 2.0 * v))), 6, 5, 'shingle', (2, 1.3)); m.add([(s * 1.72, 7, -1.75), (s * 1.72, 7, 1.75), (s * 1.72, 8.6, 0)], [(0, 1, 2)[::-1] if s > 0 else (0, 1, 2)], [[(0, 0), (2, 0), (1, 1)][::(-1 if s > 0 else 1)]], 'plank')
    m.cyl(.14, 1.1, (2.0, 7.1, 0), 'woodl', rot=(0, 0, Q)); m.ball(.2, (2.3, 7.1, 0), 'iron')
    for a in range(4):
        R = Matrix.Rotation(a * Q, 3, 'X'); k = len(m.parts); m.box(.09, 3.9, .1, (0, 1.95, 0), 'woodl')
        for i in range(8): m.box(.03, .035, .86, (0, .6 + i * .45, 0), 'woodl')
        for s in (-.42, .42): m.box(.03, 3.3, .035, (0, 2.2, s), 'woodl')
        m.sheet(lambda u, v, a=a: Vector((-.02 + .05 * math.sin(u * P) * math.sin(v * P * 2), .6 + 3.2 * v, -.42 + .84 * u)) if (a + int(v * 9)) % 7 else Vector((-.02, .6 + 3.2 * v, -.42 + .5 * u)), 6, 14, 'canvas', (.5, 2))
        m.parts[k:] = [([R @ v + Vector((2.25, 7.1, 0)) for v in V], *r) for V, *r in m.parts[k:]]
    B(m, -.55, .55, .0, 1.9, 1.7, 1.75, 'door', cut=.6); [m.tube([(s * 1.7, 0, s2 * 1.7), (s * 1.7, 7, s2 * 1.7)], .09, 'woodl', 7) for s in (-1, 1) for s2 in (-1, 1)]
    car()
def car():
    m = M('car') # старая бежевая легковушка, перёд смотрит на -z
    def prof(z): # высота капота, крыши и багажника не меняются, кузов чуть уже к краям
        return .80 - .05 * abs(z / 2) ** 4
    def body(u, v): # сечение: u вокруг, v вдоль
        z = -2.03 + 4.06 * v; w = prof(z); top = .86 - .10 * max(0, -(z + .9)) * .5 - .04 * max(0, z - 1.1); a = u * 2 * P; c, s = math.cos(a), math.sin(a); n = 5.0; r = (abs(c) ** n + abs(s) ** n) ** (-1 / n); x = c * r * w; y = .56 + s * r * (top - .56) if s > 0 else .56 + s * r * .28; x *= 1 - .06 * max(0, (.45 - y) * 2); return Vector((x, y, z))
    m.sheet(lambda u, v: body(1 - u, v), 40, 30, 'carpaint', (3, 3), both=False); [m.add([tuple(body(i / 28, v)) for i in range(28)], [tuple(range(28)) if v == 0 else tuple(range(28))[::-1]], [[(body(i / 28, v).x * .6 + .5, body(i / 28, v).y * .6) for i in (range(28) if v == 0 else range(27, -1, -1))]], 'carpaint') for v in (0, 1)]
    lo = [(-.72, .84, -1.12), (.72, .84, -1.12), (.72, .84, 1.25), (-.72, .84, 1.25)]; hi = [(-.56, 1.39, -.5), (.56, 1.39, -.5), (.56, 1.39, .72), (-.56, 1.39, .72)]
    V = lo + hi; m.add(V, [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], [[(0, 0), (.1, 1), (.9, 1), (1, 0)]] * 4, 'carglass'); B(m, -.59, .59, 1.375, 1.425, -.54, .77, 'carpaint', bev=.022, seg=2)
    for a, b in ((0, 4), (1, 5), (2, 6), (3, 7)): m.tube([lo[a], hi[b - 4]], .035, 'carpaint', 7)
    [m.tube([(s * .725, .86, .12), (s * .575, 1.38, .12)], .025, 'carpaint', 6) for s in (-1, 1)]; [m.tube([(s * .73, .85, -1.12), (s * .73, .85, 1.25)], .014, 'zinc', 6) for s in (-1, 1)]
    for s in (-1, 1):
        for z in (-1.28, 1.25): m.cyl(.3, .18, (s * .72, .3, z), 'carpart', rot=(0, 0, Q), n=26, bev=.03); m.lathe([(0, .0), (.17, 0), (.18, .012), (.16, .02), (.05, .015), (0, .03)], (s * .812, .3, z), 'zinc', 20, rot=(0, 0, -s * Q)); m.ring(.325, .016, (s * .797, .31, z), 'carpart', (0, 0, Q), 28, 6, a=2 * P)
        m.tube([(s * .815, .62, -1.9), (s * .83, .62, 0), (s * .815, .62, 1.9)], .012, 'zinc', 5); [B(m, s * .8 - .015, s * .8 + .03, .7, .73, z, z + .14, 'zinc') for z in (-.15, .85)]; [m.tube([(s * .806, .34, z), (s * .81, .82, z)], .004, 'carpart', 4) for z in (-.98, .14, 1.0)]
        m.lathe([(0, .02), (.07, .015), (.095, 0), (.1, -.02)], (s * .55, .62, -2.02), 'carglass', 18, rot=(-Q, 0, 0)); m.ring(.1, .012, (s * .55, .62, -2.03), 'zinc', (Q, 0, 0), 18, 5); m.box(.2, .13, .03, (s * .6, .62, 2.03), 'brick', tint=0xff9080); m.tube([(s * .72, .95, -.85), (s * .9, .97, -.86)], .01, 'carpart', 5); m.box(.13, .09, .04, (s * .93, .99, -.86), 'carpart')
    B(m, -.42, .42, .5, .74, -2.045, -2.02, 'carpart'); [B(m, -.4, .4, .53 + i * .045, .545 + i * .045, -2.06, -2.03, 'zinc', bev=.002) for i in range(5)]; [B(m, -.8, .8, .36, .44, z - .05, z + .05, 'zinc', bev=.015, seg=2) for z in (-2.09, 2.09)]; m.pic(.48, .11, (0, .4, -2.142), 'paper', rot=(0, P, 0)); m.sheet(lambda u, v: Vector((-.64 + 1.28 * u, .878 - .02 * (u - .5) ** 2 * 4 - .045 * (1 - v), -1.95 + .8 * v)), 8, 4, 'carpaint', (.7, .5), both=False)
    for s in (-1, 1): m.soft(.5, .5, .14, (s * .3, .95, .0), 'scare', lump=.01); 
    m.soft(1.2, .45, .14, (0, .95, .75), 'scare', lump=.01); m.ring(.17, .014, (-.32, 1.0, -.55), 'carpart', (1.1, 0, 0), 18, 6)
# ---------- в руках
def small():
    def blade(m, at=(0, 0, 0), rot=(0, 0, 0), k=1.0): # серп: рукоять вниз, лезвие дугой вперёд
        m.at(*at, rot); m.lathe([(0, -.13), (.016, -.125), (.02, -.06), (.015, 0), (.018, .02), (0, .025)], (0, 0, 0), 'woodl', 12); n = 26; V, F, UV = [], [], []
        for i in range(n + 1):
            t = i / n; a = -1.9 + t * 4.0; R0 = (.2 + .03 * t) * k; c = Vector((0, .22 * k, .03)); o = c + Vector((0, math.sin(a - .0) * R0, math.cos(a) * R0 + .02)); w = (.012 + .045 * math.sin(min(1, t * 1.25) * P * .8) * (1 - t ** 5)) * k; inn = c + (o - c) * (1 - w / R0); V += [o + Vector((.003, 0, 0)), o - Vector((.003, 0, 0)), inn]; 
            if i: a0 = (i - 1) * 3; b0 = i * 3; F += [(a0, b0, b0 + 2, a0 + 2), (a0 + 1, a0 + 2, b0 + 2, b0 + 1), (a0, a0 + 1, b0 + 1, b0)]; UV += [[(t, 0), (t + .04, 0), (t + .04, .1), (t, .1)]] * 3
        m.add([tuple(v) for v in V], F, UV, 'steel', sharp=30); m.tube([(0, .0, 0), (0, .02, .0), tuple(V[0])], .006, 'steel', 6); m.at()
    m = M('serp', False); blade(m); m = M('pol_serp', False); blade(m, k=1.75)
    m = M('crow', False); m.tube([(0, -.3, 0), (0, .2, 0), (0, .26, .03), (0, .27, .08), (0, .23, .11)], lambda t: .012 if t < .8 else .009, 'iron', 6)
    m = M('hammer', False); m.tube([(0, -.16, 0), (0, .14, 0)], .013, 'woodl', 8); B(m, -.018, .018, .12, .16, -.05, .05, 'iron', bev=.005)
    m = M('mirror', False); m.box(.2, .26, .014, (0, 0, 0), 'wood'); m.pic(.17, .23, (0, 0, .0085), 'mirror')
    m = M('flask', False); m.lathe([(0, -.1), (.055, -.1), (.06, -.09), (.06, .04), (.03, .075), (.02, .08), (.02, .11), (0, .11)], (0, 0, 0), 'enamel', 18, squash=.6)
    m = M('can'); B(m, -.17, .17, 0, .42, -.07, .07, 'canister', bev=.02, seg=2); m.pic(.3, .38, (0, .21, .0715), 'canister'); m.pic(.3, .38, (0, .21, -.0715), 'canister', rot=(0, P, 0)); [m.tube([(-.08, .42, z), (-.06, .47, z), (.06, .47, z), (.08, .42, z)], .008, 'iron', 6) for z in (-.03, .03)]
    m = M('papers', False); m.soft(.24, .02, .32, (0, 0, 0), 'oilcloth', lump=.004); m.soft(.21, .012, .29, (0, .014, 0), 'paper', lump=.002); [m.tube([(-.12, .025, z), (.12, .025, z)], .003, 'rope', 5) for z in (0,)]
    m = M('note', False); m.sheet(lambda u, v: Vector((-.07 + .14 * u, -.1 + .2 * v, .006 * math.sin(u * 5) + .008 * v * v)), 6, 6, 'paper', (.4, .6))
    m = M('book'); B(m, -.09, .09, 0, .012, -.12, .12, 'scare'); B(m, -.085, .085, .012, .022, -.115, .115, 'paper', bev=.001); m.sheet(lambda u, v: Vector((-.09 - .17 * u, .012 + .03 * math.sin(u * P), -.115 + .23 * v)), 8, 3, 'sketch', (1, 1))
    m = M('keys', False); m.ring(.022, .0025, (0, 0, 0), 'iron', (Q, 0, 0), 16, 5); [(m.box(.012, .05, .003, (x, -.045, .002 * i), 'brass', 0, (0, 0, x * 8)), m.disc(.013, (x * .7, -.018, .003 * i), 'brass')) for i, x in enumerate((-.012, .008))]; B(m, -.012, .012, -.07, -.03, .006, .012, 'carpart')
    m = M('umbrella', False) # раскрытый, обшит простынёй. Начало в кулаке
    def dome(u, v): a = u * 2 * P; k = abs(math.cos(a * 4)); r = .82 * v * (1 - .05 * (1 - k)); return Vector((math.sin(a) * r, 1.02 - .3 * v ** 2 - .05 * v * (1 - k), math.cos(a) * r))
    m.sheet(dome, 48, 9, 'linen', (3, 1)); m.sheet(lambda u, v: dome(u, 1) + Vector((0, -.09 * v * (1 + .4 * math.sin(u * 50)), 0)), 60, 1, 'linen', (4, .1)); m.tube([(0, -.12, 0), (0, 1.08, 0)], .009, 'iron', 7); [m.tube([(0, 1.0, 0), dome(i / 8 + .0, .5) - Vector((0, .012, 0)), dome(i / 8, 1) - Vector((0, .012, 0))], .004, 'iron', 4) for i in range(8)]; m.tube([(0, -.08, 0), (0, -.16, 0), (.03, -.2, 0), (.06, -.17, 0)], .014, 'wood', 8)
    m = M('umb0', False); m.lathe([(.01, -.4), (.05, -.3), (.06, 0), (.03, .3), (.0, .36)], (0, 0, 0), 'linen', 14, warp=.15); m.tube([(0, .3, 0), (0, .46, 0), (.03, .5, 0), (.06, .47, 0)], .012, 'wood', 8)
    m = M('fist', False); m.ball((.042, .05, .035), (0, 0, 0), 'linen', tint=0xc89878, warp=.05); [m.tube([(-.04 + i * .001, .035 - i * .022, .02), (-.012, .036 - i * .022, .046), (.03, .034 - i * .022, .036), (.035, .032 - i * .022, .01)], .0115, 'linen', 8, 0xc89878) for i in range(4)]; m.tube([(0, -.03, -.02), (.0, -.12, -.12), (0, -.2, -.3)], lambda t: .032 + .014 * t, 'linen', 12, 0x8a9478)
# ---------- она
FY = .235 # высота центра лица над суставом головы
def face(d, jaw=False):
    x, y, z = d; fr = max(0, z) ** .8; ax = abs(x); p = Vector((x * .098, y * .165, z * .118)); out = 0; c = 1.0; X, Y = p.x, p.y
    if z > -.2:
        e = math.hypot((abs(X) - .040) , (Y - .022) * .95); out -= .052 * g(e, .0215) * fr; c -= .9 * g(e, .019) * fr # глазницы глубокие
        out += .014 * g(math.hypot(abs(X) - .042, (Y - .058) * 1.5), .022) * fr; out += .013 * g(math.hypot(abs(X) - .064, (Y + .022) * 1.1), .02) * fr # надбровья, скулы
        ck = math.hypot(abs(X) - .058, Y + .068); out -= .024 * g(ck, .027) * fr; c -= .3 * g(ck, .022) * fr
        out += .017 * g(X, .010) * g(Y - .004, .032) * fr; nn = math.hypot((abs(X) - .008) * 1.3, Y + .026); out -= .015 * g(nn, .008) * fr; c -= .8 * g(nn, .008) * fr # от носа осталась кость
        out += .011 * g(math.hypot(X, (Y + .135) * 1.1), .022) * fr
        cr = nz((x * 1.7 + 3, y * 1.7, z), 2.3, 3); k = g(cr, .035); out -= .0055 * k; c -= .35 * k # трещины корки
    out += .004 * nz(d, 4, 3); p += Vector((x, y, z)) * out; p.x *= 1 - .30 * max(0, min(1, (-Y - .04) / .13)); return p, max(.06, c)
def lower(d): return d[1] < -.40 - .10 * d[0] ** 2 and d[2] > -.05
def shell(m, keep, f, mat, nu=72, nv=54, tint=0xffffff):
    V, C = [], []; W = nu + 1
    for j in range(nv + 1):
        t = P * j / nv
        for i in range(W): a = 2 * P * i / nu + P; d = Vector((math.sin(t) * math.sin(a), -math.cos(t), math.sin(t) * math.cos(a))); p, c = f(d); V.append(tuple(p + Vector((0, FY - .1, .02)))); C.append(c)
    F, UV = [], []; uv = lambda q: (min(.98, max(.02, V[q][0] / .215 + .5)), min(.98, max(.02, (V[q][1] - (FY - .1)) / .345 + .5)))
    for j in range(nv):
        for i in range(nu):
            a = 2 * P * (i + .5) / nu + P; t = P * (j + .5) / nv; d = (math.sin(t) * math.sin(a), -math.cos(t), math.sin(t) * math.cos(a))
            if not keep(d): continue
            q = (j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i); F.append(q); UV.append([uv(k) for k in q])
    m.add(V, F, UV, mat, tint=tint, sharp=70, vc=C)
def lady():
    m = M('pol_head', False)
    def skull(d):
        p, c = face(d)
        if lower(d): p = Vector((p.x * .74, p.y * .80, p.z * .52)); c = .10
        return p, c
    shell(m, lambda d: True, skull, 'face'); o = Vector((0, FY - .1, .02))
    for s in (-1, 1): m.ball((.0085, .0085, .006), tuple(o + Vector((s * .038, .022, .066))), 'glow', tint=0xffe9b8, n=10)
    m.ball((.022, .05, .012), tuple(o + Vector((0, -.085, .038))), 'glow', tint=0x3a0c02, n=12)
    for i in range(9): x = -.032 + i * .008; L = m.r.uniform(.008, .017); m.tube([tuple(o + Vector((x, -.062 - x * x * 3, .092 - x * x * 14))), tuple(o + Vector((x + m.r.uniform(-.002, .002), -.062 - L, .092 - x * x * 14)))], lambda t: .0036 - .0022 * t, 'burn', 6, 0xffe8c8)
    # платок: купол с вырезом под лицо, концы на груди
    def scarf(u, v):
        a = (u - .5) * 2 * P; t = v * 2.35; r = 1.0; s = math.sin(t); hood = .055 * g(a, 1.1) * s; q = Vector((math.sin(a) * s * (.124 + .02 * math.sin(a * 11 + t * 3) * .35), math.cos(t) * .195, math.cos(a) * s * .138 + hood)); return q
    V, F, UV = [], [], []; nu, nv = 72, 30
    for j in range(nv + 1):
        for i in range(nu + 1): V.append(tuple(scarf(i / nu, j / nv) + o + Vector((0, .012, -.008))))
    for j in range(nv):
        for i in range(nu):
            a = ((i + .5) / nu - .5) * 2 * P; t = (j + .5) / nv * 2.35; X, Y = math.sin(a) * math.sin(t) * .124, math.cos(t) * .195
            if math.cos(a) > 0 and (X / .076) ** 2 + ((Y + .035) / .150) ** 2 < 1: continue
            q = (j * (nu + 1) + i, (j + 1) * (nu + 1) + i, (j + 1) * (nu + 1) + i + 1, j * (nu + 1) + i + 1); u = lambda k: ((k % (nu + 1)) / nu * 2, 1 - (k // (nu + 1)) / nv * .9); F += [q, tuple(k + len(V) for k in q[::-1])]; UV += [[u(k) for k in q], [u(k) for k in q[::-1]]]
    m.add(V + V, F, UV, 'platok', sharp=80); rim = [tuple(o + Vector((math.sin(b) * .078, -.023 + math.cos(b) * .152, .052 + .062 * (1 - abs(math.sin(b)) ** 2.2 * .75) * (1 if math.cos(b) > -.6 else .75) + .008))) for b in np.linspace(0, 2 * P, 33)[:-1]]; m.tube(rim, lambda t: .011, 'platok', 8, loop=True, warp=.12)
    for s in (-1, 1): m.sheet(lambda u, v, s=s: Vector((s * (.03 + .09 * u * (.7 + v)), FY - .27 - .34 * v + .05 * u, .10 + .05 * v + .015 * math.sin(u * 9))), 8, 10, 'platok', (.5, 1))
    m.sheet(lambda u, v: Vector((math.sin((u - .5) * 3.6) * (.12 + .13 * v), FY - .19 - .30 * v, -math.cos((u - .5) * 3.6) * (.11 + .09 * v) + .012 * math.sin(u * 26) * v)), 30, 8, 'platok', (1.6, 1)) 
    for i in range(84): # венок из колосьев
        a = i / 84 * 2 * P; k = (i % 4) * .010; q = o + Vector((math.sin(a) * (.122 + k * .6), .088 + k + .018 * math.cos(a), math.cos(a) * (.142 + k * .6) + .004)); d = Vector((math.cos(a), m.r.uniform(-.12, .32), -math.sin(a))) + Vector((math.sin(a), 0, math.cos(a))) * m.r.uniform(0, .35); m.tube([tuple(q - d * .05), tuple(q), tuple(q + d * .045), tuple(q + d * .07), tuple(q + d * .095)], lambda t: .0014 + .0040 * g(t - .74, .15), 'straw', 6, (0xf0d890, 0xb89858, 0xfff0b0)[i % 3], warp=.25)
        for w in (-1, 0, 1): e = q + d * .085; m.tube([tuple(e), tuple(e + d * .055 + Vector((.012 * w * math.sin(a), .014 * abs(w) + .006, .012 * w * math.cos(a))))], .0007, 'straw', 3, 0xe8c878, cap=False)
        a = i / 24 * 2 * P; q = o + Vector((math.sin(a) * .128, .098 + .012 * math.sin(i * 2.3), math.cos(a) * .135 + .012)); d = Vector((math.cos(a) * .8 + math.sin(a) * .25, .35 + .3 * math.sin(i * 1.7), -math.sin(a) * .8 + math.cos(a) * .3)); m.tube([tuple(q - d * .05), tuple(q), tuple(q + d * .07), tuple(q + d * .13)], lambda t: .004 + .009 * g(t - .75, .22), 'straw', 6, 0xf0d890)
    m = M('pol_jaw', False); shell(m, lower, lambda d: (face(d)[0] * 1.01, face(d)[1]), 'face'); shell(m, lower, lambda d: (face(d)[0] * .93, .12), 'burn')
    for i in range(8): x = -.028 + i * .008; m.tube([tuple(o + Vector((x, -.074 - x * x * 4, .088 - x * x * 14))), tuple(o + Vector((x, -.074 + m.r.uniform(.006, .013), .088 - x * x * 14)))], lambda t: .0034 - .002 * t, 'burn', 6, 0xffe8c8)
    m = M('pol_neck', False); m.tube([(0, -.07, -.015), (0, .06, 0), (0, .2, .01)], lambda t: .062 - .018 * math.sin(t * P), 'burn', 16, warp=.10); [m.tube([(s * .03, -.05, .04), (s * .018, .08, .036), (s * .034, .18, .02)], .008, 'burn', 6) for s in (-1, 1)]
    def fold(a, y, n=11): return .035 * math.sin(a * n + 1.6 * math.sin(y * 3)) + .022 * nz((math.cos(a) * 1.3, y * 2.2, math.sin(a) * 1.3), 1.6)
    m = M('pol_hips', False); L = 1.24 # подол до земли
    def skirt(u, v): a = u * 2 * P; y = -L * v + .10; w = .135 + .245 * v ** .85; k = min(1, v * 2.2); r = w + fold(a, y) * k * (.6 + v); return Vector((math.sin(a) * r * 1.05, y + (.03 * nz((u * 9, 0, 1), 1) if v > .99 else 0), math.cos(a) * r * .9))
    m.sheet(lambda u, v: skirt(u, v * .76), 96, 20, 'robe', (3, 1.2)); m.sheet(lambda u, v: skirt(u, .76 + .24 * v), 96, 8, 'hem', (3, -1))
    m = M('pol_torso', False)
    def chest(u, v): a = u * 2 * P; y = -.06 + .70 * v; sh = max(0, (v - .72) / .28); w = .135 + .05 * math.sin(min(1, v * 1.25) * P * .6); rx = w * 1.12 + .03 * g(v - .82, .1); rz = w * .78; k = (1 - sh ** 2.2 * .72); f = fold(a, y, 9) * .55 * (1 - sh); return Vector((math.sin(a) * (rx + f) * k, y - .03 * sh * sh, math.cos(a) * (rz + f) * k + .01))
    m.sheet(chest, 72, 26, 'robe', (1.6, .8)); m.ring(.148, .012, (0, -.01, 0), 'rope', n=30, m=6, squash=.75); m.tube([(.04, -.01, .118), (.05, -.2, .14), (.03, -.42, .17)], .009, 'rope', 6)
    m = M('pol_arm', False); m.ball((.07, .065, .062), (0, -.015, 0), 'robe', warp=.08); m.tube([(0, .02, 0), (.005, -.2, .0), (0, -.42, .005), (0, -.48, .005)], lambda t: .066 - .012 * t, 'robe', 16, warp=.16)
    m = M('pol_fore', False); m.tube([(0, .03, 0), (0, -.10, .0), (0, -.24, .01)], lambda t: .055 + .05 * t * t, 'robe', 18, warp=.14, cap=False); m.tube([(0, .0, 0), (0, -.2, 0), (0, -.43, .01)], lambda t: .034 - .012 * t + .006 * g(t - .3, .2), 'burn', 14, warp=.14)
    m = M('pol_hand', False); m.ball((.024, .055, .036), (0, -.05, .004), 'burn', warp=.15, n=16)
    for j in range(5):
        th = j == 4; z = .030 - j * .019 if not th else .036; b0 = Vector((0, -.09 if not th else -.03, z)); ln = [.17, .195, .185, .15, .12][j]; sp = (1.5 - j) * .012 if not th else .06; c = -.03; pts = [b0, b0 + Vector((-c * .3, -ln * .38, sp * .4)), b0 + Vector((c * .3, -ln * .72, sp * .8)), b0 + Vector((c * 1.5, -ln, sp)), b0 + Vector((c * 2.4, -ln * 1.2, sp * 1.1))]
        m.tube([tuple(q) for q in pts], lambda t: .0125 - .0108 * max(0, t - .3) / .7, 'burn', 9, warp=.12); [m.ball(.0128, tuple(pts[k]), 'burn', n=8, warp=.15) for k in (1, 2)]
if __name__ == '__main__':
    house(); openings(); yard(); big(); small(); lady(); only = set(sys.argv[1:]); out = os.environ.get('OUT') or os.path.join(H, '..', 'public', 'things.bin'); save(out, only or None)
