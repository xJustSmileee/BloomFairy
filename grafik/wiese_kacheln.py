"""Macht aus der gemalten Wiese (grafik/wiese_neu/wiese.png) eine nahtlose, grosse Flaeche fuers Spiel (2048 x 2048).
Die Farbe wird an die bisherige Wiese (grafik/wiese_neu/farbe.webp) angeglichen, damit die Boeden unter den Gebaeuden weiter passen.
Aufruf: bash grafik/r.sh grafik/wiese_kacheln.py   (schreibt spiel/public/grafik/wiese.webp und grafik/wiese_neu/probe.png)"""
import json, shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
hier = Path(__file__).parent; o = hier / 'wiese_neu'; ziel = hier.parent / 'spiel/public/grafik/wiese.webp'; N, T, R = 2048, 1024, 170; rng = np.random.default_rng(4)
if not (o / 'farbe.webp').exists(): shutil.copy(ziel, o / 'farbe.webp')
alt = Image.open(o / 'farbe.webp').convert('RGB'); a = np.asarray(Image.open(o / 'wiese.png').convert('RGB').resize((T + R, T + R), Image.LANCZOS)).astype('float32')
def weich(w, h, r):                                                                  # Rauschen, das an den Raendern zusammenpasst
    f = np.fft.fft2(rng.standard_normal((h, w))); y, x = np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None]; q = np.fft.ifft2(f * np.exp(-2 * (np.pi * r) ** 2 * (x * x + y * y))).real; return q / q.std()
def rand(a, ax):                                                                     # Anfang und Ende einer Seite mit unruhiger Kante ineinander blenden
    a = np.moveaxis(a, ax, 0); n = a.shape[1]; k = np.arange(R)[:, None] / R + weich(n, R, 9) * .13; k = np.clip((k - .5) * 3.2 + .5, 0, 1)[..., None]; q = a[:T].copy(); q[:R] = a[:R] * k + a[T:T + R] * (1 - k); return np.moveaxis(q, 0, ax)
t = rand(rand(a, 0), 1); lang = np.tile(t, (2, 2, 1)); b = np.roll(lang, (390, 610), (0, 1))[:, ::-1]                # zweite Lage: gespiegelt und verschoben, damit sich nichts sichtbar wiederholt
m = np.clip(weich(N, N, 95) * 3 + weich(N, N, 7) * .5 + .5, 0, 1)[..., None]; q = lang * m + b * (1 - m)
v = np.asarray(alt.resize((N, N))).astype('float32'); mitte = v.mean((0, 1)); hell = np.asarray(alt.resize((256, 256)).filter(ImageFilter.GaussianBlur(10)).resize((N, N), Image.BICUBIC)).astype('float32') / mitte
q = ((q - q.mean((0, 1))) * .62 + mitte) * (1 + (hell - 1) * .7); print('Farbe', mitte.round(), 'neu', q.mean((0, 1)).round())
im = Image.fromarray(q.clip(0, 255).astype('uint8')); im.save(ziel, quality=86, method=4); p = Image.new('RGB', (N * 2, N * 2)); [p.paste(im, (x * N, y * N)) for x in (0, 1) for y in (0, 1)]; p.resize((1400, 1400), Image.LANCZOS).save(o / 'probe.png'); im.crop((500, 500, 1400, 1000)).save(o / 'nah.png')
