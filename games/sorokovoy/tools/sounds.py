"""Звуки «Сорокового дня». python3 tools/sounds.py -> public/snd/*.ogg и *.m4a. Голоса: tools/voice.py"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from sndkit import *
import sndkit
rr = r; room = lambda x, t=.5, k=.03: rev(x, t, k); hall = lambda x, t=1.3, k=.05: rev(x, t, k)
sn = lambda d, w: np.sin(np.pi * np.clip(T(d) / d, 0, 1)) ** w
# шаги: паркет с половицей, дорожка, камень подъезда, мокрая босая ступня
for i in range(4): t = T(.32); out(f'step{i}', room(bp(N(.32), 60, 380) * np.exp(-t * 30) + .5 * hit([190 + 22 * i, 430, 880], 34, 700, 3200, .32, .3) + .12 * creak(.32, 90 + 20 * i, 140, seed=i)), .6)
for i in range(4): t = T(.3); out(f'rug{i}', room(bp(N(.3), 45, 260 + 40 * i) * np.exp(-t * 26) + .16 * bp(N(.3), 900, 3000) * np.exp(-((t - .07) / .04) ** 2)), .5)
for i in range(4): t = T(.3); out(f'stone{i}', rev(bp(N(.3), 120, 1200) * np.exp(-t * 46) + .3 * bp(N(.3), 2000, 7000) * np.exp(-((t - .04) / .02) ** 2), 1.9, .06), .6)
for i in range(3): t = T(.45); f = 170 + 40 * i; out(f'wet{i}', room(1.1 * bp(N(.45), 80, 900) * np.exp(-t * 24) + .8 * bp(N(.45), 1200, 5200) * np.exp(-((t - .05) / .025) ** 2) + .6 * np.sin(2 * np.pi * f * t * (1 + 2.6 * t)) * np.exp(-((t - .13) / .05) ** 2), .8, .04), .8)
# дом
out('door', hall(mix(1.7, (0, hit([420, 1150, 2300], 40, 900, 6000, .3), .8), (.12, creak(1.0, 85, 190, seed=2), .55), (1.2, hit([70, 145, 260], 14, 60, 700, .5, .9), 1)), 1.2), .85)
link = lambda: hit([rr.uniform(1400, 2600), rr.uniform(3200, 5200)], 30, 2000, 9000, .22, .4)
out('chain', room(mix(1.5, *[(q, link(), rr.uniform(.3, 1)) for q in np.sort(rr.random(26)) * 1.0], (.95, hit([240, 610, 1300], 20, 200, 4000, .4), .9))), .8)
out('nope', room(mix(.4, (0, hit([330, 900], 60, 400, 3000, .15), .8), (.13, hit([300, 860], 60, 400, 3000, .15), .7))), .5)
out('pick', bp(N(.22), 500, 3600) * sn(.22, 2) + .3 * hit([720, 1700], 55, 800, 6000, .22), .45); t = T(.55); out('paper', bp(N(.55), 1800, 9000) * (sn(.55, 1) * (.3 + np.repeat(rr.random(56), 320)[:len(t)] ** 3)), .5)
out('click', hit([1900, 3600], 90, 1500, 8000, .12, .8), .5); t = T(1.6); out('gas', room(mix(1.6, (0, hit([900, 2100], 60, 1000, 6000, .15), .7), (.25, hit([950, 2200], 60, 1000, 6000, .15), .7), (.4, bp(N(1.2), 60, 700) * np.exp(-T(1.2) * 6), 1.6), (.4, bp(N(1.2), 900, 5000) * .25, 1))), .7)
t = T(2.2); out('pour', room(bp(N(2.2), 350, 2600) * sn(2.2, .4) * (.7 + .3 * np.sin(2 * np.pi * 9 * t)) + sum(np.sin(2 * np.pi * (500 + 260 * t) * t + k) * np.exp(-(((t * 7 + k * .3) % 1) / .16) ** 2) * .25 for k in range(3)), .4), .6)
t = T(3.2); f = np.interp(t, [0, .8, 1.6, 3.2], [1500, 2350, 2700, 2740]); ph = np.cumsum(f) / SR; out('whistle', room((np.sin(2 * np.pi * ph) + .3 * np.sin(4 * np.pi * ph) + .5 * bp(N(3.2), 1800, 6000)) * np.clip(t / 1.5, 0, 1) ** 2 * np.clip((3.2 - t) * 3, 0, 1)), .55)
out('sip', room(mix(1.3, (0, breath(.4, 1, 900, 5000), .8), (.55, hit([180, 340], 18, 100, 800, .2), .5), (.8, breath(.45, 0, 300, 2400), .4))), .5)
out('drawer', room(mix(1.1, (0, hit([700, 1800], 55, 800, 6000, .15), .7), (.2, bp(N(.7), 120, 1500) * sn(.7, .6), .8), (.2, creak(.7, 70, 130, seed=5), .4), (.85, hit([150, 330], 24, 100, 1500, .25), .8))), .7); out('put', room(hit([240, 620, 1350], 26, 200, 3500, .4)), .55)
cl = lambda d, s: bp(N(d), 350, 4200) * sn(d, .8) * (.45 + .55 * np.interp(T(d), np.linspace(0, d, 24), rr.random(24))) * s
out('cloth0', cl(.6, 1), .4); out('cloth1', cl(.75, 1), .4); out('sheet', room(mix(1.9, (0, cl(.8, 1), 1), (.75, bp(N(.7), 70, 900) * np.exp(-T(.7) * 7), 1.4), (.85, cl(.8, 1), .5))), .7)
out('crack', room(mix(.8, *[(q, hit([rr.uniform(2200, 5200), rr.uniform(5200, 8200)], 60, 3000, 12000, .12), rr.uniform(.3, 1)) for q in np.sort(rr.random(9)) * .35])), .5)
out('fuse', room(mix(1.4, (0, hit([260, 700, 1500], 30, 300, 5000, .3), 1), (.12, np.sign(np.sin(2 * np.pi * 50 * T(.9))) * bp(N(.9), 1500, 8000) * np.exp(-T(.9) * 6) * .7 + .4 * np.sin(2 * np.pi * 100 * T(.9)) * np.exp(-T(.9) * 3), 1))), .8)
bell = lambda f: modes(4.2, [f, f * 2.01, f * 2.76, f * 5.4], .9, [1, .5, .6, .2]) + .3 * bp(N(4.2), 1500, 5000) * np.exp(-T(4.2) * 60)
out('chime', hall(mix(9.5, (0, creak(.8, 220, 380, seed=8), .15), *[(1 + k * 2.1, bell(196), 1) for k in range(3)]), 2.4, .05), .85)
t = T(6); tk = mix(6.2, *[(k * 1.0, hit([1250 if k % 2 else 980, 2300], 70, 900, 5000, .2, .5) + .5 * hit([190, 410], 40, 100, 900, .2, .3), 1) for k in range(6)]); out('clock', room(tk, .5)[:SR * 6], .5)
wt = mix(4.0, *[(k * .2, hit([3300 if k % 2 else 2700, 5400], 160, 2500, 9000, .08, .6), 1) for k in range(20)]); out('watch', wt[:SR * 4], .4)
for i in range(3): out(f'creak{i}', hall(creak([1.1, .7, 1.4][i], [60, 95, 45][i], [130, 70, 88][i], seed=11 + i), .8, .04), .5)
out('scratch', room(mix(2.2, *[(q, bp(N(.28), 900, 5200) * sn(.28, .7) * (.4 + .6 * np.sign(np.sin(2 * np.pi * 85 * T(.28)))), v) for q, v in ((0, .6), (.32, .8), (.62, 1), (1.4, .7), (1.7, .9))]) , .4), .55); out('knock', room(mix(1.8, *[(q, hit([92, 178, 330], 22, 80, 900, .4, .7), v) for q, v in ((0, .7), (.42, .8), (.84, 1))]), .6), .8)
out('fall', hall(mix(1.8, (0, hit([130, 270, 610], 16, 100, 2500, .5), 1), *[(.04 + q, hit([rr.uniform(2400, 5000), rr.uniform(5000, 9000)], 34, 3000, 12000, .3), rr.uniform(.2, .8)) for q in np.sort(rr.random(22)) * .8])), .9)
out('frame', hall(mix(2.6, (0, hit([300, 800, 1700], 30, 300, 4000, .3), .8), (.2, creak(1.0, 55, 120, seed=21), .7), (.9, bp(N(1.7), 120, 1800) * sn(1.7, .7), .7))), .8); st = T(.35); fb = lambda: bp(N(.35), 60, 420) * np.exp(-st * 28) + .3 * bp(N(.35), 1500, 5000) * np.exp(-((st - .06) / .04) ** 2)
out('steps', hall(mix(3.6, *[(k * .55, fb(), .9 - .1 * k) for k in range(6)], *[(k * .55 + .22, fb(), .45 - .05 * k) for k in range(6)])), .7)
# второй
out('spot', hall(mix(1.8, (0, breath(.55, 1, 400, 4200), .8), (.45, scream(1.0, 210, 430, 160, 4), .8), (.5, growl(1.1, 88, 60, .8, 22), .7)), 1.4), .95); out('held', hall(mix(2.4, (0, growl(1.7, 70, 52, .9, 13), .9), (.7, breath(1.4, 0, 250, 2200), .7)), 1.6), .85)
out('scream', hall(mix(3, (0, scream(2.4, 300, 820, 190, 9), 1), (.1, growl(2.2, 96, 58, .7, 27), .8), (.25, bp(N(1.2), 250, 1500) * sn(1.2, 1), .5)), 1.2), .97)
b = mix(6.4, (0, breath(1.5, 1, 260, 1900), .8), (1.75, breath(1.6, 0, 160, 1200), 1), (3.3, breath(1.4, 1, 260, 2100), .8), (4.95, breath(1.4, 0, 160, 1300), 1)); gur = growl(6.4, 46, 42, .9, 9); out('breath', loop(b + .28 * gur * (.4 + .6 * np.abs(bp(b, .1, 3)) / np.abs(bp(b, .1, 3)).max()), 6), .8)
drop = lambda f: np.sin(2 * np.pi * f * T(.16) * (1 + 3 * T(.16))) * np.exp(-T(.16) * 32); out('drip', hall(mix(5, *[(q, drop(rr.uniform(700, 1700)), rr.uniform(.4, 1)) for q in (.2, .9, 1.3, 2.2, 2.9, 3.05, 4.0)]), .5, .03)[:SR * 5], .5)
# фон
t = T(8.5); out('fridge', loop((np.sin(2 * np.pi * 50 * t) + .6 * np.sin(2 * np.pi * 100 * t + .4) + .25 * np.sin(2 * np.pi * 150 * t)) * (1 + .1 * np.sin(2 * np.pi * .9 * t)) + .5 * bp(N(8.5), 60, 500), 8), .5)
w = N(13); a = np.interp(T(13), np.linspace(0, 13, 14), rr.uniform(.3, 1, 14)); out('wind', loop(bp(w, 90, 420) * a + .5 * bp(w, 420, 900) * a ** 3 + .1 * bp(w, 2000, 6000) * a ** 2, 12), .6); out('boil', loop(bp(N(4.5), 150, 1100) * (.6 + .4 * np.interp(T(4.5), np.linspace(0, 4.5, 90), rr.random(90))) + .4 * bp(N(4.5), 2500, 7000), 4), .5)
t = T(8.6); out('dawn', loop(sum(np.sin(2 * np.pi * f * t + i) * (.6 + .4 * np.sin(2 * np.pi * t * (.11 + .03 * i))) / (i + 1) for i, f in enumerate((110, 165, 220.5, 330))) + .3 * bp(N(8.6), 200, 900), 8), .4)
# знаки
t = T(4.2); out('low', hall(sum(np.sin(2 * np.pi * f * t * (1 - .012 * t)) for f in (41, 43.3, 61.7)) * np.clip(t * 4, 0, 1) * np.exp(-t * .8) + .3 * bp(N(4.2), 40, 160) * np.exp(-t), 1.6), .8); out('turned', hall(mix(1.9, (0, creak(.9, 48, 70, seed=31), .6), (.2, breath(1.2, 1, 180, 1100), .7)), 1.5), .6); out('cold', hall(mix(3, (0, breath(1.2, 1, 500, 6000), 1), (.9, bp(N(2), 2500, 9000) * np.exp(-T(2) * 2), .5), (0, np.sin(2 * np.pi * 52 * T(3)) * np.exp(-T(3) * .9), .8)), 1.8), .8)
trill = lambda d: (np.sin(2 * np.pi * 1330 * T(d)) + np.sin(2 * np.pi * 1670 * T(d)) + .5 * np.sin(2 * np.pi * 2900 * T(d))) * (np.sin(2 * np.pi * 21 * T(d)) > -.2) * np.clip((d - T(d)) * 12, 0, 1); out('ring', hall(mix(3.3, (0, trill(1.0), 1), (1.9, trill(1.0), 1)), .7), .7); out('beep', mix(.8, (0, hit([300, 700], 50, 300, 3000, .15), .7), (.25, np.sin(2 * np.pi * 980 * T(.42)) * np.minimum(1, (.42 - T(.42)) * 40), .5)), .5)
out('ice', hall(mix(3.4, (0, hit([88, 190, 420], 9, 90, 1800, 1.2, 1), 1), *[(q, hit([rr.uniform(600, 1800), rr.uniform(1800, 5200)], 26, 1200, 9000, .4), rr.uniform(.2, .9)) for q in np.sort(rr.random(30)) * 2.2], (.6, creak(1.6, 40, 25, seed=41), .5)), 2.4, .07), .95); out('six', hall(mix(4.5, *[(k * .28, bell(392 * 2 ** (k / 12)), .5) for k in range(6)], (0, sum(np.sin(2 * np.pi * f * T(4.4)) for f in (55, 58.3, 82.4)) * np.clip(T(4.4), 0, 1), .5)), 2), .9); out('heart', heart(), .85)
save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/snd'))
