"""Набор для звуков хорроров: шум, полосы, эхо, удары, скрип, дыхание, голосовая щель. Образец: games/nutro/tools/sounds.py
from sndkit import *; out('step0', ...); save(папка snd). save пишет ogg и m4a"""
import os, subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor
SR = 32000; r = np.random.default_rng(9); JOBS = []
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
def growl(d, f0, f1, br=.5, rasp=34): t = T(d); w = bp(N(d), 2, 16); w /= np.abs(w).max(); f = np.linspace(f0, f1, len(t)) * (1 + .12 * w); x = glot(f, br) + .8 * glot(f * .5, br); x *= .5 + .5 * np.abs(np.sin(2 * np.pi * rasp * t + 3 * w)); return nrm(tract(x, ((420, 110, 1), (900, 170, .7), (2300, 300, .35)))) * np.minimum(1, t * 20) * np.minimum(1, (d - t) * 6)
def scream(d, a, b, c, drive=6): t = T(d); w = bp(N(d), 3, 34); w /= np.abs(w).max(); f = np.interp(t, [0, .1 * d, .35 * d, .75 * d, d], [a, b, b * 1.08, b * .9, c]) * (1 + .11 * w); x = nrm(tract(glot(f, .4), ((950, 220, 1), (1700, 280, .9), (3300, 420, .8)))); y = nrm(tract(glot(f * .5, .3), AA)) * (1 + np.sign(np.sin(2 * np.pi * 71 * t))) / 2; return np.tanh(drive * x + 4 * y) * np.minimum(1, t * 50) * np.minimum(1, (d - t) * 5) + .25 * bp(N(d), 1500, 7000) * np.exp(-t * 2)
def heart(): hb = modes(.4, [46, 71], 13); return mix(.75, (0, hb, 1), (.22, hb, .65))
def save(O):
    os.makedirs(O, exist_ok=True)
    def enc(j):
        n, x, q = j; assert np.isfinite(x).all(), n
        for a in (['-c:a', 'libvorbis', '-q:a', str(q), f'{O}/{n}.ogg'], ['-c:a', 'aac', '-b:a', '80k', f'{O}/{n}.m4a']): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *a], input=x.astype('f4').tobytes(), check=True)
    with ThreadPoolExecutor(3) as p: list(p.map(enc, JOBS))
    print(len(JOBS), 'звуков:', ' '.join(j[0] for j in JOBS))
