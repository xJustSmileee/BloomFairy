"""Pruefung und Winkelkorrektur fuer gemalte Gebaeude OHNE Sockel.
Aufruf: winkel.py <gemalt.png> <kanten.json> <ziel.png>
kanten.json: "kanten"    = gerade Kanten im Bild (Punkte in 1024er-Einheiten) mit Sollwinkel (26.565 = nach rechts unten, -26.565 = nach rechts oben, 90 = senkrecht)
             "korrektur" = Bereiche, die senkrecht geschert werden (weicher Auslauf); leer lassen, wenn alles stimmt.
                x: [Mitte, halbe Breite, Auslauf links, Auslauf rechts, starr links, starr rechts], y: [Beginn, voll ab, voll bis, Ende], k: Steigungsaenderung
Eine Wand im isometrischen Bild IST eine Scherung, deshalb bleiben Senkrechte senkrecht und die Details unversehrt."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
ERLAUBT = 2.0
q, js, ziel = sys.argv[1:4]
spec = json.loads(Path(js).read_text(encoding='utf8'))
a = np.array(Image.open(q).convert('RGBA')).astype('float32'); H, W = a.shape[:2]; k = W / 1024
glatt = lambda x, p, r: (lambda t: t * t * (3 - 2 * t))(np.clip((x - p) / (r - p), 0, 1))
def feld(x, y):
    d = 0 * x
    for c in spec.get('korrektur', []):
        xc, halb, l, r, pl, pr = c['x']; y0, y1, y2, y3 = c['y']
        d = d + c['k'] * np.clip(x - xc, -halb, halb) * glatt(x, xc - halb - pl - l, xc - halb - pl) * (1 - glatt(x, xc + halb + pr, xc + halb + pr + r)) * glatt(y, y0, y1) * (1 - glatt(y, y2, y3))
    return d
def winkel(p, r):
    w = float(np.degrees(np.arctan2(r[1] - p[1], r[0] - p[0]))); return w
ok = True
for e in spec['kanten']:
    p, r = (np.array(e[s], float) for s in ('von', 'bis'))
    neu = [np.array([u[0], u[1] + float(feld(np.array(u[0]), np.array(u[1])))]) for u in (p, r)]
    v, n = winkel(p, r), winkel(*neu); gut = abs(n - e['soll']) <= ERLAUBT; ok &= gut
    print('KANTE %-18s vorher %6.1f  nachher %6.1f  soll %6.1f  %s' % (e['name'], v, n, e['soll'], 'ok' if gut else 'FALSCH'))
transparent = (a[..., 3] < 15).mean(); ecken = max(a[y, x, 3] for y in (0, -1) for x in (0, -1)); ok &= transparent > .2 and ecken < 15
print('TRANSPARENZ %.0f %%, Ecken %d' % (transparent * 100, ecken))
yy, xx = np.mgrid[0:H, 0:W].astype('float32'); d = feld(xx / k, yy / k) * k
if spec.get('korrektur'): print('VERSCHIEBUNG hoechstens %.1f px, engste Stelle %.2f' % (abs(d).max(), (1 - np.gradient(d, axis=0)).min()))
p = a.copy(); p[..., :3] *= p[..., 3:] / 255
y = yy - d; y0 = np.floor(y).astype(int); t = (y - y0)[..., None]; x = np.arange(W)[None, :]
P = [p[np.clip(y0 + i, 0, H - 1), x] for i in (-1, 0, 1, 2)]
o = (.5 * (2 * P[1] + (P[2] - P[0]) * t + (2 * P[0] - 5 * P[1] + 4 * P[2] - P[3]) * t ** 2 + (3 * P[1] - P[0] - 3 * P[2] + P[3]) * t ** 3)).clip(0, 255)
o[..., :3] = np.where(o[..., 3:] > 0, o[..., :3] / np.maximum(o[..., 3:], 1) * 255, 0)
Image.fromarray(o.clip(0, 255).astype('uint8')).save(ziel)
print('BESTANDEN' if ok else 'ABGELEHNT')
