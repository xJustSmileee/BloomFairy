"""Rohmodell Zauberbaum-Muehle, 2 x 2 Felder, OHNE Sockel: Wurzeln und lose Trittsteine laufen in die Wiese."""
import math, random, sys
from pathlib import Path
import bpy
from rohmodell import leeren, farbe, koerper, rendern
from formen import rund, platte, rohr, kugel, bogen

leeren()
rinde = farbe('Rinde', (.38, .19, .09)); rinde2 = farbe('Rinde hell', (.50, .28, .14))
stein = farbe('Stein', (.55, .48, .50)); putz = farbe('Putz', (.86, .72, .54))
holz = farbe('Holz', (.33, .14, .05)); dach = farbe('Dach', (.30, .07, .48))
gold = farbe('Gold', (.80, .43, .07)); tuch = farbe('Tuch', (.93, .74, .42))
sack = farbe('Sack', (.78, .62, .42)); blatt = farbe('Blatt', (.16, .42, .07)); pilz = farbe('Pilz', (.80, .20, .38))
licht = farbe('Fenster', (1.0, .62, .16))
n_ = next(n for n in licht.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
n_.inputs['Emission Color'].default_value, n_.inputs['Emission Strength'].default_value = (1.0, .55, .12, 1), .55

TX, TY = -.14, .14
grad = math.radians

# Baumstamm mit Wurzelanlauf: Radius haengt von Hoehe und Richtung ab
WURZELN = [(-47, .36), (-130, .34), (-8, .16), (45, .22), (100, .24), (165, .27), (205, .22)]
def stamm():
    n, hs = 180, [i / 40 * 1.22 for i in range(41)]
    v, f = [], []
    for z in hs:
        for i in range(n):
            a = 2 * math.pi * i / n
            r = .47 - .05 * math.sin(math.pi * min(z / 1.2, 1)) + .07 * max(0, (z - .85) / .37) ** 1.5
            r += .012 * math.sin(11 * a + 3 * z) + .010 * math.sin(17 * a - 4 * z)
            for w, l in WURZELN:
                d = (a - grad(w) + math.pi) % (2 * math.pi) - math.pi
                r += l * math.exp(-(d / .24) ** 2) * math.exp(-z / .17) + .035 * math.exp(-(d / .2) ** 2) * math.exp(-z / .6)
            v.append((TX + r * math.cos(a), TY + r * math.sin(a), z))
    for k in range(len(hs) - 1):
        for i in range(n):
            j = (i + 1) % n
            f.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    me = bpy.data.meshes.new('Stamm'); me.from_pydata(v, [], f); me.materials.append(rinde)
    for p in me.polygons: p.use_smooth = True
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('Stamm', me))
stamm()
# auslaufende Wurzeln, die in den Boden tauchen
for w, l in WURZELN:
    a = grad(w); R = .44 + l
    def q(r, da, z): return (TX + r * math.cos(a + da), TY + r * math.sin(a + da), z)
    rohr(f'Wurzel {w}', [q(R - .26, 0, .16), q(R - .10, .05, .07), q(R + .04, -.03, .025), q(R + .19, .09, -.05)], [.13, .105, .075, .035], rinde)

def flaeche(a, r, z):
    """Ort und u-Richtung fuer etwas, das am Turm in Richtung a haengt"""
    a = grad(a)
    return dict(ort=(TX + r * math.cos(a), TY + r * math.sin(a), z), u=(-math.sin(a), math.cos(a), 0))

# Tuer im Stamm (linke vordere Seite)
platte('Tuerrahmen', bogen(.46, .70), .13, stein, **flaeche(-90, .485, .0))
platte('Tuer', bogen(.34, .60), .13, holz, **flaeche(-90, .505, .01))
kugel('Tuerlampe', (TX + .30, TY - .60, .62), .055, licht)

# Stockwerk: bauchig, auskragend, Fachwerk
rund('Kragen', [(1.08, .48), (1.14, .60), (1.20, .635), (1.24, .62)], holz, (TX, TY))
rund('Stock', [(1.20, .585), (1.42, .62), (1.72, .60), (1.86, .56)], putz, (TX, TY))
for i in range(10):
    a = grad(36 * i + 9)
    rohr(f'Balken {i}', [(TX + r * math.cos(a), TY + r * math.sin(a), z) for r, z in ((.60, 1.20), (.635, 1.44), (.60, 1.80))], .032, holz)
for w, b, h in ((0, .28, .34), (-50, .24, .30)):
    platte(f'Fensterrahmen {w}', bogen(b, h), .08, gold, **flaeche(w, .615, 1.27))
    platte(f'Fenster {w}', bogen(b - .08, h - .08), .08, licht, **flaeche(w, .635, 1.31))
    kasten = flaeche(w, .68, 1.24)
    platte(f'Blumenkasten {w}', [(-b * .62, -.05), (b * .62, -.05), (b * .62, .05), (-b * .62, .05)], .10, holz, **kasten)
    for k in (-1, 0, 1):
        u = kasten['u']; o = kasten['ort']
        kugel('Busch', (o[0] + u[0] * k * b * .4, o[1] + u[1] * k * b * .4, 1.31), .06, blatt)

# Zauberhut-Dach: weite Krempe, geknickte Spitze
hut = [(1.70, .74), (1.74, .765), (1.84, .67), (2.04, .54), (2.30, .42, .0, .0), (2.54, .29, .02, .015), (2.76, .175, .07, .05), (2.92, .09, .15, .10), (2.97, .045, .24, .16), (2.93, .015, .31, .21)]
rund('Hut', hut, dach, (TX, TY))
rund('Krempe', [(1.66, .70), (1.675, .765), (1.71, .79), (1.75, .775), (1.77, .71)], gold, (TX, TY))
kugel('Spitzenglocke', (TX + .32, TY + .22, 2.85), .065, gold)

# Giebel mit Fluegelachse zur linken vorderen Seite
def giebel(b, unten, oben):
    r = [(b * (1 - i / 24), unten + (oben - unten) * (.55 * i / 24 + .45 * (i / 24) ** 2.2) + .035 * (1 - i / 24) ** 6) for i in range(25)]
    return r + [(-x, y) for x, y in reversed(r[:-1])]
def dachstueck(name, b, unten, oben, tiefe, ort, u, vorn, dick=.08, rand=.06):
    a = giebel(b, unten, oben); i = [(x * .94, y - dick) for x, y in a]
    platte(name, a + list(reversed(i)), tiefe, dach, (*ort, 0), u=u, rundung=.022)
    platte(name + ' Kante', [(x * 1.04, y + .02) for x, y in a] + [(x * .96, y - .02) for x, y in reversed(i)], rand, gold, (*vorn, 0), u=u, rundung=.02)
platte('Achsgiebel', [(-.20, 1.68), (.20, 1.68), (.20, 2.04), (0, 2.28), (-.20, 2.04)], .50, putz, (TX, TY - .50, 0))
dachstueck('Achsdach', .34, 1.95, 2.42, .58, (TX, TY - .47), (1, 0, 0), (TX, TY - .78))

# Fluegel: klassisch einseitig bespannt, aussen breit und rund, wie ein Windrad
HZ, HY = 1.92, TY - 1.02
rohr('Achse', [(TX, TY - .5, HZ), (TX, TY - .8, HZ), (TX, HY - .03, HZ)], .07, holz)
def segel(l0, l1, b0, b1, s=0.0):
    p = [(l0 + s, s * .6), (l1 - s, s * .6)]
    for i in range(13):                       # runde Aussenecke
        t = math.pi / 2 * i / 12
        p.append((l1 - s - .16 * (1 - math.cos(t)) , (b1 - .16) + .16 * math.sin(t) - s))
    for i in range(1, 13):                    # geschwungene Hinterkante
        t = i / 12
        p.append((l1 - .16 - (l1 - .16 - l0 - s) * t, b1 + (b0 - b1) * t - .05 * math.sin(math.pi * t) - s))
    return p
for k in range(4):
    w = grad(-18 + 90 * k)
    u, v = (math.cos(w), 0, math.sin(w)), (-math.sin(w), 0, math.cos(w))
    platte('Segelrahmen', segel(.20, .98, .14, .37), .045, holz, (TX, HY, HZ), u, v, .012)
    platte('Segeltuch', segel(.20, .98, .14, .37, .028), .07, tuch, (TX, HY, HZ), u, v, .012)
    for m in (.40, .58, .76):
        platte('Sprosse', [(m - .013, -.02), (m + .013, -.02), (m + .013, .07 + .25 * (m - .2) / .62), (m - .013, .07 + .25 * (m - .2) / .62)], .10, holz, (TX, HY, HZ), u, v, .006)
    platte('Holm', [(0, -.036), (1.02, -.026), (1.02, .026), (0, .036)], .12, holz, (TX, HY, HZ), u, v, .012)
    kugel('Spitze', (TX + 1.03 * u[0], HY, HZ + 1.03 * u[2]), .04, gold)
kugel('Nabe', (TX, HY - .06, HZ), .115, gold, (1, .7, 1))

# Mahlplatz rechts: offenes Vordach mit Mahlwerk
VX, VY = .56, .22
a = [(-.44, .80), (-.2, .82), (.05, .77), (.28, .66), (.43, .61)]        # Dachlinie nach +x fallend
platte('Vordach', a + [(x, y - .07) for x, y in reversed(a)], .84, dach, (VX - .02, VY, 0), u=(1, 0, 0), rundung=.025)
platte('Vordachkante', [(-.44, -.05), (.44, -.05), (.44, .05), (-.44, .05)], .06, gold, (VX + .41, VY, .60), u=(0, 1, 0), rundung=.025)
for y in (-.34, .34):
    rohr('Pfosten', [(VX + .33, VY + y, -.02), (VX + .31, VY + y * .98, .32), (VX + .33, VY + y, .62)], .042, rinde2)
rund('Mahltisch', [(-.01, .20), (.10, .21), (.20, .19)], stein, (VX + .02, VY - .02))
rund('Laeuferstein', [(.21, .22), (.24, .235), (.32, .235), (.35, .22)], stein, (VX + .02, VY - .02))
rund('Trichter', [(.35, .05), (.42, .07), (.54, .15), (.56, .15)], holz, (VX + .02, VY - .02))
def mehlsack(x, y, r, h):
    rund('Sack', [(-.01, r * .85), (h * .2, r), (h * .6, r * .9), (h * .9, r * .38), (h, r * .30), (h * 1.2, r * .5), (h * 1.23, r * .1)], sack, (x, y))
mehlsack(.62, -.36, .14, .28); mehlsack(.80, -.24, .115, .22)

# lose Trittsteine von der Tuer weg, einzeln, mit Luecken fuers Gras
random.seed(4)
def trittstein(x, y, r):
    n, ph = 9, random.random() * 6
    p = []
    for i in range(72):
        t = 2 * math.pi * i / 72
        rr = r * (1 + .10 * math.sin(2 * t + ph) + .07 * math.sin(3 * t + 2 * ph))
        p.append((rr * math.cos(t), rr * .82 * math.sin(t)))
    platte('Trittstein', p, .05, stein, (x, y, .012), u=(1, random.uniform(-.5, .5), 0), v=(0, 1, 0), rundung=.018)
for x, y, r in [(-.14, -.52, .17), (.10, -.62, .105), (-.36, -.66, .10), (-.08, -.80, .13), (.17, -.86, .09), (-.30, -.90, .08), (.36, -.72, .08), (.40, -.56, .07), (.86, -.52, .07), (.93, .02, .07)]:
    trittstein(x, y, r)
# Pilze und Buesche dort, wo Stamm und Wiese sich treffen
for x, y, h, r in [(.24, -.44, .16, .085), (.33, -.40, .10, .055), (-.72, -.42, .13, .075), (-.80, -.33, .09, .05)]:
    rund('Pilzstiel', [(-.02, r * .4), (h, r * .32)], putz, (x, y)); rund('Pilzhut', [(h - .02, r * .9), (h, r), (h + r * .5, r * .75), (h + r * .8, r * .2)], pilz, (x, y))
for x, y, r in [(-.62, -.52, .085), (-.50, -.46, .10), (.44, -.24, .07), (-.86, .10, .11), (.88, .66, .09), (.95, -.20, .05)]:
    kugel('Busch', (x, y, r * .55), r, blatt, (1, 1, .85))

ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
rendern(ziel / 'muehle2_roh.png', 2, 2, (1024, 1024), (512, 790), int(sys.argv[2]) if len(sys.argv) > 2 else 48)
from formen import fussabdruck
fussabdruck(ziel / 'muehle2_fuss.png')
