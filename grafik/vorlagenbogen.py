"""Legt mehrere 3D-Vorlagen auf einen Bogen, damit ChatGPT sie zusammen uebermalen kann.
Aufruf: bash grafik/r.sh grafik/vorlagenbogen.py      Ergebnis: grafik/vorlagen/<name>.png und <name>.json (Platz und Massstab je Bild)"""
import json
from pathlib import Path
from PIL import Image
hier = Path(__file__).parent; P = hier / 'platzhalter'; Z = hier / 'vorlagen'; Z.mkdir(exist_ok=True)
DEKO = dict(deko_1=['weg_stein', 'weg_holz', 'weg_blumen', 'zaun'], deko_2=['hecke', 'bank', 'torbogen', 'truhe'], deko_3=['beet_rosen', 'beet_tulpen', 'beet_veilchen', 'pilze'],
            deko_4=['laterne', 'vogelhaus', 'windrad', 'maibaum'], deko_5=['zwerg', 'vogelscheuche', 'schneemann', 'sonnenschirm'], deko_6=['ballon', 'botenbaum', 'bienenstock', 'verkauf'],
            wild=['tuempel', 'schilf'], wasser=['schiff', 'steg', 'ruderboot', 'angelhuette'], karren=['wagen', 'wagen_h'])
C = 768
def bogen(name, namen):
    n = len(namen); sp = 2; q = Image.new('RGBA', (C * sp, C * ((n + 1) // 2))); plan = {}
    bilder = [Image.open(P / f'{a}.png').convert('RGBA') for a in namen]; kaesten = [b.getbbox() for b in bilder]
    f = min(1.8, *[660 / max(k[2] - k[0], k[3] - k[1]) for k in kaesten])
    for i, (a, b, k) in enumerate(zip(namen, bilder, kaesten)):
        t = b.crop(k); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); x, y = i % 2 * C + (C - t.width) // 2, i // 2 * C + (C - t.height) // 2
        q.alpha_composite(t, (x, y)); plan[a] = dict(ecke=[x, y], ausschnitt=list(k), mass=f)
    q.save(Z / f'{name}.png'); (Z / f'{name}.json').write_text(json.dumps(plan, indent=1)); print(name, q.size, 'Massstab', round(f, 2))
for n, l in DEKO.items(): bogen(n, l)
for t in 'mondkuh schwein schaf ziege raupe'.split():
    a, b = (Image.open(P / f'gehege_{t}_{s}.png').convert('RGBA') for s in ('hinten', 'vorn')); ja, jb = (json.loads((P / f'gehege_{t}_{s}.json').read_text()) for s in ('hinten', 'vorn'))
    assert a.size == b.size and ja['anker'] == jb['anker'], t
    a.alpha_composite(b); a.save(Z / f'gehege_{t}.png'); (Z / f'gehege_{t}.json').write_text(json.dumps(ja, indent=1)); print('gehege', t, a.size)
k = Image.new('RGB', (1800, 1000), (124, 184, 58))
for i, f in enumerate(sorted(Z.glob('*.png'))):
    if f.stem == 'uebersicht': continue
    m = Image.open(f); m.thumbnail((290, 320)); k.paste(m, (i % 6 * 300 + 5, i // 6 * 330 + 5), m)
k.save(Z / 'uebersicht.png')
