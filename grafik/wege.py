# Wege zum Aneinanderlegen. Aus den gemalten Bildern entstehen schlichte Platten ohne Blumen, dazu Gras und seltene Blümchen für die offenen Ränder. Vorbild: andere Spiele zeigen Verzierung nur am Rand eines Weges, nie an jeder Nahtstelle.
# Aufruf aus dem Hauptordner:  bash grafik/r.sh grafik/wege.py [vorschau.png]
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
class nd:
    """die paar Bildfunktionen, die hier gebraucht werden, nur mit Pillow und NumPy"""
    @staticmethod
    def _filter(m, art, n):
        im = Image.fromarray((np.asarray(m) * 255).astype('uint8'))
        for _ in range(n): im = im.filter(art(3))
        return np.asarray(im) > 127
    @staticmethod
    def binary_dilation(m, iterations=1): return nd._filter(m, ImageFilter.MaxFilter, iterations)
    @staticmethod
    def binary_opening(m, iterations=1): return nd._filter(nd._filter(m, ImageFilter.MinFilter, iterations), ImageFilter.MaxFilter, iterations)
    @staticmethod
    def binary_fill_holes(m):
        im = Image.fromarray(np.pad(np.asarray(m), 1).astype('uint8') * 255).copy(); ImageDraw.floodfill(im, (0, 0), 128); return (np.asarray(im) != 128)[1:-1, 1:-1]
    @staticmethod
    def label(m):
        im = Image.fromarray(np.asarray(m).astype('int32') * -1, 'I'); a = np.array(im); n = 0
        for y, x in zip(*np.nonzero(a)):
            if a[y, x] != -1: continue
            n += 1; stapel = [(y, x)]; a[y, x] = n
            while stapel:
                v, u = stapel.pop()
                for p, q in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                    if 0 <= p < a.shape[0] and 0 <= q < a.shape[1] and a[p, q] == -1: a[p, q] = n; stapel.append((p, q))
        return a, n
    @staticmethod
    def sum(m, marken, nummern): return [int((np.asarray(m) & (marken == i)).sum()) for i in nummern]
HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = HIER + '/../spiel/public/grafik/'; LISTE = HIER + '/../spiel/src/grafik.json'; ORIG = HIER + '/deko/wege_original/'
B, H, MX, MY = 512, 256, 256, 116       # Bildgröße und Mitte des Feldes darin, 3 Bildpunkte je Spielpunkt
def laden(n): return np.asarray(Image.open(ORIG + n + '.webp').convert('RGBA')).astype(float)
def farbe(a):
    hsv = np.asarray(Image.fromarray(a[..., :3].astype('uint8')).convert('HSV')).astype(int); return hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
def verschoben(a, dx, dy): return np.asarray(Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').transform((a.shape[1], a.shape[0]), Image.AFFINE, (1, 0, -dx, 0, 1, -dy), Image.BILINEAR)).astype(float)
def weich(m, r): return np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)[..., None] / 255
def abbilden(a, quelle, ziel):
    """drei Punkte der Vorlage auf drei Punkte im Bild legen"""
    q = np.array([[x, y, 1] for x, y in ziel], float); m = np.linalg.solve(q, np.array(quelle, float)).T   # Ziel -> Quelle
    v = a.copy(); v[..., :3] *= v[..., 3:] / 255; im = Image.fromarray(v.clip(0, 255).astype('uint8'), 'RGBA')
    gross = im.resize((im.width * 2, im.height * 2), Image.LANCZOS); o = np.asarray(gross.transform((B, H), Image.AFFINE, (m * 2).ravel(), Image.BICUBIC)).astype(float)
    o[..., :3] = np.where(o[..., 3:] > 0, o[..., :3] * 255 / np.maximum(o[..., 3:], 1), 0).clip(0, 255); return o
def sichern(n, a, mass=1 / 3, anker=(MX, MY)):
    im = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA'); im.save(ZIEL + n + '.webp', quality=92, method=6); l, o, r, u = im.getbbox() or (0, 0, 1, 1)
    G[n] = {'anker': list(anker), 'groesse': [im.width, im.height], 'mass': round(mass, 5), 'sichtbar': [l, o, r, u], 'platzhalter': False}; return im
G = json.load(open(LISTE, encoding='utf8'))
# ---- Holz: das mittlere Brettpaar trägt keine Blumen. Dreimal genau im Feldmaß wiederholt ergibt es eine Platte, die nahtlos anschließt.
h = laden('weg_holz'); hue, sat, val = farbe(h); da = h[..., 3] > 40
DX, DY = 65.6, 36.2 # zwei Bretter weiter
bunt = da & (((hue > 48) & (hue < 175) & (sat > .28)) | (((hue > 300) | (hue < 8)) & (sat > .12)) | ((sat < .2) & (val > .8)))
bunt = nd.binary_opening(bunt, iterations=1); m, n = nd.label(nd.binary_dilation(bunt, iterations=7)); gr = nd.sum(bunt, m, range(1, n + 1)); blumen = np.isin(m, [i + 1 for i, g in enumerate(gr) if g > 500]); blumen = nd.binary_fill_holes(blumen)
yy, xx = np.mgrid[:h.shape[0], :h.shape[1]]; oben = blumen & (yy < 108); unten = blumen & (yy >= 108)
ECK = dict(l=(15, 101), o=(196, 13))
def boden(a): # Mitte der Oberseite kommt genau auf die Feldmitte, die Platte füllt das Feld
    l, o = ECK['l'], ECK['o']; q = (l[0] + 3 * DX, l[1] + 3 * DY)
    return abbilden(a, [l, o, q], [(MX - 192, MY), (MX, MY - 96), (MX, MY + 96)])
DICKE = 20 # so weit schauen die Brettkanten vorn heraus; alles außerhalb der Platte fällt weg
form = Image.new('L', (B * 2, H * 2)); ImageDraw.Draw(form).polygon([(2 * x, 2 * y) for x, y in ((MX - 194, MY), (MX, MY - 97), (MX + 194, MY), (MX + 194, MY + 9), (MX + 6, MY + 97 + 9), (MX, MY + 97 + DICKE), (MX - 194, MY + DICKE))], fill=255)
def ueber(oben_, unten_):
    a, b = oben_[..., 3:] / 255, unten_[..., 3:] / 255; z = a + b * (1 - a); return np.concatenate([(oben_[..., :3] * a + unten_[..., :3] * b * (1 - a)) / np.maximum(z, 1e-6), z * 255], -1)
ganz = boden(h); ty, tx = np.mgrid[:B // 2, :B]; quer = ((tx - MX + 192) / 192 + (ty - MY) / 96) / 2 * 3 # 0 bis 3 quer zu den Brettern
paar = ganz.copy(); paar[..., 3] *= ((quer >= 1) & (quer < 2)); holz = np.zeros_like(ganz)
for i in (-1, 0, 1, 2): holz = ueber(verschoben(paar, i * 64, i * 32), holz)
holz = ueber(holz, verschoben(holz, 30, -15)) # Brettenden bis an den Feldrand verlängern
holz[..., 3] *= np.asarray(form.resize((B, H), Image.LANCZOS)) / 255; sichern('weg_holz', holz)
for n, ma in (('weg_blume_hinten', oben), ('weg_blume_vorn', unten)):
    fein = nd.binary_dilation(bunt & ma, iterations=2); a = h.copy(); a[..., 3] *= weich(fein, .8)[..., 0]; sichern(n, boden(a))
# ---- Stein: bleibt wie gemalt, füllt nur das Feld genau aus
for n in ('weg_stein', 'weg_blumen'): sichern(n, abbilden(laden(n), [(2, 104), (180, 5), (180, 194)], [(MX - 188, MY + 1), (MX, MY - 94), (MX, MY + 94)]))
# ---- Gras für die offenen Ränder: wie am Acker, aber ohne die Blümchen
for wo in ('vorn', 'hinten'):
    im = Image.open(ZIEL + f'feld_rand_{wo}.webp').convert('RGBA'); a = np.asarray(im).astype(float); hue, sat, val = farbe(a); gras = (hue > 65) & (hue < 160) & (sat > .3); a[..., 3] *= weich(nd.binary_opening(gras & (a[..., 3] > 20)), .7)[..., 0]
    g = G['feld_rand_' + wo]; sichern('weg_rand_' + wo, a, g['mass'], g['anker'])
with open(LISTE, 'w', encoding='utf8', newline='\n') as f: json.dump(G, f, ensure_ascii=False, indent=1)
if len(sys.argv) > 1:
    W = Image.new('RGB', (1700, 1000), (124, 184, 58)); bild = lambda n: Image.open(ZIEL + n + '.webp').convert('RGBA')
    def setze(n, px, py, spiegel=False, f=.5):
        im = bild(n); g = G[n]; k = g['mass'] * 3 * f; ax = g['anker'][0]
        if spiegel: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); W.paste(im, (round(px - ax * k), round(py - g['anker'][1] * k)), im)
    for t, n in enumerate(['weg_holz', 'weg_stein', 'weg_blumen', 'weg_blume_hinten', 'weg_blume_vorn']): setze(n, 130 + t * 235, 80, f=.6)
    for t, art in enumerate(['holz', 'stein', 'blumen']):
        l = {(x, 0) for x in range(5)} | {(2, y) for y in range(-2, 3)} | {(3, 1), (3, 2)}
        for x, y in sorted(l, key=lambda q: q[0] - q[1]):
            px, py = 60 + t * 560 + (x + y + 1) * 96, 520 + (x - y) * 48
            setze('weg_' + art, px, py, art != 'holz' and (x + y) % 2 == 1)
            for i, (a, b) in enumerate([(1, 0), (0, -1), (0, 1), (-1, 0)]):
                if (x + a, y + b) in l: continue
                wo = 'vorn' if i < 2 else 'hinten'; setze('weg_rand_' + wo, px, py, i % 2 == 1)
                if (x * 5 + y * 3 + i * 4) % 11 == 0: setze('weg_blume_' + wo, px, py, i in (1, 2))
    W.save(sys.argv[1])
