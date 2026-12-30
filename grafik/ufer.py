"""Rand der Farm aus den gemalten Bildern in grafik/ufer: Fluss, Strasse, See und die vier Jahreszeiten-Bueschel.
Aufruf: bash grafik/r.sh grafik/ufer.py [vorschau.png]
See: angelsee.png (ein Bild mit Huette und Steg). Aus rand.png (oben Wasser, Mitte Sand) werden je zwei Stuecke zu 6 Feldern (fluss, fluss_2, strasse, strasse_2), die sich abwechseln und nahtlos anschliessen.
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
def see(mass=.43):
    """See, Ufer, Huette und Steg sind EIN gemaltes Bild, damit alles glaubwuerdig steht. Anker = Mitte des Sees bei (885, 530) im Gemaelde."""
    im = Image.open(hier / 'ufer/angelsee.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 10] = 0
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; a[..., 3] = (a[..., 3] * glatt(np.hypot((x - 790) / 52, (y - 200) / 26), .75, 1.05)).astype('uint8')  # Gras weg, wo der Weg auf den ersten Trittstein trifft
    ablegen('see', Image.fromarray(a), (885, 530), mass)
def planke():
    """Laufplanke vom Schiffssteg aufs Schiff, ausgeschnitten aus einem gemalten Brett des Stegs"""
    s = Image.open(ziel / 'public/grafik/steg.webp').convert('RGBA'); p = [(215, 71), (250, 91), (120, 157), (86, 137)]; W, H = 190, 110; ox, oy = 76, 62
    def flaeche(dy):
        m = Image.new('L', (s.width * 2, s.height * 2)); ImageDraw.Draw(m).polygon([(x * 2, (y + dy) * 2) for x, y in p], fill=255); return m.resize(s.size, Image.LANCZOS)
    o = Image.new('RGBA', s.size)
    for dy in range(9, 0, -1): o.paste((128, 74, 34, 255) if dy < 8 else (84, 46, 24, 255), (0, 0), flaeche(dy))
    o.paste(s, (0, 0), flaeche(0)); d = ImageDraw.Draw(o)
    for q in (.2, .4, .6, .8):
        a, b = [(p[i][0] + (p[j][0] - p[i][0]) * q, p[i][1] + (p[j][1] - p[i][1]) * q) for i, j in ((0, 3), (1, 2))]; d.line([(a[0], a[1] + 2), (b[0], b[1] + 2)], fill=(112, 64, 30, 255), width=5); d.line([a, b], fill=(226, 160, 86, 255), width=4)
    ablegen('planke', o.crop((ox, oy, ox + W, oy + H)), (168 - ox, 114 - oy), 1 / K)
def zeiten():
    from bogen import zerlegen
    for namen, teile in zip((('fruehling', 'sommer'), ('herbst', 'winter')), zerlegen(hier / 'ufer/fruehling_bis_winter.png', 2, 2, .2)):
        for n, (t, _) in zip(namen, teile): f = 250 / max(t.size); q = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); ablegen('busch_' + n, q, (q.width / 2, q.height * .82), .22)
def pfad(name, mitte, punkte, bx, by, saat, offen=()):
    """Trampelpfad oder Platz aus dem gemalten Sand. punkte = (x, y, Radius) in Feldern der Karte, dazwischen laeuft der Weg. mitte = Ort des Ankers.
    offen = (x, y, Radius): hier muendet der Weg in einen anderen, dort waechst kein Gras dazwischen."""
    x, y, W, H = netz(bx, by, K); X, Y = x + mitte[0], y + mitte[1]; b = np.zeros((H, W, 4), 'float32'); d = np.full(X.shape, -9.)
    for (x0, y0, r0), (x1, y1, r1) in zip(punkte, punkte[1:] or punkte):
        lx, ly = x1 - x0, y1 - y0; t = np.clip(((X - x0) * lx + (Y - y0) * ly) / max(1e-6, lx * lx + ly * ly), 0, 1); d = np.maximum(d, r0 + (r1 - r0) * t - np.hypot(X - x0 - t * lx, Y - y0 - t * ly))
    d = d - rund(X, Y, 9, saat) * .16 - rund(X, Y, 26, saat + 1) * .10 + .08; tri = np.abs((Y / 1.6) % 1 * 2 - 1); zu = np.ones(X.shape)
    for ox, oy, r in offen: zu = np.minimum(zu, glatt(np.hypot(X - ox, Y - oy), r * .7, r))
    lage(b, (70, 128, 38), glatt(d, -.24, -.02) * .5 * zu); lage(b, holen(sand, X / 9, .05 + tri * .22), glatt(d, -.04, .04) * zu + glatt(d, -.04, .22) * (1 - zu)); lage(b, (120, 86, 48), glatt(d, -.04, .0) * (1 - glatt(d, .02, .12)) * .3 * zu)
    orte = []; r = np.random.default_rng(saat); kante = np.argwhere((d > -.05) & (d < .0) & (zu > .9))
    for j, i in kante[r.permutation(len(kante))[:int(len(kante) / (K * K * 13))]]: orte.append((float(j), float(i), random.uniform(3.2, 6)))
    ablegen(name, saum(bildaus(b), K, orte), (W / 2, H / 2), 1 / K)
def strassenende():
    """Das untere Ende der Strasse: laeuft vor dem Fluss in einem runden Ladeplatz aus, statt ins Wasser zu fuehren"""
    im = Image.open(ziel / 'public/grafik/strasse.webp').convert('RGBA'); i = liste['strasse']; px, py = np.meshgrid(np.arange(im.width) - i['anker'][0], np.arange(im.height) - i['anker'][1])
    y = px / (128 * K) - py / (64 * K); a = np.array(im).astype('float32'); a[..., 3] *= glatt(y, -1.15, -.75); o = Image.fromarray(a.clip(0, 255).astype('uint8')); ablegen('strasse_ende', o, i['anker'], 1 / K)
def anleger():
    """Schiffssteg mit Pfaehlen im Fluss: das obere Ende liegt auf dem Ufer, zwei Drittel stehen im Wasser. Anker = Mitte des Stegs."""
    g = .86; s = Image.open(ziel / 'public/grafik/steg.webp').convert('RGBA'); s = s.crop(s.getbbox()).transpose(Image.FLIP_LEFT_RIGHT); s = s.resize((round(s.width * g), round(s.height * g)), Image.LANCZOS); W, H = s.width + 120, s.height + 120; ox, oy = 60, 50
    nass = [(.043, .775, 15 * g), (.34, .99, 16 * g), (.653, .785, 15 * g)]; land = [(.951, .565, 15 * g)]; ort = lambda f: (ox + f[0] * s.width, oy + f[1] * s.height, f[2]); nass, land = [ort(f) for f in nass], [ort(f) for f in land]
    from PIL import ImageFilter
    o = Image.new('RGBA', (W, H)); e = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(e); (ax, ay, _), (bx, by, _), (cx, cy, _) = nass; d.polygon([(ax + 6, ay - 8), (bx + 6, by - 8), (cx + 6, cy - 8), (cx + ax - bx + 6, cy + ay - by - 8)], fill=(8, 60, 92, 150)); o = Image.alpha_composite(o, e.filter(ImageFilter.GaussianBlur(7)))
    e = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(e)
    for x, y, r in nass:
        for i in range(6): b = r * (1 - i * .1); z = (-1) ** i * r * .22; d.ellipse([x - b + z, y - 8 + i * r * .55, x + b + z, y - 8 + i * r * .55 + r * .42], fill=(70, 48, 40, 115 - i * 15))
    for x, y, r in land: d.ellipse([x - r * 2, y - r * .8, x + r * 2.6, y + r * .7], fill=(40, 60, 20, 110))
    o = Image.alpha_composite(o, e.filter(ImageFilter.GaussianBlur(1.8))); a = np.array(s).astype('float32')
    for x, y, r in nass:
        j, i = np.mgrid[0:s.height, 0:s.width]; k = np.clip((j - (y - oy - 14)) / 14, 0, 1); m = (np.abs(i - x + ox) < r + 6) & (j > y - oy - 14); q = np.where(m, .35 + k * .5, 0)[..., None]; a[..., :3] = a[..., :3] * (1 - q) + np.array((22, 120, 160)) * q; a[..., 3] *= np.where(m, 1 - k ** 1.5, 1)
    o.alpha_composite(Image.fromarray(a.clip(0, 255).astype('uint8')), (ox, oy)); e = Image.new('RGBA', (W * 2, H * 2)); d = ImageDraw.Draw(e)
    for x, y, r in nass:
        y -= r * .7
        for q, al, w in ((1.35, 235, 5), (2.1, 120, 3)): d.arc([(x - r * q) * 2, (y - r * q * .45) * 2, (x + r * q) * 2, (y + r * q * .45) * 2], -12 if q < 2 else 10, 192 if q < 2 else 170, fill=(225, 250, 255, al), width=w)
    o = saum(Image.alpha_composite(o, e.resize((W, H), Image.LANCZOS)), K, [(y + 3 + dy, x + dx, h) for x, y, r in land for dx, dy, h in ((-9, 0, 6), (8, 1, 7), (0, 3, 5))])
    i = liste['steg']; ablegen('anleger', o, (ox + s.width - (i['anker'][0] - 2) * g, oy + (i['anker'][1] - 2) * g), 1 / K)
for t in (0, 1): fluss(t); strasse(t)
strassenende(); pfad('ladeplatz', (37.5, .3), [(37.5, .25, 1.2)], 1.7, 1.7, 21, [(37.5, 1.3, 1.15), (36.4, -.2, .6)]); pfad('uferweg', (34, -.7), [(31.45, -.88, .6), (32.6, -.62, .46), (34.6, -.72, .44), (36.9, -.05, .55)], 3.4, 1.6, 31, [(37.0, .05, 1.05)]); anleger(); planke()
pfad('seeweg', (39.75, 8.1), [(37.75, 8.4, .4), (39.2, 8.52, .32), (40.1, 8.55, .31), (40.75, 8.4, .30), (41.2, 8.02, .28)], 2.4, 1.1, 41, [(37.7, 8.4, 1.0)])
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
