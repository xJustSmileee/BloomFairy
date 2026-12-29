"""Schneidet die gemalten Menueteile (grafik/menue/menue_1..3.png) aus und legt sie nach spiel/src/ui/bilder/.
Aufruf: bash grafik/r.sh grafik/menueteile.py
Rahmen sind so geschnitten, dass das Aussehen (rahmen.css) die Ecken fest laesst und nur die Mitte dehnt."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from bogen import stuecke
hier = Path(__file__).parent; ziel = hier.parent / 'spiel/src/ui/bilder'; ziel.mkdir(exist_ok=True)
B = {}
for n in (1, 2, 3):
    im = Image.open(hier / f'menue/menue_{n}.png').convert('RGBA'); a = np.asarray(im).copy(); nr, l = stuecke(a[..., 3] > 24); B[n] = (a, np.kron(nr, np.ones((4, 4), int))[:a.shape[0], :a.shape[1]], nr)
def teil(n, x, y):
    """das zusammenhaengende Stueck, das im Punkt x, y liegt, genau ausgeschnitten"""
    a, voll, nr = B[n]; k = nr[y // 4, x // 4]; m = voll == k
    for s, ax in ((4, 0), (-4, 0), (4, 1), (-4, 1)): m = m | np.roll(voll == k, s, ax)
    q = a.copy(); q[~(m & ((voll == k) | (voll == 0)))] = 0; q[q[..., 3] < 6] = 0; r = Image.fromarray(q); return r
def ab(im, name, mass=.6, guete=90):
    b = im.getbbox(); im = im.crop(b); im = im.resize((round(im.width * mass), round(im.height * mass)), Image.LANCZOS); im.save(ziel / f'{name}.webp', quality=guete, method=4); print(name, im.size); return im
eins = np.asarray(teil(1, 600, 300)).copy()
f = eins.copy(); f[582:] = 0; f[557:, 235:1025] = 0; ab(Image.fromarray(f), 'fenster')                      # Fenster ohne die Seile
t = np.asarray(Image.fromarray(eins).crop((28, 604, 996, 836))).astype('float32'); q = np.zeros((232, 520, 4), 'float32'); q[:, :204] = t[:, :204]; q[:, 316:] = t[:, 764:]
def kante(c): y = np.nonzero(c[:, 3] > 128)[0]; return y.min(), y.max()
(lo, lu), (ro, ru) = kante(t[:, 203]), kante(t[:, 764])                                                            # Titelschild: Mitte Spalte fuer Spalte auf die Hoehe der beiden Kappen bringen
for i in range(204 - 24, 316 + 24):
    c = t[:, 436 - 204 + i]; so, su = kante(c); k = (i - 204) / 112; k = min(max(k, 0), 1); zo, zu = lo + (ro - lo) * k, lu + (ru - lu) * k; y = so + (np.arange(232) - zo) * (su - so) / (zu - zo); n = np.stack([np.interp(y, np.arange(232), c[:, j]) for j in range(4)], 1)
    w = min(1, max(0, (i - 179) / 25), max(0, (340 - i) / 25)); q[:, i] = q[:, i] * (1 - w) + n * w if (i < 204 or i >= 316) else n
ab(Image.fromarray(q.astype('uint8')), 'titel')
for name, n, x, y in (('zu', 1, 1050, 720), ('knopf', 1, 200, 940), ('knopf_aus', 1, 630, 940), ('knopf_lila', 1, 1030, 940), ('leiste', 1, 300, 1140), ('rund', 1, 740, 1140), ('rund_gruen', 1, 940, 1140), ('rund_rot', 1, 1140, 1140),
    ('karte', 2, 160, 300), ('karte_an', 2, 470, 300), ('fach', 2, 1100, 300), ('zettel', 2, 150, 720), ('zettel_fertig', 2, 440, 700), ('reiter', 2, 750, 720), ('reiter_an', 2, 1080, 720), ('sprech', 2, 200, 1050), ('marke', 2, 500, 1060), ('preis', 2, 780, 1050), ('pfeil', 2, 1060, 1050),
    ('stufe', 3, 190, 200), ('balken', 3, 600, 210), ('balken_voll', 3, 1040, 210), ('namensrund', 3, 170, 550), ('hinweis', 3, 670, 560), ('schalter', 3, 1060, 565), ('strahlen', 3, 200, 1000), ('pergament', 3, 560, 980), ('brett', 3, 980, 985)):
    im = teil(n, x, y); ab(im, name)
k = np.asarray(teil(2, 160, 300)).astype('float32').copy(); g = k[..., :3] @ np.array([.3, .59, .11], 'float32'); k[..., :3] = k[..., :3] * .12 + (g * .82 + 18)[..., None] * np.array([1.02, .98, .97]) * .88; ab(Image.fromarray(k.clip(0, 255).astype('uint8')), 'karte_zu')
s = np.asarray(teil(2, 700, 300)).copy(); m = np.zeros(s.shape[:2], bool); m[58:178, 743:829] = True; s[~m] = 0; ab(Image.fromarray(s), 'schloss')
for n in ('karte', 'karte_an', 'karte_zu'):                                                                       # ruhiger Rahmen ohne Laub fuer kleine Karten: untere Haelfte nach oben gespiegelt
    b = Image.open(ziel / f'{n}.webp').convert('RGBA'); h = b.height; u = b.crop((0, h - 90, b.width, h)); k = Image.new('RGBA', (b.width, 180)); k.paste(u, (0, 90)); k.paste(u.transpose(Image.FLIP_TOP_BOTTOM), (0, 0)); k.save(ziel / f'{n}_klein.webp', quality=90, method=4)
z = Image.open(ziel / 'zettel_fertig.webp').convert('RGBA'); m = 78; k = Image.new('RGBA', (2 * m, z.height)); l = z.crop((0, 0, m, z.height)); k.paste(l.transpose(Image.FLIP_LEFT_RIGHT), (m, 0)); k.paste(l, (0, 0)); k.crop((0, 0, 2 * m, 178)).save(ziel / 'zettel_fertig.webp', quality=90, method=4)   # ohne Siegel, damit es keinen Knopf verdeckt
s = Image.fromarray(B[2][0]).crop((455, 726, 555, 826)); y, x = np.mgrid[:100, :100]; a = np.asarray(s).copy(); a[..., 3] = (np.clip(49.5 - np.hypot(x - 49.5, y - 50), 0, 1) * 255).astype('uint8'); Image.fromarray(a).resize((72, 72), Image.LANCZOS).save(ziel / 'siegel.webp', quality=90, method=4)
