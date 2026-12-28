"""Zeigt Rohmodelle in Spielgroesse nebeneinander auf Gras. Aufruf: vergleich.py <ziel.png> <bild1.png> ..."""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw
F = 128
bilder = sys.argv[2:]
im = Image.new('RGBA', (300 * len(bilder) + 60, 420), (126, 178, 92, 255))
for i, b in enumerate(bilder):
    j = json.loads(Path(b).with_suffix('.json').read_text())
    s = F * sum(j['felder']) / 2 / (j['ecken'][1][0] - j['ecken'][3][0])
    a = Image.open(b).convert('RGBA')
    a = a.resize((round(a.width * s), round(a.height * s)), Image.LANCZOS)
    cx, cy = 180 + 300 * i, 330
    ImageDraw.Draw(im).polygon([(cx + (x - j['anker'][0]) * s, cy + (y - j['anker'][1]) * s) for x, y in j['ecken']], fill=(150, 205, 110, 255))
    im.alpha_composite(a, (round(cx - j['anker'][0] * s), round(cy - j['anker'][1] * s)))
    print(b, 'alpha', a.getchannel('A').getextrema(), 'bbox', Image.open(b).getchannel('A').getbbox())
im.convert('RGB').save(sys.argv[1])
