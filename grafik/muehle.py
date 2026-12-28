"""Rohmodell Muehle, 2 x 2 Felder. Aufruf ueber start.py: ... -- grafik/muehle.py <ausgabeordner>"""
import math, sys
from pathlib import Path
from rohmodell import leeren, farbe, koerper, rendern
from formen import rund, platte, rohr, kugel, bogen

leeren()
stein = farbe('Stein', (.55, .48, .50))
wand = farbe('Wand', (.80, .66, .50))
holz = farbe('Holz', (.36, .16, .06))
holz2 = farbe('Holz hell', (.52, .27, .11))
dach = farbe('Dach', (.30, .07, .48))
gold = farbe('Gold', (.80, .43, .07))
licht = farbe('Fenster', (1.0, .62, .16))
_n = next(n for n in licht.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
_n.inputs['Emission Color'].default_value, _n.inputs['Emission Strength'].default_value = (1.0, .55, .12, 1), .55
tuch = farbe('Tuch', (.93, .72, .34))
sack = farbe('Sack', (.78, .62, .42))
kristall = farbe('Kristall', (.62, .25, .85))

# Sockel, gleiche Form wie bei der Scheune
koerper('Sockel', [(0, .97, .97, 7), (.10, .97, .97, 7), (.14, .93, .93, 7)], stein)

TX, TY = -.20, .16           # Mitte des Turms
# Turm: unten Stein, oben Holz, leicht bauchig
rund('Fuss', [(.12, .70), (.20, .70), (.27, .66), (.29, .60)], stein, (TX, TY))
rund('Turm unten', [(.12, .62), (.45, .62), (.80, .56), (1.02, .51)], wand, (TX, TY))
rund('Galerie', [(.90, .50), (.95, .66), (.97, .70), (1.02, .70), (1.03, .68)], holz, (TX, TY))
G = 14
ring = lambda z, r: [(TX + r * math.cos(2 * math.pi * i / 32), TY + r * math.sin(2 * math.pi * i / 32), z) for i in range(32)]
rohr('Gelaender', ring(1.20, .665), .026, gold, True)
for i in range(G):
    a = 2 * math.pi * (i + .5) / G
    x, y = TX + .66 * math.cos(a), TY + .66 * math.sin(a)
    rohr(f'Pfosten {i}', [(x, y, 1.0), (x, y, 1.1), (x, y, 1.20)], .026, holz2)
rund('Turm oben', [(1.04, .50), (1.30, .47), (1.62, .47)], holz2, (TX, TY))

# Haube: weit ausschwingend, bauchig, Spitze leicht nach hinten geneigt
haube = [(1.50, .71), (1.55, .72), (1.63, .62), (1.80, .53), (2.04, .43, .01, .01), (2.28, .27, .03, .03), (2.48, .12, .06, .06), (2.62, .05, .09, .09)]
rund('Haube', haube, dach, (TX, TY))
rund('Haubenrand', [(1.46, .67), (1.48, .735), (1.52, .75), (1.56, .735), (1.58, .67)], gold, (TX, TY))
kugel('Knauf', (TX + .09, TY + .09, 2.65), .075, gold)
rund('Kristall', [(2.69, .03), (2.76, .075), (2.94, .005)], kristall, (TX + .09, TY + .09), n=6)

for g in (-75, -30, 15, 60, 150, 240):   # goldene Rippen auf der Haube
    a = math.radians(g)
    pk = []
    for q in haube[2:]:
        z, rr, vx, vy = tuple(q) + (0,) * (4 - len(q))
        pk.append((TX + vx + rr * math.cos(a), TY + vy + rr * math.sin(a), z + .01))
    pk.insert(0, (TX + .72 * math.cos(a), TY + .72 * math.sin(a), 1.57))
    rohr(f'Rippe {g}', pk, .019, gold)

# Gaube auf der Haube, Fenster zur rechten vorderen Seite
def giebel(b, unten, oben):
    r = []
    for i in range(25):
        t = i / 24
        r.append((b * (1 - t), unten + (oben - unten) * (0.55 * t + 0.45 * t ** 2.2) + 0.03 * (1 - t) ** 6))
    return r + [(-x, y) for x, y in reversed(r[:-1])]
def dachstueck(name, b, unten, oben, tiefe, mitte, vorn, dick=.09, rand=.06):
    """geschwungenes Giebeldach, Giebel zeigt nach +x; mitte = (x, y), vorn = x der Vorderkante"""
    a = giebel(b, unten, oben)
    i = [(x * .94, y - dick) for x, y in a]
    platte(name, a + list(reversed(i)), tiefe, dach, (*mitte, 0), u=(0, 1, 0), rundung=.025)
    platte(name + ' Kante', [(x * 1.04, y + .02) for x, y in a] + [(x * .96, y - .02) for x, y in reversed(i)], rand, gold, (vorn, mitte[1], 0), u=(0, 1, 0), rundung=.022)
GX = TX + .50
platte('Gaube', [(-.17, 1.60), (.17, 1.60), (.17, 1.86), (0, 2.04), (-.17, 1.86)], .44, wand, (GX - .06, TY, 0), u=(0, 1, 0))
dachstueck('Gaubendach', .29, 1.80, 2.16, .56, (GX - .08, TY), GX + .22, .07, .05)
platte('Gaubenfenster Rahmen', bogen(.23, .29), .05, gold, (GX + .165, TY, 1.62), u=(0, 1, 0))
platte('Gaubenfenster', bogen(.16, .23), .05, licht, (GX + .185, TY, 1.65), u=(0, 1, 0))

# Anbau rechts: Kornspeicher mit geschwungenem Giebeldach, Giebel zur rechten vorderen Seite
AX, AY = .47, .26
koerper('Anbau', [(.12, .36, .40, 7), (.40, .37, .41, 7), (.72, .36, .40, 7)], wand, (AX, AY))
wg = [(x, y - .04) for x, y in giebel(.50, .66, 1.26) if abs(x) <= .385]
platte('Giebelwand', [(-.385, .55), (.385, .55)] + wg, .70, wand, (AX, AY, 0), u=(0, 1, 0), rundung=.01)
dachstueck('Anbaudach', .50, .66, 1.26, .84, (AX + .02, AY), AX + .45)
platte('Anbaufenster Rahmen', bogen(.30, .42), .06, gold, (AX + .365, AY, .34), u=(0, 1, 0))
platte('Anbaufenster', bogen(.22, .34), .06, licht, (AX + .39, AY, .38), u=(0, 1, 0))

# Tuer mittig auf der linken vorderen Seite
ty = TY - .62
platte('Tuerrahmen', bogen(.50, .74), .16, stein, (TX, ty, .12))
platte('Tuer', bogen(.37, .63), .16, holz, (TX, ty - .03, .14))
koerper('Stufe 1', [(.10, .34, .20, 4), (.20, .32, .18, 4)], stein, (TX, ty - .10))

# Fluegel: vier runde, bluetenartige Fluegel vor der linken vorderen Seite
HZ, HY = 1.76, TY - .92
rohr('Achse', [(TX, TY - .3, HZ), (TX, TY - .7, HZ), (TX, HY - .04, HZ)], .085, holz)
def blatt(l0, l1, b):
    pts = []
    for i in range(33):
        t = i / 32
        pts.append((l0 + (l1 - l0) * t, b * (math.sin(math.pi * t ** 1.25)) ** 0.42 * (0.72 + 0.28 * t)))
    return pts + [(x, -y) for x, y in reversed(pts[1:-1])]
for k in range(4):
    w = math.radians(-15 + 90 * k)
    u = (math.cos(w), 0, math.sin(w))
    v = (-math.sin(w), 0, math.cos(w))
    platte('Fluegelrand', blatt(.15, .97, .265), .045, gold, (TX, HY, HZ), u, v, .015)
    platte('Fluegeltuch', blatt(.195, .925, .215), .07, tuch, (TX, HY, HZ), u, v, .015)
    platte('Holm', [(.0, -.034), (.93, -.024), (.93, .024), (.0, .034)], .12, holz, (TX, HY, HZ), u, v, .012)
    for m, b in ((.42, .165), (.60, .20), (.78, .19)):   # Sprossen
        platte('Sprosse', [(m - .016, -b), (m + .016, -b), (m + .016, b), (m - .016, b)], .10, holz2, (TX, HY, HZ), u, v, .008)
kugel('Nabe', (TX, HY - .06, HZ), .125, gold, (1, .7, 1))

# Zubehoer als grobe Formen: Mehlsaecke und angelehnter Muehlstein
kreis = lambda r: [(r * math.cos(2 * math.pi * i / 48), r * math.sin(2 * math.pi * i / 48)) for i in range(48)]
platte('Muehlstein', kreis(.19), .09, stein, (.25, -.48, .32), u=(1, .25, 0), v=(-.06, .25, 1), rundung=.025)
platte('Muehlstein Loch', kreis(.05), .10, holz, (.25, -.48, .32), u=(1, .25, 0), v=(-.06, .25, 1), rundung=0)
for i, (x, y, r, h) in enumerate([(.52, -.42, .15, .30), (.74, -.26, .13, .25), (.72, -.52, .12, .20)]):
    rund(f'Sack {i}', [(.13, r * .8), (.13 + h * .2, r), (.13 + h * .6, r * .9), (.13 + h * .9, r * .38), (.13 + h, r * .30), (.13 + h * 1.22, r * .5), (.13 + h * 1.25, r * .1)], sack, (x, y))

ziel = Path(sys.argv[1])
ziel.mkdir(parents=True, exist_ok=True)
rendern(ziel / 'muehle_roh.png', 2, 2, (1024, 1024), (512, 790), 192)
