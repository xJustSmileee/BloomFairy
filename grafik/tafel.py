"""Rohmodell Auftragstafel: zwei verdrehte Baeumchen tragen das Brett, Pilzhut als Dach. Ohne Sockel.
Im Spiel 1 x 1 Feld; hier DOPPELT so gross gebaut (2 x 2), damit die Bild-KI genug Platz fuer Details hat."""
import math, random, sys
from pathlib import Path
import bpy
from rohmodell import leeren, farbe, koerper, rendern
from formen import rund, platte, rohr, kugel, bogen, fussabdruck
leeren(); random.seed(8); grad = math.radians
rinde = farbe('Rinde', (.36, .17, .08)); holz = farbe('Holz', (.52, .29, .14)); brett = farbe('Brett', (.66, .40, .20)); hut = farbe('Pilzhut', (.80, .10, .06)); creme = farbe('Creme', (.93, .84, .70))
gold = farbe('Gold', (.80, .43, .07)); papier = farbe('Papier', (.93, .82, .58)); papier2 = farbe('Papier hell', (.95, .90, .78)); blatt = farbe('Blatt', (.16, .42, .07)); rosa = farbe('Rosa', (.80, .22, .36)); stein = farbe('Stein', (.55, .48, .50)); korb = farbe('Korb', (.60, .35, .14)); blau = farbe('Blau', (.16, .14, .55))
licht = farbe('Licht', (1, .62, .16)); n = next(n for n in licht.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); n.inputs['Emission Color'].default_value = (1, .55, .12, 1); n.inputs['Emission Strength'].default_value = .55
YB = .06
# verdrehte Staemme mit Wurzeln, die direkt im Boden enden
for s in (-1, 1):
    x = .70 * s
    for k in range(3):
        p = [(x + .055 * math.cos(k * 2.09 + z * 3.2) + .05 * s * math.sin(z * 2.2), YB + .055 * math.sin(k * 2.09 + z * 3.2), z) for z in (-.02, .25, .5, .75, 1.0, 1.25, 1.55, 1.92)]
        rohr('Stamm', p, [.10, .085, .075, .07, .068, .066, .07, .08], rinde)
    for w in ((200, 265, 330, 80) if s < 0 else (215, 275, 340, 90)):
        a = grad(w); rohr('Wurzel', [(x, YB, .16), (x + .13 * math.cos(a), YB + .13 * math.sin(a), .07), (x + .27 * math.cos(a), YB + .27 * math.sin(a), -.02)], [.08, .06, .025], rinde)
rohr('Ast', [(.72, YB, 1.02), (.86, YB - .06, 1.10), (.98, YB - .10, 1.06)], [.05, .04, .028], rinde)
# Brett mit geschnitztem, leicht geschwungenem Rahmen
def rahmen(b, u, o, w): return [(-b + 2 * b * i / 24, u - w * math.sin(math.pi * i / 24)) for i in range(25)] + [(b - 2 * b * i / 24, o + w * math.sin(math.pi * i / 24)) for i in range(25)]
platte('Rahmen', rahmen(.66, .56, 1.60, .07), .15, holz, (0, YB - .02, 0), rundung=.03); platte('Brett', rahmen(.57, .65, 1.51, .06), .17, brett, (0, YB - .03, 0), rundung=.012)
for s in (-1, 1): kugel('Goldknauf', (.61 * s, YB - .12, .62), .045, gold); kugel('Goldknauf', (.61 * s, YB - .12, 1.55), .045, gold)
# grosse Bestellzettel
for x, z, b, h, w, m in ((-.33, 1.27, .15, .19, .06, papier), (.04, 1.30, .155, .20, -.05, papier2), (.38, 1.24, .14, .19, .08, papier), (-.27, .82, .16, .15, -.06, papier2), (.17, .81, .19, .16, .04, papier)):
    platte('Zettel', [(-b, -h), (b, -h), (b, h), (-b, h)], .022, m, (x, YB - .135, z), u=(1, 0, w), v=(-w, 0, 1), rundung=.008); kugel('Nagel', (x - w * h * .8, YB - .16, z + h * .82), .032, gold)
kugel('Siegel', (.27, YB - .155, .73), 1, hut, (.045, .02, .045))
# Pilzhut-Dach, breit und leicht schief, mit cremefarbenen Punkten
H = [(1.70, .30), (1.69, .84), (1.73, .93), (1.84, .92), (2.02, .80), (2.20, .58), (2.32, .32), (2.37, .08)]
HOCH = .15
def netz(name, prof, mat, sy=.54):
    o = rund(name, prof, mat, (0, 0)); o.scale = (1, sy, 1); o.location = (0, YB + .02, HOCH); o.rotation_euler = (0, grad(-3), 0); return o
netz('Pilzhut', H, hut); netz('Lamellen', [(1.62, .20), (1.66, .60), (1.705, .87)], creme); netz('Hutrand', [(1.69, .86), (1.70, .925), (1.735, .945), (1.765, .935)], gold)
for a, z, r, g in ((-100, 1.90, .885, .10), (-62, 2.08, .73, .085), (-30, 1.89, .89, .10), (-135, 2.10, .71, .075), (-90, 2.24, .50, .085), (0, 2.12, .69, .08), (-165, 1.92, .87, .09), (-20, 2.29, .39, .06), (60, 2.2, .57, .08)):
    kugel('Punkt', (r * math.cos(grad(a)), YB + .02 + r * .54 * math.sin(grad(a)), z + HOCH + .052 * r * math.cos(grad(a))), 1, creme, (g, g * .8, g * .55))
rohr('Hutspitze', [(0, YB, z + HOCH) for z in (2.33, 2.43)] + [(.05, YB, 2.52 + HOCH), (.13, YB, 2.52 + HOCH), (.13, YB, 2.45 + HOCH)], [.06, .045, .035, .028, .015], gold)
# Glocke am Ast, Laterne am linken Stamm, Briefkasten-Haeuschen am rechten Stamm
rohr('Band', [(.96, YB - .10, 1.06), (.96, YB - .10, 1.0), (.96, YB - .10, .95)], .012, gold); rund('Glocke', [(.76, .10), (.78, .095), (.86, .06), (.93, .045), (.955, .015)], gold, (.96, YB - .10))
rohr('Haken', [(-.72, YB - .06, 1.20), (-.88, YB - .16, 1.27), (-.94, YB - .20, 1.17)], .02, gold); rund('Laterne', [(.90, .035), (.93, .075), (1.05, .085), (1.08, .06)], licht, (-.94, YB - .20)); rund('Laternenhut', [(1.07, .10), (1.10, .09), (1.16, .03), (1.18, .01)], rosa, (-.94, YB - .20))
# Kleinzeug am Boden, jedes fuer sich
rund('Korb', [(-.01, .15), (.10, .185), (.21, .20), (.23, .18)], korb, (-.24, -.52)); [rohr('Rolle', [(-.24 + a, -.52 + b, .12), (-.24 + a * 1.4, -.52 + b * 1.4, .30), (-.24 + a * 1.9, -.52 + b * 1.8, .44)], .042, papier2 if i % 2 else papier) for i, (a, b) in enumerate(((-.07, .02), (.02, .05), (.07, -.03), (-.01, -.06)))]
def paket(x, y, z, b, h, m, band, d=0): 
    koerper('Paket', [(z, b, b * .85, 9), (z + h, b, b * .85, 9)], m, (x, y)); 
    platte('Band', [(-.022, 0), (.022, 0), (.022, h + .012), (-.022, h + .012)], b * 1.74, band, (x, y, z), u=(1, 0, 0), rundung=.004); platte('Band', [(-.022, 0), (.022, 0), (.022, h + .012), (-.022, h + .012)], b * 2.04, band, (x, y, z), u=(0, 1, 0), rundung=.004)
paket(.42, -.50, -.01, .18, .22, papier, rosa); paket(.40, -.48, .22, .115, .14, blau, gold); [kugel('Schleife', (.40 + s * .05, -.48, .39), 1, gold, (.055, .03, .035)) for s in (-1, 1)]
for x, y, h, r in ((-.86, -.36, .17, .10), (-.74, -.46, .10, .065), (.90, -.32, .12, .075)): rund('Pilzstiel', [(-.02, r * .5), (h, r * .36)], creme, (x, y)); rund('Pilz', [(h - .01, r * .5), (h, r), (h + r * .45, r * .75), (h + r * .8, .01)], hut, (x, y))
def trittstein(x, y, r):
    ph = random.random() * 6; p = [((rr := r * (1 + .10 * math.sin(2 * t + ph) + .07 * math.sin(3 * t + 2 * ph))) * math.cos(t), rr * .82 * math.sin(t)) for t in (2 * math.pi * i / 72 for i in range(72))]
    platte('Trittstein', p, .05, stein, (x, y, .012), u=(1, random.uniform(-.5, .5), 0), v=(0, 1, 0), rundung=.018)
for x, y, r in ((.08, -.62, .13), (-.02, -.84, .12), (.22, -.82, .08), (-.30, -.86, .08)): trittstein(x, y, r)
for x, y, r in ((-.96, .16, .11), (.92, .22, .12)): kugel('Busch', (x, y, r * .5), r, blatt, (1, 1, .85))
ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
rendern(ziel / 'tafel_roh.png', 2, 2, (1024, 1024), (512, 790), int(sys.argv[2]) if len(sys.argv) > 2 else 64); fussabdruck(ziel / 'tafel_fuss.png')
