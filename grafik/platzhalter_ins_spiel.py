"""Bringt nur NEUE Platzhalter ins Spiel und laesst alles Vorhandene unberuehrt. Aufruf: python grafik/platzhalter_ins_spiel.py [name,name,...]
Ohne Namen: alle PNG in grafik/platzhalter, die noch nicht in spiel/src/grafik.json stehen. Mit Namen: diese neu schreiben (nur solange sie Platzhalter sind).
Gleiche Regeln wie fuers_spiel.py. Dazu kommen die gemeinsamen Boeden (boden_2, gras_2, boden_3, gras_3) fuer Gebaeude ohne eigenes Gras."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
hier = Path(__file__).parent; ziel = hier.parent / 'spiel'; aus = ziel / 'public/grafik'; js = ziel / 'src/grafik.json'
liste = json.loads(js.read_text()); FELD, WELT = 384, 128
pot = lambda n: next(p for p in (64, 128, 256, 512, 1024, 2048) if p >= n)
def ablegen(name, im, anker, mass, fertig=False):
    b = im.getbbox(); t = Image.new('RGBA', (pot(im.width), pot(im.height))); t.paste(im, (0, 0)); t.save(aus / f'{name}.webp', quality=88, method=5)
    liste[name] = dict(anker=[round(v, 2) for v in anker], groesse=list(t.size), mass=round(mass, 5), sichtbar=list(b), platzhalter=not fertig)
def eins(p):
    n = p.stem; info = json.loads(p.with_suffix('.json').read_text()); im = Image.open(p).convert('RGBA')
    if n.startswith('s_'):
        im = im.crop(im.getbbox()); im.thumbnail((236, 236), Image.LANCZOS); q = Image.new('RGBA', (256, 256)); q.alpha_composite(im, ((256 - im.width) // 2, (256 - im.height) // 2)); ablegen(n, q, (128, 128), .25); return
    f = .5 if info['felder'][0] > 1 else 1            # grosse Platzhalter halb so fein: schont den Grafikspeicher im Handy
    if f != 1: im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    ablegen(n, im, [v * f for v in info['anker']], WELT / FELD / f)
def boden(b):
    """Erde und Schatten unter einem Gebaeude mit b x b Feldern, dazu Grasbueschel an den vorderen Kanten"""
    import random; from gras import SS, bluemchen, bueschel, glatt, rauschen, weich
    random.seed(b); W, H = (512, 320) if b == 2 else (768, 448); f = FELD * .5; mx, my = W / 2, H / 2
    px = lambda x, y: (mx + (x + y) * f / 2, my - (y - x) * f / 4); r = b / 2 - .16
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([px(-r, r), px(r, r), px(r, -r), px(-r, -r)], fill=255); M = np.asarray(m) / 255
    n = .55 * rauschen(W, H, 24) + .45 * rauschen(W, H, 8); erde = glatt(weich(M, 13) + (n - .5) * .5, .36, .74) * .75; satt = glatt(weich(M, 22) + (n - .5) * .3, .12, .55) * .5
    def lage(rgb, a): o = np.zeros((H, W, 4), 'uint8'); o[..., :3] = rgb; o[..., 3] = (np.clip(a, 0, 1) * 255).astype('uint8'); return Image.fromarray(o)
    korn = rauschen(W, H, 5)[..., None]; bild = lage((74, 134, 36), satt); bild.alpha_composite(lage((np.array((150, 112, 66) if b == 2 else (178, 150, 92)) + (korn - .5) * 34).clip(0, 255), erde)); bild.alpha_composite(lage((38, 44, 40), weich(np.roll(M, 6, 1), 9) * (.42 if b == 2 else .06)))
    ablegen(f'boden_{b}', bild, (mx, my), WELT / FELD * 2)
    ov = Image.new('RGBA', (W * SS, H * SS)); d = ImageDraw.Draw(ov); l = []
    for i in range(int(b * 11)):
        t = (i + random.random()) / (b * 11) * 2 - 1; k = r + .02 + random.uniform(-.03, .05)
        l += [px(t * r, -k), px(k, t * r)]
    for x, y in sorted(l, key=lambda p: p[1]):
        if random.random() < .25: continue
        bueschel(d, x, y + 3, random.uniform(7, 13), random.randint(5, 8))
        if random.random() < .10: bluemchen(d, x, y - 3, 3, random.choice([(255, 250, 245, 255), (250, 170, 205, 255), (205, 160, 245, 255)]))
    ablegen(f'gras_{b}', ov.resize((W, H), Image.LANCZOS), (mx, my), WELT / FELD * 2)
namen = sys.argv[1].split(',') if len(sys.argv) > 1 else None; neu = []
for b in (2, 3):
    if f'boden_{b}' not in liste or (namen and f'boden_{b}' in namen): boden(b); neu.append(f'boden_{b}')
for p in sorted((hier / 'platzhalter').glob('*.png')):
    if (p.stem not in liste) if not namen else (p.stem in namen and liste.get(p.stem, {}).get('platzhalter', True)): eins(p); neu.append(p.stem)
js.write_text(json.dumps(liste, indent=1)); print('NEU', len(neu), ' '.join(neu))
