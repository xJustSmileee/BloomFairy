"""Zerlegt einen gemalten Bogen (Figuren in Zeilen, Haltungen in Spalten) und bringt ihn ins Spiel.
Aufruf: bash grafik/r.sh grafik/figuren.py <einstellung.json> [pruefen]
Einstellung: bogen, zeilen [Kennung je Figur], spalten [Anhang je Haltung, '' = Grundhaltung, 'korb_{}' = eigener Name], hoch (Hoehe des allerersten Bildes im Spiel, Punkte),
             fein (Bildpunkte je Spielpunkt), auch {weitere Kennung: Quelle}, fuss {Kennung: [x, y]} (Standpunkt von Hand, Punkte im Ausschnitt)
Mit 'pruefen' wird nur gemessen und ein Kontrollbild geschrieben. Alle anderen Grafiken im Spiel bleiben unberuehrt."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from bogen import zerlegen
hier = Path(__file__).parent; ein = Path(sys.argv[1]); e = json.loads(ein.read_text(encoding='utf8')); nur = 'pruefen' in sys.argv
Z, S = e['zeilen'], e['spalten']
fertig = {}; alle = zerlegen(ein.parent / e['bogen'], len(Z), len(S)); mass = e['hoch'] * e['fein'] / alle[0][0][0].height      # ein Massstab fuer den ganzen Bogen
for name, teile in zip(Z, alle):
    for s, (t, b) in zip(S, teile):
        k = s.format(name) if '{' in s else name + s; a = np.asarray(t)[..., 3] > 128; h = t.height; unten = np.nonzero(a[int(h * .93):].any(0))[0]
        fx, fy = e.get('fuss', {}).get(k, [float(unten.min() + unten.max()) / 2 if s == '' else t.width / 2, h - .035 * teile[0][0].height])
        fertig[k] = (t, fx, fy, mass); print(k, 'Ausschnitt', b, 'Groesse', t.size, 'Fuss', round(fx), round(fy), 'im Spiel hoch', round(h * mass / e['fein'], 1))
W = max(t.width for t, *_ in fertig.values()) + 40; H = max(t.height for t, *_ in fertig.values()) + 40
k = Image.new('RGBA', (W * len(S), H * len(Z)), (112, 172, 62, 255)); d = ImageDraw.Draw(k)
for i, (n, (t, fx, fy, _)) in enumerate(fertig.items()):
    x, y = i % len(S) * W + W // 2 - round(fx), (i // len(S) + 1) * H - 30 - round(fy); k.alpha_composite(t, (max(0, x), max(0, y))); X, Y = x + fx, y + fy; d.line([X - 20, Y, X + 20, Y], fill=(255, 0, 0, 255), width=2); d.line([X, Y - 8, X, Y + 8], fill=(255, 0, 0, 255), width=2)
k.convert('RGB').save(ein.with_name(ein.stem + '_kontrolle.png') if len(list(ein.parent.glob('*.json'))) > 1 else ein.parent / 'kontrolle.png')
if nur: sys.exit()
js = hier.parent / 'spiel/src/grafik.json'; liste = json.loads(js.read_text()); pot = lambda n: next(p for p in (64, 128, 256, 512, 1024) if p >= n)
def ablegen(name, von):
    t, fx, fy, m = fertig[von]; r = t.resize((round(t.width * m), round(t.height * m)), Image.LANCZOS); q = Image.new('RGBA', (pot(r.width + 4), pot(r.height + 4))); q.paste(r, (2, 2))
    q.save(hier.parent / f'spiel/public/grafik/{name}.webp', quality=92, method=6)
    liste[name] = dict(anker=[round(fx * m + 2, 2), round(fy * m + 2, 2)], groesse=list(q.size), mass=round(1 / e['fein'], 5), sichtbar=list(q.getbbox()), platzhalter=False)
for n in fertig: ablegen(n, n)
for n, von in e.get('auch', {}).items(): ablegen(n, von)
js.write_text(json.dumps(liste, indent=1), newline='\n'); print('FERTIG', len(fertig), 'Bilder, Liste jetzt', len(liste))
