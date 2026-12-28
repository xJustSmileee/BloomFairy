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

# ---------- Feldpflanzen: jede hat vier Stufen (1 = Keim ... 4 = reif) ----------
def platz_(n, streu=.02):
    s = .84 / n; return [(-.42 + s * (i + .5) + U(-streu, streu), -.42 + s * (j + .5) + U(-streu, streu)) for j in range(n) for i in range(n)]
def keim(x, y, m='blatt2', h=.05):
    for a in (0, 2.4, 4.4): rohr('K', [(x, y, .02), (x + .015 * math.cos(a), y + .015 * math.sin(a), .02 + h * .6), (x + .045 * math.cos(a), y + .045 * math.sin(a), .02 + h)], [.011, .011, .006], M[m])
def staengel(x, y, h, m='blatt', d=.014, neig=.03):
    a = U(0, 6.28); p = [(x + neig * t * t * math.cos(a), y + neig * t * t * math.sin(a), .02 + h * t) for t in (0, .35, .7, 1)]; rohr('St', p, [d, d, d * .8, d * .6], M[m]); return p
def blatt(o, a, l, br, hoch, m='blatt2'):
    """ein Blatt, das von o aus in Richtung a schaut"""
    x, y, z = o; kugel('Bl', (x + math.cos(a) * l * .55, y + math.sin(a) * l * .55, z + hoch * .5), 1, M[m], (l * .55, br, .014)).rotation_euler = (0, -math.atan2(hoch, l), a)
def rosette(x, y, r, n, hoch, m='blatt2', m2='blatt', br=.045):
    for i in range(n): a = i * 2.4 + U(-.2, .2); blatt((x, y, .03 + .004 * i), a, r * U(.85, 1.1), br, hoch * U(.6, 1.1), m if i % 2 else m2)
def hohe(st, h, n, je, kopf, blaetter=4, br=.035, m='blatt', l=.13):
    """hohe Pflanzen mit Stiel: kopf(x, y, z) malt, was in Stufe 3 (jung) und 4 (reif) oben sitzt"""
    H_ = (.05, .16, .34, .40)[st] / .40 * h
    for x, y in platz_(n):
        if st == 0: keim(x, y); continue
        for _ in range(je):
            p = staengel(x + U(-.03, .03), y + U(-.03, .03), H_ * U(.9, 1.1), m)
            for k in range(blaetter if st > 1 else 2): blatt(p[1 + k % 2], k * 2.2 + U(0, 1), l * (.7 if st == 1 else 1), br, .06)
            if st >= 2: kopf(*p[-1], st == 3)
def bodenfrucht(st, n, r, laub, frucht, br=.05):
    """niedrige Pflanzen: Blattrosette, darauf oder daneben die Frucht"""
    for x, y in platz_(n):
        if st == 0: keim(x, y); continue
        rosette(x, y, r * (.55, .55, .9, 1)[st], (4, 5, 7, 8)[st], laub * (.5, .6, 1, 1)[st], br=br)
        if st >= 2: frucht(x, y, st == 3)
def ranke(st, n, h, frucht):
    for x, y in platz_(n):
        if st == 0: keim(x, y); continue
        H_ = h * (.3, .45, .9, 1)[st]; rohr('Stab', [(x, y, 0), (x, y, H_ * .5), (x, y, H_ + .03)], .012, M['holz3'])
        for k in range((3, 4, 7, 7)[st]): a = k * 2.4; z = .04 + H_ * (k + .5) / 7.5; kugel('L', (x + .055 * math.cos(a), y + .055 * math.sin(a), z), 1, M['blatt2' if k % 2 else 'blatt'], (.065, .065, .035))
        if st >= 2:
            for k in range(5): a = k * 1.9 + .4; frucht(x + .085 * math.cos(a), y + .085 * math.sin(a), .06 + H_ * (k + .4) / 6, st == 3)
def P_mais(s): hohe(s, .52, 3, 1, lambda x, y, z, r: [kugel('Ko', (x + dx, y - .03, z - .13 + dz), 1, M['mais' if r else 'blatt2'], (.032, .032, .068)) for dx, dz in ((.035, 0), (-.035, .05))] + [rohr('Q', [(x, y, z), (x, y, z + .05), (x + .02, y, z + .10)], .014, M['stroh'])], 5, .028, l=.17)
def P_erbse(s): ranke(s, 3, .34, lambda x, y, z, r: kugel('S', (x, y, z), 1, M['gruen' if r else 'blatt2'], (.022, .022, .055 if r else .03)))
def P_ruebe(s): bodenfrucht(s, 3, .15, .15, lambda x, y, r: rund('R', [(-.01, .06), (.05, .075), (.09, .05), (.11, .015)], M['creme' if r else 'stroh'], (x, y), 28) if r else None)
def P_flachs(s): hohe(s, .40, 4, 3, lambda x, y, z, r: kugel('B', (x, y, z), .026 if r else .014, M['hellblau' if r else 'blatt2']), 2, .012, l=.07)
def P_kuerbis(s):
    def f(x, y, r):
        R = .115 if r else .06
        for i in range(8): a = i * math.pi / 4; kugel('K', (x + R * .42 * math.cos(a), y + R * .42 * math.sin(a), R * .72), 1, M['karotte' if r else 'blatt2'], (R * .62, R * .62, R * .78))
        rohr('St', [(x, y, R * 1.3), (x + .01, y, R * 1.6), (x + .03, y, R * 1.9)], .015, M['blatt'])
    bodenfrucht(s, 2, .20, .07, f, .07)
def P_kartoffel(s): bodenfrucht(s, 3, .14, .20, lambda x, y, r: [kugel('Kn', (x + .09 * math.cos(a), y - .09 * abs(math.sin(a)) - .02, .025), 1, M['holz3'], (.042, .034, .032)) for a in (.3, 1.6, 2.7)] if r else kugel('Bl', (x, y, .20), .025, M['weiss']))
def P_lavendel(s): hohe(s, .38, 3, 4, lambda x, y, z, r: [kugel('B', (x, y, z - .02 + k * .024), .019 - k * .0018, M['lila' if r else 'blatt2']) for k in range(5)], 2, .012, l=.08)
def P_tomate(s): ranke(s, 3, .42, lambda x, y, z, r: kugel('T', (x, y, z), .042 if r else .028, M['rot' if r else 'blatt2']))
def P_erdbeere(s): bodenfrucht(s, 3, .13, .07, lambda x, y, r: [kugel('E', (x + .10 * math.cos(a), y + .10 * math.sin(a), .055), 1, M['rot' if r else 'weiss'], (.032, .032, .042) if r else (.024, .024, .014)) for a in (-2.4, -1.6, -.7, .2)], .055)
def P_sonnenblume(s):
    def f(x, y, z, r):
        if not r: kugel('Kn', (x, y, z), .04, M['blatt2']); return
        for i in range(12): a = i * math.pi / 6; u = (.707, .707, 0); v = (-.4, .4, .82); c, q = math.cos(a) * .075, math.sin(a) * .075; kugel('Bb', (x + u[0] * c + v[0] * q, y + u[1] * c + v[1] * q, z + v[2] * q), .026, M['gelb'])
        kugel('Mi', (x + .015, y - .015, z), .055, M['schoko'])
    hohe(s, .55, 2, 1, f, 4, .06, l=.17)
def P_kohl(s): bodenfrucht(s, 3, .15, .06, lambda x, y, r: [kugel('K', (x, y, .07), .088 if r else .05, M['blatt2']), kugel('K', (x + .012, y - .012, .088 if r else .06), .072 if r else .036, M['gruen'])], .08)
def P_zwiebel(s): 
    for x, y in platz_(4):
        if s == 0: keim(x, y); continue
        if s == 3: rund('Z', [(-.01, .035), (.03, .052), (.06, .035), (.085, .010)], M['holz3'], (x, y), 28)
        for i in range(4): a = i * 1.6 + .4; h = (.05, .12, .20, .20)[s]; rohr('L', [(x, y, .06 if s == 3 else .02), (x + .02 * math.cos(a), y + .02 * math.sin(a), .05 + h * .7), (x + .06 * math.cos(a), y + .06 * math.sin(a), .05 + h)], [.013, .013, .005], M['blatt2' if i % 2 else 'blatt'])
def P_feuerschote(s): ranke(s, 3, .32, lambda x, y, z, r: rohr('F', [(x, y, z), (x * 1.01, y - .012, z - .035), (x * 1.03, y - .012, z - .075)], [.018, .016, .004], M['rot' if r else 'blatt2']))
def P_mondblume(s):
    def f(x, y, z, r):
        if not r: kugel('Kn', (x, y, z), 1, M['hellblau'], (.025, .025, .04)); return
        for i in range(6): a = i * math.pi / 3; kugel('Bb', (x + .042 * math.cos(a), y + .042 * math.sin(a), z + .012), 1, M['hellblau'], (.036, .036, .02))
        kugel('Mi', (x, y, z + .03), .028, M['gelb'])
    hohe(s, .34, 3, 2, f, 3, .03, 'blatt3', l=.10)
def P_silberreis(s): hohe(s, .40, 4, 3, lambda x, y, z, r: [kugel('K', (x + .013 * k, y - .013 * k, z - .004 * k * k), 1, M['silber' if r else 'blatt2'], (.014, .014, .02)) for k in range(5)], 2, .010, l=.12)
def P_sternmelone(s):
    def f(x, y, r):
        R = .115 if r else .055; kugel('Me', (x, y, R * .85), R, M['tuerkis' if r else 'blatt2'], (1, 1, .9))
        if r: [kugel('S', (x + R * .97 * math.cos(a) * math.cos(b), y + R * .97 * math.sin(a) * math.cos(b), R * .85 + R * .88 * math.sin(b)), .017, M['gelb']) for a, b in ((-1.5, .2), (-.8, .75), (-.2, .15), (-.8, -.1), (-2.2, .7), (.3, .7), (-.9, 1.3))]
    bodenfrucht(s, 2, .20, .05, f, .06)
def P_drachenwurz(s):
    def f(x, y, r):
        if r: rund('W', [(-.01, .05), (.05, .065), (.10, .045), (.13, .02)], M['dunkelrot'], (x, y), 28)
        for i in range(3): a = i * 2.1; rohr('Fl', [(x, y, .10), (x + .02 * math.cos(a), y + .02 * math.sin(a), .20), (x + .045 * math.cos(a), y + .045 * math.sin(a), .27 if r else .22)], [.022, .026, .004], M['karotte' if r else 'blatt2'])
    bodenfrucht(s, 3, .14, .05, f, .035)
PFLANZEN = 'mais erbse ruebe flachs kuerbis kartoffel lavendel tomate erdbeere sonnenblume kohl zwiebel feuerschote mondblume silberreis sternmelone drachenwurz'.split()
def pflanze(n, st): neu(200 + st + sum(map(ord, n))); globals()['P_' + n](st)

# ---------- Ernte als Zeichen ----------
def g(f, saat=300): return lambda: (neu(saat), f())
def gruen(x, y, z, n=4, h=.16, m='blatt2'):
    for i in range(n): a = i * 6.28 / n + .3; rohr('Kr', [(x, y, z), (x + .04 * math.cos(a), y + .04 * math.sin(a), z + h * .6), (x + .11 * math.cos(a), y + .11 * math.sin(a), z + h)], [.026, .030, .012], M[m if i % 2 else 'blatt'])
def Z_mais():
    for x, w in ((-.13, -.25), (.13, .2)):
        o = rund('K', [(.10, .05), (.2, .10), (.42, .10), (.6, .06), (.66, .01)], M['mais'], (0, 0), 24); o.location = (x, 0, 0); o.rotation_euler = (0, w, 0)
        for z in range(9):
            for i in range(9): a = i * .7 + z * .35; kugel('Kn', (x + (.105 - abs(z - 4) * .006) * math.cos(a) + math.sin(w) * (.17 + z * .05), (.105 - abs(z - 4) * .006) * math.sin(a), .16 + z * .05), .026, M['gelb'])
        for s in (-1, 1): kugel('Bl', (x + s * .09 + w * .1, -.02, .17), 1, M['blatt2'], (.05, .07, .19)).rotation_euler = (0, w + s * .35, 0)
def Z_erbse():
    for z, d in ((.42, 0), (.16, .1)):
        kugel('H', (d, 0, z), 1, M['blatt'], (.38, .10, .10)); [kugel('E', (d - .24 + i * .12, -.07, z + .03), .068, M['gruen']) for i in range(5)]; rohr('S', [(d + .34, 0, z + .02), (d + .42, 0, z + .08), (d + .44, 0, z + .16)], .02, M['blatt'])
def Z_ruebe(): rund('R', [(.0, .015), (.10, .06), (.26, .20), (.42, .25), (.52, .15), (.55, .05)], M['creme']); rund('S', [(.44, .245), (.50, .19), (.545, .08)], M['hellrosa']); gruen(0, 0, .52, 6, .28)
def Z_flachs():
    for i in range(9): w = (i - 4) * .055; rohr('H', [(w * .4, 0, .02), (w * .5, 0, .3), (w * 1.6, 0, .66)], .014, M['blatt2']); kugel('B', (w * 1.7, 0, .70 + .02 * (i % 3)), .048, M['hellblau']); kugel('M', (w * 1.7, -.03, .72 + .02 * (i % 3)), .02, M['gelb'])
    rund('B', [(.26, .10), (.30, .115), (.36, .10)], M['gold'])
def Z_kuerbis():
    for i in range(10): a = i * math.pi / 5; kugel('K', (.16 * math.cos(a), .16 * math.sin(a), .25), 1, M['karotte'], (.17, .17, .235))
    rohr('S', [(0, 0, .44), (.02, 0, .55), (.10, -.02, .62)], [.06, .045, .05], M['blatt']); blatt((.02, -.05, .50), -1.2, .20, .09, .02)
def Z_kartoffel(): [kugel('K', o, 1, M['holz3'], s) for o, s in (((-.14, .04, .15), (.19, .15, .15)), ((.17, -.02, .13), (.17, .14, .13)), ((.02, .02, .33), (.18, .14, .13)))]; [kugel('A', o, .018, M['holz']) for o in ((-.12, -.10, .20), (.20, -.15, .16), (.06, -.11, .36), (-.22, -.08, .12))]
def Z_lavendel():
    for i in range(7): w = (i - 3) * .07; p = [(w * .3, 0, .02), (w * .5, 0, .3), (w * 1.5, 0, .5)]; rohr('H', p, .014, M['blatt']); [kugel('B', (w * 1.5 + w * .1 * k, 0, .50 + k * .05), .042 - k * .004, M['lila']) for k in range(6)]
    rund('B', [(.22, .09), (.26, .105), (.32, .09)], M['hellrosa'])
def Z_tomate(): [(kugel('T', (x, y, z), 1, M['rot'], (r, r, r * .85)), [blatt((x, y, z + r * .8), a * 1.26, .11, .025, -.02) for a in range(5)]) for x, y, z, r in ((-.13, .02, .19, .20), (.18, -.06, .15, .17))]
def Z_erdbeere():
    for x, y, r in ((-.13, .04, 1), (.16, -.06, .85)):
        rund('E', [(.0, .02), (.08, .11), (.24, .20), (.36, .19), (.42, .08)], M['rot'], (x, y)).scale = (r, r, r); [kugel('K', (x + .19 * r * math.cos(a) * f, y + .19 * r * math.sin(a) * f, z * r), .014, M['gelb']) for a, z, f in ((-1.5, .3, 1), (-.8, .22, .95), (-.2, .3, 1), (-1.2, .14, .75), (-2.1, .2, .9), (-.5, .12, .7))]
        [blatt((x, y, .41 * r), a * 1.05, .15 * r, .035, -.03) for a in range(6)]
def Z_sonnenblume():
    u, v = (.707, .707, 0), (-.25, .25, .93); w = lambda a, r: (u[0] * math.cos(a) * r + v[0] * math.sin(a) * r, u[1] * math.cos(a) * r + v[1] * math.sin(a) * r, .40 + v[2] * math.sin(a) * r)
    for k, r, z in ((14, .28, 0), (14, .22, .2)):
        for i in range(k): a = i * 6.283 / k + z; kugel('B', w(a, r), .062, M['gelb'])
    kugel('M', (.03, -.03, .40), .17, M['schoko']); [kugel('K', (w(i * 2.4, .035 * math.sqrt(i))[0] + .12, w(i * 2.4, .035 * math.sqrt(i))[1] - .12, w(i * 2.4, .035 * math.sqrt(i))[2] + .06), .013, M['brot2']) for i in range(16)]
def Z_kohl(): kugel('K', (0, 0, .26), .24, M['gruen']); [kugel('B', (.15 * math.cos(a), .15 * math.sin(a), .20), 1, M['blatt2' if i % 2 else 'blatt'], (.17, .17, .19)) for i, a in enumerate([k * 1.05 for k in range(6)])]; kugel('K', (.03, -.03, .33), .19, M['blatt2'])
def Z_zwiebel(): [(rund('Z', [(0, .03), (.05, .13), (.18, .20), (.30, .14), (.40, .045), (.52, .02)], M[c], (x, y)), None) for x, y, c in ((-.13, .06, 'holz3'), (.17, -.06, 'lila'))]
def Z_feuerschote(): [(rohr('F', [(x, 0, .56), (x + w * .4, -.02, .38), (x + w * .8, -.02, .20), (x + w * 1.8, 0, .06)], [.07, .085, .06, .01], M['rot']), rohr('S', [(x, 0, .57), (x - .01, 0, .64), (x + .03, 0, .72)], [.05, .025, .02], M['blatt'])) for x, w in ((-.14, -.09), (.12, .10))]
def Z_mondblume():
    for i in range(6): a = i * math.pi / 3; kugel('B', (.17 * math.cos(a), .17 * math.sin(a), .36), 1, M['hellblau'], (.15, .15, .06))
    kugel('M', (0, 0, .42), .09, M['gelb']); rohr('S', [(0, 0, .33), (.02, 0, .18), (0, 0, .02)], .025, M['blatt3']); blatt((0, 0, .16), -.9, .24, .07, .05, 'blatt3')
def Z_silberreis():
    rund('Sch', [(.0, .12), (.03, .13), (.14, .27), (.22, .31), (.225, .28)], M['tuerkis']); kugel('H', (0, 0, .20), 1, M['silber'], (.27, .27, .14)); random.seed(4); [kugel('K', (.22 * math.cos(a) * r, .22 * math.sin(a) * r, .345 - .12 * r * r), 1, M['weiss'], (.03, .018, .018)) for a, r in [(U(0, 6.28), U(0, 1)) for _ in range(46)]]
def Z_sternmelone(): kugel('Me', (0, 0, .27), .27, M['tuerkis']); [kugel('S', (.262 * math.cos(a) * math.cos(b), .262 * math.sin(a) * math.cos(b), .27 + .262 * math.sin(b)), .034, M['gelb']) for a, b in ((-1.5, .1), (-.8, .5), (-.15, .15), (-.75, -.2), (-2.0, .65), (.2, .75), (-.9, 1.1), (-1.4, -.45))]; rohr('S', [(0, 0, .52), (.02, 0, .60), (.10, 0, .64)], .03, M['blatt'])
def Z_drachenwurz(): rund('W', [(0, .02, .05), (.12, .08, .02), (.28, .17), (.40, .16), (.48, .06)], M['dunkelrot']); [rohr('A', [(0, 0, z), (s * .16, 0, z - .03), (s * .26, 0, z - .12)], [.05, .035, .008], M['dunkelrot']) for s, z in ((-1, .26), (1, .20))]; [rohr('F', [(0, 0, .45), (.05 * math.cos(a), .05 * math.sin(a), .60), (.13 * math.cos(a), .13 * math.sin(a), .76)], [.05, .055, .006], M['karotte' if i % 2 else 'gelb']) for i, a in enumerate([k * 1.25 for k in range(5)])]

# ---------- Waren als Zeichen ----------
def Z_apfel():
    for x, y, c, r in ((-.13, .05, 'rot', .2), (.17, -.05, 'gruen', .17)): rund('A', [(0, r * .5), (r * .3, r * .9), (r, r * 1.08), (r * 1.6, r * .85), (r * 1.85, r * .3), (r * 1.7, .01)], M[c], (x, y)); rohr('S', [(x, y, r * 1.7), (x + .01, y, r * 2.0), (x + .04, y, r * 2.3)], .018, M['holz']); blatt((x + .02, y, r * 1.95), .2, .14, .04, .03)
def beeren(m, pos, r=.12, kr=False):
    for x, y, z in pos:
        if kr: [kugel('b', (x + r * .75 * math.cos(a) * math.cos(b), y + r * .75 * math.sin(a) * math.cos(b), z + r * .8 * math.sin(b)), r * .38, M[m]) for b in (-.7, -.1, .5, 1.1) for a in [k * 6.28 / 7 + b for k in range(7)]]
        else: kugel('B', (x, y, z), r, M[m])
def Z_himbeere(): beeren('hellrosa', ((-.16, .04, .20), (.18, .0, .18), (.02, -.02, .44)), .19, True); [blatt((.02, -.02, .60), a * 1.26, .16, .035, -.02) for a in range(5)]
def Z_kirsche():
    for x, z in ((-.18, .18), (.16, .16)): kugel('K', (x, 0, z), .175, M['rot']); rohr('S', [(x, 0, z + .16), (x * .7, 0, .5), (.04, 0, .74)], .018, M['blatt'])
    blatt((.04, 0, .72), -.1, .30, .08, .02); kugel('G', (-.22, -.13, .26), .03, M['weiss'])
def Z_blaubeere(): beeren('blau', ((-.19, .05, .16), (.17, .05, .16), (0, -.14, .15), (0, .06, .38)), .16); [kugel('k', (x, y, z), 1, M['hellblau'], (.055, .055, .025)) for x, y, z in ((-.19, .05, .315), (.17, .05, .315), (.02, -.17, .30), (.02, .03, .53))]; blatt((.02, .1, .50), .4, .24, .07, .06)
def Z_zitrone(): [rund('Z', [(0, .02), (.05, .06), (.16, .17), (.30, .17), (.41, .07), (.46, .02)], M['gelb'], (x, y)) for x, y in ((-.16, .06), (.17, -.05))]; blatt((-.16, .06, .44), .3, .26, .07, .05)
def Z_haselnuss(): [(kugel('N', (x, y, .20), 1, M['brot'], (.165, .165, .19)), rund('K', [(.24, .17), (.32, .16), (.40, .08), (.42, .02)], M['blatt2'], (x, y))) for x, y in ((-.17, .05), (.18, -.04))]
def Z_kakao():
    for x, w in ((-.12, -.35), (.16, .3)): o = koerper('K', [(z, .13 * math.sin(math.pi * (z + .05) / .72) ** .7 + .01, .13 * math.sin(math.pi * (z + .05) / .72) ** .7 + .01, 2) for z in [k * .05 for k in range(13)]], M['lila' if w < 0 else 'schoko'], (0, 0), n=10); o.location = (x, 0, .04); o.rotation_euler = (0, w, 0)
def Z_milch():
    rund('K', [(0, .20), (.03, .22), (.34, .22), (.44, .13), (.52, .12), (.56, .15)], M['silber']); rund('D', [(.55, .15), (.60, .16), (.64, .06), (.70, .05), (.71, .01)], M['hellblau']); [rohr('H', [(s * .20, 0, .40), (s * .30, 0, .34), (s * .22, 0, .20)], .022, M['silber']) for s in (-1, 1)]; schild('Mo', [(.10 * math.cos(a), .10 * math.sin(a)) for a in [k * .3 - 1.4 for k in range(10)]] + [(.045 + .08 * math.cos(a), .085 * math.sin(a)) for a in [1.2 - k * .3 for k in range(9)]], .03, 'gelb', (.155, -.155, .20), .004)
def Z_trueffel(): [kugel('T', o, 1, M['schoko'], s) for o, s in (((-.13, .05, .17), (.21, .19, .17)), ((.18, -.04, .14), (.17, .15, .14)))]; random.seed(3); [kugel('n', (cx + r * math.cos(a) * math.cos(b), cy + r * math.sin(a) * math.cos(b), cz + r * .85 * math.sin(b)), .035, M['holz']) for cx, cy, cz, r in ((-.13, .05, .17, .19), (.18, -.04, .14, .155)) for a, b in [(U(-2.6, .8), U(-.3, 1.4)) for _ in range(14)]]
def Z_wolle(): [kugel('W', o, r, M['weiss']) for o, r in (((0, 0, .24), .22), ((-.2, .02, .20), .15), ((.2, .0, .20), .15), ((.05, -.16, .20), .15), ((-.10, -.1, .32), .14), ((.12, .04, .36), .14))]; rund('B', [(.18, .29), (.22, .31), (.26, .29)], M['hellblau'])
def Z_ziegenmilch(): rund('F', [(0, .15), (.02, .17), (.34, .17), (.46, .08), (.56, .07), (.60, .085)], M['weiss']); rund('D', [(.59, .08), (.66, .08), (.67, .01)], M['gruen']); rund('E', [(.12, .175), (.14, .18), (.28, .18), (.30, .175)], M['blatt2']); blatt((.12, -.14, .20), -.8, .12, .035, .02, 'blatt')
def Z_seide(): [kugel('C', o, 1, M['creme'], (.21, .12, .12)) for o in ((-.12, .08, .13), (.12, -.08, .13), (0, .02, .32))]; [rohr('F', [(o[0] - .15, o[1] - .11, o[2]), (o[0], o[1] - .125, o[2] + .03), (o[0] + .15, o[1] - .11, o[2])], .009, M['gold']) for o in ((-.12, .08, .13), (.12, -.08, .13), (0, .02, .32))]
def Z_honig():
    u, v = (.707, .707, 0), (-.3, .3, .9)
    for i, j in ((0, 0), (1, 0), (-1, 0), (.5, 1), (-.5, 1), (.5, -1), (-.5, -1)): o = (u[0] * i * .22 + v[0] * j * .19, u[1] * i * .22 + v[1] * j * .19, .36 + v[2] * j * .19); schild('W', kreis(.125, 6), .14, 'gelb', o, .012); schild('H', kreis(.085, 6), .16, 'gold', o, .005)
def krug(f, d='rosa', h=.44, r=.21): rund('G', [(0, r * .9), (.03, r), (h * .75, r), (h * .92, r * .72), (h, r * .74)], M[f]); rund('D', [(h - .02, r * .80), (h + .03, r * .98), (h + .06, r * .88), (h + .09, r * .3), (h + .095, .01)], M[d]); schild('E', kreis(.095), .02, 'creme', (r * .71, -r * .71, h * .42), .003)
def flasche(f, korken='holz3', h=.62): rund('F', [(0, .15), (.02, .17), (h * .5, .17), (h * .72, .07), (h * .92, .06), (h * .95, .075)], M[f]); rund('K', [(h * .93, .055), (h * 1.05, .06), (h * 1.06, .01)], M[korken])
def glas(f, halm=True, deko=None):
    rund('G', [(0, .13), (.02, .15), (.46, .20), (.47, .17)], M[f])
    if halm: rohr('H', [(.03, .02, .30), (.05, .04, .55), (.14, .10, .74)], .02, M['rosa'])
    if deko: kugel('D', (.17, -.10, .48), .075, M[deko])
def schale(inhalt, deko, f='creme', topf=False):
    rund('Sch', [(0, .13), (.03, .14), (.14, .28), (.24, .32), (.245, .28)], M[f]); kugel('I', (0, 0, .215), 1, M[inhalt], (.28, .28, .05)); random.seed(5)
    for i in range(7): a = i * 2.4; r = .07 * math.sqrt(i); kugel('d', (r * math.cos(a) + .02, r * math.sin(a) - .02, .27), .045, M[deko[i % len(deko)]])
    if topf: [rohr('H', [(s * .30, 0, .18), (s * .40, 0, .20), (s * .31, 0, .24)], .03, M['grau']) for s in (-1, 1)]
def tuch(f, k, streifen=None):
    for i in range(3): wuerfel((0, 0, .02 + i * .11), .30, .22, .095, f, 6); wuerfel((0, 0, .055 + i * .11), .302, .222, .025, k, 6)
    if streifen: wuerfel((0, 0, .335), .06, .225, .012, streifen, 9)
def torte(boden_, guss, deko, stockwerke=1):
    rund('T', [(0, .36), (.03, .38), (.05, .36)], M['creme']); rund('K', [(.05, .29), (.26, .30)], M[boden_]); rund('S', [(.13, .305), (.17, .305)], M[guss]); rund('G', [(.24, .30), (.29, .315), (.34, .29), (.36, .1), (.361, .01)], M[guss])
    if deko: [kugel('D', (.20 * math.cos(i * 1.047), .20 * math.sin(i * 1.047), .39), .058, M[deko]) for i in range(6)]
def kerze(f, h=.5): rund('T', [(0, .26), (.02, .28), (.05, .27), (.055, .2)], M['gold']); rund('K', [(.04, .14), (h, .13), (h + .01, .10)], M[f]); rohr('D', [(0, 0, h), (0, 0, h + .05)], .012, M['schwarz']); rund('F', [(h + .03, .02), (h + .10, .055), (h + .17, .03), (h + .23, .003)], M['gelb'])
def brotlaib(f, k): [kugel('L', (x, 0, .18), 1, M[f], (.20, .24 - abs(x) * .3, .19 - abs(x) * .15)) for x in (-.24, 0, .24)]; [rohr('S', [(x - .05, .12, .30 - abs(x) * .1), (x, 0, .365 - abs(x) * .12), (x + .05, -.14, .28 - abs(x) * .1)], [.015, .035, .015], M[k]) for x in (-.18, 0, .18)]
def eis(f, d): rund('W', [(0, .02), (.36, .17), (.38, .19)], M['brot2']); [rohr('R', [(.02 * math.cos(a), .02 * math.sin(a), .03), (.17 * math.cos(a + .5), .17 * math.sin(a + .5), .35)], .008, M['brot']) for a in [k * .7 for k in range(9)]]; kugel('K', (0, 0, .46), .19, M[f]); kugel('K', (0, 0, .66), .14, M[f]); kugel('D', (0, 0, .82), .05, M[d])
def Z_griess(): sack_('mais')
def sack_(inhalt): rund('Sack', [(0, .24), (.08, .29), (.28, .30), (.46, .24), (.55, .13), (.59, .12), (.66, .19), (.68, .17)], M['sack']); rund('Band', [(.555, .13), (.57, .145), (.59, .13)], M['rosa']); rund('M', [(.655, .17), (.70, .15), (.76, .07), (.775, .01)], M[inhalt])
def eimer(f, bunt): rund('E', [(0, .22), (.04, .23), (.36, .30), (.40, .31), (.41, .27)], M[f]); rund('R', [(.36, .305), (.39, .325), (.42, .31)], M['gold']); random.seed(6); [kugel('K', (.22 * math.sqrt(U(0, 1)) * math.cos(a), .22 * math.sqrt(U(0, 1)) * math.sin(a), .42 + U(0, .05)), .045, M[random.choice(bunt)]) for a in [i * .7 for i in range(36)]]
Z_kuhfutter = lambda: eimer('lila', ('mais', 'gruen')); Z_schweinefutter = lambda: eimer('hellrosa', ('holz3', 'gruen')); Z_schaffutter = lambda: eimer('hellblau', ('weizen', 'gruen', 'creme')); Z_ziegenfutter = lambda: eimer('gruen', ('blatt', 'karotte', 'mais')); Z_raupenfutter = lambda: eimer('tuerkis', ('blatt', 'blatt2', 'hellrosa'))
Z_maisbrot = lambda: brotlaib('mais', 'creme')
def Z_kekse(): [(rund('K', [(z, .18), (z + .02, .20), (z + .05, .19), (z + .06, .1), (z + .061, .01)], M['brot2'], (x, y)), [kugel('p', (x + .09 * math.cos(a), y + .09 * math.sin(a), z + .06), .025, M['schoko']) for a in (0, 1.3, 2.6, 3.9, 5.2)]) for x, y, z in ((-.16, .06, 0), (.17, .02, 0), (.02, -.02, .07), (.0, -.04, .14))]
Z_kuerbisbrot = lambda: brotlaib('karotte', 'brot2')
def Z_apfelstrudel(): kugel('S', (0, 0, .15), 1, M['brot2'], (.40, .19, .15)); [rohr('G', [(x - .05, .10, .24), (x, -.02, .305), (x + .05, -.15, .20)], .02, M['brot']) for x in (-.2, -.07, .07, .2)]; [kugel('p', (x, y, .30), .02, M['weiss']) for x, y in ((-.13, 0), (0, .02), (.13, 0), (-.25, 0), (.25, -.02))]; schild('Q', kreis(.10), .03, 'gelb', (.30, -.12, .16), .01)
def Z_flammkuchen(): rund('F', [(0, .36), (.03, .39), (.07, .36), (.05, .30)], M['brot']); rund('S', [(.04, .31), (.06, .29), (.065, .01)], M['creme']); random.seed(8); [kugel('z', (r * math.cos(a), r * math.sin(a), .08), 1, M[c], (.055, .03, .02)) for i, (a, r) in enumerate([(k * 2.4, .06 * math.sqrt(k) + .03) for k in range(16)]) for c in [('lila', 'karotte', 'gruen')[i % 3]]]
def Z_sahne(): rund('S', [(0, .20), (.03, .23), (.20, .25), (.21, .21)], M['hellblau']); [rund('W', [(z, r), (z + .05, r * 1.05), (z + .09, r * .8)], M['weiss']) for z, r in ((.19, .21), (.27, .16), (.35, .11), (.42, .06))]; kugel('K', (0, 0, .54), .05, M['rot'])
def Z_butter(): wuerfel((0, 0, 0), .36, .24, .04, 'creme', 8); wuerfel((0, 0, .04), .27, .15, .20, 'gelb', 12); platte('Sch', [(-.03, 0), (.03, 0), (.03, .21), (-.03, .21)], .16, M['gelb'], (.20, -.26, .045), u=(1, 0, 0), v=(0, .4, 1), rundung=.01)
def Z_kaese(): platte('K', [(-.34, -.22), (.34, -.22), (-.05, .30)], .26, M['gelb'], (0, 0, .15), u=(1, 0, 0), v=(0, 1, 0), rundung=.03); [kugel('L', o, r, M['gold']) for o, r in (((-.14, -.22, .16), .06), ((.10, -.22, .20), .045), ((.02, -.22, .08), .035), ((.12, -.06, .28), .05), ((-.10, .02, .28), .05))]
def Z_ziegenkaese(): rund('K', [(0, .24), (.02, .27), (.17, .27), (.19, .24), (.195, .01)], M['weiss']); random.seed(2); [kugel('k', (.20 * math.sqrt(U(0, 1)) * math.cos(a), .20 * math.sqrt(U(0, 1)) * math.sin(a), .20), 1, M['blatt'], (.03, .012, .01)) for a in [k * .9 for k in range(18)]]; wuerfel((0, 0, .0), .285, .285, .05, 'gruen', 2)
def Z_zucker(): [wuerfel((x, y, z), .10, .10, .19, 'weiss', 12) for x, y, z in ((-.14, .10, 0), (.12, .08, 0), (-.02, -.14, 0), (.0, .03, .20))]
Z_sirup = lambda: krug('schoko', 'gold')
def Z_karamell(): [(wuerfel((x, y, z), .12, .08, .11, 'gold', 5), [platte('P', [(0, 0), (s * .12, .07), (s * .12, -.07)][::s], .02, M['creme'], (x + s * .11, y, z + .055), u=(1, 0, 0), rundung=.005) for s in (-1, 1)]) for x, y, z in ((-.16, .1, 0), (.17, .06, 0), (0, -.10, .10), (.02, .08, .20))]
def Z_maiskolben():
    for y, z in ((.12, .10), (-.12, .10), (0, .28)): o = rund('K', [(0, .05), (.06, .09), (.40, .09), (.50, .03)], M['mais'], (0, 0), 20); o.location = (-.25, y, z); o.rotation_euler = (0, grad(90), 0); [kugel('g', (-.20 + k * .07, y - .06, z + .06), .02, M['brot']) for k in range(6)]; rohr('H', [(-.28, y, z), (-.40, y, z)], .025, M['holz3'])
    wuerfel((0, 0, .36), .06, .05, .05, 'gelb')
def Z_ruehrei(): rund('P', [(0, .28), (.02, .32), (.08, .34), (.085, .30)], M['grau']); rohr('S', [(.30, .1, .06), (.44, .15, .09), (.60, .2, .12)], .035, M['holz2']); [kugel('E', o, 1, M['gelb'], (.11, .10, .06)) for o in ((0, 0, .10), (-.13, .05, .09), (.12, .03, .09), (.02, -.14, .09), (-.05, .14, .09))]; [kugel('k', (.17 * math.cos(a), .15 * math.sin(a), .15), .02, M['gruen']) for a in (0, 1.2, 2.2, 3.4, 4.5, 5.3)]
def Z_ofenkartoffel(): [(kugel('K', (x, y, .15), 1, M['brot'], (.21, .15, .14)), kugel('S', (x, y - .02, .27), 1, M['weiss'], (.12, .07, .05)), [kugel('s', (x + d, y - .05, .31), .016, M['gruen']) for d in (-.06, 0, .06)]) for x, y in ((-.15, .10), (.15, -.10))]
def Z_trueffelpfanne(): Z_ruehrei(); [kugel('T', (x, y, .17), 1, M['schoko'], (.055, .05, .03)) for x, y in ((-.1, 0), (.08, -.06), (.03, .12), (-.02, -.15))]
def Z_spiess():
    for x, w in ((-.12, -.2), (.12, .15)):
        for i, c in enumerate(('rot', 'weiss', 'gelb', 'lila', 'rot')): kugel('G', (x + w * i * .12, 0, .16 + i * .125), .075, M[c])
        rohr('S', [(x - w * .15, 0, .0), (x + w * .3, 0, .4), (x + w * .75, 0, .84)], .014, M['holz3'])
Z_feuertopf = lambda: schale('rot', ('karotte', 'holz3', 'gelb'), 'grau', True)
Z_moehrensaft = lambda: glas('karotte'); Z_apfelsaft = lambda: glas('gelb', deko='rot'); Z_tomatensaft = lambda: glas('rot', deko='gruen'); Z_beerensaft = lambda: glas('lila', deko='blau'); Z_limonade = lambda: glas('mais', deko='gelb'); Z_melonentrunk = lambda: glas('tuerkis', deko='gelb'); Z_sonnenoel = lambda: flasche('gold')
Z_leinen = lambda: tuch('creme', 'brot2'); Z_wolldecke = lambda: tuch('hellblau', 'weiss', 'gelb'); Z_seidentuch = lambda: tuch('lila', 'silber', 'gelb')
def Z_garn(): kugel('K', (0, 0, .25), .24, M['hellblau']); [rohr('F', [(.245 * math.cos(a + d), .245 * math.sin(a + d) * math.cos(w), .25 + .245 * math.sin(a + d) * math.sin(w)) for d in [k * .5 for k in range(14)]], .017, M['weiss']) for a, w in ((0, .4), (.4, 1.0), (.2, 1.8), (.1, 2.5))]; rohr('E', [(.2, -.1, .05), (.32, -.12, .02), (.42, 0, .02)], .017, M['hellblau'])
Z_erdbeermarmelade = lambda: krug('rot', 'hellrosa'); Z_himbeermarmelade = lambda: krug('hellrosa', 'lila'); Z_kirschmarmelade = lambda: krug('dunkelrot', 'gruen'); Z_blaubeermarmelade = lambda: krug('blau', 'hellblau')
def kissen_(f, d): o = koerper('K', [(0, .05, .05, 3), (.04, .26, .20, 4), (.10, .33, .26, 5), (.16, .26, .20, 4), (.20, .05, .05, 3)], M[f]); o.location = (0, 0, .30); o.rotation_euler = (grad(62), 0, grad(45)); schild('H', stern(.11, .05), .05, d, (.13, -.13, .36), .01)
Z_kissen = lambda: kissen_('hellblau', 'weiss')
def Z_duftkissen(): rund('S', [(0, .18), (.06, .22), (.22, .21), (.32, .09), (.36, .08), (.46, .15), (.47, .12)], M['lila']); rund('B', [(.31, .09), (.34, .105), (.37, .09)], M['gold']); [rohr('L', [(x, 0, .42), (x * 1.6, 0, .62)], .012, M['blatt']) for x in (-.06, 0, .06)]; [kugel('b', (x * 1.7, 0, .60 + k * .045), .03, M['hellblau']) for x in (-.06, 0, .06) for k in range(3)]
def Z_muetze(): rund('M', [(.0, .25), (.10, .25), (.25, .20), (.42, .12, .05), (.55, .06, .14), (.56, .02, .20)], M['rot']); rund('R', [(0, .26), (.03, .29), (.10, .29), (.13, .26)], M['weiss']); kugel('P', (.24, 0, .54), .075, M['weiss'])
def Z_festkleid(): rund('K', [(.0, .33), (.03, .34), (.30, .16), (.42, .09), (.46, .10), (.60, .13), (.68, .10), (.69, .05)], M['rosa']); rund('G', [(.41, .095), (.435, .11), (.46, .10)], M['gold']); [kugel('A', (s * .15, 0, .62), 1, M['hellrosa'], (.08, .07, .08)) for s in (-1, 1)]; [kugel('p', (.29 * math.cos(a), .29 * math.sin(a), .11), .025, M['gelb']) for a in [k * .5 for k in range(13)]]
Z_honigkerze = lambda: kerze('gelb'); Z_lavendelkerze = lambda: kerze('lila', .42); Z_mondkerze = lambda: kerze('hellblau', .56)
Z_kuerbissuppe = lambda: schale('karotte', ('weiss', 'gruen')); Z_krautsuppe = lambda: schale('blatt2', ('gruen', 'holz3'), 'holz2'); Z_tomatensuppe = lambda: schale('rot', ('gruen', 'weiss'), 'hellblau'); Z_reistopf = lambda: schale('weiss', ('schoko', 'silber', 'gruen'), 'tuerkis', True); Z_milchreis = lambda: schale('creme', ('rosa', 'brot'), 'lila')
Z_erdbeertorte = lambda: torte('creme', 'weiss', 'rot'); Z_honigkuchen = lambda: torte('brot', 'gold', 'creme'); Z_zitronentarte = lambda: torte('brot2', 'gelb', 'weiss'); Z_kirschtorte = lambda: torte('schoko', 'weiss', 'dunkelrot')
def tasse(f, tee): rund('U', [(0, .24), (.02, .30), (.04, .28)], M['creme']); rund('T', [(.03, .12), (.06, .15), (.20, .23), (.30, .24), (.305, .20)], M[f]); kugel('I', (0, 0, .28), 1, M[tee], (.205, .205, .015)); rohr('H', [(.21, .05, .25), (.34, .08, .24), (.32, .08, .12), (.19, .05, .12)], .025, M[f]); [rohr('D', [(x, 0, .34), (x + .04, 0, .44), (x - .03, 0, .54), (x + .02, 0, .64)], [.02, .022, .02, .005], M['weiss']) for x in (-.08, .07)]
Z_sonnentee = lambda: tasse('gelb', 'gold'); Z_lavendeltee = lambda: tasse('lila', 'hellrosa'); Z_mondtee = lambda: tasse('blau', 'hellblau'); Z_drachentrank = lambda: tasse('dunkelrot', 'karotte'); Z_trinkschokolade = lambda: tasse('hellrosa', 'schoko')
Z_erdbeereis = lambda: eis('hellrosa', 'rot'); Z_nusseis = lambda: eis('brot2', 'schoko'); Z_meloneneis = lambda: eis('tuerkis', 'gelb')
def Z_schokolade(): o = platte('T', [(-.26, -.32), (.26, -.32), (.26, .32), (-.26, .32)], .07, M['schoko'], (0, 0, .38), VORN['u'], VORN['v'], .02); [schild('S', [(-.10, -.09), (.10, -.09), (.10, .09), (-.10, .09)], .05, 'schoko', (.707 * x + -.24 * y + .04, .707 * x + .24 * y - .04, .38 + .94 * y), .03) for x in (-.125, .125) for y in (-.21, 0, .21)]; schild('P', [(-.28, -.34), (.28, -.34), (.28, -.04), (.14, .02), (0, -.05), (-.14, .02), (-.28, -.04)], .11, 'lila', (.03, -.03, .38), .01)
def Z_pralinen(): wuerfel((0, 0, 0), .36, .26, .10, 'rosa', 9); wuerfel((0, 0, .08), .32, .22, .03, 'creme', 9); [kugel('P', (x, y, .15), 1, M[c], (.085, .085, .075)) for (x, y), c in zip([(a, b) for a in (-.21, 0, .21) for b in (-.10, .10)], ('schoko', 'brot2', 'creme', 'schoko', 'dunkelrot', 'schoko'))]; [kugel('n', (x, y, .23), .022, M['brot2']) for x in (-.21, 0, .21) for y in (-.10, .10)]
FRUCHT = 'apfel himbeere kirsche blaubeere zitrone haselnuss kakao'.split(); GABE = 'milch trueffel wolle ziegenmilch seide honig'.split()
WARE = [k[2:] for k in list(globals()) if k.startswith('Z_') and k[2:] not in PFLANZEN + FRUCHT + GABE]

# ---------- Baeume und Buesche: 1 = belaubt, 2 = mit Fruechten ----------
def baumbau(laub, laub2, frucht, reif, form):
    rund('Stamm', [(-.02, .12), (.06, .08), (.35, .06), (.7, .055)], M['stamm']); [rohr('W', [(0, 0, .09), (.09 * math.cos(grad(w)), .09 * math.sin(grad(w)), .03), (.19 * math.cos(grad(w)), .19 * math.sin(grad(w)), -.02)], [.05, .035, .02], M['stamm']) for w in (20, 140, 255)]
    k = {'rund': ((0, 0, 1.0, .33), (.21, -.12, .82, .24), (-.22, -.05, .84, .25), (.02, .2, .85, .25), (-.02, -.24, .8, .22), (.05, .02, 1.22, .22)), 'hoch': ((0, 0, .75, .27), (.14, -.10, .68, .2), (-.14, .02, .7, .2), (0, 0, 1.02, .25), (.06, -.08, 1.25, .19), (-.02, .02, 1.42, .13)), 'schirm': ((0, 0, 1.02, .26), (.28, -.1, .95, .2), (-.26, .05, .96, .2), (.05, .27, .97, .2), (.0, -.28, .92, .2), (.24, .2, .96, .17), (-.18, -.2, .95, .18))}[form]
    for i, (x, y, z, r) in enumerate(k): kugel('L', (x, y, z), r, M[laub if i % 2 == 0 else laub2], (1, 1, .85))
    if reif: random.seed(7); [frucht(x + r * .92 * math.cos(a) * math.cos(b), y + r * .92 * math.sin(a) * math.cos(b), z + r * .8 * math.sin(b)) for x, y, z, r in k for a, b in ((-1.7, .1), (-.8, .5), (.1, 0), (-1.0, -.35))]
def buschbau(laub, laub2, frucht, reif):
    k = ((0, 0, .20, .25), (.22, -.08, .14, .17), (-.22, -.02, .15, .18), (0, -.22, .12, .16), (.05, .1, .32, .18)); [kugel('B', (x, y, z), r, M[laub if i % 2 == 0 else laub2], (1, 1, .88)) for i, (x, y, z, r) in enumerate(k)]
    if reif: [frucht(x + r * .95 * math.cos(a) * math.cos(b), y + r * .95 * math.sin(a) * math.cos(b), z + r * .85 * math.sin(b)) for x, y, z, r in k for a, b in ((-1.8, .3), (-1.2, .8), (-.6, .3), (.1, .5))]
F_ = lambda m, r, s=(1, 1, 1): (lambda x, y, z: kugel('F', (x, y, z), 1, M[m], tuple(r * q for q in s)))
BAUM = {'apfelbaum': lambda r: baumbau('blatt', 'blatt2', F_('rot', .058), r, 'rund'), 'kirschbaum': lambda r: baumbau('blatt2', 'blatt', lambda x, y, z: [kugel('K', (x + d, y, z - .03), .034, M['rot']) for d in (-.03, .035)], r, 'schirm'), 'zitronenbaum': lambda r: baumbau('blatt', 'blatt3', F_('gelb', .055, (1, 1, 1.35)), r, 'hoch'), 'kakaobaum': lambda r: baumbau('blatt3', 'blatt', F_('lila', .055, (1, 1, 1.7)), r, 'schirm'),
        'himbeerbusch': lambda r: buschbau('blatt2', 'blatt', F_('hellrosa', .038), r), 'blaubeerbusch': lambda r: buschbau('blatt3', 'blatt', F_('blau', .038), r), 'haselstrauch': lambda r: buschbau('blatt', 'blatt2', F_('brot', .042), r)}
def baum_tot():
    rund('St', [(-.02, .12), (.06, .08), (.35, .06), (.7, .045), (.85, .03)], M['grau']); [rohr('A', [(0, 0, z), (.18 * math.cos(a), .18 * math.sin(a), z + .18), (.34 * math.cos(a), .34 * math.sin(a), z + .26), (.40 * math.cos(a), .40 * math.sin(a), z + .42)], [.04, .03, .02, .006], M['grau']) for z, a in ((.5, -.3), (.62, 2.2), (.72, -1.7), (.55, 3.6), (.80, .8))]; [kugel('L', (.36 * math.cos(a), .36 * math.sin(a), z), 1, M['brot'], (.05, .03, .02)) for a, z in ((-.3, .82), (2.2, .95), (-1.7, 1.05))]
def busch_tot(): [rohr('A', [(0, 0, 0), (.10 * math.cos(a), .10 * math.sin(a), .2), (.28 * math.cos(a), .28 * math.sin(a), .34 + .08 * math.sin(a * 3))], [.03, .022, .005], M['grau']) for a in [k * .7 for k in range(9)]]; [kugel('L', (.24 * math.cos(a), .24 * math.sin(a), .32), 1, M['brot'], (.045, .03, .015)) for a in (0, 1.4, 2.8, 4.9)]

# ---------- Tiere (schauen nach rechts unten) ----------
def beine(dx, dy, h, m, r=.035, huf='schwarz'):
    for x in (-dx, dx):
        for y in (-dy, dy): rohr('Bein', [(x, y, h), (x, y, h * .5), (x, y, .02)], r, M[m]); kugel('Huf', (x, y, .025), 1, M[huf], (r * 1.15, r * 1.1, .03))
def augen(x, y, z, r=.02):
    for s in (-1, 1): kugel('A', (x, s * y, z), r, M['schwarz']); kugel('G', (x + r * .7, s * y * 1.05, z + r * .5), r * .35, M['weiss'])
def mondkuh():
    beine(.17, .10, .20, 'weiss'); kugel('K', (0, 0, .32), 1, M['weiss'], (.30, .19, .19)); [kugel('F', o, 1, M['lila'], s) for o, s in (((-.10, -.14, .38), (.10, .07, .09)), ((.10, -.15, .30), (.07, .05, .06)), ((-.16, .10, .42), (.10, .09, .07)), ((.05, .06, .48), (.09, .08, .04)))]
    kugel('Kopf', (.33, 0, .50), 1, M['weiss'], (.13, .13, .135)); kugel('Mund', (.42, 0, .45), 1, M['hellrosa'], (.075, .10, .07)); augen(.42, .065, .54); [rohr('H', [(.30, s * .08, .61), (.31, s * .13, .67), (.33, s * .12, .74)], [.03, .024, .006], M['gold']) for s in (-1, 1)]; [kugel('O', (.27, s * .16, .55), 1, M['lila'], (.04, .07, .035)) for s in (-1, 1)]; rohr('Sw', [(-.29, 0, .38), (-.38, 0, .30), (-.38, 0, .18)], .015, M['weiss']); kugel('Q', (-.38, 0, .16), .035, M['lila']); kugel('Glocke', (.27, 0, .34), .04, M['gelb'])
def schwein():
    beine(.14, .09, .14, 'hellrosa', .036, 'rosa'); kugel('K', (0, 0, .26), 1, M['hellrosa'], (.27, .185, .18)); kugel('Kopf', (.27, 0, .33), .14, M['hellrosa']); rund('R', [(.0, .055), (.05, .06), (.06, .04), (.061, .01)], M['rosa'], (0, 0), 24).matrix_world = __import__('mathutils').Matrix.Translation((.38, 0, .31)) @ __import__('mathutils').Matrix.Rotation(grad(90), 4, 'Y'); augen(.375, .07, .38, .018)
    [platte('O', [(-.05, 0), (.05, 0), (.01, .10)], .02, M['rosa'], (.27, s * .09, .43), u=(0, 1, 0), v=(.4, s * .3, 1), rundung=.008) for s in (-1, 1)]; rohr('Sw', [(-.26, 0, .30), (-.32, .03, .34), (-.33, -.03, .30), (-.37, 0, .34)], .013, M['rosa']); kugel('Tr', (.05, -.04, .44), 1, M['blatt2'], (.06, .05, .02)); [kugel('Fl', (-.08 + i * .09, -.165, .28 + .04 * (i % 2)), 1, M['brot'], (.03, .012, .03)) for i in range(3)]
def schaf():
    beine(.13, .08, .16, 'grau', .03); [kugel('W', o, r, M['weiss']) for o, r in (((0, 0, .32), .19), ((-.17, 0, .31), .14), ((.14, 0, .32), .14), ((.04, -.12, .30), .13), ((.04, .12, .30), .13), ((-.10, -.10, .37), .12), ((-.08, .08, .40), .13), ((.08, .02, .43), .13), ((-.12, 0, .22), .12), ((.12, -.06, .23), .11))]
    kugel('Kopf', (.29, 0, .42), 1, M['hellblau'], (.095, .085, .105)); kugel('Sch', (.27, 0, .51), 1, M['weiss'], (.09, .09, .06)); augen(.365, .045, .44, .018); [kugel('O', (.27, s * .11, .43), 1, M['hellblau'], (.03, .055, .028)) for s in (-1, 1)]
def ziege():
    beine(.14, .07, .22, 'brot2', .026); kugel('K', (0, 0, .32), 1, M['brot2'], (.24, .135, .14)); kugel('B', (.02, 0, .25), 1, M['creme'], (.18, .12, .08)); rohr('Hals', [(.17, 0, .36), (.24, 0, .46), (.28, 0, .54)], [.09, .07, .065], M['brot2']); kugel('Kopf', (.32, 0, .57), 1, M['brot2'], (.115, .075, .08)); kugel('Maul', (.41, 0, .545), 1, M['creme'], (.045, .05, .045)); augen(.375, .055, .605, .017)
    [rohr('H', [(.28, s * .04, .63), (.24, s * .06, .74), (.15, s * .08, .79)], [.026, .02, .006], M['stein2']) for s in (-1, 1)]; [kugel('O', (.27, s * .10, .59), 1, M['creme'], (.03, .06, .02)) for s in (-1, 1)]; rohr('Bart', [(.40, 0, .51), (.40, 0, .45), (.38, 0, .40)], [.03, .025, .005], M['creme']); kugel('Sw', (-.25, 0, .40), 1, M['creme'], (.04, .03, .05)); [kugel('kr', (.16 + .05 * i, -.05, .42 + .05 * i), .022, M['gruen' if i % 2 else 'hellrosa']) for i in range(4)]
def raupe():
    for i in range(6): x = -.26 + i * .10; kugel('S', (x, 0, .11 + .03 * math.sin(i * 1.3) + (.05 if i > 3 else 0)), .105 - .004 * abs(i - 3), M['creme' if i % 2 else 'hellblau']); [kugel('f', (x, s * .08, .03), .022, M['gold']) for s in (-1, 1)]
    kugel('Kopf', (.33, 0, .26), .115, M['creme']); augen(.42, .05, .29, .022); [rohr('F', [(.33, s * .04, .36), (.35, s * .07, .43), (.39, s * .08, .48)], .010, M['schoko']) for s in (-1, 1)]; [kugel('fk', (.39, s * .08, .49), .025, M['gelb']) for s in (-1, 1)]; [kugel('w', (.40, s * .085, .24), .02, M['hellrosa']) for s in (-1, 1)]
def vierbein(f, f2, kopf, ohr, schwanz, h=.15, l=.18):
    beine(l * .7, .06, h, f, .03, f2); kugel('K', (0, 0, h + .09), 1, M[f], (l, .11, .115)); kugel('Br', (l * .75, 0, h + .10), 1, M[f2], (.07, .08, .09)); kugel('Kopf', (l + .05, 0, h + .24), kopf, M[f]); kugel('Schn', (l + .05 + kopf * .8, 0, h + .20), 1, M[f2], (kopf * .5, kopf * .55, kopf * .4)); kugel('N', (l + .06 + kopf * 1.2, 0, h + .225), .018, M['schwarz']); augen(l + .05 + kopf * .85, kopf * .45, h + .28, .019); ohr(l + .03, h + .24 + kopf * .75); schwanz(-l, h + .12)
spitz = lambda f, g=.12: (lambda x, z: [platte('O', [(-.05, 0), (.05, 0), (0, g)], .03, M[f], (x, s * .065, z - .01), u=(0, 1, 0), rundung=.008) for s in (-1, 1)])
def katze(): vierbein('creme', 'weiss', .105, spitz('brot2', .10), lambda x, z: rohr('S', [(x, 0, z), (x - .12, 0, z + .04), (x - .14, .02, z + .20), (x - .08, .03, z + .28)], [.03, .03, .028, .02], M['brot2'])); [kugel('St', (x, 0, .345), 1, M['brot2'], (.02, .09, .02)) for x in (-.10, -.03, .04)]; rund('H', [(.27, .055), (.29, .065), (.31, .055)], M['rosa'], (.20, 0), 24)
def hund(): vierbein('brot', 'creme', .115, lambda x, z: [kugel('O', (x - .01, s * .115, z - .06), 1, M['schoko'], (.045, .03, .09)) for s in (-1, 1)], lambda x, z: rohr('S', [(x, 0, z), (x - .08, 0, z + .08), (x - .10, 0, z + .18)], [.03, .035, .015], M['brot']), .16, .20); [kugel('Z', (.0 + .1 * math.cos(a), .1 * math.sin(a) * .8, .33), .05, M['brot2']) for a in (0, 1.5, 3, 4.5)]; kugel('Zu', (.375, 0, .325), 1, M['hellrosa'], (.03, .025, .012))
def mondhase(): vierbein('hellblau', 'weiss', .10, lambda x, z: [rohr('O', [(x, s * .04, z - .02), (x - .02, s * .06, z + .12), (x - .05, s * .08, z + .25)], [.035, .04, .012], M['hellblau']) for s in (-1, 1)], lambda x, z: kugel('S', (x - .03, 0, z + .02), .06, M['weiss']), .09, .15); kugel('Mo', (.24, 0, .44), .025, M['gelb'])
def fuchs(): vierbein('karotte', 'weiss', .105, spitz('schoko', .13), lambda x, z: [rohr('S', [(x, 0, z), (x - .13, 0, z + .02), (x - .26, 0, z + .12), (x - .32, 0, z + .20)], [.04, .08, .075, .02], M['karotte']), kugel('Sp', (x - .30, 0, z + .17), .055, M['weiss'])]); kugel('R', (.26, -.055, .46), .025, M['rosa'])
def einhorn():
    beine(.15, .07, .26, 'weiss', .032, 'gold'); kugel('K', (0, 0, .36), 1, M['weiss'], (.23, .135, .14)); rohr('Hals', [(.14, 0, .40), (.22, 0, .52), (.25, 0, .62)], [.11, .08, .07], M['weiss']); kugel('Kopf', (.29, 0, .66), 1, M['weiss'], (.125, .085, .09)); kugel('Maul', (.39, 0, .63), 1, M['hellrosa'], (.05, .055, .05)); augen(.36, .062, .69, .02); rund('Horn', [(0, .03), (.10, .018), (.19, .002)], M['gelb'], (.32, 0), 16).location.z = .73
    for i, c in enumerate(('lila', 'hellrosa', 'hellblau', 'lila', 'hellrosa')): kugel('Mä', (.23 - i * .035, 0, .74 - i * .07), .062, M[c])
    for i, c in enumerate(('lila', 'hellblau', 'hellrosa')): rohr('Sw', [(-.21, (i - 1) * .03, .42), (-.33, (i - 1) * .05, .38), (-.36, (i - 1) * .06, .20)], [.03, .045, .01], M[c])
    spitz('weiss', .08)(.25, .74)
def koerbchen(f): rund('K', [(0, .30), (.04, .36), (.13, .38), (.16, .35), (.10, .28), (.07, .27)], M['holz3']); kugel('P', (0, 0, .09), 1, M[f], (.29, .29, .07)); [kugel('R', (.365 * math.cos(a), .365 * math.sin(a), .13), .035, M['brot2']) for a in [k * .42 for k in range(15)]]

# ---------- Gehege: hinten (Zaun und Haeuschen) und vorn (Zaun) ----------
STALL = {'gehege_mondkuh': ('lila', 'creme', 'weiss', 'hellblau'), 'gehege_schwein': ('hellrosa', 'holz2', 'holz3', 'rosa'), 'gehege_schaf': ('hellblau', 'weiss', 'creme', 'blau'), 'gehege_ziege': ('gruen', 'creme', 'holz2', 'blatt'), 'gehege_raupe': ('tuerkis', 'creme', 'blatt', 'lila')}
def zaun2(p, q, n, art):
    c1, c2 = STALL[art][2], STALL[art][3]
    for i in range(n + 1):
        s = i / n; x, y = p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s
        if art == 'gehege_schaf': kugel('Wo', (x, y, .12), .13, M['weiss']); kugel('Wo', (x, y, .25), .09, M['weiss']); continue
        if art == 'gehege_ziege': kugel('St', (x, y, .08), 1, M['stein2'], (.13, .12, .10)); kugel('Bu', (x + .03, y - .03, .20), .10, M['blatt2' if i % 2 else 'blatt']); continue
        rohr('Pf', [(x, y, -.02), (x, y, .16), (x, y, .33)], .036, M[c1]); kugel('Ka', (x, y, .35), .046, M[c2])
    for z in ((.10, .20) if art in ('gehege_schaf', 'gehege_ziege') else (.13, .25)): rohr('La', [(*p, z), ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z + .012), (*q, z)], .022, M[c1])
def stall_hinten(art):
    neu(7); a = 1.36; zaun2((-a, a), (a, a), 8, art); zaun2((-a, -a), (-a, a), 8, art); d, w, _, k = STALL[art]; x, y = -.55, .72
    if art == 'gehege_mondkuh':      # runder Stall mit Mondsichel
        rund('H', [(-.02, .46), (.3, .50), (.62, .46)], M[w], (x, y)); rund('D', [(.56, .56), (.62, .60), (.80, .50), (1.05, .26), (1.25, .08), (1.32, .02)], M[d], (x, y)); schild('Mo', [(.17 * math.cos(b), .17 * math.sin(b)) for b in [q * .3 - 1.5 for q in range(11)]] + [(.07 + .14 * math.cos(b), .15 * math.sin(b)) for b in [1.35 - q * .3 for q in range(10)]], .05, 'gelb', (x, y, 1.48), .01)
    elif art == 'gehege_schwein':    # Strohdach-Koben
        koerper('H', [(-.02, .50, .42, 6), (.50, .52, .44, 6)], M[w], (x, y)); rund('D', [(.44, .66), (.50, .68), (.72, .52), (.92, .26), (1.0, .05)], M['stroh'], (x, y)); kugel('Pi', (x, y, 1.02), .09, M[k])
    elif art == 'gehege_schaf':      # Wolkenhaus
        [kugel('W', (x + i, y + j, z), r, M['weiss']) for i, j, z, r in ((0, 0, .45, .42), (-.34, 0, .30, .28), (.34, -.05, .30, .28), (0, -.18, .30, .34), (-.16, 0, .78, .26), (.18, 0, .74, .24))]; rund('Sp', [(1.0, .10), (1.12, .06), (1.3, .01)], M[d], (x, y))
    elif art == 'gehege_ziege':      # Felsen mit Huette
        [kugel('F', (x + i, y + j, z), 1, M['stein'], s) for i, j, z, s in ((0, 0, .18, (.52, .42, .28)), (.34, -.2, .12, (.24, .2, .18)), (-.3, -.18, .12, (.24, .22, .16)))]; koerper('H', [(.36, .28, .26, 8), (.70, .28, .26, 8)], M[w], (x, y)); platte('D', [(-.42, .62), (0, 1.02), (.42, .62), (.42, .70), (0, 1.12), (-.42, .70)], .68, M[d], (x, y, 0), u=(1, 0, 0), rundung=.02)
    else:                            # grosses Blatt als Dach
        [rohr('S', [(x + i, y + j, 0), (x + i * .9, y + j * .9, .4), (x + i * .7, y + j * .7, .75)], .045, M['holz2']) for i in (-.4, .4) for j in (-.3, .3)]; o = kugel('B', (x, y, .82), 1, M['blatt2'], (.66, .52, .14)); rohr('Ri', [(x - .6, y - .1, .84), (x, y - .1, .97), (x + .6, y - .1, .84)], .02, M['blatt']); [kugel('Co', (x + i, y - .1, .55 - .08 * abs(i)), 1, M['creme'], (.07, .07, .12)) for i in (-.25, 0, .25)]
    if art != 'gehege_raupe': h = .36 if art == 'gehege_ziege' else 0; r = {'gehege_mondkuh': .50, 'gehege_schwein': .44, 'gehege_schaf': .50, 'gehege_ziege': .27}[art]; platte('Ra', bogen(.36, .42), .06, M['gold'], (x, y - r, h), u=(1, 0, 0)); platte('T', bogen(.26, .35), .08, M['schwarz' if art != 'gehege_ziege' else 'holz'], (x, y - r - .01, h), u=(1, 0, 0))
    koerper('Trog', [(-.01, .30, .11, 6), (.13, .33, .13, 6)], M['holz'], (.60, .95)); koerper('Fu', [(.10, .29, .10, 6), (.145, .27, .085, 5)], M['blatt2' if art == 'gehege_raupe' else 'stroh'], (.60, .95)); [busch(*q) for q in ((1.05, 1.05, .10), (-1.1, .1, .09))]
    for _ in range(34): px, py = U(-1.1, 1.1), U(-1.1, .3); q = U(0, 3); rohr('Halm', [(px, py, .008), (px + .05 * math.cos(q), py + .05 * math.sin(q), .014), (px + .10 * math.cos(q), py + .10 * math.sin(q), .008)], .008, M['stroh' if art != 'gehege_raupe' else 'blatt2'])
def stall_vorn(art): neu(7); a = 1.36; zaun2((a, -a), (a, a), 8, art); zaun2((-a, -a), (a, -a), 8, art)
def bienenstock():
    neu(60); [rohr('B', [(s * .16, q * .16, -.02), (s * .15, q * .15, .1), (s * .14, q * .14, .2)], .03, M['holz']) for s in (-1, 1) for q in (-1, 1)]; wuerfel((0, 0, .18), .24, .24, .05, 'holz2')
    [rund('R', [(.22 + i * .09, r * .94), (.265 + i * .09, r), (.31 + i * .09, r * .94)], M['gelb' if i % 2 else 'weizen']) for i, r in enumerate((.21, .235, .23, .20, .15, .08))]; platte('L', kreis(.055), .04, M['schoko'], (0, -.225, .36), u=(1, 0, 0), rundung=.005); [kugel('Bi', o, 1, M['gelb'], (.035, .025, .025)) for o in ((.26, -.22, .5), (-.22, -.28, .62), (.1, -.35, .3))]; [kugel('Fl', (o[0], o[1], o[2] + .03), 1, M['weiss'], (.02, .03, .012)) for o in ((.26, -.22, .5), (-.22, -.28, .62), (.1, -.35, .3))]; [kugel('Bl', (x, y, .05), .045, M[c]) for x, y, c in ((.28, -.12, 'lila'), (-.26, -.14, 'hellrosa'), (.05, -.3, 'weiss'))]

# ---------- Werkstaetten (2 x 2), jede hat die Form ihres Handwerks ----------
def tuer(x, y, b=.40, h=.56, f='holz2', r='creme', v=(0, 1, 0)):
    if v[1]: platte('R', bogen(b + .12, h + .07), .07, M[r], (x, y, 0), u=(1, 0, 0)); platte('T', bogen(b, h), .09, M[f], (x, y - .01, 0), u=(1, 0, 0)); kugel('K', (x + b * .3, y - .07, h * .45), .028, M['gold'])
    else: platte('R', bogen(b + .12, h + .07), .07, M[r], (x, y, 0), u=(0, 1, 0)); platte('T', bogen(b, h), .09, M[f], (x + .01, y, 0), u=(0, 1, 0))
def fenster(x, y, z, seite='l', b=.26, h=.32):
    u = (1, 0, 0) if seite == 'l' else (0, 1, 0); d = (0, -.012) if seite == 'l' else (.012, 0); platte('FR', bogen(b + .09, h + .05), .06, M['creme'], (x, y, z - .02), u=u); platte('F', bogen(b, h), .08, M['gelb'], (x + d[0], y + d[1], z), u=u); platte('S', [(-.014, 0), (.014, 0), (.014, h), (-.014, h)], .10, M['holz2'], (x + d[0], y + d[1], z), u=u, rundung=.003); wuerfel((x + d[0] * 4, y + d[1] * 4, z - .06), (b / 2 + .05) if seite == 'l' else .05, .05 if seite == 'l' else (b / 2 + .05), .05, 'holz2')
    [kugel('Bl', (x + (o if seite == 'l' else .06), y + (-.06 if seite == 'l' else o), z + .01), .035, M[c]) for o, c in ((-.09, 'rosa'), (0, 'weiss'), (.09, 'hellrosa'))]
def giebel(b, l, w, spitze, f, ort, uber=.16):
    """Satteldach, First laeuft in y-Richtung; b, l halbe Breite und Laenge, w Wandhoehe"""
    x, y = ort; q = [(-b - uber, w - .10), (-b * .55, w + spitze * .52), (0, w + spitze), (b * .55, w + spitze * .52), (b + uber, w - .10)]
    platte('D', q + [(i * .90, z - .10) for i, z in q[::-1]], 2 * l + .30, M[f], (x, y, 0), u=(1, 0, 0), rundung=.03); [platte('K', [(i * 1.02, z + .02) for i, z in q] + [(i * .88, z - .13) for i, z in q[::-1]], .07, M['gold'], (x, y + s * (l + .15), 0), u=(1, 0, 0), rundung=.02) for s in (-1, 1)]; platte('G', [(-b, w - .1), (b, w - .1), (b * .5, w + spitze * .45), (0, w + spitze * .9), (-b * .5, w + spitze * .45)], 2 * l, M['creme'], (x, y, 0), u=(1, 0, 0), rundung=.01)
def schornstein(x, y, z, h, f='stein'): koerper('Sch', [(z, .09, .09, 5), (z + h, .08, .08, 5)], M[f], (x, y)); koerper('SK', [(z + h, .11, .11, 5), (z + h + .06, .11, .11, 5)], M['gold'], (x, y))
def kleinkram(*l):
    for art, x, y in l:
        if art == 'fass': rund('F', [(-.01, .10), (.11, .125), (.23, .10)], M['holz2'], (x, y)); [rund('Rf', [(z, .118), (z + .025, .123)], M['gold'], (x, y)) for z in (.04, .16)]
        elif art == 'kiste': koerper('K', [(-.01, .11, .11, 9), (.19, .11, .11, 9)], M['holz2'], (x, y)); [kugel('O', (x + a, y + b, .21), .045, M[c]) for a, b, c in ((-.05, .03, 'rot'), (.05, .04, 'gelb'), (0, -.05, 'gruen'))]
        elif art == 'sack': rund('S', [(0, .10), (.05, .12), (.17, .10), (.21, .05), (.25, .07)], M['sack'], (x, y))
        elif art == 'busch': busch(x, y, .11)
        elif art == 'stein': kugel('St', (x, y, .04), 1, M['stein2'], (.10, .08, .06)); kugel('St', (x + .13, y + .03, .03), 1, M['stein'], (.07, .06, .045))
        elif art == 'blume': [(rohr('h', [(x + a, y + b, 0), (x + a, y + b, .1)], .01, M['blatt']), kugel('b', (x + a, y + b, .12), .04, M[c])) for a, b, c in ((0, 0, 'rosa'), (.09, .05, 'gelb'), (-.07, .06, 'lila'))]
def futterkueche():
    koerper('H', [(-.02, .50, .60, 7), (.62, .52, .62, 7)], M['putz'], (-.22, .10)); giebel(.52, .60, .66, .52, 'gruen', (-.22, .10)); tuer(-.22, -.53, .5, .5, 'holz2'); fenster(.31, .1, .26, 'r')
    rund('Silo', [(-.02, .26), (.5, .28), (1.0, .26)], M['holz3'], (.62, .42)); rund('SD', [(.95, .33), (1.02, .33), (1.2, .2), (1.4, .03)], M['rosa'], (.62, .42)); [rund('Rf', [(z, .285), (z + .04, .285)], M['gold'], (.62, .42)) for z in (.2, .6)]; kleinkram(('sack', .52, -.30), ('sack', .70, -.20), ('kiste', -.80, -.62), ('busch', .85, .82), ('stein', .3, -.86))
def molkerei():
    rund('K', [(-.02, .72), (.05, .76), (.75, .76), (1.0, .55), (1.12, .40), (1.32, .40), (1.40, .48)], M['silber'], (0, .08)); rund('D', [(1.36, .50), (1.46, .52), (1.60, .32), (1.72, .13), (1.80, .13), (1.86, .02)], M['hellblau'], (0, .08)); [rund('B', [(z, .775), (z + .06, .775)], M['hellblau'], (0, .08)) for z in (.12, .66)]; tuer(0, -.68, .42, .56, 'blau'); fenster(.74, .10, .34, 'r')
    rohr('G', [(.62, .7, .8), (.95, .75, .75), (.82, .72, .35)], .05, M['silber']); kleinkram(('fass', .76, -.55), ('busch', -.82, .5), ('blume', -.6, -.72), ('stein', .45, -.92)); rund('Ka', [(0, .09), (.16, .09), (.22, .05), (.26, .06)], M['silber'], (-.78, -.5))
def zuckermuehle():
    rund('H', [(-.02, .74), (.4, .70), (.9, .50), (1.4, .28), (1.75, .12), (1.86, .02)], M['weiss'], (0, .06)); rund('B', [(.52, .68), (.60, .68), (.66, .64)], M['hellrosa'], (0, .06)); rund('B', [(1.12, .43), (1.20, .42), (1.25, .38)], M['hellrosa'], (0, .06)); tuer(0, -.66, .40, .5, 'rosa'); fenster(.60, .06, .72, 'r', .2, .26)
    m = (.0, -.60, 1.05); [platte('F', [(-.05, .06), (.05, .06), (.11, .55), (-.11, .55)], .03, M['hellrosa'], m, u=(math.cos(a), 0, math.sin(a)), v=(-math.sin(a), 0, math.cos(a)), rundung=.01) for a in [k * math.pi / 2 + .5 for k in range(4)]]; kugel('N', m, .08, M['gold']); kleinkram(('sack', .66, -.55), ('sack', .82, -.38), ('kiste', -.78, -.55), ('busch', -.8, .55), ('stein', .25, -.92))
def grill():
    [rohr('P', [(x, y, -.02), (x, y, .5), (x, y, 1.0)], .055, M['holz2']) for x in (-.62, .62) for y in (-.45, .62)]; giebel(.66, .56, 1.02, .42, 'dach', (0, .08)); koerper('Herd', [(-.02, .52, .36, 6), (.42, .54, .38, 6)], M['stein'], (-.02, .22)); koerper('Pl', [(.40, .58, .42, 6), (.48, .58, .42, 6)], M['stein2'], (-.02, .22)); platte('Of', bogen(.40, .30), .06, M['schwarz'], (-.02, -.16, .04), u=(1, 0, 0)); [rund('Fl', [(.05, .05), (.12, .07), (.25, .01)], M[c], (-.10 + i * .09, -.21), 20) for i, c in enumerate(('karotte', 'gelb', 'karotte'))]
    [rohr('R', [(-.40 + i * .11, -.08, .50), (-.40 + i * .11, .5, .50)], .014, M['schwarz']) for i in range(8)]; [kugel('Ma', (x, y, .54), 1, M[c], (.11, .05, .05)) for x, y, c in ((-.25, .1, 'mais'), (.10, .12, 'mais'), (-.05, .32, 'rot'), (.28, .3, 'brot'))]; schornstein(.42, .62, .4, 1.25); kleinkram(('kiste', .80, -.62), ('fass', -.80, -.50), ('busch', -.86, .75), ('stein', .2, -.8)); [rohr('Ho', [(.75, .05 + i * .1, .06 + .09 * j), (.95, .05 + i * .1, .06 + .09 * j)], .045, M['holz']) for j in range(2) for i in range(3 - j)]
def saftpresse():
    o = rund('Fass', [(-.72, .52), (-.4, .64), (0, .68), (.4, .64), (.72, .52)], M['holz2']); o.rotation_euler = (grad(90), 0, 0); o.location = (0, .05, .66); [setattr(rund('Rf', [(z, r), (z + .07, r)], M['gold']), 'rotation_euler', (grad(90), 0, 0)) for z, r in ()]
    for z, r in ((-.55, .61), (-.2, .68), (.2, .68), (.5, .63)): q = rund('Rf', [(z, r), (z + .07, r)], M['gold']); q.rotation_euler = (grad(90), 0, 0); q.location = (0, .05, .66)
    platte('Fr', kreis(.50), .05, M['holz3'], (0, -.69, .66), u=(1, 0, 0)); tuer(0, -.72, .40, .60, 'rot'); [koerper('Fu', [(-.02, .16, .62, 6), (.22, .10, .60, 6)], M['holz'], (s * .46, .05)) for s in (-1, 1)]; [kugel('Ap', (x, y, z), .15, M[c]) for x, y, z, c in ((-.18, 0, 1.40, 'rot'), (.14, -.12, 1.40, 'gruen'), (.05, .22, 1.41, 'rot'), (0, .02, 1.60, 'rot'))]; rohr('Hahn', [(.64, -.2, .62), (.80, -.2, .62), (.82, -.2, .50)], .04, M['gold']); kleinkram(('kiste', .78, -.62), ('kiste', -.80, -.60), ('busch', .82, .72), ('busch', -.82, .6)); rund('Ei', [(0, .10), (.17, .13), (.175, .10)], M['holz3'], (.82, -.2))
def webstube():
    koerper('H', [(-.02, .60, .60, 6), (.68, .63, .63, 6)], M['hellblau'], (-.10, .12)); giebel(.60, .60, .72, .72, 'lila', (-.10, .12)); tuer(-.32, -.52, .34, .54, 'holz2'); fenster(.16, -.52, .30); fenster(.53, .15, .30, 'r')
    c = (.80, -.34, .46); [rohr('Rad', [(c[0], c[1] + .34 * math.cos(a), c[2] + .34 * math.sin(a)) for a in [k * .449 for k in range(15)]], .035, M['holz2'])]; [rohr('Sp', [c, (c[0], c[1] + .33 * math.cos(a), c[2] + .33 * math.sin(a))], .018, M['holz3']) for a in [k * .785 for k in range(8)]]; kugel('N', c, .07, M['gold']); rohr('St', [(.80, -.34, .46), (.86, -.1, .2), (.88, .0, 0)], .035, M['holz']); [kugel('Wo', (x, y, .10), .11, M[f]) for x, y, f in ((-.78, -.55, 'hellrosa'), (-.62, -.70, 'weiss'), (-.88, -.36, 'gelb'))]; schornstein(-.45, .40, 1.0, .55); kleinkram(('busch', -.85, .7), ('stein', .3, -.85), ('blume', .85, .55))
def marmelade():
    rund('G', [(-.02, .68), (.05, .74), (.95, .74), (1.12, .58), (1.22, .56)], M['rot'], (0, .08)); rund('T', [(1.10, .86), (1.14, .80), (1.24, .64), (1.36, .60), (1.44, .40), (1.47, .01)], M['weiss'], (0, .08)); [kugel('Pu', (.62 * math.cos(a), .08 + .62 * math.sin(a), 1.36), .065, M['hellrosa']) for a in [k * .7 for k in range(9)]]; rund('Ba', [(1.17, .66), (1.21, .68), (1.25, .65)], M['gold'], (0, .08)); platte('Et', [(-.34, .44), (.34, .44), (.34, .90), (-.34, .90)], .05, M['creme'], (0, -.68, 0), u=(1, 0, 0), rundung=.03); [kugel('E', (x, -.72, z), 1, M['rosa'], (.07, .02, .09)) for x, z in ((-.12, .78), (.12, .78), (0, .72))]; tuer(0, -.70, .36, .40, 'holz2'); fenster(.73, .08, .36, 'r'); schornstein(-.35, .45, 1.3, .35); kleinkram(('kiste', .74, -.62), ('busch', -.8, .6), ('stein', -.4, -.86), ('blume', .85, .7)); [rund('Gl', [(0, .06), (.12, .06), (.15, .05)], M[c], (x, y)) for x, y, c in ((-.72, -.58, 'lila'), (-.86, -.46, 'karotte'))]
def naeherei():
    rund('F', [(-.02, .72), (.06, .76), (.12, .70), (.8, .58), (1.10, .46), (1.24, .26), (1.28, .02)], M['gold'], (0, .06)); random.seed(4); [kugel('D', (.0 + r * math.cos(a), .06 + r * math.sin(a), z), .035, M['brot2']) for z, r in ((.62, .62), (.76, .595), (.90, .56), (1.03, .50), (1.14, .42)) for a in [k * .5 + z * 3 for k in range(13)]]; rund('B', [(.42, .665), (.50, .665)], M['rosa'], (0, .06)); tuer(0, -.64, .38, .52, 'lila'); fenster(.62, .06, .60, 'r', .2, .22)
    rohr('Nadel', [(-.52, .20, .7), (-.68, .10, 1.2), (-.84, 0, 1.75)], [.035, .03, .02], M['silber']); rohr('Fa', [(-.84, 0, 1.72), (-.5, -.3, 1.3), (-.9, -.5, .7), (-.72, -.62, .22)], .015, M['rosa']); rund('Ro', [(0, .15), (.04, .15), (.06, .10), (.22, .10), (.24, .15), (.28, .15)], M['rosa'], (-.72, -.62)); rund('Ro', [(0, .15), (.04, .15), (.06, .10), (.22, .10), (.24, .15), (.28, .15)], M['hellblau'], (.72, -.58)); [kugel('Kn', (x, y, .03), 1, M[c], (.09, .09, .03)) for x, y, c in ((.35, -.85, 'gruen'), (.90, -.15, 'rot'), (-.3, -.88, 'gelb'))]; kleinkram(('busch', .82, .65), ('busch', -.82, .7))
def kerzen():
    [rund('R', [(i * .19 - .02, r * .95), (i * .19 + .08, r), (i * .19 + .18, r * .95)], M['weizen' if i % 2 else 'gelb'], (0, .08)) for i, r in enumerate((.70, .74, .72, .65, .54, .39, .20))]; tuer(0, -.68, .38, .5, 'schoko'); fenster(.72, .08, .34, 'r', .22, .26); rund('K', [(1.30, .10), (1.62, .09), (1.63, .06)], M['weiss'], (0, .08)); rund('Fl', [(1.65, .03), (1.75, .075), (1.85, .04), (1.95, .005)], M['karotte'], (0, .08)); [(rund('k', [(0, .06), (h, .055)], M[c], (x, y), 24), rund('f', [(h + .02, .015), (h + .07, .03), (h + .13, .003)], M['karotte'], (x, y), 16)) for x, y, h, c in ((.72, -.58, .34, 'lila'), (.88, -.44, .22, 'hellblau'), (-.76, -.56, .28, 'weiss'))]; kleinkram(('busch', -.84, .5), ('blume', .84, .6), ('stein', .35, -.88), ('stein', -.45, -.86))
def suppe():
    rund('K', [(.02, .46), (.12, .66), (.45, .80), (.80, .74), (.96, .62), (1.02, .68), (1.08, .66)], M['grau'], (0, .08)); rund('S', [(1.02, .60), (1.06, .55), (1.07, .01)], M['karotte'], (0, .08)); [rohr('H', [(s * .70, .08, .78), (s * .94, .08, .86), (s * .74, .08, .98)], .05, M['gold']) for s in (-1, 1)]; [kugel('F', (.55 * math.cos(a), .08 + .55 * math.sin(a), .02), 1, M['stein2'], (.15, .13, .10)) for a in [k * .63 for k in range(10)]]; tuer(0, -.70, .38, .52, 'rot'); fenster(.80, .08, .36, 'r', .24, .28); [rohr('P', [(x, y, 1.0), (x, y, 1.45)], .035, M['holz2']) for x, y in ((-.5, .08), (.5, .08))]; giebel(.52, .34, 1.45, .34, 'rosa', (0, .08), .12); rohr('Lo', [(.15, .0, 1.05), (.32, -.12, 1.4)], .03, M['holz3']); kleinkram(('kiste', .76, -.60), ('fass', -.80, -.52), ('busch', -.85, .65), ('blume', .85, .72))
def konditorei():
    rund('T1', [(-.02, .78), (.04, .80), (.58, .80), (.64, .76)], M['brot'], (0, .06)); rund('G1', [(.50, .815), (.58, .84), (.68, .76), (.70, .5)], M['weiss'], (0, .06)); [kugel('Tr', (.81 * math.cos(a), .06 + .81 * math.sin(a), .50 - .05 * (k % 3)), .075, M['weiss']) for k, a in enumerate([q * .35 for q in range(18)])]; rund('T2', [(.66, .52), (1.14, .52), (1.2, .48)], M['hellrosa'], (0, .06)); rund('G2', [(1.08, .535), (1.15, .55), (1.24, .46), (1.26, .01)], M['weiss'], (0, .06)); [kugel('E', (.40 * math.cos(a), .06 + .40 * math.sin(a), 1.30), .07, M['rot']) for a in [k * .9 for k in range(7)]]; rund('Ke', [(1.24, .16), (1.5, .14), (1.56, .1)], M['lila'], (0, .06)); kugel('Ki', (0, .06, 1.68), .14, M['rot']); tuer(0, -.75, .40, .46, 'schoko', 'weiss'); fenster(.80, .06, .14, 'r', .26, .28); fenster(0, -.47, .80, 'l', .2, .24); kleinkram(('busch', -.88, .6), ('blume', -.70, -.70), ('stein', .5, -.86), ('busch', .88, .72))
def teestube():
    rund('K', [(-.02, .50), (.10, .66), (.50, .78), (.85, .66), (1.02, .44), (1.06, .42)], M['lila'], (0, .06)); rund('D', [(1.02, .46), (1.08, .48), (1.22, .34), (1.30, .12), (1.38, .10), (1.44, .13), (1.50, .02)], M['gold'], (0, .06)); rohr('T', [(.62, .06, .38), (.92, .06, .52), (.98, .06, .92), (1.10, .06, 1.02)], [.17, .13, .09, .08], M['lila']); rohr('H', [(-.60, .06, .82), (-.98, .06, .86), (-1.0, .06, .42), (-.68, .06, .32)], .07, M['gold']); tuer(0, -.70, .38, .54, 'holz2'); [kugel('Bl', (.77 * math.cos(a), .06 + .77 * math.sin(a), .52), 1, M['hellrosa' if k % 2 else 'weiss'], (.07, .07, .07)) for k, a in enumerate([-2.3, -1.95, -1.15, -.85, -.5, -.2])]; kleinkram(('blume', .7, -.6), ('busch', -.8, .75), ('stein', -.5, -.84), ('stein', .35, -.9)); rund('Ta', [(0, .08), (.10, .12), (.13, .12)], M['weiss'], (-.76, -.56))
def eis_():
    koerper('H', [(-.02, .60, .60, 5), (.62, .62, .62, 5)], M['hellblau'], (0, .10)); koerper('R', [(.58, .68, .68, 5), (.66, .70, .70, 5), (.72, .66, .66, 5)], M['weiss'], (0, .10)); [rund('W', [(.70, .22), (.72, .30), (1.02, .46), (1.06, .48)], M['brot2'], (0, .10))]; [kugel('K', o, r, M[c]) for o, r, c in (((-.18, .0, 1.24), .30, 'hellrosa'), ((.20, .06, 1.22), .30, 'creme'), ((0, .28, 1.24), .28, 'schoko'), ((0, .08, 1.56), .27, 'tuerkis'))]; rohr('Wa', [(.18, .2, 1.5), (.30, .28, 1.9)], .05, M['brot2']); kugel('Ki', (0, .05, 1.86), .08, M['rot']); tuer(-.12, -.52, .36, .50, 'rosa', 'weiss'); fenster(.62, .1, .24, 'r'); [platte('Ma', [(-.07, 0), (.07, 0), (.08, .26), (-.08, .26)], .04, M['hellrosa' if i % 2 else 'weiss'], (.70, -.22 + i * .14, .50), u=(0, 1, 0), v=(-.7, 0, .6), rundung=.01) for i in range(5)]; kleinkram(('blume', -.74, -.6), ('busch', -.85, .7), ('stein', .3, -.82), ('fass', .82, -.55))
def schoko_():
    koerper('H', [(-.02, .66, .60, 9), (.70, .66, .60, 9)], M['schoko'], (0, .10)); [platte('Kv', [(-.09, -.09), (.09, -.09), (.09, .09), (-.09, .09)], .05, M['holz'], (x, -.51, z), u=(1, 0, 0), rundung=.03) for x in (-.52, .52) for z in (.14, .36, .58)]; [platte('Kv', [(-.09, -.09), (.09, -.09), (.09, .09), (-.09, .09)], .05, M['holz'], (.67, y, z), u=(0, 1, 0), rundung=.03) for y in (-.35, .55) for z in (.14, .36, .58)]
    rund('G', [(.66, .82), (.72, .84), (.84, .72), (1.0, .40), (1.06, .01)], M['rosa'], (0, .10), e=4); [kugel('P', (x, y, z), 1, M[c], (.17, .17, .15)) for x, y, z, c in ((-.36, -.2, .98, 'creme'), (.36, -.2, .98, 'brot2'), (.36, .42, .98, 'schoko'), (-.36, .42, .98, 'dunkelrot'))]; kugel('Gp', (0, .08, 1.22), 1, M['schoko'], (.30, .30, .26)); rohr('Sp', [(.24 * math.cos(a), .08 + .24 * math.sin(a), 1.30 + .012 * k) for k, a in enumerate([q * .8 for q in range(16)])], .02, M['gold']); kugel('N', (0, .08, 1.52), .09, M['brot2']); tuer(0, -.52, .38, .54, 'gold', 'rosa'); fenster(.68, .1, .26, 'r', .26, .3); kleinkram(('busch', -.88, .6), ('blume', .76, -.62), ('sack', -.80, -.56), ('stein', .3, -.8))
# ---------- Zeichen und Bauwerkzeug ----------
def Y_herz(): schild('H', [(.30 * 1.05 * math.sin(a) ** 3, .30 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 15) for a in [k * 6.283 / 40 for k in range(40)]], .16, 'rot', (0, 0, .38), .05); kugel('G', (-.02, -.19, .55), 1, M['weiss'], (.05, .03, .035))
def dreh(o, w): o.rotation_euler = (0, 0, grad(w)); return o
def Y_eichenbrett(): [dreh(wuerfel((x, y, z), .40, .10, .06, c), a) for x, y, z, c, a in ((0, .12, 0, 'holz3', 6), (0, -.12, 0, 'holz2', 3), (0, 0, .13, 'holz3', -12))]; [kugel('n', (x, y, .26), .022, M['holz']) for x, y in ((-.3, .06), (.3, -.06))]
def Y_messingnagel(): [(rohr('N', [(x, y, .05), (x * .9, y, .3), (x * .8, y, .60)], [.006, .035, .04], M['gold']), kugel('K', (x * .8, y, .62), 1, M['gold'], (.10, .10, .04))) for x, y in ((-.22, .05), (.05, -.10), (.27, .12))]
def Y_zauberseil(): [rohr('S', [(r * math.cos(a), r * math.sin(a), z) for a in [k * .45 for k in range(15)]], .05, M[c]) for r, z, c in ((.28, .05, 'lila'), (.26, .15, 'hellrosa'), (.24, .25, 'lila'), (.20, .34, 'hellrosa'))]; rohr('E', [(.24, -.1, .3), (.34, -.2, .2), (.42, -.24, .05)], .04, M['lila']); schild('St', stern(.10, .05), .05, 'gelb', (.18, -.24, .34), .01)
def Y_lehmziegel(): [dreh(wuerfel((x, y, z), .19, .11, .075, c), a) for x, y, z, c, a in ((-.2, .06, 0, 'karotte', 4), (.2, .02, 0, 'dach', -3), (0, .04, .16, 'karotte', 2), (.02, .02, .32, 'dach', -14))]
def Y_kupferband(): [rund('B', [(z, r), (z + .02, r + .02), (z + .10, r + .02), (z + .12, r)], M['karotte'], (x, 0)) for x, z, r in ((0, .0, .27), (0, .14, .25), (0, .28, .23))]; [kugel('n', (.29 * math.cos(a), .29 * math.sin(a), .06), .025, M['gold']) for a in (-2.4, -1.6, -.8, 0)]
def Y_moosmoertel(): eimer('grau', ('gruen',)); kugel('M', (0, 0, .42), 1, M['blatt2'], (.27, .27, .09)); platte('K', [(-.09, 0), (.09, 0), (0, .26)], .025, M['silber'], (.10, -.05, .46), v=(.2, .2, 1), rundung=.008); rohr('G', [(.10, -.05, .47), (.02, -.1, .62), (-.03, -.12, .74)], .035, M['holz2'])
def Y_grenzstein(): koerper('S', [(0, .20, .15, 6), (.40, .17, .13, 5), (.55, .12, .09, 4), (.60, .03, .03, 3)], M['stein2'], (0, 0)); schild('B', kreis(.09), .03, 'blatt2', (.10, -.13, .33), .005); [kugel('g', (x, y, .03), .06, M['blatt']) for x, y in ((-.2, -.12), (.2, -.14), (.02, -.2))]
def Y_landkarte(): o = platte('K', [(-.36, -.26), (.36, -.26), (.36, .26), (-.36, .26)], .02, M['creme'], (0, 0, .36), VORN['u'], VORN['v'], .01); [setattr(rohr('R', [(-.27 - .02, -.27 + .02, z - .0), (.27 - .02, .27 + .02, z)], .045, M['holz3']), 'name', 'R') for z in (.08, .64)]; [schild('w', kreis(.03), .03, 'rosa', (.707 * x - .24 * y + .02, .707 * x + .24 * y - .02, .36 + .94 * y), .003) for x, y in ((-.24, -.12), (-.14, -.02), (-.02, -.05), (.08, .05))]; schild('x', stern(.08, .04), .035, 'rot', (.09, .16, .46), .005); schild('t', kreis(.07), .03, 'blatt2', (-.24, -.10, .50), .003)
def Y_feenkompass(): rund('G', [(0, .28), (.03, .32), (.09, .32), (.12, .28), (.10, .26)], M['gold']); rund('Z', [(.09, .27), (.105, .01)], M['creme']); platte('N', [(-.05, 0), (0, .22), (.05, 0)], .03, M['rot'], (0, 0, .13), u=(.8, -.6, 0), v=(.6, .8, 0), rundung=.004); platte('N', [(-.05, 0), (0, -.22), (.05, 0)], .03, M['blau'], (0, 0, .13), u=(.8, -.6, 0), v=(.6, .8, 0), rundung=.004); kugel('M', (0, 0, .15), .035, M['gold']); [kugel('s', (.30 * math.cos(a), .30 * math.sin(a), .11), .03, M['lila']) for a in (0, 1.57, 3.14, 4.71)]
def stiel(h=.72): rohr('St', [(-.22, -.12, .02), (-.06, -.02, h * .5), (.10, .08, h)], [.04, .035, .045], M['holz3'])
def Y_axt(): stiel(); schild('K', [(-.05, -.07), (.13, -.15), (.24, -.12), (.27, .02), (.24, .15), (.13, .17), (-.05, .08)], .07, 'silber', (.10, .04, .60), .02); schild('B', [(-.09, -.08), (.0, -.08), (.0, .09), (-.09, .09)], .10, 'rot', (.10, .04, .60), .01)
def Y_saege(): schild('B', [(-.36, .10), (.20, .10), (.20, -.10)] + [(.20 - k * .056, -.12 + (.045 if k % 2 else 0) + k * .012) for k in range(1, 10)] + [(-.36, .0)], .025, 'silber', (0, 0, .34), .003); platte('G', [(-.10, -.14), (.10, -.14), (.13, .12), (-.06, .14)], .07, M['holz2'], (.22, .20, .33), VORN['u'], VORN['v'], .03)
def Y_donnerpulver(): rund('F', [(0, .19), (.22, .24), (.44, .19), (.45, .02)], M['dunkelrot']); [rund('R', [(z, .215), (z + .05, .225)], M['gold']) for z in (.05, .34)]; rohr('L', [(0, 0, .45), (.05, .02, .56), (.14, .02, .60), (.2, 0, .68)], .018, M['creme']); schild('F', stern(.10, .04, 8), .05, 'gelb', (.2, -.02, .70), .005); schild('B', [(-.03, .12), (.07, .12), (.02, .03), (.08, .03), (-.05, -.13), (-.01, -.02), (-.07, -.02)], .03, 'gelb', (.165, -.165, .23), .004)
def Y_schaufel(): stiel(.76); rohr('Q', [(.02, .02, .80), (.18, .14, .80)], .04, M['rot']); schild('B', [(-.13, .14), (.13, .14), (.14, -.02), (.07, -.15), (0, -.19), (-.07, -.15), (-.14, -.02)], .05, 'silber', (-.20, -.14, .14), .02)
def Y_pfeilhoch(): schild('P', [(0, .34), (.28, .04), (.12, .04), (.12, -.30), (-.12, -.30), (-.12, .04), (-.28, .04)], .14, 'gruen', (0, 0, .38), .04)
def Y_silo(): rund('H', [(0, .22), (.35, .23), (.45, .21)], M['creme']); rund('D', [(.42, .28), (.47, .27), (.62, .12), (.70, .02)], M['weizen']); [rund('R', [(z, .235), (z + .04, .235)], M['gold']) for z in (.10, .28)]; schild('T', bogen(.14, .20), .03, 'holz2', (.16, -.16, .02), .01)
def kornspeicher():
    # Aehrenturm: runder Turm mit Strohdach wie eine Aehre, daneben ein kleiner Schuettturm
    rund('T', [(-.02, .58), (.05, .60), (.95, .52), (1.05, .54)], M['creme'], (-.12, .14)); [rund('Rf', [(z, r), (z + .06, r)], M['holz2'], (-.12, .14)) for z, r in ((.14, .60), (.80, .55))]
    rund('Da', [(.96, .72), (1.02, .74), (1.22, .55), (1.45, .30), (1.7, .10), (1.78, .02)], M['stroh'], (-.12, .14)); [[kugel('Ko', (-.12 + r * math.cos(a), .14 + r * math.sin(a), z), 1, M['weizen'], (.10, .10, .13)) for a in [k * 6.28 / n + z for k in range(n)]] for z, r, n in ((1.10, .64, 14), (1.30, .44, 10), (1.50, .25, 7), (1.68, .10, 4))]; rohr('Gr', [(-.12, .14, 1.75), (-.10, .10, 2.0), (-.02, .04, 2.12)], .02, M['blatt2'])
    rund('T2', [(-.02, .30), (.6, .30), (.66, .27)], M['holz3'], (.60, -.10)); rund('D2', [(.60, .38), (.66, .38), (.90, .16), (1.0, .02)], M['karotte'], (.60, -.10)); [rund('Rf', [(z, .305), (z + .04, .305)], M['gold'], (.60, -.10)) for z in (.12, .42)]; rohr('Ru', [(.42, 0, .80), (.25, .05, .95), (.1, .1, 1.0)], .07, M['silber'])
    tuer(-.12, -.44, .42, .58, 'holz2'); fenster(-.12, -.38, .70, 'l', .18, .2); kleinkram(('sack', -.68, -.46), ('sack', -.84, -.32), ('kiste', .28, -.72), ('busch', .82, .62), ('blume', .85, -.55), ('stein', -.4, -.80)); [kugel('kr', (.42 + U(-.12, .12), -.50 + U(-.1, .1), .02), .03, M['weizen']) for _ in range(9)]
WERKZEUG = 'eichenbrett messingnagel zauberseil lehmziegel kupferband moosmoertel grenzstein landkarte feenkompass axt saege donnerpulver schaufel'.split()

# ---------- Land, Lieferungen, Figuren, Mine, Deko, Angelsee ----------
def zaunteil(): [rohr('P', [(x, 0, -.02), (x, 0, .2), (x, 0, .40)], .042, M['holz2']) or kugel('K', (x, 0, .42), .052, M['holz3']) for x in (-.33, .0, .33)]; [rohr('L', [(-.52, -.03, z), (0, -.035, z + .012), (.52, -.03, z)], .026, M['holz3']) for z in (.15, .30)]
def tuempel(): rund('W', [(.0, .80), (.02, .84), (.025, .01)], M['blau'], (0, 0)); kugel('G', (-.15, -.1, .02), 1, M['hellblau'], (.45, .30, .012)); [kugel('St', (.82 * math.cos(a), .82 * math.sin(a), .03), 1, M['stein2' if k % 2 else 'stein'], (.14, .12, .09)) for k, a in enumerate([q * .39 for q in range(16)])]; [rohr('Sch', [(x, y, 0), (x + .02, y, .3), (x + .05, y, .5 + .05 * k)], .018, M['blatt']) or kugel('Ko', (x + .05, y, .52 + .05 * k), 1, M['brot'], (.03, .03, .08)) for k, (x, y) in enumerate(((-.6, .5), (-.5, .62), (-.68, .38), (.55, .58)))]; [kugel('Se', (x, y, .035), 1, M['blatt2'], (.14, .12, .012)) for x, y in ((.3, .1), (.1, -.35), (.45, -.2))]; kugel('Bl', (.3, .1, .07), .06, M['hellrosa'])
def verkauf(): [rohr('P', [(x, 0, -.02), (x, 0, .4), (x, 0, .78)], .045, M['holz2']) for x in (-.26, .26)]; schild('B', [(-.40, -.20), (.40, -.20), (.44, .0), (.40, .24), (-.40, .24), (-.44, 0)], .07, 'holz3', (0, 0, .58), .02); schild('K', [(-.32, -.14), (.32, -.14), (.32, .18), (-.32, .18)], .09, 'creme', (0, 0, .58), .01); schild('S', stern(.13, .06), .12, 'lila', (.0, 0, .60), .01); busch(-.3, -.1, .10); busch(.32, -.08, .08)
def wagen():    # Schneckenkarren: eine Riesenschnecke zieht die Lieferungen
    kugel('Fu', (.32, 0, .10), 1, M['creme'], (.44, .15, .11)); rohr('H', [(.62, 0, .12), (.74, 0, .28), (.80, 0, .42)], [.12, .11, .12], M['creme']); [rohr('Fk', [(.80, s * .05, .5), (.83, s * .08, .60), (.85, s * .09, .68)], .018, M['creme']) or kugel('Au', (.855, s * .09, .70), .04, M['schwarz']) for s in (-1, 1)]; kugel('Ba', (.90, -.05, .40), .025, M['hellrosa'])
    o = rund('Haus', [(-.15, .05), (-.13, .20), (0, .30), (.13, .20), (.15, .05)], M['lila'], (0, 0)); o.location = (.22, 0, .42); o.rotation_euler = (grad(90), 0, 0); [setattr(q := rund('Sp', [(-.155, r), (-.17, r + .02), (-.155, r + .045)], M['hellrosa']), 'location', (.22, 0, .42)) or setattr(q, 'rotation_euler', (grad(90), 0, 0)) for r in (.05, .13)]
    wuerfel((-.52, 0, .20), .34, .26, .06, 'holz2', 12); [wuerfel((x, y, .26), a, b, .16, 'holz3', 14) for x, y, a, b in ((-.52, -.24, .34, .03), (-.52, .24, .34, .03), (-.84, 0, .03, .26), (-.20, 0, .03, .26))]
    for x, y in ((-.70, -.30), (-.34, -.30), (-.70, .30), (-.34, .30)): platte('R', kreis(.15), .06, M['gold'], (x, y, .15), u=(1, 0, 0)); platte('R', kreis(.10), .08, M['holz'], (x, y, .15), u=(1, 0, 0))
    [kugel('O', (x, y, z), r, M[c]) for x, y, z, r, c in ((-.66, -.08, .42, .11, 'rot'), (-.46, -.10, .42, .12, 'gelb'), (-.56, .10, .44, .12, 'gruen'), (-.36, .08, .42, .11, 'karotte'))]; rohr('De', [(-.18, 0, .3), (0, 0, .25), (.1, 0, .2)], .03, M['holz'])
def schiff():
    rohr_ = [(-.95, 0), (-.80, .30), (-.3, .42), (.4, .40), (.85, .22), (1.15, 0), (.85, -.22), (.4, -.40), (-.3, -.42), (-.80, -.30)]
    o = platte('Ru', [(x * .86, y * .75) for x, y in rohr_], .30, M['holz2'], (0, 0, .12), u=(1, 0, 0), v=(0, 1, 0), rundung=.08); platte('Re', rohr_, .10, M['gold'], (0, 0, .30), u=(1, 0, 0), v=(0, 1, 0), rundung=.04); platte('De', [(x * .86, y * .82) for x, y in rohr_], .06, M['holz3'], (0, 0, .35), u=(1, 0, 0), v=(0, 1, 0), rundung=.01)
    rohr('M', [(.15, 0, .3), (.15, 0, 1.1), (.15, 0, 1.85)], .045, M['holz']); platte('Se', [(0, 0), (.62, .10), (.80, .55), (.45, 1.0), (.0, 1.2), (-.10, .6)], .03, M['blatt2'], (.17, 0, .62), u=(.75, -.66, 0), v=(0, 0, 1), rundung=.01); rohr('Ri', [(.17, 0, .64), (.40, -.22, 1.1), (.24, -.08, 1.78)], .02, M['blatt'])
    platte('Fa', [(0, 0), (.26, -.07), (0, -.16)], .02, M['rosa'], (.15, 0, 1.88), u=(.75, -.66, 0), rundung=.004); [wuerfel((x, y, .38), .12, .12, .2, 'brot2', 12) for x, y in ((-.35, -.12), (-.35, .16), (-.62, .02))]; [kugel('L', (x, y, .42), .06, M['gelb']) for x, y in ((1.02, 0), (-.88, 0))]
def steg(): [wuerfel((x * .25 - .87, 0, .14), .11, .42, .05, 'holz3' if x % 2 else 'holz2', 12) for x in range(8)]; [rohr('P', [(x, y, -.15), (x, y, .2), (x, y, .36)], .055, M['holz']) or kugel('K', (x, y, .37), .06, M['gold']) for x in (-.85, .0, .85) for y in (-.42, .42)]; rohr('S', [(-.85, -.42, .30), (-.42, -.42, .22), (0, -.42, .30), (.42, -.42, .22), (.85, -.42, .30)], .02, M['creme'])
def figur(haut, haar, kleid, art, deko):  # kleine Dorfbewohner, schauen nach rechts unten
    rund('K', [(.03, .15), (.06, .19), (.22, .15), (.36, .10), (.42, .08)], M[kleid]); [kugel('Fu', (.05, s * .07, .03), 1, M['holz'], (.075, .05, .04)) for s in (-1, 1)]; kugel('Ko', (.01, 0, .55), .155, M[haut]); [kugel('A', (.135, s * .055, .565), .020, M['schwarz']) for s in (-1, 1)]; [kugel('W', (.125, s * .095, .52), .024, M['hellrosa']) for s in (-1, 1)]; kugel('N', (.165, 0, .535), .02, M[haut])
    [rohr('Ar', [(.02, s * .10, .36), (.07, s * .17, .27), (.12, s * .14, .20)], .035, M[kleid]) or kugel('Ha', (.13, s * .14, .19), .035, M[haut]) for s in (-1, 1)]; kugel('Hr', (-.025, 0, .58), 1, M[haar], (.155, .165, .155)); rund('Gu', [(.24, .148), (.26, .155), (.29, .142)], M[deko])
    if art == 'strohhut': rund('H', [(.63, .27), (.65, .28), (.67, .14), (.76, .11), (.78, .01)], M['stroh']); rund('B', [(.665, .145), (.70, .14)], M[deko])
    elif art == 'zipfel': rund('H', [(.60, .17), (.66, .165), (.85, .08, -.02), (.98, .01, -.08)], M[deko]); kugel('P', (-.08, 0, .99), .035, M['weiss'])
    elif art == 'zopf': [rohr('Z', [(-.06, s * .13, .56), (-.05, s * .20, .44), (-.03, s * .18, .30)], [.05, .045, .02], M[haar]) or kugel('S', (-.04, s * .19, .36), .035, M[deko]) for s in (-1, 1)]
    elif art == 'dutt': kugel('D', (-.06, 0, .75), .08, M[haar]); [kugel('Bl', (.06, s * .08, .69), .03, M[deko]) for s in (-1, 0, 1)]
    elif art == 'kappe': rund('H', [(.60, .165), (.70, .14), (.745, .06), (.75, .01)], M[deko]); kugel('Sch', (.15, 0, .625), 1, M[deko], (.09, .11, .02))
    elif art == 'krone': rund('H', [(.67, .10), (.72, .11), (.73, .08)], M['gold']); [kugel('Z', (.10 * math.cos(a), .10 * math.sin(a), .75), .025, M['gold']) for a in [k * 1.05 for k in range(6)]]
    elif art == 'bart': kugel('Ba', (.10, 0, .46), 1, M[haar], (.08, .11, .10)); rund('H', [(.62, .18), (.64, .19), (.66, .12), (.74, .11), (.75, .01)], M[deko])
LEUTE = dict(besucher_1=('creme', 'brot', 'blau', 'strohhut', 'rot'), besucher_2=('brot2', 'schwarz', 'rosa', 'zopf', 'gelb'), besucher_3=('creme', 'silber', 'lila', 'dutt', 'hellrosa'), besucher_4=('brot', 'schwarz', 'gruen', 'kappe', 'karotte'), besucher_5=('creme', 'karotte', 'tuerkis', 'zipfel', 'rot'), besucher_6=('brot2', 'weiss', 'holz2', 'bart', 'blau'), botin=('creme', 'brot2', 'karotte', 'kappe', 'lila'), fischer=('brot2', 'silber', 'hellblau', 'bart', 'gelb'), marlene=('creme', 'schoko', 'gruen', 'krone', 'gold'))
def botenbaum():   # Baumhaus der Botin
    rund('S', [(-.02, .20), (.10, .15), (.6, .12), (.8, .14)], M['stamm']); [rohr('W', [(0, 0, .1), (.16 * math.cos(a), .16 * math.sin(a), .04), (.30 * math.cos(a), .30 * math.sin(a), -.02)], [.08, .05, .02], M['stamm']) for a in (-.4, 1.7, 3.7)]; rund('Pl', [(.62, .40), (.68, .42), (.70, .38)], M['holz2']); koerper('H', [(.70, .27, .25, 7), (1.02, .28, .26, 7)], M['karotte']); rund('D', [(1.0, .44), (1.05, .45), (1.22, .24), (1.42, .02)], M['blatt2']); platte('T', bogen(.18, .24), .06, M['holz2'], (0, -.255, .70), u=(1, 0, 0)); platte('F', kreis(.07), .06, M['gelb'], (.27, .02, .88), u=(0, 1, 0)); [rohr('L', [(.10 + .02 * s, -.42, 0), (.06 + .02 * s, -.36, .7)], .018, M['holz3']) for s in (-3, 3)]; [rohr('Sp', [(.03, -.41 + i * .011, .10 + i * .12), (.15, -.41 + i * .011, .10 + i * .12)], .015, M['holz3']) for i in range(5)]; kugel('G', (-.30, -.2, .78), .05, M['gold'])
def marktstand():
    [rohr('P', [(x, y, -.02), (x, y, .5), (x, y, h)], .045, M['holz2']) for x, y, h in ((-.70, -.35, 1.0), (.70, -.35, 1.0), (-.70, .50, 1.3), (.70, .50, 1.3))]; wuerfel((0, -.25, 0), .68, .22, .42, 'holz2', 12); wuerfel((0, -.25, .42), .74, .28, .05, 'holz3', 12)
    for i in range(9): platte('Tu', [(-.092, 0), (.092, 0), (.095, 1.16), (-.095, 1.16)], .045, M['rosa' if i % 2 == 0 else 'weiss'], (-.72 + i * .18, -.55, .98), u=(1, 0, 0), v=(0, .95, .32), rundung=.012); kugel('Bo', (-.72 + i * .18, -.56, .95), 1, M['rosa' if i % 2 == 0 else 'weiss'], (.09, .03, .07))
    [wuerfel((x, -.28, .47), .16, .16, .10, 'brot2', 12) for x in (-.45, 0, .45)]; [kugel('O', (x + a, -.28 + b, .60), .06, M[c]) for x, c in ((-.45, 'rot'), (0, 'gelb'), (.45, 'gruen')) for a, b in ((-.07, -.05), (.07, -.05), (-.07, .07), (.07, .07), (0, 0))]; wuerfel((0, .62, 0), .7, .05, .5, 'holz', 12); kleinkram(('kiste', -.85, -.72), ('fass', .88, -.66), ('sack', .72, -.80), ('blume', -.5, -.85), ('busch', .85, .75)); schild('Mz', kreis(.15), .06, 'gold', (0, .58, 1.55), .02); rohr('St', [(0, .58, 1.3), (0, .58, 1.45)], .03, M['holz2'])
def mine():
    [kugel('F', o, 1, M[c], s) for o, s, c in (((-.10, .35, .45), (.90, .70, .85), 'stein'), ((.55, .10, .30), (.50, .55, .50), 'stein2'), ((-.65, -.05, .25), (.42, .48, .45), 'stein2'), ((.15, .50, 1.05), (.45, .4, .45), 'stein2'), ((-.35, .55, .9), (.45, .4, .5), 'stein'))]; platte('E', bogen(.66, .70), .5, M['schwarz'], (-.05, -.42, 0), u=(1, 0, 0), rundung=.02); [rohr('B', [(x, -.70, -.02), (x, -.70, .4), (x * .97, -.70, .74)], .06, M['holz2']) for x in (-.42, .32)]; rohr('Q', [(-.52, -.70, .76), (-.05, -.70, .80), (.42, -.70, .76)], .07, M['holz2'])
    [rohr('Gl', [(x, -.55, .02), (x + .0, -.98, .02)], .02, M['silber']) for x in (-.20, .10)]; [wuerfel((-.05, -.58 - i * .13, -.01), .22, .03, .03, 'holz', 12) for i in range(4)]; koerper('Lo', [(.06, .15, .10, 6), (.24, .20, .14, 6)], M['grau'], (-.05, -.82)); [kugel('Er', (-.05 + a, -.82 + b, .26), .06, M[c]) for a, b, c in ((-.08, 0, 'karotte'), (.08, .02, 'silber'), (0, -.05, 'gelb'))]
    for x, y, z, c in ((.62, -.38, .30, 'lila'), (.75, -.30, .22, 'hellblau'), (-.80, -.40, .28, 'hellblau'), (.2, .2, 1.45, 'lila')): o = koerper('Kr', [(0, .04, .04, 2), (.10, .07, .07, 2), (.26, .003, .003, 2)], M[c], (0, 0), n=6); o.location = (x, y, z); o.rotation_euler = (.3, .3, 0)
    kugel('La', (.42, -.76, .62), .06, M['gelb']); kleinkram(('busch', -.9, .6), ('stein', .55, -.85), ('fass', -.75, -.66))
def schmelze():
    koerper('Of', [(-.02, .62, .58, 5), (.5, .58, .54, 5), (.9, .40, .38, 4), (1.3, .24, .24, 3), (1.55, .22, .22, 3), (1.6, .26, .26, 3)], M['stein'], (0, .10)); [koerper('Rf', [(z, r, r * .95, 5), (z + .07, r, r * .95, 5)], M['karotte'], (0, .10)) for z, r in ((.45, .61), (1.42, .25))]; platte('OR', bogen(.46, .44), .06, M['karotte'], (0, -.49, .10), u=(1, 0, 0)); platte('OL', bogen(.34, .36), .08, M['schwarz'], (0, -.50, .12), u=(1, 0, 0)); [rund('Fl', [(.13, .06), (.20, .08), (.40, .01)], M[c], (x, -.55), 20) for x, c in ((-.07, 'karotte'), (.07, 'gelb'))]
    kugel('Ba', (.74, -.10, .34), 1, M['dunkelrot'], (.20, .16, .22)); rohr('Ro', [(.7, -.1, .3), (.58, -.1, .25)], .05, M['silber']); [koerper('Bar', [(.0 + j * .09, .13, .06, 9), (.08 + j * .09, .10, .045, 9)], M[c], (-.72 + i * .16 - j * .06, -.62)) for j, i, c in ((0, 0, 'karotte'), (0, 1, 'silber'), (1, 1, 'gelb'))]; kleinkram(('fass', .74, -.62), ('stein', .3, -.85), ('busch', -.85, .6), ('busch', .85, .7))
def goldschmied():
    rund('K', [(-.02, .70), (.06, .72), (.5, .72), (.62, .74), (.70, .70)], M['creme'], (0, .08)); [rund('R', [(z, .735), (z + .06, .735)], M['gold'], (0, .08)) for z in (.08, .58)]; o = koerper('Dia', [(.66, .30, .30, 2), (1.05, .74, .74, 2), (1.35, .50, .50, 2), (1.36, .01, .01, 2)], M['hellblau'], (0, .08), n=8)
    for q in o.data.polygons: q.use_smooth = False
    [kugel('E', (.72 * math.cos(a), .08 + .72 * math.sin(a), .36), .06, M[c]) for a, c in ((-2.2, 'rot'), (-1.0, 'gruen'), (-.75, 'lila'), (-2.6, 'blau'), (.4, 'rot'))]; tuer(0, -.64, .38, .48, 'lila', 'gold'); fenster(.71, .08, .20, 'r', .24, .26); kleinkram(('blume', -.72, -.62), ('busch', .82, .68), ('stein', .4, -.86), ('busch', -.85, .55)); rund('Ri', [(0, .10), (.03, .13), (.06, .10)], M['gold'], (.74, -.58))
def truhe(): koerper('T', [(0, .28, .19, 8), (.22, .30, .21, 8)], M['holz2']); o = rund('D', [(-.30, .01), (-.299, .20), (.299, .20), (.30, .01)], M['holz3']); o.location = (0, 0, .22); o.rotation_euler = (0, grad(90), 0); [platte('B', [(-.04, 0), (.04, 0), (.04, .24), (-.04, .24)], .44, M['gold'], (x, 0, 0), u=(1, 0, 0), rundung=.01) for x in (-.2, .2)]; platte('S', kreis(.07), .06, M['gold'], (0, -.21, .22), u=(1, 0, 0)); [kugel('g', (x, y, .43), .035, M['gelb']) for x, y in ((-.1, 0), (.12, -.05))]
# Deko (1 Feld oder 2 x 2)
def pflaster(f, art): 
    random.seed(4)
    if art == 'holz': [wuerfel((-.42 + i * .168, 0, -.03), .075, .47, .05, f if i % 2 else 'holz2', 12) for i in range(6)]; return
    [koerper('St', [(-.03, .135, .135, 4), (.022, .13, .13, 4), (.034, .10, .10, 4)], M[f if (i + j) % 3 else 'stein2'], (-.33 + i * .33 + U(-.02, .02), -.33 + j * .33 + U(-.02, .02))) for i in range(3) for j in range(3)]
    if art == 'blume': [kugel('b', (x, y, .05), .035, M[c]) for x, y, c in ((-.17, -.17, 'rosa'), (.17, .16, 'gelb'), (-.16, .18, 'weiss'), (.18, -.18, 'lila'))]
def hecke(): koerper('H', [(-.02, .46, .20, 5), (.30, .47, .21, 5), (.38, .40, .15, 4)], M['blatt']); random.seed(9); [kugel('b', (U(-.42, .42), -.18 + U(-.02, .02), U(.05, .34)), .05, M['blatt2']) for _ in range(16)]; [kugel('bl', (x, -.20, z), .035, M[c]) for x, z, c in ((-.3, .22, 'hellrosa'), (0, .28, 'weiss'), (.28, .18, 'hellrosa'))]
def beet(farben): rund('E', [(-.02, .40), (.04, .41), (.05, .01)], M['erde2']); [kugel('St', (.42 * math.cos(a), .42 * math.sin(a), .03), 1, M['stein2'], (.08, .07, .06)) for a in [k * .42 for k in range(15)]]; random.seed(3); [(rohr('h', [(x, y, .03), (x, y, h)], .012, M['blatt']), kugel('b', (x, y, h + .02), 1, M[c], (.06, .06, .05)), blatt((x, y, .05), a, .14, .05, .05)) for a, x, y, h, c in [(k * 2.4, .09 * math.sqrt(k) * math.cos(k * 2.4), .09 * math.sqrt(k) * math.sin(k * 2.4), .20 + .02 * (k % 4), farben[k % len(farben)]) for k in range(15)]]
def laterne(): rund('F', [(-.02, .12), (.05, .10), (.08, .04)], M['stein']); rohr('P', [(0, 0, 0), (0, 0, .5), (0, 0, .85)], .035, M['schwarz']); rohr('A', [(0, 0, .82), (.10, -.08, .92), (.18, -.14, .84)], .022, M['schwarz']); rund('L', [(.62, .05), (.64, .08), (.76, .09), (.78, .05)], M['gelb'], (.18, -.14)); rund('D', [(.77, .11), (.80, .08), (.86, .01)], M['lila'], (.18, -.14))
def bank(): [wuerfel((0, y, .20), .38, .045, .035, 'holz3', 12) for y in (-.10, .0, .10)]; [wuerfel((0, .17, z), .38, .025, .07, 'holz3', 12) for z in (.32, .43)]; [rohr('B', [(x, -.10, 0), (x, -.09, .2)], .03, M['schwarz']) or rohr('L', [(x, .14, 0), (x, .15, .3), (x, .20, .54)], .03, M['schwarz']) for x in (-.3, .3)]; kugel('Ki', (-.18, .02, .30), 1, M['rosa'], (.11, .07, .09))
def vogelhaus(): rohr('P', [(0, 0, -.02), (0, 0, .4), (0, 0, .7)], .035, M['holz2']); wuerfel((0, 0, .66), .14, .13, .22, 'hellblau', 8); platte('D', [(-.22, .84), (0, 1.04), (.22, .84), (.22, .90), (0, 1.12), (-.22, .90)], .34, M['rot'], (0, 0, 0), u=(1, 0, 0), rundung=.01); platte('L', kreis(.05), .04, M['schwarz'], (0, -.13, .78), u=(1, 0, 0), rundung=.003); kugel('V', (.12, -.2, .74), .05, M['gelb']); kugel('Vk', (.15, -.23, .79), .035, M['gelb'])
def zwerg(): rund('K', [(0, .16), (.05, .18), (.2, .14), (.28, .08)], M['blau']); kugel('Ko', (.01, 0, .36), .11, M['creme']); kugel('Ba', (.07, -.02, .29), 1, M['weiss'], (.09, .11, .11)); rund('M', [(.40, .13), (.45, .12), (.62, .05), (.74, .005)], M['rot']); kugel('N', (.115, -.01, .37), .028, M['hellrosa']); rohr('A', [(.03, -.12, .22), (.13, -.18, .2)], .035, M['blau']); rohr('L', [(.14, -.19, 0), (.14, -.19, .42)], .016, M['holz2']); kugel('Li', (.14, -.19, .45), .05, M['gelb'])
def pilze(): [(rund('S', [(0, r * .5), (h * .6, r * .42), (h, r * .5)], M['creme'], (x, y)), rund('H', [(h * .9, r * 1.5), (h, r * 1.55), (h + r * .9, r * .9), (h + r * 1.2, .01)], M[c], (x, y)), [kugel('p', (x + r * 1.15 * math.cos(a), y + r * 1.15 * math.sin(a), h + r * .5), r * .2, M['weiss']) for a in (-2.4, -1.5, -.6, .3)]) for x, y, h, r, c in ((-.12, .08, .34, .14, 'rot'), (.17, -.05, .22, .10, 'lila'), (-.05, -.22, .14, .07, 'rot'))]
def torbogen(): [[rohr('P', [(x, y, -.02), (x, y, .8)], .035, M['weiss']) for y in (-.14, .14)] for x in (-.40, .40)]; [rohr('B', [(.40 * math.cos(a), y, .78 + .42 * math.sin(a)) for a in [k * .262 for k in range(13)]], .035, M['weiss']) for y in (-.14, .14)]; random.seed(8); [kugel('R', (.42 * math.cos(a) , U(-.18, .16), .80 + .44 * math.sin(a)), .06, M[random.choice(('blatt2', 'blatt', 'hellrosa', 'rosa'))]) for a in [k * .1 for k in range(32)]]; [kugel('R', (x + U(-.05, .05), U(-.18, .14), z), .055, M[random.choice(('blatt2', 'blatt', 'hellrosa'))]) for x in (-.4, .4) for z in (.1, .22, .34, .46, .58, .7)]
def brunnen():
    rund('B', [(-.02, .62), (.05, .64), (.30, .60), (.34, .64), (.38, .60), (.30, .52), (.26, .01)], M['stein2']); rund('W', [(.28, .53), (.31, .52), (.315, .01)], M['hellblau']); rund('S', [(.2, .12), (.6, .09), (.62, .30), (.70, .34), (.68, .28), (.66, .01)], M['stein2']); rund('W2', [(.66, .28), (.685, .01)], M['hellblau']); rund('S2', [(.66, .06), (.92, .05), (.94, .12), (.98, .10), (.99, .01)], M['stein2']); kugel('St', (0, 0, 1.05), .08, M['gold']); [rohr('Str', [(.10 * math.cos(a), .10 * math.sin(a), 1.0), (.24 * math.cos(a), .24 * math.sin(a), .98), (.36 * math.cos(a), .36 * math.sin(a), .72), (.44 * math.cos(a), .44 * math.sin(a), .36)], .018, M['hellblau']) for a in [k * .9 for k in range(7)]]; [kugel('Bl', (.72 * math.cos(a), .72 * math.sin(a), .05), .07, M[c]) for a, c in ((-2.2, 'rosa'), (-1.9, 'weiss'), (-1.0, 'gelb'), (-.7, 'lila'), (-.3, 'rosa'))]
def pavillon():
    rund('Bo', [(-.02, .80), (.06, .82), (.08, .78), (.085, .01)], M['holz3']); [rohr('P', [(.68 * math.cos(a), .68 * math.sin(a), .05), (.68 * math.cos(a), .68 * math.sin(a), .5), (.68 * math.cos(a), .68 * math.sin(a), .95)], .045, M['weiss']) for a in [k * math.pi / 3 + .5 for k in range(6)]]; rund('D', [(.92, .90), (.98, .92), (1.2, .62), (1.45, .25), (1.6, .05)], M['lila']); rund('R', [(.90, .91), (.95, .93), (.99, .90)], M['gold']); kugel('K', (0, 0, 1.64), .08, M['gold']); [rohr('G', [(.68 * math.cos(a), .68 * math.sin(a), .30), (.68 * math.cos(a + .52) * .98, .68 * math.sin(a + .52) * .98, .28), (.68 * math.cos(a + 1.047), .68 * math.sin(a + 1.047), .30)], .025, M['weiss']) for a in [k * math.pi / 3 + .5 for k in (0, 1, 2, 3, 5)]]; rund('Ti', [(.08, .05), (.30, .05), (.32, .22), (.34, .22), (.345, .01)], M['creme']); kugel('Va', (0, 0, .42), .07, M['rosa'])
def windrad(): rohr('P', [(0, 0, -.02), (0, 0, .5), (0, 0, .85)], .03, M['weiss']); [schild('F', [(0, 0), (.13, .04), (.30, .16), (.10, .16)], .03, c, (.02, -.02, .86), .005).__setattr__('rotation_euler', (0, 0, 0)) for c in ()]; m = (.03, -.03, .86); [platte('F', [(0, 0), (.14, .03), (.30, .15), (.10, .17)], .03, M[c], m, u=(.707 * math.cos(w) - .3 * math.sin(w), .707 * math.cos(w) + .3 * math.sin(w), .9 * math.sin(w)), v=(-.707 * math.sin(w) - .3 * math.cos(w), -.707 * math.sin(w) + .3 * math.cos(w), .9 * math.cos(w)), rundung=.004) for w, c in ((0, 'rosa'), (1.571, 'gelb'), (3.142, 'hellblau'), (4.712, 'gruen'))]; kugel('N', (.06, -.06, .86), .045, M['gold'])
def ballon(): wuerfel((0, 0, .02), .16, .16, .18, 'holz3', 6); [rohr('S', [(x, y, .2), (x * 1.5, y * 1.5, .62)], .012, M['holz']) for x in (-.13, .13) for y in (-.13, .13)]; rund('B', [(.55, .12), (.70, .30), (.95, .44), (1.20, .42), (1.40, .25), (1.47, .02)], M['hellrosa']); rund('R', [(.93, .445), (1.03, .452), (1.12, .445)], M['gelb']); [kugel('He', (.45 * math.cos(a), .45 * math.sin(a), 1.02), .05, M['rot']) for a in [k * .8 for k in range(8)]]
def schilf(): [rohr('H', [(x, y, 0), (x + .02, y, h * .6), (x + .05 * s, y, h)], .014, M['blatt']) or kugel('K', (x + .05 * s, y, h), 1, M['schoko'], (.028, .028, .08)) for x, y, h, s in ((-.2, 0, .5, 1), (-.08, .12, .62, -1), (.05, -.05, .55, 1), (.17, .08, .48, -1), (0, -.18, .40, 1))]; [rohr('G', [(x, y, 0), (x * 1.3, y * 1.3, .22), (x * 1.9, y * 1.9, .34)], .014, M['blatt2']) for x, y in ((-.15, -.1), (.15, -.1), (.1, .15), (-.1, .1), (0, -.2))]
def ruderboot(): u = [(-.62, 0), (-.5, .22), (0, .30), (.45, .22), (.70, 0), (.45, -.22), (0, -.30), (-.5, -.22)]; platte('R', u, .20, M['rot'], (0, 0, .10), u=(1, 0, 0), v=(0, 1, 0), rundung=.06); platte('I', [(x * .82, y * .74) for x, y in u], .05, M['holz3'], (0, 0, .19), u=(1, 0, 0), v=(0, 1, 0), rundung=.01); [wuerfel((x, 0, .20), .06, .20, .04, 'holz2', 12) for x in (-.22, .22)]; [rohr('Ru', [(0, s * .2, .26), (-.15, s * .5, .12)], .018, M['holz2']) for s in (-1, 1)]
def angelhuette():
    [rohr('P', [(x, y, -.15), (x, y, .2)], .06, M['holz']) for x in (-.6, .6) for y in (-.5, .5)]; wuerfel((0, 0, .16), .78, .66, .06, 'holz3', 12); koerper('H', [(.22, .50, .42, 9), (.72, .50, .42, 9)], M['hellblau'], (-.05, .10)); giebel(.50, .44, .76, .44, 'blau', (-.05, .10), .12); platte('T', bogen(.32, .42), .08, M['holz2'], (-.05, -.33, .22), u=(1, 0, 0)); platte('F', kreis(.11), .08, M['gelb'], (.46, .10, .48), u=(0, 1, 0)); schild('Fi', [(-.2, 0), (-.05, .09), (.12, .04), (.2, .10), (.2, -.10), (.12, -.04), (-.05, -.09)], .05, 'karotte', (-.05, -.42, 1.16), .01); [rohr('A', [(.5 + i * .08, -.5, .2), (.56 + i * .08, -.45, .9)], .014, M['holz2']) for i in range(2)]; rund('Ei', [(.22, .08), (.36, .11)], M['silber'], (-.55, -.5))
# Zeichen dazu
def Y_spitzhacke(): stiel(.74); rohr('K', [(-.20, .22, .52), (-.02, .16, .72), (.12, .06, .74), (.30, -.10, .66), (.42, -.24, .50)], [.01, .045, .06, .045, .01], M['silber'])
def erz(c): [kugel('S', o, 1, M['grau'], s) for o, s in (((-.10, .05, .18), (.26, .22, .20)), ((.18, -.04, .13), (.18, .17, .15)))]; [kugel('e', o, r, M[c]) for o, r in (((-.16, -.14, .24), .07), ((.02, -.12, .30), .055), ((.20, -.20, .18), .06), ((-.05, -.17, .12), .05), ((.10, .0, .32), .05), ((.32, -.10, .12), .04))]
def barren(c): [koerper('B', [(z, .30, .13, 10), (z + .14, .25, .09, 10)], M[c], (x, y)) for x, y, z in ((0, .16, 0), (0, -.16, 0), (0, 0, .15))]
Y_kupfererz = lambda: erz('karotte'); Y_silbererz = lambda: erz('weiss'); Y_golderz = lambda: erz('gelb'); Y_kupferbarren = lambda: barren('karotte'); Y_silberbarren = lambda: barren('silber'); Y_goldbarren = lambda: barren('gelb')
def Y_kohle(): [kugel('K', o, 1, M['schwarz'], s) for o, s in (((-.15, .05, .15), (.21, .18, .17)), ((.17, -.02, .13), (.17, .16, .15)), ((.0, .0, .32), (.15, .14, .12)))]; [kugel('g', o, .025, M['silber']) for o in ((-.2, -.12, .24), (.14, -.17, .2), (.02, -.12, .38))]
def edel(x, y, z, r, c):
    o = koerper('E', [(0, .01, .01, 2), (r, r, r, 2), (r * 1.5, r * .65, r * .65, 2), (r * 1.52, .01, .01, 2)], M[c], (0, 0), n=8); o.location = (x, y, z)
    for q in o.data.polygons: q.use_smooth = False
def Y_mondstein(): edel(0, 0, .04, .32, 'hellblau')
def ring_(r, d, m, z=.32): return rohr('R', [(.707 * r * math.cos(a) - .24 * r * math.sin(a), .707 * r * math.cos(a) + .24 * r * math.sin(a), z + .94 * r * math.sin(a)) for a in [k * .3142 for k in range(21)]], d, M[m])
def Y_ring(): ring_(.24, .045, 'karotte', .28); edel(-.0, -.0, .50, .13, 'rot')
def Y_armreif(): ring_(.30, .06, 'silber', .36); [kugel('s', (.707 * .30 * math.cos(a) - .24 * .3 * math.sin(a) - .03, .707 * .30 * math.cos(a) + .24 * .3 * math.sin(a) + -.05, .36 + .94 * .3 * math.sin(a)), .05, M['blau']) for a in (-2.4, -1.57, -.75)]
def Y_kette(): [kugel('P', (.707 * .28 * math.cos(a) - .1 * math.sin(a), .707 * .28 * math.cos(a) + .1 * math.sin(a), .45 + .34 * math.sin(a)), .045, M['gelb']) for a in [k * .33 - 4.2 for k in range(16)]]; edel(0, -.03, -.02, .13, 'gruen')
def Y_diadem(): rund('B', [(.0, .27), (.03, .29), (.10, .29), (.13, .27)], M['gelb']); [platte('Z', [(-.09, 0), (.09, 0), (0, h)], .03, M['gelb'], (.27 * math.cos(a), .27 * math.sin(a), .10), u=(-math.sin(a), math.cos(a), 0), rundung=.006) or kugel('k', (.27 * math.cos(a), .27 * math.sin(a), .12 + h), .035, M['hellblau']) for a, h in [(k * .785, .28 if k % 2 else .20) for k in range(8)]]; [kugel('e', (.29 * math.cos(a), .29 * math.sin(a), .065), .04, M[c]) for a, c in ((-1.57, 'rot'), (-.785, 'lila'), (0, 'rot'))]
def Y_spieluhr(): wuerfel((0, 0, 0), .26, .22, .20, 'lila', 9); wuerfel((0, 0, .19), .29, .25, .04, 'gelb', 9); kugel('M', (0, 0, .36), .11, M['silber']); [rohr('F', [(0, 0, .3), (s * .2, 0, .46), (s * .16, 0, .56)], .03, M['weiss']) for s in (-1, 1)]; rohr('K', [(.26, -.1, .1), (.38, -.1, .1), (.38, -.1, .2)], .02, M['gelb'])
def Y_pokal(): rund('P', [(0, .17), (.05, .18), (.08, .06), (.20, .05), (.26, .14), (.40, .24), (.62, .27), (.60, .22), (.3, .01)], M['gelb']); [rohr('H', [(s * .25, 0, .55), (s * .38, 0, .52), (s * .33, 0, .36), (s * .2, 0, .34)], .03, M['gelb']) for s in (-1, 1)]; schild('S', stern(.09, .04), .03, 'weiss', (.16, -.16, .47), .005)
def Y_zeitung(): [platte('Z', [(-.34, -.26), (.34, -.26), (.34, .26), (-.34, .26)], .04, M[c], (d, d * -1, .34 + d), VORN['u'], VORN['v'], .01) for d, c in ((-.03, 'papier'), (.01, 'creme'))]; [schild('B', [(-b, -.022), (b, -.022), (b, .022), (-b, .022)], .02, 'grau', (.707 * x - .24 * y + .04, .707 * x + .24 * y - .04, .35 + .94 * y), .002) for x, y, b in ((-.0, .19, .26), (.14, .08, .13), (.14, 0, .13), (.14, -.08, .13), (0, -.17, .26))]; schild('Bi', [(-.11, -.10), (.11, -.10), (.11, .10), (-.11, .10)], .03, 'hellblau', (.707 * -.15 + .04, .707 * -.15 - .04, .35), .004)
def Y_brief(): platte('B', [(-.34, -.22), (.34, -.22), (.34, .22), (-.34, .22)], .06, M['creme'], (0, 0, .34), VORN['u'], VORN['v'], .02); schild('K', [(-.33, .21), (.33, .21), (0, -.04)][::-1], .09, 'papier', (0, 0, .34), .01); schild('S', kreis(.07), .12, 'rot', (0, 0, .345), .01)
def Y_buch(): platte('U', [(-.27, -.34), (.27, -.34), (.27, .34), (-.27, .34)], .14, M['lila'], (0, 0, .38), VORN['u'], VORN['v'], .02); platte('S', [(-.24, -.32), (.29, -.32), (.29, .30), (-.24, .30)], .10, M['creme'], (0, 0, .38), VORN['u'], VORN['v'], .01); schild('St', stern(.14, .06), .17, 'gelb', (0, 0, .40), .01); schild('L', [(.10, -.45), (.17, -.38), (.17, .2), (.10, .2)], .15, 'rosa', (0, 0, .38), .003)
def Y_rolle(): [setattr(o := rund('R', [(-.34, .02), (-.33, .09), (.33, .09), (.34, .02)], M['papier']), 'location', (0, 0, z)) or setattr(o, 'rotation_euler', (0, grad(90), grad(45))) for z in (.10, .62)]; platte('P', [(-.28, -.27), (.28, -.27), (.28, .27), (-.28, .27)], .03, M['creme'], (0, 0, .36), VORN['u'], VORN['v'], .005); [schild('h', [(-.08, .0), (-.03, .05), (.09, .10), (-.03, -.05)][::-1], .05, 'gruen', (.707 * -.15 - .24 * y, .707 * -.15 + .24 * y, .36 + .94 * y), .003) or schild('l', [(-.12, -.02), (.12, -.02), (.12, .02), (-.12, .02)], .05, 'grau', (.707 * .10 - .24 * y, .707 * .10 + .24 * y, .36 + .94 * y), .002) for y in (.14, .0, -.14)]
def Y_zahnrad(): schild('Z', [((.32 if k % 4 < 2 else .24) * math.cos(k * .1963), (.32 if k % 4 < 2 else .24) * math.sin(k * .1963)) for k in range(32)], .12, 'silber', (0, 0, .36), .02); schild('M', kreis(.10), .15, 'lila', (0, 0, .36), .01)
def Y_note(): [kugel('K', (x * .707, x * .707, z), 1, M['lila'], (.12, .12, .10)) for x, z in ((-.22, .14), (.22, .22))]; [rohr('H', [(x * .707, x * .707, z), (x * .707, x * .707, z + .5)], .028, M['lila']) for x, z in ((-.10, .14), (.34, .22))]; schild('B', [(-.12, -.05), (.36, .05), (.36, .15), (-.12, .05)], .05, 'lila', (0, 0, .66), .01)
def Y_glocke(): rund('G', [(.10, .30), (.14, .29), (.30, .19), (.48, .15), (.58, .05), (.60, .01)], M['gelb']); kugel('K', (0, 0, .09), .07, M['gold']); ring_(.06, .02, 'gold', .65)
def Y_gluecksrad(): [schild('T', [(0, 0)] + [(.33 * math.cos(k * .785 + j * .1963), .33 * math.sin(k * .785 + j * .1963)) for j in range(5)], .08 + .001 * k, c, (0, 0, .40), .002) for k, c in enumerate(('rosa', 'gelb', 'hellblau', 'gruen', 'lila', 'weiss', 'karotte', 'tuerkis'))]; ring_(.34, .035, 'gold', .40); schild('N', kreis(.07), .14, 'gold', (0, 0, .40), .01); schild('Pf', [(-.06, .42), (.06, .42), (0, .28)][::-1], .14, 'rot', (0, 0, .40), .01)
Y_truhe = lambda: truhe()
def Y_schnecke(): kugel('F', (.02, 0, .08), 1, M['creme'], (.36, .13, .09)); rohr('H', [(.26, 0, .10), (.34, 0, .24), (.37, 0, .34)], [.09, .08, .09], M['creme']); [rohr('f', [(.37, s * .04, .4), (.40, s * .07, .52)], .015, M['creme']) or kugel('a', (.40, s * .07, .53), .032, M['schwarz']) for s in (-1, 1)]; o = rund('S', [(-.11, .05), (-.09, .20), (0, .26), (.09, .20), (.11, .05)], M['lila']); o.location = (-.05, 0, .34); o.rotation_euler = (grad(90), 0, 0); o = rund('Sp', [(-.12, .08), (-.135, .10), (-.12, .13)], M['hellrosa']); o.location = (-.05, 0, .34); o.rotation_euler = (grad(90), 0, 0)
def Y_schiff(): schild('R', [(-.34, .06), (.34, .06), (.22, -.14), (-.22, -.14)][::-1], .18, 'holz2', (0, 0, .22), .03); rohr('M', [(0, 0, .2), (0, 0, .78)], .025, M['holz']); schild('S', [(.03, -.18), (.30, -.12), (.22, .16), (.03, .28)], .03, 'blatt2', (0, 0, .50), .01); schild('S2', [(-.03, -.18), (-.03, .2), (-.24, -.14)], .03, 'creme', (0, 0, .50), .01)
def fisch(k, b, f, f2, muster=None):
    schild('S', [(-.18, 0), (-.38, .15), (-.34, 0), (-.38, -.15)][::-1], .06, f2, (0, 0, .36), .02); o = kugel('K', (.03, -.0, .36), 1, M[f], (.30 * k, .10, .16 * b)); o.rotation_euler = (0, 0, grad(45)); schild('Fl', [(-.10, .10 * b), (.02, .26 * b), (.12, .10 * b)][::-1], .05, f2, (0, 0, .36), .01); kugel('A', (.18 * k + .02, .18 * k - .12, .40), .035, M['weiss']); kugel('P', (.18 * k + .035, .18 * k - .14, .40), .02, M['schwarz'])
    if muster == 'streifen': [schild('St', [(x - .025, -.12 * b), (x + .025, -.12 * b), (x + .025, .12 * b), (x - .025, .12 * b)], .19, f2, (0, 0, .36), .01) for x in (-.10, .03)]
    if muster == 'punkte': [kugel('p', (.707 * x + .05, .707 * x - .09, .36 + z), .028, M[f2]) for x, z in ((-.12, .05), (0, -.04), (-.02, .07), (.10, -.05))]
    if muster == 'krone': [kugel('k', (.707 * x, .707 * x, .56), .035, M['gelb']) for x in (.06, .14, .22)]
FISCHE = dict(silberling=(1, .85, 'silber', 'hellblau'), moorbarsch=(1, 1.1, 'gruen', 'blatt', 'streifen'), sonnenkarpfen=(1, 1.25, 'karotte', 'gelb', 'punkte'), rosenforelle=(1.08, .8, 'hellrosa', 'rosa', 'punkte'), laternenwels=(1.1, .95, 'schoko', 'gelb'), mondaal=(1.2, .55, 'blau', 'hellblau', 'streifen'), sternrochen=(1, 1.4, 'lila', 'hellrosa', 'punkte'), kronenfisch=(1, 1.15, 'tuerkis', 'gelb', 'krone'))
def Y_angel(): rohr('A', [(-.30, -.30, .02), (0, 0, .42), (.22, .22, .78)], [.04, .028, .012], M['holz2']); rohr('S', [(.22, .22, .78), (.30, .10, .5), (.30, .06, .26)], .008, M['weiss']); kugel('Po', (.30, .06, .24), .055, M['rot']); kugel('Ro', (-.16, -.20, .22), .06, M['silber'])
def Y_koeder(): rund('D', [(0, .22), (.20, .24), (.21, .19)], M['silber']); random.seed(2); [rohr('W', [(x, y, .2), (x + .05, y - .03, .32), (x - .03, y, .40), (x + .04, y, .46)], .03, M['hellrosa']) for x, y in ((-.1, 0), (.06, -.08), (.05, .1))]
# Jahreszeiten: vier Preise zum Aufstellen und ihre Sammelzeichen, dazu zwei Fischgerichte
def maibaum(): rohr('P', [(0, 0, -.02), (0, 0, .9), (0, 0, 1.45)], .035, M['weiss']); ring_ = [(.24 * math.cos(a), .24 * math.sin(a), 1.18) for a in [k * .5236 for k in range(12)]]; [kugel('Bl', o, .062, M[('blatt2', 'hellrosa', 'blatt2', 'gelb')[i % 4]]) for i, o in enumerate(ring_)]; [rohr('B', [(.24 * math.cos(a), .24 * math.sin(a), 1.16), (.28 * math.cos(a + .2), .28 * math.sin(a + .2), .85), (.24 * math.cos(a + .5), .24 * math.sin(a + .5), .52)], .017, M[c]) for a, c in zip([k * 1.047 for k in range(6)], ('rot', 'gelb', 'hellblau', 'rosa', 'lila', 'karotte'))]; kugel('K', (0, 0, 1.49), .07, M['gold']); [kugel('F', (.2 * math.cos(a), .2 * math.sin(a), .03), .05, M[c]) for a, c in ((-1.4, 'rosa'), (-.6, 'gelb'), (.2, 'weiss'), (-2.3, 'lila'))]
def sonnenschirm(): rohr('P', [(-.05, .05, -.02), (-.05, .05, .5), (-.05, .05, 1.0)], .025, M['weiss']); [rund('S', [(.80 - i * .0, r1), (.80 + .001, r1), (1.0, .2 * r1 / .40), (1.04, .02)], M[c], (-.05, .05)) for i, (r1, c) in enumerate(((.40, 'karotte'),))]; [rohr('St', [(-.05 + .40 * math.cos(a), .05 + .40 * math.sin(a), .80), (-.05 + .21 * math.cos(a), .05 + .21 * math.sin(a), .99), (-.05, .05, 1.045)], .03, M['weiss']) for a in [k * .785 for k in range(8)]]; kugel('K', (-.05, .05, 1.07), .045, M['gelb']); wuerfel((.12, -.12, .0), .17, .30, .05, 'hellblau'); wuerfel((.12, -.12, .05), .17, .07, .01, 'weiss'); kugel('Ba', (.30, .20, .09), .09, M['rot'])
def vogelscheuche(): rohr('P', [(0, 0, -.02), (0, 0, .4), (0, 0, .9)], .03, M['holz2']); rohr('A', [(-.24, .24, .60), (0, 0, .62), (.24, -.24, .60)], .028, M['holz2']); rund('J', [(.30, .17), (.36, .18), (.62, .11), (.68, .05)], M['blau']); [rohr('Ae', [(0, 0, .62), (s * .10, -s * .10, .62), (s * .19, -s * .19, .58)], [.07, .065, .06], M['blau']) for s in (-1, 1)]; [rohr('H', [(s * .19, -s * .19, .58), (s * .25, -s * .25, .55), (s * .27, -s * .27, .47)], [.04, .03, .008], M['stroh']) for s in (-1, 1)]; kugel('Ko', (0, 0, .82), .125, M['stroh']); rund('Hu', [(.88, .20), (.90, .20), (.91, .11), (1.04, .08), (1.06, .01)], M['holz']); rund('Ba', [(.91, .115), (.945, .11)], M['rot']); [kugel('Au', (.10, y, .84), .018, M['schwarz']) for y in (-.05, .03)]; kugel('N', (.125, -.012, .80), .024, M['karotte']); [kugel('Kn', (.13, -.13 + .0, z), .018, M['gelb']) for z in (.42, .50)]; [rohr('St', [(0, 0, .32), (.10 * math.cos(a), .10 * math.sin(a), .22), (.15 * math.cos(a), .15 * math.sin(a), .12)], [.03, .024, .006], M['stroh']) for a in [k * .9 for k in range(7)]]; kugel('Ku', (.24, .16, .08), 1, M['karotte'], (.12, .12, .09)); rohr('Ks', [(.24, .16, .16), (.25, .16, .20)], .018, M['blatt'])
def schneemann(): kugel('U', (0, 0, .20), 1, M['weiss'], (.25, .25, .22)); kugel('Mi', (0, 0, .50), .175, M['weiss']); kugel('Ko', (0, 0, .75), .125, M['weiss']); rohr('N', [(.10, -.04, .75), (.17, -.07, .745), (.24, -.10, .73)], [.03, .02, .003], M['karotte']); [kugel('Au', (.105, y, .795), .017, M['schwarz']) for y in (-.06, .03)]; [kugel('Kn', (.135, -.11, z), .02, M['schwarz']) for z in (.42, .51, .58)]; rohr('Sch', [(.125 * math.cos(a), .125 * math.sin(a), .645) for a in [k * .5236 for k in range(13)]], .038, M['rot']); rohr('Se', [(.10, -.08, .64), (.15, -.13, .55), (.17, -.15, .45)], .034, M['rot']); rund('Hu', [(.85, .15), (.87, .15), (.875, .09), (1.02, .085), (1.03, .01)], M['lila']); [rohr('A', [(s * .10, -s * .10, .52), (s * .24, -s * .24, .60), (s * .33, -s * .33, .70)], .015, M['holz']) for s in (-1, 1)]
def Y_bluete(): [kugel('B', (.707 * .19 * math.cos(a), .707 * .19 * math.cos(a), .36 + .19 * math.sin(a)), 1, M['hellrosa'], (.115, .115, .125)) for a in [1.571 + k * 1.2566 for k in range(5)]]; kugel('M', (.07, -.07, .36), .085, M['gelb'])
def Y_sonne(): kugel('S', (0, 0, .36), .19, M['gelb']); [rohr('St', [(.707 * .21 * math.cos(a), .707 * .21 * math.cos(a), .36 + .21 * math.sin(a)), (.707 * .28 * math.cos(a), .707 * .28 * math.cos(a), .36 + .28 * math.sin(a)), (.707 * .35 * math.cos(a), .707 * .35 * math.cos(a), .36 + .35 * math.sin(a))], [.05, .035, .008], M['karotte']) for a in [k * .6283 for k in range(10)]]
def Y_blatt(): schild('B', [(.0, .36), (.07, .20), (.20, .26), (.17, .11), (.34, .08), (.22, -.04), (.27, -.16), (.09, -.12), (.0, -.20), (-.09, -.12), (-.27, -.16), (-.22, -.04), (-.34, .08), (-.17, .11), (-.20, .26), (-.07, .20)][::-1], .07, 'karotte', (0, 0, .34), .02); rohr('S', [(.05, -.05, .52), (.05, -.05, .3), (.03, -.03, .03)], .02, M['dunkelrot'])
def Y_schneestern(): [(rohr('A', [(.707 * -.3 * math.cos(a), .707 * -.3 * math.cos(a), .36 - .3 * math.sin(a)), (0, 0, .36), (.707 * .3 * math.cos(a), .707 * .3 * math.cos(a), .36 + .3 * math.sin(a))], .034, M['hellblau']), [kugel('K', (.707 * s * .3 * math.cos(a), .707 * s * .3 * math.cos(a), .36 + s * .3 * math.sin(a)), .055, M['weiss']) for s in (-1, 1)]) for a in (.524, 1.571, 2.618)]; kugel('M', (.03, -.03, .36), .08, M['weiss'])
def Z_grillfisch(): rund('T', [(0, .20), (.03, .33), (.05, .36), (.06, .30)], M['creme']); kugel('F', (-.02, -.02, .15), 1, M['brot'], (.17, .17, .09)); schild('Fl', [(-.24, .0), (-.38, .12), (-.36, -.12)], .05, 'holz3', (0, 0, .15), .01); [rohr('Gr', [(x - .06, x + .02, .215), (x, x - .06, .25), (x + .05, x - .15, .20)], .013, M['holz']) for x in (-.08, .0, .08)]; kugel('Zi', (.20, -.16, .09), 1, M['gelb'], (.07, .07, .035)); blatt((-.10, -.24, .08), -.4, .16, .04, .05, 'blatt2')
def Z_fischsuppe(): schale('hellrosa', ('weiss', 'karotte', 'weiss', 'blatt2'), 'hellblau'); kugel('F', (-.10, .10, .30), 1, M['silber'], (.09, .07, .10)); schild('Fl', [(-.02, .30), (-.16, .50), (-.05, .46), (.04, .54), (.08, .32)][::-1], .05, 'hellblau', (-.10, .10, .06), .01)
DEKO = dict(weg_stein=lambda: pflaster('stein', ''), weg_holz=lambda: pflaster('holz3', 'holz'), weg_blumen=lambda: pflaster('creme', 'blume'), hecke=hecke, beet_rosen=lambda: beet(('rot', 'hellrosa', 'rosa')), beet_tulpen=lambda: beet(('gelb', 'karotte', 'rot')), beet_veilchen=lambda: beet(('lila', 'hellblau', 'weiss')), laterne=laterne, bank=bank, vogelhaus=vogelhaus, zwerg=zwerg, pilze=pilze, torbogen=torbogen, windrad=windrad, ballon=ballon, maibaum=maibaum, sonnenschirm=sonnenschirm, vogelscheuche=vogelscheuche, schneemann=schneemann)
SYMBOL2 = 'bluete sonne blatt schneestern spitzhacke kupfererz silbererz golderz kohle mondstein kupferbarren silberbarren goldbarren ring armreif kette diadem spieluhr pokal zeitung brief buch rolle zahnrad note glocke gluecksrad truhe schnecke schiff angel koeder'.split()

WERK = dict(marktstand=marktstand, mine=mine, schmelze=schmelze, goldschmied=goldschmied, brunnen=brunnen, pavillon=pavillon, tuempel=tuempel, kornspeicher=kornspeicher, futterkueche=futterkueche, molkerei=molkerei, zuckermuehle=zuckermuehle, grill=grill, saftpresse=saftpresse, webstube=webstube, marmelade=marmelade, naeherei=naeherei, kerzen=kerzen, suppe=suppe, konditorei=konditorei, teestube=teestube, eis=eis_, schoko=schoko_)

GROSS = {1: ((512, 640), (256, 500)), 2: ((1024, 1024), (512, 790)), 3: ((1280, 1024), (640, 680))}
A = {'baustelle_2': (lambda: baustelle(2), 2, *GROSS[2]), 'baustelle_3': (lambda: baustelle(3), 3, *GROSS[3])}
def symbole(**d): A.update({n: (f, 1, (320, 448), (160, 340)) for n, f in d.items()})
symbole(s_splitter=s_splitter, s_laden=s_laden, s_hammer=s_hammer, s_drehen=s_drehen, s_haken=s_haken, s_kreuz=s_kreuz, s_schuppen=s_schuppen, s_geschenk=s_geschenk)
for n in PFLANZEN: A.update({f'{n}_{i + 1}': ((lambda n=n, i=i: pflanze(n, i)), 1, (512, 448), (256, 308)) for i in range(4)}); symbole(**{'s_' + n: g(globals()['Z_' + n], 300)})
for n in FRUCHT + GABE + WARE: symbole(**{'s_' + n: g(globals()['Z_' + n], 310)})
symbole(s_grillfisch=g(Z_grillfisch, 310), s_fischsuppe=g(Z_fischsuppe, 310))
for n in WERKZEUG + ['herz', 'pfeilhoch', 'silo'] + SYMBOL2: symbole(**{'s_' + n: g(globals()['Y_' + n], 400)})
for n, f in BAUM.items(): A.update({f'{n}_{i + 1}': ((lambda f=f, i=i: (neu(320), f(i))), 1, (512, 640), (256, 540)) for i in range(2)})
A.update({n: (g(f, 330), 1, (512, 640), (256, 540)) for n, f in dict(baum_tot=baum_tot, busch_tot=busch_tot).items()}); A['bienenstock'] = (bienenstock, 1, (512, 448), (256, 340))
A.update({n: (g(globals()[n], 340), 1, (384, 384), (192, 300)) for n in 'mondkuh schwein schaf ziege raupe katze hund mondhase fuchs einhorn'.split()})
A.update({'korb_' + n: (g(lambda f=f: koerbchen(f), 350), 1, (384, 320), (192, 220)) for n, f in dict(katze='hellrosa', hund='blau', mondhase='lila', fuchs='gruen', einhorn='hellblau').items()})
for n in STALL: A[n + '_hinten'] = ((lambda n=n: stall_hinten(n)), 3, *GROSS[3]); A[n + '_vorn'] = ((lambda n=n: stall_vorn(n)), 3, *GROSS[3])
A.update({n: (g(f, 360), 2, *GROSS[2]) for n, f in WERK.items()})
for n, f in FISCHE.items(): symbole(**{'s_' + n: g(lambda f=f: fisch(*f), 420)})
A.update({n: (g(f, 430), 1, (512, 640), (256, 540)) for n, f in dict(zaun=zaunteil, verkauf=verkauf, botenbaum=botenbaum, truhe=truhe, schilf=schilf, **DEKO).items()})
A.update({n: (g(lambda f=f: figur(*f), 440), 1, (384, 512), (192, 420)) for n, f in LEUTE.items()})
A.update({n: (g(f, 450), 1, (1024, 1024), (512, 700)) for n, f in dict(wagen=wagen, schiff=schiff, steg=steg, ruderboot=ruderboot, angelhuette=angelhuette).items()})
# Rueckseiten: dieselbe Figur, ein Viertel nach links gedreht, laeuft nach rechts oben
def gedreht(f):
    def h():
        import bpy
        from mathutils import Matrix
        f(); bpy.context.view_layer.update()
        for o in [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and not o.name.startswith(('Boden', 'boden', 'Wiese', 'Schatten'))]: o.matrix_world = Matrix.Rotation(math.pi / 2, 4, 'Z') @ o.matrix_world
    return h
A.update({n + '_h': (g(gedreht(lambda f=f: figur(*f)), 440), *A[n][1:]) for n, f in LEUTE.items() if n != 'marlene'}); A['wagen_h'] = (g(gedreht(wagen), 450), *A['wagen'][1:])

if __name__ == '__main__':
    ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else A):
        fn, fl, bild, mitte = A[n]; fn(); rendern(ziel / f'{n}.png', fl, fl, bild, mitte, 40 if n.startswith('s_') else 56); (ziel / f'{n}_raute.png').unlink(); print('FERTIG', n)
