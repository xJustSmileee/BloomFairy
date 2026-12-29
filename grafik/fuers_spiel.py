"""Wandelt alle Grafiken ins Spielformat um. Aufruf: fuers_spiel.py <spielordner>
Schreibt public/grafik/<kennung>.webp und src/grafik.json (Anker, Massstab, sichtbarer Bereich).
Eine Grafik austauschen = Quelle unten aendern, Kennung bleibt gleich."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from gras import wiese
if 'alles' not in sys.argv: sys.exit('HALT: schreibt die ganze Bilderliste neu und wirft spaeter dazugekommene Bilder hinaus. Neues Einzelnes mit figuren.py oder platzhalter_ins_spiel.py einbauen.')
hier = Path(__file__).parent; ziel = Path(sys.argv[1]); aus = ziel / 'public/grafik'; aus.mkdir(parents=True, exist_ok=True)
FELD, WELT = 384, 128          # Feldbreite im Rohmodell / im Spiel
pot = lambda n: next(p for p in (64, 128, 256, 512, 1024, 2048) if p >= n)
liste = {}
def ablegen(name, im, anker, mass, fertig):
    b = im.getbbox(); t = Image.new('RGBA', (pot(im.width), pot(im.height))); t.paste(im, (0, 0))
    t.save(aus / f'{name}.webp', quality=90, method=5)
    liste[name] = dict(anker=[round(v, 2) for v in anker], groesse=list(t.size), mass=round(mass, 5), sichtbar=list(b), platzhalter=not fertig)
def modell(name, pfad, anker, fertig, f=1.0):
    im = Image.open(pfad).convert('RGBA')
    if f != 1: im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    ablegen(name, im, (anker[0] * f, anker[1] * f), WELT / FELD / f, fertig)
for n, d, b in (('muehle', 'muehle2', 'muehle2_eingepasst'), ('baeckerei', 'baeckerei', 'baeckerei_eingepasst'), ('speicher', 'lagerhaus', 'lagerhaus_eingepasst'), ('tafel', 'tafel', 'tafel_eingepasst')):
    modell(n, hier / d / f'{b}.png', (512, 790), True)
    for e in ('boden', 'gras'): modell(f'{n}_{e}', hier / d / 'wiese' / f'{e}.png', (512, 790), True)
a = json.loads((hier / 'gehege/spiel/anker.json').read_text())       # Gehege: hinten und vorn getrennt, dazwischen laufen die Huehner
for n, d in (('gehege_hinten', 'hinten'), ('gehege_vorn', 'vorn'), ('gehege_hinten_boden', 'boden'), ('gehege_hinten_gras', 'gras_hinten'), ('gehege_vorn_gras', 'gras_vorn')):
    ablegen(n, Image.open(hier / f'gehege/spiel/{d}.png').convert('RGBA'), a['anker'], WELT / FELD / a['f'], True)
im = Image.open(hier / 'lagerhaus/lagerhaus_eingepasst.png').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((124, 124), Image.LANCZOS)   # kleines Symbol fuer die Kopfleiste
q = Image.new('RGBA', (128, 128)); q.alpha_composite(im, ((128 - im.width) // 2, (128 - im.height) // 2)); ablegen('s_lager', q, (64, 64), .25, True)
for p in sorted((hier / 'platzhalter').glob('*.png')):
    if p.stem in liste: continue                                     # schon gemalt
    a = json.loads(p.with_suffix('.json').read_text())['anker']
    if p.stem.startswith('s_'):
        im = Image.open(p).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((236, 236), Image.LANCZOS)
        q = Image.new('RGBA', (256, 256)); q.alpha_composite(im, ((256 - im.width) // 2, (256 - im.height) // 2)); ablegen(p.stem, q, (128, 128), .25, False)
    else: modell(p.stem, p, a, False, .5 if p.stem.startswith('gehege') else 1)
# weicher Schatten, Sprechblase, Funkeln
y, x = np.mgrid[0:128, 0:256]; r = np.hypot((x - 127.5) / 126, (y - 63.5) / 62)
a = np.clip(1 - r, 0, 1); a = a * a * (3 - 2 * a) * 150
ablegen('schatten', Image.fromarray(np.dstack([np.full_like(a, 22), np.full_like(a, 48), np.full_like(a, 14), a]).astype('uint8')), (128, 64), .5, True)
s = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(s)
for w, f in ((0, (176, 112, 28, 255)), (18, (247, 203, 92, 255)), (46, (255, 247, 226, 255))):
    d.ellipse([92 + w, 40 + w, 932 - w, 880 - w], fill=f); d.polygon([(410 + w * .7, 840 - w), (614 - w * .7, 840 - w), (512, 1000 - w * 1.8)], fill=f)
ablegen('blase', s.resize((256, 256), Image.LANCZOS), (128, 250), .25, False)
y, x = np.mgrid[0:64, 0:64]; u, v = np.abs(x - 31.5) / 32, np.abs(y - 31.5) / 32
a = np.clip(np.clip(.06 / (u + .05) - .06, 0, 1) * np.clip(1 - v, 0, 1) ** 2 + np.clip(.06 / (v + .05) - .06, 0, 1) * np.clip(1 - u, 0, 1) ** 2 + np.clip(1 - np.hypot(u, v) * 1.6, 0, 1) ** 2, 0, 1) * 255
ablegen('funke', Image.fromarray(np.dstack([np.full_like(a, 255), np.full_like(a, 240), np.full_like(a, 190), a]).astype('uint8')), (32, 32), .5, True)
a = np.clip(1 - np.hypot(u, v), 0, 1); a = a * a * (3 - 2 * a) * 230
ablegen('wolke', Image.fromarray(np.dstack([np.full_like(a, 255)] * 2 + [np.full_like(a, 250), a]).astype('uint8')), (32, 32), .5, True)
# nahtlose Wiese: Ueberlapp an den Raendern weich ueberblenden
N, O = 2048, 160; w = np.asarray(wiese(N + O, N + O).convert('RGB')).astype('float32')
t = np.linspace(0, 1, O)[:, None, None]; t = t * t * (3 - 2 * t)
g = w[:N].copy(); g[:O] = w[:O] * t + w[N:N + O] * (1 - t)
t = t.transpose(1, 0, 2); q = g[:, :N].copy(); q[:, :O] = g[:, :O] * t + g[:, N:N + O] * (1 - t)
Image.fromarray(q.clip(0, 255).astype('uint8')).save(aus / 'wiese.webp', quality=88, method=4)
liste['wiese'] = dict(anker=[0, 0], groesse=[N, N], mass=round(WELT / 192, 5), sichtbar=[0, 0, N, N], platzhalter=True)
im = Image.open(hier / 'muehle2/muehle2_eingepasst.png').convert('RGBA'); b = im.getbbox(); im = im.crop((b[0], b[1], b[2], b[1] + (b[2] - b[0])))
k = wiese(512, 512); im.thumbnail((470, 470), Image.LANCZOS); k.alpha_composite(im, ((512 - im.width) // 2, 512 - im.height)); k.convert('RGB').resize((180, 180), Image.LANCZOS).save(ziel / 'public/symbol-180.png'); k.convert('RGB').save(ziel / 'public/symbol-512.png')
(ziel / 'src/grafik.json').write_text(json.dumps(liste, indent=1)); print('FERTIG', len(liste), 'Grafiken', sum(f.stat().st_size for f in aus.glob('*.webp')) // 1024, 'KB')
