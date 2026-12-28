"""Eigene 3D-Platzhalter fuer alles, was noch nicht gemalt ist. Aufruf: platzhalter.py <ordner> [name,name,...]
Jedes Bild bekommt eine .json mit Anker (Mitte der Grundflaeche) wie bei den Rohmodellen."""
import math, random, sys
from pathlib import Path
import bpy
from rohmodell import leeren, farbe, koerper, rendern
from formen import rund, platte, rohr, kugel, bogen
grad = math.radians
F = dict(stein=(.55, .48, .50), putz=(.86, .72, .54), holz=(.33, .14, .05), holz2=(.55, .30, .14), dach=(.30, .07, .48), rosa=(.72, .12, .30), gold=(.80, .43, .07), creme=(.93, .84, .70),
         blatt=(.16, .42, .07), blatt2=(.30, .56, .10), weizen=(.88, .56, .10), stroh=(.80, .60, .24), karotte=(.90, .28, .04), erde=(.20, .09, .04), erde2=(.27, .13, .06), weiss=(.90, .86, .82), rot=(.72, .06, .06),
         schwarz=(.03, .02, .03), sack=(.60, .36, .17), brot=(.72, .36, .10), brot2=(.86, .54, .22), papier=(.92, .82, .62), blau=(.20, .45, .80), stamm=(.36, .18, .09), ei=(.92, .80, .74), silber=(.62, .64, .70))
M = {}
def neu(saat=1):
    leeren(); random.seed(saat); M.clear()
    for k, v in F.items(): M[k] = farbe(k, v)
kreis = lambda r, m=40: [(r * math.cos(2 * math.pi * i / m), r * math.sin(2 * math.pi * i / m)) for i in range(m)]
U = random.uniform

# ---------- Feld und Pflanzen (1 x 1) ----------
def feld():
    neu(); n = 72; v = []; f = []
    for j in range(n + 1):
        for i in range(n + 1):
            a, b = i / n * 2 - 1, j / n * 2 - 1
            r = max(abs(a), abs(b)); x, y = a * .485, b * .485
            rand = max(0, 1 - ((r - .80) / .20) ** 2) if r > .80 else 1
            z = rand * (.045 + .022 * math.cos(y * 2 * math.pi * 4.1)) + (.004 * math.sin(31 * a + 17 * b) if r < .97 else 0)
            v.append((x + (.012 * math.sin(9 * b + 2) if r > .9 else 0), y + (.012 * math.sin(8 * a) if r > .9 else 0), z))
    for j in range(n):
        for i in range(n): q = j * (n + 1) + i; f.append((q, q + 1, q + n + 2, q + n + 1))
    me = bpy.data.meshes.new('Erde'); me.from_pydata(v, [], f); me.materials.append(M['erde2'])
    for p in me.polygons: p.use_smooth = True
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('Erde', me))
    for _ in range(26): kugel('Krume', (U(-.44, .44), U(-.44, .44), .05), U(.008, .02), M['erde'])
def halm(x, y, h, neig, mat, d=.010, z0=.03):
    a = U(0, 6.28); return [(x + neig * t * t * math.cos(a), y + neig * t * t * math.sin(a), z0 + h * t) for t in (0, .35, .7, 1)], a
def pflanzplatz(n=4, streu=.02):
    s = .84 / n
    return [(-.42 + s * (i + .5) + U(-streu, streu), -.42 + s * (j + .5) + U(-streu, streu)) for j in range(n) for i in range(n)]
def weizen(st):
    neu(3 + st)
    h = (.05, .20, .36, .42)[st]
    for x, y in pflanzplatz(4):
        for _ in range((2, 4, 4, 4)[st]):
            p, a = halm(x + U(-.045, .045), y + U(-.045, .045), h * U(.85, 1.12), (.02, .04, .05, .09)[st], None)
            rohr('Halm', p, [.011, .010, .008, .005], M['stroh' if st == 3 else ('blatt2' if st < 2 else 'blatt2')])
            if st >= 2:
                e = p[-1]
                for k in range(5): kugel('Korn', (e[0] + .012 * math.cos(k * 2.4), e[1] + .012 * math.sin(k * 2.4), e[2] + .024 * k - .03), 1, M['weizen' if st == 3 else 'blatt2'], (.017, .017, .024))
def karotte(st):
    neu(9 + st)
    h = (.05, .13, .21, .25)[st]
    for x, y in pflanzplatz(3, .025):
        if st == 3: rund('Ruebe', [(-.01, .050), (.05, .052), (.085, .042), (.10, .015)], M['karotte'], (x, y), 32)
        for i in range((3, 5, 7, 8)[st]):
            a = i * 2.4 + U(-.3, .3); w = (.03, .07, .12, .13)[st] * U(.8, 1.1); z = .09 if st == 3 else .03
            p = [(x + w * t ** 1.4 * math.cos(a), y + w * t ** 1.4 * math.sin(a), z + h * U(.9, 1.05) * (t - .25 * t * t * t)) for t in (0, .4, .75, 1)]
            rohr('Kraut', p, [.012, .011, .010, .006], M['blatt'])
            if st: 
                for t in (1, 2, 3): kugel('Fieder', p[t], 1, M['blatt2' if i % 2 else 'blatt'], (.026, .026, .016))

# ---------- Gebaeude und Umgebung ----------
def busch(x, y, r): kugel('Busch', (x, y, r * .5), r, M['blatt'], (1, 1, .85)); kugel('Busch', (x + r * .5, y - r * .5, r * .3), r * .62, M['blatt2'], (1, 1, .85))
def speicher():
    neu(5); x0, y0 = -.02, .06
    koerper('Haus', [(-.02, .62, .56, 5), (.45, .66, .60, 5), (.92, .63, .57, 5)], M['rosa'], (x0, y0))
    for sx in (-1, 1): rohr('Pfosten', [(x0 + sx * .60, y0 - .58, -.02), (x0 + sx * .63, y0 - .61, .45), (x0 + sx * .60, y0 - .58, .95)], .045, M['creme'])
    # rundes Tonnendach, Bogen zeigt nach links vorn
    b = [(.80 * math.cos(grad(a)) * (1 + .05 * math.cos(grad(4 * a))), .84 + .78 * math.sin(grad(a)) ** .9) for a in range(0, 181, 5)]
    i = [(x * .88, .84 + (z - .84) * .88) for x, z in b]
    platte('Dach', b + i[::-1], 1.36, M['dach'], (x0, y0, 0), u=(1, 0, 0), rundung=.03)
    platte('Dachkante', [(x * 1.03, z + .015) for x, z in b] + [(x * .97, z - .015) for x, z in i[::-1]], .08, M['gold'], (x0, y0 - .67, 0), u=(1, 0, 0), rundung=.03)
    platte('Giebel', i + [(-.6, .7), (.6, .7)], 1.14, M['rosa'], (x0, y0, 0), u=(1, 0, 0), rundung=0)
    platte('Torrahmen', bogen(.74, .82), .07, M['creme'], (x0, y0 - .60, 0), u=(1, 0, 0)); platte('Tor', bogen(.62, .75), .07, M['holz2'], (x0, y0 - .625, 0), u=(1, 0, 0))
    for s in (-1, 1): platte('Kreuz', [(-.42 * s, .06), (-.36 * s, .02), (.30 * s, .60), (.24 * s, .64)][::s], .04, M['creme'], (x0, y0 - .665, 0), u=(1, 0, 0), rundung=.01)
    platte('Lukenrahmen', kreis(.17), .07, M['creme'], (x0, y0 - .60, 1.16), u=(1, 0, 0)); platte('Luke', kreis(.12), .08, M['holz'], (x0, y0 - .61, 1.16), u=(1, 0, 0))
    for x, y in ((.78, -.42), (.80, -.12)): rund('Fass', [(-.01, .115), (.12, .14), (.25, .115)], M['holz2'], (x, y)); rund('Reif', [(.05, .132), (.08, .137)], M['gold'], (x, y)); rund('Reif', [(.17, .137), (.20, .132)], M['gold'], (x, y))
    koerper('Kiste', [(-.01, .12, .12, 9), (.22, .12, .12, 9)], M['holz2'], (-.72, -.62)); [kugel('Apfel', (-.72 + a, -.62 + b, .24), .05, M['rot']) for a, b in ((-.05, .03), (.05, .04), (0, -.05))]
    busch(.86, .62, .11); busch(-.84, .36, .11)
def tafel():
    neu(6)
    for x in (-.32, .32): rohr('Pfosten', [(x, 0, -.02), (x * 1.02, 0, .5), (x, 0, 1.02)], .042, M['holz'])
    platte('Brett', [(-.42, .30), (.42, .30), (.42, .92), (-.42, .92)], .06, M['holz2'], (0, 0, 0), rundung=.03)
    d = [(-.54, .90), (0, 1.16), (.54, .90), (.54, .97), (0, 1.25), (-.54, .97)]
    platte('Daechlein', d, .26, M['dach'], (0, 0, 0), rundung=.025); kugel('Knauf', (0, -.02, 1.27), .05, M['gold'])
    for x, z, w, c in ((-.25, .72, .05, 'papier'), (.03, .74, -.06, 'creme'), (.28, .70, .04, 'papier'), (-.20, .44, -.05, 'creme'), (.12, .45, .06, 'papier')):
        platte('Zettel', [(-.10, -.12), (.10, -.12), (.10, .12), (-.10, .12)], .014, M[c], (x, -.042, z), u=(1, 0, w), v=(-w, 0, 1), rundung=.006); kugel('Nagel', (x, -.056, z + .10), .018, M['rot'])
    busch(-.40, -.10, .09); busch(.40, -.06, .08)
def zaun(p, q, n):
    for i in range(n + 1):
        t = i / n; x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t
        rohr('Zaunpfahl', [(x, y, -.02), (x, y, .16), (x, y, .33)], .035, M['holz2']); kugel('Kappe', (x, y, .345), .042, M['creme'])
    for z in (.13, .25): rohr('Latte', [(*p, z), ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z + .012), (*q, z)], .022, M['holz2'])
def gehege_hinten():
    neu(7); a = 1.36
    zaun((-a, a), (a, a), 7); zaun((-a, -a), (-a, a), 7)
    hx, hy = -.62, .70
    for sx in (-1, 1):
        for sy in (-1, 1): rohr('Bein', [(hx + sx * .34, hy + sy * .30, -.02), (hx + sx * .34, hy + sy * .30, .1), (hx + sx * .34, hy + sy * .30, .22)], .035, M['holz'])
    koerper('Haeuschen', [(.18, .42, .38, 5), (.45, .45, .41, 5), (.70, .42, .38, 5)], M['creme'], (hx, hy))
    b = [(-.60, .62), (-.30, .98), (0, 1.16), (.30, .98), (.60, .62)]; platte('Dach', b + [(x * .86, z - .10) for x, z in b[::-1]], .98, M['rosa'], (hx, hy, 0), u=(1, 0, 0), rundung=.035)
    platte('Kante', [(x * 1.03, z + .015) for x, z in b] + [(x * .84, z - .11) for x, z in b[::-1]], .07, M['gold'], (hx, hy - .48, 0), u=(1, 0, 0), rundung=.025)
    platte('Giebel', [(-.40, .60), (.40, .60), (.28, .86), (0, 1.02), (-.28, .86)], .74, M['creme'], (hx, hy, 0), u=(1, 0, 0), rundung=.01)
    platte('Lochrahmen', bogen(.34, .40), .06, M['holz2'], (hx, hy - .40, .22), u=(1, 0, 0)); platte('Loch', bogen(.24, .33), .07, M['schwarz'], (hx, hy - .41, .22), u=(1, 0, 0))
    platte('Rampe', [(-.12, 0), (.12, 0), (.12, .46), (-.12, .46)], .035, M['holz2'], (hx, hy - .78, .0), v=(0, .85, .48), rundung=.01)
    koerper('Trog', [(-.01, .30, .11, 6), (.13, .33, .13, 6)], M['holz'], (.55, .92)); koerper('Futter', [(.10, .29, .10, 6), (.145, .27, .085, 5)], M['stroh'], (.55, .92))
    for _ in range(46): x, y = U(-1.1, 1.1), U(-1.1, 1.1); w = U(0, 3); rohr('Halm', [(x, y, .008), (x + .05 * math.cos(w), y + .05 * math.sin(w), .014), (x + .10 * math.cos(w), y + .10 * math.sin(w), .008)], .008, M['stroh'])
def gehege_vorn():
    neu(7); a = 1.36; zaun((a, -a), (a, a), 7)
    zaun((-a, -a), (a, -a), 7)
def huhn(ei=False):
    neu(8)
    kugel('Koerper', (0, 0, .26), 1, M['weiss'], (.21, .155, .165)); kugel('Brust', (.10, 0, .29), 1, M['weiss'], (.14, .13, .15))
    rund('Hals', [(.30, .10), (.42, .075), (.50, .07)], M['weiss'], (.15, 0)); kugel('Kopf', (.165, 0, .53), .092, M['weiss'])
    for i, (x, z) in enumerate(((.21, .615), (.165, .635), (.12, .615))): kugel('Kamm', (x, 0, z), .032, M['rot'])
    kugel('Lappen', (.245, 0, .465), 1, M['rot'], (.022, .022, .036)); 
    o = kugel('Schnabel', (.262, 0, .525), 1, M['gold'], (.05, .026, .022))
    for s in (-1, 1): kugel('Auge', (.215, s * .068, .555), .017, M['schwarz']); kugel('Fluegel', (-.03, s * .14, .29), 1, M['ei'], (.13, .035, .09))
    for i, w in enumerate((-.35, 0, .35)): kugel('Schwanz', (-.21, w * .12, .38 + .03 * (i == 1)), 1, M['ei'], (.05, .035, .11))
    for s in (-1, 1): rohr('Bein', [(.02, s * .055, .14), (.02, s * .055, .06), (.03, s * .055, .01)], .014, M['gold']); rohr('Zeh', [(-.02, s * .055, .008), (.03, s * .055, .010), (.08, s * .055, .008)], .012, M['gold'])
def baum(art):
    neu(20 + art); rund('Stamm', [(-.02, .13), (.06, .085), (.35, .065), (.75, .06)], M['stamm'])
    for w in (20, 140, 255): rohr('Wurzel', [(0, 0, .10), (.10 * math.cos(grad(w)), .10 * math.sin(grad(w)), .04), (.21 * math.cos(grad(w)), .21 * math.sin(grad(w)), -.02)], [.05, .04, .02], M['stamm'])
    m1, m2 = (('blatt', 'blatt2'), ('blatt2', 'blatt'), ('rosa', 'rosa'))[art]
    for x, y, z, r in ((0, 0, 1.12, .36), (.22, -.12, .92, .26), (-.24, -.06, .94, .27), (.02, .22, .95, .27), (-.02, -.26, .90, .23), (.12, .10, 1.36, .22), (-.12, -.08, 1.33, .20)): kugel('Laub', (x, y, z), r, M[m1 if r > .24 else m2], (1, 1, .88))
    if art == 1: [kugel('Apfel', (x, y, z), .045, M['rot']) for x, y, z in ((.30, -.32, .92), (.02, -.44, 1.02), (.38, -.12, 1.10), (-.24, -.30, 1.12), (.10, -.30, 1.32))]
def busch_gross():
    neu(31); [kugel('B', (x, y, z), r, M[m], (1, 1, .85)) for x, y, z, r, m in ((0, 0, .17, .24, 'blatt'), (.20, -.08, .11, .16, 'blatt2'), (-.20, -.02, .12, .17, 'blatt'), (0, -.20, .09, .14, 'blatt2'))]
    [kugel('Beere', (x, y, z), .026, M['rosa']) for x, y, z in ((.05, -.22, .25), (-.12, -.18, .26), (.22, -.20, .20), (-.24, -.14, .20), (.12, -.08, .37), (-.05, -.10, .36), (.02, -.33, .14))]
def fels():
    neu(32); [kugel('S', (x, y, z), 1, M['stein'], s) for x, y, z, s in ((0, .02, .10, (.26, .20, .18)), (.22, -.10, .05, (.15, .13, .11)), (-.20, -.12, .04, (.12, .11, .08)))]; busch(-.28, .02, .08)

# ---------- Symbole (freigestellt, gleiche Kamera) ----------
def s_weizen():
    neu(41)
    for k, w in enumerate((-.32, -.12, .10, .30)):
        p = [(w * .25 * t + w * .9 * t * t, 0, .05 + .78 * t) for t in (0, .35, .7, 1)]; rohr('Halm', p, .016, M['stroh'])
        for i in range(5):
            for s in (-1, 1): kugel('Korn', (p[-1][0] + s * .038 + w * .06 * i, -.02 * (k % 2), p[-1][2] - .10 + .062 * i), 1, M['weizen'], (.036, .036, .052))
        kugel('Korn', (p[-1][0] + w * .32, 0, p[-1][2] + .24), 1, M['weizen'], (.032, .032, .055))
    rund('Band', [(.22, .085), (.25, .095), (.31, .095), (.34, .085)], M['rosa'])
def s_karotte():
    neu(42)
    for x, w in ((-.16, -.14), (.14, .12)):
        rund('R', [(.02, .015, w * -.5), (.12, .065, w * -.3), (.32, .115, 0), (.48, .135, w * .3), (.56, .10, w * .4), (.58, .02, w * .4)], M['karotte'], (x, 0))
        for a in (-.5, -.2, .1, .4): rohr('K', [(x + w * .4, 0, .56), (x + w * .4 + a * .15, -.02, .70), (x + w * .4 + a * .42, -.03, .86)], [.026, .030, .012], M['blatt2' if a > 0 else 'blatt'])
def sack_(mat, herz='rosa'): rund('Sack', [(0, .24), (.08, .29), (.28, .30), (.46, .24), (.55, .13), (.59, .12), (.66, .19), (.68, .17)], M['sack']); rund('Band', [(.555, .13), (.57, .145), (.59, .13)], M[herz])
def s_mehl():
    neu(43); sack_('sack'); rund('Mehl', [(.655, .17), (.70, .15), (.76, .07), (.775, .01)], M['weiss']); [kugel('M', (x, y, .02), .05, M['weiss'], (1, 1, .5)) for x, y in ((.12, -.36), (.26, -.30), (.02, -.40))]
def s_futter():
    neu(44); rund('Eimer', [(0, .22), (.04, .23), (.36, .30), (.40, .31), (.41, .27)], M['blau']); rund('Rand', [(.36, .305), (.39, .325), (.42, .31)], M['gold'])
    [kugel('K', (.22 * math.sqrt(U(0, 1)) * math.cos(a), .22 * math.sqrt(U(0, 1)) * math.sin(a), .42 + U(0, .05)), .045, M[c]) for a in [i * .7 for i in range(36)] for c in [random.choice(('weizen', 'karotte', 'stroh'))]]
def s_ei():
    neu(45); rund('Ei', [(0, .06), (.03, .15), (.16, .245), (.30, .245), (.46, .17), (.56, .07), (.585, .01)], farbe('eischale', (.80, .42, .26))); [kugel('P', (.24 * math.cos(a), .24 * math.sin(a), z), 1, M['gold'], (.03, .03, .03)) for a, z in ((-1.3, .24), (-.4, .32), (-.8, .12), (-.85, .44))]
def s_brot():
    neu(46); k = farbe('kruste', (.50, .19, .04))
    for i, x in enumerate((-.33, -.17, 0, .17, .33)): kugel('L', (x, 0, .19), 1, k, (.17, .25 - abs(x) * .22, .22 - abs(x) * .16))
    for x in (-.25, -.085, .085, .25): rohr('S', [(x - .05, .15 - abs(x) * .2, .30 - abs(x) * .16), (x, 0, .405 - abs(x) * .22), (x + .05, -.16 + abs(x) * .2, .29 - abs(x) * .16)], [.018, .040, .018], M['brot2'])
def s_kuchen():
    neu(47); rund('T', [(0, .36), (.03, .38), (.05, .36)], M['creme']); rund('K', [(.05, .28), (.30, .29)], M['brot']); rund('G', [(.27, .30), (.31, .315), (.36, .29), (.38, .20)], M['weiss'])
    for i in range(6): a = i * math.pi / 3; x, y = .20 * math.cos(a), .20 * math.sin(a); rund('R', [(.37, .012), (.41, .035), (.46, .04), (.475, .01)], M['karotte'], (x, y), 24); kugel('B', (x, y, .49), .028, M['blatt2'])
def s_muenze():
    neu(48); u, v = (1, 1, 0), (-.3, .3, 1); o = (0, 0, .30); platte('M', kreis(.30, 64), .09, M['gold'], o, u, v, .03); platte('I', kreis(.22, 64), .105, M['weizen'], o, u, v, .01)
    platte('B', [((.13 if i % 2 else .065) * math.sin(i * math.pi / 5), (.13 if i % 2 else .065) * math.cos(i * math.pi / 5)) for i in range(10)][::-1], .125, M['gold'], o, u, v, .008)
def s_stern():
    neu(49); platte('S', [((.17 if i % 2 else .36) * math.sin(i * math.pi / 5), (.17 if i % 2 else .36) * math.cos(i * math.pi / 5)) for i in range(10)][::-1], .16, M['blau'], (0, 0, .34), (1, 1, 0), (0, 0, 1), .05)
def s_sichel():
    neu(50); rohr('G', [(.24, .24, .0), (.17, .17, .14), (.10, .10, .28)], [.045, .055, .045], M['holz2'])
    p = [(.10 + .05 * 0, .10, .28)] + [(-.02 + .30 * math.cos(grad(a)) * .7, -.02 + .30 * math.cos(grad(a)) * .7, .52 + .30 * math.sin(grad(a))) for a in range(-50, 200, 25)]
    rohr('K', p, [.03, .045, .055, .06, .06, .06, .055, .05, .04, .03, .012][:len(p)], M['silber'])

A = {  # name: (funktion, felder, bildgroesse, anker)
  'feld': (feld, 1, (512, 320), (256, 180)),
  **{f'weizen_{i+1}': ((lambda i=i: weizen(i)), 1, (512, 448), (256, 308)) for i in range(4)}, **{f'karotte_{i+1}': ((lambda i=i: karotte(i)), 1, (512, 448), (256, 308)) for i in range(4)},
  'speicher': (speicher, 2, (1024, 1024), (512, 790)), 'tafel': (tafel, 1, (512, 640), (256, 500)), 'gehege_hinten': (gehege_hinten, 3, (1280, 1024), (640, 680)), 'gehege_vorn': (gehege_vorn, 3, (1280, 1024), (640, 680)),
  'huhn': (huhn, 1, (320, 320), (160, 240)), 'baum_1': (lambda: baum(0), 1, (512, 640), (256, 540)), 'baum_2': (lambda: baum(1), 1, (512, 640), (256, 540)), 'baum_3': (lambda: baum(2), 1, (512, 640), (256, 540)),
  'busch': (busch_gross, 1, (384, 320), (192, 220)), 'fels': (fels, 1, (384, 320), (192, 220)),
  **{n: (f, 1, (320, 448), (160, 340)) for n, f in dict(s_weizen=s_weizen, s_karotte=s_karotte, s_mehl=s_mehl, s_futter=s_futter, s_ei=s_ei, s_brot=s_brot, s_kuchen=s_kuchen, s_muenze=s_muenze, s_stern=s_stern, s_sichel=s_sichel).items()}}
ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else A):
    fn, fl, bild, mitte = A[n]; fn(); rendern(ziel / f'{n}.png', fl, fl, bild, mitte, 96); (ziel / f'{n}_raute.png').unlink()
    print('FERTIG', n)
