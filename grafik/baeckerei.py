"""Rohmodell Brioche-Baeckerei, 2 x 2 Felder, ohne Sockel."""
import math, random, sys
from pathlib import Path
import bpy
from rohmodell import leeren, farbe, koerper, rendern
from formen import rund, platte, rohr, kugel, bogen, fussabdruck

leeren(); random.seed(11); grad = math.radians
stein = farbe('Stein', (.55, .48, .50)); stein2 = farbe('Stein warm', (.62, .46, .38)); putz = farbe('Putz', (.86, .72, .54))
holz = farbe('Holz', (.33, .14, .05)); holz2 = farbe('Holz hell', (.52, .29, .14)); dach = farbe('Dach', (.36, .07, .42))
gold = farbe('Gold', (.80, .43, .07)); creme = farbe('Creme', (.93, .82, .66)); rosa = farbe('Himbeer', (.75, .12, .28))
brot = farbe('Brot', (.72, .36, .10)); sack = farbe('Sack', (.78, .62, .42)); blatt = farbe('Blatt', (.16, .42, .07)); dunkel = farbe('Ofenloch', (.10, .03, .02))
def leuchte(name, rgb, em, st):
    m = farbe(name, rgb); n = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    n.inputs['Emission Color'].default_value, n.inputs['Emission Strength'].default_value = (*em, 1), st; return m
licht = leuchte('Fenster', (1, .62, .16), (1, .55, .12), .55); glut = leuchte('Glut', (1, .35, .05), (1, .28, .03), 1.1)

TX, TY = -.20, .18
def flaeche(a, r, z):
    a = grad(a); return dict(ort=(TX + r * math.cos(a), TY + r * math.sin(a), z), u=(-math.sin(a), math.cos(a), 0))
def netz(name, v, f, mat, glatt=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = glatt
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def sektor(name, a0, a1, innen, aussen, dick, mat, n=24):
    """Ringstueck um den Turm; innen/aussen = (radius, hoehe)"""
    v, f = [], []
    for i in range(n + 1):
        a = grad(a0 + (a1 - a0) * i / n)
        for (r, z) in (innen, aussen, (aussen[0], aussen[1] - dick), (innen[0], innen[1] - dick)):
            v.append((TX + r * math.cos(a), TY + r * math.sin(a), z))
    for i in range(n):
        for k in range(4): f.append((4 * i + k, 4 * i + (k + 1) % 4, 4 * i + 4 + (k + 1) % 4, 4 * i + 4 + k))
    f += [(3, 2, 1, 0), (4 * n, 4 * n + 1, 4 * n + 2, 4 * n + 3)]
    return netz(name, v, f, mat, False)

# Haus: rund und bauchig
rund('Haus', [(-.03, .60), (.12, .63), (.45, .62), (.85, .56), (1.12, .52)], putz, (TX, TY))
for i in range(9):
    a = grad(40 * i + 25)
    if min(abs((40 * i + 25 - w + 180) % 360 - 180) for w in (-90, -35)) < 22: continue
    rohr('Balken', [(TX + r * math.cos(a), TY + r * math.sin(a), z) for r, z in ((.62, .02), (.635, .45), (.56, 1.05))], .034, holz)

# Brioche-Dach: gewellter Rand, bauchig, oben ein kleiner Knubbel
prof = [(.98, .50), (.94, .74), (.98, .83), (1.08, .855), (1.24, .81), (1.46, .69), (1.66, .53), (1.80, .37), (1.86, .25), (1.90, .235), (1.98, .265), (2.08, .25), (2.17, .17), (2.215, .05)]
n = 192; v, f = [], []; P = []
for i in range(len(prof) - 1):
    A, B, C, D = prof[max(i - 1, 0)], prof[i], prof[i + 1], prof[min(i + 2, len(prof) - 1)]
    for k in range(6):
        t = k / 6; P.append(tuple(.5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t ** 3) for j in (0, 1)))
P.append(prof[-1])
for z, r in P:
    w = .045 * max(0, 1 - abs(z - 1.10) / .75)
    for i in range(n):
        a = 2 * math.pi * i / n; rr = r * (1 + w * (abs(math.cos(6 * a)) ** .8 * 2 - 1.2))
        v.append((TX + rr * math.cos(a), TY + rr * math.sin(a), z))
for r in range(len(P) - 1):
    for i in range(n): f.append((r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i))
f.append(tuple(range((len(P) - 1) * n, len(P) * n))); netz('Dach', v, f, dach)
rund('Dachring', [(1.84, .27), (1.855, .30), (1.88, .305), (1.905, .29), (1.92, .24)], gold, (TX, TY))
rand = []
for i in range(96):
    a = 2 * math.pi * i / 96; rr = .845 * (1 + .036 * (abs(math.cos(6 * a)) ** .8 * 2 - 1.2)); rand.append((TX + rr * math.cos(a), TY + rr * math.sin(a), .985))
rohr('Dachkante', rand, .042, gold, True)
kugel('Dachknopf', (TX, TY, 2.24), .06, gold)

# Gauben-Fenster im Dach (rund) zur rechten vorderen Seite
def giebel(b, unten, oben):
    r = [(b * (1 - i / 24), unten + (oben - unten) * (.75 * i / 24 + .25 * (i / 24) ** 2) + .03 * (1 - i / 24) ** 6) for i in range(25)]
    return r + [(-x, y) for x, y in reversed(r[:-1])]
g = giebel(.27, 1.36, 1.74); gi = [(x * .93, y - .07) for x, y in g]
platte('Gaube', [(-.18, 1.2), (.18, 1.2), (.18, 1.42), (0, 1.66), (-.18, 1.42)], .40, putz, (TX + .56, TY, 0), u=(0, 1, 0))
platte('Gaubendach', g + list(reversed(gi)), .50, dach, (TX + .55, TY, 0), u=(0, 1, 0), rundung=.02)
platte('Gaubenkante', [(x * 1.04, y + .02) for x, y in g] + [(x * .95, y - .02) for x, y in reversed(gi)], .05, gold, (TX + .80, TY, 0), u=(0, 1, 0), rundung=.018)
kreis = lambda r, m=36: [(r * math.cos(2 * math.pi * i / m), r * math.sin(2 * math.pi * i / m)) for i in range(m)]
platte('Gaubenfenster Rahmen', kreis(.115), .05, gold, (TX + .765, TY, 1.40), u=(0, 1, 0)); platte('Gaubenfenster', kreis(.08), .05, licht, (TX + .785, TY, 1.40), u=(0, 1, 0))

# Tuer mittig auf der linken vorderen Seite
platte('Tuerrahmen', bogen(.44, .72), .12, stein, **flaeche(-90, .605, -.01)); platte('Tuer', bogen(.32, .61), .12, holz, **flaeche(-90, .63, .0))
platte('Tuerfenster', kreis(.07), .12, licht, **flaeche(-90, .645, .43))
# goldene Brezel als Ladenschild neben der Tuer
BX, BY, BZ = TX + .85 * math.cos(grad(-118)), TY + .85 * math.sin(grad(-118)), .72
for o in (-.07, .07): rohr('Schildkette', [(BX + o * .8, BY, .97), (BX + o, BY, .90), (BX + o, BY, BZ + .09)], .012, gold)
bz = [(0, -.10), (-.09, -.05), (-.13, .04), (-.08, .11), (-.01, .06), (.05, -.05), (.09, -.12)]
brz = [(-.075, -.10), (-.02, -.02), (.05, .07), (.10, .09), (.135, .03), (.09, -.07), (0, -.115), (-.09, -.07), (-.135, .03), (-.10, .09), (-.05, .07), (.02, -.02), (.075, -.10)]
rohr('Brezel', [(BX + x, BY, BZ + z) for x, z in brz], .027, gold)

# Brottheke vorn mit gestreifter Markise
sektor('Thekenfenster', -58, -12, (.60, .74), (.615, .74), .34, licht)
sektor('Theke', -64, -8, (.58, .37), (.83, .37), .05, holz2); sektor('Thekenfront', -62, -10, (.58, .33), (.78, .33), .35, holz)
for i in range(8): sektor(f'Markise {i}', -66 + 7.5 * i, -66 + 7.5 * (i + 1), (.56, .90), (.90, .73), .045, rosa if i % 2 else creme, 4)
for a, r, z, s in [(-56, .72, .42, (.085, .055, .05)), (-46, .70, .43, (.07, .07, .055)), (-46, .78, .41, (.055, .055, .04)), (-34, .72, .42, (.10, .05, .05)), (-23, .70, .43, (.07, .07, .055)), (-22, .79, .41, (.05, .05, .035)), (-14, .72, .42, (.075, .05, .05))]:
    kugel('Brot', (TX + r * math.cos(grad(a)), TY + r * math.sin(grad(a)), z), 1, brot, s)

# Steinofen rechts: Kuppel mit Gluehloch zur rechten vorderen Seite, krummer Schornstein
OX, OY = .56, .40
rund('Ofen', [(-.03, .40), (.10, .41), (.34, .40), (.52, .35), (.68, .24), (.76, .10), (.775, .02)], stein2, (OX, OY))
platte('Ofenbogen', bogen(.42, .46), .12, stein, (OX + .375, OY, .06), u=(0, 1, 0)); platte('Ofenloch', bogen(.29, .33), .12, dunkel, (OX + .392, OY, .13), u=(0, 1, 0)); platte('Glut', bogen(.22, .20), .12, glut, (OX + .40, OY, .135), u=(0, 1, 0))
platte('Ofensims', [(-.24, -.03), (.24, -.03), (.24, .03), (-.24, .03)], .14, stein, (OX + .41, OY, .10), u=(0, 1, 0))
SX, SY = OX + .02, OY + .20
rund('Schornstein', [(.45, .165), (.85, .15, .0, .0), (1.25, .135, .04, .0), (1.62, .125, .0, .03), (1.90, .125, .03, .03)], stein2, (SX, SY), e=3)
rund('Schornsteinkranz', [(1.86, .14, .03, .03), (1.88, .175, .03, .03), (1.95, .18, .03, .03), (1.98, .15, .03, .03)], stein, (SX, SY), e=3)
for w in (0, 120, 240): rohr('Haubenstab', [(SX + .03 + .11 * math.cos(grad(w)), SY + .03 + .11 * math.sin(grad(w)), z) for z in (1.96, 2.02, 2.09)], .016, gold)
rund('Schornsteinhut', [(2.07, .17, .03, .03), (2.09, .185, .03, .03), (2.17, .10, .03, .03), (2.24, .015, .03, .03)], dach, (SX, SY))

# Brennholz, Mehlsack, Brotkorb
for i, (y, z) in enumerate([(-.40, .06), (-.27, .06), (-.14, .06), (-.335, .165), (-.205, .165), (-.27, .27)]):
    rohr(f'Scheit {i}', [(.60, y, z), (.75, y, z), (.90, y, z)], .062, holz2 if i % 2 else holz)
def mehlsack(x, y, r, h): rund('Sack', [(-.01, r * .85), (h * .2, r), (h * .6, r * .9), (h * .9, r * .38), (h, r * .30), (h * 1.2, r * .5), (h * 1.23, r * .1)], sack, (x, y))
mehlsack(-.80, -.28, .13, .27)
rund('Korb', [(-.01, .10), (.10, .125), (.19, .135), (.20, .11)], holz2, (.44, -.76))
for d, w in ((-.05, 20), (.0, -10), (.05, 8)): rohr('Baguette', [(.44 + d, -.76, .10), (.44 + d * 1.6, -.76 + d * .4, .24), (.44 + d * 2.4, -.77 + d, .37)], .036, brot)

# Findlinge am Hausfuss, lose Trittsteine, Buesche: loesen die Bodenkante auf
def trittstein(x, y, r):
    ph = random.random() * 6
    p = [((rr := r * (1 + .10 * math.sin(2 * t + ph) + .07 * math.sin(3 * t + 2 * ph))) * math.cos(t), rr * .82 * math.sin(t)) for t in (2 * math.pi * i / 72 for i in range(72))]
    platte('Trittstein', p, .05, stein, (x, y, .012), u=(1, random.uniform(-.5, .5), 0), v=(0, 1, 0), rundung=.018)
for x, y, r in [(-.20, -.58, .15), (-.02, -.70, .10), (-.38, -.74, .11), (-.16, -.86, .12), (-.55, -.62, .08), (.05, -.92, .07), (.22, -.80, .08), (.66, -.72, .06), (.95, -.02, .06)]: trittstein(x, y, r)
for a, r in ((-122, .10), (-136, .08), (-150, .11), (-166, .09)):
    kugel('Findling', (TX + .66 * math.cos(grad(a)), TY + .66 * math.sin(grad(a)), .03), r, stein, (1, 1, .8))
for x, y, r in [(-.93, -.12, .09), (-.68, -.46, .07), (.24, -.60, .06), (.98, .66, .08), (-.90, .10, .11)]: kugel('Busch', (x, y, r * .5), r, blatt, (1, 1, .85))

ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
rendern(ziel / 'baeckerei_roh.png', 2, 2, (1024, 1024), (512, 790), int(sys.argv[2]) if len(sys.argv) > 2 else 48)
fussabdruck(ziel / 'baeckerei_fuss.png')
