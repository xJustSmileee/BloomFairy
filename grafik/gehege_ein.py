"""Bringt ein gemaltes Gehege (3 x 3, nur Zaun, Stall, Trog, sonst durchsichtig) ins Spiel: hinten, vorn, Boden mit Stroh, Gras.
Aufruf: bash grafik/r.sh grafik/gehege_ein.py <einstellung.json> [pruefen]     danach: grafik/vorlage_ein.py sammeln
Einstellung: name (gehege_schaf), gross, dx, dy, zaun (Hoehe des vorderen Zauns ueber der Bodenkante, Punkte), ecke (Hoehe des vorderen Eckpfostens), seite (Hoehe der Pfosten links und rechts), rand (Abstand der Zaunlinie vom Feldrand),
  schwebt [[x0, y0, x1, y1]] (hier haengt etwas in der Luft, zum Beispiel Kokons)"""
import json, math, random, runpy, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
hier = Path(__file__).parent; ein = Path(sys.argv[1]); e = json.loads(ein.read_text(encoding='utf8')); n = e['name']; nur = 'pruefen' in sys.argv; aus = hier.parent / 'spiel/public/grafik'
W, H, AX, AY, UNTEN = 1280, 1024, 640, 680, 60                                          # unten etwas Platz fuer weiche Schatten
pot = lambda n: next(p for p in (64, 128, 256, 512, 1024, 2048) if p >= n)
im = np.array(Image.open(ein.parent / f'{n}.png').convert('RGBA')); im[im[..., 3] < 14] = 0; q = Image.fromarray(im)
kasten = lambda i: Image.fromarray(((np.asarray(i)[..., 3] > 90) * 255).astype('uint8')).getbbox()
z = Image.open(hier / f'vorlagen/{n}.png').convert('RGBA').getbbox(); b = kasten(q); s = (z[2] - z[0]) / (b[2] - b[0]) * e.get('gross', 1); ox, oy = (z[0] + z[2] - (b[0] + b[2]) * s) / 2 + e.get('dx', 0), z[3] - b[3] * s + e.get('dy', 0)
a = im.astype('float32'); a[..., :3] *= a[..., 3:] / 255; gr = (round(q.width * s), round(q.height * s)); k = np.stack([np.asarray(Image.fromarray(a[..., c]).resize(gr, Image.LANCZOS)) for c in range(4)], -1).clip(0, 255)
k[..., :3] = np.where(k[..., 3:] > 0, k[..., :3] / np.maximum(k[..., 3:], 1) * 255, 0); bau = Image.new('RGBA', (W, H)); bau.paste(Image.fromarray(k.clip(0, 255).astype('uint8')), (round(ox), round(oy)))
print(n, 'Vorlage', z, 'gemalt', kasten(bau), 'Massstab', round(s, 3))
# vorderer Zaun: alles ab knapp ueber seinen Pfosten
r = e.get('rand', 40); zaun, ecke, seite = e.get('zaun', 84), e.get('ecke', 110), e.get('seite', 95); R, U = 576 - r, (576 - r) / 2; li, re = AX - R, AX + R
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(0, H), (0, AY - seite), (li + 26, AY - seite), (li + 26, AY + 13 - zaun), (AX - 34, AY + U - 17 - zaun), (AX - 34, AY + U - ecke), (AX + 34, AY + U - ecke), (AX + 34, AY + U - 17 - zaun), (re - 26, AY + 13 - zaun), (re - 26, AY - seite), (W, AY - seite), (W, H)], fill=255)
for p in e.get('hinten', []): ImageDraw.Draw(m).polygon([tuple(x) for x in p], fill=0)       # was trotzdem nach hinten gehoert, zum Beispiel ein Trog dicht am Zaun
M = np.asarray(m) > 127; innen = np.asarray(m.filter(ImageFilter.MinFilter(9))) > 127
def teil(i, maske): x = np.array(i); x[..., 3] = np.where(maske, x[..., 3], 0); return Image.fromarray(x)
vorn, hinten = teil(bau, M), teil(bau, ~innen); fest = np.asarray(bau)[..., 3] > 127
# Bodenberuehrung: je Spalte der unterste Punkt, schwebende Latten zaehlen nicht mit
fuss = np.zeros((H, W), bool)
def unten(maske, gilt, d):
    for x in np.nonzero(maske.any(0))[0]:
        y = np.nonzero(maske[:, x])[0].max()
        if any(p[0] <= x <= p[2] and p[1] <= y <= p[3] for p in e.get('schwebt', [])): continue
        w = abs(x - AX) / R + abs(y - AY) / U
        if gilt(w, y): fuss[max(y - d, 0):y + 1, x] = True
unten(fest & M, lambda w, y: w > .985 and y > AY - 12, 12); unten(fest & ~M, lambda w, y: w < 1.0, 14)
tmp = Path(tempfile.mkdtemp()); bau.save(tmp / 'x.png'); Image.fromarray((fuss * 255).astype('uint8')).save(tmp / 'f.png'); alt = sys.argv
sys.argv = [str(hier / 'wiese.py'), str(tmp / 'x.png'), str(hier / f'vorlagen/{n}.json'), str(tmp / 'f.png'), str(tmp / 'w')]; runpy.run_path(sys.argv[0], run_name='__main__'); sys.argv = alt
gras, boden = Image.open(tmp / 'w/gras.png'), Image.open(tmp / 'w/boden.png'); gv, gh = teil(gras, M), teil(gras, ~M)
# Hof: getretener Boden mit weich ausgefranstem Rand und Stroh
from gras import SS, glatt, rauschen, weich
random.seed(5); h = Image.new('L', (W, H), 0); ImageDraw.Draw(h).polygon([(li + 14, AY), (AX, AY + U - 8), (re - 14, AY), (AX, AY - U + 8)], fill=255); hof = weich(np.asarray(h).astype('float32') / 255, 34); nn = .6 * rauschen(W, H, 60) + .4 * rauschen(W, H, 16); korn = rauschen(W, H, 5)[..., None]
al = glatt(hof + (nn - .5) * .75, .36, .90) * .74; g = np.zeros((H, W, 4), 'uint8'); g[..., :3] = (np.array(e.get('hof', (196, 162, 92))) + (korn - .5) * 30 + (nn[..., None] - .5) * 40).clip(0, 255); g[..., 3] = (al * 255).astype('uint8'); grund = Image.fromarray(g)
ov = Image.new('RGBA', (W * SS, H * SS)); d = ImageDraw.Draw(ov); ys, xs = np.nonzero(np.asarray(h) > 127)
for i in np.random.default_rng(3).choice(len(xs), 210, replace=False):
    x, y, w, l = xs[i], ys[i], random.uniform(0, math.pi), random.uniform(9, 19); dx, dy = l * math.cos(w), l * .5 * math.sin(w); f = random.choice([(236, 200, 104), (222, 180, 84), (247, 219, 138)])
    d.line([((x + 1) * SS, (y + 2) * SS), ((x + dx + 1) * SS, (y + dy + 2) * SS)], fill=(96, 78, 34, 120), width=round(2.4 * SS)); d.line([(x * SS, y * SS), ((x + dx) * SS, (y + dy) * SS)], fill=(*f, 255), width=round(2.2 * SS))
grund.alpha_composite(ov.resize((W, H), Image.LANCZOS)); grund.alpha_composite(boden)
w = Image.open(aus / 'wiese.webp').convert('RGBA'); an = Image.new('RGBA', (W, H))
for x in range(0, W, w.width):
    for y in range(0, H, w.height): an.paste(w, (x, y))
for i in (grund, hinten, gh): an.alpha_composite(i)
v = Image.new('RGBA', (W, H)); v.alpha_composite(vorn); v.alpha_composite(gv); an.alpha_composite(v)
if nur:
    d = ImageDraw.Draw(an); d.line([(64, AY), (AX, AY + 288), (W - 64, AY), (AX, AY - 288), (64, AY)], fill=(255, 255, 255, 255), width=2); rot = np.zeros((H, W, 4), 'uint8'); rot[(np.asarray(vorn)[..., 3] > 127)] = (255, 0, 0, 70); an.alpha_composite(Image.fromarray(rot))
an.convert('RGB').save(ein.with_name(n + '_kontrolle.png'))
if nur: sys.exit()
teile = {}
def ablegen(name, i, f):
    b = i.getbbox(); t = i.crop(b); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); o = Image.new('RGBA', (pot(t.width + 4), pot(t.height + 4))); o.paste(t, (2, 2)); o.save(aus / f'{name}.webp', quality=88, method=5)
    teile[name] = dict(anker=[round((AX - b[0]) * f + 2, 2), round((AY - b[1]) * f + 2, 2)], groesse=list(o.size), mass=round(1 / 3 / f, 5), sichtbar=list(o.getbbox()), platzhalter=False)
f = min(.9, 1018 / max(i.getbbox()[2] - i.getbbox()[0] for i in (hinten, vorn, gv, gh)))
ablegen(n + '_hinten', hinten, f); ablegen(n + '_vorn', vorn, f); ablegen(n + '_hinten_boden', grund, .45); ablegen(n + '_hinten_gras', gh, f); ablegen(n + '_vorn_gras', gv, f)
(hier / f'teile_{n}.json').write_text(json.dumps(teile)); print('FERTIG', n, {k: v['groesse'] for k, v in teile.items()})
