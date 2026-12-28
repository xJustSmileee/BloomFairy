"""Passt ein gemaltes Gebaeude OHNE Sockel ein: gleichmaessig verkleinern, Rand saeubern, Fussabdruck aus dem Bild ableiten.
Aufruf: einpassen.py <gemalt.png> <modell.json> <groesse> <mitte_x> <mitte_y> <ziel.png>
groesse/mitte beziehen sich auf das auf Modellbreite gebrachte Bild. Schreibt zusaetzlich <ziel>_fuss.png."""
import json, sys
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image
q, js, g, cx, cy, ziel = sys.argv[1:7]; g, cx, cy = float(g), float(cx), float(cy); ziel = Path(ziel)
info = json.loads(Path(js).read_text()); W, H = info['bild']; mx, my = info['anker']; e = info['ecken']
a = np.array(Image.open(q).convert('RGBA')).astype('float32')
al = a[..., 3]; a[..., 3] = np.clip((al - 14) / (255 - 14), 0, 1) * 255            # fast unsichtbare Restpixel weg
a[..., :3] *= a[..., 3:] / 255                                                       # keine Farbsaeume beim Verkleinern
k = W / a.shape[1]; s = k * g
kan = [Image.fromarray(a[..., c]).transform((W, H), Image.AFFINE, (1 / s, 0, (cx - mx / g) / k, 0, 1 / s, (cy - my / g) / k), Image.BICUBIC) for c in range(4)] if s > .95 else None
if kan is None:
    n = (round(a.shape[1] * s), round(a.shape[0] * s)); ox, oy = round(mx - cx * g), round(my - cy * g); kan = []
    for c in range(4):
        f = Image.new('F', (W, H), 0); f.paste(Image.fromarray(a[..., c]).resize(n, Image.LANCZOS), (ox, oy)); kan.append(f)
b = np.stack([np.asarray(c) for c in kan], -1).clip(0, 255)
b[..., :3] = np.where(b[..., 3:] > 0, b[..., :3] / np.maximum(b[..., 3:], 1) * 255, 0)
b = b.clip(0, 255).astype('uint8'); Image.fromarray(b).save(ziel)
fest = b[..., 3] > 127
# Fussabdruck: kleine Einzelteile (Steine) ganz, sonst der untere Rand je Spalte, soweit er in der Grundflaeche liegt
ab, hoch = info.get('fuss_ab', 20), info.get('fuss_hoch', 24)      # kleine Dinge (1 Feld) duerfen eigene Werte haben
r = lambda x, y: abs(x - mx) / (e[1][0] - mx) + abs(y - my) / (e[2][1] - my)
fuss = np.zeros((H, W), bool); ges = np.zeros((H, W), bool); aussen = 0; punkte = 0
for y0, x0 in zip(*np.nonzero(fest[::3, ::3])):
    y0 *= 3; x0 *= 3
    if ges[y0, x0]: continue
    dq, teil = deque([(y0, x0)]), []; ges[y0, x0] = True
    while dq:
        y, x = dq.popleft(); teil.append((y, x))
        for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= v < H and 0 <= u < W and fest[v, u] and not ges[v, u]: ges[v, u] = True; dq.append((v, u))
    t = np.array(teil)
    if len(t) < 60: continue
    if len(t) < 12000 and t[:, 0].min() > my - 60: fuss[t[:, 0], t[:, 1]] = True
    else:
        for x in np.unique(t[:, 1]):
            y = t[t[:, 1] == x, 0].max()
            if y > my - ab and r(x, y) < 1.12: fuss[max(y - hoch, 0):y + 1, x] = True
ys, xs = np.nonzero(fuss); w = np.array([r(x, y) for x, y in zip(xs[::7], ys[::7])])
print('FUSS groesster Wert %.2f (1.00 = Rand der Felder), ausserhalb %.1f %%; Bild oben frei %d px' % (w.max(), (w > 1).mean() * 100, np.nonzero(fest.any(1))[0][0]))
Image.fromarray((fuss * 255).astype('uint8')).save(ziel.with_name(ziel.stem + '_fuss.png'))
