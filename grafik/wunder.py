"""Schneidet die Figuren und Buchbilder der kleinen Wunder aus und bringt sie ins Spiel.
Aufruf: bash grafik/r.sh grafik/wunder.py <kontrolle.png>
wunder_teile.png: 4 x 4 Figuren fuer die Szenen. wunder_buch.png: 3 x 2 Bilder fuer das Buch."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, str(Path(__file__).parent))
from bogen import stuecke
hier = Path(__file__).parent; js = hier.parent / 'spiel/src/grafik.json'; liste = json.loads(js.read_text())
# Name: Breite in Spielpunkten, Anker (Anteil der Breite, Anteil der Hoehe), Groesse der Datei
TEILE = {'fee_sitzt': (49, .5, .8, 128), 'fee_nascht': (48, .5, .8, 128), 'fee_fliegt': (56, .5, .5, 128), 'fee_winkt': (53, .5, .5, 128),
         'falter_1': (44, .5, .5, 128), 'falter_2': (44, .5, .5, 128), 'falter_3': (44, .5, .5, 128), 'falter_4': (44, .5, .5, 128),
         'note_1': (17, .5, .5, 128), 'note_2': (24, .5, .5, 128), 'note_3': (18, .5, .5, 128), 'lichtgeist': (36, .5, .5, 128),
         's_wunder': (44, .5, .5, 128), 'biene': (23, .5, .5, 128), 'honigherz': (36, .5, .5, 128), 'traum': (30, 0, 1, 128)}
BUCH = ['wunder_bluetentanz', 'wunder_fruehstueck', 'wunder_huehnerkonzert', 'wunder_kaetzchen', 'wunder_laternenzauber', 'wunder_bienenherz']
def teilen(datei, nz, ns, weg=()):
    q = np.asarray(Image.open(hier / 'wunder' / datei).convert('RGBA')).copy(); q[q[..., 3] < 8] = 0; h, b = q.shape[:2]; nr, l = stuecke(q[..., 3] > 60); fach = {}
    for k, n, x, y in l: fach.setdefault((min(nz - 1, int(y * nz / h)), min(ns - 1, int(x * ns / b))), []).append((k, n, round(x), round(y)))
    for i in range(nz):
        assert fach.get((i, 0)), (datei, i)
    raus = []
    for i in range(nz):
        for j in range(ns):
            gut = [s[1] for s in fach[i, j] if not any(abs(s[2] - x) < 26 and abs(s[3] - y) < 26 for x, y in weg)]
            m = np.kron(np.isin(nr, gut), np.ones((4, 4), bool))[:h, :b]
            for _ in range(5): m = m | np.roll(m, 4, 0) | np.roll(m, -4, 0) | np.roll(m, 4, 1) | np.roll(m, -4, 1)
            fremd = np.kron((nr > 0) & ~np.isin(nr, gut), np.ones((4, 4), bool))[:h, :b]
            for _ in range(2): fremd = fremd | np.roll(fremd, 4, 0) | np.roll(fremd, -4, 0) | np.roll(fremd, 4, 1) | np.roll(fremd, -4, 1)
            e = q.copy(); e[~m | fremd] = 0; e = Image.fromarray(e); raus.append(e.crop(e.getbbox()))
    return raus
K = Image.new('RGB', (1160, 900), (124, 184, 58)); x0 = y0 = 6
def rein(n, e, breit, ax, ay, feld):
    global x0, y0
    s = (feld - 4) / max(e.size); e = e.convert('RGBa').resize((max(1, round(e.width * s)), max(1, round(e.height * s))), Image.LANCZOS).convert('RGBA'); z = Image.new('RGBA', (feld, feld)); o = ((feld - e.width) // 2, (feld - e.height) // 2); z.alpha_composite(e, o)
    liste[n] = dict(anker=[round(o[0] + e.width * ax, 1), round(o[1] + e.height * ay, 1)], groesse=[feld, feld], mass=round(breit / e.width, 5), sichtbar=list(z.getbbox()), platzhalter=False)
    z.save(hier.parent / f'spiel/public/grafik/{n}.webp', quality=92, method=6)
    if x0 + feld > 1155: x0 = 6; y0 += 135 if feld < 200 else 262
    K.paste(z, (x0, y0), z); x0 += feld + 6
def rand(e, dick=1, schimmer=False):
    """heller Rand, damit goldene Noten und Feen auch vor bunten Haeusern zu sehen sind"""
    w = max(4, round(max(e.size) * .05 * dick)); g = Image.new('RGBA', (e.width + 4 * w, e.height + 4 * w)); g.alpha_composite(e, (2 * w, 2 * w)); a = g.getchannel('A').filter(ImageFilter.MaxFilter(2 * w + 1)).filter(ImageFilter.GaussianBlur(w * (.95 if schimmer else 1 / 3)))
    if schimmer: a = a.point(lambda v: round(v * .8))
    h = Image.new('RGBA', g.size, (255, 253, 240, 0)); h.putalpha(a); h.alpha_composite(g); return h.crop(h.getbbox())
for (n, (b, ax, ay, f)), e in zip(TEILE.items(), teilen('wunder_teile.png', 4, 4)):
    if n == 'falter_4': continue # wird noch nicht gebraucht
    if n == 'fee_sitzt': e = np.asarray(e).copy(); e[:round(e.shape[0] * .37), round(e.shape[1] * .815):] = 0; e = Image.fromarray(e); e = e.crop(e.getbbox()) # Duftkringel sieht aus wie ein Fragezeichen
    if n.startswith('note'): e = rand(e)
    if n.startswith('fee'): e = rand(e, 1, True)
    rein(n, e, b, ax, ay, f)
y0 += 140; x0 = 6
for n, e in zip(BUCH, teilen('wunder_buch.png', 2, 3, [(896, 90), (896, 137)])): rein(n, e, 150, .5, .5, 256)
K.save(sys.argv[1]); js.write_text(json.dumps(liste, indent=1), newline='\n')
