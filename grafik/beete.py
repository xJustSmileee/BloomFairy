"""Pflanzt aus gemalten Bueschelen ganze Felder und bringt sie ins Spiel.
Aufruf: bash grafik/r.sh grafik/beete.py <einstellung.json> [pruefen]
Bogen: 4 Spalten = Wachstumsstufen, Zeilen = verschiedene Bueschel. Einstellung: bogen, name (Kennung ohne _1.._4), hoch (Hoehe eines reifen Bueschels im Spiel),
       reihen [Bueschel je Kante, fuer jede Stufe], klein, selten [wie oft jede Zeile vorkommt], vorn [[Zeile, i, j] feste Plaetze, vorderer Rand ist i = letzter oder j = 0], streu, versatz (verschiebt den Bestand auf die Furchenkaemme, bei 2 Reihen .12), rar [wie vorn, aber nur auf jedem vierten reifen Feld, wird <name>_4b], dunkel (Schatten unten, 0 bis .3), symbol (Kennung des kleinen Bildes)
       bogenzeilen und ab: wenn mehrere Pflanzen auf einem Bogen sind (alle Reihen des Bogens, erste eigene Reihe)
Mit 'pruefen' entsteht nur vorschau.png: 3 x 3 Felder je Stufe auf Erde."""
import json, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from bogen import zerlegen
hier = Path(__file__).parent; ein = Path(sys.argv[1]); e = json.loads(ein.read_text(encoding='utf8')); nur = 'pruefen' in sys.argv
F = e.get('fein', 3.4); B = 512; MX, MY = B / 2, B - 40 * F                  # Mitte des Feldes im Bild, Feld = 128 x 64 Spielpunkte
px = lambda x, y: (MX + (x + y) * 64 * F, MY - (y - x) * 32 * F)
teile = zerlegen(ein.parent / e['bogen'], e.get('bogenzeilen', e['zeilen']), 4, e.get('klein', .04))[e.get('ab', 0):][:e['zeilen']]; mass = e['hoch'] * F / teile[0][3][0].height
def fuss(t):
    a = np.asarray(t)[..., 3] > 128; u = np.nonzero(a[int(t.height * .93):].any(0))[0]; return (u.min() + u.max()) / 2
def tiefer(t):
    """nach unten hin etwas dunkler: im Bestand kommt dort weniger Licht an"""
    a = np.asarray(t).astype('float32').copy(); v = np.linspace(0, 1, t.height)[:, None, None]; k = 1 - e.get('dunkel', .30) * np.clip((v - .45) / .55, 0, 1) ** 1.3; a[..., :3] *= k * np.array([1, 1, 1.02]); return Image.fromarray(a.clip(0, 255).astype('uint8'))
klein = [[(lambda r, m: (tiefer(r), m))(t.resize((max(1, round(t.width * mass)), max(1, round(t.height * mass))), Image.LANCZOS), fuss(t) * mass) for t, _ in reihe] for reihe in teile]
for z, reihe in enumerate(klein): print('Zeile', z + 1, [(round(t.width / F), round(t.height / F)) for t, _ in reihe], 'Spielpunkte')
def feld(st, rar=()):
    random.seed(e.get('saat', 5) + st); n = e['reihen'][st]; s = .96 / n; streu = e.get('streu', .03); art = random.choices(range(e['zeilen']), e['selten'], k=n * n)
    for z, i, j in [*e.get('vorn', []), *rar]: art[j * n + i] = z                       # Besonderes an feste Plaetze: i nach vorn rechts, j nach hinten rechts
    vx = e.get('versatz', 0); o = [(-.48 + vx + s * (i + .5) + random.uniform(-streu, streu), -.48 - vx + s * (j + .5) + random.uniform(-streu, streu), art[j * n + i], random.random() < .5, random.uniform(.90, 1.08)) for j in range(n) for i in range(n)]
    im = Image.new('RGBA', (B, B)); sch = Image.new('L', (B, B)); d = ImageDraw.Draw(sch)
    for x, y, z, _, g in o: X, Y = px(x, y); w = klein[z][st][0].width * .34 * g; d.ellipse([X - w + 2 * F, Y - w * .45, X + w + 2 * F, Y + w * .5], fill=120)
    im.paste((46, 24, 14, 255), (0, 0), sch.filter(ImageFilter.GaussianBlur(2 * F))); im.putalpha(sch.filter(ImageFilter.GaussianBlur(1.6 * F)))
    for x, y, z, sp, g in sorted(o, key=lambda q: q[0] - q[1]):                # von hinten nach vorn
        t, f = klein[z][st]; X, Y = px(x, y)
        if sp and z == 0: t = t.transpose(Image.FLIP_LEFT_RIGHT); f = t.width - f
        t2 = t.resize((max(1, round(t.width * g)), max(1, round(t.height * g))), Image.LANCZOS); im.alpha_composite(t2, (max(0, round(X - f * g)), max(0, round(Y - t2.height + 1.5 * F))))
    return im
bilder = [feld(st) for st in range(4)]; rar = feld(3, e['rar']) if e.get('rar') else None; print('Rahmen', [b.getbbox() for b in bilder])
if any(b.getbbox()[0] < 1 or b.getbbox()[1] < 1 or b.getbbox()[2] > B - 1 for b in bilder): print('ACHTUNG: stoesst an den Bildrand')
erde = Image.open(hier.parent / 'spiel/public/grafik/feld.webp').convert('RGBA'); g = json.loads((hier.parent / 'spiel/src/grafik.json').read_text())['feld']; f = g['mass'] * F; erde = erde.resize((round(erde.width * f), round(erde.height * f)), Image.LANCZOS); ex, ey = g['anker'][0] * f, g['anker'][1] * f
W, H = round(420 * F), round(270 * F); v = Image.new('RGBA', (W * 2, H * 2), (112, 172, 62, 255))
for st, b in enumerate(bilder):
    ox, oy = st % 2 * W + W / 2, st // 2 * H + H * .60; orte = sorted([(x, y) for x in (-1, 0, 1) for y in (-1, 0, 1)], key=lambda q: q[0] - q[1])
    lage = lambda x, y: (ox + (x + y) * 64 * F, oy - (y - x) * 32 * F)
    for x, y in orte: X, Y = lage(x, y); v.alpha_composite(erde, (round(X - ex), round(Y - ey)))
    for i, (x, y) in enumerate(orte): X, Y = lage(x, y); q = rar if rar and st == 3 and i in (4, 6) else b; q = q.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else q; v.alpha_composite(q, (round(X - MX), round(Y - MY)))
v.convert('RGB').save(ein.parent / 'vorschau.png')
if nur: sys.exit()
js = hier.parent / 'spiel/src/grafik.json'; liste = json.loads(js.read_text())
for n, b in [(f"{e['name']}_{st + 1}", b) for st, b in enumerate(bilder)] + ([(e['name'] + '_4b', rar)] if rar else []):
    b.save(hier.parent / f'spiel/public/grafik/{n}.webp', quality=90, method=6)
    liste[n] = dict(anker=[MX, MY], groesse=[B, B], mass=round(1 / F, 5), sichtbar=list(b.getbbox()), platzhalter=False)
if e.get('symbol'):                                                             # reifes Bueschel als kleines Bild fuer Lager und Menues
    t = teile[0][3][0].copy(); t.thumbnail((236, 236), Image.LANCZOS); q = Image.new('RGBA', (256, 256)); q.alpha_composite(t, ((256 - t.width) // 2, (256 - t.height) // 2))
    q.save(hier.parent / f"spiel/public/grafik/{e['symbol']}.webp", quality=92, method=6); liste[e['symbol']] = dict(anker=[128, 128], groesse=[256, 256], mass=.25, sichtbar=list(q.getbbox()), platzhalter=False)
js.write_text(json.dumps(liste, indent=1), newline='\n'); print('FERTIG', e['name'])
