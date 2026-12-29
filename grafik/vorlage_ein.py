"""Bringt ueber 3D-Vorlagen gemalte Bilder ins Spiel: jedes Bild landet genau dort, wo sein Platzhalter stand.
Aufruf: bash grafik/r.sh grafik/vorlage_ein.py <einstellung.json> [pruefen]     danach einmal: grafik/vorlage_ein.py sammeln
Einstellung: bogen + vorlage (Bogen mit mehreren Dingen, Plan aus grafik/vorlagen) ODER bilder {Kennung: Datei} (ein Ding je Bild),
  feld {Kennung: {gross (Faktor), dx, dy (Punkte im Platzhalter), flach (Weg: mittig statt unten ausrichten), scher [Ecke x im gemalten Bild, Winkel links wie gemalt] (zu flache linke Hausseite auf 26,6 Grad bringen)}}, boden true (Erde und Gras fuer Gebaeude ohne Sockel)
Mehrere Einstellungen duerfen gleichzeitig laufen: jede schreibt nur grafik/teile_<name>.json, 'sammeln' traegt alles in spiel/src/grafik.json ein.
Schreibt <name>_kontrolle.png: gemaltes Bild auf der Wiese, weisse Linie = Grundflaeche, rot = Umriss des Platzhalters."""
import json, runpy, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
hier = Path(__file__).parent; js = hier.parent / 'spiel/src/grafik.json'; P = hier / 'platzhalter'
if sys.argv[1] == 'sammeln':
    liste = json.loads(js.read_text()); n = 0
    for t in sorted(hier.glob('teile_*.json')): neu = json.loads(t.read_text()); liste.update(neu); n += len(neu); t.unlink()
    js.write_text(json.dumps(liste, indent=1), newline='\n'); print('EINGETRAGEN', n); sys.exit()
from bogen import stuecke
ein = Path(sys.argv[1]); e = json.loads(ein.read_text(encoding='utf8')); pot = lambda n: next(p for p in (64, 128, 256, 512, 1024, 2048) if p >= n)
def sauber(im): a = np.array(im); a[a[..., 3] < 14] = 0; return Image.fromarray(a)
def kasten(im): return Image.fromarray(((np.asarray(im)[..., 3] > 90) * 255).astype('uint8')).getbbox()
quellen = {}
if 'bogen' in e:
    plan = json.loads((hier / f"vorlagen/{e['vorlage']}.json").read_text()); im = sauber(Image.open(ein.parent / e['bogen']).convert('RGBA')); W, H = im.size; reihen = (len(plan) + 1) // 2; A = np.asarray(im)
    nr, l = stuecke(A[..., 3] > 24); zelle = np.zeros(nr.max() + 1, int)
    for _, n, x, y in l: zelle[n] = 1 + int(x > W / 2) + 2 * int(y // (H / reihen))                      # jedes Stueck gehoert zu dem Platz, in dem seine Mitte liegt
    voll = np.asarray(Image.fromarray(zelle[nr].astype('uint8')).resize((nr.shape[1] * 4, nr.shape[0] * 4), Image.NEAREST))[:H, :W]
    from PIL import ImageFilter
    for i, (n, q) in enumerate(plan.items()):
        m = np.asarray(Image.fromarray(((voll == i + 1) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9))) > 0; a = A.copy(); a[~m | ((voll > 0) & (voll != i + 1))] = 0; quellen[n] = (Image.fromarray(a), q['ausschnitt'])
else:
    for n, f in e['bilder'].items(): quellen[n] = (sauber(Image.open(ein.parent / f).convert('RGBA')), Image.open(P / f'{n}.png').convert('RGBA').getbbox())
for n, g in e.get('feld', {}).items():
    if 'scher' in g:                                    # jede Spalte links der Hausecke rutscht so weit hoch, dass die Bodenkante 2:1 laeuft; Senkrechtes bleibt senkrecht
        xc, w = g['scher']; k = .5 - np.tan(np.radians(w)); q = quellen[n][0]; a = np.asarray(q).astype('float32').copy(); a[..., :3] *= a[..., 3:] / 255; o = a.copy(); y = np.arange(a.shape[0])
        for x in range(int(xc)):
            u = xc - x; h = k * (u - 20 if u > 40 else u * u / 80)                    # die ersten 40 Punkte weich anlaufen lassen
            for c in range(4): o[:, x, c] = np.interp(y + h, y, a[:, x, c], right=0)
        o[..., :3] = np.where(o[..., 3:] > 0, o[..., :3] / np.maximum(o[..., 3:], 1) * 255, 0); quellen[n] = (Image.fromarray(o.clip(0, 255).astype('uint8')), quellen[n][1])
teile, zeigen = {}, []; aus = hier.parent / 'spiel/public/grafik'; nur = 'pruefen' in sys.argv
def ablegen(name, im, anker, f=1, q=90):
    """zuschneiden, bei f < 1 verkleinern, auf Zweierpotenz auffuellen"""
    b = im.getbbox(); t = im.crop(b); ax, ay = (anker[0] - b[0]) * f, (anker[1] - b[1]) * f
    if f != 1: t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS)
    o = Image.new('RGBA', (pot(t.width + 4), pot(t.height + 4))); o.paste(t, (2, 2)); o.save(aus / f'{name}.webp', quality=q, method=5)
    teile[name] = dict(anker=[round(ax + 2, 2), round(ay + 2, 2)], groesse=list(o.size), mass=round(1 / 3 / f, 5), sichtbar=list(o.getbbox()), platzhalter=False)
for n, (im, z) in quellen.items():
    info = json.loads((P / f'{n}.json').read_text()); g = e.get('feld', {}).get(n, {}); W, H = info['bild']; ax, ay = info['anker']; b = kasten(im); bw, bh, zw, zh = b[2] - b[0], b[3] - b[1], z[2] - z[0], z[3] - z[1]
    s = (zw / bw if g.get('flach') else (zw * zh / bw / bh) ** .5) * g.get('gross', 1)
    ox = (z[0] + z[2]) / 2 - (b[0] + b[2]) / 2 * s + g.get('dx', 0); oy = ((z[1] + z[3]) / 2 - (b[1] + b[3]) / 2 * s if g.get('flach') else z[3] - b[3] * s) + g.get('dy', 0)
    boden = gras = None
    if e.get('boden'):                                   # einpassen.py und wiese.py wie bei den ersten Gebaeuden
        k = W / im.width; G = s / k; tmp = Path(tempfile.mkdtemp()); roh = tmp / 'roh.png'; im.save(roh); alt = sys.argv
        def ruf(w, *a): sys.argv = [str(hier / w), *map(str, a)]; runpy.run_path(sys.argv[0], run_name='__main__')
        ruf('einpassen.py', roh, P / f'{n}.json', G, (ax - ox) / G, (ay - oy) / G, tmp / 'x.png'); ruf('wiese.py', tmp / 'x.png', P / f'{n}.json', tmp / 'x_fuss.png', tmp / 'w'); sys.argv = alt
        t = Image.open(tmp / 'x.png'); boden, gras = (Image.open(tmp / f'w/{a}.png') for a in ('boden', 'gras'))
    else:
        a = np.asarray(im).astype('float32').copy(); a[..., :3] *= a[..., 3:] / 255; w, h = round(im.width * s), round(im.height * s); kan = [np.asarray(Image.fromarray(a[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)]
        q = np.stack(kan, -1).clip(0, 255); q[..., :3] = np.where(q[..., 3:] > 0, q[..., :3] / np.maximum(q[..., 3:], 1) * 255, 0); q = Image.fromarray(q.clip(0, 255).astype('uint8')); t = Image.new('RGBA', (W, H)); t.paste(q, (round(ox), round(oy)))
    v = kasten(t); print(f'{n:14} Vorlage {zw}x{zh}  gemalt {v[2] - v[0]}x{v[3] - v[1]}  im Spiel {(v[2] - v[0]) / 3:.0f}x{(v[3] - v[1]) / 3:.0f}')
    zeigen.append((t, boden, gras, info, Image.open(P / f'{n}.png').convert('RGBA')))
    if not nur:
        ablegen(n, t, (ax, ay))
        if boden: ablegen(n + '_boden', boden, (ax, ay), .5, 82); ablegen(n + '_gras', gras, (ax, ay))
sp = min(4, len(zeigen)); B = max(t.width for t, *_ in zeigen); H = max(t.height for t, *_ in zeigen); w = Image.open(aus / 'wiese.webp').convert('RGBA'); k = Image.new('RGBA', (B * sp, H * ((len(zeigen) - 1) // sp + 1)))
for x in range(0, k.width, w.width):
    for y in range(0, k.height, w.height): k.paste(w, (x, y))
for i, (t, bo, gr, info, alt) in enumerate(zeigen):
    x, y = i % sp * B, i // sp * H; d = ImageDraw.Draw(k)
    for im in (bo, t, gr):
        if im: k.alpha_composite(im, (x, y))
    e4 = [(x + p[0], y + p[1]) for p in info['ecken']]; d.line([*e4, e4[0]], fill=(255, 255, 255, 255), width=2); b = alt.getbbox(); d.rectangle([x + b[0], y + b[1], x + b[2], y + b[3]], outline=(255, 0, 0, 255))
k.convert('RGB').save(ein.with_name(ein.stem + '_kontrolle.png'))
for n, g in e.get('feld', {}).items():
    if 'scher' in g: quellen[n][0].save(ein.with_name(n + '_gerade.png'))
if not nur: (hier / f'teile_{ein.stem}.json').write_text(json.dumps(teile))
