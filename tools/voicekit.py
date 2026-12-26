"""Голоса хорроров: Vosk TTS и обработка. from voicekit import say; say(папка snd, {'имя': ('Текст.', голос, 'обработка')})
Голоса: 0-2 женские, 3-4 мужские. Обработка: clean, room, wall (за стеной), far (издали), radio, broken (запись по кругу), whisper, child, throat (чужим горлом).
Имя скрипта в аргументах пересобирает только его. Пишет v_<имя>.ogg и .m4a"""
import os, subprocess, sys
import numpy as np
M = os.path.expanduser('~/Downloads/audiobook_samples/voices/vosk-model-tts-ru-0.9-multi'); SR = 22050
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(F, len(x))
def ff(x, af): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af, '-f', 'f32le', '-'], input=x.astype('f4').tobytes(), capture_output=True, check=True).stdout, 'f4').astype(float)
def pitch(x, p, tempo=1.0): return ff(x, f'asetrate={int(SR * p)},aresample={SR},atempo={tempo / p:.4f}')
def room(x, t, k): m = int(SR * t); r = np.random.default_rng(1); ir = r.standard_normal(m) * np.exp(-np.arange(m) / SR * 5 / t) * k; ir[0] = 1; n = len(x) + m; return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
def env(x): return np.sqrt(np.maximum(0, band(x * x, .01, 18)))
def fx(x, kind):
    r = np.random.default_rng(3); x = x / np.abs(x).max(); t = np.arange(len(x)) / SR
    if kind == 'clean': return room(band(x, 90, 9000), .35, .02)
    if kind == 'room': return room(band(x, 110, 6500), .9, .05)
    if kind == 'wall': return room(band(x, 60, 700), .8, .05)
    if kind == 'child': return room(pitch(x, 1.32, 1.02), .6, .03)
    if kind == 'far': return room(band(x, 200, 2600), 2.6, .10)
    if kind in ('radio', 'broken'):
        if kind == 'broken': # запись по кругу: тон плывёт, обрывки повторяются
            x = pitch(x, .84, .9); t = np.arange(len(x)) / SR; x = np.interp(t + .012 * np.sin(2 * np.pi * .7 * t) + .002 * np.sin(2 * np.pi * 9 * t), t, x); k = int(SR * .16); a = int(len(x) * .62); x = np.concatenate([x[:a], x[a - k:a], x[a - k:a], x[a - k:a], x[a:]])
        n = len(x); y = np.tanh(5 * band(band(x, 480, 2500), 480, 2500)); s = band(r.standard_normal(n), 800, 3200); s /= np.abs(s).max(); drop = np.repeat(r.random(n // 900 + 1) > (.14 if kind == 'broken' else .05), 900)[:n]; pad = np.zeros(int(SR * .12)); return np.concatenate([pad, y * drop * .8 + s * (.16 + .25 * ~drop), pad])
    if kind == 'whisper': n = len(x); e = env(pitch(x, .8, .8)); h = band(r.standard_normal(len(e)), 700, 6500); h /= h.std(); y = pitch(x, .8, .8); return room(.3 * y / np.abs(y).max() + h * e * .8, .8, .03)
    y = pitch(x, .74, .82); t = np.arange(len(y)) / SR; w = band(r.standard_normal(len(y)), 1, 12); w /= np.abs(w).max(); y = np.interp(t + .004 * w, t, y); e = env(y); h = band(r.standard_normal(len(y)), 500, 4500); h /= h.std(); y = y * (.55 + .45 * np.sign(np.sin(2 * np.pi * 31 * t + 4 * w))) + .35 * h * e; return room(np.tanh(3 * y / np.abs(y).max()), 2.4, .08) # чужим горлом
def say(OUT, L):
    from vosk_tts import Model, Synth
    os.makedirs(OUT, exist_ok=True); s = Synth(Model(model_path=M)); only = sys.argv[1:]
    for k, (text, who, kind) in L.items():
        if only and k not in only: continue
        y = fx(s.synth_audio(text, speaker_id=who).astype(float) / 32768, kind); y = y / np.abs(y).max() * .9; assert np.isfinite(y).all()
        for a in (['-c:a', 'libvorbis', '-q:a', '3', f'{OUT}/v_{k}.ogg'], ['-c:a', 'aac', '-b:a', '72k', f'{OUT}/v_{k}.m4a']): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *a], input=y.astype('f4').tobytes(), check=True)
        print(k, f'{len(y) / SR:.1f} с', flush=True)
