"""Macht aus dem eingepassten Gehege die Spielebenen. Aufruf in dieser Reihenfolge:
  gehege_teile.py fuss    -> gehege_fuss.png (Bodenberuehrung von Hand abgelesen, weil Zaunlatten frei schweben)
  (danach wiese.py)
  gehege_teile.py teilen  -> spiel/{hinten,vorn,boden,gras_hinten,gras_vorn}.png + anker.json, ansicht.png
Punkte sind im gemalten Bild abgelesen (Mass 1024) und werden wie beim Einpassen umgerechnet."""
import json, math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from gras import SS, glatt, halm, rauschen, weich, wiese
hier = Path(__file__).parent / 'gehege'; W = H = 1280; AX, AY = 640, 860; G, CX, CY = .92, 640, 859
P = lambda x, y: (AX + (x * 1.25 - CX) * G, AY + (y * 1.25 - CY) * G)
if sys.argv[1] == 'fuss':
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    def ell(x, y, rx, ry): a, b = P(x - rx, y - ry), P(x + rx, y + ry); d.ellipse([*a, *b], fill=255)
    for x, y in ((50, 694), (131, 733), (214, 777), (295, 816), (381, 860), (461, 896), (508, 930), (577, 896), (652, 860), (736, 816), (813, 777), (895, 733), (974, 693), (131, 648), (200, 603), (272, 560), (735, 570), (815, 605), (893, 648)): ell(x, y - 8, 16, 8)
    ell(515, 572, 180, 73); ell(307, 610, 23, 7); ell(572, 709, 36, 12)
    for x, y in ((765, 606), (800, 627), (830, 647)): ell(x, y - 3, 8, 4)
    d.polygon([P(308, 652), P(366, 681), P(378, 668), P(322, 640)], fill=255); d.polygon([P(608, 645), P(722, 704), P(764, 680), P(650, 622)], fill=255)
    im.save(hier / 'gehege_fuss.png'); sys.exit()
bau = Image.open(hier / 'gehege_eingepasst.png'); gras = Image.open(hier / 'wiese/gras.png'); boden = Image.open(hier / 'wiese/boden.png')
# Trennlinie knapp ueber den Kappen des vorderen Zauns
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(0, H), P(0, 533), P(131, 604), P(490, 798), P(498, 708), P(562, 708), P(565, 778), P(893, 604), P(1024, 533), (W, H)], fill=255)
M = np.asarray(m) > 127; innen = np.asarray(m.filter(__import__('PIL.ImageFilter', fromlist=['x']).MinFilter(9))) > 127     # 4 px Ueberlappung gegen Haarrisse
def nur(im, maske): a = np.array(im); a[..., 3] = np.where(maske, a[..., 3], 0); return Image.fromarray(a)
vorn, hinten = nur(bau, M), nur(bau, ~innen); gv, gh = nur(gras, M), nur(gras, ~M)
# Hof: getretener, weich ausgefranster Boden mit Stroh
random.seed(5)
h = Image.new('L', (W, H), 0); ImageDraw.Draw(h).polygon([P(70, 672), P(508, 902), P(954, 672), P(512, 440)], fill=255)
hof = weich(np.asarray(h).astype('float32') / 255, 34); n = .6 * rauschen(W, H, 60) + .4 * rauschen(W, H, 16); fein = rauschen(W, H, 5)[..., None]
a = glatt(hof + (n - .5) * .75, .36, .90) * .74
e = np.zeros((H, W, 4), 'uint8'); e[..., :3] = (np.array((196, 162, 92)) + (fein - .5) * 30 + (n[..., None] - .5) * 40).clip(0, 255); e[..., 3] = (a * 255).astype('uint8'); grund = Image.fromarray(e)
ov = Image.new('RGBA', (W * SS, H * SS)); d = ImageDraw.Draw(ov); ys, xs = np.nonzero(np.asarray(h) > 127)
for i in np.random.default_rng(3).choice(len(xs), 210, replace=False):
    x, y, w, l = xs[i], ys[i], random.uniform(0, math.pi), random.uniform(9, 19); dx, dy = l * math.cos(w), l * .5 * math.sin(w); f = random.choice([(236, 200, 104), (222, 180, 84), (247, 219, 138)])
    d.line([((x + 1) * SS, (y + 2) * SS), ((x + dx + 1) * SS, (y + dy + 2) * SS)], fill=(96, 78, 34, 120), width=round(2.4 * SS)); d.line([(x * SS, y * SS), ((x + dx) * SS, (y + dy) * SS)], fill=(*f, 255), width=round(2.2 * SS))
grund.alpha_composite(ov.resize((W, H), Image.LANCZOS))
schatten = np.array(boden); grund.alpha_composite(Image.fromarray(schatten))
# gemeinsam zuschneiden und so verkleinern, dass alles in 1024er-Kacheln passt
f = .9; bb = (640 - 568, 180, 640 + 568, 180 + 1000); aus = hier / 'spiel'; aus.mkdir(exist_ok=True)
rand = np.array(grund).astype('float32'); xx = np.arange(W); k = np.clip(np.minimum(xx - bb[0], bb[2] - 1 - xx) / 24, 0, 1)[None, :]; rand[..., 3] *= k * np.clip((bb[3] - 1 - np.arange(H)) / 24, 0, 1)[:, None]; grund = Image.fromarray(rand.astype('uint8'))
for name, im in (('hinten', hinten), ('vorn', vorn), ('boden', grund), ('gras_hinten', gh), ('gras_vorn', gv)):
    print('TEIL', name, im.getbbox()); im.crop(bb).resize((round((bb[2] - bb[0]) * f), round((bb[3] - bb[1]) * f)), Image.LANCZOS).save(aus / f'{name}.png')
(aus / 'anker.json').write_text(json.dumps({'anker': [(AX - bb[0]) * f, (AY - bb[1]) * f], 'f': f}))
s = wiese(W, H)
for im in (grund, hinten, gh, vorn, gv): s.alpha_composite(im)
s.convert('RGB').save(hier / 'ansicht.png')
probe = Image.new('RGBA', (W, H)); probe.alpha_composite(hinten); probe.alpha_composite(vorn); u = np.abs(np.array(probe).astype(int) - np.array(bau).astype(int)); print('TEIL zusammengesetzt gegen Original, groesste Abweichung deckender Punkte', u[np.asarray(bau)[..., 3] > 250].max())
