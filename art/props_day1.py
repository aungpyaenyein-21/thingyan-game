"""ရက် ၁ ပစ္စည်းများ (docs/PROPS.md · ဦးစားပေး မြင့် + အလယ်) → art/props.glb (တစ်ဖိုင်တည်း) + art/src/props_day1.blend

Run:   blender -b -P art/props_day1.py [-- --preview DIR]     (--preview: a contact sheet per dozen props, for checking by eye)

One file, one empty per prop (its name is what props.js asks for), one mesh per material under it. props.js bakes the still ones into
the town (flat colours, so they cost no extra draw calls) and merges the ones that move into one mesh.
ဘောင် — this script is written in three.js axes: x right, y up, z towards you (V() turns them into Blender's). 1 unit = 1 m of the game,
origin = bottom centre unless the prop's comment says otherwise. Colours: docs/PALETTE.md — turquoise is water only.
Material names: "#rrggbb" plain · "tint…" the game recolours it · "metal…" keeps its shine · "leaf…" two-sided.
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
R = random.Random(12)
PI = math.pi

BAMBOO, NODE, ROPE = "#c9a45c", "#a8844a", "#8a6a3a"
WOOD, WOOD_D, PLANK = "#8a5a3a", "#6b4a32", "#a8744a"
CLAY, CLAY_D, ALU, ALU_D, STEEL = "#b8653d", "#8f4a2c", "#c9d2dc", "#9aa3ad", "#dfe5ea"
LEAF, LEAF_L, LEAF_D = "#5f9a4a", "#8cbf5e", "#3f7a3a"
PADAUK, PADAUK_L = "#ffc83d", "#ffdf73"
INK, RED, CREAM, WHITE = "#2b2730", "#c8553d", "#f4e6c8", "#fbf4e6"


def V(x, y, z):
    return Vector((x, -z, y))


def srgb(h):
    h = h.lstrip("#")
    return [(lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)] + [1]


def mat(c):
    """'#hex' or 'name#hex'"""
    name, _, hexa = c.partition("#")
    key = c if name else "#" + hexa
    m = bpy.data.materials.get(key)
    if m:
        return m
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(hexa)
    metal = name.startswith("metal")
    b.inputs["Roughness"].default_value = .25 if metal else .9
    b.inputs["Metallic"].default_value = .85 if metal else 0
    m.use_backface_culling = not name.startswith("leaf")
    m.diffuse_color = srgb(hexa)
    return m


CUR = []      # the meshes of the prop being built
XF = [Matrix.Identity(4)]  # a stack of transforms (three axes turned into Blender's by at())


def at(x=0, y=0, z=0, ry=0, rx=0, rz=0, s=1):
    """a transform in three.js axes: scale, then rx, rz, ry, then move"""
    return Matrix.Translation(V(x, y, z)) @ Matrix.Rotation(ry, 4, "Z") @ Matrix.Rotation(-rz, 4, "Y") @ Matrix.Rotation(rx, 4, "X") @ Matrix.Scale(s, 4)


class put:
    """with put(x, y, z, ry=…): everything made inside sits there"""
    def __init__(self, *a, **k):
        self.m = at(*a, **k)

    def __enter__(self):
        XF.append(XF[-1] @ self.m)

    def __exit__(self, *_):
        XF.pop()


def emit(bm, col, smooth=True, angle=38):
    bm.normal_update()
    me = bpy.data.meshes.new("m")
    bm.to_mesh(me)
    bm.free()
    me.transform(XF[-1])
    if XF[-1].determinant() < 0:
        me.flip_normals()
    if smooth:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(angle))
    else:
        me.shade_flat()
    me.materials.append(mat(col))
    o = bpy.data.objects.new("m", me)
    bpy.context.scene.collection.objects.link(o)
    CUR.append(o)
    return o


def box(w, h, d, col, x=0, y=0, z=0, bevel=.012, taper=(1, 1), seg=1, rx=0, ry=0, rz=0):
    """y = its bottom; taper = how much narrower the top is (x, z)"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        top = v.co.z > 0
        v.co = Vector((v.co.x * w * (taper[0] if top else 1), v.co.y * d * (taper[1] if top else 1), v.co.z * h))
    b = min(bevel, w * .3, h * .3, d * .3)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, affect="EDGES", profile=.5)
    with put(x, y + h / 2, z, rx=rx, ry=ry, rz=rz):
        return emit(bm, col, True, 50 if seg == 1 else 60)


def lathe(prof, col, seg=14, x=0, y=0, z=0, sx=1, sz=1, wave=None, angle=38, ry=0, close=True, rx=0, rz=0):
    """prof: [(r, y)] from the bottom centre outwards and up; r 0 makes a point; wave(i, k) scales the radius"""
    bm = bmesh.new()
    rows = []
    for k, (r, h) in enumerate(prof):
        if r <= 1e-6:
            rows.append([bm.verts.new(V(0, h, 0))])
            continue
        rows.append([bm.verts.new(V(r * math.cos(a) * sx * f, h, r * math.sin(a) * sz * f)) for i in range(seg) for a, f in [(i / seg * 2 * PI, wave(i, k) if wave else 1)]])
    for a, b in zip(rows, rows[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            q = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]
            q = [v for n, v in enumerate(q) if v not in q[:n]]
            if len(q) > 2:
                bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if not close:      # an open sheet: outwards = away from the axis
        c = sum((f.normal.dot(f.calc_center_median() * Vector((1, 1, 0))) for f in bm.faces), 0)
        if c < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
    with put(x, y, z, ry=ry, rx=rx, rz=rz):
        return emit(bm, col, True, angle)


def tube(pts, r, col, seg=6, cap=True, closed=False):
    """a pipe through pts (three axes); r: a number or one per point"""
    P = [V(*p) for p in pts]
    n = len(P)
    rad = [r] * n if not isinstance(r, (list, tuple)) else list(r)
    bm = bmesh.new()
    rows, up = [], None
    for i, p in enumerate(P):
        d = (P[(i + 1) % n] - P[i - 1]) if closed else (P[min(i + 1, n - 1)] - P[max(i - 1, 0)])
        d.normalize()
        if up is None:
            up = d.orthogonal().normalized()
        up = (up - d * up.dot(d)).normalized()
        s = d.cross(up)
        rows.append([bm.verts.new(p + (up * math.cos(a) + s * math.sin(a)) * rad[i]) for a in (j / seg * 2 * PI for j in range(seg))])
    for i in range(n if closed else n - 1):
        a, b = rows[i], rows[(i + 1) % n]
        for j in range(seg):
            bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    if cap and not closed:
        bm.faces.new(list(reversed(rows[0])))
        bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return emit(bm, col, True, 50)


def ring(r, t, col, x=0, y=0, z=0, seg=14, tseg=4, rx=0, rz=0, arc=1.0, sz=1):
    """a torus lying flat (axis y); arc < 1 an open hoop"""
    n = seg if arc >= 1 else seg + 1
    with put(x, y, z, rx=rx, rz=rz):
        return tube([(r * math.cos(i / seg * 2 * PI * arc), 0, r * math.sin(i / seg * 2 * PI * arc) * sz) for i in range(n)], t, col, tseg, closed=arc >= 1)


def ball(r, col, x=0, y=0, z=0, sx=1, sy=1, sz=1, sub=1, noise=0, rx=0, ry=0, rz=0, angle=80):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts:
        k = 1 + (R.random() - .5) * noise
        v.co = Vector((v.co.x * sx * k, v.co.y * sz * k, v.co.z * sy * k))
    with put(x, y, z, rx=rx, ry=ry, rz=rz):
        return emit(bm, col, True, angle)


def leaf(l, w, col, x=0, y=0, z=0, ry=0, rz=0, rx=0, droop=.15, fold=.25, broad=.4):
    """a blade along +x, folded on its rib, its tip hanging a little: 6 triangles, two-sided"""
    bm = bmesh.new()
    a = bm.verts.new(V(0, 0, 0))
    m = bm.verts.new(V(l * broad, l * droop * .5, 0))
    n = bm.verts.new(V(l * .75, l * droop * .2, 0))
    t = bm.verts.new(V(l, -l * droop, 0))
    for s in (1, -1):
        p = bm.verts.new(V(l * broad, l * droop * .5 + w * fold, s * w / 2))
        q = bm.verts.new(V(l * .75, l * droop * .2 + w * fold * .6, s * w * .34))
        for f in ((a, m, p), (m, n, q, p), (n, t, q)):
            bm.faces.new(f if s < 0 else tuple(reversed(f)))
    with put(x, y, z, ry=ry, rx=rx, rz=rz):
        return emit(bm, "leaf" + col, True, 80)


def corrugated(w, d, col, y0, y1, n=22, amp=.018, x=0, z=0, under=True):
    """a zinc sheet: back edge (−z) at height y0, front edge at y1; two-sided, its waves run front to back"""
    bm = bmesh.new()
    rows = []
    for zz, yy in ((-d / 2, y0), (d / 2, y1)):
        rows.append([bm.verts.new(V(x - w / 2 + w * i / n, yy + (amp if i % 2 else -amp), z + zz)) for i in range(n + 1)])
    for i in range(n):
        bm.faces.new((rows[1][i], rows[1][i + 1], rows[0][i + 1], rows[0][i]))
    return emit(bm, "leafzinc" + col, False)


def sheet(fn, nu, nv, col, two=True):
    """a grid surface: fn(u, v) → (x, y, z), u and v 0..1"""
    bm = bmesh.new()
    g = [[bm.verts.new(V(*fn(i / nu, j / nv))) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((g[j][i], g[j + 1][i], g[j + 1][i + 1], g[j][i + 1]))
    return emit(bm, ("leaf" if two else "") + col, True, 70)


PROPS = {}


def prop(fn):
    PROPS[fn.__name__] = fn
    return fn


# ------------------------------------------------------------------------------------------------------------- small shared pieces
def floret(s, col, **k):
    """one padauk flower: crinkled petals round a cup, 8 triangles"""
    bm = bmesh.new()
    c = bm.verts.new(V(0, 0, 0))
    n = 8
    rim = [bm.verts.new(V(math.cos(i / n * 2 * PI) * s * (1 if i % 2 else .8), s * (.5 if i % 2 else .16), math.sin(i / n * 2 * PI) * s * (1 if i % 2 else .8))) for i in range(n)]
    for i in range(n):
        bm.faces.new((c, rim[(i + 1) % n], rim[i]))
    with put(**k):
        emit(bm, "leaf" + col, False)


def bamboo(p0, p1, r, nodes=3, seg=6, col=BAMBOO):
    """a bamboo pole with its joints"""
    a, b = Vector(p0), Vector(p1)
    pts, rad = [], []
    for i in range(nodes + 1):
        t0 = i / (nodes + 1)
        if i:
            pts += [a.lerp(b, t0 - .008 / (b - a).length * 2), a.lerp(b, t0), a.lerp(b, t0 + .008 / (b - a).length * 2)]
            rad += [r, r * 1.16, r]
        else:
            pts.append(a)
            rad.append(r)
    pts.append(b)
    rad.append(r * .94)
    tube([tuple(p) for p in pts], rad, col, seg)


def lash(x, y, z, r=.05, axis="y"):
    """a rope binding: three turns"""
    for k in (-1, 0, 1):
        o = k * .018
        if axis == "y":
            ring(r, .011, ROPE, x, y + o, z, seg=8, tseg=3)
        else:
            ring(r, .011, ROPE, x + o, y, z, seg=8, tseg=3, rz=PI / 2)


def clay_pot(s=1, lid=True, cup=False, x=0, y=0, z=0, seg=14):
    """ရေအိုး: a round belly, a narrow neck, a flared lip, a pressed band"""
    with put(x, y, z, s=s):
        lathe([(0, 0), (.09, 0), (.17, .05), (.215, .13), (.215, .2), (.17, .275), (.1, .315), (.095, .345), (.135, .375), (.125, .382), (.085, .35), (0, .35)], CLAY, seg, angle=50)
        lathe([(.2165, .185), (.221, .195), (.2165, .215), (.205, .235)], CLAY_D, seg, close=False)
        if lid:
            lathe([(0, .372), (.15, .372), (.15, .388), (.05, .402), (.03, .402), (.032, .43), (0, .436)], "#d9b98f", seg, angle=30)
        if cup:
            lathe([(0, .402), (.04, .402), (.052, .48), (.046, .48), (.036, .41), (0, .41)], "metalcup" + STEEL, 10, .068, 0, .02)


def basket_wall(r0, r1, h, col, col2, seg=16, rows=4, inner=.62):
    """woven: rings of alternate colour bulging in and out, hollow inside"""
    prof = lambda t: r0 + (r1 - r0) * t
    for k in range(rows):
        a, b = k / rows, (k + 1) / rows
        lathe([(prof(a), h * a), (prof((a + b) / 2) * 1.0 + .004, h * (a + b) / 2), (prof(b), h * b)], col if k % 2 else col2, seg, wave=lambda i, _k, k=k: 1 + (.022 if (i + k) % 2 else -.022), close=False, angle=20)
    lathe([(r0 * .985, 0), (r1 * .975, h)], "#8f6a34", seg, close=False)
    ring(r1, .014, col2, 0, h, 0, seg=seg, tseg=4)
    lathe([(0, h * inner), (prof(inner) * .97, h * inner), (r1 * .98, h)], "#7a5a34", seg, angle=20)


def tray_dish(r, h, col, rim, seg=18):
    lathe([(0, 0), (r * .86, 0), (r, h), (r * .95, h), (r * .82, h * .34), (0, h * .34)], col, seg, angle=30)
    ring(r * .975, h * .22, rim, 0, h, 0, seg=seg, tseg=4)


# ------------------------------------------------------------------------------------------------------------------ ၁ ရေချမ်းစင်
@prop
def pot():
    clay_pot(1, True, False)


@prop
def stand():
    """x ±.62, z ±.31 · shelf top .57 (the cat's step) · the roof's middle 1.60 (where Shwe Wa sits) · front = +z"""
    G, GD = "#6f9a78", "#567c60"
    for px in (-.55, .55):
        box(.075, 1.5, .075, G, px, 0, -.26)
        box(.075, 1.36, .075, G, px, 0, .26)
        box(.05, .06, .5, GD, px, .2, 0)
        box(.05, .06, .62, GD, px, 1.395, 0, rx=.13)
    box(1.25, .06, .62, WOOD, 0, .51, 0)
    box(1.12, .2, .03, CREAM, 0, .3, .3)           # the donor's board under the shelf (the game writes on it)
    box(1.18, .028, .045, RED, 0, .285, .3)
    box(1.12, .05, .035, G, 0, .72, -.27)
    box(1.12, .05, .035, G, 0, 1.0, -.27)
    corrugated(1.42, .98, "#aeb4ba", 1.68, 1.52, 20, .014)
    for zz, yy in ((-.44, 1.655), (.44, 1.512)):
        box(1.36, .035, .04, WOOD_D, 0, yy - .035, zz)
    clay_pot(1, True, True, -.36, .57, .0)
    clay_pot(1, True, True, .36, .57, .0)
    clay_pot(.86, True, False, 0, .57, -.06)


# ------------------------------------------------------------------------------------------------------------ ၂ အိမ်ရှေ့ အမိုး
@prop
def porch():
    """origin = the house's (set.js L.HOME); the wall is z 1.76, the posts z 2.42 (art/buildings.py home())"""
    corrugated(5.9, 1.24, "#a4684f", 1.79, 1.60, 58, .017, 0, 2.36)
    corrugated(1.9, 1.245, "#b4bcc4", 1.798, 1.608, 19, .017, 1.35, 2.362)   # two newer sheets among the rusty ones
    for x in (-2.5, -.9, .75, 2.5):
        box(.07, .075, 1.22, WOOD_D, x, 1.60, 2.34, rx=.155)
    box(5.5, .09, .07, WOOD_D, 0, 1.72, 1.8, bevel=0)
    for x in (-.85, .85):
        box(.1, 1.35, .1, WOOD, x if x < 0 else 1.05, .32, 2.42)
    # the way in: two plank leaves standing open, a cloth curtain drawn aside
    for s in (-1, 1):
        with put(-1.2 + s * .47, .14 + .02, 1.68, ry=-s * 1.15):
            box(.44, 1.08, .035, "#7f9f94", .22 * s, 0, 0)
            for yy in (.18, .82):
                box(.36, .05, .012, "#66857b", .22 * s, yy, .022, bevel=0)
    box(1.5, .03, .5, "#b98a5a", -1.2, .32, 2.1, bevel=.008)      # a worn mat by the step


# ----------------------------------------------------------------------------------------------------- ၃ ဟင်းသီးဟင်းရွက် · ၄ သစ်သီး
@prop
def chinpaung():
    """ချဉ်ပေါင်: red stems, dark lobed leaves, a bunch lying along x"""
    for i in range(7):
        a = i / 7 * 2 * PI
        yy, zz = .045 + math.sin(a) * .025, math.cos(a) * .035
        tube([(-.17, yy, zz * .8), (.0, yy + .005, zz), (.12, yy + .02, zz * 1.7)], .009, "#a8384a", 3)
    ring(.052, .012, "#d9b46a", -.06, .045, 0, seg=8, tseg=3, rz=PI / 2)
    for i in range(16):
        a = i * 2.4
        x = .0 + (i % 5) * .036
        for lobe in (-.55, 0, .55):
            leaf(.105 if lobe == 0 else .078, .036, LEAF_D if i % 3 else LEAF, x, .06 + abs(math.sin(a)) * .05, math.cos(a) * .055, ry=-math.cos(a) * 1.0 + lobe, rz=.35 + .3 * math.sin(a), fold=.1)


@prop
def kanzun():
    """ကန်စွန်း: pale hollow stems, narrow arrow leaves, longer and lighter than chinpaung"""
    for i in range(8):
        a = i / 8 * 2 * PI
        yy, zz = .045 + math.sin(a) * .026, math.cos(a) * .038
        tube([(-.2, yy, zz), (.02, yy + .004, zz), (.18, yy + .03, zz * 1.8)], .01, "#a9cc74", 4)
    ring(.054, .012, "#d9b46a", -.09, .045, 0, seg=8, tseg=3, rz=PI / 2)
    for i in range(18):
        a = i * 2.4
        leaf(.15, .034, LEAF_L if i % 3 else "#74ad4e", -.02 + (i % 6) * .036, .065 + abs(math.sin(a)) * .045, math.cos(a) * .05, ry=-math.cos(a) * .85, rz=.3 * math.sin(a) + .2, fold=.12)


def fruit(r, col, x, y, z, sy=.92, sx=1.0, seg=8, ry=0, rx=0):
    """a round fruit, 64 triangles, rounder in outline than an icosahedron"""
    with put(x, y, z, ry=ry, rx=rx):
        lathe([(r * math.sin(a) if 0 < k < 4 else 0, -r * sy * math.cos(a)) for k, a in ((k, k / 4 * PI) for k in range(5))], col, seg, sx=sx, angle=180)


def heap(r, n_ring, item, x=0, z=0):
    """a little pyramid: rings of items; item(x, y, z, i)"""
    i = 0
    for k, n in enumerate(n_ring):
        rr = r * (1.0 - k * .42) if n > 1 else 0
        for j in range(n):
            a = j / n * 2 * PI + k * .5
            item(x + math.cos(a) * rr, k * 1.45, z + math.sin(a) * rr, i)
            i += 1


@prop
def tomatoes():
    def one(x, y, z, i):
        fruit(.056, "#e0452f" if i % 4 else "#ee6a3a", x, .048 + y * .052, z, .84)
        if i % 2 == 0 or y > 1:
            for k in range(3):
                leaf(.034, .014, LEAF_D, x, .092 + y * .052, z, ry=k * 2.1 + i, droop=.3)
    heap(.105, (6, 3, 1), one)


@prop
def eggplants():
    for i, (x, z, y, ry) in enumerate(((-.08, .02, 0, .1), (0, .0, 0, -.12), (.08, .015, 0, .15), (-.04, .0, .062, .05), (.045, .01, .062, -.1))):
        with put(x, y, z, ry=ry + PI / 2):
            lathe([(0, -.1), (.034, -.085), (.045, -.03), (.034, .04), (.024, .08), (0, .085)], "#6a3a86", 8, 0, .042, 0, rz=PI / 2)
            lathe([(.03, .062), (.028, .086), (.008, .098), (.008, .125), (0, .127)], LEAF, 6, 0, .042, 0, rz=PI / 2)


@prop
def cabbages():
    for i, (x, y, z) in enumerate(((-.1, .085, .03), (.1, .085, .02), (0, .085, -.12), (0, .2, -.02))):
        with put(x, y, z, ry=i * 1.3, rx=.2 * (i - 1)):
            fruit(.088, "#c3de98", 0, 0, 0, .95)
            for k in range(4):                 # outer leaves wrapped round the ball, their edges curling away
                def f(u, v, a=k / 4 * 2 * PI):
                    t, p = a + (u - .5) * 1.75, -1.1 + v * 1.75
                    rr = .094 + .02 * v ** 3 + .006 * math.cos(u * 12) * v
                    return (math.cos(t) * math.cos(p) * rr, math.sin(p) * rr * .95, math.sin(t) * math.cos(p) * rr)
                sheet(f, 4, 3, "#86b95a" if k % 2 else "#9cc872")


@prop
def chillies():
    for i in range(16):
        a, rr = i * 2.4, .02 + (i % 5) * .023
        with put(math.cos(a) * rr, .02 + (1 - rr / .12) * .055, math.sin(a) * rr, ry=a * 1.7, rz=.25 * math.sin(i)):
            tube([(-.045, 0, 0), (0, .008, 0), (.05, -.004, .008)], [.011, .012, .002], "#d8342c" if i % 4 else "#4f9a3a", 4)
            tube([(-.045, 0, 0), (-.062, .008, 0)], .004, LEAF_D, 3)


@prop
def oranges():
    heap(.11, (6, 3, 1), lambda x, y, z, i: fruit(.057, "#f08a2c" if i % 3 else "#f49c3f", x, .055 + y * .055, z))
    for i in range(3):
        leaf(.06, .026, LEAF_D, math.cos(i * 2.1) * .04, .2, math.sin(i * 2.1) * .04, ry=-i * 2.1)


@prop
def bananas():
    """a hand of bananas lying down: fingers side by side, curving up at the tips"""
    for row in (0, 1):
        for i in range(6):
            x = i - 2.5
            c = "#f2c531" if (i + row) % 3 else "#e8b62a"
            tube([(x * .014, .1 - row * .02, -.1), (x * .03, .075 + row * .035, -.045), (x * .042, .034 + row * .05, .03), (x * .05, .04 + row * .052, .095), (x * .053, .068 + row * .05, .135)], [.009, .02, .023, .019, .006], c, 5)
    box(.1, .04, .045, "#8a7a34", 0, .075, -.115)


@prop
def mangoes():
    def one(x, y, z, i):
        fruit(.056, ("#f2b233", "#e9a02f", "#b9b545")[i % 3], x, .05 + y * .05, z, .86, 1.4, ry=i * 1.9)
    heap(.115, (5, 2), one)


@prop
def watermelon():
    for x, z, ry in ((-.13, .0, .3), (.13, .03, -.4)):
        with put(x, .115, z, ry=ry):
            ball(.12, "#3f8a45", sx=1.2, sub=2)
            for k in range(6):
                a = k / 6 * 2 * PI
                tube([(-.12 * 1.2 * math.cos(t), .1215 * math.sin(t) * math.sin(a), .1215 * math.sin(t) * math.cos(a)) for t in (.35, 1.0, 1.57, 2.14, 2.8)], [.004, .009, .011, .009, .004], "#24592f", 3, cap=False)
    with put(.0, .0, .17, ry=.1):      # a cut slice: what it is, at a glance
        lathe([(0, 0), (.1, 0), (.1, .03), (0, .03)], "#2f7a3a", 12, sz=.62, rx=1.05, y=.05)
        lathe([(0, .0305), (.088, .0305), (.0, .034)], "#e8413c", 12, sz=.62, rx=1.05, y=.05)


@prop
def eggs():
    """a paper tray, 5 × 4, all but one filled"""
    box(.34, .025, .28, "#b9ab98", 0, 0, 0)
    for i in range(5):
        for j in range(4):
            if (i, j) != (4, 3):
                lathe([(0, 0), (.022, .008), (.026, .024), (.018, .046), (0, .056)], "tintegg#f2d9bd", 6, (i - 2) * .064, .018, (j - 1.5) * .064, angle=80)


@prop
def scale():
    """ချိန်ခွင်: a green platform scale, a dial, a steel pan"""
    G = "#4f8a5e"
    box(.2, .13, .17, G, 0, .015, 0, bevel=.02, taper=(.78, .8))
    lathe([(0, 0), (.07, 0), (.07, .012), (0, .014)], WHITE, 14, 0, .085, .077, rx=PI / 2 - .12)
    box(.006, .05, .006, RED, .008, .085, .092, bevel=0, rz=-.5)
    tube([(0, .14, 0), (0, .19, 0)], .016, ALU_D, 6)
    lathe([(0, 0), (.07, 0), (.15, .035), (.145, .037), (.068, .008), (0, .008)], "metalpan" + STEEL, 16, 0, .185, 0)


# --------------------------------------------------------------------------------------------------------- ၅ ဗန်း · ခြင်း · ဇလုံ
@prop
def tray():
    """ဗန်း r .27"""
    tray_dish(.27, .05, "#d9b878", "#a8803f")
    for k in (.35, .6):
        ring(.27 * k * 1.25, .004, "#b8924e", 0, .019, 0, seg=16, tseg=3)


@prop
def basket():
    """ခြင်း r .15 → .21, .28 high"""
    basket_wall(.15, .21, .28, "#c99c5c", "#a87c42")


@prop
def basin():
    """အလူမီနီယမ် ဇလုံ r .24, water or fish line at .09"""
    lathe([(0, 0), (.17, 0), (.225, .12), (.25, .13), (.25, .138), (.215, .13), (.165, .014), (0, .014)], "metalbasin" + ALU, 18)


@prop
def basin_plastic():
    lathe([(0, 0), (.17, 0), (.225, .12), (.25, .13), (.25, .14), (.215, .132), (.165, .014), (0, .014)], "tintbasin#e0574f", 18)


@prop
def fishes():
    """five silver fish, heads one way (fills a basin at y .06)"""
    for i, (x, z, y, ry) in enumerate(((-.1, .06, 0, .2), (-.02, -.06, 0, -.15), (.08, .05, 0, .1), (0, .02, .045, .5), (.07, -.05, .04, -.4))):
        c = "#aeb9c6" if i % 2 else "#c3ccd6"
        with put(x, y + .03, z, ry=ry):
            lathe([(0, -.1), (.02, -.085), (.036, -.03), (.03, .04), (.012, .085), (.008, .095)], c, 7, sx=.62, rz=PI / 2)
            for s in (-1, 1):
                leaf(.05, .03, "#8f9baa", -.09, 0, 0, ry=PI + s * .5, droop=0, fold=0)
            for s in (-1, 1) if i > 2 else ():
                ball(.006, INK, .078, .008, s * .016, sub=1)


# ------------------------------------------------------------------------------------------------------------------- ၆ တွန်းလှည်း
@prop
def cart():
    """bed top .80 (x ±.6, z ±.38); the handles towards −x, a prop leg under them"""
    for i in range(5):
        box(1.2, .035, .142, PLANK if i % 2 else "#b5814f", 0, .765, -.304 + i * .152)
    for z in (-.37, .37):
        box(1.58, .07, .05, WOOD, -.16, .69, z)
        box(1.2, .06, .025, "#5f8a6c", 0, .86, z + (.012 if z > 0 else -.012))
        for x in (-.56, 0, .56):
            box(.04, .13, .04, WOOD_D, x, .79, z)
        tube([(-.86, .725, z), (-.98, .74, z)], .034, "#3b3040", 8)
    for x in (-.56, .56):
        box(.05, .06, .76, WOOD_D, x, .69, 0)
    box(.025, .06, .76, "#5f8a6c", .612, .86, 0)
    tube([(-.82, .725, -.37), (-.82, .725, .37)], .02, WOOD_D, 6)
    for z in (-.3, .3):
        box(.05, .7, .05, WOOD_D, -.66, 0, z)
    box(.05, .04, .6, WOOD_D, -.66, .2, 0)
    tube([(.06, .3, -.5), (.06, .3, .5)], .022, "#5a5560", 6)
    for z in (-.3, .3):
        box(.09, .4, .05, WOOD_D, .06, .3, z)
    for z in (-.46, .46):                       # car tyres, a pressed hub, five nuts
        with put(.06, .3, z, rx=PI / 2):
            lathe([(.17, -.05), (.27, -.055), (.3, -.035), (.3, .035), (.27, .055), (.17, .05)], INK, 18, close=False, angle=30)
            lathe([(0, -.03), (.175, -.045), (.175, .045), (0, .03)], "#d5d0c4", 12, angle=30)
            for s in (-1, 1):
                lathe([(0, s * .045), (.05, s * .042), (.055, s * .03)], "#8f8794", 8, angle=30)


# --------------------------------------------------------------------------------------------------------------------- ၇ ပိတောက်
@prop
def padauk_cluster():
    """ခိုင်သေး: r .09, hangs or sits; origin = its middle"""
    for i in range(9):
        a, k = i * 2.4, i / 8
        rr = .052 * (1 - k * .35)
        floret(.041, PADAUK if i % 4 else PADAUK_L, x=math.cos(a) * rr, y=(k - .45) * .095, z=math.sin(a) * rr, rx=math.sin(a) * .85, rz=-math.cos(a) * .85)
    leaf(.1, .05, LEAF, .02, -.03, 0, ry=.4)


@prop
def padauk_sprig():
    """လက်ကိုင် အခက်: origin = where the hand holds it, the branch goes up (+y) .42"""
    tube([(0, -.09, 0), (.01, .06, 0), (.0, .2, .01), (.03, .34, .0)], [.011, .01, .008, .004], "#6a4a2e", 5)
    for i, (y, a) in enumerate(((.06, .4), (.1, 2.7), (.15, 5.0), (.2, 1.4), (.26, 3.6), (.31, .2), (.34, 2.2))):
        leaf(.15 - i * .008, .07, LEAF if i % 2 else LEAF_D, 0, y, 0, ry=a, rz=.35)
    for i in range(24):                         # the raceme: open flowers below, buds at the tip
        t = i / 23
        a = i * 2.4
        rr = .066 * (1 - t * .72)
        x, y, z = .015 + math.cos(a) * rr, .14 + t * .27, math.sin(a) * rr
        if i < 19:
            floret(.043 * (1 - t * .25), PADAUK if i % 3 else PADAUK_L, x=x, y=y, z=z, rx=math.sin(a) * 1.0, rz=-math.cos(a) * 1.0)
        else:
            ball(.011, "#a9b84a", x, y + .01, z, sy=1.5, sub=1)


def tree(sub, blobs, branches):
    tube([(0, 0, 0), (.0, .22, 0), (.03, .8, .0), (0, 1.4, 0)], [.21, .14, .115, .1], "#7a5a44", 8, cap=False)
    for k in range(4):
        a = k / 4 * 2 * PI + .4
        tube([(math.cos(a) * .27, 0, math.sin(a) * .27), (math.cos(a) * .13, .06, math.sin(a) * .13), (0, .26, 0)], [.03, .05, .04], "#7a5a44", 4)
    for p in branches:
        tube([(0, 1.1, 0)] + p, [.075] + [.055, .035][:len(p)], "#6e503c", 5)
    for x, y, z, r, c in blobs:
        ball(r, c, x, y, z, sy=.82, sub=sub, noise=.07 if sub > 2 else .13, angle=180)


BLOBS = [(0, 1.92, 0, .92, "#79a860"), (.6, 1.62, .32, .58, "#93bd70"), (-.55, 1.66, -.28, .63, "#8bb768"), (.1, 2.5, -.1, .58, "#9cc579"), (-.35, 1.75, .5, .5, "#84b164"), (.4, 1.85, -.5, .5, "#74a35c")]
BRANCH = [[(.35, 1.45, .2), (.62, 1.7, .35)], [(-.3, 1.42, -.15), (-.58, 1.7, -.3)], [(.05, 1.6, -.1), (.1, 2.2, -.1)]]


@prop
def tree_plain():
    """the ward's padauk, not in flower: same crown as world.js padauk() at s = 1"""
    tree(2, BLOBS, BRANCH[:2])


@prop
def tree_big():
    tree(3, BLOBS, BRANCH)


# --------------------------------------------------------------------------------------------------------------------- ၈ ဦးထုပ်
# the chibi's head is big (r .33): origin = the middle of the crown's opening, brim r .46 (the bucket hat it replaces, chibi.js)
@prop
def hat_kamauk():
    """ခမောက်: a ribbed bamboo dome, a cane band, a wide drooping brim"""
    n = 26
    wave = lambda i, k: 1.0 if i % 2 else .965
    lathe([(.33, .0), (.325, .06), (.29, .14), (.2, .205), (.09, .235)], "#c08e52", n, wave=wave, close=False, angle=14)
    lathe([(.095, .232), (.07, .25), (0, .256)], "#8a5a2c", 12)
    ball(.018, ALU_D, 0, .258, 0, sy=.6)
    lathe([(.5, -.085), (.42, -.045), (.335, -.02), (.33, -.032), (.42, -.06), (.495, -.098)], "#cc9c5e", n, angle=60)
    ring(.5, .011, "#e0bd78", 0, -.09, 0, seg=n, tseg=3)
    ring(.337, .013, "#e0bd78", 0, .0, 0, seg=n, tseg=3)
    ring(.333, .01, "#8a5a2c", 0, .035, 0, seg=n, tseg=3)


@prop
def hat_market():
    """ဈေးသည် ဦးထုပ်: straw, a soft wide brim, a printed ribbon, a bow at the side"""
    n = 22
    lathe([(.325, -.02), (.32, .08), (.275, .165), (.16, .2), (0, .206)], "#e6c98a", n, angle=60)
    lathe([(.55, -.075), (.45, -.03), (.325, -.015), (.325, -.03), (.45, -.046), (.545, -.09)], "#dcbc78", n, wave=lambda i, k: 1 + (.02 * math.sin(i * 2 * PI / n * 4) if k in (0, 5) else 0), angle=60)
    lathe([(.331, -.005), (.334, .03), (.327, .062)], "tintribbon#c8553d", n, close=False)
    for r, y in ((.42, -.024), (.5, -.045)):
        ring(r, .005, "#b8924e", 0, y, 0, seg=n, tseg=3)
    for s in (-1, 1):
        leaf(.12, .07, "tintribbon#c8553d", .33, .03, 0, ry=PI / 2 * s, droop=.35)


# ---------------------------------------------------------------------------------------------------------------------- ၉ ရေပုံး
@prop
def bucket():
    """top r .16, .24 high; the handle stands up (its top .405); the game lays the water at y .2, r .14"""
    lathe([(0, 0), (.118, 0), (.122, .012), (.13, .07), (.135, .073), (.1365, .083), (.133, .086), (.1465, .165), (.1515, .168), (.153, .178), (.1495, .181), (.155, .215), (.168, .218), (.17, .236), (.158, .24), (.148, .232), (.118, .02), (0, .02)], "tintbucket#e0574f", 16, angle=32)
    tube([(.158 * math.cos(a), .22 + .185 * math.sin(a), 0) for a in (i / 8 * PI for i in range(9))], .0065, "#6b6470", 4)
    tube([(-.045, .403, 0), (.045, .403, 0)], .013, WHITE, 6)
    for s in (-1, 1):
        box(.012, .03, .034, "tintbucket#e0574f", s * .166, .207, 0, bevel=0)


# ---------------------------------------------------------------------------------------------------------------------- ၁၁ ဖလား
@prop
def bowl():
    """ငွေဖလား: r .155, .15 high, a band of raised petals; light enough to be in every hand"""
    n = 28
    emboss = lambda i, k: 1 + (.065 * (1 - abs((i % 4) - 2) / 2) if k in (3, 4, 5) else 0) + (.012 if (i % 2 and k == 7) else 0)
    lathe([(0, .0), (.075, 0), (.078, .012), (.115, .028), (.146, .052), (.155, .076), (.15, .1), (.142, .112), (.142, .126), (.155, .145), (.157, .15)], "metalsilver#eef2f5", n, wave=emboss, close=False, angle=28)
    lathe([(0, .02), (.1, .032), (.14, .075), (.136, .12), (.149, .15), (.157, .15)], "metalinner#cfd8df", 20, close=True, angle=70)
    ring(.156, .0045, "metalsilver#eef2f5", 0, .15, 0, seg=n, tseg=4)
    for i in range(14):
        ball(.0065, "metalsilver#eef2f5", .1435 * math.cos(i / 14 * 2 * PI), .119, .1435 * math.sin(i / 14 * 2 * PI), sub=1)


# ------------------------------------------------------------------------------------------------------------------ ၁၂ ကလေးမဏ္ဍပ်
def frond(l=1.0, n=9):
    """အုန်းလက် along +x"""
    pts = [(l * t, -.55 * l * t * t + .18 * l * t, 0) for t in (0, .25, .5, .75, 1)]
    tube(pts, [.016, .014, .011, .008, .004], "#9aa84e", 3)
    for i in range(1, n + 1):
        t = i / (n + .5)
        w = .36 * math.sin(t * PI * .86 + .35) * l
        for s in (-1, 1):
            leaf(w, .055 * l, LEAF if (i + (s > 0)) % 3 else LEAF_L, l * t, -.55 * l * t * t + .18 * l * t, 0, ry=-s * 1.0, rz=-.45, droop=.12, fold=.1)


@prop
def mandat_floor():
    """origin = the lot's centre on the ground; floor top .50; four bamboo posts to 2.95; the bowl's stand front right (mandat.js SX+.9, SZ+.62)"""
    for x in (-1.55, -.52, .52, 1.55):
        for z in (-.9, 0, .9):
            bamboo((x, 0, z), (x, .43, z), .05, 1, 6, "#b8924a")
    for z in (-.9, 0, .9):
        bamboo((-1.65, .4, z), (1.65, .4, z), .045, 4, 6, "#b8924a")
    for i in range(20):
        x = -1.57 + i * 3.14 / 19
        bamboo((x, .455, -1.04 + R.random() * .05), (x, .455, 1.02 + R.random() * .06), .05, 1, 5, (BAMBOO, "#d3b06a", "#bf9950")[i % 3])
    for px in (-1.5, 1.5):
        for pz in (-.9, .9):
            bamboo((px, .02, pz * 1.06), (px, 2.98, pz * 1.06), .055, 6, 7)
            lash(px, .43, pz * 1.06, .068)
            lash(px, 2.86, pz * 1.06, .066)
    for pz in (-.954, .954):
        bamboo((-1.72, 2.86, pz), (1.72, 2.86, pz), .042, 5, 6)
    for px in (-1.5, 1.5):
        bamboo((px * 1.03, 2.94, -1.12), (px * 1.03, 2.94, 1.12), .038, 3, 6)
    bamboo((-1.5, .6, -.99), (0.1, 2.8, -.99), .032, 4, 5, "#b8924a")
    box(.34, .3, .34, "#a8432f", .9, .5, .62, bevel=.02)
    box(.42, .04, .42, "#d9a84a", .9, .8, .62)
    box(.36, .025, .345, "#d9a84a", .9, .6, .62, bevel=0)


@prop
def mandat_roof():
    """a striped plastic sheet tied over the beams, sagging between them; it slopes to the back"""
    n, cols = 12, ("#e0574f", "#fbf4e6", "#2f6fb0", "#fbf4e6", "#ffc83d", "#fbf4e6")
    for i in range(n):
        x0, x1 = -1.82 + i * 3.64 / n, -1.82 + (i + 1) * 3.64 / n

        def f(u, v, x0=x0, x1=x1):
            x = x0 + (x1 - x0) * u
            z = -1.2 + 2.4 * v
            sag = .13 * (1 - (x / 1.82) ** 2) * (1 - (2 * v - 1) ** 2)
            return (x, 3.02 + .1 * v - sag - (.09 if v in (0, 1) else 0) * (1 + .4 * math.sin(x * 5)), z)
        sheet(f, 1, 6, cols[i % 6])
    for x in (-1.7, 1.7):
        for z in (-1.12, 1.12):
            tube([(x, 2.98, z), (x * .9, 2.8, z * .86)], .008, ROPE, 3)


@prop
def mandat_fronds():
    """coconut fronds tied up the two front posts and over the beam"""
    for s in (-1, 1):
        for k, (y, tilt, l) in enumerate(((1.5, 1.25, .85), (2.35, 1.1, .95))):
            with put(s * 1.5, y, 1.03, ry=0 if s < 0 else PI, rz=tilt):
                frond(l, 8)
        lash(s * 1.5, 1.52, 1.01, .07)
        lash(s * 1.5, 2.37, 1.01, .07)
        with put(s * 1.45, 2.92, 1.04, ry=PI if s > 0 else 0, rz=.12):
            frond(1.25, 10)


# ------------------------------------------------------------------------------------------------------------------ ၁၃ အသံချဲ့စက်
@prop
def amp():
    """.38 × .72 × .36, the cone faces +z"""
    box(.38, .7, .34, "#4a3428", 0, .02, 0, bevel=.02)
    box(.33, .52, .02, "#26222b", 0, .17, .172, bevel=.006)
    for x in (-.12, .12):
        for z in (-.11, .11):
            box(.05, .025, .05, INK, x, 0, z, bevel=0)
    lathe([(.105, .0), (.118, .012), (.128, .0)], ALU, 18, 0, .33, .182, rx=PI / 2, close=False)
    lathe([(.105, .004), (.06, -.014), (.045, -.014), (.03, .006), (0, .012)], "#5f5766", 18, 0, .33, .182, rx=PI / 2, close=False, angle=20)
    lathe([(.038, 0), (.05, .01), (.055, 0)], ALU, 12, 0, .575, .182, rx=PI / 2, close=False)
    lathe([(.038, .0), (0, .014)], "#8f8794", 12, 0, .575, .182, rx=PI / 2, close=False)
    box(.33, .085, .012, "#d9c9a0", 0, .065, .172, bevel=0)
    for i, c in enumerate((INK, INK, INK, RED)):
        lathe([(0, 0), (.017, 0), (.014, .02), (0, .022)], c, 8, -.11 + i * .062, .107, .178, rx=PI / 2)
    box(.03, .03, .012, "#7fd06a", .135, .092, .18, bevel=0)
    for s in (-1, 1):
        for y in (.02, .69):
            for zz in (-1, 1):
                box(.045, .045, .045, ALU_D, s * .17, y - .008 if y < .1 else y - .008, zz * .15, bevel=.01)
        tube([(s * .19, .5, -.07), (s * .225, .52, -.07), (s * .225, .52, .07), (s * .19, .5, .07)], .012, "#8f8794", 5)
    ring(.07, .008, INK, .0, .73, -.06, seg=12, tseg=4)                # the cable, coiled on top
    ring(.062, .008, INK, .01, .744, -.055, seg=12, tseg=4)


# ------------------------------------------------------------------------------------------------------------------ ၁၄ မီးကြိုး
def bulb(x, y, z, c, s=1, rx=0, rz=0):
    with put(x, y, z, rx=rx, rz=rz, s=s):
        lathe([(0, 0), (.011, .002), (.011, .016)], LEAF_D, 6, close=False)
        lathe([(.011, .014), (.021, .034), (.014, .056), (0, .064)], c, 6, close=False, angle=80)


BULBS = ("#ffd23f", "#ff7a5c", "#ff8ad8", "#8ad26a")


@prop
def coil():
    """မီးကြိုး တစ်ခွေ: r .17, lying flat"""
    for k, (r, y, dx) in enumerate(((.15, .018, 0), (.165, .034, .01), (.14, .05, -.006), (.155, .064, .004))):
        with put(dx, y, 0, rx=.04 * (k - 1.5)):
            ring(r, .009, "#3f6a4a", 0, 0, 0, seg=13, tseg=3)
    for i in range(11):
        a = i / 11 * 2 * PI
        rr = .15 + .03 * (i % 2)
        bulb(math.cos(a) * rr, .045 + .02 * (i % 3), math.sin(a) * rr, BULBS[i % 4], 1.15, rx=math.sin(a) * 1.0, rz=-math.cos(a) * 1.0)
    for a in (.4, 2.6):
        ring(.03, .006, WHITE, math.cos(a) * .155, .04, math.sin(a) * .155, seg=6, tseg=3, rz=PI / 2)
    box(.045, .02, .03, INK, .21, .0, .06, bevel=.004)
    tube([(.15, .03, .05), (.19, .01, .06)], .007, "#3f6a4a", 4)


@prop
def lights_stall():
    """ကိုဇော့်ဆိုင်: 1.6 × .7, table top .72; a rail behind it with coils hanging; front = +z"""
    box(1.6, .05, .72, PLANK, 0, .67, 0)
    for x in (-.74, .74):
        for z in (-.3, .3):
            box(.06, .67, .06, WOOD_D, x, 0, z)
    sheet(lambda u, v: (-.8 + 1.6 * u, .7 - .45 * v, .372 + .012 * math.sin(u * 25) * v), 14, 1, "#4a6fa8")
    for x in (-.74, .74):
        tube([(x, 0, -.38), (x, 1.62, -.38)], .022, "#8f8794", 5)
    tube([(-.8, 1.6, -.38), (.8, 1.6, -.38)], .018, "#8f8794", 5)
    for i, x in enumerate((-.55, -.18, .2, .56)):
        with put(x, 1.36, -.36, rx=PI / 2):
            for r in (.15, .165):
                ring(r, .008, ("#3f6a4a", "#3a3540")[i % 2], 0, r * .1, 0, seg=12, tseg=3)
            for j in range(9):
                a = j / 9 * 2 * PI
                bulb(math.cos(a) * .16, .02, math.sin(a) * .16, BULBS[(i + j) % 4] if i % 2 else BULBS[i % 4], 1.1)
    with put(.52, .72, -.06, ry=-.2):              # a table fan
        lathe([(0, 0), (.1, 0), (.09, .025), (.03, .035), (.02, .15), (0, .15)], "#e9e1d2", 12)
        with put(0, .24, .03, rx=PI / 2):
            ring(.14, .006, "#8fa0b0", seg=16, tseg=3)
            ring(.09, .004, "#8fa0b0", 0, .025, 0, seg=12, tseg=3)
            for k in range(8):
                a = k / 8 * 2 * PI
                tube([(0, .035, 0), (math.cos(a) * .14, 0, math.sin(a) * .14)], .003, "#8fa0b0", 3, cap=False)
            for k in range(3):
                leaf(.12, .1, "#4a6fa8", 0, .0, 0, ry=k * 2.09, droop=.05, fold=.2, broad=.6)
            lathe([(0, -.08), (.04, -.07), (.045, 0), (0, .04)], "#e9e1d2", 10)
    box(.32, .035, .09, WHITE, -.05, .72, .2, bevel=.008)      # a power strip
    for i in range(4):
        box(.03, .008, .035, INK, -.155 + i * .07, .754, .2, bevel=0)
    tube([(-.21, .735, .2), (-.32, .73, .24), (-.4, .73, .1)], .007, INK, 4)


# --------------------------------------------------------------------------------------------------------------------- ၁၇ လှေကား
@prop
def ladder():
    """ဝါးလှေကား 2.6 high, rails at z ±.22 (set.js L.LADDER_WALL's axes); seven rungs pushed through"""
    for s in (-1, 1):
        bamboo((0, 0, s * .24), (0, 2.6, s * .2), .036, 5, 7)
    for i in range(1, 8):
        y = i * .32
        z = .24 - .04 * y / 2.6
        tube([(0, y, -z - .06), (0, y, z + .06)], .02, "#b8924a", 5)
        for s in (-1, 1):
            ring(.046, .008, ROPE, 0, y + .012, s * z, seg=7, tseg=3)


# ------------------------------------------------------------------------------------------------------------------- ၁၈ ငါးခြောက်
def dry_fish(s=1, c="#c99a58", fine=True, **k):
    """split open and flat, head and fork tail"""
    with put(**k):
        with put(s=s):
            bm = bmesh.new()
            out = [(-.115, 0), (-.07, .042), (-.01, .055), (.05, .034), (.085, .012), (.125, .042), (.115, 0), (.125, -.042), (.085, -.012), (.05, -.034), (-.01, -.055), (-.07, -.042)]
            top, bot = [[bm.verts.new(V(x, h, z)) for x, z in out] for h in (.012, 0)]
            n = len(out)
            mid = [bm.verts.new(V(x, .02, 0)) for x in (-.06, .0, .06)]
            for a, b, m in ((0, 1, 0), (1, 2, 0), (2, 3, 1), (3, 4, 2), (4, 5, 2), (5, 6, 2), (6, 7, 2), (7, 8, 2), (8, 9, 2), (9, 10, 1), (10, 11, 0), (11, 0, 0)):
                bm.faces.new((top[b], top[a], mid[m]))
            bm.faces.new((top[2], mid[0], mid[1]))
            bm.faces.new((mid[0], top[10], mid[1]))
            bm.faces.new((top[3], mid[1], mid[2]))
            bm.faces.new((mid[1], top[9], mid[2]))
            for i in range(n):
                bm.faces.new((top[i], top[(i + 1) % n], bot[(i + 1) % n], bot[i]))
            bm.faces.new(list(bot))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            emit(bm, c, False)
            if not fine:
                return
            for i in range(4):
                for t in (-1, 1):
                    tube([(-.03 + i * .026, .0215, t * .004), (-.044 + i * .026, .017, t * .034)], .0028, "#8f6230", 3, cap=False)
            for t in (-1, 1):
                ball(.009, WHITE, -.088, .016, t * .016, sub=1)
                ball(.005, INK, -.09, .023, t * .017, sub=1)


@prop
def dried_fish():
    """ငါးခြောက် ၃ ကောင် (r .14, .05 high)"""
    dry_fish(1, "#c99a58", x=0, y=0, z=.045, ry=.15)
    dry_fish(1, "#b98a4c", x=.01, y=0, z=-.055, ry=-.25)
    dry_fish(.95, "#d3a765", x=-.01, y=.02, z=0, ry=.6)


@prop
def dried_heap():
    """a tray's worth"""
    for i in range(9):
        a = i * 2.4
        rr = .13 if i < 6 else .05
        dry_fish(.85, ("#c99a58", "#b98a4c", "#d3a765")[i % 3], False, x=math.cos(a) * rr, y=.0 if i < 6 else .025, z=math.sin(a) * rr, ry=a, rz=.08)


# ----------------------------------------------------------------------------------------------------------------- ၁၉ မုန့်ဟင်းခါး
def small_bowl(x, y, z, c=WHITE, fill="#d9a04a"):
    lathe([(0, 0), (.035, 0), (.068, .04), (.064, .042), (.05, .03), (0, .03)], c, 10, x, y, z)
    lathe([(0, .036), (.057, .036)], fill, 10, x, y, z, close=False)


@prop
def mohinga_pot():
    """the big alu pot on its charcoal stove: r .3, 1.0 high, lid half off, a ladle in it"""
    lathe([(0, 0), (.24, 0), (.3, .3), (.31, .36), (.27, .37), (0, .37)], "#a0522d", 14, angle=30)
    box(.18, .12, .05, "#3b2a24", 0, .08, .25, bevel=0)
    box(.13, .05, .055, "#ff8a3a", 0, .09, .252, bevel=0)
    lathe([(.0, .38), (.25, .38), (.32, .46), (.33, .62), (.305, .8), (.31, .83), (.345, .85), (.34, .865), (.295, .84), (.29, .78), (0, .78)], "metalpot" + ALU, 18, angle=32)
    lathe([(0, .795), (.29, .795)], "#d99a45", 14, close=False)
    for i in range(6):
        ball(.028, ("#f1d9a0", "#e8b660", "#7cae54")[i % 3], math.cos(i * 2.4) * .06 * (i % 4), .797, math.sin(i * 2.4) * .06 * (i % 4), sy=.4)
    for s in (-1, 1):
        tube([(s * .325, .66, -.06), (s * .385, .68, -.05), (s * .385, .68, .05), (s * .325, .66, .06)], .012, ALU_D, 5)
    with put(.06, .84, 0, rz=.35):
        tube([(0, -.06, 0), (0, .3, 0)], .011, "#8a6a44", 5)
    lathe([(0, .05), (.03, .048), (.03, .03), (.29, .0), (.3, -.012)], "metalpot" + ALU, 16, -.2, .895, -.03, rz=.36, close=False)


@prop
def mohinga_counter():
    """.46 × .8, top .66: noodles in a basket, fritters, coriander, limes, a stack of bowls; front = +z"""
    box(.46, .05, .8, PLANK, 0, .61, 0)
    for x in (-.19, .19):
        for z in (-.35, .35):
            box(.05, .61, .05, WOOD_D, x, 0, z)
    box(.4, .035, .7, WOOD, 0, .2, 0)
    with put(-.07, .66, .24, s=.62):
        tray_dish(.27, .05, "#d9b878", "#a8803f", 14)
        for i in range(7):
            a = i * 2.4
            ring(.06, .021, "#f6ecd6", math.cos(a) * .1 * (i > 0), .05 + .03 * (i % 2), math.sin(a) * .1 * (i > 0), seg=8, tseg=4)
    with put(.0, .66, -.08, s=.6):
        tray_dish(.27, .05, "#d9b878", "#a8803f", 14)
        for i in range(9):
            a = i * 2.4
            box(.13, .045, .08, "#d9943a" if i % 2 else "#e6a94a", math.cos(a) * .12, .02 + (i % 3) * .035, math.sin(a) * .12, ry=a, bevel=.018)
    for k in range(5):
        lathe([(0, 0), (.035, 0), (.066, .036), (.06, .036), (0, .01)], WHITE, 10, -.1, .66 + k * .016, -.31)
    for i in range(4):
        ball(.022, "#8fbf4a", .1 + .03 * (i % 2), .68, -.27 - .03 * (i // 2))
    small_bowl(.13, .66, .1, "#c8553d", "#7cae54")
    small_bowl(.13, .66, .27, "#fbf4e6", "#d8342c")
    for i in range(3):
        box(.44, .12, .16, "#c8a070" if i % 2 else "#b98f60", 0, .235, -.24 + i * .24, bevel=.03)


@prop
def noodle_table():
    """the eaters' low table: .6 × .5, .30 high, two bowls, spoons, a jar"""
    box(.6, .035, .5, "tinttable#2f6fb0", 0, .265, 0, bevel=.014)
    for x in (-.25, .25):
        for z in (-.2, .2):
            box(.045, .265, .045, "tinttable#2f6fb0", x, 0, z, bevel=.008, taper=(1.2, 1.2))
    for s in (-1, 1):
        small_bowl(s * .15, .3, .02)
        tube([(s * .15 + .03, .345, .02), (s * .15 + .09, .365, .06)], .006, ALU, 4)
    lathe([(0, 0), (.028, 0), (.028, .055), (.018, .06), (.018, .07), (0, .07)], "#c8553d", 8, 0, .3, -.15)


# ---------------------------------------------------------------------------------------------------------------- ၂၀ လက်ဖက်ရည်ဆိုင်
@prop
def tea_table():
    """ပလတ်စတစ် စားပွဲပု .6 × .76, .58 high"""
    box(.6, .035, .76, "tinttable#2f6fb0", 0, .545, 0, bevel=.016)
    box(.52, .05, .68, "tinttable#2f6fb0", 0, .5, 0, bevel=.01)
    for x in (-.24, .24):
        for z in (-.31, .31):
            box(.055, .52, .055, "tinttable#2f6fb0", x * 1.06, 0, z * 1.05, bevel=.01, taper=(1.25, 1.25))


@prop
def tea_stool():
    """ခုံပု: seat top .37, .36 wide"""
    box(.34, .035, .32, "tintstool#c8553d", 0, .335, 0, bevel=.016)
    for x in (-1, 1):
        for z in (-1, 1):
            box(.05, .34, .05, "tintstool#c8553d", x * .145, 0, z * .135, bevel=.01, taper=(1.2, 1.2))
    for x in (-1, 1):
        box(.02, .035, .25, "tintstool#c8553d", x * .145, .13, 0, bevel=0)
    box(.12, .004, .03, "#7a2f24", 0, .3705, 0, bevel=0)


@prop
def tea_set():
    """on the table (y 0 = its top): a green-tea pot, three cups, a red tissue box, a plate of ဝက်အူ cakes"""
    lathe([(0, 0), (.062, 0), (.078, .03), (.08, .09), (.06, .135), (.045, .145), (.045, .152), (.02, .166), (.02, .178), (0, .182)], "tintteapot#4f7fd0", 14, -.08, 0, .1)
    tube([(-.15, .04, .1), (-.19, .08, .1), (-.2, .125, .1)], [.018, .014, .01], "tintteapot#4f7fd0", 6)
    tube([(-.005, .11, .1), (.035, .12, .1), (.04, .07, .1), (0, .045, .1)], .009, "tintteapot#4f7fd0", 5)
    for x, z in ((.1, .22), (.12, -.05), (-.14, -.12)):
        lathe([(0, 0), (.026, 0), (.036, .045), (.032, .046), (.03, .034), (0, .034)], WHITE, 10, x, 0, z)
        lathe([(0, .036), (.031, .036)], "#b9783a", 8, x, 0, z, close=False)
    box(.13, .07, .1, "#d0342c", .12, 0, .08, bevel=.012)
    leaf(.06, .05, WHITE, .12, .07, .08, rz=1.3, droop=.3)
    lathe([(0, 0), (.05, 0), (.085, .012), (.08, .016), (0, .008)], WHITE, 14, .02, 0, -.22)
    for i in range(3):
        box(.06, .026, .04, "#d9973a", .02 + math.cos(i * 2.1) * .03, .012, -.22 + math.sin(i * 2.1) * .03, ry=i, bevel=.01)


# ------------------------------------------------------------------------------------------------------------- ၂၁ ဆွမ်းဗန်း · ၂၂ ခြင်း
@prop
def offering():
    """a lacquer tray on a foot: a covered rice bowl, two curry pots, fruit, a padauk sprig (r .24)"""
    lathe([(0, 0), (.12, 0), (.1, .03), (.2, .045), (.24, .065), (.232, .072), (.19, .058), (0, .058)], "#9a2f26", 18, angle=30)
    ring(.237, .006, "#d9a84a", 0, .07, 0, seg=18, tseg=3)
    lathe([(0, .058), (.055, .058), (.085, .115), (.05, .15), (.015, .165), (.015, .18), (0, .185)], WHITE, 12, -.09, 0, .02)
    for z in (-.09, .09):
        lathe([(0, .058), (.042, .058), (.05, .1), (.03, .118), (.01, .122), (0, .134)], "metalcurry#d9a84a", 10, .09, 0, z)
    for i in range(3):
        ball(.03, "#f08a2c", .02 + (i % 2) * .05, .085, -.13 + i * .03)
    floret(.045, PADAUK, x=.05, y=.12, z=.0)
    floret(.04, PADAUK_L, x=.1, y=.12, z=.01, rz=-.6)
    floret(.04, PADAUK, x=.07, y=.14, z=.03, rx=.5)
    leaf(.1, .05, LEAF, .06, .11, .02, ry=-1)


@prop
def basket_plastic():
    """ပလတ်စတစ်ကြိုး ရက်ခြင်း: .30 × .15, .24 high + two handles (top .44); origin = the top of the handles (it hangs from a hand)"""
    with put(0, -.44, 0):
        cells, rows = 6, 5
        for side, (w, d) in enumerate(((.3, .15), (.15, .3))):
            for s in (-1, 1):
                for i in range(cells if side == 0 else 3):
                    for j in range(rows):
                        n = cells if side == 0 else 3
                        t = (i + .5) / n - .5
                        flare = 1 + .12 * j / rows
                        c = ("tintweave#e0574f", "tintweavb#ffc83d")[(i + j) % 2]
                        cw = w / n
                        if side == 0:
                            box(cw * flare, .046, .008, c, t * w * flare, .0 + j * .046, s * d / 2 * flare, bevel=0)
                        else:
                            box(.008, .046, cw * flare, c, s * d * flare / 2 * 1.0, j * .046, t * w * flare, bevel=0)
        box(.29, .01, .14, "tintweave#e0574f", 0, 0, 0, bevel=0)
        ringpts = [(-.17, .235, -.086), (.17, .235, -.086), (.17, .235, .086), (-.17, .235, .086)]
        tube(ringpts, .011, "tintweave#e0574f", 5, closed=True)
        for s in (-1, 1):
            tube([(-.09, .22, s * .084), (-.08, .36, s * .05), (0, .435, s * .015), (.08, .36, s * .05), (.09, .22, s * .084)], .009, WHITE, 5)
        for i in range(7):                      # what she bought
            leaf(.13, .05, LEAF if i % 2 else LEAF_L, -.1 + i * .02, .2, 0, ry=i * 2.4, rz=.9)
        ball(.045, "#e0452f", .07, .22, .02)
        ball(.045, "#e0452f", .1, .215, -.03)


@prop
def basket_bamboo():
    """သူရ့ ဟင်းရွက်ခြင်း: r .17, .17 high, a hoop handle, greens heaped so a bowl can hide under them; origin = the handle's top (.40)"""
    with put(0, -.4, 0):
        basket_wall(.12, .175, .17, "#c99c5c", "#a07238", 16, 4, .7)
        tube([(.172 * math.cos(a), .165 + .235 * math.sin(a), 0) for a in (i / 9 * PI for i in range(10))], .011, "#a07238", 5)
        for i in range(15):
            a = i * 2.4
            leaf(.15, .055, (LEAF_D, LEAF, LEAF_L)[i % 3], math.cos(a) * .05, .16 + .02 * (i % 3), math.sin(a) * .05, ry=-a, rz=.35 + .3 * (i % 2))
        ball(.04, "#e0452f", .06, .19, .07)
        ball(.034, "#6a3a86", -.07, .19, .06, sx=1.5)


# ---------------------------------------------------------------------------------------------------------------- ၂၃ ပုသိမ်ထီး
@prop
def umbrella_open():
    """ပုသိမ်ထီး: origin .45 above the hand; the canopy r .56, its rim at y .66, its top .86"""
    n = 16
    tube([(0, -.62, 0), (0, .84, 0)], .013, "#b98a4a", 6)
    ball(.022, "#7a4a2e", 0, -.63, 0)
    lathe([(.56, .655), (.38, .755), (.18, .83), (.035, .86)], "leaftop#b8352a", n, wave=lambda i, k: 1 if k else (1.0 if i % 2 else .975), close=False, angle=20)
    ring(.555, .008, "#e0b04a", 0, .655, 0, seg=n, tseg=3)
    lathe([(.3, .7885), (.27, .803)], "#e0b04a", n, close=False)
    lathe([(.045, .855), (.03, .89), (.008, .92), (0, .925)], INK, 8)
    for i in range(n):
        a = i / n * 2 * PI
        tube([(.02 * math.cos(a), .82, .02 * math.sin(a)), (.54 * math.cos(a), .652, .54 * math.sin(a))], .005, "#d9b06a", 3, cap=False)
        if i % 2 == 0:
            tube([(.015 * math.cos(a), .56, .015 * math.sin(a)), (.28 * math.cos(a), .735, .28 * math.sin(a))], .004, "#d9b06a", 3, cap=False)
    lathe([(0, .54), (.026, .54), (.026, .58), (0, .58)], INK, 8)


@prop
def umbrella_closed():
    """folded, point down: origin = the hand at its handle (the old cane's length, .48)"""
    lathe([(0, -.49), (.008, -.47), (.022, -.44), (.045, -.14), (.03, -.09), (0, -.085)], "#b8352a", 16, wave=lambda i, k: 1 if i % 2 else .82, angle=20)
    ring(.036, .006, "#e0b04a", 0, -.18, 0, seg=10, tseg=3)
    tube([(0, -.1, 0), (0, .04, 0)], .012, "#b98a4a", 6)
    ball(.02, "#7a4a2e", 0, .045, 0)


# --------------------------------------------------------------------------------------------------------------- ၂၄ အိမ်ထဲ · ဘုရားစင်
@prop
def shrine():
    """ဘုရားစင်: a wall shelf .84 wide (y 0 = its top), a gilded back, a plain image in outline, two vases (the game adds padauk), water, lamps"""
    box(.84, .045, .44, "#6b3a2a", 0, -.045, 0)
    box(.84, .05, .02, "#d9a84a", 0, -.05, .22, bevel=.004)
    for s in (-1, 1):
        box(.04, .16, .3, "#6b3a2a", s * .33, -.2, -.04, bevel=.01)
        box(.035, .62, .035, "#d9a84a", s * .33, 0, -.17)
    box(.66, .58, .02, "#8a2f28", 0, 0, -.19, bevel=0)
    for k, (w, y) in enumerate(((.8, .58), (.56, .645), (.32, .705))):          # a stepped gable
        box(w, .05, .06, "#d9a84a", 0, y, -.17, taper=(.86, 1))
    lathe([(0, 0), (.03, 0), (.012, .06), (0, .12)], "#e6bc5c", 8, 0, .755, -.17)
    G = "#e6bc5c"
    lathe([(0, 0), (.13, 0), (.14, .02), (.115, .045), (.125, .07), (0, .07)], "#c8902f", 16, 0, 0, -.03, wave=lambda i, k: 1 if i % 2 else .95, sz=.8)    # lotus seat
    ball(.1, G, 0, .1, -.02, sx=1.22, sy=.42, sz=.78, sub=2)                     # folded legs
    lathe([(0, .09), (.075, .1), (.062, .15), (.078, .215), (.05, .245), (.024, .26), (.024, .28)], G, 12, 0, 0, -.04, sz=.66, angle=80)
    for s in (-1, 1):
        tube([(s * .072, .222, -.04), (s * .092, .16, -.02), (s * .05, .115, .03)], [.021, .018, .013], G, 6)
    ball(.041, G, 0, .305, -.035, sy=1.18, sub=2)
    ball(.021, G, 0, .352, -.04)
    lathe([(0, 0), (.007, 0), (0, .03)], G, 6, 0, .366, -.04)
    for s in (-1, 1):
        lathe([(0, 0), (.028, 0), (.045, .05), (.024, .1), (.034, .125), (.026, .12), (0, .1)], WHITE, 12, s * .27, 0, .02)
        lathe([(0, 0), (.02, 0), (.026, .045), (.022, .046), (0, .036)], "#e8eef2", 8, s * .15, 0, .13)
        lathe([(0, 0), (.02, 0), (.006, .02), (.009, .05), (0, .052)], "#d9a84a", 8, s * .36, 0, .13)
        lathe([(0, .05), (.007, .058), (0, .078)], "#ffb347", 6, s * .36, 0, .13)
    lathe([(0, 0), (.02, 0), (.026, .045), (.022, .046), (0, .036)], "#e8eef2", 8, 0, 0, .14)


@prop
def bedding():
    """ဖျာ 1.5 × 2.1, two plump pillows at −z, a folded blanket, a rolled mosquito net"""
    for i in range(10):
        box(.15, .018, 2.1, "#e6cf8f" if i % 2 else "#d3b872", -.675 + i * .15, 0, 0, bevel=0)
    for z in (-1.035, 1.035):
        box(1.52, .022, .05, "#a8432f", 0, 0, z, bevel=0)
    for x in (-.735, .735):
        box(.05, .021, 2.1, "#a8432f", x, 0, 0, bevel=0)
    for s in (-1, 1):
        with put(s * .36, .075, -.82, ry=s * .08):
            box(.52, .13, .34, WHITE if s < 0 else "#f1c2b8", 0, -.055, 0, bevel=.06, seg=2)
    for k in range(3):
        box(1.1 - k * .04, .045, .44 - k * .03, ("#c86a6a", "#d98a7a", "#c86a6a")[k], .02, .02 + k * .043, .72, bevel=.02)
    for x in (-.4, 0, .4):
        box(.06, .004, .39, CREAM, x + .02, .152, .72, bevel=0)


# ----------------------------------------------------------------------------------------------------------------------- ၂၅ ကားဟောင်း
@prop
def car():
    """a round old saloon, nose +z: 1.2 × 2.7, the roof flat at 1.17 (Shwe Wa's perch); the plate goes at z 1.42"""
    P, T = "tintpaint#ece5d4", "#a8a294"
    side = [(-1.33, .42), (-1.33, .62), (-1.24, .72), (-.86, .755), (.5, .755), (1.2, .7), (1.33, .6), (1.34, .42)]

    def hull(prof, y0, hw, col, tuck=.05, seg=None):
        """extrude a side profile (z, y) across x with rounded shoulders"""
        bm = bmesh.new()
        xs = [(-hw, 0), (-hw + tuck, 1), (hw - tuck, 1), (hw, 0)]
        rows = []
        for x, k in xs:
            row = [bm.verts.new(V(x, y0, prof[0][0]))] + [bm.verts.new(V(x, y - (0 if k else tuck * .9), z * (1 if k else .985))) for z, y in prof] + [bm.verts.new(V(x, y0, prof[-1][0]))]
            rows.append(row)
        for a, b in zip(rows, rows[1:]):
            for i in range(len(a) - 1):
                bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
        bm.faces.new(rows[0])
        bm.faces.new(list(reversed(rows[-1])))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        emit(bm, col, True, 42)
    hull(side, .24, .6, P)
    hull([(-.93, .74), (-.7, 1.13), (-.6, 1.17), (.36, 1.17), (.46, 1.13), (.72, .74)], .72, .54, P, .06)
    glass = "#46506a"
    for s in (-1, 1):                              # side windows, the pillar between them
        bm = bmesh.new()
        for q in (((-.78, .79), (-.62, 1.08), (-.16, 1.08), (-.16, .79)), ((-.1, .79), (-.1, 1.08), (.36, 1.08), (.58, .79))):
            vs = [bm.verts.new(V(s * (.546 - (y - .74) * .02), y, z)) for z, y in q]
            bm.faces.new(vs if s < 0 else list(reversed(vs)))
        emit(bm, "leafglass" + glass, False)
        for z in (-.12, .62, -.8):
            box(.006, .4, .012, T, s * .601, .3, z, bevel=0)
        for z in (.02, -.62):
            box(.02, .025, .1, "#c9ccd2", s * .608, .62, z, bevel=.005)
        box(.006, .03, 2.3, T, s * .603, .5, 0, bevel=0)
        box(.1, .07, .05, P, s * .6, .8, .5, bevel=.015)
        for zz in (-.85, .85):
            with put(s * .555, .24, zz, rz=PI / 2):
                lathe([(0, -.07), (.17, -.07), (.24, -.05), (.24, .05), (.17, .07), (0, .07)], INK, 16, angle=30)
                lathe([(0, s * -.088), (.05, s * -.085), (.13, s * -.074), (.14, s * -.06)], "#cfd3d8", 12, close=False, angle=50)
            with put(s * .602, .24, zz, rx=0, rz=PI / 2):          # the wheel arch
                bm = bmesh.new()
                n = 9
                o = [bm.verts.new(V(math.sin(a) * .3, 0, math.cos(a) * .3)) for a in (i / (n - 1) * PI for i in range(n))]
                bm.faces.new(o)
                emit(bm, "leafarch#2f2a30", False)
    for z0, y0, z1, y1 in ((-.955, .79, -.735, 1.1), (.735, .79, .49, 1.1)):         # rear and front glass
        bm = bmesh.new()
        vs = [bm.verts.new(V(*p)) for p in ((-.45, y0, z0), (.45, y0, z0), (.41, y1, z1), (-.41, y1, z1))]
        bm.faces.new(vs if z0 > 0 else list(reversed(vs)))
        emit(bm, "leafglass" + glass, False)
    for z, s in ((1.36, 1), (-1.36, -1)):
        box(1.2, .1, .09, "#d3d6da", 0, .3, z, bevel=.03, seg=2)
        for x in (-.44, .44):
            if s > 0:
                lathe([(.085, 0), (.09, .015), (.07, .025)], "#d3d6da", 14, x, .55, 1.325, rx=PI / 2, close=False)
                lathe([(.074, .012), (0, .04)], "#fff3cf", 14, x, .55, 1.325, rx=PI / 2, close=False, angle=60)
                box(.1, .045, .03, "#f0953a", x, .425, 1.325, bevel=.01)
            else:
                box(.17, .12, .04, "#c23a34", x, .5, -1.32, bevel=.02)
    box(.56, .13, .03, "#3b3840", 0, .49, 1.325, bevel=.01)
    for i in range(4):
        box(.54, .012, .012, "#d3d6da", 0, .505 + i * .03, 1.342, bevel=0)
    for x in (-.18, .12):
        tube([(x, .785, .75), (x + .22, .93, .64)], .007, INK, 3)
    box(.17, .006, .3, "#c9a184", .33, .754, .95, bevel=0)               # a rusty patch


# -------------------------------------------------------------------------------------------------------------------- ၂၆ ကုန်စုံဆိုင်
@prop
def grocer_counter():
    """1.1 × .4, top .72; jars of sweets, eggs, snack strips on a rail over it, paper flags for sale; front = +z"""
    box(1.1, .68, .36, "#8fb09a", 0, 0, 0)
    box(1.0, .5, .012, "#7a9c86", 0, .09, .18, bevel=0)
    box(1.16, .04, .42, WOOD, 0, .68, 0)
    for i, (x, c) in enumerate(((-.44, "#e0574f"), (-.29, "#ffc83d"), (-.14, "#8ad26a"))):
        lathe([(0, 0), (.055, 0), (.062, .02), (.062, .11), (.045, .125)], c, 10, x, .72, -.02, close=False)
        lathe([(0, .16), (.046, .155), (.05, .125), (.045, .12)], RED, 10, x, .72, -.02, close=False)
    for x in (-.53, .53):
        tube([(x, .7, -.17), (x, 1.36, -.17)], .013, "#8f8794", 5)
    tube([(-.56, 1.35, -.17), (.56, 1.35, -.17)], .012, "#8f8794", 5)
    cols = ("#e0574f", "#ffc83d", "#7a4a9a", "#f08a3c", "#5f9a4a")
    for i in range(6):                             # strips of little snack packets
        for k in range(4):
            box(.105, .085, .014, cols[(i * 2 + k // 2) % 5], -.45 + i * .125, 1.25 - k * .092, -.155 + .006 * (k % 2), bevel=.01, rz=.03 * (-1) ** k)
    tube([(.3, 1.33, -.15), (.42, 1.22, -.13), (.54, 1.33, -.15)], .004, WHITE, 3)
    for i in range(5):                             # what you came for: paper flags on a string
        x = .31 + i * .052
        y = 1.31 - .1 * math.sin((i + .4) / 4.8 * PI)
        sheet(lambda u, v, x=x, y=y: (x - .022 + .044 * u + (.022 - .044 * u) * v, y - .085 * v, -.13), 1, 1, cols[(i + 1) % 5])


@prop
def rice_sack():
    """ဆန်အိတ်: slumped, a rolled open top full of rice (r .25, .46 high)"""
    lathe([(0, 0), (.2, 0), (.26, .05), (.265, .2), (.24, .34), (.225, .38), (.245, .41), (.24, .44), (.215, .43), (.2, .38), (0, .38)], "#e9e1d2", 14, wave=lambda i, k: 1 + .03 * math.sin(i * 2.7 + k), angle=60)
    lathe([(0, .425), (.1, .41), (.205, .385)], "#fffaf0", 12, close=False, angle=80)
    sheet(lambda u, v: (.27 * math.sin((u - .5) * 1.1), .13 + v * .13, .275 * math.cos((u - .5) * 1.1)), 4, 1, "#4a6fa8")
    lathe([(0, 0), (.035, 0), (.05, .05), (.046, .05), (0, .02)], "metalcan" + ALU, 8, .06, .41, .03, rz=.5)


@prop
def soda_crate():
    """.5 × .4, .3 high: a slatted crate with bottles standing in it"""
    c = "tintcrate#e0574f"
    box(.5, .03, .4, c, 0, 0, 0, bevel=0)
    for y in (.05, .15):
        for s in (-1, 1):
            box(.5, .07, .02, c, 0, y, s * .19, bevel=.006)
            box(.02, .07, .4, c, s * .24, y, 0, bevel=.006)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(.04, .22, .04, c, sx * .235, 0, sz * .185, bevel=.006)
    for i in range(4):
        for j in range(3):
            g = ("#7a4a24", "#5f9a5a", "#e8842c")[(i + j) % 3]
            lathe([(.045, .03), (.045, .17), (.016, .235), (.016, .27)], g, 7, -.17 + i * .113, 0, -.12 + j * .12, close=False, angle=50)
            lathe([(.02, .262), (.02, .282), (0, .285)], "#d9dde3", 7, -.17 + i * .113, 0, -.12 + j * .12, close=False)


# =========================================================================================================================== build
# ------------------------------------------------------------------------------------------------------------- ၂၇ ကြံရည်လှည်း · ၂၉ ကွမ်းယာ
@prop
def sugarcane():
    """the press on its cart, facing +z: canes go in on the left, the big wheel turns the rollers; juice in glasses on the right"""
    GREEN, IRON, IRON_D = "#3f7a4a", "#3f6fa8", "#2c5080"
    box(1.12, .4, .56, GREEN, 0, .32, 0, .02)
    for i in range(4):
        box(.006, .34, .01, "#2f5f3a", -.33 + i * .22, .35, .281, 0)
    box(1.24, .04, .66, PLANK, 0, .72, 0, .01)
    for sx in (-1, 1):                                        # two cart wheels at the sides, two legs at the back
        ring(.2, .028, INK, sx * .6, .22, .08, seg=14, tseg=5, rz=PI / 2)
        for k in range(3):
            tube([(sx * .6, .22 + .19 * math.cos(k * PI / 3), .08 + .19 * math.sin(k * PI / 3)), (sx * .6, .22 - .19 * math.cos(k * PI / 3), .08 - .19 * math.sin(k * PI / 3))], .011, ALU_D, 4, cap=False)
        box(.05, .32, .05, WOOD_D, sx * .5, 0, -.22, .006)
    # the press: two iron cheeks, three rollers between them, a spout
    for z in (-.17, .1):
        box(.4, .5, .05, IRON, -.02, .76, z, .02, taper=(.72, 1))
    box(.46, .05, .4, IRON_D, -.02, .755, -.035, .01)
    box(.26, .05, .34, IRON_D, -.02, 1.25, -.035, .012)
    for x, y in ((-.02, 1.13), (-.095, .985), (.055, .985)):
        tube([(x, y, -.15), (x, y, .08)], .066, "metalroll" + ALU, 10)
    box(.3, .02, .2, ALU, .2, .87, -.035, .004, rz=-.35)
    # the flywheel, on the street side
    ring(.29, .028, RED, -.02, 1.1, .2, seg=20, tseg=5, rx=PI / 2)
    for k in range(3):
        a = k * PI / 3 + .3
        tube([(-.02 - .28 * math.cos(a), 1.1 - .28 * math.sin(a), .2), (-.02 + .28 * math.cos(a), 1.1 + .28 * math.sin(a), .2)], .016, RED, 5, cap=False)
    tube([(-.02, 1.1, .08), (-.02, 1.1, .235)], .04, INK, 8)
    tube([(.17, 1.31, .2), (.17, 1.31, .33)], .018, WOOD_D, 6)     # its handle
    for i in range(11):                                       # a flower garland over the top
        t = i / 10 * 2 - 1
        ball(.024, PADAUK if i % 2 else WHITE, -.02 + t * .17, 1.31 - .1 * t * t, .15, sub=0)
    # the canes: one going through, a tub of them waiting
    CANE, CANE_D = "#a8a24e", "#7d4a5a"
    bamboo((-.62, 1.1, -.03), (-.12, 1.055, -.03), .024, 3, 6, CANE)
    lathe([(0, .76), (.13, .76), (.155, 1.0), (.135, 1.0), (.12, .8), (0, .8)], WOOD, 12, -.43, 0, -.1)
    for i in range(8):
        a = i * 2.4
        x, z = -.43 + .07 * math.cos(a), -.1 + .07 * math.sin(a)
        bamboo((x, .8, z), (x + .12 * math.cos(a), 1.62 + .16 * math.sin(i * 1.7), z + .1 * math.sin(a)), .023, 4, 5, CANE if i % 3 else CANE_D)
    # the juice: a steel jug under the spout, three glasses
    lathe([(0, .76), (.07, .76), (.085, .8), (.07, .9), (.08, .92), (.07, .92), (.06, .88), (0, .88)], "metaljug" + STEEL, 12, .3, 0, -.03)
    for i in range(3):
        x, z = .33 + i * .1, .2 - (i % 2) * .07
        lathe([(0, .76), (.028, .76), (.037, .865), (0, .865)], "#d6cf6a", 9, x, 0, z)
        lathe([(.0375, .865), (.039, .885), (.034, .885), (.034, .866)], "#eef3e6", 9, x, 0, z, close=False)


@prop
def sugarcane_shade():
    """the press's big umbrella, red, blue, yellow, cream; apart, because it fades when the camera gets close (same origin as the press)"""
    n, cx, cz = 12, .46, -.24
    tube([(cx, .4, cz), (cx, 2.32, cz)], .02, ALU_D, 6)
    for k, c in enumerate(("#c8553d", "#3f6fa8", "#f2c14e", "#f4e6c8")):
        bm = bmesh.new()
        for i in range(k, n, 4):
            a = [(i + j / 2) / n * 2 * PI for j in range(3)]
            p = lambda r, y, t: bm.verts.new(V(r * math.cos(t), y, r * math.sin(t)))
            top, mid, low = p(0, .34, 0), [p(.52, .22, t) for t in (a[0], a[2])], [p(1.0, -.01, a[0]), p(.95, .02, a[1]), p(1.0, -.01, a[2])]
            for f in ((top, mid[1], mid[0]), (mid[0], mid[1], low[2], low[1], low[0])):
                bm.faces.new(f)
        with put(cx, 1.98, cz):
            emit(bm, "leafshade" + c, True, 30)
    ball(.03, INK, cx, 2.34, cz)


@prop
def betel():
    """ကွမ်းယာ: what stands on the counter (.94 × .54, y 0 = its top): stacks of leaves in a round tray, lime, tins, areca nuts, rolled quids"""
    box(.95, .035, .55, "#a8744a", 0, 0, 0, .008)
    with put(-.2, .035, .03):
        tray_dish(.2, .035, ALU, ALU_D, 16)
        for k, (x, z) in enumerate(((-.075, .02), (.085, -.02))):
            for h in range(5):                                # each layer: a ring of heart leaves, tips out
                for i in range(5):
                    a = i / 5 * 2 * PI + h * .63 + k
                    leaf(.112 - h * .006, .1, (LEAF, LEAF_D, LEAF_L)[(i + h) % 3], x, .03 + h * .026, z, ry=a, droop=.1, fold=.1, broad=.35)
    with put(.12, .035, -.13):                                # the lime pot and its stick
        lathe([(0, 0), (.04, 0), (.055, .035), (.045, .08), (.05, .09), (.035, .09), (.03, .075), (0, .075)], WHITE, 10)
        tube([(.01, .07, 0), (.05, .19, .02)], .007, WOOD_D, 4)
    for i, (c, h) in enumerate((("#c8553d", .1), ("#3f6fa8", .13), ("#f2c14e", .09), ("#4f8f5a", .12))):
        x, z = .22 + (i % 2) * .1 + (i // 2) * .05, -.17 + (i // 2) * .11
        lathe([(0, 0), (.042, 0), (.042, h), (0, h)], c, 10, x, .035, z)
        lathe([(0, h), (.045, h), (.045, h + .018), (0, h + .018)], STEEL, 10, x, .035, z)
    with put(.12, .035, .13):                                 # areca nuts
        lathe([(0, 0), (.055, 0), (.075, .05), (.066, .05), (.05, .03), (0, .03)], "#b8924a", 12)
        for i in range(7):
            ball(.02, ("#a8643a", "#c08a4a")[i % 2], (0 if i == 6 else .038 * math.cos(i * 1.05)), .045 + (.022 if i == 6 else 0), (0 if i == 6 else .038 * math.sin(i * 1.05)), sub=1)
    with put(.33, .035, .14):                                 # a plate of finished ones
        lathe([(0, 0), (.06, 0), (.085, .016), (.08, .016), (0, .008)], WHITE, 12)
        for i in range(4):
            box(.042, .026, .034, (LEAF, LEAF_D)[i % 2], (i % 2 - .5) * .05, .012, (i // 2 - .5) * .045, .008, ry=i * .5)


def count(o):
    o.data.calc_loop_triangles()
    return len(o.data.loop_triangles)


def build_all(only=None):
    out = {}
    for name, fn in PROPS.items():
        if only and name not in only:
            continue
        CUR.clear()
        R.seed(name)
        fn()
        root = bpy.data.objects.new(name, None)
        bpy.context.scene.collection.objects.link(root)
        tris = 0
        by = {}
        for o in CUR:
            by.setdefault(o.data.materials[0].name, []).append(o)
        for mn, obs in by.items():
            bpy.ops.object.select_all(action="DESELECT")
            for o in obs:
                o.select_set(True)
            bpy.context.view_layer.objects.active = obs[0]
            if len(obs) > 1:
                bpy.ops.object.join()
            obs[0].name = name + "__" + mn
            obs[0].data.name = obs[0].name
            obs[0].parent = root
            tris += count(obs[0])
        out[name] = tris
    return out


def preview(folder, names):
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sh = sc.display.shading
    sh.light, sh.color_type, sh.show_shadows, sh.show_cavity = "STUDIO", "MATERIAL", False, True
    sc.display.render_aa = "8"
    sc.render.resolution_x = sc.render.resolution_y = 360
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Standard"
    sc.world = bpy.data.worlds.new("w")
    sc.world.color = (.75, .7, .66)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.lens = 70
    sc.collection.objects.link(cam)
    sc.camera = cam
    for n in PROPS:
        for c in bpy.data.objects[n].children:
            c.hide_render = True
    for n in names:
        kids = bpy.data.objects[n].children
        for c in kids:
            c.hide_render = False
        pts = [c.matrix_world @ v.co for c in kids for v in c.data.vertices]
        lo, hi = Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)])
        mid, rad = (lo + hi) / 2, (hi - lo).length / 2
        d = Vector((.55, -.78, .5)).normalized() * rad / math.sin(math.atan(18 / 70)) * 1.02
        cam.location = mid + d
        cam.data.clip_end = 100
        cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
        sc.render.filepath = os.path.join(folder, n + ".png")
        bpy.ops.render.render(write_still=True)
        for c in kids:
            c.hide_render = True


def squeeze(path):
    """half the file: positions as 16-bit, normals as 8-bit (KHR_mesh_quantization, which three.js reads); a scale on each mesh's node undoes it"""
    import json
    import struct

    import numpy as np
    d = open(path, "rb").read()
    n = struct.unpack("<I", d[12:16])[0]
    j, blob = json.loads(d[20:20 + n]), d[28 + n:]
    size, kind = {"VEC3": 3, "SCALAR": 1}, {5126: np.float32, 5123: np.uint16, 5125: np.uint32}

    def read(i):
        a, v = j["accessors"][i], j["bufferViews"][j["accessors"][i]["bufferView"]]
        t = kind[a["componentType"]]
        return np.frombuffer(blob, t, a["count"] * size[a["type"]], v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, size[a["type"]])
    out, views, accs = bytearray(), [], []

    def add(arr, ctype, typ, stride=None, **k):
        while len(out) % 4:
            out.append(0)
        v = dict(buffer=0, byteOffset=len(out), byteLength=arr.nbytes, target=34962 if stride else 34963)
        if stride:
            v["byteStride"] = stride
        views.append(v)
        out.extend(arr.tobytes())
        accs.append(dict(bufferView=len(views) - 1, componentType=ctype, count=len(arr), type=typ, **k))
        return len(accs) - 1
    for node in j["nodes"]:
        if "mesh" not in node:
            continue
        assert not {"translation", "rotation", "scale", "matrix"} & node.keys(), node
        prims, big = j["meshes"][node["mesh"]]["primitives"], 0
        for p in prims:
            big = max(big, float(np.abs(read(p["attributes"]["POSITION"])).max()))
        node["scale"] = [big] * 3
        for p in prims:
            q = np.zeros((len(read(p["attributes"]["POSITION"])), 4), np.int16)
            q[:, :3] = np.round(read(p["attributes"]["POSITION"]) / big * 32767)
            m = np.zeros((len(q), 4), np.int8)
            m[:, :3] = np.round(read(p["attributes"]["NORMAL"]) * 127)
            ix = read(p["indices"]).astype(np.uint16 if len(q) < 65535 else np.uint32)
            p["attributes"] = dict(
                POSITION=add(q, 5122, "VEC3", 8, normalized=True, min=q[:, :3].min(0).tolist(), max=q[:, :3].max(0).tolist()),
                NORMAL=add(m, 5120, "VEC3", 4, normalized=True))
            p["indices"] = add(ix, 5123 if ix.dtype == np.uint16 else 5125, "SCALAR")
    while len(out) % 4:
        out.append(0)
    j.update(bufferViews=views, accessors=accs, buffers=[dict(byteLength=len(out))])
    for k in ("extensionsUsed", "extensionsRequired"):
        j[k] = sorted(set(j.get(k, [])) | {"KHR_mesh_quantization"})
    js = json.dumps(j, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(out), 0x004E4942) + out)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris = build_all()
    for n, t in tris.items():
        print("TRIS %-18s %5d" % (n, t))
    print("TOTAL", sum(tris.values()), "in", len(tris), "props")
    if "--preview" in argv:
        folder = argv[argv.index("--preview") + 1]
        os.makedirs(folder, exist_ok=True)
        want = argv[argv.index("--only") + 1].split(",") if "--only" in argv else list(tris)
        preview(folder, want)
    else:
        os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "props_day1.blend"), compress=True)
        bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, "props.glb"), export_format="GLB", export_yup=True, export_animations=False, export_texcoords=False, export_normals=True)
        squeeze(os.path.join(HERE, "props.glb"))
        print("WROTE", os.path.getsize(os.path.join(HERE, "props.glb")) // 1024, "KB")
