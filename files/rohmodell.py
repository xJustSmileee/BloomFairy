"""Rohmodell-Werkzeug: rendert ein weiches 3D-Rohmodell exakt im isometrischen 2:1-Winkel.

Einrichten:  pip install bpy pillow numpy      (bpy = Blender als Python-Paket, Python-Version passend zum Paket)
Aufruf:      python rohmodell.py <ausgabeordner>

Warum diese Zahlen: Kamera ORTHOGRAFISCH (kein Fluchtpunkt), 60 Grad geneigt, 45 Grad gedreht. Die Kamera schaut damit 30 Grad
nach unten, sin(30) = 0,5 -> eine Bodenraute ist genau doppelt so breit wie hoch (2:1). NICHT 54,7 Grad nehmen (das ist
"echte" Isometrie, dort passt die Raute nicht ins Raster).
1 Blender-Einheit = 1 Rasterfeld. +x = im Bild nach rechts unten, -y = nach links unten (dort liegen die sichtbaren Waende).
"""
import json, math, sys
from pathlib import Path
import bpy
from PIL import Image, ImageDraw

FELD = 384                      # Breite eines Rasterfelds im Rohmodell-Bild (gross, damit die Bild-KI Details malen kann)
PX = FELD / math.sqrt(2)        # Pixel je Blender-Einheit


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def farbe(name, rgb):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value = (*rgb, 1)
    n.inputs['Roughness'].default_value = 0.9
    return m


def koerper(name, profil, mat, ort=(0, 0), drehung=0.0, n=96):
    """Weicher Koerper aus Querschnitten. profil = [(hoehe, halbe_breite_x, halbe_breite_y, eckigkeit), ...]
    eckigkeit: 2 = rund/oval, 4 = Kissen mit weichen Ecken, 10 = fast rechteckig."""
    v, f = [], []
    c, s = math.cos(drehung), math.sin(drehung)
    for z, a, b, e in profil:
        for i in range(n):
            t = 2 * math.pi * i / n
            ct, st = math.cos(t), math.sin(t)
            x = a * math.copysign(abs(ct) ** (2 / e), ct)
            y = b * math.copysign(abs(st) ** (2 / e), st)
            v.append((ort[0] + x * c - y * s, ort[1] + x * s + y * c, z))
    for r in range(len(profil) - 1):
        for i in range(n):
            j = (i + 1) % n
            f.append((r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i))
    f.append(tuple(reversed(range(n))))
    f.append(tuple(range((len(profil) - 1) * n, len(profil) * n)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = len(p.vertices) == 4
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def rendern(ziel, fx, fy, bild=(1024, 1024), boden_mitte=None, proben=48):
    """fx, fy = Grundflaeche in Feldern. boden_mitte = Pixel, auf dem die Mitte der Grundflaeche liegt."""
    W, H = bild
    mx, my = boden_mitte or (W / 2, H - (fx + fy) * FELD / 8 - 40)
    sc = bpy.context.scene
    cam = bpy.data.objects.new('Kamera', bpy.data.cameras.new('Kamera'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = max(W, H) / PX
    cam.rotation_euler = (math.radians(60), 0, math.radians(45))
    bpy.context.view_layer.update()
    r = cam.rotation_euler.to_matrix()
    rechts, oben, hinten = r.col[0], r.col[1], r.col[2]
    cam.location = hinten * 60 - rechts * ((mx - W / 2) / PX) + oben * ((my - H / 2) / PX)
    # Licht im Bild von oben links, weich
    def sonne(kraft, richtung, winkel):
        l = bpy.data.objects.new('Sonne', bpy.data.lights.new('Sonne', 'SUN'))
        l.data.energy, l.data.angle = kraft, math.radians(winkel)
        l.rotation_euler = richtung.to_track_quat('Z', 'Y').to_euler()
        sc.collection.objects.link(l)
    sonne(3.0, (-rechts * 0.75 + oben * 0.8 + hinten * 0.7).normalized(), 12)
    w = bpy.data.worlds.new('Welt')
    sc.world = w
    w.use_nodes = True
    next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (0.75, 0.75, 0.85, 1)
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = proben
    sc.cycles.use_denoising = False
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    ziel = Path(ziel).resolve()
    sc.render.filepath = str(ziel)
    bpy.ops.render.render(write_still=True)
    # Ecken der Grundflaeche in Pixeln (hinten, rechts, vorne, links) – daraus folgt der Anker im Spiel
    def px(x, y):
        return (mx + (x + y) * FELD / 2, my - (y - x) * FELD / 4)
    a, b = fx / 2, fy / 2
    ecken = [px(-a, b), px(a, b), px(a, -b), px(-a, -b)]
    ziel.with_suffix('.json').write_text(json.dumps({'felder': [fx, fy], 'bild': [W, H], 'anker': [mx, my], 'ecken': ecken}, indent=1))
    # zweite Fassung mit Raute zur Kontrolle
    im = Image.open(ziel).convert('RGBA')
    bg = Image.new('RGBA', im.size, (50, 45, 60, 255))
    ImageDraw.Draw(bg).polygon(ecken, fill=(150, 215, 120, 255), outline=(40, 110, 40, 255))
    bg.alpha_composite(im)
    bg.convert('RGB').save(ziel.with_name(ziel.stem + '_raute.png'))
    return ecken


def beispiel_scheune(ordner):
    """2 x 2 Felder: runde Scheune mit bauchigem Dach, Futterturm und Tuer nach vorne links."""
    leeren()
    stein, wand, dach, holz, gold = (farbe(*x) for x in [
        ('Stein', (.55, .48, .50)), ('Wand', (.80, .66, .50)), ('Dach', (.33, .08, .50)), ('Holz', (.30, .13, .05)), ('Gold', (.80, .45, .08))])
    koerper('Sockel', [(0, .97, .97, 7), (.10, .97, .97, 7), (.14, .93, .93, 7)], stein)
    koerper('Haus', [(.12, .66, .70, 4.5), (.5, .70, .74, 4.5), (.95, .68, .72, 4.5)], wand, (.10, .06))
    koerper('Dach', [(.86, .84, .88, 4), (.92, .88, .92, 4), (1.05, .80, .84, 4), (1.35, .66, .72, 3.6), (1.62, .44, .56, 3), (1.82, .20, .36, 2.6), (1.92, .05, .16, 2)], dach, (.10, .06))
    koerper('Traufe', [(.84, .87, .91, 4), (.88, .90, .94, 4), (.92, .87, .91, 4)], gold, (.10, .06))
    koerper('Turm', [(.12, .25, .25, 2), (.9, .28, .28, 2), (1.35, .25, .25, 2)], wand, (-.62, -.52))
    koerper('Turmdach', [(1.28, .34, .34, 2), (1.36, .33, .33, 2), (1.55, .24, .24, 2), (1.80, .09, .09, 2), (2.0, .02, .02, 2)], dach, (-.62, -.52))
    koerper('Tuer', [(.12, .20, .06, 8), (.50, .20, .06, 6), (.62, .15, .06, 3), (.68, .05, .06, 2)], holz, (.20, -.69))
    koerper('Stufe', [(.0, .26, .20, 5), (.17, .24, .18, 5)], stein, (.20, -.78))
    return rendern(Path(ordner) / 'scheune_roh.png', 2, 2, (1024, 1024), (512, 790))


def messraute(ordner):
    """Selbsttest: rendert nur eine flache 2 x 2-Platte und misst nach, ob sie exakt 2:1 ist."""
    leeren()
    me = bpy.data.meshes.new('p')
    me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)])
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('p', me))
    p = Path(ordner) / 'messraute.png'
    ecken = rendern(p, 2, 2, (1024, 1024), (512, 790), 8)
    b = Image.open(p).getchannel('A').point(lambda v: 255 if v > 127 else 0).getbbox()
    print('gemessen: links/oben/rechts/unten', b, '-> Breite', b[2] - b[0], 'Hoehe', b[3] - b[1], '| soll', 2 * FELD, FELD)
    assert abs(b[2] - b[0] - 2 * FELD) <= 2 and abs(b[3] - b[1] - FELD) <= 2, 'Winkel stimmt nicht!'
    assert abs((b[0] + b[2]) / 2 - 512) <= 1 and abs((b[1] + b[3]) / 2 - 790) <= 1, 'Anker stimmt nicht!'
    print('Selbsttest bestanden')


if __name__ == '__main__':
    ziel = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
    ziel.mkdir(parents=True, exist_ok=True)
    messraute(ziel)
    print(beispiel_scheune(ziel))
