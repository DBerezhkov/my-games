"""Камень и рябь -> public/tex/*.webp, без швов"""
import os
import numpy as np
from PIL import Image
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tex'); N = 1024; R = np.random.default_rng(4); f = np.hypot(*np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N))
def fbm(p, lo=1, hi=400): s = np.fft.fft2(R.standard_normal((N, N))) * np.where((f >= lo) & (f <= hi), 1 / np.maximum(f, 1) ** p, 0); x = np.fft.ifft2(s).real; return x / x.std()
a, b, c = fbm(1.9, 4), fbm(1.5, 9), fbm(1.7, 4); crack = np.exp(-(np.abs(fbm(1.9, 3, 60)) / .035) ** 1.0); pits = np.clip(fbm(1.2, 14, 90) - 1.7, 0, 1)
h = .5 * a + .28 * b - 1.5 * crack - .8 * pits + .3 * np.abs(c); h = (h - h.min()) / (h.max() - h.min()); h = np.clip((h - .35) / .5, 0, 1)
v = .62 + .05 * a + .035 * b - .30 * crack - .12 * pits; tint = .5 + .5 * np.tanh(c); rgb = np.stack([v * (1.02 + .07 * tint), v * (.97 + .02 * tint), v * (.92 - .06 * tint)], -1)
Image.fromarray((np.clip(rgb, 0, 1) * 255).astype('u1')).save(f'{O}/rock.webp', quality=82); Image.fromarray((h * 255).astype('u1')).convert('RGB').save(f'{O}/bump.webp', quality=86)
w = fbm(1.3, 6, 60); Image.fromarray((np.clip(.5 + .17 * w, 0, 1) * 255).astype('u1')).convert('RGB').resize((512, 512)).save(f'{O}/ripple.webp', quality=80)
