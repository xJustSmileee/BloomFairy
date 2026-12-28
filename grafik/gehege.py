"""Rohmodell Huehnergehege (3 x 3 Felder): Hausei im Nest, Dach = gezackte Eierschale mit Kamm, rundherum Zaun. Ohne Sockel.
Ein Bild fuer alles; der vordere Zaun wird spaeter per Skript abgetrennt (Huehner laufen dahinter).
Laufbereich der Huehner: x -.95 bis .95, y -1.05 bis -.2 -> dort bleibt alles leer."""
import math, random, sys
from pathlib import Path
import bpy
from rohmodell import leeren, farbe, rendern
from formen import rund, platte, rohr, kugel, bogen, fussabdruck, _objekt
leeren(); random.seed(12); U = random.uniform; grad = math.radians
holz = farbe('Holz', (.52, .29, .14)); hell = farbe('Holz hell', (.70, .43, .21)); ei = farbe('Eierschale', (.93, .84, .70)); gelb = farbe('Dach', (.95, .62, .10)); rot = farbe('Kamm', (.80, .10, .08)); gold = farbe('Gold', (.80, .43, .07))
nest = farbe('Nest', (.58, .36, .14)); stroh = farbe('Stroh', (.90, .68, .28)); dunkel = farbe('Dunkel', (.10, .06, .07)); blatt = farbe('Blatt', (.16, .42, .07)); rosa = farbe('Rosa', (.80, .22, .36)); weiss = farbe('Weiss', (.94, .92, .88)); blau = farbe('Blau', (.25, .30, .70)); stein = farbe('Stein', (.55, .48, .50))
licht = farbe('Licht', (1, .62, .16)); n = next(n for n in licht.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); n.inputs['Emission Color'].default_value = (1, .55, .12, 1); n.inputs['Emission Strength'].default_value = .5
HX, HY, ZM = -.56, .62, .66
def radius(z, f=1.0): h = .64 if z < ZM else .92; return .60 * f * math.sqrt(max(0, 1 - ((z - ZM) / h) ** 2))
rund('Hausei', [(z, radius(z)) for z in (.06, .15, .3, .5, .7, .9, 1.05, 1.2)], ei, (HX, HY))
# Dach: obere Eierschale mit Zackenrand, etwas groesser
N, R, V, F = 144, 22, [], []
for r in range(R + 1):
    for i in range(N):
        t = i / N * 9; zack = abs((t % 1) - .5) * 2; u0 = .86 + .17 * zack; z = u0 + (1.5785 - u0) * (r / R) ** .8; w = 2 * math.pi * i / N; q = radius(z, 1.10) + .012
        V.append((HX + q * math.cos(w), HY + q * math.sin(w), z + .03))
F = [(r * N + i, r * N + (i + 1) % N, (r + 1) * N + (i + 1) % N, (r + 1) * N + i) for r in range(R) for i in range(N)]
me = bpy.data.meshes.new('Dach'); me.from_pydata(V, [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = _objekt('Dach', me, gelb); s = o.modifiers.new('Dicke', 'SOLIDIFY'); s.thickness, s.offset = .055, 1
# Kamm
k = [(-.30, 1.48), (-.36, 1.66), (-.30, 1.76), (-.20, 1.70), (-.14, 1.84), (-.02, 1.90), (.07, 1.80), (.15, 1.82), (.25, 1.80), (.27, 1.68), (.33, 1.60), (.30, 1.44)]
def rundum(p, m=8):
    o = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        o += [tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)) for t in (q / m for q in range(m))]
    return o
platte('Kamm', rundum(k), .13, rot, (HX, HY, 0), rundung=.045)
# Tuer nach vorn links, Rampe, zwei Fensterchen
yv = HY - radius(.45)
platte('Tuerrahmen', bogen(.40, .50), .12, holz, (HX, yv + .02, .24), rundung=.03); platte('Tuerloch', bogen(.29, .43), .14, dunkel, (HX, yv + .015, .25), rundung=.01)
platte('Rampe', [(-.13, 0), (.13, 0), (.13, .52), (-.13, .52)], .04, hell, (HX, yv - .44, .02), v=(0, .88, .46), rundung=.012)
for i in range(5): t = .06 + i * .10; rohr('Sprosse', [(HX - .12, yv - .44 + .88 * t, .05 + .46 * t * 1.05), (HX, yv - .44 + .88 * t, .05 + .46 * t * 1.05), (HX + .12, yv - .44 + .88 * t, .05 + .46 * t * 1.05)], .016, holz)
def auge(w, z, r):
    a = grad(w); q = radius(z); p = (HX + q * math.cos(a), HY + q * math.sin(a)); u = (-math.sin(a), math.cos(a), 0); kreis = lambda r: [(r * math.cos(2 * math.pi * i / 40), r * math.sin(2 * math.pi * i / 40)) for i in range(40)]
    platte('Fensterrahmen', kreis(r), .10, holz, (*p, z), u=u, rundung=.025); platte('Fenster', kreis(r * .72), .125, licht, (*p, z), u=u, rundung=.01)
auge(-8, .58, .15)
# Nest aus Zweigen, liegt direkt im Gras
for j in range(17):
    w0, r0, z0 = U(0, 6.28), U(.53, .66), U(.04, .21); L = U(1.6, 3.2); p = []
    for i in range(9):
        w = w0 + L * i / 8; p.append((HX + (r0 + U(-.025, .025)) * math.cos(w), HY + (r0 + U(-.025, .025)) * math.sin(w), max(.03, z0 + U(-.03, .03))))
    rohr('Zweig', p, U(.028, .042), nest if j % 3 else stroh)
# Zaun: knorrige Aeste, Pfosten mit kleinen Ei-Kappen, zwei Latten
A = 1.36
def zaun(p, q, n, erste=0):
    for i in range(erste, n + 1):
        t = i / n; x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t; b = U(-.015, .015)
        rohr('Pfosten', [(x, y, -.02), (x + b, y - b, .16), (x, y, .36)], [.052, .044, .046], holz); kugel('Ei-Kappe', (x, y, .405), .056, ei, (1, 1, 1.25))
    for z in (.13, .27):
        rohr('Latte', [(p[0] + (q[0] - p[0]) * i / 14, p[1] + (q[1] - p[1]) * i / 14, z + U(-.014, .014)) for i in range(15)], .027, hell)
zaun((-A, -A), (-A, A), 6); zaun((-A, A), (A, A), 6, 1); zaun((A, -A), (A, A), 6); zaun((-A, -A), (A, -A), 6, 1)
# Leben im Hof (alles hinter dem Laufbereich)
def trog(x, y):
    platte('Trog', [(-.34, 0), (.34, 0), (.38, .17), (-.38, .17)], .26, holz, (x, y, .0), u=(1, 0, 0), rundung=.03); platte('Futter', [(-.31, .12), (.31, .12), (.33, .195), (-.33, .195)], .19, stroh, (x, y, .0), u=(1, 0, 0), rundung=.03)
trog(.38, .62)
rund('Tasse', [(.0, .09), (.03, .12), (.10, .17), (.19, .185), (.20, .17)], weiss, (-1.08, .02)); rund('Wasser', [(.15, .16), (.185, .15)], blau, (-1.08, .02)); rohr('Henkel', [(-.94, -.10, .16), (-.88, -.22, .16), (-.90, -.22, .06), (-.96, -.10, .06)], .022, weiss)
rund('Eierkorb', [(-.01, .12), (.09, .16), (.16, .165)], nest, (.18, .16)); [kugel('Ei', (.18 + a, .16 + b, .18), .062, m, (1, 1, 1.2)) for a, b, m in ((-.06, -.03, ei), (.06, -.04, weiss), (.0, .06, ei))]
# Sonnenblumen hinten, Laterne, Nistkasten
for x, y, h in ((.30, 1.16, .92), (.53, 1.20, 1.16), (.76, 1.17, .84)):
    rohr('Stiel', [(x, y, -.01), (x + .03, y, h * .5), (x, y - .02, h)], .026, blatt)
    for s in (-1, 1): kugel('Blatt', (x + .10 * s, y - .02, h * (.45 + .1 * s)), .10, blatt, (1, .5, .35))
    d = [(.6, -.6, .35)]; bl = platte('Bluete', [((.165 + .035 * math.cos(12 * t)) * math.cos(t), (.165 + .035 * math.cos(12 * t)) * math.sin(t)) for t in (2 * math.pi * i / 144 for i in range(144))], .035, gelb, (x + .03, y - .05, h), u=(1, .6, 0), v=(-.2, .3, 1), rundung=.01)
    kugel('Mitte', (x + .055, y - .085, h + .01), .078, holz, (1, .9, 1))
rohr('Haken', [(A, -A, .40), (A, -A, .68), (A, -A + .08, .78), (A, -A + .22, .76), (A, -A + .22, .69)], .022, gold)
rund('Laterne', [(.45, .03), (.48, .065), (.58, .075), (.61, .05)], licht, (A, -A + .22)); rund('Laternenhut', [(.60, .09), (.63, .08), (.68, .025), (.70, .01)], rosa, (A, -A + .22))
for x, y, r in ((-1.14, .66, .12),): kugel('Busch', (x, y, r * .5), r, blatt, (1, 1, .85))
ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
rendern(ziel / 'gehege_roh.png', 3, 3, (1280, 1280), (640, 860), int(sys.argv[2]) if len(sys.argv) > 2 else 64); fussabdruck(ziel / 'gehege_fuss.png', (1280, 1280), (640, 860))
