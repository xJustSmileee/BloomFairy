"""Rohmodell Lagerhaus: bauchige Scheune mit geschwungenem Dach und Eichel-Vorratsturm, 2 x 2 Felder, ohne Sockel."""
import math, random, sys
from pathlib import Path
import bpy
from rohmodell import leeren, farbe, koerper, rendern
from formen import rund, platte, rohr, kugel, bogen, fussabdruck

leeren(); random.seed(5); grad = math.radians
stein = farbe('Stein', (.55, .48, .50)); putz = farbe('Putz', (.86, .72, .54)); holz = farbe('Holz', (.33, .14, .05)); holz2 = farbe('Holz hell', (.52, .29, .14))
dach = farbe('Dach', (.13, .10, .50)); gold = farbe('Gold', (.80, .43, .07)); honig = farbe('Eichel', (.72, .36, .10)); sack = farbe('Sack', (.70, .50, .30))
blatt = farbe('Blatt', (.16, .42, .07)); rot = farbe('Apfel', (.70, .06, .05)); kuerbis = farbe('Kuerbis', (.88, .30, .04)); heu = farbe('Heu', (.85, .62, .20)); metall = farbe('Kanne', (.55, .60, .68))
def leuchte(name, rgb, em, st):
    m = farbe(name, rgb); n = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    n.inputs['Emission Color'].default_value, n.inputs['Emission Strength'].default_value = (*em, 1), st; return m
licht = leuchte('Fenster', (1, .62, .16), (1, .55, .12), .55); innen = leuchte('Innen', (.55, .26, .07), (1, .45, .10), .16)
kreis = lambda r, m=40: [(r * math.cos(2 * math.pi * i / m), r * math.sin(2 * math.pi * i / m)) for i in range(m)]
X, Y = -.26, .12; VORN, HINTEN = Y - .60, Y + .62      # Scheune, Giebel zeigt nach links vorn

# bauchige Scheune: Waende nach oben leicht ausgestellt
koerper('Haus', [(-.03, .56, .58, 5), (.40, .60, .60, 5), (.84, .57, .58, 5)], putz, (X, Y))
# Dach: Querschnitt wie ein umgedrehtes Boot, First schwingt zu den Enden hoch
def schnitt(t, s=1.0):
    """t = -1 (vorn) .. 1 (hinten); liefert den Querschnitt (x, z)"""
    hoch = .20 * abs(t) ** 2.2 + (.05 if t < 0 else 0) * abs(t) ** 3; weit = 1 + .06 * t * t; p = []
    for i in range(41):
        a = i / 40 * 2 - 1; b = abs(a)
        x = math.copysign((.72 * b + .10 * math.sin(math.pi * b) ** 1.0) * weit * s, a)
        z = .74 + .05 * b ** 8 + (1.56 + hoch - .74) * (1 - b ** 1.75) ** .86
        p.append((x, .74 + (z - .74) * s if s < 1 else z))
    return p
n = 28; v, f = [], []
for j in range(n + 1):
    t = j / n * 2 - 1; y = Y + .02 + t * .74; q = schnitt(t) + schnitt(t, .90)[::-1]
    v += [(X + x, y - .05 * max(0, z - 1.2) * (t < 0) * abs(t) , z) for x, z in q]
m = 82
for j in range(n):
    for i in range(m): f.append((j * m + i, (j + 1) * m + i, (j + 1) * m + (i + 1) % m, j * m + (i + 1) % m))
for j in (0, n):
    for i in range(40): f.append((j * m + i, j * m + i + 1, j * m + m - 2 - i, j * m + m - 1 - i))
me = bpy.data.meshes.new('Dach'); me.from_pydata(v, [], f); me.materials.append(dach)
for p in me.polygons: p.use_smooth = len(p.vertices) == 4 and p.index < n * m
me.update(); o = bpy.data.objects.new('Dach', me); bpy.context.scene.collection.objects.link(o)
b = o.modifiers.new('R', 'BEVEL'); b.width, b.segments, b.limit_method = .015, 3, 'ANGLE'; b.angle_limit = grad(50)
yv = Y + .02 - .74
kante = [(X + x * 1.01, yv - .02 - .05 * max(0, z - 1.2), z + .005) for x, z in schnitt(-1)]
rohr('Ortgang', kante, .046, gold)
for s in (1, -1): k = kante[-1 if s > 0 else 0]; kugel('Volute', (k[0] + .02 * s, k[1], k[2] - .01), .072, gold)
for s in (-1, 1): rohr('Traufe', [(X + s * schnitt(t)[-1][0], Y + .02 + t * .74, schnitt(t)[-1][1] - .01) for t in (-1, -.5, 0, .5, 1)], .036, gold)
rohr('First', [(X, Y + .02 + t * .74 - (.05 * .55 if t < -.9 else 0), schnitt(t)[20][1] + .015) for t in (-1, -.7, -.35, 0, .35, .7, 1)], .042, gold)
fz = schnitt(-1)[20][1]; rohr('Firstlocke', [(X, yv, fz), (X, yv - .10, fz + .10), (X, yv - .05, fz + .22), (X, yv + .06, fz + .19), (X, yv + .03, fz + .10)], [.050, .046, .038, .030, .018], gold)
# Giebelwand
g = [(x * .97, z) for x, z in schnitt(-.8, .90)]
platte('Giebel', [(-.56, .60), (.56, .60)] + g[::-1], .10, putz, (X, VORN + .05, 0), u=(1, 0, 0), rundung=0)
for s in (-1, 1): rohr('Eckbalken', [(X + s * .53, VORN - .02, -.02), (X + s * .57, VORN - .03, .42), (X + s * .54, VORN - .02, .86)], .045, holz)
rohr('Querbalken', [(X - .55, VORN - .02, .86), (X, VORN - .03, .875), (X + .55, VORN - .02, .86)], .042, holz)

# offenes Scheunentor mit vollen Regalen, Torfluegel an die Wand geklappt
platte('Torrahmen', bogen(.62, .79), .11, stein, (X, VORN - .005, -.01), u=(1, 0, 0)); platte('Innen', bogen(.48, .70), .12, innen, (X, VORN - .012, 0), u=(1, 0, 0), rundung=.005)
for z in (.24, .44): platte('Regal', [(-.23, z), (.23, z), (.23, z + .025), (-.23, z + .025)], .15, holz2, (X, VORN - .015, 0), u=(1, 0, 0), rundung=.005)
for i, (x, z, r, mt) in enumerate([(-.16, .31, .055, rot), (-.04, .315, .05, metall), (.08, .315, .055, honig), (.18, .305, .045, kuerbis), (-.13, .51, .05, honig), (0, .515, .05, rot), (.12, .51, .045, metall), (-.12, .09, .09, sack), (.10, .08, .085, heu)]): kugel('Vorrat', (X + x, VORN - .07, z), 1, mt, (r, .04, r * 1.1))
for s in (-1, 1):
    fl = [(0, .03), (.235, .03)] + [(.235 * math.cos(math.pi / 2 * i / 10), .44 + .25 * math.sin(math.pi / 2 * i / 10)) for i in range(11)]
    fl = [(-s * a if s > 0 else a, z) for a, z in fl]
    platte('Torfluegel', fl if s < 0 else fl[::-1], .05, holz2, (X + s * .545, VORN - .075, 0), u=(1, 0, 0), rundung=.015)
    for z in (.16, .42): rohr('Band', [(X + s * .54, VORN - .115, z), (X + s * .44, VORN - .115, z), (X + s * .35, VORN - .115, z)], .016, gold)
# Heuboden-Fenster und Lastenkran mit haengender Kiste
platte('Lukenrahmen', kreis(.175), .10, gold, (X, VORN - .005, 1.13), u=(1, 0, 0)); platte('Luke', kreis(.13), .12, licht, (X, VORN - .008, 1.13), u=(1, 0, 0), rundung=.01)
for i in range(9): w = -.10 + i * .025; rohr('Heu', [(X + w, VORN - .06, 1.05), (X + w * 1.3, VORN - .12, 1.05), (X + w * 1.6, VORN - .15, .98 - .02 * (i % 3))], .014, heu)
KY = VORN - .40; rohr('Kranbalken', [(X, VORN + .1, 1.44), (X, VORN - .2, 1.45), (X, KY - .05, 1.47)], .042, holz); rohr('Strebe', [(X, VORN - .02, 1.32), (X, VORN - .12, 1.38), (X, VORN - .22, 1.45)], .024, holz)
platte('Rolle', kreis(.06), .045, gold, (X, KY, 1.38), u=(0, 1, 0)); rohr('Seil', [(X, KY - .05, 1.38), (X, KY - .05, 1.2), (X, KY - .05, 1.06)], .013, sack)
koerper('Kiste', [(.80, .12, .12, 9), (.98, .13, .13, 9)], holz2, (X, KY - .05)); [kugel('Apfel', (X + a, KY - .05 + c, 1.0), .05, rot) for a, c in ((-.05, -.04), (.05, -.05), (.0, .05), (.07, .05))]
for a, c in ((-.12, -.12), (.12, -.12), (.12, .12)): rohr('Schlaufe', [(X + a, KY - .05 + c, .97), (X + a * .5, KY - .05 + c * .5, 1.06), (X, KY - .05, 1.10)], .010, sack)

# Eichel-Turm
TX, TY = .55, .52
rund('Turmfuss', [(-.03, .33), (.08, .34), (.17, .315), (.20, .25)], stein, (TX, TY))
rund('Eichel', [(.08, .21), (.20, .275), (.42, .345), (.75, .395), (1.05, .395), (1.32, .36)], honig, (TX, TY))
for z, r in ((1.06, .398),): rund('Reif', [(z - .025, r - .01), (z, r + .012), (z + .025, r - .01)], gold, (TX, TY))
rund('Eichelhut', [(1.18, .36), (1.17, .45), (1.22, .49), (1.33, .48), (1.47, .41), (1.58, .28), (1.65, .14), (1.72, .07), (1.76, .03)], dach, (TX, TY))
for k in range(5):
    z, q = ((1.27, .487), (1.36, .468), (1.445, .425), (1.52, .357), (1.585, .272))[k]
    for i in range(18):
        a = 2 * math.pi * (i + .5 * (k % 2)) / 18; kugel('Schuppe', (TX + q * .90 * math.cos(a), TY + q * .90 * math.sin(a), z - .012), 1, dach, (q * .155, q * .155, .055))
rund('Hutrand', [(1.165, .44), (1.18, .492), (1.215, .502), (1.245, .49)], gold, (TX, TY))
rohr('Stiel', [(TX, TY, 1.66), (TX, TY + .01, 1.82), (TX + .06, TY + .04, 1.95), (TX + .15, TY + .09, 1.99)], [.062, .046, .042, .058], holz)
for w, l in ((20, .17), (200, .15)): platte('Eichenblatt', [(l * 1.0 * math.cos(a) * (1 + .16 * math.cos(5 * a)), l * .55 * math.sin(a) * (1 + .16 * math.cos(5 * a))) for a in (2 * math.pi * i / 50 for i in range(50))], .025, blatt, (TX + .12 * math.cos(grad(w)), TY + .12 * math.sin(grad(w)), 1.76), u=(math.cos(grad(w)), math.sin(grad(w)), .35), v=(-math.sin(grad(w)), math.cos(grad(w)), .15), rundung=.01)
# rundes Tuerchen und Kornrutsche zur rechten vorderen Seite
platte('Turmfenster Rahmen', kreis(.115), .10, gold, (TX + .355, TY - .02, .84), u=(0, 1, 0)); platte('Turmfenster', kreis(.08), .12, licht, (TX + .358, TY - .02, .84), u=(0, 1, 0))
platte('Rutsche', [(-.075, 0), (.075, 0), (.075, .30), (-.075, .30)], .05, holz2, (TX + .46, TY - .02, .24), u=(0, 1, 0), v=(-.75, 0, .75)); platte('Klappe', bogen(.20, .20), .06, holz, (TX + .37, TY - .02, .40), u=(0, 1, 0))
koerper('Kornkiste', [(-.02, .11, .15, 7), (.17, .12, .16, 7)], holz2, (.86, .50)); koerper('Korn', [(.15, .10, .14, 6), (.20, .06, .09, 4)], heu, (.86, .50))

# rechte Wand: Fenster mit Blumenkasten, Faesser, Kuerbisse, Milchkanne, Sack
platte('Fensterrahmen', bogen(.26, .34), .10, holz, (X + .585, -.12, .40), u=(0, 1, 0)); platte('Fenster', bogen(.18, .28), .12, licht, (X + .588, -.12, .43), u=(0, 1, 0)); platte('Kasten', [(-.17, 0), (.17, 0), (.17, .08), (-.17, .08)], .12, holz2, (X + .65, -.12, .33), u=(0, 1, 0))
for i in range(5): kugel('Bluete', (X + .67, -.25 + i * .065, .43 + .015 * (i % 2)), .045, blatt if i % 2 else rot)
def fass(x, y, r, h): rund('Fass', [(-.02, r * .84), (h * .5, r), (h, r * .84), (h * 1.01, r * .7)], holz2, (x, y)); [rund('Reif', [(z - .015, q * .99), (z, q * 1.05), (z + .015, q * .99)], gold, (x, y)) for z, q in ((h * .22, r * .945), (h * .78, r * .945))]
fass(.56, -.02, .13, .31); fass(.52, -.31, .115, .26)
for x, y, r in ((.78, -.16, .11), (.74, -.38, .085), (.90, -.02, .065)): [kugel('Kuerbis', (x + r * .42 * math.cos(k * 1.047), y + r * .42 * math.sin(k * 1.047), r * .68), 1, kuerbis, (r * .62, r * .62, r * .74)) for k in range(6)]; rohr('Stiel', [(x, y, r * 1.2), (x, y, r * 1.5), (x + .02, y + .02, r * 1.75)], .017, blatt)
rund('Sack', [(-.01, .12), (.06, .145), (.17, .13), (.25, .055), (.28, .045), (.33, .075), (.34, .015)], sack, (.52, -.62))
rund('Kanne', [(-.01, .085), (.16, .09), (.22, .055), (.27, .05), (.29, .065), (.31, .03)], metall, (.36, -.88))
koerper('Apfelkiste', [(-.01, .13, .10, 9), (.15, .14, .11, 9)], holz2, (-.86, -.68)); [kugel('Apfel', (-.86 + a, -.68 + c, .16), .048, rot) for a, c in ((-.08, .0), (.0, -.04), (.08, .02), (.01, .05))]

def trittstein(x, y, r):
    ph = random.random() * 6
    p = [((rr := r * (1 + .10 * math.sin(2 * t + ph) + .07 * math.sin(3 * t + 2 * ph))) * math.cos(t), rr * .82 * math.sin(t)) for t in (2 * math.pi * i / 72 for i in range(72))]
    platte('Trittstein', p, .05, stein, (x, y, .012), u=(1, random.uniform(-.5, .5), 0), v=(0, 1, 0), rundung=.018)
for x, y, r in [(-.26, -.66, .15), (-.06, -.74, .09), (-.46, -.74, .10), (-.24, -.88, .11), (-.05, -.92, .07), (-.50, -.92, .07), (.16, -.90, .06), (.95, .22, .06)]: trittstein(x, y, r)
for x, y, r in ((-.84, -.36, .10), (-.86, -.18, .08), (.33, -.47, .075), (.90, .74, .08)): kugel('Findling', (x, y, r * .3), r, stein, (1, 1, .8))
for x, y, r in [(-.92, -.02, .09), (.97, .62, .07)]: kugel('Busch', (x, y, r * .5), r, blatt, (1, 1, .85))

ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
rendern(ziel / 'lagerhaus_roh.png', 2, 2, (1024, 1024), (512, 790), int(sys.argv[2]) if len(sys.argv) > 2 else 48)
fussabdruck(ziel / 'lagerhaus_fuss.png')
