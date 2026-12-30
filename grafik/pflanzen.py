"""Bueschel, Wiesenblumen und Uferpflanzen aus den gemalten Boegen grafik/ufer/bueschel.png und uferpflanzen.png.
Aufruf: bash grafik/r.sh grafik/pflanzen.py [kontrolle.png]     (danach grafik/ufer.py, das die Bueschel fuer die Wegraender benutzt)
Schreibt kraut_1 bis kraut_16 (Wiese) und halm_1 bis halm_3, seerose, segge, uferstein, moosstein, uferfarn. Was im Wasser steht, bekommt ein zweites Bild <name>_s mit Spiegelbild und Ringen."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from bogen import zerlegen
hier = Path(__file__).parent; ziel = hier.parent / 'spiel'; js = ziel / 'src/grafik.json'; liste = json.loads(js.read_text())
glatt = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); pot = lambda n: next(p for p in (64, 128, 256, 512) if p >= n); bilder = {}
def ab(name, im, anker, mass):
    o = Image.new('RGBA', (pot(im.width + 4), pot(im.height + 4))); o.paste(im, (2, 2)); o.save(ziel / f'public/grafik/{name}.webp', quality=90, method=6); bilder[name] = im
    liste[name] = dict(anker=[round(anker[0] + 2, 2), round(anker[1] + 2, 2)], groesse=list(o.size), mass=round(mass, 5), sichtbar=list(o.getbbox()), platzhalter=False)
def gruen(a, hell):
    """Gras an das weiche Gruen der Wiese heranholen, Blueten und Stein bleiben wie gemalt"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = (glatt(g - r, -14, 14) * glatt(g - b, 30, 70))[..., None]; a[..., :3] = a[..., :3] * (1 - k) + (a[..., :3] * np.array((1.02, 1.12, .95)) * hell + np.array((6, 10, 2))) * k
K = 4; BREIT = [27, 36, 36, 34, 28, 38, 32, 31, 34, 25, 32, 31, 30, 32, 40, 30]
for i, (t, _) in enumerate(q for reihe in zerlegen(hier / 'ufer/bueschel.png', 4, 4, .12) for q in reihe):
    f = BREIT[i] * K / t.width; f = min(f, 250 / t.height); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); W, H = t.width + 16, t.height + 26; a = np.array(t).astype('float32'); gruen(a, 1.12); y = np.arange(t.height)[:, None]
    a[..., 3] *= 1 - glatt(y, t.height * .86, t.height * 1.04) * .75; t = Image.fromarray(a.clip(0, 255).astype('uint8'))                   # die Halme laufen unten weich in die Wiese
    o = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(o); m = W / 2; b = t.height - 2; d.ellipse([m - t.width * .30, b - t.width * .10, m + t.width * .34, b + t.width * .04], fill=(52, 100, 24, 84)); o = o.filter(ImageFilter.GaussianBlur(5)); o.alpha_composite(t, (8, 0)); ab(f'kraut_{i + 1}', o, (m, b - t.width * .03), 1 / K)
U = [('halm_1', 92), ('halm_2', 66), ('halm_3', 84), ('seerose', 32), ('segge', 42), ('uferstein', 25), ('moosstein', 31), ('uferfarn', 36)]; K = 3        # Hoehe im Spiel
for (name, hoch), (t, _) in zip(U, (q for reihe in zerlegen(hier / 'ufer/uferpflanzen.png', 2, 4, .12) for q in reihe)):
    f = hoch * K / t.height; t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); W, H = t.width, t.height; a = np.array(t).astype('float32'); gruen(a, 1.05); da = a[..., 3] > 90; tief = np.where(da.any(0), H - 1 - np.argmax(da[::-1], 0), -1)
    if name.startswith('halm'):
        enden = []; x = 0                                                                # wo die Staengel ins Wasser gehen
        while x < W:
            if tief[x] > H * .86:
                e = x
                while e + 1 < W and tief[e + 1] > H * .86: e += 1
                enden.append(((x + e) / 2, float(tief[x:e + 1].max()))); x = e
            x += 1
        naechst = np.array([min(enden, key=lambda q: abs(q[0] - x))[1] for x in range(W)]); mitte = (float(np.mean([q[0] for q in enden])), float(np.mean([q[1] for q in enden]))); y = np.arange(H)[:, None]
        k = glatt(y, naechst[None] - 16, naechst[None] + 1)[..., None]; a[..., :3] = a[..., :3] * (1 - k * .6) + np.array((36, 130, 160)) * k * .6; a[..., 3] *= 1 - k[..., 0] * .55
        R = round(H * .5); s = np.zeros((H + R, W, 4), 'float32'); yy = np.arange(H + R)[:, None]; quelle = np.round(naechst[None] - (yy - naechst[None]) / .5).astype(int); ok = (yy > naechst[None]) & (quelle >= 0); X = np.broadcast_to(np.arange(W), quelle.shape)
        s[ok] = a[np.clip(quelle, 0, H - 1)[ok], X[ok]]; s[..., :3] = s[..., :3] * .45 + np.array((20, 110, 140)) * .55; s[..., 3] *= .42 * (1 - glatt(yy, H, H + R)); s = Image.fromarray(s.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))
        g = Image.new('RGBA', (W * 3, (H + R) * 3)); d = ImageDraw.Draw(g)
        for x, y0 in enden:
            for r, al, w in ((7, 165, 4), (13, 75, 3)): d.ellipse([(x - r) * 3, (y0 - 1 - r * .42) * 3, (x + r) * 3, (y0 - 1 + r * .42) * 3], outline=(226, 250, 255, al), width=w)
        s.alpha_composite(g.resize(s.size, Image.LANCZOS)); ab(name + '_s', s, mitte, 1 / K); print(name, len(enden), 'Staengel')
    else:
        mitte = (W / 2, H * .93 if name != 'seerose' else H * .6); s = Image.new('RGBA', (W + 40, H + 40)); d = ImageDraw.Draw(s)
        if name == 'uferstein':                                                          # Schatten im Wasser und heller Saum
            d.ellipse([14, H * .62 + 20, W + 34, H + 32], fill=(10, 80, 110, 120)); s = s.filter(ImageFilter.GaussianBlur(5)); g = Image.new('RGBA', (s.width * 3, s.height * 3)); ImageDraw.Draw(g).arc([48, (H * .58 + 20) * 3, (W + 24) * 3, (H + 25) * 3], -8, 188, fill=(226, 250, 255, 125), width=6); s.alpha_composite(g.resize(s.size, Image.LANCZOS))
        elif name == 'seerose': al = Image.fromarray((a[..., 3] * .42).astype('uint8')); s.paste((8, 70, 100, 255), (23, 27), al); s = s.filter(ImageFilter.GaussianBlur(3))
        else: d.ellipse([20 + W * .12, H * .84 + 20, 20 + W * .9, H * 1.03 + 20], fill=(48, 80, 22, 130)); s = s.filter(ImageFilter.GaussianBlur(5))
        ab(name + '_s', s, (mitte[0] + 20, mitte[1] + 20), 1 / K)
    ab(name, Image.fromarray(a.clip(0, 255).astype('uint8')), mitte, 1 / K)
js.write_text(json.dumps(liste, indent=1), newline='\n'); print('FERTIG', len(bilder))
if len(sys.argv) > 1:
    k = Image.new('RGBA', (1600, 1150), (127, 187, 57, 255)); k.paste((40, 170, 210, 255), (0, 620, 1600, 1150)); w = Image.open(ziel / 'public/grafik/wiese.webp').convert('RGBA'); k.paste(w.crop((0, 0, 1600, 620)), (0, 0))
    for i in range(16): b = bilder[f'kraut_{i + 1}']; k.alpha_composite(b, (10 + i % 8 * 198, 20 + i // 8 * 200)); g = b.resize((round(b.width * .5), round(b.height * .5)), Image.LANCZOS); k.alpha_composite(g, (10 + i * 98, 480))
    x = 20
    for n, _ in U: b, s = bilder[n], bilder[n + '_s']; p, q = liste[n]['anker'], liste[n + '_s']['anker']; k.alpha_composite(s, (round(x + 30 + p[0] - q[0]), round(950 - q[1]))); k.alpha_composite(b, (x + 30, round(950 - p[1]))); x += b.width + 45
    k.convert('RGB').save(sys.argv[1])
