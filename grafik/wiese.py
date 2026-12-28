"""Setzt ein Gebaeude ohne Sockel nahtlos in die Wiese.
Aufruf (ueber start.py): wiese.py <gebaeude.png> <modell.json> <fussabdruck.png> <ausgabeordner>
Erzeugt drei Ebenen in der Lage des Gebaeudebilds:
  boden.png  (unter dem Gebaeude: zertretenes Gras/Erde mit ausgefranstem Rand + weicher Schatten)
  gras.png   (vor dem Gebaeude: Grasbueschel und Bluemchen an der Fusslinie)
und zeigt alles zusammen auf der Wiese: auf_wiese.png, spielgroesse.png"""
import json, math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

quelle, js, fussbild, aus = sys.argv[1:5]
aus = Path(aus); aus.mkdir(parents=True, exist_ok=True)
info = json.loads(Path(js).read_text())
bau = Image.open(quelle).convert('RGBA'); W, H = bau.size
mx, my = info['anker']; ecken = [tuple(e) for e in info['ecken']]
from gras import SS, bluemchen, bueschel, glatt, rauschen, rng, weich, wiese

al = np.asarray(bau.getchannel('A')) / 255.0
fest = al > .5
# Bodenberuehrung aus dem 3D-Modell, Luecken im Inneren geschlossen
fuss = Image.open(fussbild).convert('L')
fuss = fuss.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
FM = np.asarray(fuss) > 127

# --- Ebene 1: Boden ---
boden_maske = FM.astype('float32')
ausl = weich(boden_maske, 26)
n = .55 * rauschen(W, H, 34) + .45 * rauschen(W, H, 11)
erde_a = glatt(ausl + (n - .5) * .55, .34, .72) * .80       # ausgefranster, weicher Rand
satt_a = glatt(weich(boden_maske, 44) + (n - .5) * .35, .10, .55) * .50
schatten = weich(np.roll(np.roll(boden_maske, 14, 1), 7, 0), 15) * .55
kontakt = weich(boden_maske, 6) * .50
def lage_(rgb, a):
    o = np.zeros((H, W, 4), 'uint8'); o[..., :3] = rgb; o[..., 3] = (np.clip(a, 0, 1) * 255).astype('uint8'); return Image.fromarray(o)
korn = rauschen(W, H, 5)[..., None]
erde = (np.array((150, 112, 66)) + (korn - .5) * 34).clip(0, 255)
boden = lage_((74, 134, 36), satt_a)
boden.alpha_composite(lage_(erde, erde_a))
ov = Image.new('RGBA', (W * SS, H * SS)); d = ImageDraw.Draw(ov)
ys, xs = np.nonzero((erde_a > .12) & (erde_a < .62))         # Halme brechen den Erdrand auf
for i in rng.choice(len(xs), min(260, len(xs)), replace=False):
    bueschel(d, xs[i], ys[i] + 4, random.uniform(9, 16), 5, 235)
boden.alpha_composite(ov.resize((W, H), Image.LANCZOS))
boden.alpha_composite(lage_((38, 44, 40), np.maximum(schatten, kontakt)))
boden.save(aus / 'boden.png')

# --- Ebene 2: Gras vor dem Gebaeude ---
ov = Image.new('RGBA', (W * SS, H * SS)); d = ImageDraw.Draw(ov)
# vordere Kanten aller Bodenberuehrungen, die nicht von etwas anderem verdeckt sind
kante = FM & ~np.roll(FM, -1, 0)
frei = ~np.roll(fest, -9, 0)
punkte = []
ky, kx = np.nonzero(kante & frei)
for i in rng.permutation(len(kx)):
    x, y = int(kx[i]), int(ky[i])
    if all((x - a) ** 2 + ((y - b) * 1.6) ** 2 > 17 ** 2 for a, b in punkte): punkte.append((x, y))
punkte = [p for p in punkte if random.random() < .78]
for x, y in sorted(punkte, key=lambda p: p[1]):
    bueschel(d, x, y + random.uniform(2, 7), random.uniform(13, 27), random.randint(6, 10))
    if random.random() < .16:
        bluemchen(d, x + random.uniform(-6, 6), y - random.uniform(2, 9), random.uniform(4.5, 6.5), random.choice([(255, 250, 245, 255), (250, 170, 205, 255), (205, 160, 245, 255)]))
gras = ov.resize((W, H), Image.LANCZOS); gras.save(aus / 'gras.png')

# --- Ansicht ---
R = 130
bild = wiese(W + 2 * R, H + R)
for e in (boden, bau, gras): bild.alpha_composite(e, (R, R // 2))
bild.convert('RGB').save(aus / 'auf_wiese.png')
s = 128 / 384
bild.resize((round(bild.width * s * 2), round(bild.height * s * 2)), Image.LANCZOS).convert('RGB').save(aus / 'spielgroesse_2x.png')
print('WIESE fertig', 'Bueschel', len(punkte))
