"""Zusaetzliche weiche Formen fuer Rohmodelle, ergaenzt rohmodell.py."""
import math
import bpy
from mathutils import Matrix, Vector


def _objekt(name, me, mat):
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def rund(name, profil, mat, ort=(0, 0), n=96, e=2):
    """Drehkoerper mit seitlichem Versatz je Ring: profil = [(hoehe, radius, versatz_x, versatz_y), ...], weich interpoliert."""
    p = [tuple(q) + (0,) * (4 - len(q)) for q in profil]
    ringe = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for k in range(8):
            t = k / 8
            ringe.append([0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t ** 2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in range(4)])
    ringe.append(p[-1])
    v, f = [], []
    for z, r, vx, vy in ringe:
        for i in range(n):
            t = 2 * math.pi * i / n
            ct, st = math.cos(t), math.sin(t)
            v.append((ort[0] + vx + r * math.copysign(abs(ct) ** (2 / e), ct), ort[1] + vy + r * math.copysign(abs(st) ** (2 / e), st), z))
    for r in range(len(ringe) - 1):
        for i in range(n):
            j = (i + 1) % n
            f.append((r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i))
    f.append(tuple(reversed(range(n))))
    f.append(tuple(range((len(ringe) - 1) * n, len(ringe) * n)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for q in me.polygons:
        q.use_smooth = len(q.vertices) == 4
    return _objekt(name, me, mat)


def platte(name, umriss, dicke, mat, ort, u=(1, 0, 0), v=(0, 0, 1), rundung=0.02):
    """Umriss (Liste von (u, v)) in der Ebene u/v, um 'dicke' nach beiden Seiten ausgezogen, Kanten gerundet."""
    n = len(umriss)
    h = dicke / 2
    vs = [(a, b, -h) for a, b in umriss] + [(a, b, h) for a, b in umriss]
    fs = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    me.update()
    o = _objekt(name, me, mat)
    U, V = Vector(u).normalized(), Vector(v).normalized()
    N = U.cross(V)
    M = Matrix((U, V, N)).transposed().to_4x4()
    M.translation = Vector(ort)
    o.matrix_world = M
    if rundung:
        b = o.modifiers.new('Rundung', 'BEVEL')
        b.width, b.segments, b.limit_method = rundung, 4, 'ANGLE'
        b.angle_limit = math.radians(40)
    return o


def rohr(name, punkte, dicke, mat, zu=False):
    """Rundstab entlang von Punkten; dicke = Radius (Zahl oder Liste je Punkt)."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', 1.0, 6, True
    s = cu.splines.new('NURBS')
    s.points.add(len(punkte) - 1)
    for i, p in enumerate(punkte):
        s.points[i].co = (*p, 1)
        s.points[i].radius = dicke[i] if isinstance(dicke, (list, tuple)) else dicke
    s.order_u, s.use_endpoint_u, s.use_cyclic_u, s.resolution_u = 3, not zu, zu, 12
    cu.materials.append(mat)
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    return o


def kugel(name, ort, r, mat, streckung=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=ort)
    o = bpy.context.object
    o.name, o.scale = name, streckung
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def bogen(breite, hoehe, n=20, spitz=0.0):
    """Umriss Tuer/Fenster: unten gerade, oben Rundbogen (spitz > 0 = leicht spitz)."""
    b = breite / 2
    pts = [(-b, 0), (b, 0)]
    for i in range(n + 1):
        t = math.pi * i / n
        pts.append((b * math.cos(t), hoehe - b + (b + spitz * (1 - abs(math.cos(t)))) * math.sin(t)))
    return pts


def fussabdruck(ziel, bild=(1024, 1024), mitte=(512, 790), feld=384, hoehe=0.05):
    """Schwarzweissbild: weiss, wo das Modell wirklich den Boden beruehrt (fuer Gras und Schatten im Spiel)."""
    from PIL import Image, ImageDraw
    im = Image.new('L', bild, 0)
    d = ImageDraw.Draw(im)
    dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.context.scene.objects:
        if o.type not in ('MESH', 'CURVE'):
            continue
        e = o.evaluated_get(dg)
        me = e.to_mesh()
        px = lambda v: (mitte[0] + (v.x + v.y) * feld / 2, mitte[1] - (v.y - v.x) * feld / 4)
        ws = [o.matrix_world @ v.co for v in me.vertices]
        for p in me.polygons:
            q = [ws[i] for i in p.vertices]
            if min(v.z for v in q) < hoehe:
                pts = [px(v) for v in q]
                d.polygon(pts, fill=255)
                d.line(pts + pts[:1], fill=255, width=3)
        e.to_mesh_clear()
    im.save(ziel)
