"""Все звуки «Нутра», кроме голоса. python3 tools/sounds.py -> public/snd/*.ogg и *.m4a"""
import os, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'snd'); os.makedirs(O, exist_ok=True); SR = 32000; r = np.random.default_rng(9); JOBS = []
def T(d): return np.arange(int(SR * d)) / SR
def bp(x, lo, hi, o=4):
    n = len(x); F = np.fft.rfft(x); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1); return np.fft.irfft(F / np.sqrt(1 + (lo / f) ** (2 * o)) / np.sqrt(1 + (f / hi) ** (2 * o)), n)
def N(d): return r.standard_normal(int(SR * d))
def rev(x, t=1.2, k=.05, tail=None): m = int(SR * (tail or t)); ir = r.standard_normal(m) * np.exp(-np.arange(m) / SR * 5 / t) * k; ir[0] = 1; n = len(x) + m; return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
def mix(d, *p):
    y = np.zeros(int(SR * d))
    for at, x, v in p: i = int(at * SR); e = min(len(y), i + len(x)); y[i:e] += x[:e - i] * v
    return y
def nrm(x, v=.9): return x / np.abs(x).max() * v
def out(n, x, v=.9, q=3): JOBS.append((n, nrm(x, v), q))
def modes(d, fs, dec, amp=None): t = T(d); return sum((amp[i] if amp else 1 / (i + 1)) * np.sin(2 * np.pi * f * t + i) * np.exp(-t * dec * (1 + i * .5)) for i, f in enumerate(fs))
def loop(x, d): n = int(SR * d); m = len(x) - n; w = np.linspace(0, 1, m); y = x[:n].copy(); y[:m] = y[:m] * np.sqrt(w) + x[n:n + m] * np.sqrt(1 - w); return y
def creak(d, f0, f1, rough=1.0, seed=0):
    q = np.random.default_rng(seed); t = T(d); f = np.interp(t, np.linspace(0, d, 9), np.linspace(f0, f1, 9) * q.uniform(.72, 1.35, 9)); ph = np.cumsum(f) / SR; p = np.maximum(0, 1 - (ph % 1) * 9) * (1 - .5 * q.random(int(ph[-1]) + 2)[ph.astype(int)]); y = sum(bp(p, c * .93, c * 1.07, 2) * a for c, a in ((430, 1), (910, .8), (1650, .5), (2700, .25))); return nrm(y) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5 * rough
def hit(fs, dec, nlo, nhi, d=.6, k=.6): t = T(d); return modes(d, fs, dec) + k * bp(N(d), nlo, nhi) * np.exp(-t * 45)
def glot(f, breath=.05): ph = np.cumsum(f) / SR; q = ph % 1; return np.where(q < .6, np.sin(np.pi * q / .6) ** 2, 0) - .32 + breath * r.standard_normal(len(f))
def tract(x, fm): return sum(bp(x, f - w, f + w, 2) * a for f, w, a in fm)
def breath(d, up, lo, hi): t = T(d) / d; e = np.sin(np.pi * t ** (.7 if up else 1.2)) ** 1.5; return bp(N(d), lo, hi) * e
MM = ((270, 60, 1), (1000, 120, .10), (2200, 200, .04)); AA = ((640, 90, 1), (1080, 110, .6), (2500, 200, .22)); UU = ((330, 60, 1), (760, 90, .3), (2300, 200, .05))
cave = lambda x, t=2.2, k=.07: rev(x, t, k)
for i in range(4): t = T(.3); out(f'rock{i}', cave(bp(N(.3), 90, 900 + 200 * i) * np.exp(-t * 30) + .35 * bp(N(.3), 1500, 6000) * np.exp(-((t - .05) / .03) ** 2) * r.random(), 1.2, .03), .7)
for i in range(3): t = T(.5); out(f'wet{i}', cave(sum(np.sin(2 * np.pi * f0 * t * (1 + 1.4 * t)) * np.exp(-((t - a) / .05) ** 2) for f0, a in zip(r.uniform(260, 900, 7), r.uniform(.04, .3, 7))) + .9 * bp(N(.5), 400, 3800) * np.exp(-t * 11), 1.6, .04), .7)
for i in range(3): out(f'bone{i}', cave(mix(.4, *[(q, hit([r.uniform(700, 1500), r.uniform(1700, 3000)], 55, 900, 6000, .15, .5), r.uniform(.3, 1)) for q in np.sort(r.random(5)) * .2]), 1.4, .04), .7)
for i in range(3): t = T(.35); out(f'foot{i}', cave(bp(N(.35), 50, 420) * np.exp(-t * 24) + .5 * bp(N(.35), 600, 2600) * np.exp(-((t - .10) / .05) ** 2) + .25 * hit([1300 + 200 * i, 2700], 80, 2000, 7000, .35, .2), 1.4, .05), .8)
def click(f0): t = T(.05); return (np.sin(2 * np.pi * f0 * t * (1 - 3 * t)) + .5 * np.sin(2 * np.pi * f0 * 2.3 * t)) * np.exp(-t * 130) + .5 * bp(N(.05), 1500, 7000) * np.exp(-t * 300)
for i, (pat, f0) in enumerate((((0, .11, .19), 1500), ((0, .07, .14, .21, .27), 1750), ((0, .23), 1250))): out(f'click{i}', cave(mix(.6, *[(q, click(f0 * r.uniform(.92, 1.08)), r.uniform(.7, 1)) for q in pat]), 2.4, .09), .85)
def growl(d, f0, f1, br=.5, rasp=34): t = T(d); w = bp(N(d), 2, 16); w /= np.abs(w).max(); f = np.linspace(f0, f1, len(t)) * (1 + .12 * w); x = glot(f, br) + .8 * glot(f * .5, br); x *= .5 + .5 * np.abs(np.sin(2 * np.pi * rasp * t + 3 * w)); return nrm(tract(x, ((420, 110, 1), (900, 170, .7), (2300, 300, .35)))) * np.minimum(1, t * 20) * np.minimum(1, (d - t) * 6)
out('alert', cave(mix(1.3, (0, breath(.6, 1, 500, 3800), .7), (.5, growl(.7, 105, 90, .8, 26), .8)), 2)); out('away', cave(growl(1.1, 78, 58, .7, 19), 1.8), .7); out('stir', cave(mix(3, (0, growl(1.4, 70, 60, .9, 14), .7), (1.1, growl(1.5, 92, 66, .9, 17), .8)), 2.4), .7)
def scream(d, a, b, c, drive=6): t = T(d); w = bp(N(d), 3, 34); w /= np.abs(w).max(); f = np.interp(t, [0, .1 * d, .35 * d, .75 * d, d], [a, b, b * 1.08, b * .9, c]) * (1 + .11 * w); x = nrm(tract(glot(f, .4), ((950, 220, 1), (1700, 280, .9), (3300, 420, .8)))); y = nrm(tract(glot(f * .5, .3), AA)) * (1 + np.sign(np.sin(2 * np.pi * 71 * t))) / 2; return np.tanh(drive * x + 4 * y) * np.minimum(1, t * 50) * np.minimum(1, (d - t) * 5) + .25 * bp(N(d), 1500, 7000) * np.exp(-t * 2)
out('hunt', cave(scream(1.5, 260, 610, 220), 2.6, .09), .95); out('scream', cave(scream(2.3, 340, 930, 280, 9), 1.2, .05), .97)
sn = lambda n, v=1: mix(n * .26 + .5, *[(q * .26 + r.uniform(0, .04), breath(.17, 1, 900 + 150 * (q % 2), 4600), v * r.uniform(.6, 1)) for q in range(n)]); out('sniff', rev(mix(4.4, (0, sn(4), 1), (1.6, sn(3), .9), (2.7, breath(1.3, 0, 200, 1500), .8), (3.0, growl(1.0, 64, 52, .8, 15), .35)), .4), .85)
for n, a in (('pump0', 0), ('pump1', 1)): out(n, rev(mix(.34, (0, bp(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(90, 210, int(SR * .3))) / SR)), 200, 3500) * np.sin(np.pi * T(.3) / .3), .7), (.02 + .03 * a, hit([900 + 90 * a, 2300], 60, 1200, 7000, .2), .6)), .3), .6)
out('crank', cave(rev(mix(.9, *[(q * .11, hit([330 + 50 * (q % 2), 980, 1730], 26, 250, 5000, .4, .8), .8) for q in range(7)], (0, creak(.85, 60, 130, seed=3), .7)), .8), 3, .1), .97)
out('pick', bp(N(.25), 400, 3500) * np.sin(np.pi * T(.25) / .25) ** 2 + .3 * hit([620, 1400], 50, 700, 5000, .25), .5); out('drop', cave(hit([300, 710, 1500], 32, 200, 4000, .5), 1.4), .6); out('put', cave(mix(.9, (0, hit([260, 640, 1300], 22, 200, 4000, .6), 1), (.3, hit([420, 1100, 2300], 40, 600, 6000, .4), .8)), 2), .85)
out('paper', bp(N(.6), 1200, 9000) * np.repeat(r.random(61) ** 2, SR // 100)[:int(SR * .6)], .4); out('clay', rev(mix(1.6, *[(q * .3, bp(N(.3), 200, 1500) * np.sin(np.pi * T(.3) / .3) ** 2 * (1 + np.sin(2 * np.pi * 23 * T(.3))), 1) for q in range(4)]), .4), .5); out('bandage', bp(N(.9), 700, 6000) * np.abs(np.sin(2 * np.pi * 2.2 * T(.9))) ** 2, .4); out('nope', cave(hit([260, 520, 1300], 40, 300, 3000, .3), .8), .5)
out('stone', cave(mix(.9, (0, hit([820, 1900, 3100], 45, 700, 8000, .3, .9), 1), (.19, hit([900, 2100], 55, 800, 8000, .2, .8), .6), (.32, hit([980, 2300], 60, 900, 8000, .2, .7), .4), (.41, hit([1050, 2500], 70, 900, 8000, .2, .6), .25)), 2.6, .1), .85); out('throw', bp(N(.3), 300, 1600) * np.sin(np.pi * T(.3) / .3) ** 3, .3)
out('hold', breath(.6, 1, 700, 3800), .5); out('gasp', mix(1.6, (0, breath(.5, 0, 400, 3000), 1), (.55, breath(.5, 1, 700, 4200), 1), (1.1, breath(.45, 0, 400, 2600), .7)), .85); out('mybreath', mix(3, (0, breath(1.1, 1, 700, 3200), .7), (1.4, breath(1.3, 0, 400, 2100), 1)), .4)
hb = modes(.4, [46, 71], 13); out('heart', mix(.75, (0, hb, 1), (.22, hb, .65)), .95)
for i in range(3): t = T(.2); f0 = r.uniform(900, 1900); out(f'drip{i}', cave(np.sin(2 * np.pi * f0 * t * (1 + 2.2 * t)) * np.exp(-t * 34), 2.8, .11), .5)
out('radio', mix(1.0, (0, bp(N(.12), 700, 3000), 1), (.12, bp(N(.8), 900, 2600) * (.35 + .3 * np.sign(np.sin(2 * np.pi * 9 * T(.8)))), .6), (.94, hit([1200], 80, 900, 3000, .06), 1)), .45); out('fuse', bp(N(3), 1800, 9000) * (.6 + .4 * np.repeat(r.random(301), SR // 100)[:SR * 3]), .5)
t = T(5); out('boom', np.tanh(3 * (nrm(bp(N(5), 20, 120)) * np.exp(-t * .9) * 1.4 + nrm(bp(N(5), 100, 1400)) * np.exp(-t * 2.4) + .5 * nrm(bp(N(5), 300, 4000)) * (r.random(len(t)) > .995) * np.exp(-t * .5))), .97); out('dive', cave(bp(N(2.4), 150, 2500) * np.exp(-T(2.4) * 2.4) + .5 * sum(np.sin(2 * np.pi * f0 * T(2.4) * (1 + .5 * T(2.4))) * np.exp(-((T(2.4) - a) / .1) ** 2) for f0, a in zip(r.uniform(150, 600, 14), r.uniform(.3, 2, 14))), 1.4), .8)
t = T(1.6); out('sting', cave(sum(np.sin(2 * np.pi * f0 * t * (1 + .006 * np.sin(2 * np.pi * 7 * t + f0))) for f0 in (311, 329, 349, 932, 988)) * np.exp(-t * 2.2) * np.minimum(1, t * 40) + 2 * bp(N(1.6), 40, 240) * np.exp(-t * 3), 1.8), .8)
# фон по кругу
d = 24; t = T(d + 3); slow = lambda: 1 + .6 * nrm(bp(N(d + 3), .02, .2)); k = lambda f0: sum(np.sin(2 * np.pi * f0 * h * t + 3 * np.sin(2 * np.pi * .04 * h * t)) / h ** 1.7 for h in range(1, 6)); out('cave', loop(1.0 * k(32.7) * slow() + .6 * k(34.9) * slow() + .28 * k(49.4) * slow() + 1.3 * nrm(bp(N(d + 3), 60, 210)) * slow() + .28 * nrm(bp(N(d + 3), 480, 560, 6)) * slow() ** 3, d), .7)
d = 8; cr = (r.random(int(SR * (d + 1))) > .9996) * r.uniform(.3, 1, int(SR * (d + 1))); out('fire', loop(1.2 * nrm(bp(N(d + 1), 60, 380)) * (1 + .4 * nrm(bp(N(d + 1), 2, 9))) + 1.5 * nrm(bp(cr, 900, 6000)), d), .6); out('lake', loop(sum(nrm(bp(N(d + 1), 220 * q, 330 * q)) * (1 + .8 * nrm(bp(N(d + 1), .4, 2))) / q for q in (1, 2, 4)), d), .4)
d = 12; t = T(d + 1.5); pulse = np.maximum(0, np.sin(2 * np.pi * 2.9 * t)) ** 5; ch = sum(np.sign(np.sin(2 * np.pi * f0 * t + np.sin(2 * np.pi * 6 * t + f0))) for f0 in (55, 58.3, 82.4, 87.3, 174.6, 185)); drum = nrm(bp(pulse * N(d + 1.5), 45, 170)); out('chase', loop(.7 * nrm(bp(ch, 50, 1100)) * (.4 + .5 * pulse) + 1.4 * drum + .3 * nrm(bp(N(d + 1.5), 2500, 7000)) * np.roll(pulse, 2600) ** 2, d), .85)
def enc(j):
    n, x, q = j; assert np.isfinite(x).all(), n
    for a in (['-c:a', 'libvorbis', '-q:a', str(q), f'{O}/{n}.ogg'], ['-c:a', 'aac', '-b:a', '80k', f'{O}/{n}.m4a']): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *a], input=x.astype('f4').tobytes(), check=True)
with ThreadPoolExecutor(6) as p: list(p.map(enc, JOBS))
print(len(JOBS), 'звуков:', ' '.join(j[0] for j in JOBS))
