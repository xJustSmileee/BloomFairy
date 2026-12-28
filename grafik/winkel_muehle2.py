"""Rueckt Tuer und Vordach der Zauberbaum-Muehle in den 2:1-Winkel (26,6 Grad) und misst vorher/nachher.
Verschoben wird nur senkrecht und mit weichem Auslauf: eine Wand im isometrischen Bild IST eine solche Scherung.
Aufruf: winkel_muehle2.py <gemalt.png> <ziel.png> <vergleich.png>"""
import sys, numpy as np
from PIL import Image
q, ziel, vergl = sys.argv[1:4]
a = np.array(Image.open(q).convert('RGBA')).astype('float32'); H, W = a.shape[:2]; k = W / 1024
glatt = lambda x, p, r: (lambda t: t * t * (3 - 2 * t))(np.clip((x - p) / (r - p), 0, 1))

def messen(b):
    """Steigung (Grad) der Tuerunterkante und der Oberkante des goldenen Vordachbretts"""
    r, g, bl, al = (b[..., i] for i in range(4)); erg = {}
    for name, x0, x1, y0, y1 in (('Vordach', 712, 832, 610, 730),):
        lila = (al > 200) & (r - g > 45) & (bl - g > 60)
        xs, ys = [], []
        for x in range(int(x0 * k), int(x1 * k)):
            s = np.nonzero(lila[int(y0 * k):int(y1 * k), x])[0]
            if len(s): xs.append(x); ys.append(s[-1] + int(y0 * k))
        xs, ys = np.array(xs, float), np.array(ys, float); gut = np.ones(len(xs), bool)
        for _ in range(8):
            p = np.polyfit(xs[gut], ys[gut], 1); d = np.abs(ys - np.polyval(p, xs)); gut = d < max(2.5, 2 * np.median(d))
        erg[name] = (float(np.degrees(np.arctan(p[0]))), float(p[0]), int(gut.sum()), len(xs))
    # Tuer: Fusspunkte der beiden goldenen Rahmenleisten (unterster Goldpunkt je Spalte, Mittelwert der mittleren Spalten)
    gold = (al > 200) & (r > 170) & (g > 90) & (bl < 95) & (r - bl > 95)
    pkt = []
    for x0, x1 in ((343, 356), (428, 442)):
        sp = []
        for x in range(int(x0 * k), int(x1 * k)):
            z = np.nonzero(gold[int(690 * k):int(885 * k), x])[0]
            if len(z) > 40: sp.append((x, z[-1] + int(690 * k)))       # nur Spalten, die wirklich in der Leiste liegen
        sp = np.array(sp, float); pkt.append(np.median(sp, 0))
    m = (pkt[1][1] - pkt[0][1]) / (pkt[1][0] - pkt[0][0])
    erg['Tuer'] = (float(np.degrees(np.arctan(m))), float(m), [tuple(round(float(c / k)) for c in q_) for q_ in pkt], '2 Punkte')
    return erg

def feld(kt, ko, ku):
    y, x = np.mgrid[0:H, 0:W].astype('float32') / k
    def quer(xc, halb, l, r, pl=0, pr=0):      # pl/pr: Streifen, der nur mitgeschoben und nicht gekippt wird
        u = np.clip(x - xc, -halb, halb)
        return u * glatt(x, xc - halb - pl - l, xc - halb - pl) * (1 - glatt(x, xc + halb + pr, xc + halb + pr + r))
    d = kt * quer(393, 66, 120, 110, 80, 20) * glatt(y, 530, 625) * (1 - glatt(y, 845, 960))
    kk = ko + (ku - ko) * glatt(y, 735, 850)
    return (d + kk * quer(772, 95, 90, 60) * glatt(y, 490, 600) * (1 - glatt(y, 935, 1000))) * k

def schieben(b, d):
    p = b.copy(); p[..., :3] *= p[..., 3:] / 255
    y = np.mgrid[0:H, 0:W][0] - d; y0 = np.floor(y).astype(int); t = (y - y0)[..., None]; x = np.arange(W)[None, :]
    P = [p[np.clip(y0 + i, 0, H - 1), x] for i in (-1, 0, 1, 2)]
    o = .5 * (2 * P[1] + (P[2] - P[0]) * t + (2 * P[0] - 5 * P[1] + 4 * P[2] - P[3]) * t ** 2 + (3 * P[1] - P[0] - 3 * P[2] + P[3]) * t ** 3)
    o = o.clip(0, 255); o[..., :3] = np.where(o[..., 3:] > 0, o[..., :3] / np.maximum(o[..., 3:], 1) * 255, 0)
    return o.clip(0, 255)

v = messen(a); print('VORHER ', {n: '%.1f Grad %s' % (e[0], e[2]) for n, e in v.items()})
kt, ko, ku = .5 - v['Tuer'][1], -.5 - v['Vordach'][1], .582 - .5      # Pfostenfuesse: von Hand gemessen, Steigung 0,582
for _ in range(3):
    d = feld(kt, ko, ku); b = schieben(a, d); n = messen(b)
    kt += .5 - n['Tuer'][1]; ko += -.5 - n['Vordach'][1]
print('NACHHER', {m: '%.1f Grad %s' % (e[0], e[2]) for m, e in n.items()}, 'groesste Verschiebung %.1f px von %d' % (abs(d).max(), H))
print('FALTUNG kleinster Abstand %.2f (muss > 0 sein)' % (1 - np.gradient(d, axis=0)).min())
Image.fromarray(b.astype('uint8')).save(ziel)
def auf_gruen(c):
    g = Image.new('RGBA', (W, H), (126, 178, 92, 255)); g.alpha_composite(Image.fromarray(c.astype('uint8'))); return g.crop([int(z * k) for z in (180, 520, 900, 1010)]).convert('RGB')
A, B = auf_gruen(a), auf_gruen(b); v2 = Image.new('RGB', (A.width, A.height * 2 + 10), 'white'); v2.paste(A, (0, 0)); v2.paste(B, (0, A.height + 10)); v2.save(vergl)
