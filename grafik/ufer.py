"""Rand der Farm aus den gemalten Bildern in grafik/ufer: Fluss, Strasse, See und die vier Jahreszeiten-Bueschel.
Aufruf: bash grafik/r.sh grafik/ufer.py [vorschau.png]
Aus rand.png (oben Wasser, Mitte Sand) werden je zwei Stuecke zu 6 Feldern (fluss, fluss_2, strasse, strasse_2), die sich abwechseln und nahtlos anschliessen.
Der Anker liegt in der Mitte des Stuecks. Ersetzt gelaende.py (das waren die gerechneten Platzhalter)."""
import json, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from gras import SS, bluemchen, bueschel
hier = Path(__file__).parent; ziel = hier.parent / 'spiel'; js = ziel / 'src/grafik.json'; liste = json.loads(js.read_text()); random.seed(8)
glatt = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
pot = lambda n: next(p for p in (64, 128, 256, 512, 1024, 2048) if p >= n)
def rund(u, v, zellen, saat):
    """weiches Rauschen, das sich in u nach 6 Feldern wiederholt"""
    r = np.random.default_rng(saat); g = r.random((64, zellen)); x = (u % 6) / 6 * zellen; y = v * zellen / 6 + 20
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, h = glatt(x - i, 0, 1), glatt(y - j, 0, 1); q = lambda a, b: g[b % 64, a % zellen]
    return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h
def netz(bx, by, k):
    W, H = int((bx + by) * 128 * k) + 8, int((bx + by) * 64 * k) + 8; px, py = np.meshgrid(np.arange(W) - W / 2, np.arange(H) - H / 2); a, b = px / (128 * k), py / (64 * k)
    return a + b, a - b, W, H
def lage(b, farbe, a):
    f = np.broadcast_to(np.asarray(farbe, 'float32'), b[..., :3].shape); a = np.clip(a, 0, 1)[..., None]; unten = b[..., 3:]; n = a + unten * (1 - a)
    b[..., :3] = np.where(n > 0, (f * a + b[..., :3] * unten * (1 - a)) / np.maximum(n, 1e-6), 0); b[..., 3:] = n
def band(oben, unten):
    """ein Streifen aus rand.png, links und rechts weich ineinander geblendet, damit er endlos laeuft"""
    a = np.asarray(Image.open(hier / 'ufer/rand.png').convert('RGB')).astype('float32')[oben:unten]; n = 90; t = glatt(np.arange(n), 0, n - 1)[None, :, None]
    o = a[:, :-n].copy(); o[:, :n] = a[:, -n:] * (1 - t) + a[:, :n] * t; return o
def holen(t, u, v):
    """Farbe aus dem Streifen. u laeuft endlos (1 = einmal herum), v von 0 bis 1"""
    H, W, _ = t.shape; x, y = (u % 1) * W, np.clip(v, 0, 1) * (H - 1.001); i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, g = (x - i)[..., None], (y - j)[..., None]; i, i2 = i % W, (i + 1) % W
    return (t[j, i] * (1 - f) + t[j, i2] * f) * (1 - g) + (t[j + 1, i] * (1 - f) + t[j + 1, i2] * f) * g
def ablegen(name, im, anker, mass):
    b = im.getbbox(); t = im.crop(b); o = Image.new('RGBA', (pot(t.width + 4), pot(t.height + 4))); o.paste(t, (2, 2)); o.save(ziel / f'public/grafik/{name}.webp', quality=88, method=5)
    liste[name] = dict(anker=[round(anker[0] - b[0] + 2, 2), round(anker[1] - b[1] + 2, 2)], groesse=list(o.size), mass=round(mass, 5), sichtbar=list(o.getbbox()), platzhalter=False); print(name, t.size, 'im Spiel', round(t.width * mass), 'x', round(t.height * mass))
bildaus = lambda b: Image.fromarray(np.concatenate([b[..., :3], b[..., 3:] * 255], 2).clip(0, 255).astype('uint8'))
def saum(im, k, orte):
    """Grasbueschel an der Kante, aufrecht und nicht mit verzerrt"""
    o = Image.new('RGBA', (im.width * SS, im.height * SS)); d = ImageDraw.Draw(o)
    for y, x, g in sorted(orte):
        bueschel(d, x, y, g * k, random.randint(6, 9))
        if random.random() < .10: bluemchen(d, x, y - g * k * .5, 1.4 * k, random.choice([(255, 250, 245, 255), (250, 170, 205, 255), (205, 160, 245, 255)]))
    im.alpha_composite(o.resize(im.size, Image.LANCZOS)); return im
wasser, sand = band(4, 284), band(306, 596); K = 3
def fluss(teil):
    x, y, W, H = netz(3.04, 2.1, K); u = x + 3; b = np.zeros((H, W, 4), 'float32'); kante = lambda u, y: 1.35 - np.abs(y) - rund(u, y, 6, 1) * .34 - rund(u, y, 18, 2) * .12; tief = kante(u, y); U = (u + 6 * teil) / 12
    lage(b, (70, 128, 38), glatt(tief, -.62, -.22) * .5); lage(b, holen(sand, U, .12 + (y % 1) * .16), glatt(tief, -.30, -.20)); lage(b, (120, 86, 48), glatt(tief, -.12, -.01) * .55)
    w = holen(wasser, U, .5 - y / 2.75); flach = (1 - glatt(tief, .0, .5))[..., None]; w = w * (1 - flach * .45) + np.array((150, 226, 226)) * flach * .45; lage(b, w, glatt(tief, -.02, .02))
    lage(b, (244, 254, 255), glatt(tief, .0, .03) * (1 - glatt(tief, .05, .11)) * .85); b[..., 3] *= np.abs(x) < 3.02
    orte = []
    for s in (-1, 1):
        for i in range(46):
            a = -2.95 + 5.9 * (i + random.random()) / 46; r = np.linspace(.6, 1.9, 200); t = kante(np.full(200, a + 3), s * r); q = s * (r[np.argmin(np.abs(t + .33 + random.uniform(-.05, .12)))]); orte.append((H / 2 + (a - q) * 32 * K, W / 2 + (a + q) * 64 * K, random.uniform(4, 7.5)))
    ablegen('fluss' + ('_2' if teil else ''), saum(bildaus(b), K, orte), (W / 2, H / 2), 1 / K)
def strasse(teil):
    x, y, W, H = netz(1.3, 3.04, K); u = y + 3; b = np.zeros((H, W, 4), 'float32'); kante = lambda u, x: .80 - np.abs(x) - rund(u, x, 6, 4) * .2 - rund(u, x, 24, 5) * .12; d = kante(u, x)
    lage(b, (70, 128, 38), glatt(d, -.32, -.02) * .5); lage(b, holen(sand, (u + 6 * teil) / 12, .52 + x / 1.85), glatt(d, -.05, .03)); lage(b, (120, 86, 48), glatt(d, -.04, .0) * (1 - glatt(d, .02, .12)) * .35); b[..., 3] *= np.abs(y) < 3.02
    orte = []
    for s in (-1, 1):
        for i in range(44):
            a = -2.95 + 5.9 * (i + random.random()) / 44; r = np.linspace(.3, 1.2, 200); t = kante(np.full(200, a + 3), s * r); q = s * r[np.argmin(np.abs(t + random.uniform(-.02, .1)))]; orte.append((H / 2 + (q - a) * 32 * K, W / 2 + (q + a) * 64 * K, random.uniform(3.5, 6.5)))
    ablegen('strasse' + ('_2' if teil else ''), saum(bildaus(b), K, orte), (W / 2, H / 2), 1 / K)
def see(breit=690):
    im = Image.open(hier / 'ufer/see.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 10] = 0; im = Image.fromarray(a); b = im.getbbox(); ablegen('see', im, ((b[0] + b[2]) / 2, b[1] + (b[3] - b[1]) * .535), breit / (b[2] - b[0]))
def zeiten():
    from bogen import zerlegen
    for namen, teile in zip((('fruehling', 'sommer'), ('herbst', 'winter')), zerlegen(hier / 'ufer/fruehling_bis_winter.png', 2, 2, .2)):
        for n, (t, _) in zip(namen, teile): f = 250 / max(t.size); q = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); ablegen('busch_' + n, q, (q.width / 2, q.height * .82), .22)
for t in (0, 1): fluss(t); strasse(t)
see(); zeiten(); js.write_text(json.dumps(liste, indent=1), newline='\n'); print('FERTIG')
if len(sys.argv) > 1:
    w = Image.open(ziel / 'public/grafik/wiese.webp').convert('RGBA'); k = Image.new('RGBA', (1500, 1000))
    for x in range(0, 1500, 512):
        for y in range(0, 1000, 512): k.paste(w.resize((512, 512)), (x, y))
    def hin(n, x, y):
        i = liste[n]; m = i['mass']; im = Image.open(ziel / f'public/grafik/{n}.webp').convert('RGBA'); im = im.resize((round(im.width * m), round(im.height * m)), Image.LANCZOS); p = (round(x - i['anker'][0] * m), round(y - i['anker'][1] * m)); e = Image.new('RGBA', k.size); e.paste(im, p); k.alpha_composite(e)
    for i in range(4): hin(['fluss', 'fluss_2'][i % 2], 100 + i * 384, 330 + i * 192)
    for i in range(4): hin(['strasse', 'strasse_2'][i % 2], 200 + i * 384, 560 - i * 192 + 330)
    hin('see', 1120, 300)
    for i, n in enumerate(('fruehling', 'sommer', 'herbst', 'winter')): hin('busch_' + n, 820 + i * 90, 560)
    k.convert('RGB').save(sys.argv[1])
