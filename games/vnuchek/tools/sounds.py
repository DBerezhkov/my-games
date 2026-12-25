"""Все звуки, кроме голоса. python3 tools/sounds.py -> public/snd/*.ogg"""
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
# шаги
for i in range(4): t = T(.28); out(f'step{i}', bp(N(.28), 60, 420 + 90 * i) * np.exp(-t * 32) + .8 * modes(.28, [78 + 9 * i, 131, 212], 26) + .10 * bp(N(.28), 900, 3000) * np.exp(-t * 60), .7)
for i in range(4): # снег хрустит
    t = T(.34); g = np.repeat(r.random(int(.34 * 240) + 1) ** 3, SR // 240)[:len(t)]; g = np.pad(g, (0, len(t) - len(g))); out(f'snow{i}', bp(N(.34), 700, 5200) * g * np.sin(np.pi * np.clip(t / .3, 0, 1)) ** .7, .6)
for i in range(3): t = T(.5); out(f'gstep{i}', rev(bp(N(.5), 40, 260) * np.exp(-t * 20) + 1.3 * modes(.5, [52 + 5 * i, 88, 140], 15) + np.roll(.25 * bp(N(.5), 500, 1900) * np.exp(-((t - .15) / .07) ** 2), 0), .5, .04), .95) # тяжёлый шаг с шарканьем
def creak(d, f0, f1, rough=1.0, seed=0):
    q = np.random.default_rng(seed); t = T(d); f = np.interp(t, np.linspace(0, d, 9), np.linspace(f0, f1, 9) * q.uniform(.72, 1.35, 9)); ph = np.cumsum(f) / SR; p = np.maximum(0, 1 - (ph % 1) * 9) * (1 - .5 * q.random(int(ph[-1]) + 2)[ph.astype(int)]); y = sum(bp(p, c * .93, c * 1.07, 2) * a for c, a in ((430, 1), (910, .8), (1650, .5), (2700, .25))); return nrm(y) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5 * rough
out('door0', rev(mix(1.5, (0, creak(1.2, 24, 62, seed=1), .8), (1.15, modes(.3, [92, 170, 310], 18), .6)), .7)); out('door1', rev(mix(1.5, (0, creak(1.1, 58, 22, seed=2), .8), (1.05, modes(.4, [80, 150, 260], 14), .9)), .7)); out('doorsoft', rev(creak(1.4, 18, 30, seed=3), .5), .35)
out('board', rev(creak(.7, 40, 95, seed=4), .6), .9); out('ward', rev(mix(1.1, (0, creak(.7, 70, 40, seed=5), .7), (.7, modes(.3, [140, 260, 420], 22), .7)), .4), .7); out('rock', rev(mix(2.4, (0, creak(1, 28, 44, seed=6), 1), (1.2, creak(1, 44, 26, seed=7), .8)), .8), .7)
def hit(fs, dec, nlo, nhi, d=.6, k=.6): t = T(d); return modes(d, fs, dec) + k * bp(N(d), nlo, nhi) * np.exp(-t * 45)
out('thud', rev(hit([72, 118, 190], 14, 80, 900), .6)); out('knock', rev(mix(1.6, (0, hit([150, 240, 390], 30, 200, 1400), 1), (.42, hit([150, 240, 390], 30, 200, 1400), .8), (.86, hit([146, 236, 380], 30, 200, 1400), 1)), 1.2)); out('wood', rev(mix(1.2, (0, creak(.45, 60, 150, seed=8), .7), (.4, hit([210, 390, 640], 24, 500, 5000), 1), (.62, hit([160, 300], 24, 300, 2500), .5)), .6))
out('clink', hit([1900, 2870, 4300], 20, 2500, 9000, .4, .3), .5); out('chain', rev(mix(1.4, *[(q, hit([r.uniform(1500, 2600), r.uniform(3000, 5000)], 26, 2000, 9000, .3, .4), r.uniform(.3, 1)) for q in np.sort(r.random(16)) * .9]), .5)); out('lock', rev(mix(.9, (0, hit([900, 2100], 60, 1000, 7000, .2), .6), (.25, hit([420, 1100, 2300], 40, 600, 6000, .4), 1)), .4), .8)
out('nope', rev(mix(.7, (0, hit([260, 520, 1300], 50, 300, 4000, .3), 1), (.16, hit([240, 500, 1250], 50, 300, 4000, .3), .8), (.3, hit([260, 520, 1300], 50, 300, 4000, .3), .7)), .3), .6); out('pick', bp(N(.22), 500, 4000) * np.sin(np.pi * T(.22) / .22) ** 2 + .3 * hit([700, 1500], 50, 900, 5000, .22), .45); out('paper', bp(N(.6), 1200, 9000) * np.repeat(r.random(61) ** 2, SR // 100)[:int(SR * .6)], .4); out('flash', hit([2300, 3600], 160, 1500, 9000, .12), .4)
out('trap', rev(mix(.9, (0, hit([620, 1430, 2700, 4100], 14, 900, 9000, .8, .9), 1), (.02, modes(.5, [70, 120], 14), 1)), .5)); out('beep', np.sin(2 * np.pi * 1150 * T(.09)) * np.minimum(1, (.09 - T(.09)) * 90), .35); t = T(8); out('alarm', bp(np.sign(np.sin(2 * np.pi * 26 * t)) * (np.sin(2 * np.pi * 2350 * t) + .7 * np.sin(2 * np.pi * 3420 * t) + .5 * np.sin(2 * np.pi * 5170 * t)), 1000, 9000), .8); t = T(3); out('ticking', mix(3, *[(q * .25, hit([2600, 4100], 120, 2000, 9000, .06), 1 - .35 * (q % 2)) for q in range(12)]), .3)
# часы бьют
B = modes(5, [98, 196.6, 247, 393, 541, 811], .55, [1, .7, .5, .3, .2, .12]) + .25 * hit([330, 720], 30, 200, 3000, 5); out('clock', rev(mix(11, *[(q * 1.9, B, 1) for q in range(4)]), 2.5, .06), .95); out('tick', rev(mix(2, (0, hit([1200, 2500], 90, 800, 5000, .1), 1), (1, hit([950, 2100], 90, 800, 5000, .1), .8)), .3), .3)
# голосовой тракт: импульсы связок через форманты
def glot(f, breath=.05): ph = np.cumsum(f) / SR; q = ph % 1; return np.where(q < .6, np.sin(np.pi * q / .6) ** 2, 0) - .32 + breath * r.standard_normal(len(f))
def tract(x, fm): return sum(bp(x, f - w, f + w, 2) * a for f, w, a in fm)
MM = ((270, 60, 1), (1000, 120, .10), (2200, 200, .04)); AA = ((640, 90, 1), (1080, 110, .6), (2500, 200, .22)); UU = ((330, 60, 1), (760, 90, .3), (2300, 200, .05))
# колыбельная: минор, фальшивит и дрожит, между строк вздыхает
SEQ = [(9, 1), (9, 1), (7, 1), (5, 1), (4, 2), (4, 2), (5, 1), (5, 1), (7, 1), (5, 1), (4, 2), (2, 2), (9, 1), (9, 1), (7, 1), (5, 1), (4, 2), (0, 2), (2, 1), (4, 1), (5, 1), (4, 1), (2, 3), (None, 3)]
def hum():
    b = .56; f, a = [], []; q = np.random.default_rng(2)
    for n, l in SEQ * 2:
        k = int(SR * b * l); f0 = 174.6 * 2 ** (((n if n is not None else 2) + q.normal(0, .16)) / 12); f.append(np.full(k, f0)); t = np.arange(k) / k; a.append(np.zeros(k) if n is None else np.minimum(1, t * 9) * np.minimum(1, (1 - t) * 7) * .75 + .22)
    f, a = np.concatenate(f), np.concatenate(a); w = int(SR * .09); kr = np.hanning(w) / np.hanning(w).sum(); f = np.convolve(np.pad(f, w, 'edge'), kr, 'same')[w:-w]; a = np.convolve(a, kr, 'same'); t = np.arange(len(f)) / SR; wob = bp(np.random.default_rng(4).standard_normal(len(f)), .3, 4); wob /= np.abs(wob).max()
    f *= 1 + .017 * np.sin(2 * np.pi * 5.1 * t + 2 * wob) + .022 * wob; g = glot(f, .10); v = np.clip(np.sin(2 * np.pi * t / (b * 4)) * .5 + .3, 0, 1); y = tract(g, MM) * (1 - .5 * v) + tract(g, UU) * v * .8; y *= a * (1 - .2 * wob); br = bp(r.standard_normal(len(f)), 500, 2600); return y / np.abs(y).max() + .05 * br * a + 0
out('hum', loop(np.concatenate([hum()] * 2)[:int(SR * (36 * .56 * 2 + .2))], 36 * .56 * 2), .8, 4)
def breath(d, up, lo, hi): t = T(d) / d; e = np.sin(np.pi * t ** (.7 if up else 1.2)) ** 1.5; return bp(N(d), lo, hi) * e
out('sniff', rev(mix(1.6, (0, breath(.35, 1, 900, 4200), 1), (.42, breath(.3, 1, 1000, 4600), .9), (.8, breath(.7, 0, 300, 1700), .7)), .3), .6)
t = T(3.6); wh = tract(glot(118 + 14 * bp(N(3.6), 1, 8) / .02 * 0 + 9 * np.sin(2 * np.pi * 7 * t), .6), UU); wh = nrm(wh); out('gbreath', rev(mix(3.6, (0, breath(1.5, 1, 350, 2600), .5), (1.7, breath(1.8, 0, 220, 1500), .7)) + .20 * wh * np.maximum(0, np.sin(2 * np.pi * (t - 1.7) / 3.6)), .3), .75)
sn = lambda s: (lambda t: tract(glot(np.full(len(t), 46.) + 7 * np.sin(2 * np.pi * .9 * t + s), .5), ((240, 80, 1), (620, 120, .5), (1500, 300, .2))) * np.sin(np.pi * t / t[-1]) ** 1.3)(T(1.5)); out('snore', mix(4, (0, nrm(sn(0)), 1), (2, breath(1.5, 0, 300, 1500), .12)), .8)
out('hold', breath(.6, 1, 700, 3800), .5); out('gasp', mix(1.4, (0, breath(.5, 0, 400, 3000), 1), (.6, breath(.6, 1, 700, 4200), .9)), .8); out('mybreath', mix(3, (0, breath(1.1, 1, 700, 3200), .7), (1.4, breath(1.3, 0, 400, 2100), 1)), .4)
hb = modes(.4, [46, 71], 13); out('heart', mix(.75, (0, hb, 1), (.22, hb, .65)), .95)
# крик
t = T(2.1); w = bp(N(2.1), 3, 30); w /= np.abs(w).max(); f = np.interp(t, [0, .12, .5, 1.4, 2.1], [330, 780, 860, 720, 300]) * (1 + .09 * w); s1 = tract(glot(f, .35), ((900, 200, 1), (1500, 260, .9), (3100, 400, .8))); s2 = tract(glot(f * .503, .3), AA); s = np.tanh(6 * nrm(s1) + 4 * nrm(s2) * (1 + np.sign(np.sin(2 * np.pi * 63 * t))) / 2) + .5 * bp(N(2.1), 1500, 7000) * .5; s *= np.minimum(1, t * 60) * np.interp(t, [0, 1.3, 2.1], [1, .9, 0]); out('scream', rev(mix(2.4, (0, s, 1), (0, modes(1.5, [38, 57, 91], 2.5), 1.6)), .9, .04), .98, 4)
f = lambda a: 392 * 2 ** (a / 12); gg = [mix(.22, (0, tract(glot(np.linspace(f(a) * 1.25, f(a), int(SR * .16)), .2), ((850, 150, 1), (1700, 200, .6), (3300, 300, .3))) * np.sin(np.pi * T(.16) / .16), 1)) for a in (9, 8, 6, 5, 3, 1)]; out('laugh', rev(mix(1.9, *[(i * .2, nrm(q), 1 - i * .11) for i, q in enumerate(gg)]), 2, .07), .6)
t = T(1.6); out('sting', rev(sum(np.sin(2 * np.pi * f0 * t * (1 + .004 * np.sin(2 * np.pi * 6 * t + f0))) for f0 in (466, 494, 523, 1108, 1174)) * np.exp(-t * 2.2) * np.minimum(1, t * 40) + 2 * bp(N(1.6), 60, 300) * np.exp(-t * 3), 1.5, .06), .8); out('tv', bp(N(4), 400, 7000) * (1 + .4 * np.sign(np.sin(2 * np.pi * 50 * T(4)))), .5); out('crank', rev(mix(1, *[(q * .125, hit([480 + 40 * (q % 2), 1300, 2100], 30, 400, 5000, .2), 1) for q in range(8)], (0, bp(N(1), 60, 300), .6)), .3), .9)
out('radio', rev(np.tanh(3 * bp(N(2), 700, 1600)), .3), .3); out('win', rev(sum(np.sin(2 * np.pi * f0 * T(4)) * np.exp(-T(4) * .8) for f0 in (220, 277.2, 329.6, 440)), 2.5), .5)
# фон, закольцовано
d = 24; t = T(d + 3); k = lambda f0: sum(np.sin(2 * np.pi * f0 * h * t + 3 * np.sin(2 * np.pi * .05 * h * t)) / h ** 1.6 for h in range(1, 7)); slow = lambda: 1 + .6 * nrm(bp(N(d + 3), .02, .2)); out('drone', loop(k(41.2) * slow() + .7 * k(43.6) * slow() + .35 * k(61.9) * slow() + 1.1 * nrm(bp(N(d + 3), 90, 260)) * slow(), d), .7)
w = nrm(bp(N(d + 3), 220, 900)) * slow() ** 2 + .5 * nrm(bp(N(d + 3), 640, 760, 6)) * slow() ** 3 + .8 * nrm(bp(N(d + 3), 40, 200)); out('wind', loop(w, d), .7)
d = 12; t = T(d + 1.5); ch = sum(np.sign(np.sin(2 * np.pi * f0 * t + np.sin(2 * np.pi * 5.5 * t + f0))) for f0 in (73.4, 77.8, 110, 116.5, 233, 247)); pulse = np.maximum(0, np.sin(2 * np.pi * 2.6667 * t)) ** 6; out('chase', loop(nrm(bp(ch, 60, 1500)) * (.45 + .4 * pulse) + 1.0 * nrm(bp(N(d + 1.5), 40, 140)) * pulse + .25 * nrm(bp(N(d + 1.5), 2500, 7000)) * np.roll(pulse, 3000) ** 2, d), .85)
def enc(j): n, x, q = j; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', str(q), f'{O}/{n}.ogg'], input=x.astype('f4').tobytes(), check=True); assert np.isfinite(x).all(), n
with ThreadPoolExecutor(8) as p: list(p.map(enc, JOBS))
print(len(JOBS), 'звуков:', ' '.join(j[0] for j in JOBS))
