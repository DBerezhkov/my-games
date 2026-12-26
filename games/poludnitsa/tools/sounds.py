"""Звуки "Полудницы" -> public/snd: python3 tools/sounds.py. Днём тихо и сухо, поэтому почти без эха"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../tools')
from sndkit import *
sm = lambda t, a, b: np.minimum(1, t / a) * np.minimum(1, (t[-1] + 1e-4 - t) / b)
def grains(d, n, lo, hi, dec=300, seed=1, f=None): # россыпь щелчков
    q = np.random.default_rng(seed); y = np.zeros(int(SR * d)); L = int(SR * .04); e = np.exp(-np.arange(L) / SR * dec)
    for at in (f(q, n) if f else q.random(n)) * (d - .05): i = int(at * SR); y[i:i + L] += q.standard_normal(L) * e * q.uniform(.2, 1)
    return bp(y, lo, hi)
# шаги: сухая земля, доски, рожь, трава
for i in range(3): t = T(.3); out(f'earth{i}', bp(N(.3), 60, 260) * np.exp(-t * 26) + .3 * grains(.3, 26, 700, 4000, 260, i), .55)
for i in range(4): t = T(.35); out(f'wood{i}', hit([82 + 7 * i, 173 + 9 * i, 330], 20, 200, 1200, .35, .5) + (.25 * np.pad(creak(.25, 240 + 30 * i, 310, 1, i), (0, len(t) - int(SR * .25))) if i % 2 else 0), .6)
for i in range(4): t = T(.45); out(f'rye{i}', bp(N(.45), 1400, 8000) * np.sin(np.pi * t / .45) ** 1.5 + .7 * grains(.45, 40, 1800, 9000, 380, 10 + i) + .3 * bp(N(.45), 80, 240) * np.exp(-t * 18), .5)
for i in range(4): t = T(.32); out(f'grass{i}', .7 * bp(N(.32), 900, 5200) * np.sin(np.pi * t / .32) ** 2 + .5 * grains(.32, 16, 1500, 7000, 420, 20 + i) + .7 * bp(N(.32), 60, 210) * np.exp(-t * 24), .45)
# она: полотно волочится по сухой траве, точит серп, рвёт доски
t = T(.8); out('robe', bp(N(.8), 500, 3800) * np.sin(np.pi * t / .8) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 9 * t)) + .3 * grains(.8, 24, 2000, 8000, 400, 31), .6)
def ring(d, f, dec): return modes(d, [f, f * 1.51, f * 2.37, f * 3.62, f * 5.1], dec, [1, .7, .6, .4, .3])
def whet(f0, seed): t = T(.75); f = np.linspace(f0, f0 * 1.7, len(t)); return (bp(N(.75), 2200, 9500) * .7 + .6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + bp(N(.75), 20, 120) * 4)) * sm(t, .12, .3) + .25 * ring(.75, 2100, 6)
out('whet', rev(mix(2.4, (0, whet(1800, 1), 1), (.95, whet(2000, 2), .8)), .7, .02), .7)
out('tear', mix(1.1, (0, creak(.8, 90, 210, 1, 3), .9), (.0, grains(.9, 90, 900, 7000, 200, 41), .8), (.62, hit([140, 260, 510], 16, 400, 4000, .45), .8)), .95)
out('crack', rev(mix(1.6, (0, hit([95, 190, 420, 830], 11, 300, 6000, .7, 1.4), 1), (.08, grains(.6, 120, 700, 8000, 220, 42, lambda q, n: q.random(n) ** 2), .8), (.55, hit([170, 390], 16, 400, 3000, .4), .5), (.78, hit([210, 460], 19, 400, 3000, .3), .3)), .7, .03), .98)
t = T(1.3); out('hiss', bp(N(1.3), 2400, 9500) * sm(t, .05, .9) * (1 + .5 * np.sin(2 * np.pi * 23 * t)) + .5 * np.pad(growl(.9, 190, 120, .9, 47), (0, len(t) - int(SR * .9))), .85)
out('hunt', rev(mix(2.0, (0, scream(1.2, 300, 920, 380, 4), .8), (0, bp(N(1.8), 1800, 9000) * sm(T(1.8), .3, 1.0), .7), (0, ring(1.8, 1480, 3), .4)), .9, .03), .9)
t = T(.6); out('slash', mix(.9, (0, bp(N(.35), 2500, 11000) * np.sin(np.pi * T(.35) / .35) ** 3, 1), (.12, ring(.7, 2900, 7), .7), (.16, grains(.4, 90, 800, 5000, 200, 5), .9)), .9)
out('scream', mix(3.0, (0, scream(2.6, 420, 1250, 500, 8), 1), (0, scream(2.3, 210, 640, 250, 6), .7), (0, bp(N(2.8), 1200, 9000) * sm(T(2.8), .04, 1.6), .7), (0, modes(1.2, [41, 58, 83], 4), .9)), .98)
out('sting', rev(mix(3.4, (0, modes(3, [58, 61.5, 87, 117], 1.3), .9), (0, ring(3, 1130, 1.6) * (1 + .4 * np.sin(2 * np.pi * 6 * T(3))), .35), (0, bp(N(2.6), 300, 1800) * sm(T(2.6), .02, 2.3), .4)), 1.4, .04), .9)
t = T(6.5); b = sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t * k) for i, (f, a, k) in enumerate(((131, .8, .55), (262, 1, .7), (311, .6, .9), (393, .5, 1.1), (524, .55, 1.5), (697, .35, 2.2), (1050, .2, 3.5)))); out('bell', rev(b * (1 + .15 * np.sin(2 * np.pi * 1.7 * t)) + .3 * bp(N(6.5), 900, 5000) * np.exp(-t * 40), 2.6, .04), .85)
# руки и вещи
out('nailed', rev(mix(1.5, *[(x, hit([310, 720, 1650, 2900], 24, 900, 7000, .3, .8), v) for x, v in ((0, .7), (.34, .85), (.72, 1))]), .5, .03), .85)
out('hammer', mix(2.0, *[(x, hit([290 + 14 * i, 690, 1550], 26, 900, 7000, .3, .8), .7 + .07 * i) for i, x in enumerate((.1, .52, .95, 1.4, 1.75))]), .8)
out('pry', mix(2.2, (0, creak(1.3, 160, 420, 1, 8), .8), (1.05, creak(.7, 330, 720, 1, 9), .8), (1.75, hit([120, 260, 540], 14, 300, 4000, .4, 1), 1)), .85)
out('hatch', rev(mix(1.7, (0, creak(.9, 110, 230, 1, 12), .8), (.95, hit([62, 118, 240], 9, 90, 900, .7, .8), 1)), .8, .05), .85); out('door', mix(1.3, (0, creak(.95, 190, 380, 1, 14), .7), (.9, hit([88, 190, 350], 15, 150, 1500, .4), .9)), .8)
t = T(1.5); g = sum(np.pad(modes(.22, [230 + 60 * (i % 2), 420], 17), (int(SR * (.15 + i * .36)), 0))[:len(t)] if False else mix(1.5, (.15 + i * .36, modes(.22, [230 + 60 * (i % 2), 420], 17), 1)) for i in range(4)); out('drink', g + .1 * bp(N(1.5), 500, 3000) * sm(t, .2, .5), .6)
t = T(1.8); q = np.random.default_rng(4); bub = mix(1.8, *[(q.uniform(0, 1.6), modes(.12, [q.uniform(380, 1300)], 30), q.uniform(.2, 1)) for _ in range(70)]); out('water', bp(N(1.8), 500, 5500) * sm(t, .2, .5) * .5 + bub * .5, .65)
out('zinc', rev(ring(1.1, 620, 6) + .4 * mix(1.1, (.18, ring(.8, 690, 8), .7)), .5, .03), .6); out('keys', mix(.9, *[(x, ring(.4, 3300 + 500 * i, 14), .8) for i, x in enumerate((0, .07, .16, .31, .42))]), .5); out('glint', ring(1.4, 2650, 3.5) * np.minimum(1, T(1.4) * 40) + .5 * mix(1.4, (.1, ring(1.2, 3970, 4), 1)), .42)
t = T(.55); out('umbrella', mix(.7, (0, bp(N(.35), 300, 2600) * np.sin(np.pi * T(.35) / .35), .7), (.27, hit([210, 480, 1300], 22, 500, 5000, .3, 1.2), 1)), .65); t = T(.6); out('paper', bp(N(.6), 1200, 9000) * (np.abs(bp(N(.6), 4, 22)) ** 1.5 * 60 + .1) * np.sin(np.pi * t / .6), .4)
out('pick', mix(.35, (0, hit([260, 610], 26, 500, 4500, .25, .8), 1), (.09, grains(.2, 14, 900, 5000, 300, 3), .5)), .5); out('nope', hit([150, 220], 28, 200, 900, .2, .3), .4); out('rummage', mix(1.4, (0, grains(1.3, 70, 500, 4500, 140, 51), 1), (.3, hit([180, 390], 18, 300, 2500, .3), .5), (.85, hit([240, 510], 20, 300, 2500, .3), .4)), .55)
t = T(3.2); sp = 14 + 16 * np.clip((t - 1.4) / .8, 0, 1); en = np.maximum(0, np.sin(2 * np.pi * np.cumsum(sp) / SR)) ** 5; out('cord', mix(2.9, *[(x, bp(N(.5), 300, 2400) * np.sin(np.pi * T(.5) / .5) * (1 + np.sin(2 * np.pi * 26 * T(.5))), .8) for x in (.1, 1.0, 2.0)]), .6); out('start', bp(en * N(3.2), 60, 1900) * np.clip((t - .3) * 2, 0, 1) + .8 * bp(en, 25, 400), .8)
out('burn', rev(mix(3.4, (0, bp(N(3.3), 90, 700) * sm(T(3.3), .8, 1.4), .9), (.2, grains(3.0, 120, 900, 7000, 260, 61), .9)), .4, .02), .7); t = T(1.5); out('reap', mix(1.5, (0, bp(N(.8), 1500, 9000) * np.sin(np.pi * T(.8) / .8) ** 2, .7), (.3, grains(.9, 140, 1200, 8000, 300, 62), 1), (.55, ring(.9, 2500, 6), .35), (.6, scream(.8, 700, 820, 420, 2), .16)), .8)
t = T(4.5); sp = np.interp(t, [0, 1.1, 1.2, 1.8, 4.5], [11, 11, 26, 46, 33]); ph = np.cumsum(sp) / SR; en = np.maximum(0, np.sin(2 * np.pi * ph)) ** 3; out('car', bp(en, 25, 500) + .35 * bp(en * N(4.5), 100, 2200) * np.interp(t, [0, 1.2, 4.5], [.6, 1, .6]), .85); t = T(1.7); hn = (np.sign(np.sin(2 * np.pi * 392 * t)) + np.sign(np.sin(2 * np.pi * 494 * t))) * (((t > .02) & (t < .35)) | ((t > .55) & (t < 1.5))); out('horn', rev(bp(bp(hn, 300, 2600), 300, 2600), 1.6, .03), .75)
out('heart', heart(), .9); out('roof', rev(creak(.7, 260, 210, .8, 71) * .5 + np.pad(hit([420, 910], 30, 600, 3000, .2), (0, int(SR * .7) - int(SR * .2))), .5, .04), .35); t = T(1.6); out('scrape', bp(N(1.6), 700, 4200) * sm(t, .3, .5) * (.4 + np.abs(bp(N(1.6), 5, 30)) * 12) + .3 * creak(1.6, 420, 610, 1, 72), .6)
t = T(3.2); out('gust', (bp(N(3.2), 180, 900) + .7 * bp(N(3.2), 1500, 6000)) * np.sin(np.pi * (t / 3.2) ** .7) ** 2, .7); t = T(2.4); out('oven', bp(N(2.4), 120, 1300) * sm(t, .15, 2.0) + .3 * np.sin(2 * np.pi * 2300 * t) * sm(t, .5, 1.6) * .4, .55)
# петли
def cricket(d, f, rate, on, seed): # стрекот пачками по три щелчка
    q = np.random.default_rng(seed); t = T(d); y = np.zeros(len(t)); at = q.random() * rate
    while at < d - .12:
        for k in range(on):
            i = int((at + k * .017) * SR); n = int(.012 * SR); e = np.sin(np.pi * np.arange(n) / n) ** 2; y[i:i + n] += (np.sin(2 * np.pi * f * np.arange(n) / SR + q.random() * 6) + .35 * q.standard_normal(n)) * e * q.uniform(.7, 1)
        at += rate * q.uniform(.85, 1.18)
    return y
D = 9.0; out('crickets', loop(sum(cricket(D + 1, f, rt, n, i) * v for i, (f, rt, n, v) in enumerate(((4300, .21, 4, .9), (4700, .17, 3, .55), (5200, .26, 5, .5), (3900, .4, 6, .35), (5700, .13, 2, .3), (4450, .23, 4, .3)))) + .05 * bp(N(D + 1), 3500, 9000), D), .5)
t = T(10); out('breeze', loop(bp(N(10), 200, 1600) * (.55 + .45 * np.sin(2 * np.pi * t / 4.5)) + .5 * bp(N(10), 2500, 7500) * (.5 + .5 * np.sin(2 * np.pi * t / 3 + 1)), 9), .5); t = T(4); out('rustle', loop(bp(N(4), 1500, 8500) * (.4 + np.abs(bp(N(4), 2, 9)) * 25) + .7 * grains(4, 380, 1800, 9000, 380, 81), 3.4), .55)
t = T(9); out('zenith', loop(sum(a * np.sin(2 * np.pi * f * t) * (1 + .5 * np.sin(2 * np.pi * m * t / 8)) for f, a, m in ((2125, .5, 3), (2131, .5, 5), (3187.5, .25, 2), (110, .5, 1), (111.5, .5, 1))) + .3 * bp(N(9), 1800, 2500), 8), .42); t = T(7); out('drone', loop((np.sin(2 * np.pi * 72 * t) + .8 * np.sin(2 * np.pi * 76.5 * t) + .5 * np.sin(2 * np.pi * 144.5 * t)) * .5 + .5 * bp(N(7), 900, 3200) * (.6 + .4 * np.sin(2 * np.pi * t * 5.5)), 6), .7)
t = T(4); en = np.maximum(0, np.sin(2 * np.pi * 30 * t)) ** 5; out('motor', loop(bp(en, 25, 420) + .8 * bp(en * N(4), 80, 2100), 3), .7); t = T(8); fl = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + .05 * bp(N(8), .5, 4) / .02 * .02)) / SR) * np.maximum(0, np.sin(2 * np.pi * t / p + i)) ** 3 for i, (f, p) in enumerate(((188, 7), (223, 3.5)))); out('flies', loop(bp(np.sign(fl) * np.abs(fl), 150, 1800), 7), .4); t = T(8); q = np.random.default_rng(5); out('cellar', loop(bp(N(8), 40, 170) * .8 + mix(8, *[(x, modes(.4, [q.uniform(700, 1100)], 22), .12) for x in (1.1, 3.9, 6.2)]), 7), .5)
save(os.path.join(H, '..', 'public', 'snd'))
