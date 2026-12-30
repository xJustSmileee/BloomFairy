"""Schneidet die gemalten Blasen und Abzeichen aus (Malbogen auf Magenta) und bringt sie ins Spiel.
Aufruf: bash grafik/r.sh grafik/blasen.py <kontrolle.png>
blase_fertig = golden, hier kann man etwas abholen. blase = weiss, ein Wunsch oder Hinweis. haken und zahl sitzen rechts am Rand."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from bogen import stuecke
hier = Path(__file__).parent; im = np.asarray(Image.open(hier / 'blasen/blasen_gemalt.png').convert('RGB')).astype(float)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
# Magenta: Rot und Blau hoch, Gruen fehlt. a = 1 heisst fertig gemalt, 0 heisst Hintergrund. Blau minus Gruen misst es sicher, denn im Motiv ist Blau nie viel staerker als Gruen.
a = 1 - np.clip((b - g - 18) / (235 - 18), 0, 1); grund = np.array([253., 3., 251.])
f = np.where(a[..., None] > .02, (im - grund * (1 - a[..., None])) / np.maximum(a[..., None], .02), 0); f[..., 2] = np.minimum(f[..., 2], f[..., 1] + 14)
q = np.dstack([np.clip(f, 0, 255), np.where(a < .06, 0, a) * 255]).astype('uint8')
nr, l = stuecke(q[..., 3] > 24); vier = sorted(l[:4], key=lambda t: t[3]); print('Stuecke', [t[0] for t in l[:6]])
namen = dict(zip(['blase_fertig', 'blase'], sorted(vier[:2], key=lambda t: t[2]))) | dict(zip(['haken', 'zahl'], sorted(vier[2:], key=lambda t: t[2])))
js = hier.parent / 'spiel/src/grafik.json'; liste = json.loads(js.read_text()); K = Image.new('RGB', (1100, 560), (124, 184, 58)); x0 = 10
for n, t in namen.items():
    m = np.kron(nr == t[1], np.ones((4, 4), bool))[:q.shape[0], :q.shape[1]]
    for _ in range(2): m = m | np.roll(m, 4, 0) | np.roll(m, -4, 0) | np.roll(m, 4, 1) | np.roll(m, -4, 1)
    e = q.copy(); e[~m] = 0; e = Image.fromarray(e); e = e.crop(e.getbbox()); s = 240 / max(e.size); e = e.convert('RGBa').resize((round(e.width * s), round(e.height * s)), Image.LANCZOS).convert('RGBA')
    z = Image.new('RGBA', (256, 256)); z.alpha_composite(e, ((256 - e.width) // 2, (256 - e.height) // 2)); bx = z.getbbox(); A = np.asarray(z)[..., 3]
    gross = n.startswith('blase'); spitze = np.nonzero(A[bx[3] - 4] > 128)[0].mean() if gross else 128
    # Mass 1: Blase 64 breit, Abzeichen 22 breit
    liste[n] = dict(anker=[round(float(spitze)), bx[3]] if gross else [128, 128], groesse=[256, 256], mass=round((64 if gross else 22) / 240, 5), sichtbar=list(bx), platzhalter=False)
    z.save(hier.parent / f'spiel/public/grafik/{n}.webp', quality=92, method=6); K.paste(z, (x0, 10), z)
    for i, c in enumerate(((124, 184, 58), (236, 180, 60), (40, 40, 60))):
        w = Image.new('RGB', (80, 80), c); v = z.resize((64, 64), Image.LANCZOS); w.paste(v, (8, 8), v); K.paste(w, (x0 + i * 82, 290))
    print(n, liste[n]); x0 += 270
K.save(sys.argv[-1]); js.write_text(json.dumps(liste, indent=1), newline='\n')
