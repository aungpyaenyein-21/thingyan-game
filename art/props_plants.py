"""ရပ်ကွက် အပင်များ (docs/plans/T30-plants.md) → art/plants.glb + art/src/props_plants.blend

Run:   blender -b -P art/props_plants.py [-- --preview DIR [--only a,b]]     (--preview: DIR/sheet-1.jpg …, each part from two sides, a 1 m post beside it)

Forty small and medium plants of a Yangon April, for the roadsides, house fronts, fences, drains and yards. Same rules as props_town.py,
whose helpers (and props_day1.py's) this file borrows without changing them or their glbs: three.js axes, 1 unit = 1 m, origin = bottom
centre, front = +z; the climbers and the bougainvillea are flat at z 0 (the wall), the hyacinth and the lotus have the water at y 0.
Budgets, counted as the game draws them ("leaf…" is two-sided there and counts twice): weed 60 (grass 30) · pot 150 · shrub, climber,
water plant 300 · small tree, banana, bamboo 600.
How they are made so light: a few dark lumps with their hidden faces left out, and over them leaves of two triangles that look outwards
(one-sided, so they are drawn once). Only what is seen from both sides is "leaf…". Flowers are 1.5–2 × life size.
Tints: "tintflower" (a second and third colour in the same plant: tintflowerb, tintflowerc) · "tintpot" · "tintleaf", "tintleafb"
(pl_ti) · "tintpod", "tintpodb" (pl_chilli, pl_moringa). Pass them by name ({ flower: "#…" }): one plain colour would paint the pot too.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import props_day1 as D  # noqa: E402
import props_town as T  # noqa: E402
from props_day1 import CLAY, LEAF, LEAF_L, PI, R, V, emit, lathe, prop, tube  # noqa: E402
from props_town import disc, drawn, sheets, slim  # noqa: E402

D.PROPS.clear()      # only this file's parts from here on
WEED = ("pl_creeping_daisy", "pl_mimosa", "pl_tridax", "pl_cogon")
POT = ("pl_periwinkle", "pl_marigold", "pl_cockscomb", "pl_portulaca", "pl_adenium", "pl_croton", "pl_ti", "pl_snake", "pl_chilli")
TREE = ("pl_frangipani", "pl_ngu", "pl_banana", "pl_papaya", "pl_moringa", "pl_bamboo")
BUDGET = {"pl_grass": 30, **dict.fromkeys(WEED, 60), **dict.fromkeys(POT, 150), **dict.fromkeys(TREE, 600)}      # everything else: 300

DEEP, DARK, MID = "#417a3a", "#4b8a44", "#569650"      # the shade inside a bush (LEAF_D itself goes nearly black in the game's low sun) · glossy dark leaves · between those and LEAF
STEM, BARK, SOIL = "#7a6248", "#a0948a", "#6b4a3a"
CRIMSON, PINK, YELLOW, ORANGE, IVORY, MAGENTA = "#d8323a", "#f08aa8", "#f2c84a", "#f08a3c", "#fbf7ee", "#d6399a"
UP = Vector((0, 1, 0))
GA = 2.39996      # the golden angle: leaves and flowers go round by it


# -------------------------------------------------------------------------------------------------------------------- the tools
class Faces:
    """with Faces(colour) as m: many small faces that become one mesh. two: seen from both sides ("leaf…", or doubled when it is a tint)"""
    def __init__(self, col, two=False, smooth=True, angle=80):
        self.col, self.two, self.smooth, self.angle, self.f = col, two, smooth, angle, []

    def __enter__(self):
        return self

    def add(self, *p, n=None):
        """a face through p; n: the way it looks"""
        p = [Vector(q) for q in p]
        if n is not None and (p[1] - p[0]).cross(p[2] - p[0]).dot(Vector(n)) < 0:
            p.reverse()
        self.f.append(p)

    def __exit__(self, *e):
        if e[0]:
            return
        tint = self.col.startswith("tint")
        bm, seen = bmesh.new(), {}
        for back in ((0, 1) if self.two and tint else (0,)):
            for p in self.f:
                vs = [seen.get(k) or seen.setdefault(k, bm.verts.new(V(*q))) for q in p for k in [(back, round(q.x, 5), round(q.y, 5), round(q.z, 5))]]
                if len(set(vs)) == len(vs):
                    try:
                        bm.faces.new(vs[::-1] if back else vs)
                    except ValueError:
                        pass      # (the same face twice)
        emit(bm, ("leaf" if self.two and not tint else "") + self.col, self.smooth, self.angle)


def around(a, y=0.0):
    """a direction: a round the plant, y up"""
    c = math.sqrt(max(0, 1 - y * y))
    return Vector((math.cos(a) * c, y, math.sin(a) * c))


def leaf2(m, p, d, n, l, w, k=.45, fold=.12, droop=0):
    """a leaf of two triangles, from p along d, looking at n, creased on its rib"""
    p, d = Vector(p), Vector(d).normalized()
    s = d.cross(Vector(n))
    s = s.normalized() if s.length > 1e-4 else d.orthogonal().normalized()
    n = s.cross(d)
    if droop:
        d = (d - UP * droop).normalized()
    t, q = p + d * l, p + d * l * k + n * w * fold
    m.add(p, q + s * w / 2, t, n=n)
    m.add(p, t, q - s * w / 2, n=n)


def strap(m, pts, w, side, ends=(.6, 0)):
    """a long leaf through pts; side: across it; ends: how wide the foot and the tip are (0: a point)"""
    side, N = Vector(side).normalized(), len(pts) - 1
    W = [w * (ends[0] + (1 - ends[0]) * min(1, i / max(1, N) * 2.4)) for i in range(N)] + [w * ends[1]]
    L = [(Vector(p) - side * x / 2, Vector(p) + side * x / 2) for p, x in zip(pts, W)]
    for (a, b), (c, d) in zip(L, L[1:]):
        if (c - d).length < 1e-5:
            m.add(a, b, c)
        else:
            m.add(a, b, d, c)


def bloom(m, p, n, r, k=5, cup=.2, turn=0.0, full=False, gap=.86, twist=.0):
    """an open flower at p looking at n: k petals, one triangle each (full: two, rounder); cup: how far the tips come forward"""
    p, n = Vector(p), Vector(n).normalized()
    u = n.cross(UP) if abs(n.y) < .95 else n.cross(Vector((1, 0, 0)))
    u.normalize()
    v = n.cross(u)
    q = lambda a, x, h: p + (u * math.cos(a) + v * math.sin(a)) * r * x + n * h * r
    for i in range(k):
        a, b = turn + i * 2 * PI / k, PI / k * gap
        if full:
            m.add(p, q(a - b, .74, cup), q(a, 1.08, cup * .9), q(a + b, .74, cup), n=n)
        else:
            m.add(p, q(a - b, 1, cup), q(a + b, 1, cup - twist), n=n)


def lump(m, c, r, noise=.12, floor=None, wall=None, cut=.72, turn=0.0):
    """a ball of 20 faces without those that look down (or, with wall, back at the wall); r: a number or (x, y, z)"""
    r = (r, r, r) if isinstance(r, (int, float)) else r
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
    c, pos = Vector(c), {}
    for v in bm.verts:
        k = .9 + (R.random() - .5) * noise * 2
        x, z = v.co.x * math.cos(turn) - v.co.y * math.sin(turn), v.co.x * math.sin(turn) + v.co.y * math.cos(turn)
        q = Vector((c.x + x * r[0] * k, c.y + v.co.z * r[1] * k, c.z + z * r[2] * k))
        if floor is not None:
            q.y = max(q.y, floor)
        if wall is not None:
            q.z = max(q.z, wall)
        pos[v] = q
    for f in bm.faces:
        p = [pos[v] for v in f.verts]
        g = sum(p, Vector()) / 3 - c
        n = (p[1] - p[0]).cross(p[2] - p[0])
        if n.length < 1e-7:
            continue
        n.normalize()
        if n.dot(g) < 0:
            n = -n
        if n.y < -cut or (wall is not None and n.z < -.5) or (floor is not None and max(q.y for q in p) < floor + .01):
            continue
        m.add(*p, n=n)
    bm.free()


def spots(blobs, n, lo=-.5, wall=False, zone=None):
    """n places spread evenly over the outside of the lumps [(centre, radii)], each with the way the surface looks there;
    lo: how far down it may look; zone(p, n): only where this is true"""
    c = []
    for i, (o, r) in enumerate(blobs):
        r = Vector((r, r, r) if isinstance(r, (int, float)) else r)
        for k in range(110):
            d = around(k * GA + i, 1 - (2 * k + 1) / 110)
            p = Vector(o) + Vector((d.x * r.x, d.y * r.y, d.z * r.z))
            q = Vector((d.x / r.x, d.y / r.y, d.z / r.z)).normalized()
            if q.y < lo or (wall and (q.z < .05 or p.z < .02)) or (zone and not zone(p, q)):
                continue
            if any(j != i and sum(((p[t] - e[t]) / (g if isinstance(g, (int, float)) else g[t])) ** 2 for t in range(3)) < .96 for j, (e, g) in enumerate(blobs)):
                continue
            c.append((p, q))
    out, far = [], [9.] * len(c)
    k = max(range(len(c)), key=lambda t: c[t][0].y + c[t][0].z * .3)
    for _ in range(min(n, len(c))):
        out.append(c[k])
        far = [min(x, (c[t][0] - c[k][0]).length) for t, x in enumerate(far)]
        k = max(range(len(c)), key=far.__getitem__)
    return out


def coat(blobs, n, cols, l, w, lo=-.6, up=.35, lift=.45, wall=False, k=.5, zone=None):
    """n leaves over the lumps, turn about in the colours of cols; up: how much they climb; lift: how far their tips stand off"""
    ms = [Faces(c) for c in cols]
    for i, (p, nn) in enumerate(spots(blobs, n, lo, wall, zone)):
        a = R.random() * 2 * PI
        t = UP.cross(nn)
        t = t.normalized() if t.length > .05 else Vector((1, 0, 0))
        b = nn.cross(t)
        dr = t * math.cos(a) + b * math.sin(a) + UP * up * 2
        dr = ((dr - nn * dr.dot(nn)).normalized() + nn * lift).normalized()
        z = .85 + .3 * R.random()
        leaf2(ms[i % len(ms)], p - dr * l * .4, dr, nn - dr * nn.dot(dr), l * z, w * z, k)
    for m in ms:
        m.__exit__(None)


def lumps(blobs, cols, noise=.12, floor=None, wall=None, cut=.72):
    for j, c in enumerate(cols):
        with Faces(c, angle=180) as m:
            for i, (p, r) in enumerate(blobs):
                if i % len(cols) == j:
                    lump(m, p, r, noise, floor, wall, cut, i * 1.1)


def stick(a, b, r, col, seg=3, r1=None):
    """a stem without end caps: 6 triangles"""
    tube([a, b], [r, r if r1 is None else r1], col, seg, cap=False)


# ================================================================================================ shrubs and small trees
@prop
def pl_hibiscus():
    """ခေါင်ရမ်း 1.8 × 1.4"""
    B = [((0, 1.12, 0), (.58, .56, .56)), ((-.3, .66, .16), (.42, .44, .42)), ((.34, .7, .08), (.4, .44, .42)), ((.02, .62, -.3), (.42, .44, .36))]
    lumps(B, (DEEP,), floor=.16)
    for x, z in ((-.12, .05), (.13, -.04)):
        stick((x, 0, z), (x * 1.6, .4, z), .035, STEM)
    coat(B, 50, (MID, LEAF), .36, .25, up=.2)
    with Faces("tintflower" + CRIMSON) as m, Faces(YELLOW) as s:
        for i, (p, n) in enumerate(spots(B, 8, -.15, zone=lambda p, n: n.y < .8)):
            n = (n + UP * .15).normalized()
            p = p + n * .1
            bloom(m, p, n, .185, full=True, cup=.28, turn=i, gap=.92)
            u = n.orthogonal().normalized()
            v, d = n.cross(u), (n + UP * -.12).normalized()
            q = [p + (u * math.cos(t) + v * math.sin(t)) * .022 for t in (0, 2.1, 4.2)]
            for j in range(3):
                s.add(q[j], q[(j + 1) % 3], p + d * .19)


@prop
def pl_bougainvillea():
    """စက္ကူပန်း 2.0 × 2.2, leaning on a wall at z 0"""
    B = [((-.05, 1.55, .1), (.5, .36, .34)), ((.58, 1.32, .08), (.42, .32, .32)), ((-.62, 1.27, .08), (.42, .32, .32)), ((.08, 1.08, .16), (.5, .32, .34)), ((.84, .9, .06), (.22, .3, .22)), ((-.84, .84, .06), (.22, .3, .2))]
    lumps(B, (DEEP,), wall=0)
    for a, b, c in (((-.06, 0, .06), (-.2, .7, .12), (-.5, 1.2, .14)), ((.05, 0, .05), (.12, .7, .14), (.45, 1.25, .16))):
        tube([a, b, c], [.035, .028, .02], STEM, 3, cap=False)
    coat(B, 22, (LEAF, MID), .28, .2, wall=True)
    with Faces("tintflower" + MAGENTA) as m:
        for i, (p, q) in enumerate(spots(B, 48, -.75, wall=True)):
            q = (q + Vector((0, .12, .3))).normalized()
            bloom(m, p + q * (.03 + .05 * R.random()), q, .15 + .03 * (i % 3), k=3, cup=.4, turn=i * 1.3, gap=.86)
        for x, y, e in ((.98, 1.5, 1), (-.98, 1.56, -1), (.3, 1.95, 1)):      # canes that have got away
            for j in range(3):
                bloom(m, (x + e * (.05 * j - .06), y - .11 * j, .14), (e * .4, .3, 1), .12, k=3, cup=.35, turn=j)


def star_head(m, p, n, r):
    """a ball of small stars, as ixora has: six little squares on a dome"""
    p, n = Vector(p), Vector(n).normalized()
    u = n.orthogonal().normalized()
    v = n.cross(u)
    for i in range(6):
        d = (n + (u * math.cos(i * 2 * PI / 5) + v * math.sin(i * 2 * PI / 5)) * 1.15).normalized() if i else n
        c, a = p + d * r * .72 - n * r * .2, d.orthogonal().normalized()
        b = d.cross(a)
        x, y = a * math.cos(i) + b * math.sin(i), b * math.cos(i) - a * math.sin(i)
        k = r * .58
        m.add(c + x * k, c + y * k, c - x * k, c - y * k, n=d)


@prop
def pl_ixora():
    """ပုဏ္ဏရိပ် 1.1 × 1.0"""
    B = [((0, .55, 0), (.46, .42, .46)), ((-.18, .32, .16), (.32, .3, .32)), ((.2, .32, -.12), (.32, .3, .34))]
    lumps(B, (DEEP,), floor=.02)
    coat(B, 50, (DARK, MID), .26, .14, lo=-.3, up=.3, lift=.6)
    with Faces("tintflower#e0392f", smooth=False) as m:
        for i, (p, n) in enumerate(spots(B, 12, .15, zone=lambda p, n: p.y > .42)):
            star_head(m, p + n * .05, (n + UP * .5), .125 + .015 * (i % 3))


@prop
def pl_jasmine():
    """စံပယ် .9 × .9"""
    B = [((-.02, .52, 0), (.3, .28, .3)), ((-.2, .3, .1), (.24, .24, .26)), ((.22, .34, .06), (.24, .24, .24)), ((.02, .3, -.2), (.26, .24, .22))]
    lumps(B, (MID,), floor=.05, noise=.2)
    coat(B, 54, (LEAF, LEAF_L), .23, .17, up=.2, lift=.65)
    with Faces("tintflower" + IVORY) as m:
        for i, (p, n) in enumerate(spots(B, 8, .05)):
            n = (n + UP * .3).normalized()
            t = UP.cross(n).normalized() if abs(n.y) < .98 else Vector((1, 0, 0))
            for j, (a, b) in enumerate(((0, .07), (-.075, .02), (.065, -.01))):
                bloom(m, p + n * (.07 + .02 * j) + t * a + n.cross(t) * b, n + t * a * 5, .062 if j else .078, k=5 if j == 0 else 4, cup=.2, turn=i + j, gap=.62)


@prop
def pl_frangipani():
    """တရုတ်စကား 3.2 × 2.6: a candlestick of fat grey limbs, leaves and flowers only at the ends"""
    G, GL = "#94897f", "#aaa096"
    tube([(0, -.02, 0), (.05, .5, .02), (-.02, 1.0, 0)], [.17, .115, .11], G, 6, cap=False)
    tips = []
    for a, l, y, kids in ((.5, .55, 1.75, ((-.1, .5, 2.35), (1.1, .42, 2.5))), (2.5, .6, 1.7, ((2.0, .5, 2.45), (3.2, .45, 2.2))), (4.5, .55, 1.8, ((4.0, .5, 2.3), (5.2, .45, 2.55))), (1.5, .1, 1.95, ((1.5, .25, 2.8),))):
        b = Vector((l * math.cos(a), y, l * math.sin(a)))
        tube([(-.02, .92, 0), (b.x * .75, 1.3, b.z * .75), tuple(b)], [.1, .085, .07], G, 4, cap=False)
        for c, d, h in kids:
            t = b + Vector((d * math.cos(c), h - y, d * math.sin(c)))
            tube([tuple(b), tuple(b.lerp(t, .55) - UP * .07), tuple(t)], [.068, .055, .05], GL, 4, cap=False)
            tips.append((t, (t - b).normalized()))
    with Faces(LEAF, two=True) as m, Faces(MID, two=True) as m2, Faces("tintflower" + IVORY) as f, Faces(YELLOW) as h:
        for i, (t, d) in enumerate(tips):
            for j in range(6):
                q = around(i + j * PI / 3 + .3, .06 + .34 * (j % 2))
                leaf2((m, m2)[j % 2], t - UP * .04, q, UP, .5 + .05 * (j % 3), .22, k=.62, fold=.12)
            for j in range(3):
                n = around(i * 1.7 + j * 2 * PI / 3, .5)
                p = t + UP * .15 + n * .1
                bloom(f, p, n, .15, cup=.2, turn=j, twist=.2, gap=.86)
                bloom(h, p + n * .016, n, .062, k=3, cup=.1, turn=j, gap=1.0)
        for i, (x, z) in enumerate(((.55, .5), (-.6, .35), (.2, .8))):
            bloom(f, (x, .015, z), UP, .1, cup=.12, turn=i, twist=.1, gap=1.0)
            bloom(h, (x, .03, z), UP, .04, k=3, cup=.1, turn=i, gap=1.0)


@prop
def pl_oleander():
    """နွယ်သာကီ 2.4 × 1.8"""
    B = [((0, 1.42, 0), (.54, .68, .52)), ((-.36, .95, .2), (.46, .6, .46)), ((.38, 1.0, -.16), (.46, .6, .48))]
    lumps(B, (DEEP,))
    for i in range(4):
        d = around(i * PI / 2 + .3)
        stick(d * .1, d * .3 + UP * .6, .022, STEM)
    coat(B, 42, (MID, LEAF), .54, .13, lo=-.4, up=.6, lift=.75, k=.45)
    with Faces("tintflower" + PINK) as m:
        for i, (p, n) in enumerate(spots(B, 9, .15)):
            n = (n + UP * .4).normalized()
            t = UP.cross(n).normalized() if abs(n.y) < .98 else Vector((1, 0, 0))
            for j, (a, b) in enumerate(((0, .08), (-.12, -.02), (.11, -.05))):
                bloom(m, p + n * (.12 - .02 * j) + t * a + n.cross(t) * b, n + t * a * 4, .125, cup=.25, turn=i + j, gap=.68, k=5 if j < 2 else 4)


@prop
def pl_peacock():
    """စိန်ပန်းကလေး 2.2 × 1.6"""
    tops = []
    with Faces(LEAF, two=True) as m, Faces(MID, two=True) as m2:
        for i in range(5):
            a = i * 2 * PI / 5 + .4
            r = .42 + .1 * (i % 2)
            top = Vector((r * math.cos(a), 1.5 + .16 * (i % 3), r * math.sin(a)))
            tube([(.05 * math.cos(a), 0, .05 * math.sin(a)), tuple(top)], [.032, .016], STEM, 3, cap=False)
            tops.append(top)
        for i in range(7):      # a feathered leaf: slim triangles down both sides of its rib, arching over
            b, h = .9 + i * GA, .7 + .13 * i
            d = around(b)
            s, q = d.cross(UP).normalized(), d * (.05 + .16 * h) + UP * h
            rib = [q + d * (.19 * k) + UP * (.13 * k - .045 * k * k) for k in range(5)]
            for k in range(4):
                for e in (-1, 1):
                    w = (.26, .32, .27, .17)[k]
                    (m, m2)[i % 2].add(rib[k], rib[k + 1], rib[k + 1] + s * e * w + d * .06 - UP * .1)
    with Faces("tintflower#f0602c") as f, Faces(YELLOW) as y, Faces(CRIMSON) as st:
        for i, t in enumerate(tops):
            st.add(t - Vector((.02, 0, -.02)), t + Vector((.02, 0, .02)), t + UP * .52, n=(0, 0, 1))
            for j in range(4):
                n = around(i * 1.3 + j * GA, .3 + .2 * j)
                p = t + UP * (.05 + .13 * j) + n * (.12 - .02 * j)
                w = .155 - .02 * j
                if j < 3:
                    bloom(y, p, n, w, cup=.25, turn=j, gap=.8, k=4)
                bloom(f, p + n * .015, n, w * .74, cup=.25, turn=j, gap=.8, k=4)


@prop
def pl_zalat():
    """ဇလပ် 1.6 × 1.5"""
    B = [((0, .95, 0), (.56, .52, .56)), ((-.3, .55, .2), (.44, .42, .42)), ((.34, .55, .1), (.42, .42, .44)), ((0, .52, -.32), (.46, .42, .4))]
    lumps(B, (DEEP,), floor=.08)
    coat(B, 54, (DARK, MID), .38, .19, up=.1)
    with Faces("tintflower" + IVORY) as m:
        for i, (p, n) in enumerate(spots(B, 22, -.2)):
            n = (n + UP * .25).normalized()
            bloom(m, p + n * .07, n, .12, cup=.12, turn=i, twist=.2, gap=.7)


@prop
def pl_lantana():
    """စိန်နားကပ် .9 × 1.3: each little head has two colours"""
    B = [((-.05, .46, 0), (.36, .32, .34)), ((-.4, .3, .1), (.26, .24, .28)), ((.36, .34, .1), (.28, .26, .28)), ((.1, .28, -.26), (.32, .24, .24))]
    lumps(B, (DEEP,), floor=.03, noise=.2)
    coat(B, 49, (DARK, MID), .25, .18, up=.15, lift=.6)
    F, A, C = Faces("tintflower" + YELLOW), Faces("tintflowerb" + ORANGE), Faces("tintflowerc" + PINK)
    for i, (p, n) in enumerate(spots(B, 17, 0)):
        n = (n + UP * .4).normalized()
        rim, eye = ((F, A), (A, F), (C, F), (A, C))[i % 4]
        bloom(rim, p + n * .07, n, .085, k=5, cup=.0, turn=i, gap=.98)
        bloom(eye, p + n * .088, n, .05, k=3, cup=.0, turn=i, gap=1.1)
    for m in (F, A, C):
        m.__exit__(None)


@prop
def pl_thabyay():
    """သပြေ 2.4 × 1.1: a clipped column, coppery where it is growing"""
    B = [((0, .62 + .34 * i, 0), (.45 - .03 * i, .42, .45 - .03 * i)) for i in range(5)]
    lathe([(.26, .3), (.4, .6), (.41, 1.3), (.33, 1.95), (0, 2.28)], DEEP, 7, angle=180, close=False, wave=lambda i, k: .94 + .12 * R.random())
    stick((0, 0, 0), (0, .5, 0), .05, STEM, 4)
    coat(B, 68, (DARK, DARK, MID), .27, .16, lo=-.75, up=.5, lift=.3)
    with Faces("#b8653d") as m, Faces("#cf7d4c") as m2:
        for i, (p, n) in enumerate(spots(B, 24, -.1)):
            t = UP.cross(n).normalized() if abs(n.y) < .95 else Vector((1, 0, 0))
            for e in (-1, 1):
                d = (n * .3 + UP * .7 + t * e * .6).normalized()
                leaf2((m, m2)[i % 2], p + n * .04, d, n - d * n.dot(d), .2, .1, k=.5)


def chain(ms, p, l, r, turn=0.0, n=10):
    """a hanging chain of flowers, wide above and thin below: n loose petals round a line, two triangles each"""
    p = Vector(p)
    for i in range(n):
        t = i / (n - 1)
        d = around(turn + i * GA, .25 - .4 * t)
        c = p - UP * l * t + d * r * (1 - .75 * t)
        k = r * (1.15 - .62 * t)
        a = d.orthogonal().normalized()
        b = d.cross(a)
        x, y = a * math.cos(i) + b * math.sin(i), b * math.cos(i) - a * math.sin(i)
        ms[i % 2].add(c + x * k, c + y * k, c - x * k, c - y * k, n=d)


@prop
def pl_ngu():
    """ငုဝါ 3.8 × 2.6: a young tree in April, more flower than leaf"""
    tube([(0, -.02, 0), (.05, .9, .02), (-.03, 1.8, 0), (.02, 2.5, .03)], [.1, .075, .065, .05], BARK, 5, cap=False)
    ends = []
    for i, (a, y0, l, y) in enumerate(((.4, 1.6, 1.0, 2.95), (1.7, 1.9, .85, 3.2), (2.9, 1.65, 1.05, 3.0), (4.1, 1.95, .8, 3.3), (5.3, 1.75, .95, 2.9), (.9, 2.4, .2, 3.6))):
        b, c = Vector((l * .55 * math.cos(a), y0 + (y - y0) * .72, l * .55 * math.sin(a))), Vector((l * math.cos(a), y, l * math.sin(a)))
        tube([(0, y0, 0), tuple(b), tuple(c)], [.045, .032, .014], BARK, 3, cap=False)
        ends += [(b, a), (c, a)]
    with Faces("tintflower#f6d23a", smooth=False) as f, Faces("tintflowerb#e9bb2c", smooth=False) as g:
        for i in range(19):
            b, a = ends[i % 12]
            p = b + around(a + (i % 3 - 1) * 1.2 + (2 if i > 11 else 0)) * (.2 if i < 12 else .3) + UP * (.1 - .03 * (i % 3))
            chain((f, f) if i % 3 else (f, g), p, .55 + .1 * (i % 3), .115, i)
    with Faces(LEAF_L, two=True) as m, Faces(LEAF, two=True) as m2:
        for i in range(22):
            b, a = ends[i % 12]
            d = around(a + (i - 13) * 1.3, .35)
            leaf2((m, m2)[i % 2], b + UP * .03, d, UP, .34, .15, fold=.1, droop=.3)
    for b, a in (ends[1], ends[5], ends[8]):
        q = b.lerp(Vector((0, b.y, 0)), .35)
        stick(q, q - UP * .62, .02, "#4a3a34")


@prop
def pl_canna():
    """ဗုဒ္ဓသရဏ 1.5 × .7"""
    F = Faces("tintflower#e0392f", two=True)
    with Faces(LEAF, two=True) as m, Faces(DARK, two=True) as m2:
        for i in range(5):
            a = i * 2 * PI / 5 + .5
            r, h = .1 + .06 * (i % 2), 1.12 + .13 * (i % 3)
            f, t = around(a) * r, around(a) * (r + .1) + UP * h
            stick(f, t, .02, MID, 3, .012)
            for j in range(4):      # paddles: broad, up and out
                b = a + j * 1.9 - 1.3
                d, q = around(b), f.lerp(t, .06 + .16 * j)
                s = d.cross(UP)
                c, e, w = q + d * .2 + UP * .28, q + d * .4 + UP * .36, .13 - .012 * j
                (m, m2)[(i + j) % 2].add(q, c - s * w, e, c + s * w)
            for j in range(3):      # a ragged spike
                p = t + UP * (.07 * j - .03)
                for k in range(3 if j == 2 else 4):
                    d = around(a + j * .9 + k * PI / 2, .35 + .2 * j)
                    s = d.cross(UP).normalized() * (.075 - .01 * j)
                    F.add(p, p + d * .15 - s, p + d * .17 + s)
    F.__exit__(None)


@prop
def pl_crinum():
    """ကိုယ်ရံကြီး 1.0 × 1.3"""
    with Faces(LEAF, two=True) as m, Faces("#74ad55", two=True) as m2:
        for i in range(19):
            t = i / 18
            d = around(i * GA)
            q = d * .05 + UP * .06
            o, h = .3 + .4 * t, .86 - .5 * t      # the inner ones stand, the outer ones lie over
            strap((m, m2)[i % 2], [q, q + d * o * .42 + UP * h * .72, q + d * o * .8 + UP * h * .95, q + d * o * 1.12 + UP * h * (.98 - .75 * t)], .125, d.cross(UP), ends=(.75, 0))
    top = Vector((.1, .92, .2))
    stick((.02, .1, .04), top, .02, LEAF_L)
    with Faces("tintflower" + IVORY, two=True) as f:
        for i in range(8):      # spiders: six thread petals each
            n = around(i * GA, .1 + .75 * ((i * 3) % 8) / 8)
            c = top + n * .12
            u = n.orthogonal().normalized()
            v = n.cross(u)
            for k in range(4):
                a = k * PI / 2 + i
                e = u * math.cos(a) + v * math.sin(a)
                f.add(c, c + e * .13 + n * .05 + n.cross(e) * .032, c + e * .13 + n * .05 - n.cross(e) * .032)


@prop
def pl_ruellia():
    """စင်ဒရဲလားပန်း .8 × .5"""
    tops = []
    with Faces(DARK, two=True) as m, Faces(MID, two=True) as m2:
        for i in range(8):
            a = i * GA
            f, t = around(a) * .07, around(a) * (.1 + .16 * (i % 3) / 2) + UP * (.6 + .09 * (i % 3))
            stick(f, t, .011, "#5b4048", 3, .007)
            tops.append((t, a))
            for j in range(5):
                q, d = f.lerp(t, .25 + .17 * j), around(a + j * PI * .55 + .4, .45)
                s = d.cross(UP).normalized() * .024
                (m, m2)[(i + j) % 2].add(q + d * .0, q + d * .09 + s, q + d * .23 - UP * .03, q + d * .09 - s)
    with Faces("tintflower#7a5ac8") as f, Faces("#9f86dc") as g:
        for i, (t, a) in enumerate(tops + [(t - UP * .16, a + 2) for t, a in tops[:3]]):
            n = around(a, .35)
            p = t + n * .07
            bloom(f, p, n, .085, cup=.35, turn=i, gap=.7)
            bloom(g, p + n * .012, n, .03, k=2, cup=.2, turn=i)


# ================================================================================================================ pot plants
def tin(w, h, d, col, band=None, x=0, z=0):
    """an oil tin with its top cut out: 10 triangles, a paper band 8 more; gives back the height of the earth"""
    W, G = w / 2, d / 2
    c = [(-W, G), (W, G), (W, -G), (-W, -G)]
    for q, y0, y1, k in ((col, 0, h, 1), (band, h * .28, h * .74, 1.02)):
        if q:
            with Faces(q, smooth=False) as m:
                for i in range(4):
                    (a, b), (e, g) = c[i], c[(i + 1) % 4]
                    m.add((x + a * k, y0, z + b * k), (x + e * k, y0, z + g * k), (x + e * k, y1, z + g * k), (x + a * k, y1, z + b * k), n=(a + e, 0, b + g))
    with Faces(SOIL, smooth=False) as m:
        m.add(*[(x + a * .97, h * .95, z + b * .97) for a, b in c], n=UP)
    return h * .95


def clay(r, h, n=7, col="tintpot" + CLAY):
    """a clay flower pot with a thick rim"""
    lathe([(r * .66, 0), (r * .9, h * .78)], col, n, close=False, angle=60)
    lathe([(r, h * .74), (r, h)], col, n, close=False, angle=60)
    disc(r, SOIL, h * .97, n)
    return h * .97


def bucket(r, h, col, band=None, n=7, taper=.8):
    """a paint bucket, or a plastic drum cut in half"""
    lathe([(r * taper, 0), (r, h)], col, n, close=False, angle=60)
    if band:
        lathe([(r * (taper + (1 - taper) * .3) * 1.02, h * .3), (r * (taper + (1 - taper) * .75) * 1.02, h * .75)], band, n, close=False, angle=60)
    disc(r * .99, SOIL, h * .95, n)
    return h * .95


@prop
def pl_periwinkle():
    """သင်္ဘောမညိုး .5 × .4, in a clay pot"""
    y = clay(.14, .2, 6)
    B = [((0, y + .13, 0), (.15, .14, .15))]
    lumps(B, (DEEP,), floor=y - .02)
    coat(B, 22, (MID, LEAF), .15, .085, lo=-.4, up=.1, lift=.6)
    with Faces("tintflower" + PINK) as m, Faces("#c8285a") as e:
        for i, (p, n) in enumerate(spots(B, 9, .0)):
            n = (n + UP * .35).normalized()
            bloom(m, p + n * .055, n, .066, cup=.05, turn=i, gap=.8)
            bloom(e, p + n * .062, n, .022, k=1, cup=0, turn=i, gap=1.2)


@prop
def pl_marigold():
    """ထပ်တရာ .6 × .35, in an oil tin"""
    y = tin(.2, .21, .2, "tintpot#c9d2dc", "#e0574f")
    B = [((0, y + .13, 0), (.13, .14, .13))]
    lumps(B, (DEEP,), floor=y - .02)
    coat(B, 17, (LEAF, MID), .17, .06, lo=-.4, up=.3, lift=.9)
    with Faces("tintflower#f29a2e", smooth=False) as m:
        for i, (a, r, h, k) in enumerate(((.9, .09, .3, .1), (3.0, .09, .26, .092), (5.0, .085, .35, .096))):
            c = around(a) * r * 1.2 + UP * (y + h)
            stick(c - UP * .16 - around(a) * .03, c, .009, MID)
            lump(m, c, (k, k * .8, k), .1, cut=.9, turn=i)


@prop
def pl_cockscomb():
    """ကြက်မောက် .6 × .3, in a clay pot"""
    y = clay(.12, .18, 6)
    stick((0, y - .02, 0), (0, .42, 0), .017, "#a84a58", 3)
    with Faces(LEAF, two=True) as m, Faces(LEAF_L, two=True) as m2:
        for i in range(9):
            leaf2((m, m2)[i % 2], (0, y + .04 + .02 * i, 0), around(i * GA, .35), UP, .2 - .008 * i, .075, fold=.05, droop=.2)
    # the crest: a velvet fan, folded like a curtain, wider and thicker at its edge
    n = 8
    lo, hi = [], []
    for i in range(n + 1):
        a = PI * (.06 + .88 * i / n)
        z = .032 * (-1) ** i
        lo.append(Vector((-.045 * math.cos(a), .4 + .03 * math.sin(a), z * .4)))
        hi.append(Vector((-.17 * math.cos(a), .43 + .155 * math.sin(a) + .012 * (-1) ** i, z)))
    with Faces("tintflower#c8284a") as m, Faces("tintflowerb#e0506c") as g:
        for i in range(n):
            for e in (1, -1):
                k = Vector((0, 0, .03 * e))
                m.add(lo[i] + k * .5, lo[i + 1] + k * .5, hi[i + 1] + k, hi[i] + k, n=(0, 0, e))
            k = Vector((0, 0, .03))
            g.add(hi[i] + k, hi[i + 1] + k, hi[i + 1] - k, hi[i] - k, n=hi[i] - Vector((0, .38, 0)))


@prop
def pl_portulaca():
    """ဆယ်နာရီပန်း .18 × .4, in a shallow tin, spilling over"""
    y = tin(.3, .11, .2, "tintpot#6a9ad2", None)
    with Faces(LEAF, two=True) as m, Faces(LEAF_L, two=True) as m2:
        for i in range(42):
            a = i * GA
            t = math.sqrt((i + .5) / 42)
            p = Vector((math.cos(a) * .155 * t, y - .005, math.sin(a) * .105 * t))
            d = Vector((math.cos(a) * (.3 + t), 1.05 - 1.25 * t * t, math.sin(a) * (.3 + t))).normalized()
            s = d.cross(UP).normalized() * .027
            (m, m2)[i % 2].add(p - s, p + s, p + d * (.075 + .05 * t))
    F = (Faces("tintflower" + MAGENTA), Faces("tintflowerb" + ORANGE), Faces("tintflowerc" + YELLOW))
    for i, (x, h, z) in enumerate(((.02, .065, .02), (-.12, .045, .07), (.14, .045, .08), (-.1, .05, -.07), (.1, .055, -.06), (.02, .0, .15), (-.2, .01, -.01), (.2, .015, -.0))):
        n = Vector((x * 3, 1, z * 3 + .25))
        bloom(F[i % 3], (x, y + h, z), n, .048, cup=.25, turn=i, gap=.95)
    for m in F:
        m.__exit__(None)


@prop
def pl_adenium():
    """မလေးစကား .7 × .5, in a wide low bowl"""
    y = bucket(.17, .14, "tintpot" + CLAY, None, 7, .72)
    G = "#a39a8e"
    lathe([(.1, y - .01), (.115, y + .05), (.055, y + .15), (.05, y + .17)], G, 6, close=False, angle=80)
    with Faces(DARK, two=True) as m, Faces("tintflower#e0507a") as f, Faces("#fbd9dc") as h:
        for i, (a, l, t) in enumerate(((.5, .14, .24), (2.5, .15, .2), (4.4, .13, .28))):
            q = around(a) * l + UP * (y + .15 + t)
            tube([tuple(around(a) * .02 + UP * (y + .14)), tuple(around(a) * l * .8 + UP * (y + .14 + t * .5)), tuple(q)], [.034, .024, .018], G, 3, cap=False)
            for j in range(3):
                d = around(a + j * 2.1 + .5, .4)
                s = d.cross(UP).normalized() * .036
                m.add(q - UP * .01, q + d * .1 + s, q + d * .16, q + d * .1 - s)
            n = around(a + .9 * (i - 1) * .6, .55)
            bloom(f, q + n * .06, n, .088, cup=.25, turn=i, gap=.8)
            bloom(h, q + n * .068, n, .034, k=2, cup=.1, turn=i, gap=1.2)


@prop
def pl_croton():
    """ရွက်လှ 1.0 × .6, in a paint bucket"""
    y = bucket(.15, .24, "tintpot#e9e2d2", None, 7, .84)
    for x, z, h in ((-.02, .01, .8), (.05, -.03, .6)):
        stick((x, y - .02, z), (x * 2, h, z * 2), .014, STEM)
    C = ("#5f9a4a", YELLOW, "#c8553d", "#3f7a3a", ORANGE)
    M = [Faces(c, two=True, angle=50) for c in C]
    for i in range(26):
        t = i / 25
        d = around(i * GA, .15 + .75 * t * t)
        s = d.cross(UP).normalized()
        l, p = .3 - .07 * t, UP * (y + .1 + .52 * t) + d * .03
        e, w = p + d * l - UP * .05 * (1 - t), .052 - .008 * t
        c = p + d * l * .55 + UP * .025
        # half in one colour, half in another: the splash
        a, b = (i % 5, (i % 5 + 1 + i % 2) % 5) if i % 3 else (i % 5, i % 5)
        M[a].add(p, c - s * w, e)
        M[b].add(p, e, c + s * w)
    for m in M:
        m.__exit__(None)


@prop
def pl_ti():
    """ဇော်ဂျီတောင်ဝှေး 1.3 × .6, in half a plastic drum · tint name: leaf"""
    y = bucket(.17, .22, "tintpot#4f83c4", None, 7, .92)
    M = Faces("tintleaf#a8436a", two=True), Faces("tintleafb#c96a86", two=True)
    for x, z, h, n, k in ((-.03, .02, .82, 13, 1), (.08, -.05, .5, 6, .8)):
        t = Vector((x * 1.6, h, z * 1.6))
        stick((x, y - .02, z), t, .018, "#8d7566", 3)
        for i in range(n):
            u = i / (n - 1)
            d = around(i * GA + h * 9, .25 + .7 * u)
            s = d.cross(UP).normalized() * .05 * k
            q = t - UP * .14 * (1 - u) * k
            c = q + d * .24 * k + UP * .02
            e = q + d * .44 * k - UP * .1 * (1 - u) * k
            M[i % 3 == 0].add(q, c - s, e, c + s)
    for m in M:
        m.__exit__(None)


@prop
def pl_snake():
    """နဂါးစက် .7 × .3, in a clay pot"""
    y = clay(.13, .19, 6)
    with Faces("#d8c85a", two=True) as e, Faces("#6f8f6a") as m:
        for i in range(9):
            a = i * GA
            p = around(a) * (.02 + .055 * (i / 8)) + UP * (y - .02)
            t = p + around(a) * (.03 + .07 * (i / 8)) + UP * (.5 - .19 * ((i * 5) % 9) / 8)
            f = around(a + .6 * math.sin(i * 2))      # the way its flat side looks
            s = f.cross(UP).normalized()
            c = p.lerp(t, .55)
            for w, k, ms in ((.036, 1, (e,)), (.027, .92, (m, m))):
                for j, mm in enumerate(ms):
                    o = f * (.0 if mm is e else (.006, -.006)[j])
                    g = p.lerp(t, k)
                    pts = (p - s * w * .7 + o, c - s * w + o, g + o, c + s * w + o, p + s * w * .7 + o)
                    if mm is e:
                        mm.add(pts[0], pts[1], pts[3], pts[4])
                        mm.add(pts[1], pts[2], pts[3])
                    else:
                        mm.add(pts[0], pts[2], pts[4], n=(f, -f)[j])


@prop
def pl_chilli():
    """ငရုတ်ပင် .5 × .4, in an oil tin"""
    y = tin(.18, .19, .18, "tintpot#e2b45a", "#c8553d")
    B = [((0, y + .19, 0), (.15, .12, .15))]
    lumps(B, (DEEP,), cut=.9)
    stick((0, y - .02, 0), (0, y + .12, 0), .013, STEM)
    coat(B, 22, (LEAF, MID), .17, .085, lo=-.5, up=.1, lift=.6)
    with Faces("tintpod#e0392f") as m, Faces("tintpodb#8cbf4e") as g:
        for i in range(11):
            a = i * GA + .4
            p = around(a) * (.13 + .035 * (i % 2)) + UP * (y + .1 + .055 * (i % 4))
            q = [p + around(a + j * 2 * PI / 3) * .021 for j in range(3)]
            e = p - UP * .1 + around(a) * .02
            for j in range(3):
                (g if i % 4 == 3 else m).add(q[j], q[(j + 1) % 3], e, n=(q[j] + q[(j + 1) % 3]) / 2 - p)
            (g if i % 4 == 3 else m).add(*q, n=UP)


# ================================================================================================ climbers: the fence is at z 0
def vine(pts, r, col=STEM):
    tube(pts, r, col, 3, cap=False)


@prop
def pl_rangoon_creeper():
    """ထားဝယ်မှိုင်း 1.6 × 2.0, over the top of a fence"""
    B = [((-.68, 1.25, .1), (.36, .26, .2)), ((-.15, 1.34, .12), (.4, .26, .24)), ((.42, 1.28, .12), (.4, .28, .22)), ((.82, 1.12, .08), (.24, .28, .18)), ((-.42, .92, .08), (.28, .26, .17)), ((.3, .9, .08), (.26, .24, .16))]
    lumps(B, (DEEP,), wall=0)
    vine([(.05, 0, .05), (-.05, .5, .07), (.1, .95, .08)], .026)
    vine([(.05, 0, .05), (.22, .45, .06), (-.3, .95, .06)], .018)
    coat(B, 35, (LEAF, MID, DARK), .3, .18, lo=-.7, up=-.25, lift=.4, wall=True)
    F = Faces("tintflower" + IVORY), Faces("tintflowerb" + PINK), Faces("tintflowerc" + CRIMSON)
    for i, (p, n) in enumerate(spots(B, 6, -.35, wall=True, zone=lambda p, n: n.z > .4)):
        p = p + Vector((0, .02, .1))
        for j in range(4):      # a bunch hanging on its long tubes
            d = Vector((.5 * math.cos(j * 1.57 + i), -.75, .55 + .3 * math.sin(j * 1.57 + i))).normalized()
            q, s = p + d * (.14 + .06 * (j % 2)), d.cross(Vector((0, 0, 1))).normalized() * .009
            F[1].add(p - s, p + s, q, n=(0, 0, 1))
            bloom(F[(i + j) % 3], q, d + Vector((0, .35, .8)), .085, k=5, cup=.1, turn=i + j, gap=.72)
    for m in F:
        m.__exit__(None)


@prop
def pl_butterfly_pea():
    """အောင်မဲညို 1.5 × 2.0, a thin twiner"""
    way = lambda k, t: Vector((-.95 + 1.9 * t, (1.25, .78, .38)[k] + .16 * math.sin(t * 7 + k * 2), .04 + .02 * math.sin(t * 11 + k)))
    vine([(-.1, 0, .03), (-.2, .4, .04), (.0, .8, .03), (-.1, 1.3, .05)], .011, MID)
    for k in range(3):
        vine([tuple(way(k, t / 5)) for t in range(6)], .01, MID)
    with Faces(LEAF) as m, Faces(LEAF_L) as m2:
        for i in range(57):
            p = way(i % 3, ((i // 3) + .5) / 19)
            a = i * 1.9
            leaf2((m, m2)[i % 2], p + Vector((0, 0, .02)), (math.cos(a), math.sin(a) * .8, .35), (0, .25, 1), .2, .125, k=.5)
    with Faces("tintflower#3a4ac8") as f, Faces("#f4efe0") as h:
        for i in range(9):      # one broad petal, a pale tongue in its middle
            p = way(i % 3, (i + .6) / 9.2) + Vector((0, -.04, .09))
            t = .5 * math.sin(i * 2.2)
            u, v = Vector((math.cos(t), math.sin(t), 0)), Vector((-math.sin(t), math.cos(t), 0))
            q = lambda x, y, z=0: p + (u * x + v * y) * .1 + Vector((0, 0, z))
            f.add(q(0, .75), q(-.75, .25, .02), q(-.6, -.75, .035), q(0, -1.05, .03), n=(0, 0, 1))
            f.add(q(0, .75), q(0, -1.05, .03), q(.6, -.75, .035), q(.75, .25, .02), n=(0, 0, 1))
            h.add(q(0, .55, .02), q(-.24, -.35, .045), q(.24, -.35, .045), n=(0, 0, 1))


@prop
def pl_ivy_gourd():
    """ကင်းပုံ 1.5 × 2.0"""
    way = lambda k, t: Vector((-.95 + 1.9 * t, (1.3, .85, .42)[k] + .13 * math.sin(t * 6 + k * 1.7), .04))
    vine([(.15, 0, .03), (.05, .45, .04), (.2, .9, .03), (.05, 1.35, .04)], .012, LEAF)
    for k in range(3):
        vine([tuple(way(k, t / 4)) for t in range(5)], .011, LEAF)
    out = [(0, -.32), (-.5, -.62), (-.92, .02), (-.5, .24), (0, 1.0), (.5, .24), (.92, .02), (.5, -.62)]      # five corners, a notch at the stalk
    with Faces(MID) as m, Faces(LEAF) as m2:
        for i in range(24):
            p = way(i % 3, ((i // 3) + .3 + .2 * (i % 3)) / 8) + Vector((0, -.05 + .1 * ((i // 3) % 2), .05 + .02 * (i % 2)))
            t, k = PI + .7 * math.sin(i * 2.3), .135 + .02 * (i % 3)
            q = [p + Vector(((x * math.cos(t) - y * math.sin(t)) * k, (x * math.sin(t) + y * math.cos(t)) * k, .04 * (1 - abs(x)))) for x, y in out]
            c = p + Vector((0, 0, .02))
            for a, b, d in ((0, 1, 2), (0, 2, 4), (0, 4, 6), (0, 6, 7)):
                (m, m2)[i % 2].add(q[a], q[b], q[d], n=(0, 0, 1))
    with Faces("tintflower" + IVORY) as f, Faces("#e0392f") as g, Faces(LEAF_L) as g2:
        for i in range(7):
            bloom(f, way(i % 3, (i + .7) / 7.6) + Vector((.03, .09, .11)), (.3 * math.sin(i), .25, 1), .075, cup=.35, turn=i, gap=.8)
        for i in range(5):
            p = way((i + 1) % 3, (i + .4) / 5) + Vector((.05, -.06, .08))
            q = [p + Vector((math.cos(a) * .036, -.07, math.sin(a) * .036)) for a in (0.3, 2.4, 4.5)]
            for j in range(3):
                for e in (p, p - UP * .16):
                    (g2 if i == 3 else g).add(q[j], q[(j + 1) % 3], e, n=(q[j] + q[(j + 1) % 3]) / 2 - p + UP * .07)


# ============================================================================================================= weeds and grass
@prop
def pl_creeping_daisy():
    """ပန်းဗိဇပ် .2 × 1.0"""
    with Faces(LEAF) as m, Faces(DARK) as m2:
        for i in range(17):
            t = math.sqrt((i + .5) / 17)
            a = i * GA
            d = around(a + .5, .28 + .2 * (i % 2))
            p = Vector((math.cos(a) * .42 * t, .035 + .05 * (1 - t), math.sin(a) * .34 * t))
            s = d.cross(UP).normalized() * .085
            (m, m2)[i % 2].add(p - d * .07, p + d * .1 + s, p + d * .2, p + d * .1 - s, n=UP)
    with Faces("tintflower#f6d23a") as f, Faces("#d9962c") as h:
        for i, (x, z) in enumerate(((.05, .1), (-.26, .0), (.3, -.08))):
            n = (.1 * (i - 1), 1, .22)
            p = Vector((x, .165 + .02 * (i % 2), z))
            bloom(f, p, n, .075, k=7, cup=.05, turn=i, gap=.72)
            bloom(h, p + Vector((0, .012, .005)), n, .032, k=1, cup=0, turn=i, gap=1.25)


@prop
def pl_mimosa():
    """ထိကရုံး .2 × .7"""
    with Faces("#a85a4a", angle=180) as st, Faces(LEAF) as m, Faces(MID) as m2:
        for i in range(4):
            d = around(i * PI / 2 + .5)
            s = d.cross(UP).normalized() * .012
            st.add(-s, s, d * .28 + UP * .11, n=UP)
            for j in range(4):      # a hand of feathers at the end of each stem
                e = around(i * PI / 2 + .5 + (j - 1.5) * .75, .12)
                w = e.cross(UP).normalized() * .032
                p = d * (.13 + .04 * (j % 2)) + UP * (.07 + .02 * (j % 3))
                (m, m2)[j % 2].add(p, p + e * .2 + w, p + e * .2 - w, n=UP)
    with Faces("tintflower#f08ac0", smooth=False) as f:
        for i, (x, y, z) in enumerate(((.12, .17, .1), (-.16, .15, .07), (.02, .18, -.13), (.24, .12, -.06), (-.05, .13, .22))):
            q = [Vector((x, y, z)) + around(k * 2 * PI / 4 + i, .0) * .05 for k in range(4)]
            for k in range(4):
                for e in (1, -1):
                    f.add(q[k], q[(k + 1) % 4], (x, y + .045 * e, z), n=q[k] + q[(k + 1) % 4] - 2 * Vector((x, y - .04 * e, z)))


@prop
def pl_tridax():
    """tridax daisy .3 × .4"""
    with Faces(MID) as m:
        for i in range(8):
            a = i * GA
            d = around(a, .2)
            leaf2(m, d * .02 + UP * .015, d, UP, .2, .085, k=.5)
    with Faces(LEAF_L, two=True) as st, Faces("tintflower#fbf4d8") as f, Faces(YELLOW) as h:
        for i, (x, y, z) in enumerate(((.03, .29, .05), (-.14, .24, .06), (.16, .22, .02), (-.05, .26, -.12), (.1, .2, .16))):
            st.add((x * .3 - .008, 0, z * .3), (x * .3 + .008, 0, z * .3), (x, y, z), n=(0, 0, 1))
            n = (x * 1.2, 1, z + .2)
            p = Vector((x, y, z))
            bloom(f, p, n, .052, k=5, cup=.06, turn=i, gap=.78)
            bloom(h, p + Vector((0, .008, .004)), n, .034, k=1, cup=0, turn=i, gap=1.25)


@prop
def pl_grass():
    """မြေဇာမြက် .2 × .5"""
    with Faces("#8cae5e", two=True) as m, Faces("#769a4e", two=True) as m2:
        for i in range(12):
            a = i * GA
            t = (i + .5) / 12
            p, d = around(a) * .1 * t, around(a)
            s = d.cross(UP).normalized() * .017
            (m, m2)[i % 2].add(p - s, p + s, p + d * (.04 + .17 * t) + UP * (.19 - .08 * t))
    with Faces("#a89a6a") as f:      # finger heads
        for x, z in ((.04, .05), (-.07, .0)):
            for e in (-1, 0, 1):
                f.add((x - .004, .17, z), (x + .004, .17, z), (x + .055 * e, .215 - .015 * abs(e), z + .01), n=(0, 0, 1))


@prop
def pl_cogon():
    """သက်ကယ် 1.0 × .7"""
    M = Faces("#8cae5e", two=True), Faces("#7a9c50", two=True), Faces("#c8b070", two=True)
    for i in range(21):
        a, t = i * GA, (i + .5) / 21
        d = around(a)
        p, s = d * .13 * t, around(a + 1.2 + .5 * (i % 3)) * .02
        M[2 if i % 3 == 2 else i % 2].add(p - s, p + s, p + d * (.06 + .24 * t) + UP * ((.92 if i % 3 == 2 else .78) - .3 * t * t))
    for m in M:
        m.__exit__(None)
    with Faces("#f3f1ea") as f:
        for i, (x, y, z) in enumerate(((.06, 1.0, .05), (-.12, .93, .02), (.02, .88, -.1))):
            q = [Vector((x * .9 + .024 * math.cos(b), y - .17, z * .9 + .024 * math.sin(b))) for b in (.5, 2.6, 4.7)]
            for j in range(3):
                a, b = q[j], q[(j + 1) % 3]
                o = (a + b) / 2 - Vector((x * .9, y - .17, z * .9))
                f.add(a, b, (x, y, z), n=o)
                f.add(a, b, (x * .7, y - .3, z * .7), n=o)


# ================================================================================================================ wet places
def heart(m, p, d, n, l, w, dip=.12, m2=None):
    """an arrow-heart leaf: p where the stalk meets it, its tip along d, two lobes behind; 8 triangles, creased on the rib"""
    p, d = Vector(p), Vector(d).normalized()
    s = d.cross(Vector(n)).normalized()
    n = s.cross(d)
    tip = p + d * l * .72 - n * dip * l
    for e in (1, -1):
        a = p + s * e * w * .2 - d * l * .3 - n * .02
        b = p + s * e * w * .5 - d * l * .05 - n * dip * l * .4
        c = p + s * e * w * .4 + d * l * .32 - n * dip * l * .45
        q = m2 if m2 and e < 0 else m
        q.add(p, a, b, n=n)
        q.add(p, b, c, n=n)
        q.add(p, c, tip, n=n)


@prop
def pl_taro():
    """ပိန်း 1.0 × 1.0: the blades hang from the tops of their stalks"""
    with Faces(LEAF, two=True) as m, Faces("#6fae58", two=True) as m2:
        for i in range(10):
            t = i / 9
            d = around(i * GA + .4)
            c = d * (.12 + .26 * t) + UP * (.95 - .5 * t)
            tube([tuple(d * .03), tuple(d * (.05 + .1 * t) + UP * (.55 - .25 * t)), tuple(c)], [.022, .016, .011], "#7a5a5e" if i % 3 == 0 else MID, 3, cap=False)
            heart((m, m2)[i % 2], c, d * .75 - UP * .65, d * .65 + UP * .75, .42 - .08 * t, .34 - .06 * t, .06)


@prop
def pl_elephant_ear():
    """ဆင်နားရွက်ပိန်း 1.9 × 1.5: the leaves look up"""
    lathe([(.1, 0), (.085, .3), (.05, .5)], "#8a7a5a", 6, close=False)
    with Faces(DARK, two=True) as m, Faces("#5a9a50", two=True) as m2:
        for i in range(8):
            t = i / 7
            d = around(i * GA)
            c = d * (.14 + .34 * t) + UP * (1.36 - .62 * t)
            tube([tuple(d * .03 + UP * .3), tuple(d * (.06 + .16 * t) + UP * (.85 - .3 * t)), tuple(c)], [.036, .026, .017], LEAF, 3, cap=False)
            heart(m, c, d * (.45 + .4 * t) + UP * (.95 - .75 * t), UP * (.4 + .6 * t) - d * (.9 - .7 * t), .74 - .12 * t, .52 - .06 * t, .07, m2)


@prop
def pl_hyacinth():
    """ဗေဒါ .35 × .9: y 0 is the water"""
    with Faces(LEAF, two=True) as m, Faces("#74b058", two=True) as m2, Faces("#9cc56c") as st:
        for k, (x, z, n) in enumerate(((-.2, .08, 7), (.22, .1, 7), (.02, -.2, 6))):
            for i in range(n):
                a = i * 2 * PI / n + k
                d = around(a)
                o, t = Vector((x, 0, z)), .1 + .035 * (i % 2)
                p = o + d * t + UP * (.1 + .05 * (i % 2))
                s = d.cross(UP).normalized()
                for e in (-1, 1):      # the swollen stalk
                    st.add(o + d * .02, o + d * t * .6 + s * e * .035 + UP * .06, p, n=s * e + d + UP * .4)
                u = (d * .75 + UP * .65).normalized()
                w = s * .078
                (m, m2)[i % 2].add(p, p + u * .05 - w * .85, p + u * .12 - w * .8, p + u * .165, p + u * .12 + w * .8, p + u * .05 + w * .85)
    with Faces("tintflower#a890e0") as f, Faces("#f2d86a") as h:
        for k, (x, z) in enumerate(((-.16, .1), (.2, .06))):
            stick((x, 0, z), (x, .3, z), .012, "#9cc56c")
            for i in range(6):
                n = around(i * GA + k, .3)
                p = Vector((x, .2 + .027 * i, z)) + n * .035
                bloom(f, p, n, .062 - .003 * i, k=4, cup=.2, turn=i, gap=.95)
                if i % 2:
                    bloom(h, p + n * .012, n, .018, k=1, cup=0, gap=1.2)


@prop
def pl_lotus():
    """ပဒုမ္မာကြာ .9 × 1.0: y 0 is the water"""
    M = Faces("#6fa368", two=True), Faces("#5c9058", two=True)
    for i, (x, y, z, r, tx, tz) in enumerate(((-.27, .5, .08, .24, -.2, .25), (.3, .42, .02, .23, .3, .2), (-.02, .33, .3, .2, 0, .35), (.02, .56, -.25, .23, .05, -.2), (-.32, .012, -.24, .15, 0, 0), (.3, .012, .33, .16, 0, 0))):
        c = Vector((x, y, z))
        n = Vector((tx, 1, tz)).normalized()
        u = n.cross(Vector((0, 0, 1))).normalized()
        v = n.cross(u)
        if y > .1:
            stick((x * .6, 0, z * .6), c, .011, "#7d9a5a")
            q = [c + (u * math.cos(a) + v * math.sin(a)) * r * (1 + .06 * (-1) ** k) + n * r * (.2 + .12 * (-1) ** k) for k in range(8) for a in [k * PI / 4]]
            for k in range(8):      # a shallow funnel with a wavy edge
                M[k % 2 if i % 2 else 0].add(c, q[k], q[(k + 1) % 8])
        else:
            M[1].add(*[c + (u * math.cos(a) + v * math.sin(a)) * r for k in range(7) for a in [k * 2 * PI / 7]])
    for m in M:
        m.__exit__(None)
    # the open flower, a bud, a seed head like a shower rose
    c = Vector((.02, .72, .1))
    stick((.03, 0, .06), c, .011, "#7d9a5a")
    with Faces("tintflower" + PINK, two=True) as f, Faces("tintflowerb#f7bccb", two=True) as g:
        for ring, n, up, l in ((g, 6, .35, .19), (f, 5, 1.3, .17)):
            for i in range(n):
                d = (around(i * 2 * PI / n + up) + UP * up).normalized()
                s = d.cross(UP).normalized() * .055
                q = c + d * l * .55
                ring.add(c, q - s, c + d * l + UP * .02, q + s)
    lathe([(.02, .74), (.045, .79), (0, .8)], YELLOW, 5, .02, 0, .1, close=False)
    stick((-.1, 0, -.02), (-.14, .72, -.05), .01, "#7d9a5a")
    lathe([(0, .7), (.048, .765), (0, .88)], "tintflower" + PINK, 5, -.14, 0, -.05, angle=80)
    stick((.1, 0, -.08), (.16, .6, -.12), .01, "#7d9a5a")
    lathe([(.012, .58), (.065, .665), (0, .67)], "#a9b46a", 6, .16, 0, -.12, angle=40)


# =================================================================================================== yards and kitchen gardens
@prop
def pl_banana():
    """ငှက်ပျော 3.2 × 2.6: three trunks of different ages"""
    M = [Faces(c, two=True, angle=60) for c in ("#6fae4e", "#5f9a4a", "#83bd5c")]
    for k, (x, z, h, r, n, l) in enumerate(((0, 0, 1.75, .13, 7, 1.35), (.46, -.2, 1.1, .1, 5, 1.05), (-.46, .12, .55, .07, 4, .8))):
        o = Vector((x, 0, z))
        top = o + Vector((x * .15, h, z * .1))
        tube([(x, -.02, z), tuple(o.lerp(top, .5)), tuple(top)], [r, r * .85, r * .55], ("#a3a366", "#9aa860", "#9db55e")[k], 5, cap=False)
        for i in range(n):
            t = i / n
            d = around(i * GA + k * 1.3)
            s = d.cross(UP).normalized()
            up = 1.25 - 1.0 * t
            f = [top + d * l * q * (.5 + .5 * t) + UP * l * (up * q - (.35 + .55 * t) * q * q) for q in (0, .2, .5, .78, 1)]
            w = [0, .19, .22, .17, 0]
            for e in (1, -1):      # each half torn across once or twice
                j = .82 if (i + (e > 0)) % 2 else 1.0
                q = [f[a] + s * e * w[a] * l * .8 - UP * w[a] * .35 for a in range(5)]
                m = M[(i + k + (e > 0)) % 3]
                m.add(f[0], q[1], f[1])
                m.add(f[1], q[1], q[2] * j + f[2] * (1 - j), f[2])
                m.add(f[2], q[2].lerp(f[3], .16), q[3], f[3])
                m.add(f[3], q[3].lerp(f[4], .1), f[4])
    for m in M:
        m.__exit__(None)
    # the bunch: a bent stalk, a hand or two of green fruit, the maroon bud
    a, b, c = Vector((0, 1.72, .05)), Vector((.05, 1.86, .36)), Vector((.05, 1.2, .5))
    tube([tuple(a), tuple(b), tuple(c)], .025, "#8a9a50", 3, cap=False)
    lathe([(0, -.32), (.11, -.12), (.05, .04)], "#7a2f4a", 5, c.x, c.y, c.z, close=False, angle=80)
    with Faces("#9cbf52") as m:
        for i in range(9):
            d = around(i * 2 * PI / 4.5 + (.35 if i > 4 else 0), .1)
            p = b.lerp(c, .32 if i > 4 else .58) + d * .02
            q = [p + d * .05 + Vector((0, y, 0)) + d.cross(UP) * x for x, y in ((-.045, -.04), (.045, -.04), (0, .05))]
            e = p + d * .19 + UP * .17
            for j in range(3):
                m.add(q[j], q[(j + 1) % 3], e, n=(q[j] + q[(j + 1) % 3]) / 2 - p - d * .05 + d * .01)


@prop
def pl_papaya():
    """သင်္ဘော 3.4 × 1.8"""
    lathe([(.11, 0), (.085, .7), (.07, 2.0), (.05, 2.75)], "#a89a86", 6, close=False)
    for y in (.6, 1.1, 1.6):      # the scars of old leaves
        lathe([(.093 - .012 * y, y), (.093 - .012 * y, y + .05)], "#80705f", 6, close=False)
    M = Faces("#5f9a4a", two=True), Faces("#4f8a42", two=True)
    for i in range(11):
        t = i / 10
        d = around(i * GA)
        o = UP * (2.72 - .3 * t)
        c = o + d * (.22 + .42 * t) + UP * (.5 - .42 * t)
        stick(o, c, .014, "#b9c070", 3, .01)
        u = (d * (.5 + .4 * t) + UP * (.35 - .75 * t)).normalized()
        s = u.cross(UP).normalized()
        n = s.cross(u)
        for k in range(7):      # seven fingers, the middle one longest, cut to the stalk
            a = (k - 3) * .74
            l = (.44, .38, .3, .2)[abs(k - 3)] * 1.05
            v, w = u * math.cos(a) + s * math.sin(a), s * math.cos(a) - u * math.sin(a)
            M[(k + i) % 2].add(c, c + v * l * .55 + w * l * .24, c + v * l - n * .05, c + v * l * .55 - w * l * .24)
    for i in range(9):
        a, y = i * GA, 2.5 - .055 * i
        d = around(a) * .125
        c = ("#8cae5e", "#7fa552", "#f2b84a")[2 if i > 6 else i % 2]
        lathe([(0, -.13), (.075, -.05), (.055, .07), (0, .1)], c, 4, d.x, y, d.z, angle=100, ry=i)
    for m in M:
        m.__exit__(None)


@prop
def pl_moringa():
    """ဒန့်သလွန် 3.6 × 2.2: lace"""
    G = "#b3a796"
    tube([(0, -.02, 0), (.04, .9, .02), (-.03, 1.75, 0), (.03, 2.5, .02)], [.085, .065, .055, .03], G, 5, cap=False)
    M = Faces(LEAF_L, two=True), Faces("#79b052", two=True)
    k = 0
    for i, (a, y0, l, y) in enumerate(((.3, 1.5, .62, 2.5), (1.6, 1.75, .55, 2.8), (2.8, 1.45, .66, 2.55), (4.0, 1.8, .55, 2.75), (5.2, 1.6, .64, 2.4), (.9, 2.4, .12, 3.15))):
        e = Vector((l * math.cos(a), y, l * math.sin(a)))
        stick((0, y0, 0), e, .03, G, 3, .012)
        for j in range(4):      # sprays: round leaflets in pairs along a rib that arches over
            d = around(a + (j - 1.5) * (.95 if i < 5 else 1.57), .1)
            s = d.cross(UP).normalized()
            for q in range(3):
                p = e + d * (.08 + .19 * q) + UP * (.12 + .15 * (j % 2) + .1 * q - .11 * q * q)
                for v in (-1, 1) if q < 2 else (0,):
                    c = p + s * v * (.12 - .02 * q) - UP * .05 * abs(v)
                    g = (d * (.55 - .5 * q) - UP * (.35 + .25 * q) + s * v * .5).normalized()      # hanging, so that it is seen from the side too
                    w, b = g.cross(around(a + k, .3)).normalized(), .098 - .01 * q
                    M[k % 2].add(c - g * b, c - w * b * .85, c + g * b, c + w * b * .85)
                    k += 1
    for m in M:
        m.__exit__(None)
    with Faces("tintpod#8a9a5a", two=True) as f:
        for i, (a, l, y) in enumerate(((.1, .5, 2.35), (.6, .4, 2.3), (2.6, .5, 2.4), (3.1, .42, 2.3), (4.9, .5, 2.25), (5.4, .55, 2.3), (1.7, .42, 2.6), (4.1, .42, 2.55))):
            p = around(a) * l + UP * y
            f.add(p + around(i) * .02, p - around(i) * .02, p - UP * (.55 + .08 * (i % 3)) + around(a) * .05)


@prop
def pl_lemongrass():
    """စပါးလင် .9 × .8"""
    lathe([(.09, 0), (.12, .16)], "#dfe3b8", 6, close=False)
    M = [Faces(c, two=True) for c in ("#8fb58a", "#7da77a", "#a3c294")]
    for i in range(42):
        t = (i + .5) / 42
        d = around(i * GA)
        s = d.cross(UP).normalized() * .016
        o, h = .08 + .36 * t, .86 - .3 * t
        p, c = d * .1 * t + UP * .06, d * (.06 + o * .55) + UP * h
        e = d * (o + .12 * t + .05) + UP * (h + .06 - .42 * t)
        M[i % 3].add(p - s * .6, p + s * .6, c + s, c - s)
        M[i % 3].add(c - s, c + s, e)
    for m in M:
        m.__exit__(None)


@prop
def pl_bamboo():
    """ဝါး 4.0 × 2.0: a young clump"""
    M = [Faces(c, two=True) for c in ("#7fb04e", LEAF, LEAF_L)]
    k = 0
    for i in range(9):
        a = i * GA
        t = i / 8
        d = around(a)
        o, h = d * (.08 + .2 * t), 3.75 - .9 * t
        way = lambda q: o + d * (.12 + .62 * t) * q * q + UP * h * (q - .05 * t * q * q)
        P = [way(q) for q in (0, .33, .66, 1)]
        c = ("#c8b85a", "#b9b356", "#d3c46a")[i % 3]
        tube([tuple(p) for p in P], [.04, .036, .028, .01], c, 3, cap=False)
        for q in (.2, .45):      # the joints
            p = way(q)
            tube([tuple(p - UP * .012), tuple(p + UP * .03)], .046, "#8f7f3c", 3, cap=False)
        for q in range(6):      # tufts of narrow leaves, from the middle up
            p = way(.47 + .105 * q)
            b = a + q * 2.2
            for j in range(3):
                e = around(b + (j - 1) * .8, .2 - .35 * (j % 2))
                s = e.cross(UP).normalized() * .04
                M[k % 3].add(p + e * .03 - s, p + e * .03 + s, p + e * .42 - UP * .1)
                k += 1
    for m in M:
        m.__exit__(None)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris, over = D.build_all(), []
    for n, t in tris.items():
        lim = BUDGET.get(n, 300)
        over += [n] if drawn(n) > lim else []
        pts = [v.co for o in bpy.data.objects[n].children for v in o.data.vertices]
        print("TRIS %-18s %4d in the file, %4d drawn of %d%s · %d colours · %.2f high, %.2f × %.2f" % (n, t, drawn(n), lim, "  OVER" if n in over else "", len(bpy.data.objects[n].children), max(p.z for p in pts), *(max(p[k] for p in pts) - min(p[k] for p in pts) for k in (0, 1))))
    print("TOTAL", sum(tris.values()), "in", len(tris), "parts,", sum(map(drawn, tris)), "drawn")
    if "--preview" in argv:
        folder = os.path.abspath(argv[argv.index("--preview") + 1])
        os.makedirs(folder, exist_ok=True)
        bpy.context.scene.display.shading.show_backface_culling = True      # as the game draws: "leaf…" gets a second skin, the rest is one-sided
        for o in [o for n in tris for o in bpy.data.objects[n].children if not o.data.materials[0].use_backface_culling]:
            bm = bmesh.new()
            bm.from_mesh(o.data)
            back = bmesh.ops.duplicate(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:])["geom"]
            bmesh.ops.reverse_faces(bm, faces=[f for f in back if isinstance(f, bmesh.types.BMFace)])
            bm.to_mesh(o.data)
            bm.free()
        T.K1 = list(tris)      # (sheets() numbers its first batch from 1: here that is everything)
        sheets(folder, argv[argv.index("--only") + 1].split(",") if "--only" in argv else list(tris))
    else:
        assert not over, over
        os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0      # no .blend1 beside it
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "props_plants.blend"), compress=True)
        out = os.path.join(HERE, "plants.glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_animations=False, export_texcoords=False, export_normals=True)
        D.squeeze(out)
        slim(out)
        print("WROTE", os.path.getsize(out) // 1024, "KB")
