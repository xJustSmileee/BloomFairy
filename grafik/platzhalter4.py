"""Platzhalter fuer Lindenwinkel zum Hinfahren: Hasenkutsche, zwei Laeden, vier Stammgaeste, Haltestelle, Wohnhaeuser, Zeichen. Aufruf wie platzhalter2.py: platzhalter4.py <ordner> [name,name,...]"""
import math, sys
from pathlib import Path
import platzhalter2 as p2
from platzhalter2 import *
from platzhalter3 import S, K, F as FL_, P
from rohmodell import koerper, rendern
from formen import rund, platte, rohr, kugel, bogen
M = p2.M; g = p2.g; pi = math.pi
KAMERA = (1, 0, 0)
# ---------- Kutsche: zwei Riesenhasen ziehen eine runde Nusskutsche. Vorn ist +x ----------
def hase(x, y, f, f2):
    kugel('Bo', (x, y, .24), 1, M[f], (.27, .16, .19)); kugel('Br', (x + .16, y, .30), 1, M[f2], (.14, .12, .15)); kugel('Ko', (x + .30, y, .50), 1, M[f], (.15, .13, .14)); kugel('Sn', (x + .42, y, .47), 1, M[f2], (.06, .07, .05)); kugel('Na', (x + .475, y, .49), .022, M['hellrosa']); kugel('Sw', (x - .28, y, .30), .075, M['weiss'])
    for s in (-1, 1): rohr('Oh', [(x + .27, y + s * .06, .58), (x + .20, y + s * .09, .78), (x + .12, y + s * .11, .96)], [.045, .055, .02], M[f]); rohr('Oi', [(x + .30, y + s * .06, .62), (x + .235, y + s * .09, .78), (x + .17, y + s * .11, .90)], [.018, .026, .01], M['hellrosa']); kugel('Au', (x + .405, y + s * .075, .54), .022, M['schwarz']); kugel('Vf', (x + .22, y + s * .08, .05), 1, M[f2], (.10, .05, .055)); kugel('Hf', (x - .12, y + s * .13, .07), 1, M[f], (.16, .06, .08))
    rund('Ge', [(.33, .165), (.37, .172), (.41, .16)], M['rot'], (x + .18, y)); kugel('Gl', (x + .35, y, .335), .035, M['gold'])
def rad(x, y, r):
    platte('R', kreis(r), .06, M['gold'], (x, y, r), u=(1, 0, 0)); platte('R', kreis(r * .78), .07, M['holz3'], (x, y, r), u=(1, 0, 0)); [platte('Sp', [(-.012, 0), (.012, 0), (.012, r * .8), (-.012, r * .8)], .09, M['gold'], (x, y, r), u=(math.cos(a), 0, math.sin(a)), v=(-math.sin(a), 0, math.cos(a)), rundung=.003) for a in [k * pi / 3 for k in range(6)]]; kugel('N', (x, y + (-.05 if y < 0 else .05), r), .04, M['rosa'])
def wagenkasten(schief=0):
    rund('Ka', [(.20, .18), (.26, .36), (.42, .46), (.62, .46), (.78, .43)], M['rosa'], (-.55, 0)); rund('Le', [(.40, .465), (.44, .47)], M['gold'], (-.55, 0)); [rohr('Pf', [(-.55 + .38 * math.cos(a), .38 * math.sin(a), .74), (-.55 + .38 * math.cos(a), .38 * math.sin(a), .95), (-.55 + .36 * math.cos(a), .36 * math.sin(a), 1.12)], .028, M['creme']) for a in [k * pi / 4 + .39 for k in range(8)]]
    rund('In', [(.74, .40), (.76, .39), (.765, .01)], M['holz2'], (-.55, 0)); rund('Da', [(1.08, .50), (1.14, .52), (1.28, .42), (1.42, .22), (1.48, .03)], M['lila'], (-.55, 0)); [kugel('Tr', (-.55 + .51 * math.cos(a), .51 * math.sin(a), 1.09), .05, M['gelb' if k % 2 else 'weiss']) for k, a in enumerate([q * .449 for q in range(14)])]; kugel('Kn', (-.55, 0, 1.52), .06, M['gold'])
    platte('Tu', bogen(.26, .40), .06, M['creme'], (-.55, -.455, .30), u=(1, 0, 0)); platte('Hz', [(.08 * 1.05 * math.sin(a) ** 3, .08 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 15) for a in [k * 6.283 / 24 for k in range(24)]], .08, M['rot'], (-.55, -.46, .50), u=(1, 0, 0), rundung=.01)
def kutsche():
    wagenkasten(); [rad(x, y, r) for x, r in ((-.86, .24), (-.22, .19)) for y in (-.44, .44)]; wuerfel((.02, 0, .30), .14, .26, .06, 'holz3', 10); [rohr('De', [(-.05, y, .30), (.35, y, .32), (.80, y, .34)], .022, M['holz2']) for y in (-.03, .03)]
    [kugel('La', (-.10, s * .36, .92), .06, M['gelb']) for s in (-1, 1)]; hase(.72, .24, 'brot', 'creme'); hase(.78, -.24, 'weiss', 'creme')
def kutsche_kaputt():   # Schief im Gras, ein Rad liegt daneben, Winden wachsen hoch
    import bpy
    from mathutils import Matrix
    wagenkasten(); [rad(x, y, r) for x, y, r in ((-.86, -.44, .24), (-.86, .44, .24), (-.22, .44, .19))]; bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and not o.name.startswith(('Boden', 'boden', 'Wiese', 'Schatten'))]: o.matrix_world = Matrix.Translation((.45, .05, -.05)) @ Matrix.Rotation(grad(8), 4, 'Y') @ Matrix.Rotation(grad(5), 4, 'X') @ o.matrix_world
    o = rund('RL', [(.02, .19), (.07, .19)], M['gold'], (.62, -.52)); rund('RL', [(.05, .15), (.08, .15)], M['holz3'], (.62, -.52)); [rohr('Wi', [(-.55 + a, -.42, .0), (-.45 + a, -.50, .3), (-.52 + a, -.44, .62)], .018, M['blatt']) for a in (0, .62)]; [kugel('Bl', (x, -.52, z), .045, M[c]) for x, z, c in ((-.48, .30, 'hellblau'), (-.52, .58, 'weiss'), (.16, .34, 'hellblau'), (.10, .55, 'weiss'))]; busch(-.75, .35, .16); busch(.55, .40, .14); busch(-.62, -.55, .10); wuerfel((.95, -.05, .0), .30, .05, .05, 'holz2', 12); kugel('Vo', (-.08, 0, 1.45), 1, M['hellblau'], (.09, .07, .07)); kugel('Vk', (.0, -.03, 1.52), .05, M['hellblau']); rohr('Vs', [(.04, -.03, 1.52), (.07, -.035, 1.52), (.09, -.04, 1.515)], .012, M['karotte'])
# ---------- Laeden: Haus in Form der Ware, davor zwei Tischchen ----------
def tisch(x, y, f):
    rohr('Ti', [(x, y, 0), (x, y, .12), (x, y, .24)], .03, M['holz2']); rund('Tp', [(.23, .20), (.27, .21), (.28, .19)], M[f], (x, y)); rund('Ts', [(.28, .05), (.33, .065), (.34, .05)], M['weiss'], (x + .04, y)); kugel('Ke', (x - .08, y - .04, .30), 1, M['brot2'], (.05, .05, .025))
def teehaus():
    koerper('H', [(-.02, .72, .62, 7), (.66, .75, .65, 7)], M['putz'], (-.06, .16)); koerper('So', [(-.02, .75, .65, 7), (.10, .75, .65, 7)], M['stein2'], (-.06, .16)); [platte('Ba', [(-.03, .1), (.03, .1), (.03, .66), (-.03, .66)], .04, M['holz2'], (x, -.485, 0), u=(1, 0, 0), rundung=.01) for x in (-.72, -.30, .22, .60)]
    rund('Kn', [(.60, .86), (.68, .90), (.86, .82), (1.06, .60), (1.18, .40), (1.20, .36)], M['tuerkis'], (-.06, .16)); rund('Kb', [(.72, .885), (.80, .855)], M['creme'], (-.06, .16)); rund('De', [(1.17, .42), (1.22, .44), (1.32, .30), (1.40, .08)], M['gold'], (-.06, .16)); kugel('Dk', (-.06, .16, 1.46), .08, M['rosa'])
    rohr('Tu', [(.62, .16, .82), (.92, .16, .92), (1.02, .16, 1.16), (1.12, .16, 1.24)], [.16, .12, .09, .075], M['tuerkis']); rohr('He', [(-.72, .16, 1.0), (-1.10, .16, 1.06), (-1.12, .16, .74), (-.86, .16, .70)], .06, M['gold']); [kugel('Da', (1.16 + i * .05, .16, 1.38 + i * .14), .06 + i * .025, M['weiss']) for i in range(3)]
    tuer(-.04, -.49, .38, .54, 'gruen'); fenster(-.50, -.49, .22, 'l', .22, .28); fenster(.42, -.49, .22, 'l', .20, .28); fenster(.69, .16, .22, 'r'); [kugel('Bl', (.86 * math.cos(a) - .06, .16 + .86 * math.sin(a), .72), .055, M['hellrosa' if k % 2 else 'weiss']) for k, a in enumerate([-2.4, -2.1, -1.8, -1.35, -1.05, -.75, -.4, -.05])]
    tisch(-.55, -.86, 'rosa'); tisch(.62, -.80, 'hellblau'); kleinkram(('busch', -.95, -.40), ('blume', .92, -.45), ('stein', .05, -.95))
def bluetenstube():
    koerper('H', [(-.02, .62, .58, 6), (.62, .65, .61, 6)], M['creme'], (0, .16)); koerper('So', [(-.02, .65, .61, 6), (.10, .65, .61, 6)], M['stein2'], (0, .16))
    for i, (r, n, z, f) in enumerate(((.80, 11, .62, 'lila'), (.60, 9, .84, 'hellrosa'), (.38, 7, 1.04, 'lila'))): [setattr(kugel('B', (r * math.cos(a), .16 + r * math.sin(a), z), 1, M[f], (.26 - i * .03, .17, .07)), 'rotation_euler', (0, grad(24 + i * 10), a)) for a in [k * 2 * pi / n + i * .3 for k in range(n)]]
    rund('In', [(.58, .66), (.80, .60), (1.02, .36), (1.12, .10)], M['lila'], (0, .16)); rund('Mi', [(1.04, .22), (1.14, .24), (1.24, .16), (1.28, .02)], M['gelb'], (0, .16)); [kugel('Sa', (.16 * math.cos(a), .16 + .16 * math.sin(a), 1.25), .03, M['karotte']) for a in [k * .7 for k in range(9)]]
    tuer(-.12, -.45, .38, .52, 'blau'); fenster(.36, -.45, .20, 'l', .24, .28); fenster(.62, .16, .20, 'r'); [(rund('E', [(0, .09), (.16, .12), (.17, .09)], M[c], (x, y)), [kugel('b', (x + .07 * math.cos(a), y + .07 * math.sin(a), .25), .05, M[b]) for a in (0, 1.6, 3.1, 4.7)]) for x, y, c, b in ((.56, -.70, 'holz2', 'gelb'), (.80, -.54, 'silber', 'lila'), (.36, -.84, 'holz3', 'hellblau'), (-.60, -.64, 'silber', 'rosa'), (-.80, -.48, 'holz2', 'weiss'))]
    wuerfel((-.80, .30, 0), .08, .30, .24, 'holz3', 9); kleinkram(('busch', .86, .55), ('stein', -.2, -.92))
def haltestelle():
    [rohr('P', [(x, y, -.02), (x, y, .5), (x, y, h)], .045, M['holz2']) for x, y, h in ((-.60, -.22, .92), (.60, -.22, .92), (-.60, .34, 1.1), (.60, .34, 1.1))]; platte('Wa', [(-.62, 0), (.62, 0), (.62, .86), (-.62, .86)], .05, M['holz3'], (0, .34, .06), u=(1, 0, 0)); platte('Da', [(-.80, 0), (.80, 0), (.72, .82), (-.72, .82)], .09, M['blatt2'], (0, -.44, .90), u=(1, 0, 0), v=(0, .94, .30)); [kugel('Mo', (-.7 + i * .2, -.44, .90), 1, M['blatt'], (.12, .05, .05)) for i in range(8)]; [kugel('Bl', (x, y, z), .04, M[c]) for x, y, z, c in ((-.4, -.1, 1.07, 'weiss'), (.1, .1, 1.13, 'hellrosa'), (.5, -.2, 1.04, 'gelb'))]
    wuerfel((0, .16, .24), .48, .14, .05, 'holz2', 12); [wuerfel((x, .16, 0), .04, .10, .24, 'holz', 12) for x in (-.38, .38)]; kugel('Ki', (-.25, .14, .33), 1, M['rosa'], (.13, .08, .07)); wuerfel((.30, .14, .29), .13, .08, .16, 'brot', 8); rohr('Gr', [(.24, .14, .45), (.30, .14, .50), (.36, .14, .45)], .012, M['gold'])
    rohr('Sc', [(.86, -.30, -.02), (.86, -.30, .5), (.86, -.30, 1.0)], .035, M['holz2']); schild('Si', kreis(.19), .06, 'creme', (.86, -.30, 1.05), .02); [schild('Oh', [(a - .03, 0), (a + .03, 0), (a * 1.4 + .015, .15), (a * 1.4 - .015, .15)], .10, 'brot', (.86, -.30, 1.03), .01) for a in (-.05, .05)]; schild('Ko', kreis(.075), .11, 'brot', (.86, -.30, 1.0), .02)
# ---------- drei Wohnhaeuser am Rand ----------
def haus(f, dach, art):
    def bau():
        koerper('H', [(-.02, .52, .56, 7), (.60, .54, .58, 7)], M[f], (0, .10)); koerper('So', [(-.02, .54, .58, 7), (.09, .54, .58, 7)], M['stein2'], (0, .10)); giebel(.54, .58, .64, .58, dach, (0, .10)); tuer(-.12, -.49, .34, .50, 'holz2'); fenster(.28, -.49, .22, 'l', .20, .26); fenster(.55, .10, .24, 'r'); fenster(0, -.52, .74, 'l', .18, .22); schornstein(.28, .40, .8, .52); kleinkram(*art)
    return bau
# ---------- Stammgaeste ----------
def nuri(): figur('brot', 'schwarz', 'karotte', 'kappe', 'gruen'); [kugel('Hs', (.07, s * .075, .035), 1, M['rosa'], (.10, .065, .05)) or kugel('Pu', (.15, s * .075, .06), .028, M['weiss']) for s in (-1, 1)]; wuerfel((-.02, .27, .0), .12, .08, .18, 'brot2', 8); rund('Ba', [(.485, .08)], M['schwarz']) if 0 else None; kugel('Sb', (.145, 0, .50), 1, M['schwarz'], (.02, .06, .015))
def juna(): figur('creme', 'karotte', 'hellblau', 'kappe', 'rot'); wuerfel((.03, -.19, .14), .10, .05, .16, 'holz2', 8); [wuerfel((x, -.20, .28), .03, .035, .08, c, 14) for x, c in ((-.02, 'weiss'), (.04, 'creme'), (.09, 'weiss'))]; rohr('Gu', [(.05, -.17, .30), (.09, -.02, .36), (.02, .12, .40)], .015, M['holz']); rohr('Zo', [(-.14, 0, .55), (-.22, .02, .46), (-.24, .03, .34)], [.05, .05, .02], M['karotte'])
def zwirbel(): figur('creme', 'silber', 'lila', '', 'gold'); rund('Zy', [(.64, .20), (.66, .21), (.67, .13), (.90, .14), (.91, .01)], M['schwarz']); rund('Zb', [(.68, .137), (.73, .137)], M['rosa']); [rohr('Sch', [(.16, 0, .50), (.19, s * .10, .48), (.16, s * .20, .52), (.13, s * .24, .60), (.15, s * .20, .64)], [.04, .045, .035, .022, .012], M['silber']) for s in (-1, 1)]
def morgentau(): figur('brot2', 'schoko', 'gruen', 'dutt', 'gelb'); [rohr('Br', [(.155 + .0, s * .055 + .035 * math.cos(a), .565 + .035 * math.sin(a)) for a in [k * .5236 for k in range(13)]], .007, M['gold']) for s in (-1, 1)]; rund('Gl', [(.16, .045), (.20, .055), (.29, .055), (.31, .04)], M['glas'], (.20, -.16)); rund('Gd', [(.30, .045), (.33, .045)], M['holz3'], (.20, -.16)); kugel('Tr', (.25, -.17, .23), .03, M['blau']); kugel('Tu', (-.03, 0, .36), 1, M['tuerkis'], (.13, .16, .05))
GAESTE = dict(besucher_7=nuri, besucher_8=juna, besucher_9=zwirbel, besucher_10=morgentau)
# ---------- Zeichen ----------
def ansehen(): FL_(stern(.34, .19), .12, 'gold', .38, .04); FL_(stern(.24, .13), .16, 'gelb', .38, .03); [K(0, .38 + .0, .12, 1, 'rosa', (.09, .09, .05))]; [K(.10 * math.cos(a), .38 + .10 * math.sin(a), .11, 1, 'hellrosa', (.06, .06, .035)) for a in [k * 1.2566 + pi / 2 for k in range(5)]]; K(0, .38, .16, .045, 'gold')
def kutschenzeichen(): K(0, .34, 0, 1, 'brot', (.22, .20, .22)); [S('O', [(a, .48), (a * 1.5, .66), (a * 1.7, .84)], [.055, .065, .025], 'brot') or S('I', [(a * 1.1, .54, .06), (a * 1.5, .67, .07), (a * 1.65, .78, .05)], [.02, .03, .012], 'hellrosa') for a in (-.09, .09)]; K(0, .28, .17, 1, 'creme', (.11, .08, .08)); K(0, .32, .24, .028, 'hellrosa'); [K(a, .39, .19, .028, 'schwarz') for a in (-.08, .08)]; S('H', [(-.17, .15, .10), (0, .11, .2), (.17, .15, .10)], .04, 'rot'); K(0, .09, .24, .045, 'gold')
def gaestebuch(): FL_([(-.27, -.32), (.27, -.32), (.27, .32), (-.27, .32)], .16, 'lila', .38, .03); FL_([(-.23, -.29), (.29, -.29), (.29, .29), (-.23, .29)], .12, 'papier', .38, .01); FL_([(-.27, -.32), (.23, -.32), (.23, .32), (-.27, .32)], .20, 'rosa', .38, .03); FL_([(-.27, -.32), (-.20, -.32), (-.20, .32), (-.27, .32)], .22, 'gold', .38, .01); FL_([(.10 * 1.05 * math.sin(a) ** 3, .10 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 15) for a in [k * 6.283 / 24 for k in range(24)]][::-1], .25, 'gelb', .40, .01)
A = {}
for n, f in GAESTE.items(): A[n] = (g(f, 440), 1, (384, 512), (192, 420)); A[n + '_h'] = (g(p2.gedreht(f), 440), 1, (384, 512), (192, 420))
A['kutsche'] = (g(kutsche, 450), 1, (1024, 1024), (512, 700)); A['kutsche_h'] = (g(p2.gedreht(kutsche), 450), 1, (1024, 1024), (512, 700)); A['kutsche_kaputt'] = (g(kutsche_kaputt, 450), 1, (1024, 1024), (512, 700))
for n, f in dict(teehaus=teehaus, bluetenstube=bluetenstube, haltestelle=haltestelle, wohnhaus_1=haus('putz', 'rosa', [('busch', -.72, -.5), ('blume', .6, -.6)]), wohnhaus_2=haus('hellblau', 'gold', [('fass', -.7, -.5), ('busch', .75, .6), ('stein', .3, -.8)]), wohnhaus_3=haus('creme', 'gruen', [('kiste', .66, -.6), ('blume', -.6, -.7), ('busch', -.75, .5)])).items(): A[n] = (g(f, 470), 2, *p2.GROSS[2])
for n, f in dict(ansehen=ansehen, kutsche=kutschenzeichen, gaestebuch=gaestebuch).items(): A['s_' + n] = (g(f, 660), 1, (320, 448), (160, 340))
if __name__ == '__main__':
    ziel = Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else A):
        try: fn, fl, bild, mitte = A[n]; fn(); rendern(ziel / f'{n}.png', fl, fl, bild, mitte, 40 if n.startswith('s_') else 56); (ziel / f'{n}_raute.png').unlink(); print('FERTIG', n, flush=True)
        except Exception as x: print('FEHLER', n, repr(x), flush=True)
