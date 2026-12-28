"""Weitere eigene 3D-Platzhalter (Cloud-Sitzung). Aufruf: platzhalter2.py <ordner> [name,name,...]
Gleicher Ablauf wie platzhalter.py: je Bild eine PNG und eine .json mit dem Anker. Danach platzhalter_ins_spiel.py aufrufen."""
import math, random, sys
from pathlib import Path
import bpy
from rohmodell import leeren, farbe, koerper, rendern
from formen import rund, platte, rohr, kugel, bogen
grad = math.radians; U = random.uniform
F = dict(stein=(.55, .48, .50), stein2=(.68, .62, .60), putz=(.86, .72, .54), holz=(.33, .14, .05), holz2=(.55, .30, .14), holz3=(.74, .48, .24), dach=(.30, .07, .48), lila=(.45, .18, .68), rosa=(.72, .12, .30), hellrosa=(.92, .46, .58), gold=(.80, .43, .07), creme=(.93, .84, .70),
         blatt=(.16, .42, .07), blatt2=(.30, .56, .10), blatt3=(.10, .30, .12), weizen=(.88, .56, .10), stroh=(.80, .60, .24), karotte=(.90, .28, .04), erde=(.20, .09, .04), erde2=(.27, .13, .06), weiss=(.90, .86, .82), rot=(.72, .06, .06), dunkelrot=(.40, .03, .05),
         schwarz=(.03, .02, .03), sack=(.60, .36, .17), brot=(.72, .36, .10), brot2=(.86, .54, .22), papier=(.92, .82, .62), blau=(.12, .35, .78), hellblau=(.42, .72, .92), tuerkis=(.10, .55, .55), stamm=(.36, .18, .09), silber=(.62, .64, .70), grau=(.32, .32, .36), kupfer=(.72, .30, .16), gelb=(.95, .72, .12), mais=(.96, .66, .08), gruen=(.22, .62, .16), schoko=(.20, .08, .03), glas=(.75, .88, .92), haut=(.90, .62, .44))
M = {}
def neu(saat=1):
    leeren(); random.seed(saat); M.clear()
    for k, v in F.items(): M[k] = farbe(k, v)
kreis = lambda r, m=40: [(r * math.cos(2 * math.pi * i / m), r * math.sin(2 * math.pi * i / m)) for i in range(m)]
stern = lambda a, b, z=5: [((b if i % 2 else a) * math.sin(i * math.pi / z), (b if i % 2 else a) * math.cos(i * math.pi / z)) for i in range(2 * z)][::-1]
VORN = dict(u=(1, 1, 0), v=(-.35, .35, 1))          # Flaeche, die genau zur Kamera schaut
def schild(name, umriss, dicke, mat, ort=(0, 0, .34), rundung=.03): return platte(name, umriss, dicke, M[mat], ort, VORN['u'], VORN['v'], rundung)
def wuerfel(ort, a, b, h, mat, e=9): return koerper('W', [(ort[2], a, b, e), (ort[2] + h, a, b, e)], M[mat], ort[:2])
def busch(x, y, r): kugel('Busch', (x, y, r * .5), r, M['blatt'], (1, 1, .85)); kugel('Busch', (x + r * .5, y - r * .5, r * .3), r * .62, M['blatt2'], (1, 1, .85))

# ---------- Zeichen fuer die Knoepfe ----------
def s_splitter():
    neu(101); k = farbe('kristall', (.30, .62, .95)); k2 = farbe('kristall2', (.62, .42, .95))
    for x, y, h, r, w, m in ((0, 0, .72, .17, 0, k), (-.20, .10, .46, .12, -.35, k2), (.22, -.06, .50, .12, .35, k2), (.04, -.24, .34, .10, .1, k)):
        o = koerper('K', [(0, r * .55, r * .55, 2), (h * .25, r, r, 2), (h * .72, r * .8, r * .8, 2), (h, .005, .005, 2)], m, (0, 0), n=6); o.location = (x, y, .02); o.rotation_euler = (0, w * .8, 0)
        for p in o.data.polygons: p.use_smooth = False
    kugel('Glanz', (-.02, -.17, .56), .03, M['weiss'])
def s_laden():
    neu(102)
    for x in (-.34, .34): rohr('P', [(x, 0, 0), (x, 0, .5), (x, 0, .8)], .03, M['holz'])
    wuerfel((0, 0, .02), .38, .20, .26, 'holz2'); wuerfel((0, 0, .27), .42, .24, .05, 'gold')
    for i in range(6): platte('Tuch', [(-.075, 0), (.075, 0), (.085, .34), (-.085, .34)], .05, M['rosa' if i % 2 else 'creme'], (-.375 + i * .15, -.27, .60), u=(1, 0, 0), v=(0, .75, .6), rundung=.015)
    for x, c in ((-.22, 'rot'), (0, 'gelb'), (.22, 'gruen')): kugel('O', (x, -.10, .38), .085, M[c])
def s_hammer():
    neu(103); rohr('Stiel', [(-.26, -.26, .04), (0, 0, .32), (.16, .16, .50)], [.05, .045, .05], M['holz2'])
    o = koerper('Kopf', [(-.25, .13, .13, 5), (-.22, .15, .15, 5), (.10, .13, .13, 5), (.25, .15, .15, 5), (.28, .13, .13, 5)], M['silber']); o.location = (.20, .20, .56); o.rotation_euler = (0, grad(-90), grad(45)); o.rotation_euler = (grad(35), grad(60), grad(-45)); kugel('Band', (.17, .17, .52), .08, M['gold'])
def s_drehen():
    neu(104)
    for s in (0, 180):
        p = [(.30 * math.cos(grad(a)), .30 * math.sin(grad(a))) for a in range(s + 20, s + 151, 13)]; u, v = (.707, .707), (-.25, .25, .92)
        w = lambda q: (q[0] * u[0] + q[1] * v[0], q[0] * u[1] + q[1] * v[1], .36 + q[1] * v[2])
        rohr('B', [w(q) for q in p], .055, M['lila']); e = p[-1]; t = grad(s + 151 + 90); sp = [(e[0] + .20 * math.cos(t), e[1] + .20 * math.sin(t))]; n = (math.cos(t + math.pi / 2) * .13, math.sin(t + math.pi / 2) * .13)
        schild('S', [(e[0] - n[0], e[1] - n[1]), (e[0] + n[0], e[1] + n[1]), sp[0]][::-1], .09, 'lila', (0, 0, .36), .015)
def s_haken(): neu(105); schild('H', [(-.34, .02), (-.22, .14), (-.08, .0), (.24, .34), (.36, .22), (-.08, -.24)][::-1], .12, 'weiss', (0, 0, .34), .04)
def s_kreuz():
    neu(106)
    for w in (45, -45): c, s = math.cos(grad(w)), math.sin(grad(w)); schild('K', [(x * c - y * s, x * s + y * c) for x, y in ((-.36, -.09), (.36, -.09), (.36, .09), (-.36, .09))], .12 + w * .0002, 'weiss', (0, 0, .34), .04)
def s_schuppen():
    neu(107); wuerfel((0, 0, 0), .30, .26, .34, 'holz2', 12); platte('D', [(-.40, .30), (0, .62), (.40, .30), (.40, .38), (0, .72), (-.40, .38)], .66, M['dach'], (0, 0, 0), u=(1, 0, 0), rundung=.02); platte('G', [(-.30, .33), (.30, .33), (0, .58)], .5, M['holz2'], (0, 0, 0), u=(1, 0, 0), rundung=0)
    platte('T', [(-.17, 0), (.17, 0), (.17, .30), (-.17, .30)], .05, M['creme'], (0, -.27, 0), u=(1, 0, 0)); rohr('Pf', [(0, -.32, .30), (0, -.33, .20), (0, -.32, .08)], .025, M['holz'])
def s_geschenk():
    neu(108); wuerfel((0, 0, 0), .27, .27, .32, 'lila', 10); wuerfel((0, 0, .31), .31, .31, .10, 'rosa', 10)
    for a, b in ((.06, .32), (.32, .06)): wuerfel((0, 0, .0), a, b, .42, 'gold', 14)
    for s in (-1, 1): rohr('S', [(0, 0, .42), (s * .16, -.0, .60), (s * .27, 0, .50), (s * .12, 0, .43), (0, 0, .43)], .04, M['gold'])

# ---------- Baustellen, Boden ----------
def baustelle(b):
    neu(120 + b); r = b / 2 - .28
    for x in (-r, r):
        for y in (-r, r): rohr('P', [(x, y, -.02), (x, y, .5), (x, y, 1.05)], .05, M['holz2'])
    for z in (.45, .95):
        for p, q in (((-r, -r), (r, -r)), ((r, -r), (r, r)), ((-r, r), (r, r)), ((-r, -r), (-r, r))): rohr('B', [(*p, z), ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z + .01), (*q, z)], .035, M['holz3'])
    rohr('S', [(-r, -r - .02, .45), (0, -r - .02, .7), (r, -r - .02, .95)], .03, M['holz3']); rohr('S', [(r + .02, -r, .95), (r + .02, 0, .7), (r + .02, r, .45)], .03, M['holz3'])
    koerper('Mauer', [(-.02, r - .1, r - .1, 9), (.34, r - .1, r - .1, 9)], M['stein2']); koerper('Innen', [(.30, r - .22, r - .22, 9), (.36, r - .22, r - .22, 9)], M['erde2'])
    for i in range(5): o = wuerfel((-r * .5 + .02 * i, -r - .30, .0 + .055 * i), .30, .09, .05, 'holz3' if i % 2 else 'holz2')
    for x, y, z in ((r * .55, -r - .26, .06), (r * .55 + .14, -r - .22, .06), (r * .55 + .07, -r - .24, .17)): kugel('St', (x, y, z), .075, M['stein'], (1.1, .9, .8))
    rohr('Leiter', [(r + .20, -.2, 0), (r + .10, -.2, .5), (r + .02, -.2, 1.0)], .025, M['holz']); rohr('Leiter', [(r + .20, .02, 0), (r + .10, .02, .5), (r + .02, .02, 1.0)], .025, M['holz'])
    for z in (.2, .4, .6, .8): rohr('Sp', [(r + .20 - .18 * z, -.2, z), (r + .20 - .18 * z, -.09, z), (r + .20 - .18 * z, .02, z)], .02, M['holz'])
    rohr('Fahne', [(-r, -r, 1.0), (-r, -r, 1.25), (-r, -r, 1.5)], .02, M['holz']); platte('Tuch', [(0, 0), (.32, .06), (.28, .13), (.32, .22), (0, .2)], .02, M['rosa'], (-r, -r, 1.27), u=(1, 0, 0), rundung=.005)

GROSS = {1: ((512, 640), (256, 500)), 2: ((1024, 1024), (512, 790)), 3: ((1280, 1024), (640, 680))}
A = {'baustelle_2': (lambda: baustelle(2), 2, *GROSS[2]), 'baustelle_3': (lambda: baustelle(3), 3, *GROSS[3])}
def symbole(**d): A.update({n: (f, 1, (320, 448), (160, 340)) for n, f in d.items()})
symbole(s_splitter=s_splitter, s_laden=s_laden, s_hammer=s_hammer, s_drehen=s_drehen, s_haken=s_haken, s_kreuz=s_kreuz, s_schuppen=s_schuppen, s_geschenk=s_geschenk)

if __name__ == '__main__':
    ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else A):
        fn, fl, bild, mitte = A[n]; fn(); rendern(ziel / f'{n}.png', fl, fl, bild, mitte, 40 if n.startswith('s_') else 56); (ziel / f'{n}_raute.png').unlink(); print('FERTIG', n)
