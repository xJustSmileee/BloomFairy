"""Gemalte Wiese, Grasbueschel und Rauschen; gemeinsam genutzt von wiese.py und szene.py."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

rng = np.random.default_rng(7); random.seed(7)

def rauschen(w, h, zelle):
    a = rng.random((h // zelle + 3, w // zelle + 3)).astype('float32')
    return np.asarray(Image.fromarray(a).resize(((w // zelle + 3) * zelle, (h // zelle + 3) * zelle), Image.BICUBIC))[:h, :w]
def glatt(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weich(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))) / 255.0

HALM = [((58, 120, 28), (128, 188, 52)), ((66, 132, 32), (150, 204, 66)), ((50, 108, 30), (108, 170, 46))]
SS = 3
def halm(d, x, y, l, neig, br, farben, alpha=255):
    """ein gebogener Grashalm, unten dunkel, oben hell"""
    u, o = farben; n = 7; pts = []
    for i in range(n + 1):
        t = i / n
        pts.append((x + neig * l * t * t, y - l * t * (1 - .12 * abs(neig) * t), br * (1 - t) ** .7))
    for i in range(n):
        t = (i + .5) / n
        f = tuple(int(u[k] + (o[k] - u[k]) * t) for k in range(3)) + (alpha,)
        (x0, y0, b0), (x1, y1, b1) = pts[i], pts[i + 1]
        d.polygon([((x0 - b0) * SS, y0 * SS), ((x0 + b0) * SS, y0 * SS), ((x1 + b1) * SS, y1 * SS), ((x1 - b1) * SS, y1 * SS)], fill=f)
def bueschel(d, x, y, g, n=9, alpha=255):
    f = random.choice(HALM)
    for i in sorted(range(n), key=lambda i: -abs(i - n / 2)):
        t = (i + .5) / n * 2 - 1
        halm(d, x + t * g * .55, y + random.uniform(-1, 2), g * random.uniform(.65, 1.05) * (1 - .35 * abs(t)), t * .75 + random.uniform(-.12, .12), g * .085, f, alpha)
def bluemchen(d, x, y, r, farbe):
    for k in range(5):
        a = 2 * math.pi * k / 5 + .3
        cx, cy = x + r * .75 * math.cos(a), y + r * .6 * math.sin(a)
        d.ellipse([(cx - r * .55) * SS, (cy - r * .5) * SS, (cx + r * .55) * SS, (cy + r * .5) * SS], fill=farbe)
    d.ellipse([(x - r * .35) * SS, (y - r * .3) * SS, (x + r * .35) * SS, (y + r * .3) * SS], fill=(250, 205, 70, 255))

def wiese(w, h):
    n = .72 * rauschen(w, h, 260) + .18 * rauschen(w, h, 90) + .10 * rauschen(w, h, 14)
    a, b, c = (np.array(k, 'float32') for k in ((116, 176, 52), (127, 186, 57), (139, 195, 65)))
    t = np.clip((n - .2) / .6, 0, 1)[..., None]
    im = np.where(t < .5, a + (b - a) * t * 2, b + (c - b) * (t * 2 - 1))
    im = Image.fromarray(im.astype('uint8')).convert('RGBA')
    ov = Image.new('RGBA', (w * SS, h * SS)); d = ImageDraw.Draw(ov)
    for _ in range(w * h // 1700):
        x, y = random.uniform(0, w), random.uniform(0, h)
        for k in range(3):
            halm(d, x + k * 5 - 5, y, random.uniform(7, 14), (k - 1) * .5, 1.5, random.choice(HALM), 120)
    im.alpha_composite(ov.resize((w, h), Image.LANCZOS)); return im
