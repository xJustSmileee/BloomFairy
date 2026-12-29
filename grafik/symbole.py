"""Zerlegt einen gemalten Bogen in kleine Symbole und bringt sie ins Spiel.
Aufruf: bash grafik/r.sh grafik/symbole.py <einstellung.json> [pruefen]
Einstellung: bogen, zeilen [[Kennung, ...] je Reihe], klein (kleinstes erlaubtes Stueck im Vergleich zum groessten)
Schreibt kontrolle.png: jedes Symbol gross, daneben so klein wie im Spiel, auf Creme und auf Wiese. Mit 'pruefen' kommt nichts ins Spiel."""
import json, sys
from pathlib import Path
from PIL import Image
from bogen import zerlegen
hier = Path(__file__).parent; ein = Path(sys.argv[1]); e = json.loads(ein.read_text(encoding='utf8')); Z = e['zeilen']; fertig = {}
for namen, teile in zip(Z, zerlegen(ein.parent / e['bogen'], len(Z), len(Z[0]), e.get('klein', .25))):
    for n, (t, b) in zip(namen, teile):
        print(n, 'Ausschnitt', b, 'Groesse', t.size); t = t.copy(); f = 240 / max(t.size); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS)
        q = Image.new('RGBA', (256, 256)); q.alpha_composite(t, ((256 - t.width) // 2, (256 - t.height) // 2)); fertig[n] = q
k = Image.new('RGBA', (len(Z[0]) * 360, len(Z) * 270), (255, 241, 214, 255))
for i, q in enumerate(fertig.values()):
    x, y = i % len(Z[0]) * 360, i // len(Z[0]) * 270; k.alpha_composite(q, (x + 6, y + 6)); g = Image.new('RGBA', (80, 256), (124, 184, 58, 255)); s = q.resize((44, 44), Image.LANCZOS); g.alpha_composite(s, (18, 140)); g.alpha_composite(q.resize((66, 66), Image.LANCZOS), (7, 30)); k.alpha_composite(g, (x + 270, y + 6))
k.convert('RGB').save(ein.parent / 'kontrolle.png')
if 'pruefen' in sys.argv: sys.exit()
js = hier.parent / 'spiel/src/grafik.json'; liste = json.loads(js.read_text())
for n, q in fertig.items(): q.save(hier.parent / f'spiel/public/grafik/{n}.webp', quality=90, method=6); liste[n] = dict(anker=[128, 128], groesse=[256, 256], mass=.25, sichtbar=list(q.getbbox()), platzhalter=False)
js.write_text(json.dumps(liste, indent=1), newline='\n'); print('FERTIG', len(fertig), 'Symbole')
