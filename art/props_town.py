"""ရပ်ကွက် ပစ္စည်းများ, first batch (docs/plans/T27-map.md K1 · docs/MAP.md §၁၂) → art/town.glb + art/src/props_town.blend

Run:   blender -b -P art/props_town.py [-- --preview DIR [--only a,b]]     (--preview: DIR/sheet-1.jpg …, each part from two sides, a 1 m post beside it)

What makes a Yangon ward look like one. Same rules as props_day1.py, whose helpers this file borrows (nothing there is changed, and
art/props.glb is not written): three.js axes, 1 unit = 1 m, origin = bottom centre unless the part says otherwise, front = +z.
props.js loads both files into one table, so names must not repeat.
Budgets, counted as the game draws them ("leaf…" is two-sided there and counts twice): small 150 · medium 600 · a landmark 4,000.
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
from props_day1 import (ALU, ALU_D, BAMBOO, CLAY, CLAY_D, CREAM, INK, LEAF, LEAF_D, LEAF_L, PADAUK, PI, PLANK, R, RED, ROPE, STEEL, V, WHITE, WOOD, WOOD_D,  # noqa: E402
                        at, ball, box, emit, lathe, leaf, prop, put, ring, sheet, tube)

D.PROPS.clear()      # only this file's parts from here on
BUDGET = {"tyre_swing": 150, "banyan_shrine": 4000}      # everything else: 600

CONC, CONC_D, WET = "#c9c0b4", "#a89f98", "#a39a98"
CABLE, STEEL_G, STEEL_D = "#3b3040", "#8f8794", "#6b6470"
BLUE, BLUE_L, BLUE_D = "#4f83c4", "#6a9ad2", "#3b6aa8"      # plastic: indigo-blue, far from the water's turquoise
WATER, FOAM = "#3fd3e0", "#cff6fa"
RUST = "#a4684f"


# ------------------------------------------------------------------------------------------------------------- small shared pieces
def rod(a, b, r, col, seg=4):
    """a straight bar without end caps: 8 triangles"""
    tube([a, b], r, col, seg, cap=False)


def slab(poly, d, col, bend=None, **k):
    """a flat outline (x, y; anticlockwise) with a thickness d along z; bend(x, y) → z"""
    bm = bmesh.new()
    f = bend or (lambda x, y: 0)
    a, b = ([bm.verts.new(V(x, y, f(x, y) + s * d / 2)) for x, y in poly] for s in (1, -1))
    bm.faces.new(a)
    bm.faces.new(list(reversed(b)))
    for i in range(len(poly)):
        j = (i + 1) % len(poly)
        bm.faces.new((a[j], a[i], b[i], b[j]))
    if bend:
        bmesh.ops.triangulate(bm, faces=[g for g in bm.faces if len(g.verts) > 4])
    with put(**k):
        return emit(bm, col, True, 40)


def disc(r, col, h=0, n=10, sx=1, sz=1, **k):
    """a flat round face looking up: n − 2 triangles"""
    bm = bmesh.new()
    bm.faces.new([bm.verts.new(V(r * sx * math.cos(-i / n * 2 * PI), h, r * sz * math.sin(-i / n * 2 * PI))) for i in range(n)])
    with put(**k):
        return emit(bm, col, False)


def blade(pts, w, col, **k):
    """a long leaf along pts (x, y), pointed at the end, two-sided"""
    bm = bmesh.new()
    n = len(pts)
    rows = [[bm.verts.new(V(x, y, s * w * (.55 if i == 0 else 1) / 2)) for s in (-1, 1)] for i, (x, y) in enumerate(pts[:-1])]
    tip = bm.verts.new(V(pts[-1][0], pts[-1][1], 0))
    for i in range(n - 2):
        bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
    bm.faces.new((rows[-1][0], rows[-1][1], tip))
    with put(**k):
        return emit(bm, "leaf" + col, True, 80)


def nugget(r, col, x, y, z, sx=1, sy=.6, sz=1, ry=0, n=5):
    """a small fried or stony lump: 2n triangles"""
    lathe([(0, -r * sy), (r, 0), (0, r * sy)], col, n, x, y, z, sx=sx, sz=sz, ry=ry, angle=80)


def drum(x, z, c, ry=0, h=.79, r=.265, n=12):
    """a blue plastic drum's side: a plain wall with two rolling hoops laid on it"""
    lathe([(r * .98, 0), (r, h)], c, n, x, 0, z, ry=ry, close=False)
    for y in (h * .31, h * .67):
        lathe([(r * .98, y - .035), (r * 1.075, y), (r * .98, y + .035)], c, n, x, 0, z, ry=ry, close=False, angle=60)


def flag(x, y, z, c, w=.075, h=.17):
    """a paper pennant, two-sided"""
    bm = bmesh.new()
    bm.faces.new([bm.verts.new(V(*q)) for q in ((x - w, y, z), (x, y - h, z + .02), (x + w, y, z))])
    emit(bm, "leaf" + c, False)


def small_pot(x, y, z, s=1, seg=9, lid=True):
    """ရေအိုး, the light version of props_day1.clay_pot"""
    with put(x, y, z, s=s):
        lathe([(.08, 0), (.2, .09), (.215, .19), (.1, .31), (.095, .34), (.135, .375)], CLAY, seg, angle=60, close=False)
        if lid:
            lathe([(.15, .372), (.15, .39), (.03, .405), (0, .44)], "#d9b98f", seg, angle=30)


# ------------------------------------------------------------------------------------------------------------ ၁ အဝတ်လှန်းကြိုး
@prop
def laundry_line():
    """origin = the middle between the cord's two ends (x ±1.25, y 0); it sags to −.13, the longest thing hangs to −.95
    tint names: longyi, htamein, shirt, towel"""
    HL = 1.25
    cy = lambda x: -.13 * (1 - (x / HL) ** 2)
    tube([(x, cy(x), 0) for x in (-HL, -.8, -.35, .1, .55, .9, HL)], .012, WHITE, 3, cap=False)

    def drape(x, w, l, bands, ph=0, back=.8, wave=.022, n=4):
        """a cloth folded over the cord: the front l long, the back a bit shorter; bands [(v0, v1, colour)] from the cord down"""
        for v0, v1, c in bands:
            def f(u, v, s, ll):
                t = v0 + (v1 - v0) * v
                xx = x + (u - .5) * w * (1 - .06 * t)
                return (xx, cy(x + (u - .5) * w) + .012 - ll * t + .012 * math.sin(u * 5 + ph) * t, s * (.013 + .02 * t) + wave * math.sin(u * 9 + ph) * (.25 + t))
            sheet(lambda u, v: f(u, v, 1, l), n, 1, c, False)
            sheet(lambda u, v: f(1 - u, v, -1, l * back), n, 1, c, False)

    def shirt(x, w, h, col, sl, trim=None, ph=0):
        """hung by its shoulders: body, short sleeves, a scooped neck"""
        s, y0 = w / 2, cy(x)
        poly = [(-s * .8, -h), (s * .8, -h), (s * .82, -h * .36), (s + sl * .55, -h * .47), (s + sl, -h * .24), (s * .74, .0), (s * .3, .02), (0, -h * .13), (-s * .3, .02), (-s * .74, .0), (-s - sl, -h * .24), (-s - sl * .55, -h * .47), (-s * .82, -h * .36)]
        slab(poly, .035, col, bend=lambda a, b: .028 * math.sin(a * 16 + ph) * (-b / h), x=x, y=y0)
        if trim:
            slab([(-s * .34, .024), (-s * .24, .024), (0, -h * .115), (s * .24, .024), (s * .34, .024), (0, -h * .2)], .046, trim, x=x, y=y0)
        for k in (-1, 1):
            box(.022, .075, .05, "#e2b45a", x + k * s * .5, y0 - .025, 0, bevel=0)
    # a man's checked longyi · a school shirt · a striped towel · a woman's htamein with its black waistband · a child's shirt
    for v0, v1, on in ((0, .2, 0), (.2, .26, 1), (.26, .5, 0), (.5, .56, 1), (.56, .8, 0), (.8, .86, 1), (.86, 1, 0)):
        for u0, u1, up in ((0, .3, 0), (.3, .37, 1), (.37, .7, 0), (.7, .77, 1), (.77, 1, 0)):
            def f(u, v, s, u0=u0, u1=u1, v0=v0, v1=v1):
                uu, t = u0 + (u1 - u0) * (u if s > 0 else 1 - u), v0 + (v1 - v0) * v
                xx = -.86 + (uu - .5) * .46
                return (xx, cy(xx) + .012 - (.74 if s > 0 else .6) * t, s * (.013 + .02 * t) + .022 * math.sin(uu * 9) * (.25 + t))
            for s in (1, -1):
                sheet(lambda u, v, s=s, f=f: f(u, v, s), 1, 1, "#e9c9a8" if on or up else "tintlongyi#7a3f52", False)
    shirt(-.38, .34, .46, WHITE, .11, None, 1)
    drape(.02, .26, .44, [(0, .62, "tinttowel#f1c2b8"), (.62, .76, WHITE), (.76, 1, "tinttowel#f1c2b8")], 2, 1, .014, 3)
    drape(.43, .4, .78, [(0, .16, INK), (.16, .74, "tinthtamein#d9803f"), (.74, .86, PADAUK), (.86, 1, "tinthtamein#d9803f")], 3)
    shirt(.87, .27, .36, "tintshirt#e0574f", .09, WHITE, 2)


# --------------------------------------------------------------------------------------------------------------------- ၂ ရေတိုင်ကီ
@prop
def water_tank():
    """1.0 × 1.0 at the feet, the deck at .92, the lid's top at 2.12 · tint name: tank"""
    for sx in (-1, 1):
        for sz in (-1, 1):
            tube([(sx * .46, 0, sz * .46), (sx * .38, .9, sz * .38)], .034, STEEL_G, 4, cap=False)
            box(.13, .03, .13, CONC_D, sx * .46, 0, sz * .46, bevel=0)
    for s in (-1, 1):
        rod((-.42, .42, s * .42), (.42, .42, s * .42), .02, STEEL_D, 3)
        rod((s * .42, .42, -.42), (s * .42, .42, .42), .02, STEEL_D, 3)
        rod((-.45, .06, s * .45), (.39, .84, s * .39), .016, RUST, 3)
        rod((s * .45, .06, .45), (s * .39, .84, -.39), .016, RUST, 3)
    for k in range(4):
        box(.94, .045, .16, WOOD, 0, .9, -.36 + k * .24, bevel=0)
    T = "tinttank#4f83c4"
    prof = [(.4, .945)]
    for k in range(4):      # the moulded ribs
        y = 1.0 + k * .215
        prof += [(.435, y), (.435, y + .13), (.41, y + .16)] if k < 3 else [(.435, y), (.43, y + .1)]
    lathe(prof + [(.33, 1.88), (.17, 1.98)], T, 12, angle=34, close=False)
    lathe([(.185, 1.97), (.185, 2.05), (.1, 2.09), (0, 2.1)], "#2f2a38", 8, angle=30)
    # out at the bottom and down, in at the shoulder: the pipes everybody runs outside
    tube([(.36, 1.03, .2), (.56, 1.03, .3), (.56, .5, .3), (.56, .0, .3)], .026, CREAM, 5, cap=False)
    box(.09, .035, .035, RED, .56, .74, .345, bevel=0)
    tube([(-.3, 1.84, .1), (-.55, 1.92, .18), (-.57, 1.5, .18), (-.57, 0, .18)], .02, STEEL_D, 4, cap=False)


# ----------------------------------------------------------------------------------------------------------- ၃ ဓာတ်တိုင်နဲ့ ကြိုးရှုပ်
@prop
def pole_tangle():
    """4.3 high. Wires to the next pole start at (±.62 | ±.3, 4.06, 0) on the insulators, the black bundles at (±.95, 3.15 | 3.05 | 2.73, .14)"""
    lathe([(.125, 0), (.115, .9), (.075, 4.3), (0, 4.32)], CONC, 7, angle=60)
    box(1.42, .075, .07, STEEL_G, 0, 3.9, .07, bevel=0)
    for x in (-.62, -.3, .3, .62):
        lathe([(.05, 0), (.055, .08), (0, .13)], "#8a4a36", 5, x, 3.975, .07, angle=50)
    # the transformer: an oil tank with cooling fins, on two brackets, three bushings on top
    with put(0, 2.98, -.36):
        box(.62, .52, .36, "#9aa89c", 0, 0, 0, bevel=0)
        box(.7, .05, .42, "#7d8c82", 0, .52, 0, bevel=0)
        for s in (-1, 1):
            for z in (-.09, .09):
                box(.12, .38, .05, "#7d8c82", s * .36, .07, z, bevel=0)
        for x in (-.2, .0, .2):
            lathe([(.05, 0), (.045, .1), (0, .2)], CREAM, 5, x, .57, 0, angle=50)
        box(.66, .06, .08, STEEL_D, 0, -.06, .1, bevel=0)
    # meter boxes on the street's side
    for x, y, w, h, c in ((-.0, 1.42, .3, .36, "#b9bec0"), (-.02, .98, .24, .28, "#d9cfae")):
        box(w, h, .13, c, x, y, .16, bevel=0)
        disc(w * .33, "#3a3446", 0, 7, x=x, y=y + h * .6, z=.232, rx=PI / 2)
        disc(w * .23, WHITE, 0, 6, x=x, y=y + h * .6, z=.24, rx=PI / 2)
    # the knot: bundles passing by, loops nobody took down, coils of spare cable, drops into the meters
    C = "#2f2834"
    for i, (y, z, d) in enumerate(((3.02, .14, .12), (2.84, .2, .2), (2.68, .14, .05))):
        tube([(-.95, y + d, z), (-.35, y - d * .5, z + .03), (.12, y + .05 * (-1) ** i, z + .05), (.95, y + d * 1.2, z)], .042 - .006 * i, (C, CABLE, C)[i], 3, cap=False)
    tube([(-.72, 3.08, .16), (-.42, 2.36, .24), (.02, 2.16, .26), (.36, 2.42, .24), (.6, 3.0, .16)], .026, C, 3, cap=False)
    tube([(-.2, 2.95, .2), (.16, 2.02, .28), (.46, 2.26, .24), (.3, 2.9, .18)], .022, CABLE, 3, cap=False)
    tube([(-.85, 2.8, .16), (-.5, 2.2, .2), (-.1, 2.05, .24), (.1, 2.75, .2)], .02, CABLE, 3, cap=False)
    tube([(.05, 2.75, .2), (.4, 2.62, .26), (.62, 2.3, .22), (.75, 2.8, .16)], .024, C, 3, cap=False)
    ring(.25, .036, C, -.32, 2.42, .25, seg=9, tseg=3, rx=PI / 2 - .1, sz=1.25)
    ring(.19, .03, CABLE, .28, 2.2, .22, seg=8, tseg=3, rx=PI / 2 + .1, sz=1.3)
    tube([(.02, 2.8, .18), (-.13, 2.2, .18), (-.05, 1.76, .19)], .028, C, 3, cap=False)
    tube([(.1, 2.7, .17), (.2, 1.9, .15), (.17, 1.4, .15), (.05, 1.22, .17)], .02, CABLE, 3, cap=False)
    for s in (-1, 1):
        tube([(s * .2, 3.7, -.34), (s * .24, 3.84, -.05), (s * .3, 4.06, .07)], .016, C, 3, cap=False)


# ------------------------------------------------------------------------------------------------------------------------- ၄ မီးစက်
@prop
def generator():
    """the cage 1.2 × .66, its zinc lid at 1.0, the exhaust to 1.75 · tint name: engine"""
    E, ED = "tintengine#6f9a78", "#4f6a5c"
    for z in (-.24, .24):
        box(1.2, .07, .08, WOOD_D, 0, 0, z, bevel=0)
    # the engine: block, finned cylinder, flywheel, tank on top — and the round alternator behind it on the same shaft
    box(.42, .3, .32, E, -.26, .09, 0, bevel=.03)
    for k in range(2):
        box(.27, .03, .3, ALU_D, -.26, .42 + k * .065, 0, bevel=0)
    box(.4, .14, .26, "#c8553d", -.24, .57, 0, bevel=.03)
    lathe([(0, .02), (.035, .02), (.035, .045), (0, .05)], INK, 6, -.32, .69, 0)
    lathe([(.0, 0), (.17, 0), (.17, .05), (0, .065)], INK, 8, -.47, .28, 0, rz=PI / 2, angle=40)
    lathe([(.15, 0), (.165, .04), (.165, .3), (.12, .36), (0, .36)], "#b9bec0", 7, .02, .27, 0, rz=-PI / 2, angle=40)
    box(.2, .13, .16, ED, .2, .43, 0, bevel=0)
    disc(.045, WHITE, 0, 5, x=.2, y=.5, z=.083, rx=PI / 2)
    # exhaust: out of the block, a fat silencer, straight up through the lid with a flap
    tube([(-.26, .45, -.17), (-.26, .5, -.4), (-.26, .72, -.42)], .028, RUST, 4, cap=False)
    lathe([(.03, .7), (.075, .75), (.075, 1.08), (.03, 1.13), (.03, 1.68), (.0, 1.66)], RUST, 6, -.26, 0, -.42, angle=40)
    disc(.05, STEEL_D, 0, 5, x=-.285, y=1.71, z=-.42, rz=.7)
    # the cage: a welded frame, thin bars, the lid weighed down with a brick, a padlock
    X, Z, H = .6, .33, .98
    G = "#7b8794"
    for x in (-X, X):
        for z in (-Z, Z):
            rod((x, .0, z), (x, H, z), .022, G)
    for y in (.08, .53, H):
        tube([(-X, y, -Z), (X, y, -Z), (X, y, Z), (-X, y, Z)], .018, G, 3, closed=True)
    for i in range(1, 7):
        x = -X + i * 2 * X / 7
        for z in (-Z, Z):
            rod((x, .08, z), (x, H, z), .009, G, 3)
    for i in range(1, 3):
        for x in (-X, X):
            rod((x, .08, -Z + i * Z / 1.5), (x, H, -Z + i * Z / 1.5), .009, G, 3)
    D.corrugated(1.34, .78, "#aeb4ba", 1.0, 1.03, 10, .016)
    box(.2, .07, .1, RED, .36, 1.03, .1, bevel=0, ry=.5)
    box(.07, .075, .035, PADAUK, .15, .47, Z + .025, bevel=0)


# ---------------------------------------------------------------------------------------------------------------------- ၅ ရေစည်တန်း
@prop
def water_drums():
    """three drums along x (±.6), r .27, rim .80; the open one is on the right, its water at .70"""
    r, n = .265, 12
    for x, z, c, ry in ((-.61, 0, BLUE, 0), (-.02, -.05, BLUE_L, .3), (.6, .03, BLUE, .15)):
        drum(x, z, c, ry)
        if x < .5:
            lathe([(r * 1.05, .765), (r * 1.05, .815), (0, .822)], BLUE_D, n, x, 0, z, ry=ry, close=False, angle=35)
        else:
            lathe([(r, .79), (r * .87, .79), (r * .88, .7)], BLUE_D, n, x, 0, z, ry=ry, angle=30)
            disc(r * .89, WATER, .72, n, x=x, z=z, ry=-ry)
            disc(r * .3, FOAM, .73, 6, x=x - .08, z=z + .08, sz=.6)
    # its lid leans on the drum, a dipper bowl waits on the next one
    with put(.3, .235, .4, ry=.25, rx=PI / 2 - .28):
        lathe([(r * 1.04, 0), (r * 1.04, .045), (0, .05)], BLUE_D, 11, angle=35, close=False)
    lathe([(.07, .822), (.13, .91), (.105, .91), (0, .85)], "tintbowl#e0574f", 9, -.04, 0, -.02, angle=40, close=False)
    tube([(.08, .885, -.02), (.2, .905, .04), (.28, .895, .07)], .017, "tintbowl#e0574f", 3)


# ---------------------------------------------------------------------------------------------------------------- ၆ လက်နှိပ်ရေတုံကင်
@prop
def hand_pump():
    """the apron 1.3 × 1.1, its kerb .1; the pump's cap 1.05, the handle's end (.0, .95, −.62); the bucket under the spout at (0, .06, .33) · tint name: bucket"""
    P, PD = "#6f927c", "#56725f"
    box(1.3, .06, 1.1, CONC, 0, 0, 0, bevel=0)
    for x, z, w, d in ((0, -.51, 1.3, .08), (-.61, 0, .08, .94), (.61, 0, .08, .94), (-.4, .51, .5, .08), (.4, .51, .5, .08)):      # a kerb with a gap where the water runs out
        box(w, .055, d, CONC_D, x, .055, z, bevel=0)
    disc(.3, WET, .067, 9, x=.03, z=.32, sz=.85)
    disc(.09, WET, .068, 6, x=0, z=.52, sz=1.6)
    # cast iron: a flanged foot, the pipe, the barrel, a wide collar at the cap
    lathe([(.13, .06), (.13, .09), (.06, .11), (.052, .36), (.1, .4), (.1, .43), (.085, .45), (.085, .8), (.125, .85), (.125, .9), (.06, .94), (.03, 1.0), (0, 1.0)], P, 10, 0, 0, -.12, angle=40)
    tube([(0, .62, -.06), (0, .64, .14), (0, .6, .27), (0, .5, .31)], [.05, .042, .04, .048], P, 7, cap=False)
    disc(.042, "#2f2a38", 0, 6, x=0, y=.505, z=.31, rx=PI)
    # the lever: a fork on the cap, a long curved arm, a worn grip
    for s in (-1, 1):
        box(.022, .2, .06, PD, s * .045, .88, -.21, bevel=0)
    tube([(0, 1.0, -.1), (0, 1.07, -.2), (0, 1.09, -.34), (0, 1.0, -.52), (0, .84, -.64)], [.02, .03, .026, .022, .022], PD, 5, cap=False)
    tube([(0, .87, -.62), (0, .76, -.68)], .032, WOOD, 6)
    tube([(0, 1.02, -.1), (0, .9, -.12)], .014, STEEL, 4, cap=False)
    with put(0, .063, .33):
        lathe([(.115, 0), (.155, .22), (.17, .225), (.165, .245), (.148, .235), (.14, .17)], "tintbucket#e0574f", 10, angle=35, close=False)
        disc(.143, WATER, .185, 10)
        tube([(-.16, .22, 0), (-.13, .13, .13), (0, .1, .185), (.13, .13, .13), (.16, .22, 0)], .008, STEEL_D, 3, cap=False)
    tube([(0, .5, .315), (0, .25, .325)], [.022, .03], WATER, 5, cap=False)


# ------------------------------------------------------------------------------------------------------------------- ၇ အကြော်ဆိုင်
@prop
def fritter_stall():
    """1.9 × 1.4; the table's top .46, the wok's rim .56 at (−.62, .1), stools in front, the umbrella's rim 1.75, its top 2.2 · tint name: stool"""
    # the table and what is on it
    box(.86, .04, .5, PLANK, .22, .42, -.05, bevel=0)
    for x in (-.15, .59):
        for z in (-.25, .15):
            rod((x, 0, z), (x, .42, z), .026, WOOD_D)
    lathe([(.22, .465), (.275, .505), (0, .475)], ALU, 11, .06, 0, -.04, angle=40, close=False)
    G, GD = "#e2a13f", "#c9803a"
    for i, (x, z, y, ry) in enumerate(((-.08, .04, 0, 0), (.07, .1, 0, 1), (.19, .02, 0, 2), (.17, -.13, 0, .5), (.01, -.17, 0, 1.6), (.0, -.03, .065, .8), (.12, -.04, .065, 2.2), (.05, -.05, .125, 0))):
        nugget(.092, G if i % 3 else GD, x, .5 + y, z, sx=1.25, sy=.5, sz=.8, ry=ry, n=5)
    lathe([(.0, -.17), (.075, -.09), (.05, .06), (.05, .15), (0, .18)], "#b9cf86", 6, .5, .53, -.12, rz=PI / 2 - .1, ry=.5, angle=80)       # the bottle gourd
    lathe([(.05, 0), (.075, .05), (0, .035)], "#c8553d", 7, .5, .46, .1, close=False)          # the sour chilli dip
    # the stove and the wok
    lathe([(.18, 0), (.2, .2), (.15, .24), (.21, .42)], CLAY, 8, -.62, 0, .1, angle=40, close=False)
    slab([(-.075, 0), (.075, 0), (.06, .09), (-.06, .09)], .06, "#ff9a3c", x=-.62, y=.05, z=.265)      # the fire door
    lathe([(.0, .38), (.17, .42), (.29, .56), (.265, .55), (.21, .48)], "#4a4350", 10, -.62, 0, .1, angle=50, close=False)
    disc(.22, "#e0a83e", .49, 10, x=-.62, z=.1)
    for x, z, ry in ((-.7, .06, 0), (-.56, .02, 1), (-.6, .2, 2)):
        nugget(.062, G, x, .5, z, sx=1.25, sy=.45, sz=.85, ry=ry)
    tube([(-.5, .52, .14), (-.28, .74, .3)], .012, STEEL_D, 3, cap=False)
    # low plastic stools
    for x, z, c in ((-.05, .52, "tintstool#e0574f"), (.5, .5, "tintstool#e0574f")):
        box(.24, .035, .24, c, x, .225, z, bevel=0)
        for sx in (-1, 1):
            box(.045, .23, .21, c, x + sx * .115, 0, z, bevel=0, taper=(.7, .8), rz=sx * .1)
    # the umbrella: eight gores, faded, a valance, its pole in a tin of cement
    for k in range(8):
        a0, a1 = k / 8 * 2 * PI, (k + 1) / 8 * 2 * PI
        bm = bmesh.new()
        t = bm.verts.new(V(0, .36, 0))
        m = [bm.verts.new(V(.5 * math.cos(a), .24, .5 * math.sin(a))) for a in (a0, a1)]
        e = [bm.verts.new(V(.92 * math.cos(a), .02, .92 * math.sin(a))) for a in (a0, a1)]
        h = [bm.verts.new(V(.93 * math.cos(a), -.1, .93 * math.sin(a))) for a in (a0, a1)]
        for f in ((t, m[1], m[0]), (m[0], m[1], e[1], e[0]), (e[0], e[1], h[1], h[0])):
            bm.faces.new(f)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if sum(f.normal.z for f in bm.faces) < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
        with put(.1, 1.82, -.24, rx=.1, rz=-.06):
            emit(bm, "leaf" + (CREAM if k % 2 else "#d98a80"), True, 30)
    rod((.08, 0, -.36), (.1, 2.22, -.24), .022, WOOD_D, 5)
    lathe([(.14, 0), (.14, .16), (0, .17)], CONC_D, 7, .08, 0, -.36, close=False)


# ------------------------------------------------------------------------------------------------------------------- ၈ တာယာဒန်း
@prop
def tyre_swing():
    """origin = where the rope is tied (y 0), so it can swing; the tyre's middle at −1.55, its lowest point −1.91"""
    n, r = 12, .36
    prof = [(1.0, -.075), (1.0, .075), (.82, .1), (.62, .06), (.62, -.06), (.82, -.1)]
    bm = bmesh.new()
    rows = [[bm.verts.new(V(r * k * math.cos(a), r * k * math.sin(a), z)) for k, z in prof] for a in (i / n * 2 * PI for i in range(n))]
    for i in range(n):
        for j in range(6):
            if j == 3:
                continue      # (the inside of the tyre's rim, hardly seen: 24 triangles saved)
            bm.faces.new((rows[i][j], rows[(i + 1) % n][j], rows[(i + 1) % n][(j + 1) % 6], rows[i][(j + 1) % 6]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    with put(0, -1.55, 0):
        emit(bm, "#4a4350", True, 30)
    tube([(0, 0, 0), (0, -1.2, 0)], .022, "#b98f5e", 3, cap=False)
    tube([(0, -1.2, .0), (0, -1.24, .1), (0, -1.36, .0), (0, -1.24, -.1)], .024, "#b98f5e", 3, closed=True)


# --------------------------------------------------------------------------------------------------------------------- ၈ ပန်းအိုးတန်း
@prop
def pot_row():
    """a plank on bricks and a higher one behind: 1.5 × .5; tins, a cut bottle, a clay pot, all planted"""
    for y, z in ((.16, .12), (.4, -.14)):
        box(1.5, .035, .22, PLANK, 0, y, z, bevel=0)
    for x in (-.6, .6):
        box(.12, .16, .2, RED, x, 0, .12, bevel=0)
        box(.12, .4, .18, "#b8653d", x, 0, -.14, bevel=0)

    def tin(x, y, z, r, h, c, band=None, seg=7):
        lathe([(r * .94, 0), (r, h), (r * .86, h)], c, seg, x, y, z, close=False, angle=40)
        disc(r * .86, "#6b4a3a", h * .97, seg, x=x, y=y, z=z)
        if band:
            lathe([(r * .985, h * .3), (r * 1.01, h * .68)], band, seg, x, y, z, close=False)
        return y + h * .85
    # behind: snake plant · croton · marigolds
    y = tin(-.55, .435, -.14, .1, .17, "#e2b45a", RED)
    for i in range(6):
        a = i * 2.4
        blade([(.01, 0), (.05, .2 + .03 * (i % 3)), (.06, .38 + .05 * (i % 2))], .06, LEAF_D if i % 2 else "#8cae5e", x=-.55, y=y, z=-.14, ry=a)
    y = tin(-.08, .435, -.14, .095, .16, "#f1c2b8", WHITE)
    for i in range(6):
        a = i * 2.4
        blade([(0, 0), (.1, .16 + .04 * (i % 2)), (.2, .13 + .1 * (i % 3))], .06, ("#c8553d", LEAF, "#e2a13f")[i % 3], x=-.08, y=y, z=-.14, ry=a)
    y = tin(.42, .435, -.14, .105, .15, "#8fb5b0", CREAM)
    ball(.14, LEAF, .42, y + .1, -.14, sy=.8, noise=.2)
    for i in range(4):
        a = i * 1.6
        nugget(.045, PADAUK, .42 + math.cos(a) * .08, y + .155 + .02 * (i % 2), -.14 + math.sin(a) * .08, n=5)
    # in front: a clay pot of spider plant, an oil tin of chillies, a small milk tin
    lathe([(.07, 0), (.115, .13), (.135, .15), (.1, .15)], CLAY, 8, -.32, .195, .12, close=False, angle=40)
    disc(.11, "#6b4a3a", .147, 8, x=-.32, y=.195, z=.12)
    for i in range(8):
        a = i * 2.4
        blade([(0, 0), (.1, .13), (.21, .02 - .05 * (i % 2))], .04, LEAF_L if i % 2 else LEAF, x=-.32, y=.34, z=.12, ry=a)
    box(.2, .2, .15, "#c9d2dc", .16, .195, .12, bevel=0)
    box(.206, .09, .156, "#e0574f", .16, .25, .12, bevel=0)
    ball(.13, LEAF_D, .16, .48, .12, sy=.85, noise=.25)
    for i in range(4):
        a = i * 1.6 + .5
        lathe([(0, -.05), (.014, 0), (0, .02)], "#e0452f", 4, .16 + math.cos(a) * .115, .45, .12 + math.sin(a) * .115)
    y = tin(.56, .195, .12, .075, .13, "#fbf4e6", "#5585bd", 7)
    for i in range(5):
        blade([(0, 0), (.05, .1), (.11, .15 - .03 * (i % 2))], .05, LEAF_L, x=.56, y=y, z=.12, ry=i * 2.4)


# ----------------------------------------------------------------------------------------------------------------- ၉ ညောင်ပင် နတ်စင်
@prop
def banyan_shrine():
    """the crown 7 across and 6.2 high, the round seat r 1.45 and .34 high, the shrine on the trunk's front at 1.35, the water pots at (1.75, .95)"""
    B, BL, BD = "#8d7566", "#a08876", "#745f55"
    lathe([(1.5, 0), (1.5, .27), (1.56, .27), (1.56, .34), (0, .36)], CREAM, 16, angle=30)
    lathe([(1.505, .0), (1.505, .07)], RED, 16, close=False)
    # the trunk: many stems grown into one, flaring into roots that spill over the seat
    for k in range(11):
        a = k / 11 * 2 * PI + .2 * math.sin(k * 3)
        w = .75 + .5 * R.random()
        c, s = math.cos(a), math.sin(a)
        c2, s2 = math.cos(a + .5), math.sin(a + .5)
        c3, s3 = math.cos(a + .9), math.sin(a + .9)
        tube([(c * 1.12 * w, .33, s * 1.12 * w), (c * .62, .52, s * .62), (c * .4, 1.0, s * .4), (c2 * .34, 1.8, s2 * .34), (c3 * .42, 2.7, s3 * .42)], [.05, .13, .19, .19, .15], (B, BL, B, BD)[k % 4], 6, cap=False)
    tube([(0, .3, 0), (0, 2.8, 0)], [.42, .4], BD, 7, cap=False)
    # limbs
    for a, l, y, r in ((.3, 2.3, 4.0, .2), (1.2, 1.7, 4.4, .16), (2.6, 2.4, 4.1, .2), (3.8, 2.0, 3.9, .17), (5.1, 2.3, 4.0, .19), (1.9, .9, 5.0, .16)):
        tube([(.1 * math.cos(a), 2.3, .1 * math.sin(a)), (.4 * l * math.cos(a), 3.0, .4 * l * math.sin(a)), (l * math.cos(a), y, l * math.sin(a))], [r, r * .8, r * .45], B, 6, cap=False)
    # the crown: wide and flat, darker underneath
    G = ("#6b9a55", "#7dab62", "#5c8a4c", "#8bb86c")
    for i in range(10):      # (over the shrine, +z, it starts further back and higher: you look in under it)
        a = i / 10 * 2 * PI + PI / 10
        f = max(0, math.sin(a)) ** 3
        d = 2.35 - .5 * f + .2 * (i % 2)
        ball(.98 + .14 * (i % 2), G[i % 3], math.cos(a) * d, 4.2 + .22 * (i % 3) + .45 * f, math.sin(a) * d, sy=.62, sub=2, noise=.16, angle=180)
    for i in range(5):
        a = i / 5 * 2 * PI + .7
        ball(1.15, G[(i + 1) % 4], math.cos(a) * 1.25, 5.1 + .14 * (i % 2), math.sin(a) * 1.25, sy=.66, sub=2, noise=.16, angle=180)
    ball(1.15, G[3], 0, 5.6, 0, sy=.6, sub=2, noise=.16, angle=180)
    # hanging roots: curtains of thin ones, a few that reached the ground and became props
    for i in range(36):
        a = i * 2.4
        d = 1.0 + 1.7 * ((i * 7) % 10) / 10
        x, z = math.cos(a) * d, math.sin(a) * d
        if z > .7 and abs(x) < 1.0:
            continue      # keep the shrine's front clear
        y1 = 1.3 + 1.0 * R.random()
        tube([(x, 4.1, z), (x + .04, (4.1 + y1) / 2, z + .03), (x * .98, y1, z)], [.05, .038, .012], BL if i % 3 else "#b59a80", 3, cap=False)
    for x, z, r in ((-1.95, .55, .08), (1.6, -1.35, .09), (-1.2, -1.75, .07), (-1.75, .8, .05)):
        tube([(x * 1.06, 0, z * 1.06), (x, .2, z), (x * .97, 1.8, z), (x, 4.1, z)], [r * 2, r * 1.1, r, r * 1.3], BL, 5, cap=False)
    # red and white cloth tied round the trunk, under the shrine
    n = 12
    for y0, y1, c in ((1.02, 1.16, WHITE), (1.16, 1.3, "#c8453d")):
        lathe([(.62, y0), (.6, y1)], "leaf" + c, n, close=False, wave=lambda i, k: 1 + .04 * (-1) ** i)
    for s, c in ((-.1, WHITE), (.08, "#c8453d")):
        sheet(lambda u, v, s=s: (s - .07 + .14 * u + .03 * v, 1.12 - .42 * v, .63 + .03 * math.sin(v * 5 + s * 20)), 1, 3, c)
    # the nat's house: a shelf on brackets, a dark room, and a pyatthat roof: tiers getting smaller, a leaf-shaped gable on each, a tall spire
    with put(0, 1.4, .76, s=1.18):
        RD, GO = "#93503a", "#eabf5c"
        box(.78, .05, .52, RD, 0, 0, 0)
        box(.82, .03, .56, GO, 0, -.03, 0, bevel=0)
        for s in (-1, 1):
            tube([(s * .3, -.02, .16), (s * .22, -.38, -.2)], .03, WOOD_D, 4, cap=False)
            for z in (-.17, .17):
                box(.05, .46, .05, RD, s * .29, .05, z, bevel=0)
            box(.02, .46, .3, "#e8c98a", s * .29, .05, 0, bevel=0)
        box(.56, .46, .03, "#7a2f2a", 0, .05, -.17, bevel=0)
        # a curtain drawn aside on each side, the coconut with its red headcloth, bananas' green, two vases of flowers
        for s in (-1, 1):
            sheet(lambda u, v, s=s: (s * (.265 - (.15 - .09 * v) * (u if s < 0 else 1 - u)), .49 - .36 * v, .175 + .012 * math.sin(u * 8)), 2, 2, PADAUK)
        lathe([(0, .05), (.12, .05), (.14, .08), (0, .075)], GO, 9, 0, 0, .06)
        ball(.085, "#8a6040", 0, .155, .06, sy=1.05)
        lathe([(.082, .17), (.09, .2), (.05, .235)], "#d9453a", 8, 0, 0, .06, close=False)
        for s in (-1, 1):
            lathe([(.03, .05), (.045, .1), (.025, .15)], WHITE, 6, s * .19, 0, .14, close=False)
            for k in range(3):
                nugget(.035, (PADAUK, "#e0574f", WHITE)[k], s * .19 + .03 * (k - 1), .19 + .025 * (k % 2), .14, sy=.9)
            ball(.05, LEAF, s * .19, .165, .13, sy=.7)
        # the roof
        for k, (w, d, y, h) in enumerate(((.9, .64, .51, .12), (.62, .44, .66, .11), (.38, .27, .8, .1))):
            box(w, .025, d, GO, 0, y, 0, bevel=0)
            box(w * .92, h, d * .92, "#b9803a", 0, y + .025, 0, bevel=0, taper=(.62, .55))
            slab([(-w * .17, 0), (w * .17, 0), (w * .1, w * .13), (0, w * .3), (-w * .1, w * .13)], .025, GO, y=y + .02, z=d * .47)
            for s in (-1, 1):      # a small finial on each corner
                for z in (-1, 1):
                    lathe([(.022, 0), (0, .09)], GO, 4, s * w * .47, y + .02, z * d * .47, close=False)
        lathe([(.075, .92), (.085, .95), (.045, 1.0), (.055, 1.03), (.02, 1.1), (.028, 1.13), (0, 1.36)], GO, 8, close=False)
    # ရေချမ်းစင်: the water-pot stand in the shade
    with put(2.12, 0, 1.25, ry=.45):
        GR = "#6f9a78"
        for x in (-.44, .44):
            for z in (-.2, .2):
                box(.06, 1.3 if z > 0 else 1.42, .06, GR, x, 0, z, bevel=0)
        box(1.04, .05, .52, WOOD, 0, .46, 0, bevel=0)
        box(.96, .17, .025, CREAM, 0, .27, .23, bevel=0)
        D.corrugated(1.2, .8, "#aeb4ba", 1.5, 1.34, 12, .014)
        small_pot(-.25, .51, 0)
        small_pot(.25, .51, 0)
        lathe([(.03, .435), (.045, .5), (0, .47)], STEEL, 7, .25, .51, 0, close=False)


# ------------------------------------------------------------------------------------------------------------------- ၁၀ ကလေးမဏ္ဍပ်လေး
@prop
def mini_pandal():
    """2.3 × 1.5, the roof 2.05 in front and 1.8 behind; the drum at (.62, .25) · tint names: tarp, tarpb (its stripes), board"""
    X, Z = 1.05, .62
    for x in (-X, X):
        tube([(x, 0, Z), (x, 1.0, Z), (x, 2.12, Z)], [.045, .043, .038], BAMBOO, 5, cap=False)
        tube([(x, 0, -Z), (x, 1.85, -Z)], [.045, .038], BAMBOO, 5, cap=False)
        tube([(x, 1.86, Z + .2), (x, 1.66, -Z - .15)], .03, "#b8924a", 4, cap=False)
        ring(.058, .022, ROPE, x, .62, Z, seg=5, tseg=3)
    for z, y in ((Z, 1.77), (-Z, 1.62)):
        rod((-X - .16, y, z), (X + .16, y, z), .032, BAMBOO)
    for y in (.32, .62):
        rod((-X - .1, y, Z + .03), (.16, y, Z + .03), .03, "#b8924a")
    rod((.1, 0, Z), (.1, .74, Z), .035, BAMBOO)
    # the tarpaulin: stripes, sagging between the poles, its front edge hanging down
    n = 6
    for i in range(n):
        x0, x1 = -1.22 + i * 2.44 / n, -1.22 + (i + 1) * 2.44 / n
        c = "tinttarp#e0574f" if i % 2 == 0 else "tinttarpb#fbf4e6"

        def f(u, v, x0=x0, x1=x1):
            x = x0 + (x1 - x0) * u
            z = -.85 + 1.75 * v
            return (x, 1.75 + .2 * v - .1 * (1 - (x / 1.22) ** 2) * math.sin(v * PI), z)
        sheet(f, 1, 2, c, False)
        sheet(lambda u, v, f=f: tuple(a - b for a, b in zip(f(1 - u, v), (0, .012, 0))), 1, 2, c, False)
        for k, two in ((1, 0), (-1, 1)):
            sheet(lambda u, v, x0=x0, x1=x1, k=k, two=two: ((x0 + (x1 - x0) * (u if k > 0 else 1 - u)), 1.95 - (.13 + .04 * (-1) ** i) * v, .9 + .006 * k), 1, 1, c, False)
    # the board over the front (the game writes on it), padauk along the pole
    box(1.46, .3, .03, RED, 0, 1.5, .84, bevel=0)
    box(1.38, .23, .03, "tintboard#ffc83d", 0, 1.535, .85, bevel=0)
    for i in range(4):
        x = (X - .02 + .06 * (i % 2)) * (1 if i > 1 else -1)
        nugget(.095, PADAUK if i % 2 else D.PADAUK_L, x, 1.74 - .12 * (i % 2), Z + .08, sy=.85, n=5)
    # paper flags on a string between the front poles
    cols = ("#e0574f", PADAUK, "#2f6fb0", "#fbf4e6", "#5f9a4a")
    for i in range(8):
        x = -.92 + i * .262
        y = 1.42 - .17 * math.sin((i + .5) / 8 * PI)
        flag(x, y, Z + .03, cols[i % 5])
    tube([(x, 1.42 - .17 * math.sin((x + 1.05) / 2.1 * PI), Z + .03) for x in (-1.05, -.6, 0, .6, 1.05)], .008, WHITE, 3, cap=False)
    # coconut fronds tied to the front posts
    for s in (-1, 1):
        for k, (y, t) in enumerate(((1.15, .9), (1.45, 1.15))):
            for j in range(2):
                blade([(0, 0), (.2, .22 - .04 * j), (.44 - .05 * j, .1 - .2 * j)], .13, LEAF if (j + k) % 2 else LEAF_L, x=s * X, y=y + .02 * j, z=Z + .05, ry=(0 if s > 0 else PI) + (j - .5) * .8)
    # the drum of water, a bowl floating in it
    r = .27
    drum(.6, .2, BLUE, h=.62, r=r, n=11)
    lathe([(r, .62), (r * .87, .62), (r * .87, .54)], BLUE_D, 11, .6, 0, .2, angle=30)
    disc(r * .88, WATER, .565, 11, x=.6, z=.2)
    lathe([(.05, .56), (.1, .63), (.0, .585)], "#eef2f5", 7, .56, 0, .25, close=False)


# ----------------------------------------------------------------------------------------------------------------------- the sheets
def drawn(name):
    """triangles as the game draws them: two-sided materials twice (props.js plain())"""
    return sum(D.count(o) * (1 if o.data.materials[0].use_backface_culling else 2) for o in bpy.data.objects[name].children)


def sheets(folder, names, per=3, w=640, h=480):
    """per parts on a sheet, one row each: from the front right, from the back left; the post is 1 m, a band every 25 cm"""
    import numpy as np
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sh = sc.display.shading
    sh.light, sh.color_type, sh.show_shadows, sh.show_cavity, sh.shadow_intensity = "STUDIO", "MATERIAL", True, True, .2
    sh.show_specular_highlight = False
    sc.display.light_direction = (-.35, .5, .8)
    sc.display.render_aa = "8"
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform, sc.view_settings.exposure = "Standard", 1.25
    sc.world = bpy.data.worlds.new("w")
    sc.world.color = [c * .9 for c in D.srgb("#f4dcc0")[:3]]
    r = sc.render
    r.use_stamp = r.use_stamp_note = True
    for k in ("date", "time", "render_time", "frame", "scene", "camera", "filename", "memory", "hostname", "lens", "marker", "sequencer_strip", "frame_range"):
        if hasattr(r, "use_stamp_" + k):
            setattr(r, "use_stamp_" + k, False)
    r.stamp_font_size, r.stamp_background, r.stamp_foreground = 20, (.1, .04, .08, .75), (1, 1, 1, 1)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.lens, cam.data.clip_end = 60, 200
    sc.collection.objects.link(cam)
    sc.camera = cam
    parts = {n: list(bpy.data.objects[n].children) for n in D.PROPS}
    for kids in parts.values():
        for c in kids:
            c.hide_render = True
    D.CUR.clear()
    for i in range(4):
        box(.06, .25, .06, ("#ffffff", "#e0574f")[i % 2], 0, i * .25, 0, bevel=0)
    post = list(D.CUR)
    D.CUR.clear()
    sheet(lambda u, v: (-150 + 300 * u, 0, -150 + 300 * v), 1, 1, "#e8cfa6")
    floor = D.CUR[0]
    floor.display.show_shadows = False      # (it takes shadows, it throws none)
    cells = []
    for i, n in enumerate(names):
        for c in parts[n]:
            c.hide_render = False
        pts = [c.matrix_world @ v.co for c in parts[n] for v in c.data.vertices]
        lo, hi = Vector([min(p[k] for p in pts) for k in range(3)]), Vector([max(p[k] for p in pts) for k in range(3)])
        floor.location.z = lo.z - .002 - (.25 if hi.z < .2 else 0)      # hung things: a little clear of the floor
        for side in (1, -1):
            d = Vector((.5 * side, -.85 * side, .38)).normalized()
            right = Vector((0, 0, 1)).cross(d).normalized()
            half = max(abs((p - (lo + hi) / 2).dot(right)) for p in pts)
            at0 = (lo + hi) / 2 - right * (half + .22)
            for o in post:
                o.location = (at0.x, at0.y, floor.location.z)
            allp = pts + [Vector((at0.x, at0.y, floor.location.z + z)) - right * .05 for z in (0, 1)]
            up = d.cross(right)
            xs, ys = [p.dot(right) for p in allp], [p.dot(up) for p in allp]
            mid = right * (min(xs) + max(xs)) / 2 + up * (min(ys) + max(ys)) / 2 + d * ((lo + hi) / 2).dot(d)
            far = max((max(xs) - min(xs)) / 2 / .6 * 1.0 * 2, (max(ys) - min(ys)) / .45) * 1.1 + max(p.dot(d) for p in allp) - ((lo + hi) / 2).dot(d)
            cam.location = mid + d * far
            cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
            r.stamp_note_text = "%d  %s  %s" % (list(D.PROPS).index(n) + 1, n, "front" if side > 0 else "back")
            r.filepath = os.path.join(folder, "_cell.png")
            r.image_settings.file_format = "PNG"
            bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load(r.filepath)
            a = np.empty(w * h * 4, np.float32)
            im.pixels.foreach_get(a)
            cells.append(a.reshape(h, w, 4))
            bpy.data.images.remove(im)
        for c in parts[n]:
            c.hide_render = True
    os.remove(os.path.join(folder, "_cell.png"))
    for s in range(0, len(names), per):
        rows = [np.concatenate(cells[2 * i:2 * i + 2], 1) for i in range(s, min(s + per, len(names)))]
        a = np.concatenate(rows[::-1], 0)
        im = bpy.data.images.new("sheet", a.shape[1], a.shape[0])
        im.pixels.foreach_set(a.ravel())
        r.image_settings.file_format, r.image_settings.quality = "JPEG", 88
        im.filepath_raw, im.file_format = os.path.join(folder, "sheet-%d.jpg" % (s // per + 1)), "JPEG"
        im.save(quality=88)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris, over = D.build_all(), []
    for n, t in tris.items():
        lim = BUDGET.get(n, 600)
        over += [n] if drawn(n) > lim else []
        print("TRIS %-14s %5d in the file, %5d drawn of %d%s · %d colours" % (n, t, drawn(n), lim, "  OVER" if n in over else "", len(bpy.data.objects[n].children)))
    print("TOTAL", sum(tris.values()), "in", len(tris), "parts")
    if "--preview" in argv:
        folder = os.path.abspath(argv[argv.index("--preview") + 1])
        os.makedirs(folder, exist_ok=True)
        sheets(folder, argv[argv.index("--only") + 1].split(",") if "--only" in argv else list(tris))
    else:
        assert not over, over
        os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0      # no .blend1 beside it
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "props_town.blend"), compress=True)
        out = os.path.join(HERE, "town.glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_animations=False, export_texcoords=False, export_normals=True)
        D.squeeze(out)
        print("WROTE", os.path.getsize(out) // 1024, "KB")
