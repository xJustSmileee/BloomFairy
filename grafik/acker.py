"""Macht aus dem gemalten Ackerstueck einzelne Felder, die nahtlos aneinanderpassen, und Grasraender zur Wiese.
Aufruf: bash grafik/r.sh grafik/acker.py [pruefen]      (Vorlage zum Malen: ackervorlage.py)
Schreibt feld, feld_2 .. feld_4 (gewoehnlich), feld_5 (selten, mit Regenwurm), feld_rand_vorn (Kante unten rechts), feld_rand_hinten (Kante oben rechts); links werden sie im Spiel gespiegelt."""
import json, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from gras import SS, bluemchen, bueschel, glatt, rauschen, weich
hier = Path(__file__).parent; nur = 'pruefen' in sys.argv; random.seed(11); F = 3.4; RAND = .055
# --- 1. gerade ziehen: x nach rechts, y nach unten, beides wie im Spiel. Ecken im gemalten Bild: links, oben, rechts, unten
N = 1200; ECKEN = [(63, 664.5), (626.5, 364), (1195, 664.5), (627, 958)]
def koeff(ziel, quell):
    M, b = [], []
    for (x, y), (X, Y) in zip(ziel, quell): M += [[x, y, 1, 0, 0, 0, -X * x, -X * y], [0, 0, 0, x, y, 1, -Y * x, -Y * y]]; b += [X, Y]
    return np.linalg.solve(np.array(M, float), np.array(b, float))
flach = np.asarray(Image.open(hier / 'feld/feld_gemalt.png').convert('RGB').transform((N, N), Image.PERSPECTIVE, koeff([(0, 0), (0, N), (N, N), (N, 0)], ECKEN), Image.BICUBIC)).astype('float32')
# Furchen (dunkle Linien), gemessen bei x = 250, 600, 950
FURCHEN = np.array([(28, 35, 38), (206, 220, 225), (382, 409, 414), (572, 588, 608), (742, 749, 770), (909, 918, 931), (1067, 1083, 1094)], float)
GERADE = [np.polyfit((250, 600, 950), f, 1) for f in FURCHEN]
def probe(u, v, x0, k):
    """Farbe an der Stelle u, v (0 bis 1 im Feld) fuer den Ausschnitt ab x0 und Furche k"""
    x = x0 + u * 600; q = np.clip(v * 4 + k, 0, 6); i = np.clip(np.floor(q).astype(int), 0, 5); t = q - i; m = np.array([g[0] for g in GERADE]); b = np.array([g[1] for g in GERADE]); xx = np.clip(x, 0, N - 1)
    y = (m[i] * xx + b[i]) * (1 - t) + (m[i + 1] * xx + b[i + 1]) * t + np.where(v * 4 + k < 0, (v * 4 + k) * 170, 0) + np.where(v * 4 + k > 6, (v * 4 + k - 6) * 170, 0)
    sp = lambda a: np.abs(np.where(a > N - 9, 2 * (N - 9) - a, np.where(a < 8, 16 - a, a)))           # am Bildrand spiegeln
    x, y = sp(x), sp(y); x0_, y0_ = np.floor(x).astype(int), np.floor(y).astype(int); a, c = (x - x0_)[..., None], (y - y0_)[..., None]
    return (flach[y0_, x0_] * (1 - a) + flach[y0_, x0_ + 1] * a) * (1 - c) + (flach[y0_ + 1, x0_] * (1 - a) + flach[y0_ + 1, x0_ + 1] * a) * c
# --- 2. Felder
W, H, FEIN = 512, 256, 3
yy, xx = np.mgrid[0:H * FEIN, 0:W * FEIN] / FEIN; a = (xx - W / 2) / (64 * F); b = (yy - H / 2) / (32 * F); U, V = (a + b) / 2 + .5, (a - b) / 2 + .5
def feld(x0, k, saat):
    farbe = probe(U, V, x0, k); r = np.random.default_rng(saat)
    n = .6 * rauschen(W * FEIN, H * FEIN, 40) + .4 * rauschen(W * FEIN, H * FEIN, 14); weg = np.hypot(np.maximum(np.maximum(-U, U - 1), 0), np.maximum(np.maximum(-V, V - 1), 0))      # Ecken rund
    alpha = 1 - glatt(weg + (n - .5) * .05, RAND * .25, RAND * .75); farbe *= (1 - .28 * glatt(weg, 0, RAND))[..., None]
    return Image.fromarray(np.dstack([farbe.clip(0, 255), alpha * 255]).astype('uint8')).resize((W, H), Image.LANCZOS)
felder = [feld(0, 0, 1), feld(0, 2, 2), feld(285, 0, 3), feld(290, 1, 4), feld(600, 2, 5)]
# --- 3. Grasraender: Bueschel entlang einer Kante, die Mitte des Feldes liegt links in der Mitte
def rand(vorn):
    w = h = 256; my = h / 2; p = lambda t, r: ((t * 64 + r * 32 / 1) * F * 1.0, my + ((1 - t) * 32 if vorn else -(1 - t) * 32) * F + (r * 16 if vorn else -r * 16) * F)
    o = Image.new('RGBA', (w * SS, h * SS)); d = ImageDraw.Draw(o); l = []
    for i in range(17):
        t = (i + random.random()) / 17; r = random.uniform(-.02, .07) if vorn else random.uniform(.04, .12); l.append(p(t, r))
    l += [p(0, .06), p(1, .06)] if vorn else [p(0, .10), p(1, .08)]                # die Ecken gut zudecken
    for x, y in sorted(l, key=lambda q: q[1]):
        x = min(max(x, 6), 236); g = random.uniform(13, 25) if vorn else random.uniform(12, 21); bueschel(d, x, y + 3, g, random.randint(6, 9))
        if random.random() < .10: bluemchen(d, x + random.uniform(-5, 5), y - g * .5, random.uniform(3.6, 5), random.choice([(255, 250, 245, 255), (250, 170, 205, 255), (205, 160, 245, 255)]))
    return o.resize((w, h), Image.LANCZOS)
raender = dict(vorn=rand(True), hinten=rand(False)); print('Raender', {k: v.getbbox() for k, v in raender.items()}, 'Felder', [f.getbbox() for f in felder])
# --- 4. Vorschau: 4 x 3 Felder und ein einzelnes auf der Wiese
wahl = lambda x, y: 4 if (x * 7 + y * 5) % 9 == 4 else (x * 3 + y * 5 + (x * y) % 3) % 4
def vorschau():
    w = Image.open(hier.parent / 'spiel/public/grafik/wiese.webp').convert('RGBA').resize((2048, 2048)).crop((0, 0, 1900, 1150)); orte = [(x, y) for x in range(4) for y in range(3)] + [(5, -1)]
    lage = lambda x, y: (620 + (x + y) * 64 * F, 440 - (y - x) * 32 * F)
    for x, y in orte: X, Y = lage(x, y); w.alpha_composite(felder[wahl(x, y)], (round(X - W / 2), round(Y - H / 2)))
    for x, y in orte:
        X, Y = lage(x, y)
        for dx, dy, n, sp in ((0, 1, 'hinten', 0), (-1, 0, 'hinten', 1), (1, 0, 'vorn', 0), (0, -1, 'vorn', 1)):
            if (x + dx, y + dy) in orte: continue
            q = raender[n]; q = q.transpose(Image.FLIP_LEFT_RIGHT) if sp else q; w.alpha_composite(q, (round(X - (256 if sp else 0)), round(Y - 128)))
    w.convert('RGB').save(hier / 'feld/vorschau.png')
vorschau()
if nur: sys.exit()
js = hier.parent / 'spiel/src/grafik.json'; liste = json.loads(js.read_text())
def ablegen(n, im, anker): im.save(hier.parent / f'spiel/public/grafik/{n}.webp', quality=88, method=6); liste[n] = dict(anker=anker, groesse=list(im.size), mass=round(1 / F, 5), sichtbar=list(im.getbbox()), platzhalter=False)
for i, f in enumerate(felder): ablegen('feld' if i == 0 else f'feld_{i + 1}', f, [W / 2, H / 2])
for n, r in raender.items(): ablegen(f'feld_rand_{n}', r, [0, 128])
js.write_text(json.dumps(liste, indent=1), newline='\n'); print('FERTIG Acker')
