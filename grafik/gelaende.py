"""Platzhalter fuer den Rand der Farm: Fluss, Strasse und Angelsee, gerechnet statt gemalt. Aufruf: python grafik/gelaende.py
Fluss und Strasse sind 6 Felder lang und passen nahtlos aneinander. Der Anker liegt in der Mitte des Stuecks."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
hier = Path(__file__).parent; ziel = hier.parent / 'spiel'; js = ziel / 'src/grafik.json'; rng = np.random.default_rng(11)
glatt = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
pot = lambda n: next(p for p in (64, 128, 256, 512, 1024, 2048) if p >= n)
def rund(u, v, zellen, saat):
    """weiches Rauschen, das sich in u nach 6 Feldern wiederholt"""
    r = np.random.default_rng(saat); g = r.random((64, zellen)); x = (u % 6) / 6 * zellen; y = v * zellen / 6 + 20
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, h = glatt(x - i, 0, 1), glatt(y - j, 0, 1); q = lambda a, b: g[b % 64, a % zellen]
    return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h
def netz(bx, by, k):
    """Bildpunkte in Feldern um die Mitte. bx, by = halbe Ausdehnung in Feldern"""
    W, H = int((bx + by) * 128 * k) + 8, int((bx + by) * 64 * k) + 8; px, py = np.meshgrid(np.arange(W) - W / 2, np.arange(H) - H / 2); a, b = px / (128 * k), py / (64 * k)
    return a + b, a - b, W, H
def lage(bild, farbe, a):
    f = np.broadcast_to(np.array(farbe, 'float32') if not isinstance(farbe, np.ndarray) else farbe, bild[..., :3].shape); a = np.clip(a, 0, 1)[..., None]; unten = bild[..., 3:]; n = a + unten * (1 - a)
    bild[..., :3] = np.where(n > 0, (f * a + bild[..., :3] * unten * (1 - a)) / np.maximum(n, 1e-6), 0); bild[..., 3:] = n
def ablegen(name, b, k):
    im = Image.fromarray(np.concatenate([b[..., :3], b[..., 3:] * 255], 2).clip(0, 255).astype('uint8')); t = Image.new('RGBA', (pot(im.width), pot(im.height))); t.paste(im, (0, 0)); t.save(ziel / f'public/grafik/{name}.webp', quality=90, method=5)
    l = json.loads(js.read_text()); l[name] = dict(anker=[im.width / 2, im.height / 2], groesse=list(t.size), mass=round(1 / k, 5), sichtbar=list(im.getbbox()), platzhalter=True); js.write_text(json.dumps(l, indent=1))
def wasser(b, tief, u, v, korn):
    """tief: 0 am Ufer, waechst zur Mitte (in Feldern)"""
    lage(b, (62, 122, 34), glatt(tief, -.62, -.18) * .55); lage(b, np.stack([232 + korn * 14, 208 + korn * 14, 150 + korn * 18], 2), glatt(tief, -.30, -.12)); lage(b, (176, 140, 84), glatt(tief, -.10, -.02) * .75)
    m = glatt(tief, .0, .9)[..., None]; w = np.array((126, 214, 226)) * (1 - m) + np.array((58, 150, 204)) * m; lage(b, w + (korn * 12)[..., None], glatt(tief, -.02, .03))
    lage(b, (240, 253, 255), glatt(tief, .0, .05) * (1 - glatt(tief, .07, .15)) * .8)
    z = np.sin((v * 9 + rund(u, v, 12, 5) * 5 + np.sin(u * 2 * np.pi / 3) * .8)); lage(b, (214, 246, 252), glatt(z, .90, 1) * glatt(tief, .2, .5) * glatt(rund(u, v, 18, 9), .5, .75) * .6)
def leer(W, H): return np.zeros((H, W, 4), 'float32')
def fluss(k=1.5):
    x, y, W, H = netz(3.04, 2.1, k); b = leer(W, H); r = rund(x + 3, y, 6, 1) * .34 + rund(x + 3, y, 18, 2) * .12; wasser(b, 1.35 - np.abs(y) - r, x + 3, y, rund(x + 3, y, 48, 3) - .5); b[..., 3] *= (np.abs(x) < 3.03); ablegen('fluss', b, k)
def strasse(k=1.5):
    x, y, W, H = netz(1.3, 3.04, k); b = leer(W, H); u = y + 3; r = rund(u, x, 6, 4) * .22 + rund(u, x, 24, 5) * .12; d = .78 - np.abs(x) - r; korn = rund(u, x, 60, 6) - .5
    lage(b, (70, 128, 38), glatt(d, -.34, -.02) * .6); lage(b, np.stack([214 + korn * 26, 178 + korn * 26, 120 + korn * 24], 2), glatt(d, -.06, .06)); lage(b, (178, 138, 84), glatt(rund(u, x, 30, 7), .62, .8) * glatt(d, .02, .1) * .5)
    for s in (-.24, .24): lage(b, (168, 128, 78), (1 - glatt(np.abs(x - s), .04, .12)) * .42 * glatt(d, .05, .15))
    lage(b, (240, 226, 196), glatt(rund(u, x, 54, 8), .80, .88) * glatt(d, .02, .08) * .8); b[..., 3] *= (np.abs(y) < 3.03); ablegen('strasse', b, k)
def see(k=1.1):
    x, y, W, H = netz(3.6, 3.9, k); b = leer(W, H); a = np.arctan2(y / 3.3, x / 2.9); r = np.hypot(x / 2.9, y / 3.3) * 3.1; tief = 2.9 + .20 * np.sin(3 * a + .6) + .12 * np.sin(5 * a + 2) + .05 * np.sin(11 * a) - r
    wasser(b, tief, x, y, rund(x, y, 48, 12) - .5)
    for sx, sy, g in ((-1.2, 1.5, .26), (-.8, 1.9, .2), (1.5, -1.1, .24), (1.2, -1.6, .18), (-1.7, -.6, .2)):
        q = np.hypot(x - sx, y - sy); kerbe = np.abs(np.arctan2(y - sy, x - sx) - .5) < .28; lage(b, (52, 122, 60), glatt(-q, -g - .04, -g) * .35 * ~kerbe); lage(b, (126, 190, 82), glatt(-q, -g + .01, -g + .05) * ~kerbe)
    ablegen('see', b, k)
if __name__ == '__main__': fluss(); strasse(); see(); print('fertig')
