"""Stellt mehrere fertige Gebaeude aufs Raster einer gemeinsamen Wiese.
Aufruf: szene.py <ziel.png> <breite_felder> <gebaeude.png:ebenenordner:feld_x:feld_y> ...
feld_x/feld_y = Mitte der Grundflaeche in Feldern (x nach rechts unten, y nach rechts oben). Gezeichnet wird von hinten nach vorn."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
from gras import wiese
F = 384; ziel = sys.argv[1]; teile = []
for t in sys.argv[2:]:
    bild, ordner, x, y = t.rsplit(':', 3); teile.append((bild, Path(ordner), float(x), float(y)))
pos = [((x + y) * F / 2, (x - y) * F / 4) for _, _, x, y in teile]
l, r = min(p[0] for p in pos) - 512, max(p[0] for p in pos) + 512
o, u = min(p[1] for p in pos) - 830, max(p[1] for p in pos) + 280
w, h = int(r - l), int(u - o); s = .5
im = wiese(int(w * s), int(h * s))
lad = lambda p: Image.open(p).convert('RGBA').resize((512, 512), Image.LANCZOS)
ort = lambda p: (round((p[0] - l - 512) * s), round((p[1] - o - 790) * s))
for (b, d, x, y), p in zip(teile, pos): im.alpha_composite(lad(d / 'boden.png'), ort(p))
for (b, d, x, y), p in sorted(zip(teile, pos), key=lambda q: q[1][1]):
    im.alpha_composite(lad(b), ort(p)); im.alpha_composite(lad(d / 'gras.png'), ort(p))
im.convert('RGB').save(ziel); print('SZENE', im.size)
