"""Bringt gemalte Baeume, Buesche und Steine von einem Bogen ins Spiel, mit Grasbuescheln am Fuss.
Aufruf: bash grafik/r.sh grafik/natur.py <einstellung.json> [pruefen]
Einstellung: bogen, zeilen [[Kennung, ...] je Reihe], hoch {Kennung: Hoehe im Spiel in Punkten; ohne Angabe wie links daneben}, fein (Bildpunkte je Punkt, 3), breit {Kennung: Anteil der Standbreite fuer das Gras}, fuss {Kennung: [x-Anteil, Punkte ueber der Unterkante]}, gras {Kennung: Anzahl Bueschel}
Schreibt kontrolle.png (alle nebeneinander auf der Wiese). Mit 'pruefen' kommt nichts ins Spiel."""
import json, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from bogen import zerlegen
from gras import SS, bluemchen, bueschel
hier = Path(__file__).parent; ein = Path(sys.argv[1]); e = json.loads(ein.read_text(encoding='utf8')); Z = e['zeilen']; F = e.get('fein', 3); random.seed(5); fertig = {}
pot = lambda n: next(p for p in (64, 128, 256, 512, 1024) if p >= n)
for namen, teile in zip(Z, zerlegen(ein.parent / e['bogen'], len(Z), len(Z[0]), e.get('klein', .25))):
    for n, (t, b) in zip(namen, teile):
        if n in e['hoch']: f = e['hoch'][n] * F / t.height      # fehlt die Hoehe, gilt der Massstab des Nachbarn links
        q = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); a = np.asarray(q)[..., 3] > 128
        unten = np.nonzero(a[int(q.height * (1 - e.get('fusszone', .06))):].any(0))[0]; l, r = unten.min(), unten.max(); fx, fy = (l + r) / 2, q.height - 5 * F
        if n in e.get('fuss', {}): u, v = e['fuss'][n]; fx, fy = q.width * u, q.height - v * F
        R = 8 * F; W, H = pot(q.width + 2 * R), pot(q.height + R + 4 * F); x0, y0 = (W - q.width) // 2, H - q.height - 4 * F
        bild = Image.new('RGBA', (W, H)); bild.alpha_composite(q, (x0, y0)); o = Image.new('RGBA', (W * SS, H * SS)); d = ImageDraw.Draw(o); halb = (r - l) / 2 * e.get('breit', {}).get(n, 1.05); m = e.get('gras', {}).get(n, 9); buesche = []
        kante = [int(np.nonzero(s)[0].max()) if s.any() else None for s in a.T]                    # Unterkante des Bildes je Spalte
        for i in range(m):
            s = (i + random.random()) / m * 2 - 1; x = fx + s * halb; k = kante[min(max(int(x), 0), q.width - 1)]
            y = fy + 4 * F * (1 - s * s) ** .5 if k is None or k < fy - 6 * F else k + random.uniform(-.3, 1) * F; buesche.append((y, x))
        for y, x in sorted(buesche):
            g = random.uniform(3.4, 6) * F; bueschel(d, x0 + x, y0 + y + F * .6, g, random.randint(6, 9))
            if random.random() < .12: bluemchen(d, x0 + x, y0 + y - g * .5, 1.3 * F, random.choice([(255, 250, 245, 255), (250, 170, 205, 255), (205, 160, 245, 255)]))
        bild.alpha_composite(o.resize((W, H), Image.LANCZOS)); fertig[n] = (bild, x0 + fx, y0 + fy); print(n, 'Ausschnitt', b, 'im Spiel', round(q.width / F), 'x', round(q.height / F), 'Fuss', round(fx / q.width, 2), 'Bild', bild.size)
B = sum(b.width for b, *_ in fertig.values()); H = max(b.height for b, *_ in fertig.values()) + 60; w = Image.open(hier.parent / 'spiel/public/grafik/wiese.webp').convert('RGBA'); k = Image.new('RGBA', (B, H))
for x in range(0, B, w.width): k.paste(w, (x, 0))
x = 0
for b, fx, fy in fertig.values(): k.alpha_composite(b, (x, H - 30 - b.height)); x += b.width
k.convert('RGB').save(ein.with_name(ein.stem + '_kontrolle.png') if len(list(ein.parent.glob('*.json'))) > 1 else ein.parent / 'kontrolle.png')
if 'pruefen' in sys.argv: sys.exit()
js = hier.parent / 'spiel/src/grafik.json'; liste = json.loads(js.read_text())
for n, (b, fx, fy) in fertig.items(): b.save(hier.parent / f'spiel/public/grafik/{n}.webp', quality=88, method=6); liste[n] = dict(anker=[round(float(fx), 2), round(float(fy), 2)], groesse=list(b.size), mass=round(1 / F, 5), sichtbar=list(b.getbbox()), platzhalter=False)
js.write_text(json.dumps(liste, indent=1), newline='\n'); print('FERTIG', len(fertig))
