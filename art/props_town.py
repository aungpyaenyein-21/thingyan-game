"""ရပ်ကွက် ပစ္စည်းများ (docs/plans/T27-kit.md K1, K2 · docs/plans/T29-core-look.md · docs/MAP.md §၁၂) → art/town.glb + art/src/props_town.blend

Run:   blender -b -P art/props_town.py [-- --preview DIR [--only a,b] [--each]]     (--preview: DIR/sheet-1.jpg …, each part from two sides, a 1 m post beside it; --each: one sheet a part, by its name; a+b: two parts at one place)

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
BUDGET = {"tyre_swing": 150, "banyan_shrine": 4000, "stupa": 4000, "dhamma_hall": 4000, "rail_halt": 4000, "timber_house": 2500, "mango_tree": 1200, "row_house": 500,
          "yard_house_pink": 2600, "yard_house_teal": 2600, "htoo_house": 2600, "home_house": 2600, "market_shed_a": 1800, "market_shed_b": 1800, "market_shed_a_roof": 1200,
          "market_shed_b_roof": 1200, "kyaung": 3500, "kyaung_gate_roof": 300, "trike_stand": 700, "tea_hall": 2500, "school_block": 3000, "school_block_3": 3000}      # everything else: 600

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


# ===================================================================================================================== the second batch (K2)
K1 = list(D.PROPS)
# From here on the parts of the ×2.4 ward (docs/plans/T27-kit.md, Part K2). They come after K1's so that K1's dice fall as before.
GOLD, GOLD_L, GOLD_D = "#f4d06c", "#fbe6a4", "#d6a64c"      # (lighter than it looks right here: the game's evening light is orange)
LIME, LIME_D = "#fbf4e6", "#e6d8c0"      # whitewash, and the same in need of a new coat
ZINC, ZINC_R = "#b4bcc4", "#b06a55"
GREEN_P, DARK = "#6f9a78", "#4a3b46"      # railway green paint; the inside of a room


def loft(out, prof, col, cap=True, angle=30, **k):
    """like lathe(), but round any outline: out [(x, z)] at size 1, prof [(size, y)] from the bottom up"""
    bm = bmesh.new()
    rows = [[bm.verts.new(V(x * s, y, z * s)) for x, z in out] for s, y in prof]
    n = len(out)
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap:
        bm.faces.new(rows[-1])
    bm.normal_update()
    if sum((f.normal.dot(f.calc_center_median() * Vector((1, 1, 0))) for f in bm.faces), 0) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    if cap:
        bm.faces.ensure_lookup_table()
        bm.normal_update()
        if bm.faces[-1].normal.z < 0:
            bmesh.ops.reverse_faces(bm, faces=[bm.faces[-1]])
    with put(**k):
        return emit(bm, col, True, angle)


def redent(a=.16):
    """a square of half-side 1 whose corners are stepped in once, as a Burmese terrace's are"""
    c = [(1, 1 - a), (1 - a, 1 - a), (1 - a, 1)]
    out = []
    for q in range(4):
        for x, z in c:
            for _ in range(q):
                x, z = -z, x
            out.append((x, z))
    return out


def rect(w, d):
    return [(w, d), (-w, d), (-w, -d), (w, -d)]


def face(pts, col, two=False, to=None):
    """one flat polygon; to = a direction it should look (three axes)"""
    if two and col.startswith("tint"):      # (a "leaf…" name would hide the tint from props.js: two faces, back to back)
        face(pts, col)
        return face(pts[::-1], col)
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new(V(*p)) for p in pts])
    bm.normal_update()
    if to and f.normal.dot(V(*to)) < 0:
        bmesh.ops.reverse_faces(bm, faces=[f])
    return emit(bm, ("leaf" if two else "") + col, False)


def zinc(a, b, c, d, col, n, amp=.02, under="#8f8078"):
    """a corrugated slope: a–b its upper edge, d–c the lower one (left, right); below it one flat sheet, seen from under the eave"""
    a, b, c, d = (Vector(p) for p in (a, b, c, d))
    nor = (b - a).cross(c - b) if (b - a).length > .01 else (c - d).cross(a - d)
    nor.normalize()
    if nor.y < 0:
        nor = -nor
    bm = bmesh.new()
    r = [[bm.verts.new(V(*(p.lerp(q, i / n) + nor * (amp if i % 2 else -amp)))) for i in range(n + 1)] for p, q in ((a, b), (d, c))]
    for i in range(n):
        bm.faces.new((r[0][i], r[1][i], r[1][i + 1], r[0][i + 1]))
    bm.normal_update()
    if sum(f.normal.z for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    emit(bm, col, False)
    if under:
        P = [p - nor * amp * 1.4 for p in (a, b, c, d)]
        face([tuple(p) for p in (P if (a - b).length > .01 else P[1:])], under, to=tuple(-nor))


def teeth(p0, p1, h, n, col, out, base=.05, up=False, two=False):
    """a carved edge: a thin band from p0 to p1 with n points hanging from it (up: standing on it)"""
    p0, p1, s = Vector(p0), Vector(p1), 1 if up else -1
    bm = bmesh.new()
    q = lambda t, y: bm.verts.new(V(*(p0.lerp(p1, t) + Vector((0, y, 0)))))
    bm.faces.new((q(0, 0), q(1, 0), q(1, s * base), q(0, s * base)))
    for i in range(n):
        bm.faces.new((q(i / n, s * base), q((i + 1) / n, s * base), q((i + .5) / n, s * (base + h))))
    bm.normal_update()
    for f in bm.faces[:]:
        if f.normal.dot(V(*out)) < 0:
            f.normal_flip()
    return emit(bm, ("leaf" if two else "") + col, False)


def clap(w, y0, y1, n, col, lap=.022, **k):
    """a wall of n lapped boards looking at +z, its foot at y0"""
    bm = bmesh.new()
    h = (y1 - y0) / n
    for i in range(n):
        lo, hi = y0 + i * h, y0 + (i + 1) * h
        a, b, c, d, e, f = (bm.verts.new(V(*p)) for p in ((-w / 2, lo, 0), (w / 2, lo, 0), (-w / 2, lo, lap), (w / 2, lo, lap), (w / 2, hi, 0), (-w / 2, hi, 0)))
        bm.faces.new((c, d, e, f))
        bm.faces.new((a, b, d, c))
    with put(**k):
        return emit(bm, col, False)


def window(w, h, wall, shut="#8fb5b0", bars=0, frame=CREAM, open_=.5, **k):
    """a dark opening looking at +z (its middle at the bottom): frame, and louvred shutters standing open or iron bars; wall unused"""
    with put(**k):
        face([(-w / 2, 0, .012), (w / 2, 0, .012), (w / 2, h, .012), (-w / 2, h, .012)], DARK, to=(0, 0, 1))
        box(w + .12, .06, .07, frame, 0, -.05, .03, bevel=0)
        box(w + .12, .05, .05, frame, 0, h, .02, bevel=0)
        for i in range(bars):
            rod((-w / 2 + (i + .5) * w / bars, 0, .03), (-w / 2 + (i + .5) * w / bars, h, .03), .013, STEEL, 3)
        if shut:
            for s in (-1, 1):
                with put(s * w / 2, 0, .03, ry=-s * open_):
                    box(w / 2, h, .022, shut, s * w / 4, 0, 0, bevel=0)
                    clap(w / 2 * .72, h * .1, h * .9, 4, shut, .025, x=s * w / 4, z=.012)


def buddha(s=1, **k):
    """a seated image: gilded robe, pale face, on nothing: put a throne under it; .62 high at s 1"""
    with put(s=s, **k):
        lathe([(.23, 0), (.26, .05), (.2, .12), (.0, .15)], GOLD, 10, sz=.72, close=False, angle=60)
        lathe([(.15, .08), (.12, .2), (.155, .33), (.1, .385), (.05, .41)], GOLD_L, 8, sz=.7, close=False, angle=70)
        for sx in (-1, 1):
            tube([(sx * .15, .33, 0), (sx * .19, .2, .03), (sx * .06, .12, .13)], [.04, .038, .03], GOLD, 4, cap=False)
        ball(.078, LIME, 0, .47, .01, sy=1.15)
        lathe([(.082, .485), (.06, .545), (.03, .56), (.026, .595), (0, .62)], "#3a3040", 7, 0, 0, -.004, close=False, angle=60)


def vase(x, y, z, s=1, cols=(PADAUK, "#e0574f", WHITE), pot=LIME):
    """a pair of these stands before anything prayed to"""
    with put(x, y, z, s=s):
        lathe([(.05, 0), (.085, .09), (.04, .2), (.065, .25)], pot, 7, close=False, angle=60)
        ball(.115, LEAF, 0, .34, 0, sy=.95, noise=.2, sub=1)
        for i in range(6):
            a = i * 2.4
            nugget(.05, cols[i % 3], math.cos(a) * .085, .37 + .035 * (i % 3), math.sin(a) * .085, sy=.8, n=5)


# ------------------------------------------------------------------------------------------------------------------- ၁၂ ရပ်ကွက် စေတီ
@prop
def stupa():
    """foot 4 × 4, 5.6 high; the gap in the low wall, the step and the niche look at +z · tint name: bell (everything gilded from the bell up)"""
    G = "tintbell" + GOLD
    box(3.84, .22, 3.84, LIME_D, 0, 0, 0, bevel=0)
    box(1.1, .11, .2, LIME_D, 0, 0, 1.98, bevel=0)
    # the low wall: a coping, posts with a lotus bud
    for x, z, w, d in ((0, -1.82, 3.7, .1), (-1.82, 0, .1, 3.7), (1.82, 0, .1, 3.7), (-1.22, 1.82, 1.25, .1), (1.22, 1.82, 1.25, .1)):
        box(w, .3, d, LIME, x, .22, z, bevel=0)
        box(w + .05, .05, d + .06, "#f1c2b8", x, .5, z, bevel=0)
    for x, z in ((-1.82, -1.82), (1.82, -1.82), (-1.82, 1.82), (1.82, 1.82), (-.6, 1.82), (.6, 1.82)):
        box(.19, .42, .19, LIME, x, .22, z, bevel=0)
        lathe([(.1, .64), (.05, .67), (.09, .73), (0, .88)], GOLD, 6, x, 0, z, close=False, angle=50)
    # three terraces with stepped corners, a gilded lip on each
    sq = redent()
    y = .22
    for w, h in ((1.4, .5), (1.14, .36), (.93, .3)):
        loft(sq, [(w, y), (w, y + .09), (w * .945, y + .13), (w * .945, y + h - .1)], LIME, cap=False)
        loft(sq, [(w * .945, y + h - .1), (w, y + h - .06), (w, y + h)], GOLD, cap=False)
        loft(sq, [(w, y + h), (w * .75, y + h + .001)], LIME_D, cap=False)
        y += h
    # eight sides, then round
    lathe([(.86, y), (.86, y + .1), (.8, y + .12)], LIME, 8, ry=PI / 8, close=False)
    y += .12      # 1.50
    lathe([(.8, y), (.84, y + .05), (.8, y + .1), (.76, y + .11)], G, 14, close=False, angle=50)
    # the bell: a lip that flares, a hollow waist, a band, a round shoulder; the ringed spire grows out of it without a neck
    lathe([(.76, 1.6), (.78, 1.65), (.69, 1.76), (.615, 1.95), (.57, 2.15)], G, 14, close=False, angle=60)
    lathe([(.57, 2.15), (.61, 2.17), (.61, 2.25), (.56, 2.27)], "tintband" + GOLD_L, 14, close=False)
    lathe([(.56, 2.27), (.52, 2.42), (.44, 2.55), (.35, 2.64), (.33, 2.66)], G, 14, close=False, angle=60)
    for i in range(8):      # flower pendants under the band
        a = i / 8 * 2 * PI + PI / 8
        with put(math.cos(a) * .605, 2.02, math.sin(a) * .605, ry=PI / 2 - a, rx=-.2):
            face([(-.1, .13, 0), (0, -.09, 0), (.1, .13, 0)], "tintband" + GOLD_L, to=(0, 0, 1))
    r, y = .335, 2.66
    for i in range(7):
        r2 = r * .885
        lathe([(r * .93, y), (r * 1.06, y + .045), (r2 * 1.03, y + .1), (r2 * .93, y + .115)], G, 10, close=False, angle=35)
        r, y = r2, y + .115
    # lotus petals down and up with beads between, the banana bud
    lathe([(.13, 3.465), (.21, 3.5), (.13, 3.6)], G, 12, close=False, wave=lambda i, k: 1.12 if k == 1 and i % 2 else 1)
    lathe([(.13, 3.6), (.15, 3.63), (.13, 3.66)], "tintband" + GOLD_L, 10, close=False, angle=60)
    lathe([(.13, 3.66), (.2, 3.78), (.12, 3.79)], G, 12, close=False, wave=lambda i, k: 1.12 if k == 1 and i % 2 else 1)
    lathe([(.11, 3.78), (.155, 3.95), (.135, 4.15), (.07, 4.4), (.045, 4.52)], G, 10, close=False, angle=70)
    # the hti: a crown of rings hung with little bells, the vane and the diamond bud
    for i, (r, y) in enumerate(((.25, 4.5), (.2, 4.63), (.15, 4.75), (.1, 4.86))):
        lathe([(r, y), (r * .93, y + .055), (r * .55, y + .13)], GOLD_L, 10, close=False, angle=20)
        if i < 2:
            teeth_n = 6 - i
            for j in range(teeth_n):
                a = j / teeth_n * 2 * PI
                lathe([(.02, y - .06), (0, y + .01)], GOLD_D, 3, math.cos(a) * r * .97, 0, math.sin(a) * r * .97, close=False)
    lathe([(.05, 4.96), (.02, 5.05), (.014, 5.45)], GOLD_L, 5, close=False)
    slab([(0, 0), (.2, .03), (.26, .09), (.17, .1), (0, .12)], .02, GOLD_L, x=0, y=5.16)
    nugget(.045, WHITE, 0, 5.5, 0, sy=1.5, n=6)
    # four small ones at the corners of the platform
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * 1.47, sz * 1.47
            box(.46, .16, .46, LIME, x, .22, z, bevel=0)
            box(.36, .12, .36, LIME, x, .38, z, bevel=0)
            lathe([(.18, .5), (.135, .64), (.12, .74), (.07, .82), (.075, .85), (.05, .88), (.03, .98), (.04, 1.03), (0, 1.32)], G, 7, x, 0, z, close=False, angle=50)
    # the niche on the front: a vaulted little house, a leaf-shaped gable, the image on its throne
    with put(0, .22, 1.33):
        box(1.0, .16, .5, LIME, 0, 0, 0, bevel=0)
        for s in (-1, 1):
            box(.14, .72, .4, LIME, s * .4, .16, -.03, bevel=0)
            box(.17, .05, .43, GOLD, s * .4, .84, -.03, bevel=0)
        box(.68, .78, .03, "#a8483c", 0, .16, -.16, bevel=0)
        box(1.0, .1, .44, LIME, 0, .89, -.03, bevel=0)
        slab([(-.46, 0), (.46, 0), (.5, .1), (.33, .2), (.29, .34), (.15, .42), (0, .78), (-.15, .42), (-.29, .34), (-.33, .2), (-.5, .1)], .06, GOLD, y=.97, z=.17)
        slab([(-.24, .05), (.24, .05), (.12, .27), (0, .5), (-.12, .27)], .03, "#a8483c", y=.97, z=.205)
        for y0, w in ((.16, .56), (.23, .46)):
            box(w, .07, .3, GOLD_D if w > .5 else GOLD, 0, y0, .0, bevel=0)
        buddha(.88, y=.3, z=.0)
    for s in (-1, 1):
        vase(s * .4, .22, 1.67, .85)


# --------------------------------------------------------------------------------------------------------------------- ၁၃ ဓမ္မာရုံ
@prop
def dhamma_hall():
    """7 × 5 over the eaves, 4.5 high; the floor .36, open to +z between the pillars, two steps in the middle (z 1.95 … 2.45); the stage at the back · tint names: roof, wall"""
    T, W = "tintroof" + ZINC_R, "tintwall" + CREAM
    box(6.5, .36, 4.1, CONC, 0, 0, -.1, bevel=0)
    box(6.56, .07, 4.16, "#c8705a", 0, .3, -.1, bevel=0)      # the red polished edge of the floor
    for i in range(2):
        box(2.0, .24 - .12 * i, .25, CONC_D if i else CONC, 0, 0, 2.09 + .25 * i, bevel=0)
    # walls: the back whole, the sides waist-high towards the front
    box(6.2, 2.2, .1, W, 0, .36, -2.03, bevel=0)
    for s in (-1, 1):
        box(.1, 2.2, 1.0, W, s * 3.05, .36, -1.5, bevel=0)
        box(.1, .55, 2.75, W, s * 3.05, .36, .4, bevel=0)
        box(.16, .06, 2.75, "#c8705a", s * 3.05, .9, .4, bevel=0)
        window(.6, .8, W, "#8fb5b0", x=s * 1.8, y=1.15, z=-2.085, ry=PI)
        window(.5, .8, W, None, 3, x=s * 3.105, y=1.15, z=-1.5, ry=s * PI / 2)
    window(.6, .8, W, "#8fb5b0", x=0, y=1.15, z=-2.085, ry=PI)
    # pillars: a red foot, a gilded head
    for x, z in ((-3.05, 1.8), (-1.15, 1.8), (1.15, 1.8), (3.05, 1.8), (-3.05, .4), (3.05, .4), (-1.15, .0), (1.15, .0)):
        box(.2, 2.15, .2, LIME, x, .36, z, bevel=0)
        if z > 1:
            box(.25, .3, .25, "#c8705a", x, .36, z, bevel=0)
            box(.27, .09, .27, GOLD, x, 2.3, z, bevel=0)
            for s in (-1, 1):      # carved brackets
                if abs(x + s * .3) < 3.2:
                    slab([(0, 0), (0, -.36), (s * .1, -.17), (s * .34, -.06), (s * .42, 0)][::s], .05, GOLD, x=x + s * .1, y=2.4, z=z)
    box(6.4, .14, .14, "#8a4a36", 0, 2.4, 1.8, bevel=0)
    # the stage: a gilded edge, the throne and its image, vases, the carpet that leads there
    box(3.9, .3, 1.15, "#a85a48", 0, .36, -1.42, bevel=0)
    box(3.96, .07, 1.2, GOLD, 0, .6, -1.42, bevel=0)
    for w, y0, c in ((1.1, .67, GOLD), (.86, .82, "#a8483c"), (1.0, .97, GOLD)):
        box(w, .15, .5 * w + .1, c, 0, y0, -1.55, bevel=0)
    buddha(1.05, y=1.12, z=-1.52)
    slab([(-.45, 0), (.45, 0), (.5, .3), (.32, .75), (0, 1.1), (-.32, .75), (-.5, .3)], .03, "#f6d98a", y=1.1, z=-1.88)
    for s in (-1, 1):
        vase(s * .85, .67, -1.35, 1.1)
    box(.7, .02, 2.8, "#c8453d", 0, .37, .5, bevel=0)
    with put(1.45, .67, -1.4, ry=-.25):      # the monk's chair, a palm-leaf fan leaning on it
        box(.5, .28, .42, "#8a5a3a", 0, 0, 0, bevel=0)
        box(.5, .62, .06, "#8a5a3a", 0, .1, -.2, bevel=0)
        box(.42, .05, .36, "#d98a3c", 0, .28, .02, bevel=0)
        disc(.17, "#e2b45a", 0, 8, x=-.36, y=.5, z=.2, rx=PI / 2 - .2)
    # the roof in two steps: a wide hipped skirt, a pale band, a hipped top with a ridge
    def hip(x0, z0, y0, x1, z1, y1, nx, nz):
        zinc((-x1, y1, z1), (x1, y1, z1), (x0, y0, z0), (-x0, y0, z0), T, nx)
        zinc((x1, y1, -z1), (-x1, y1, -z1), (-x0, y0, -z0), (x0, y0, -z0), T, nx)
        for s in (-1, 1):
            zinc((s * x1, y1, s * z1), (s * x1, y1, -s * z1), (s * x0, y0, -s * z0), (s * x0, y0, s * z0), T, nz)
            for q in (-1, 1):      # the hip's capping, a small upright leaf at its foot
                rod((s * x0, y0 + .03, q * z0), (s * x1, y1 + .03, q * z1), .045, GOLD_D, 3)
                lathe([(.05, y0), (.065, y0 + .08), (0, y0 + .3)], GOLD, 4, s * (x0 - .04), 0, q * (z0 - .04), close=False)
            teeth((-x0, y0 + .03, s * z0), (x0, y0 + .03, s * z0), .13, int(x0 * 7), GOLD, (0, 0, s), .07)
            teeth((s * x0, y0 + .03, -z0), (s * x0, y0 + .03, z0), .13, int(z0 * 7), GOLD, (s, 0, 0), .07)
    hip(3.5, 2.45, 2.52, 2.2, 1.15, 3.12, 40, 26)
    loft(rect(1, .5), [(2.2, 3.05), (2.2, 3.36)], W, cap=False)
    hip(2.6, 1.5, 3.3, 1.75, .02, 3.8, 30, 16)
    box(3.6, .1, .1, GOLD_D, 0, 3.77, 0, bevel=0)
    for x in (-1.78, 1.78):
        lathe([(.07, 3.78), (.09, 3.88), (.04, 3.98), (0, 4.2)], GOLD, 5, x, 0, 0, close=False)
    # in the middle of the ridge a small pyatthat: roofs getting smaller, then a spire
    for w, y0 in ((.62, 3.74), (.44, 3.92), (.28, 4.07)):
        box(w * .7, .1, w * .7, LIME, 0, y0, 0, bevel=0)
        loft(rect(1, 1), [(w / 2, y0 + .06), (w / 2 * .5, y0 + .17)], T, cap=False)
        loft(rect(1, 1), [(w / 2, y0 + .03), (w / 2, y0 + .065)], GOLD, cap=False)
    lathe([(.08, 4.2), (.09, 4.25), (.035, 4.33), (.045, 4.37), (0, 4.5)], GOLD, 7, 0, 0, 0, close=False)
    # over the steps a gable looks at the street: a leaf-edged board in three layers
    for s in (-1, 1):
        e, t = (s * 1.35, 2.5), (0, 3.4)
        zinc(*([(0, 3.4, 1.0), (0, 3.4, 2.5), (e[0], 2.5, 2.5), (e[0], 2.5, 1.0)] if s > 0 else [(0, 3.4, 2.5), (0, 3.4, 1.0), (e[0], 2.5, 1.0), (e[0], 2.5, 2.5)]), T, 12)
        teeth((e[0] * 1.06, e[1] - .08, 2.52), (0, 3.42, 2.52), .2, 6, GOLD, (0, 0, 1), .13, True, True)
        lathe([(.05, 2.42), (.075, 2.55), (0, 2.85)], GOLD, 4, s * 1.42, 0, 2.5, close=False)
    slab([(-1.3, 2.5), (1.3, 2.5), (0, 3.38)], .05, "#a8483c", z=2.44)
    slab([(-.8, 2.56), (.8, 2.56), (.42, 2.74), (0, 3.2), (-.42, 2.74)], .03, GOLD, z=2.48)
    disc(.13, LIME, 0, 8, x=0, y=2.79, z=2.505, rx=PI / 2)
    lathe([(.06, 3.4), (.085, 3.5), (.035, 3.62), (0, 3.95)], GOLD, 5, 0, 0, 2.5, close=False)


# --------------------------------------------------------------------------------------------------------------- ၁၄ မြို့ပတ်ရထား ဘူတာလေး
@prop
def rail_halt():
    """8 × 1.6, its top .42; the ramp is the metre at −x; the yellow line and the track are on the −z side, you come from +z; the roof covers x 0 … 4, its ridge 2.95
    tint name: board (both faces of the name board)"""
    P, PD = GREEN_P, "#567c60"
    box(7.0, .34, 1.5, "#b8785f", .5, 0, 0, bevel=0)      # brick, a concrete coping over it
    box(7.02, .1, 1.6, CONC, .5, .32, 0, bevel=0)
    for i in range(7):
        for s in (-1, 1):
            box(.12, .32, .03, "#a0634e", -2.75 + i * 1.08, 0, s * .755, bevel=0)
    slab([(-4, 0), (-3, 0), (-3, .42)], 1.5, CONC)
    box(7.0, .012, .12, PADAUK, .5, .42, -.62, bevel=0)
    # the shelter: three posts down the middle with curved arms, a ridged zinc roof, a toothed board along both eaves
    for x in (.6, 2.0, 3.4):
        box(.2, .1, .2, CONC_D, x, .42, 0, bevel=0)
        rod((x, .42, 0), (x, 2.85, 0), .05, P, 5)
        for s in (-1, 1):
            tube([(x, 1.95, 0), (x, 2.3, s * .16), (x, 2.5, s * .7)], .03, P, 4, cap=False)
        rod((x, 2.52, -.78), (x, 2.52, .78), .028, PD, 4)
    zinc((0, 2.95, 0), (4, 2.95, 0), (4, 2.56, .9), (0, 2.56, .9), ZINC, 30)
    zinc((4, 2.95, 0), (0, 2.95, 0), (0, 2.56, -.9), (4, 2.56, -.9), ZINC, 30)
    rod((-.02, 2.965, 0), (4.02, 2.965, 0), .04, "#8f8794", 4)
    for s in (-1, 1):
        teeth((0, 2.57, s * .9), (4, 2.57, s * .9), .11, 24, CREAM, (0, 0, s), .1, two=True)
        slab([(-.88, 2.5), (.88, 2.5), (.88, 2.55), (0, 2.93), (-.88, 2.55)], .04, CREAM, x=2 + s * 1.97, ry=PI / 2)
    # the clock on the gable's end
    with put(-.02, 2.68, 0, ry=-PI / 2):
        lathe([(.17, 0), (.17, .05), (.14, .06)], "#4a4350", 10, rx=PI / 2, close=False)
        disc(.145, WHITE, .05, 10, rx=PI / 2)
        for a, l in ((.6, .1), (2.4, .075)):
            box(.018, l, .01, INK, math.sin(a) * l / 2, math.cos(a) * l / 2 - l / 2, .06, bevel=0, rz=-a)
    # benches back to back between the posts
    for x0, x1 in ((.75, 1.85), (2.15, 3.25)):
        m, w = (x0 + x1) / 2, x1 - x0
        for s in (-1, 1):
            for k in range(2):
                box(w, .035, .13, PLANK, m, .8, s * (.17 + .16 * k), bevel=0)
            box(w, .15, .03, PLANK, m, 1.0, s * .06, bevel=0)
        for x in (x0 + .12, x1 - .12):
            box(.05, .38, .66, PD, x, .42, 0, bevel=0)
            box(.05, .35, .08, PD, x, .8, 0, bevel=0)
    # the name board on its two posts, blank
    for x in (-2.35, -.85):
        rod((x, .42, .1), (x, 1.98, .1), .045, P, 5)
        lathe([(.07, 1.98), (0, 2.1)], CREAM, 5, x, 0, .1, close=False)
    box(1.72, .62, .07, "#4a4350", -1.6, 1.22, .1, bevel=0)
    for s in (-1, 1):
        box(1.6, .5, .02, "tintboard" + WHITE, -1.6, 1.28, .1 + s * .035, bevel=0)
    # the bell, hung out from the first post
    tube([(.6, 2.08, 0), (.3, 2.16, 0), (.14, 2.1, 0)], .024, "#4a4350", 4)
    lathe([(.15, 1.72), (.125, 1.78), (.095, 1.93), (.05, 2.0), (0, 2.03)], GOLD_D, 9, .16, 0, 0, close=False, angle=60)
    lathe([(0, 1.64), (.035, 1.68), (0, 1.76)], "#4a4350", 5, .16, 0, 0)
    tube([(.16, 1.66, 0), (.17, 1.42, .02)], .012, ROPE, 3)
    # somebody waters these
    for x, z in ((-2.8, .5), (3.75, .45)):
        lathe([(.09, .42), (.13, .62), (.1, .62)], CLAY, 7, x, 0, z, close=False)
        for i in range(6):
            blade([(0, 0), (.09, .2), (.2, .2 - .12 * (i % 2))], .07, ("#c8553d", LEAF, "#e2a13f")[i % 3], x=x, y=.6, z=z, ry=i * 2.4)


# ---------------------------------------------------------------------------------------------------------------- ၁၅ သစ်သားအိမ်
@prop
def timber_house():
    """5 × 4 over the eaves, ridge 3.7; floor .6 on posts, veranda along +z (z .75 … 1.62), its steps at x 1.4 (z 1.62 … 2.05) · tint names: wall, shut (the shutters)"""
    W, SH = "tintwall#bfd9c4", "tintshut#8a5a3a"
    F, T, X, Z0, Z1 = .6, 2.5, 2.1, -1.72, .75
    for x in (-X + .1, 0, X - .1):
        for z in (Z0 + .1, -.4, Z1 - .1):
            box(.17, F, .17, WOOD_D, x, 0, z, bevel=0)
            box(.3, .08, .3, CONC_D, x, 0, z, bevel=0)
    box(2 * X + .1, .1, Z1 - Z0 + .1, WOOD, 0, F - .1, (Z0 + Z1) / 2, bevel=0)
    # four walls of lapped boards, posts at the corners
    n = 8
    clap(2 * X, F, T, n, W, z=Z1)
    clap(2 * X, F, T, n, W, z=Z0, ry=PI)
    for s in (-1, 1):
        clap(Z1 - Z0, F, T, n, W, x=s * X, z=(Z0 + Z1) / 2, ry=s * PI / 2)
        for z in (Z0, Z1):
            box(.12, T - F, .12, CREAM, s * X, F, z, bevel=0)
    # the door stands open, a curtain half across it; windows with louvred shutters
    with put(1.0, F, Z1 + .03):
        face([(-.42, 0, .012), (.42, 0, .012), (.42, 1.6, .012), (-.42, 1.6, .012)], DARK, to=(0, 0, 1))
        for s in (-1, 1):
            box(.08, 1.66, .07, CREAM, s * .46, 0, .02, bevel=0)
            box(.4, 1.56, .035, SH, s * .7, .02, .06, bevel=0, ry=s * .12)
            for y in (.2, .86):
                box(.26, .5, .02, "#a8744a", s * .7, y, .085, bevel=0, ry=s * .12)
        box(1.0, .08, .08, CREAM, 0, 1.6, .02, bevel=0)
        sheet(lambda u, v: (-.4 + .42 * u, 1.5 - 1.05 * v, .03 + .025 * math.sin(u * 14)), 4, 1, "#f1c2b8", False)
    window(.72, .85, W, SH, 4, x=-1.05, y=F + .68, z=Z1 + .03, open_=.35)
    for s in (-1, 1):
        window(.66, .8, W, SH, 0, x=s * (X + .03), y=F + .68, z=-.55, ry=s * PI / 2, open_=.6)
        window(.66, .8, W, SH, 0, x=s * 1.0, y=F + .68, z=Z0 - .03, ry=PI, open_=.6)
    # the veranda: planks, posts with brackets, a railing with crossed slats
    V1 = 1.6
    for k in range(5):
        box(2 * X + .1, .05, .165, (PLANK, "#9c6a42")[k % 2], 0, F - .05, Z1 + .1 + k * .175, bevel=0)
    for x in (-X, -.65, .75, X):
        box(.1, F + 1.6, .1, WOOD, x, 0, V1, bevel=0)
        for s in (-1, 1):
            if abs(x + s * .1) < X:
                slab([(0, 0), (0, -.26), (s * .08, -.1), (s * .26, 0)][::s], .035, CREAM, x=x + s * .05, y=2.12, z=V1)
    for x0, x1 in ((-X, -.65), (-.65, .75)):
        for y in (.16, .66):
            box(x1 - x0, .05, .06, WOOD, (x0 + x1) / 2, F + y, V1, bevel=0)
        m = 3
        for i in range(m):
            a, b = x0 + (x1 - x0) * i / m, x0 + (x1 - x0) * (i + 1) / m
            rod((a, F + .19, V1), (b, F + .67, V1), .02, CREAM, 3)
            rod((b, F + .19, V1), (a, F + .67, V1), .02, CREAM, 3)
    for s in (-1, 1):
        for y in (.3, .66):
            box(.06, .05, V1 - Z1, WOOD, s * X, F + y, (V1 + Z1) / 2, bevel=0)
    box(2 * X + .12, .09, .09, WOOD, 0, 2.12, V1, bevel=0)
    # steps
    for k in range(3):
        box(1.0, .05, .2, PLANK, 1.42, .42 - k * .165, 1.72 + k * .13, bevel=0)
    for s in (-1, 1):
        slab([(1.58, .6), (1.62, .42), (2.06, 0), (2.18, 0), (1.72, .6)], .05, WOOD_D, x=1.42 + s * .5, ry=-PI / 2)
    # the roof: old zinc with a few newer sheets, steep over the rooms, flatter over the veranda; carved boards on the gables
    R0, RY, ZR = 2.5, 3.7, -.48
    zinc((-R0, RY, ZR), (R0, RY, ZR), (R0, 2.5, .98), (-R0, 2.5, .98), ZINC_R, 30)
    zinc((R0, RY, ZR), (-R0, RY, ZR), (-R0, 2.46, -1.98), (R0, 2.46, -1.98), ZINC_R, 30)
    zinc((-R0, 2.56, .8), (R0, 2.56, .8), (R0, 2.14, 1.95), (-R0, 2.14, 1.95), "#c08068", 30)
    zinc((1 / 6, RY + .015, ZR), (7 / 6, RY + .015, ZR), (7 / 6, 2.515, .985), (1 / 6, 2.515, .985), ZINC, 6, under=None)      # (on the waves of the sheets below)
    rod((-R0 - .02, RY + .02, ZR), (R0 + .02, RY + .02, ZR), .055, "#8f5a4a", 4)
    teeth((-R0, 2.13, 1.95), (R0, 2.13, 1.95), .09, 26, CREAM, (0, 0, 1), .07)
    for s in (-1, 1):
        slab([(-1.4, 2.5), (1.35, 2.5), (0, 3.62)][::1], .05, W, x=s * (X + .02), z=ZR, ry=-PI / 2)
        for k in range(3):      # the vent under the ridge
            box(.02, .05, .62 - k * .17, DARK, s * (X + .055), 2.86 + k * .13, ZR, bevel=0)
        for z1, y1 in ((.98, 2.47), (-1.98, 2.43)):
            teeth((s * (R0 + .01), y1, z1), (s * (R0 + .01), RY - .03, ZR), .07, 9, CREAM, (s, 0, 0), .1, two=True)
        lathe([(.045, RY - .25), (.045, RY + .1), (0, RY + .3)], CREAM, 4, s * (R0 + .01), 0, ZR, close=False)
    # lived in: a water pot and its cup by the door, slippers, a plant in a tin, a mat hung over the rail
    small_pot(-.35, F, 1.0, .9, 8)
    for x, z in ((1.25, 1.42), (1.38, 1.4)):
        box(.08, .03, .19, "#c8553d", x, F, z, bevel=0)
    lathe([(.1, F), (.12, F + .2), (.09, F + .2)], "#e2b45a", 7, -1.85, 0, 1.35, close=False)
    for i in range(6):
        blade([(0, 0), (.12, .25), (.26, .25 - .14 * (i % 2))], .09, LEAF if i % 2 else LEAF_L, x=-1.85, y=F + .18, z=1.35, ry=i * 2.4)
    for s in (1, -1):
        sheet(lambda u, v, s=s: (-1.35 + (.5 * u if s > 0 else .5 - .5 * u), F + .715 - .4 * v, V1 + s * (.035 + .02 * v)), 1, 1, "#e0a09a", False)
        sheet(lambda u, v, s=s: (-1.35 + (.5 * u if s > 0 else .5 - .5 * u), F + .5 - .08 * v, V1 + s * .052), 1, 1, WHITE, False)


# ------------------------------------------------------------------------------------------------------------------------ ၁၆ သရက်ပင်
@prop
def mango_tree():
    """the crown 4.4 across, 5.1 high, its underside at 2.1; the trunk r .3 (bare earth and fallen leaves are the ground's business)"""
    B, BD = "#7d6a62", "#66554f"
    tube([(0, -.02, 0), (.0, .3, 0), (.05, 1.2, .0), (-.02, 2.2, 0)], [.42, .28, .23, .26], B, 7, cap=False)
    for a in (.4, 2.3, 4.4):
        tube([(.3 * math.cos(a), .32, .3 * math.sin(a)), (.62 * math.cos(a), -.03, .62 * math.sin(a))], [.12, .06], BD, 4, cap=False)
    for a, y in ((.5, 3.0), (2.5, 2.9), (4.2, 3.1), (5.6, 2.8)):
        tube([(0, 1.7, 0), (.5 * math.cos(a), 2.25, .5 * math.sin(a)), (1.25 * math.cos(a), y, 1.25 * math.sin(a))], [.17, .13, .08], BD, 5, cap=False)
    G = ("#62985a", "#73aa60", "#578c54")
    # a dense round head: one big ball, lumps grown together round it
    ball(1.72, G[0], 0, 3.45, 0, sy=.82, sub=2, noise=.08, angle=180)
    for i in range(7):
        a = i / 7 * 2 * PI + .2
        ball(1.0, G[i % 3], math.cos(a) * 1.28, 3.0 + .2 * (i % 2), math.sin(a) * 1.28, sy=.8, noise=.12, angle=180, ry=i)
    for i in range(3):
        a = i * 2.1 + .9
        ball(.95, "#82b868", math.cos(a) * .72, 4.25, math.sin(a) * .72, sy=.76, noise=.12, angle=180, ry=i)
    # the fruit hangs on long stalks, clear of the leaves
    for i in range(17):
        a = i * 2.4 + .3
        d = 1.72 + .28 * (i % 3) / 2
        x, z, y = math.cos(a) * d, math.sin(a) * d, 2.3 + .16 * (i % 4)
        face([(x - .012, y + .5, z), (x + .012, y + .5, z), (x, y, z)], BD, True)
        lathe([(0, -.21), (.12, -.09), (.115, .05), (0, .12)], ("#a9c65a", "#c4cf62", "#9cbb52")[i % 3], 5, x, y, z, angle=80, rz=.15)


# ------------------------------------------------------------------------------------------------------------------------- ၁၇ တန်းလျား
@prop
def row_house():
    """one unit, exactly 4 wide so that units stand side by side (x ±2); walls z −1.9 … 1.0, the eave to 2.0, ridge 2.95, the step to 1.35 · tint names: wall, door"""
    W, DO, Z1 = "tintwall#f1c2b8", "tintdoor#6f9a78", 1.0
    box(4, 2.2, 2.9, W, 0, .1, -.45, bevel=0)
    box(4, .12, 3.0, CONC_D, 0, 0, -.45, bevel=0)
    box(4.0, .42, .03, "#b8705a", 0, .12, Z1 + .01, bevel=0)      # the plaster has gone from the foot of the wall: brick
    for x, y, w, h in ((-1.75, .54, .42, .16), (1.62, .54, .6, .12), (.15, 1.75, .34, .22), (.28, 1.62, .3, .13)):
        face([(x - w / 2, y, Z1 + .012), (x + w / 2, y, Z1 + .012), (x + w / 2 * .7, y + h, Z1 + .012), (x - w / 2 * .8, y + h * .8, Z1 + .012)], "#b8705a", to=(0, 0, 1))
    # the door: a frame, two leaves of planks, one ajar
    with put(-.85, .12, Z1):
        face([(-.45, 0, .03), (.45, 0, .03), (.45, 1.7, .03), (-.45, 1.7, .03)], DARK, to=(0, 0, 1))
        for s in (-1, 1):
            box(.09, 1.74, .1, CREAM, s * .48, 0, .02, bevel=0)
        box(1.1, .09, .12, CREAM, 0, 1.7, .02, bevel=0)
        box(.44, 1.66, .035, DO, -.225, .02, .05, bevel=0)
        with put(.44, .02, .05, ry=1.15):      # hung on the right post, swung out
            box(.44, 1.66, .035, DO, -.22, 0, 0, bevel=0)
        for y in (.3, 1.2):
            box(.4, .08, .02, "#567c60", -.225, y, .075, bevel=0)
        box(1.3, .12, .34, CONC, 0, -.12, .19, bevel=0)
    # the barred window with its shutters back, a sill with a tin of flowers
    window(.86, .8, W, None, 6, x=.98, y=1.0, z=Z1)
    for s in (-1, 1):
        box(.4, .8, .03, DO, .98 + s * .66, 1.0, Z1 + .04, bevel=0, ry=s * .15)
    box(.16, .14, .12, "#e2b45a", .75, 1.01, Z1 + .1, bevel=0)
    for i in range(4):
        blade([(0, 0), (.06, .13), (.14, .1)], .06, LEAF if i % 2 else "#e0574f", x=.75, y=1.14, z=Z1 + .1, ry=i * 1.57)
    box(.2, .26, .09, "#b9bec0", -.05, 1.45, Z1 + .04, bevel=0)      # the meter
    disc(.065, WHITE, 0, 6, x=-.05, y=1.6, z=Z1 + .09, rx=PI / 2)
    # the roof: a deep eave on two thin posts; its waves run on into the next unit's
    zinc((-2, 2.95, -.55), (2, 2.95, -.55), (2, 2.02, 2.0), (-2, 2.02, 2.0), ZINC, 24)
    zinc((2, 2.95, -.55), (-2, 2.95, -.55), (-2, 2.2, -2.2), (2, 2.2, -2.2), ZINC, 24, under=None)
    zinc((-2 / 3, 2.965, -.55), (1 / 3, 2.965, -.55), (1 / 3, 2.035, 2.005), (-2 / 3, 2.035, 2.005), RUST, 6, under=None)      # (on the waves of the sheets below)
    for s in (-1, 1):
        face([(s * 2, 2.3, 1.0), (s * 2, 2.3, -1.9), (s * 2, 2.93, -.55)], W, to=(s, 0, 0))
        rod((s * 1.55, 0, 1.85), (s * 1.55, 1.95, 1.85), .04, WOOD, 4)
    # the back lane's side: a plank door, a small window
    box(.8, 1.6, .05, DO, .9, .1, -1.92, bevel=0)
    for y in (.4, 1.3):
        box(.72, .09, .04, "#567c60", .9, y, -1.945, bevel=0)
    window(.55, .5, W, None, 3, x=-.8, y=1.3, z=-1.9, ry=PI)
    box(4, .07, .07, WOOD_D, 0, 1.935, 1.85, bevel=0)


# ----------------------------------------------------------------------------------------------------------------- ၁၈ ရထားလမ်း
def strip(pts, x0, x1, col, angle=30):
    """an outline (z, y) drawn out along x, open at both ends, so that lengths laid end to end join; pts run so that the outside is on the left"""
    bm = bmesh.new()
    r = [[bm.verts.new(V(x, y, z)) for z, y in pts] for x in (x0, x1)]
    for i in range(len(pts) - 1):
        bm.faces.new((r[0][i], r[0][i + 1], r[1][i + 1], r[1][i]))
    bm.normal_update()
    if sum(f.normal.z for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return emit(bm, col, True, angle)


@prop
def rail_track():
    """6 m along x (±3), 2.2 wide at the foot; lengths join end to end; the rails' tops at .3, metre gauge (z ±.5)"""
    dy = [R.random() for _ in range(40)]

    def bed(u, v):      # the ballast: a low bank, uneven inside, the same at both ends
        z = (1.1, .72, 0, -.72, -1.1)[round(v * 4)]
        i = round(u * 8)
        return (-3 + 6 * u, max(0, 1.1 - abs(z)) * .42 * (0 if abs(z) > 1 else 1) * (1 if abs(z) > .5 else .36) + (0 if i in (0, 8) or abs(z) > 1 else (dy[i * 4 + round(v * 4)] - .5) * .03), z)
    sheet(lambda u, v: bed(u, 1 - v), 8, 4, "#c9beb6", False)
    for i in range(16):      # loose stones
        nugget(.09 + .05 * R.random(), ("#9a8c88", "#e2d8cc")[i % 2], -2.75 + 5.5 * R.random(), .1, (-1) ** i * (.72 + .2 * R.random()), ry=i, n=3)
    for i in range(9):
        box(.2, .1, 1.7, (WOOD_D, "#7a5a44")[i % 2], -3 + 6 * (i + .5) / 9, .13, 0, bevel=0)
    for s in (-1, 1):
        strip([(s * .5 + .055, .2), (s * .5 + .02, .235), (s * .5 + .035, .27), (s * .5 - .035, .27), (s * .5 - .02, .235), (s * .5 - .055, .2)], -3, 3, RUST)
        strip([(s * .5 + .036, .262), (s * .5 + .03, .3), (s * .5 - .03, .3), (s * .5 - .036, .262)], -3, 3, "#d3d8de")


# ----------------------------------------------------------------------------------------------------------------- ၁၉ ရထားဂိတ်
@prop
def rail_gate():
    """origin = the foot of the post the arm turns on; the arm is down, along +x to 4.1 at y 1.0, across a road that runs along z; the keeper's hut behind it, x −2.35 … −.95, 2.3 high
    tint name: hut"""
    n, L = 9, 4.1
    for i in range(n):
        a, b = .1 + (L - .1) * i / n, .1 + (L - .1) * (i + 1) / n
        lathe([(.058 - .003 * i, a), (.055 - .003 * i, b)], RED if i % 2 == 0 else WHITE, 5, 0, 1.0, 0, rz=-PI / 2, close=False)
    disc(.13, RED, .02, 8, x=2.1, y=1.0, z=.055, rx=PI / 2)      # the round target in the middle, both ways
    disc(.13, RED, .02, 8, x=2.1, y=1.0, z=-.055, rx=-PI / 2)
    for k in range(4):      # chains hanging from it
        x = .9 + k * .85
        rod((x, .96, 0), (x, .5, 0), .012, "#8f8794", 3)
    rod((.9, .5, 0), (3.45, .5, 0), .016, RED, 3)
    # the post with its fork, the counterweight on the short end
    box(.34, .12, .4, CONC, 0, 0, 0, bevel=0)
    for s in (-1, 1):
        box(.12, 1.05, .05, "#4a4350", 0, .1, s * .1, bevel=0, taper=(.7, 1))
    rod((.1, 1.0, 0), (-.62, 1.0, 0), .06, "#4a4350", 4)
    box(.3, .34, .26, "#6b6470", -.6, .82, 0, bevel=.03)
    box(.06, .55, .06, WHITE, 4.0, 0, 0, bevel=0)      # the rest at the far end
    box(.16, .3, .06, RED, 4.0, .55, 0, bevel=0)
    # the hut: boards, a window on the road, a lamp and two flags
    W = "tinthut#e2b45a"
    with put(-1.65, 0, -.5):
        box(1.4, .12, 1.3, CONC_D, 0, 0, 0, bevel=0)
        box(1.24, 1.8, 1.14, W, 0, .12, 0, bevel=0)
        box(1.27, .5, 1.17, "#93503a", 0, .12, 0, bevel=0)
        for x, w, z, ry in ((.625, .6, 0, PI / 2), (.28, .46, .575, 0)):
            with put(x, 1.0, z, ry=ry):
                face([(-w / 2, 0, .012), (w / 2, 0, .012), (w / 2, .56, .012), (-w / 2, .56, .012)], DARK, to=(0, 0, 1))
                box(w + .14, .06, .12, CREAM, 0, -.06, .04, bevel=0)
        with put(-.1, 1.05, -.575, ry=PI):
            face([(-.25, 0, .012), (.25, 0, .012), (.25, .5, .012), (-.25, .5, .012)], DARK, to=(0, 0, 1))
            box(.62, .06, .1, CREAM, 0, -.06, .03, bevel=0)
        with put(-.28, .12, .59):
            box(.5, 1.45, .03, GREEN_P, 0, 0, 0, bevel=0)
        zinc((-.85, 2.3, -.1), (.85, 2.3, -.1), (.85, 1.95, .95), (-.85, 1.95, .95), ZINC, 10)
        zinc((.85, 2.3, -.1), (-.85, 2.3, -.1), (-.85, 1.95, -.8), (.85, 1.95, -.8), ZINC, 10, under=None)
        for s in (-1, 1):
            face([(s * .62, 1.92, .57), (s * .62, 1.92, -.57), (s * .62, 2.27, -.1)], W, to=(s, 0, 0))
    for k, c in enumerate((RED, "#5f9a4a")):
        rod((-.86, 1.05, .14 - .1 * k), (-.72, 1.7, .2 - .16 * k), .012, WOOD_D, 3)
        face([(-.72, 1.7, .2 - .16 * k), (-.76, 1.5, .18 - .15 * k), (-.45, 1.46, .22 - .16 * k), (-.42, 1.66, .2 - .16 * k)], c, True)


# --------------------------------------------------------------------------------------------------------------------- ၂၀ ဂိုးတိုင်
@prop
def goal_post():
    """3 wide, 1.8 high, the net .95 deep behind it; the mouth looks at +z, on the line z 0"""
    P, N = WHITE, "#e6e0ee"
    X, H, D0 = 1.5, 1.8, -.95
    tube([(-X, 0, 0), (-X, H, 0), (X, H, 0), (X, 0, 0)], .05, P, 5)
    for s in (-1, 1):
        tube([(s * X, H, 0), (s * X, H - .1, -.35), (s * X, 0, D0)], .026, "#c9c0c8", 3, cap=False)
    rod((-X, .03, D0), (X, .03, D0), .026, "#c9c0c8", 3)
    # the net: flat cords both ways, belly down between bar and ground
    def at_(u, v):
        x = -X + 2 * X * u
        sag = .2 * math.sin(u * PI) * math.sin(v * PI) + .035 * math.sin(u * 17)* math.sin(v * PI)
        y, z = H * (1 - v), D0 * (v ** .6)
        return (x, max(.03, y - sag * .9), z + sag * .5)

    def cord(p, q, w):
        p, q, w = Vector(p), Vector(q), Vector(w)
        face([tuple(p - w), tuple(p + w), tuple(q + w), tuple(q - w)], N, True)
    for i in range(1, 11):
        for j in range(3):
            cord(at_(i / 11, j / 3), at_(i / 11, (j + 1) / 3), (.011, 0, 0))
    for j in range(1, 5):
        for i in range(4):
            cord(at_(i / 4, j / 5), at_((i + 1) / 4, j / 5), (0, .011, .004))
    for s in (-1, 1):      # the sides
        for v in (.3, .6):
            y, z = at_(0, v)[1:]
            cord((s * X, y, 0), (s * X, y, z), (0, .011, 0))
        for k in (.35, .7):
            cord((s * X, 0, D0 * k), (s * X, H * (1 - k ** 1.6), D0 * k), (0, 0, .011))
    box(.22, .12, .2, RED, X - .12, 0, D0, bevel=0)      # a brick holds the corner down
    box(.22, .12, .2, RED, -X + .3, 0, D0, bevel=0)


# ------------------------------------------------------------------------------------------------------------------- ၂၁ ကျောင်းဒန်း
@prop
def swing_set():
    """2.7 × 1.5 at the feet, the bar 2.05; seats .45 high at x ±.55, one of them pushed a little · tint name: frame"""
    P = "tintframe#e0574f"
    for s in (-1, 1):
        for z in (-1, 1):
            tube([(s * 1.35, 0, z * .72), (s * 1.18, 2.05, 0)], .042, P if s * z > 0 else PADAUK, 5, cap=False)
            box(.16, .05, .16, CONC_D, s * 1.35, 0, z * .72, bevel=0)
        rod((s * 1.29, .75, -.46), (s * 1.29, .75, .46), .028, WHITE, 4)
    tube([(-1.3, 2.06, 0), (1.3, 2.06, 0)], .048, "#5585bd", 6)
    for x, a, c in ((-.55, 0, PLANK), (.55, .28, PLANK)):
        with put(x, 2.05, 0, rx=a):
            for s in (-1, 1):
                ring(.05, .014, STEEL_D, s * .2, .0, 0, seg=5, tseg=3, rz=PI / 2)
                m = 2
                for k in range(m):      # long links, turned a quarter each
                    y0, y1, w = -.05 - k * 1.5 / m, -.05 - (k + 1) * 1.5 / m, .016
                    box(w if k % 2 else .03, 1.5 / m, .03 if k % 2 else w, "#7d7686", s * .2, y1, 0, bevel=0)
            box(.54, .045, .22, c, 0, -1.6, 0, bevel=0)
            for s in (-1, 1):
                box(.05, .012, .23, "#e0574f", s * .2, -1.553, 0, bevel=0)
    disc(.32, "#cfae84", .012, 8, x=-.55, sz=.7)      # earth worn by feet
    disc(.32, "#cfae84", .012, 8, x=.55, sz=.7)


# ------------------------------------------------------------------------------------------------------------------------ ၂၂ ဇရပ်
@prop
def bench_shade():
    """2.7 × 1.9 under the eaves, 2.6 high; the bench's seat .42, open to +z · tint name: roof"""
    T = "tintroof" + ZINC_R
    box(2.3, .1, 1.5, CONC, 0, 0, 0, bevel=0)
    for x in (-1.0, 1.0):
        for z in (-.6, .6):
            box(.13, 1.85, .13, LIME, x, .1, z, bevel=0)
            box(.16, .22, .16, "#c8705a", x, .1, z, bevel=0)
    # the bench along the back and one side, a backrest with the donor's plate, blank
    box(1.86, .07, .46, "#c8705a", 0, .4, -.36, bevel=0)
    box(1.8, .3, .36, LIME, 0, .1, -.38, bevel=0)
    box(1.88, .42, .07, LIME, 0, .5, -.6, bevel=0)
    box(1.94, .05, .12, "#c8705a", 0, .9, -.6, bevel=0)
    box(.6, .24, .02, GOLD_L, 0, .58, -.56, bevel=0)
    box(.36, .07, .7, "#c8705a", .84, .4, .2, bevel=0)
    box(.28, .3, .64, LIME, .84, .1, .2, bevel=0)
    small_pot(-.66, .47, -.34, .62, 7)
    # a hipped roof, a toothed edge, a little spire
    E, Z, y0, y1 = 1.35, .95, 1.98, 2.42
    zinc((-.5, y1, 0), (.5, y1, 0), (E, y0, Z), (-E, y0, Z), T, 14)
    zinc((.5, y1, 0), (-.5, y1, 0), (-E, y0, -Z), (E, y0, -Z), T, 14)
    for s in (-1, 1):
        zinc((s * .5, y1, s * .01), (s * .5, y1, -s * .01), (s * E, y0, -s * Z), (s * E, y0, s * Z), T, 10)
        teeth((-E, y0 + .02, s * Z), (E, y0 + .02, s * Z), .08, 11, GOLD, (0, 0, s), .05)
        teeth((s * E, y0 + .02, -Z), (s * E, y0 + .02, Z), .08, 8, GOLD, (s, 0, 0), .05)
        lathe([(.06, y1 - .03), (.07, y1 + .06), (0, y1 + .24)], GOLD, 4, s * .5, 0, 0, close=False)
    rod((-.52, y1 + .01, 0), (.52, y1 + .01, 0), .045, GOLD_D, 3)


# ------------------------------------------------------------------------------------------------------------- ၂၃ စက်ဘီးပြင်ဆိုင်
@prop
def cycle_repair():
    """2.4 × 1.3; the upturned bicycle along x at the back (its wheels to 1.12), the basin in front on the right, the board of tubes on the left, 1.35 high · tint name: bike"""
    B, K = "tintbike#5f9a4a", "#4a4350"
    with put(.35, 0, -.2, ry=.08):
        # upside down: it stands on saddle and handlebar, the wheels up
        for x, on in ((-.52, 1), (.52, 1)):
            ring(.33, .028, K, x, .78, 0, seg=12, tseg=3, rx=PI / 2)
            for i in range(3):
                a = i * PI / 3 + .2
                c, s = math.cos(a) * .32, math.sin(a) * .32
                rod((x - c, .78 - s, 0), (x + c, .78 + s, 0), .007, "#d3d8de", 3)
        P = dict(bb=(-.08, .72, 0), seat=(-.24, .26, 0), head=(.36, .3, 0), rear=(-.52, .78, 0), front=(.52, .78, 0))
        for a, b, r in (("bb", "seat", .024), ("bb", "head", .026), ("seat", "head", .024), ("bb", "rear", .018), ("seat", "rear", .018), ("head", "front", .022)):
            rod(P[a], P[b], r, B, 3)
        tube([(-.24, .26, 0), (-.27, .1, 0)], .018, STEEL_D, 3, cap=False)
        box(.26, .07, .15, INK, -.28, .0, 0, bevel=0, taper=(.8, .6))
        tube([(.36, .3, 0), (.38, .12, 0)], .018, STEEL_D, 3, cap=False)
        tube([(.24, .03, -.27), (.38, .06, -.2), (.4, .12, 0), (.38, .06, .2), (.24, .03, .27)], .018, STEEL, 3)
        lathe([(.09, -.012), (.09, .012), (0, .014)], "#8f8794", 6, -.08, .72, .04, rx=PI / 2)
        for s in (-1, 1):
            rod((-.08 + s * .02, .72, s * .05), (-.08 + s * .16, .72 + s * .07, s * .12), .022, K, 3)
        rod((-.08, .81, .045), (-.52, .82, .045), .008, INK, 3)
        rod((-.08, .63, .045), (-.52, .74, .045), .008, INK, 3)
    # the board: old tubes and a tyre hung on nails; it is how you know the shop from far away
    with put(-.78, 0, -.38, ry=.3):
        for x in (-.3, .3):
            rod((x, 0, -.12), (x, 1.28, -.05), .025, WOOD_D)
        box(.72, .72, .03, "#f4dc9c", 0, .6, -.01, bevel=0)
        for x, y, c, r in ((-.18, 1.07, K, .14), (.17, 1.05, "#c8553d", .14)):
            ring(r, .03, c, x, y - .1, .035, seg=7, tseg=3, rx=PI / 2, sz=1.8)
    # the pump, the tool box, the basin a tube is drowned in to find the hole
    with put(-.32, 0, .3):
        box(.2, .025, .09, K, 0, 0, 0, bevel=0)
        lathe([(.035, .02), (.035, .42), (0, .43)], "#e0574f", 6, close=False)
        rod((0, .42, 0), (0, .62, 0), .01, STEEL, 3)
        rod((-.1, .62, 0), (.1, .62, 0), .018, WOOD_D, 4)
        tube([(.03, .08, .02), (.16, .16, .06), (.2, .02, .12), (.34, .02, .06)], .012, INK, 3, cap=False)
    box(.36, .14, .2, "#5585bd", .28, 0, .42, bevel=0)
    box(.36, .1, .02, "#6a9ad2", .28, .14, .31, bevel=0, rx=-.4)
    for x, c in ((.24, "#e0574f"),):
        box(.025, .1, .05, c, x, .11, .42, bevel=0, rz=.3)
    lathe([(.2, 0), (.27, .15), (.235, .1)], ALU, 9, .82, 0, .38, close=False, angle=40)
    disc(.24, WATER, .11, 9, x=.82, z=.38)
    ring(.13, .022, K, .86, .125, .38, seg=6, tseg=3, rx=.5)


# ------------------------------------------------------------------------------------------------------------------- ၂၄ စက်ချုပ်ခုံ
@prop
def tailor_table():
    """1.1 × .5, the table's top .72, the machine to 1.03; the tailor sits behind it (−z), the stool at z −.55 · tint name: cloth (what is being sewn)"""
    I = "#4a4350"
    box(1.1, .045, .46, PLANK, 0, .675, 0, bevel=0)
    box(.26, .1, .4, WOOD, .4, .575, 0, bevel=0)      # the drawer
    box(.05, .03, .03, GOLD, .4, .61, .215, bevel=0)
    # the iron stand: two curved ends, a cross between them, the wheel, the treadle
    for s in (-1, 1):
        for k in (-1, 1):
            tube([(s * .44, 0, k * .22), (s * .44, .2, k * .06), (s * .44, .42, k * .1), (s * .44, .675, k * .2)], .022, I, 3, cap=False)
        rod((s * .44, .3, -.09), (s * .44, .3, .09), .016, I, 3)
    rod((-.44, .2, 0), (.44, .56, 0), .014, I, 3)
    rod((-.44, .56, 0), (.44, .2, 0), .014, I, 3)
    ring(.165, .02, I, .33, .33, .13, seg=10, tseg=3, rx=PI / 2)
    for i in range(2):
        a = i * PI / 2 + .5
        rod((.33 - .16 * math.cos(a), .33 - .16 * math.sin(a), .13), (.33 + .16 * math.cos(a), .33 + .16 * math.sin(a), .13), .01, I, 3)
    box(.4, .025, .26, I, -.02, .1, 0, bevel=0, rx=.18)
    # the machine: black, the arm bent over the needle, gold lines, a hand wheel
    with put(.02, .72, 0):
        box(.44, .045, .17, INK, 0, 0, 0, bevel=0)
        slab([(-.2, .1), (-.13, .1), (-.12, .2), (.08, .19), (.1, .04), (.22, .04), (.2, .3), (.14, .32), (-.17, .31), (-.21, .25)], .085, INK)
        slab([(-.1, .235), (.13, .235), (.13, .265), (-.1, .265)], .09, GOLD)
        rod((-.165, .1, 0), (-.165, .045, 0), .01, STEEL, 3)
        lathe([(.075, 0), (.075, .025), (0, .03)], "#c9d2dc", 8, .215, .21, 0, rz=-PI / 2)
        lathe([(.022, .31), (.022, .4), (0, .4)], "#e0574f", 5, .1, 0, 0, close=False)
    # a skirt running through it and down over the front
    C = "tintcloth#f1a7a0"
    sheet(lambda u, v: (-.42 + .4 * u, .732 + .03 * abs(math.sin(u * 6)) * (1 - v), -.12 + .36 * v), 3, 1, C, False)
    sheet(lambda u, v: (-.42 + .4 * u, .732 - .3 * v, .243 + .025 * (1 + math.sin(u * 9)) * (.1 + v)), 4, 2, C, False)
    for k, c in enumerate(("#5585bd", CREAM, "#5f9a4a", PADAUK)):
        box(.24 - .01 * k, .035, .28, c, .4, .72 + .036 * k, -.02, bevel=0, ry=.05 * (-1) ** k)
    # the stool
    box(.34, .04, .28, WOOD, -.05, .4, -.55, bevel=0)
    for sx in (-1, 1):
        for z in (-1, 1):
            rod((-.05 + sx * .15, 0, -.55 + z * .12), (-.05 + sx * .12, .4, -.55 + z * .09), .02, WOOD_D, 3)


def parasol(x, z, y, r, cols, n=8, rise=.34, lean=(.08, -.05), base=True):
    """a big shop umbrella: n gores, a valance, its pole in a lump of cement; y = its rim"""
    with put(x, y, z, rx=lean[0], rz=lean[1]):
        for k in range(n):
            a0, a1 = k / n * 2 * PI, (k + 1) / n * 2 * PI
            p = lambda a, q, h: (q * math.cos(a), h, q * math.sin(a))
            face([(0, rise, 0), p(a1, r, 0), p(a0, r, 0)], cols[k % len(cols)], True)
            face([p(a0, r, 0), p(a1, r, 0), p(a1, r * 1.01, -.1), p(a0, r * 1.01, -.1)], cols[k % len(cols)], True)
        lathe([(.03, rise - .01), (0, rise + .09)], WOOD_D, 4, close=False)
    rod((x - lean[1] * y * .6, 0, z - lean[0] * y * .6), (x, y + rise, z), .022, WOOD_D, 4)
    if base:
        lathe([(.15, 0), (.13, .13), (0, .14)], CONC_D, 7, x - lean[1] * y * .6, 0, z - lean[0] * y * .6, close=False)


# ----------------------------------------------------------------------------------------------------------------------- ၂၅ ထီဆိုင်
@prop
def lottery_table():
    """1.6 across the umbrella; the table .95 × .55, its board of tickets slopes to +z, the umbrella's rim 1.8 · tint names: shade, shadeb (its gores)"""
    for x in (-.42, .42):
        rod((x, 0, .2), (x, .62, .2), .025, WOOD_D)
        rod((x, 0, -.2), (x, .95, -.2), .025, WOOD_D)
    box(.95, .04, .16, PLANK, 0, .6, .3, bevel=0)
    # the board: four rows of tickets held under wires in a frame
    a = .62      # its slope
    P = lambda x, t, h=0: (x, .66 + t * math.sin(a) + h * math.cos(a), .24 - t * math.cos(a) + h * math.sin(a))
    face([P(-.47, 0), P(.47, 0), P(.47, .6), P(-.47, .6)], "#567c60", to=(0, 1, .5))
    face([P(-.47, 0, -.02), P(.47, 0, -.02), P(.47, .6, -.02), P(-.47, .6, -.02)], WOOD_D, to=(0, -1, -.5))
    cols = ("#f1c2b8", "#f6d98a", "#bfd9c4", WHITE, "#d9b8dc", "#e9a08c")
    for j in range(4):
        for i in range(7):
            if (i, j) in ((5, 1), (2, 3)):
                continue      # sold
            x, t, d = -.4 + i * .133, .035 + j * .14, .012 * ((i * 3 + j) % 3 - 1)
            face([P(x - .055, t + d, .012), P(x + .055, t - d, .012), P(x + .055, t + .11 - d, .012), P(x - .055, t + .11 + d, .012)], cols[(i + j * 2 + i * j) % 6], to=(0, 1, .5))
        rod(P(-.47, .085 + j * .14, .02), P(.47, .085 + j * .14, .02), .006, STEEL_D, 3)
    for s in (-1, 1):
        rod(P(s * .48, -.02, .01), P(s * .48, .62, .01), .02, RED, 4)
    for t in (-.01, .61):
        rod(P(-.5, t, .01), P(.5, t, .01), .02, RED, 4)
    # a money tin, the seller's stool
    lathe([(.06, .64), (.06, .74), (0, .745)], PADAUK, 6, .32, 0, .31, close=False)
    box(.28, .04, .26, "#5585bd", -.05, .3, -.52, bevel=0)
    for s in (-1, 1):
        box(.04, .3, .22, "#5585bd", -.05 + s * .12, 0, -.52, bevel=0)
    parasol(.25, -.32, 1.8, .85, ("tintshade#e0574f", "tintshadeb" + PADAUK))


# ------------------------------------------------------------------------------------------------------------------------ ၂၆ ပန်းဆိုင်
@prop
def flower_stall():
    """1.7 × 1.0; the low stand .34 at the back, the bar of jasmine strings 1.25, three buckets in front"""
    PINK, REDR = "#f08a9c", "#d9453a"
    box(1.4, .04, .42, PLANK, 0, .32, -.2, bevel=0)
    for x in (-.6, .6):
        box(.06, .32, .36, WOOD_D, x, 0, -.2, bevel=0)
    # jasmine: strings of white buds hung from a bar, each with a padauk tassel
    for x in (-.66, .66):
        rod((x, .3, -.38), (x, 1.27, -.38), .022, BAMBOO)
    rod((-.72, 1.25, -.38), (.72, 1.25, -.38), .02, BAMBOO)
    for i in range(7):
        x, l = -.55 + i * .183, .5 + .1 * (i % 3)
        lathe([(0, -l), (.03, -l * .85), (.03, -.03), (0, 0)], WHITE if i % 4 != 3 else "#fff0c9", 3, x, 1.24, -.36, angle=80)
        nugget(.045, PADAUK if i % 2 else REDR, x, 1.22 - l, -.36, sy=.9, n=3)

    def bunch(x, y, z, r, c, h, c2=None):
        """a round head of flowers over leaves"""
        lathe([(r * .7, y), (r * 1.05, y + h * .5), (r * .7, y + h * .55 + r * .6), (0, y + h * .55 + r * .8)], LEAF_D, 6, x, 0, z, close=False, angle=70)
        for i in range(7):
            a, q = i * 2.4, r * (.25 + .11 * i)
            nugget(.066, c if i % 3 or not c2 else c2, x + math.cos(a) * q, y + h * .55 + r * .95 - q * q / r * .55, z + math.sin(a) * q, sy=.8, n=3, ry=i)

    def pail(x, z, c, h=.26, r=.15):
        lathe([(r * .75, 0), (r, h), (r * .85, h - .03)], c, 5, x, 0, z, close=False, angle=40)
    pail(-.56, .3, "#5585bd")
    bunch(-.56, .22, .3, .19, REDR, .16, "#f1a7a0")
    pail(.6, .28, "#e0574f")
    bunch(.6, .22, .28, .19, PADAUK, .16, "#fff0c9")
    # သပြေ: upright sprigs, dark leaves with red young tips
    pail(.02, .36, ALU, .3, .16)
    lathe([(.13, .26), (.175, .36), (.11, .47), (0, .5)], LEAF_D, 6, .02, 0, .36, close=False, angle=20)
    for i in range(7):      # leaves standing out of it: green below, copper on top
        a, up = i * 2.4, i / 6
        q = .13 * (1 - up)
        blade([(0, 0), (.05, .15), (.13 - .06 * up, .29)], .1, (LEAF, "#8a7a45", "#b9604f")[min(2, int(up * 3.2))], x=.02 + math.cos(a) * q, y=.34 + .1 * up, z=.36 - math.sin(a) * q, ry=a)
    # on the stand: a flat basket of loose jasmine, bundles of roses wrapped in leaf
    lathe([(.17, .36), (.23, .43), (0, .42)], BAMBOO, 7, -.38, 0, -.16, close=False, angle=40)
    for i in range(6):
        nugget(.07, WHITE, -.38 + math.cos(i * 2.4) * .1, .44, -.16 + math.sin(i * 2.4) * .1, n=3)
    for i in range(3):
        x = .08 + i * .22
        lathe([(.03, 0), (.095, .22)], LEAF, 4, x, .37, -.24, close=False, rx=.75)
        for k in range(3):
            nugget(.052, (PINK, REDR, "#f6d98a")[i], x + (k - 1) * .06, .545 + .025 * (k % 2), -.07 + .02 * (k % 2), n=3)


# --------------------------------------------------------------------------------------------------------------------- ၂၇ ရေခဲခြစ်လှည်း
@prop
def ice_cart():
    """1.75 × .85 with its handle (at −x), the counter .82, the awning 1.95; the seller stands at −z · tint names: cart, awn"""
    C, K = "tintcart#e0574f", "#4a4350"
    box(1.25, .4, .58, C, .08, .4, 0, bevel=0)
    box(1.27, .1, .6, CREAM, .08, .55, 0, bevel=0)
    box(1.36, .05, .68, "#c9d2dc", .08, .8, 0, bevel=0)
    for s in (-1, 1):
        ring(.27, .026, K, .3, .3, s * .36, seg=9, tseg=3, rx=PI / 2)
        for i in range(2):
            a = i * PI / 2 + .4
            rod((.3 - math.cos(a) * .26, .3 - math.sin(a) * .26, s * .36), (.3 + math.cos(a) * .26, .3 + math.sin(a) * .26, s * .36), .009, STEEL, 3)
        rod((-.52, .74, s * .24), (-.92, .84, s * .24), .02, WOOD_D, 3)
        rod((-.45, 0, s * .22), (-.45, .4, s * .22), .028, WOOD_D, 3)
    rod((-.92, .84, -.28), (-.92, .84, .28), .026, WOOD, 3)
    # the ice and the shaver: a block in a tray, the iron frame over it with its wheel
    box(.34, .21, .28, "#e4f1f6", -.3, .87, .06, bevel=0, taper=(.86, .82))
    for x in (-.5, -.1):
        rod((x, .85, .06), (x, 1.3, .06), .024, "#567c60", 3)
    box(.46, .05, .07, "#567c60", -.3, 1.28, .06, bevel=0)
    lathe([(.09, 1.07), (.025, 1.12), (.025, 1.4)], "#567c60", 5, -.3, 0, .06, close=False)
    ring(.12, .016, "#e0574f", -.3, 1.4, .06, seg=7, tseg=3)
    rod((-.18, 1.4, .06), (-.18, 1.48, .06), .016, WOOD_D, 3)
    # syrups in a row, a glass of pink ice, the glass case with what goes on top
    for i, c in enumerate(("#e0452f", "#f29a3a", "#8cbf5e", "#ffd23f", "#a868b0")):
        x = .04 + i * .125
        lathe([(.045, .85), (.045, 1.03), (.016, 1.12)], c, 4, x, 0, .24, close=False, angle=50, ry=PI / 4)
        lathe([(.026, 1.1), (.02, 1.16), (0, 1.17)], WHITE, 3, x, 0, .24, close=False)
    lathe([(.04, .85), (.06, .98)], WHITE, 5, -.02, 0, -.12, close=False)
    lathe([(.062, .98), (.05, 1.05), (0, 1.1)], "#f1a7a0", 5, -.02, 0, -.12, close=False)
    with put(.44, .85, -.12):
        for x in (-.2, .2):
            for z in (-.13, .13):
                rod((x, 0, z), (x, .3, z), .01, STEEL_D, 3)
        box(.44, .025, .3, STEEL, 0, .3, 0, bevel=0)
        box(.4, .02, .26, WHITE, 0, .13, 0, bevel=0)
        for i, c in enumerate(("#8cbf5e", "#f1a7a0", "#6b4a3a")):
            for y in ((.0, .15) if i == 1 else (.15,)):
                nugget(.07, c, -.12 + i * .12, y + .04, 0, sy=.7, n=3, ry=i)
    # the awning on its posts: stripes, a scalloped edge
    for x in (-.5, .68):
        rod((x, .84, -.28), (x, 1.96, -.28), .02, WHITE, 3)
        rod((x, .84, .28), (x, 1.85, .28), .02, WHITE, 3)
    n = 7
    for i in range(n):
        x0, x1 = -.64 + i * 1.46 / n, -.64 + (i + 1) * 1.46 / n
        c = "tintawn#2f6fb0" if i % 2 == 0 else WHITE
        face([(x0, 2.0, -.42), (x1, 2.0, -.42), (x1, 1.83, .45), (x0, 1.83, .45)], c, True)
        face([(x0, 1.83, .45), (x1, 1.83, .45), (x1, 1.75, .46), ((x0 + x1) / 2, 1.7, .46), (x0, 1.75, .46)], c, to=(0, 0, 1))


# --------------------------------------------------------------------------------------------------------------------- ၂၈ စာအုပ်အငှား
@prop
def book_rack():
    """1.5 × .55, 1.5 high, the covers look at +z and a little up; the stool at (.45, .55), z to .7"""
    a = .28
    P = lambda x, t, h=0: (x, .12 + t * math.cos(a) + h * math.sin(a), .22 - t * math.sin(a) + h * math.cos(a))
    for s in (-1, 1):
        tube([(s * .74, 0, .26), P(s * .74, 1.42)], .03, WOOD_D, 4)
        rod((s * .7, 0, -.35), P(s * .7, 1.2), .024, WOOD_D)
    for back in (0, 1):
        q = [P(-.73, .1, -.02 * back), P(.73, .1, -.02 * back), P(.73, 1.4, -.02 * back), P(-.73, 1.4, -.02 * back)]
        face(q, "#a8744a" if back else "#c99a68", to=(0, -.3, -1) if back else (0, .3, 1))
    cols = ("#e0574f", "#f6d98a", "#5585bd", "#f1c2b8", "#5f9a4a", WHITE, "#d9803f", "#a868b0", "#bfd9c4")
    for j in range(4):
        t = .12 + j * .32
        box(1.46, .07, .03, PLANK, 0, P(0, t, .06)[1] - .02, P(0, t, .06)[2] + .02, bevel=0)
        for i in range(8):
            if (i * 5 + j * 3) % 13 == 4:
                continue      # out on loan
            x, k, d = -.63 + i * .18, cols[(i * 4 + j * 5) % 9], .012 * ((i + j) % 3 - 1)
            h = .25 - .02 * ((i + j) % 2)
            face([P(x - .075, t, .04), P(x + .075, t, .04), P(x + .075 + d, t + h, .02), P(x - .075 + d, t + h, .02)], k, to=(0, .3, 1))
            if (i + j) % 2:      # a picture on every other cover: a plain patch
                face([P(x - .045 + d / 2, t + .09, .042), P(x + .045 + d / 2, t + .09, .042), P(x + .045 + d, t + .19, .034), P(x - .045 + d, t + .19, .034)], cols[(i + j * 2 + 5) % 9], to=(0, .3, 1))
    box(.3, .035, .24, "#5585bd", .42, .24, .56, bevel=0)
    for s in (-1, 1):
        box(.04, .24, .2, "#5585bd", .42 + s * .12, 0, .56, bevel=0)
    box(.17, .02, .22, "#e0574f", .4, .275, .56, bevel=0, ry=.4)


# -------------------------------------------------------------------------------------------------------------------- ၂၉ ဆန်ဆိုင်
@prop
def rice_bins():
    """1.9 × 1.4: three open sacks in front (to .5), two wooden bins behind on legs (.72), a tin measure and scoops standing in the rice"""
    def rice(x, y, z, r, c, h, n=8, sz=1):
        lathe([(r, y), (r * .5, y + h * .7), (0, y + h)], c, n, x, 0, z, close=False, sz=sz, angle=70)

    def scoop(x, y, z, ry, c=ALU):
        with put(x, y, z, ry=ry, rz=.7):
            lathe([(0, 0), (.055, .03), (.055, .12), (0, .1)], c, 4)
            rod((0, .1, 0), (0, .28, 0), .014, WOOD_D, 3)
    for i, (x, c, h) in enumerate(((-.62, WHITE, .16), (0, "#f0dcae", .13), (.62, "#d98a70", .15))):
        z = .3 + .04 * (i % 2)
        S = ("#e9dcc0", "#dcc9a0", "#e9dcc0")[i]
        lathe([(.21, 0), (.285, .17), (.25, .37)], S, 8, x, 0, z, close=False, angle=60, ry=i)
        lathe([(.245, .35), (.295, .4), (.235, .43)], ("#c8b48a", "#c9a86a", "#c8b48a")[i], 8, x, 0, z, close=False, angle=60, ry=i)      # the rolled mouth
        rice(x, .41, z, .24, c, h)
    scoop(.05, .5, .32, .4)
    # the bins: planks, a slope to the front, a lid folded back
    for s, c in ((-1, "#fdf6e4"), (1, "#e6c98e")):
        x = s * .46
        slab([(-.3, .14), (.3, .14), (.3, .56), (-.3, .74)], .8, PLANK, x=x, z=-.3, ry=-PI / 2)
        for k in (-1, 1):
            box(.07, .16, .5, WOOD_D, x + k * .33, 0, -.3, bevel=0)
            box(.05, .03, .62, WOOD, x + k * .39, .6, -.3, bevel=0, rx=.29)
        box(.84, .04, .05, WOOD, x, .55, -.02, bevel=0)
        face([(x - .36, .575, -.04), (x + .36, .575, -.04), (x + .36, .725, -.56), (x - .36, .725, -.56)], c, to=(0, 1, 0))
        rice(x, .645, -.32, .3, c, .12, 8, .75)
        box(.8, .5, .03, "#c08a5a", x, .72, -.66, bevel=0, rx=-.25)
        box(.8, .06, .03, "#93503a", x, .36, .012, bevel=0)
    scoop(-.4, .74, -.28, 1.2, "#8a6040")
    lathe([(.085, 0), (.085, .17), (.075, .17), (0, .1)], "#b9bec0", 7, .3, .0, .62, close=False, angle=40)      # the measure (ပြည်)


# -------------------------------------------------------------------------------------------------------------------- ၃၀ ရေမြောင်း
@prop
def drain_slab():
    """4 m along x (±2), .8 across, ends meet. It lies ON the ground, so no hole is needed: kerbs .17 high; the slab over it x −.5 … .5, its top .25.
    No water in it since T32: yangon/drains.js draws the water of the whole net (at .05)"""
    for s in (-1, 1):
        strip([(s * .4, 0), (s * .4, .17), (s * .27, .17), (s * .24, .02)][::s], -2, 2, CONC if s > 0 else CONC_D, 20)
        strip([(s * .262, .13), (s * .247, .05)][::s], -2, 2, "#6f7a5c", 20)      # the line of moss
    with put(0, .17, 0, ry=.03):
        box(1.0, .085, .86, "#d3cabd", 0, 0, 0, bevel=.015)
        for s in (-1, 1):
            tube([(s * .3 - .07, .07, 0), (s * .3 - .05, .115, 0), (s * .3 + .05, .115, 0), (s * .3 + .07, .07, 0)], .013, RUST, 3, cap=False)
    for x, z, ry in ((-1.75, .42, 0), (-.7, -.43, 2), (.8, .42, 1), (1.8, -.42, 3)):      # weeds along the edge
        for k in range(2):
            blade([(0, 0), (.05, .13), (.13, .16 - .06 * k)], .06, LEAF if k else LEAF_L, x=x, y=0, z=z, ry=ry + k * 2.2)


# ---- T32: the parts of the ward's drains (yangon/drains.js lays them end to end and draws the water). All along x, .8 across; a narrow channel is the same part squeezed in z
MOSS, SLUDGE = "#6f7a5c", "#5a5148"


@prop
def drain_run():
    """4 m of open drain (±2): the kerbs of drain_slab with their ends closed, the line of moss, one tuft in a crack; no slab, no water"""
    for s in (-1, 1):
        o = [(s * .4, 0), (s * .4, .17), (s * .27, .17), (s * .24, .02)]
        strip(o[::s], -2, 2, CONC if s > 0 else CONC_D, 20)
        strip([(s * .262, .13), (s * .247, .05)][::s], -2, 2, MOSS, 20)
        for e in (-1, 1):
            face([(e * 2, y, z) for z, y in o], CONC_D, to=(e, 0, 0))
    for k in range(2):
        blade([(0, 0), (.05, .13), (.13, .16 - .06 * k)], .06, LEAF if k else LEAF_L, x=-.7, y=0, z=-.43, ry=2 + k * 2.2)


@prop
def drain_cover():
    """one concrete slab, 1 m along x, flush: its top at .06, so nobody needs a step for it; two holes to lift it by"""
    box(.97, .06, .9, "#d3cabd", 0, 0, 0, bevel=0)
    for x in (-.3, .3):
        face([(x - .05, .062, .03), (x + .05, .062, .03), (x + .05, .062, -.03), (x - .05, .062, -.03)], INK, to=(0, 1, 0))


@prop
def drain_cover_broken():
    """the same with a corner gone, a crack, and its bit lying by"""
    slab([(-.48, -.45), (.48, -.45), (.48, .12), (.3, .2), (.2, .45), (-.48, .45)], .06, "#c9bfb2", y=.03, rx=-PI / 2)
    face([(.2, .055, -.45), (.48, .055, -.45), (.48, .055, -.1)], SLUDGE, to=(0, 1, 0))
    face([(-.48, .062, .1), (-.05, .062, .0), (.3, .062, -.2), (-.05, .062, .025)], INK, to=(0, 1, 0))
    box(.16, .05, .12, "#c9bfb2", .5, 0, -.56, bevel=0, ry=.6)


@prop
def drain_grate():
    """an iron grate for a pavement, 1 m along x: its bars lie across the flow, the top at .05"""
    I = "#5d5664"
    face([(-.5, .02, .4), (.5, .02, .4), (.5, .02, -.4), (-.5, .02, -.4)], "#2f2a38", to=(0, 1, 0))
    for s in (-1, 1):
        box(1.0, .05, .07, I, 0, 0, s * .4, bevel=0)
    for i in range(6):
        x = -.42 + i * .168
        face([(x - .035, .05, .37), (x + .035, .05, .37), (x + .035, .05, -.37), (x - .035, .05, -.37)], I, to=(0, 1, 0))


@prop
def drain_end():
    """a headwall across the channel at x 0, its mouth to +x: the culvert under a road begins or ends here"""
    box(.16, .24, 1.0, CONC, -.08, 0, 0, bevel=0)
    face([(.004, .015, .23), (.004, .16, .23), (.004, .2, .12), (.004, .2, -.12), (.004, .16, -.23), (.004, .015, -.23)], "#2f2a38", to=(1, 0, 0))


@prop
def drain_plank():
    """three boards over the drain, 1 m along x, flush like the slabs"""
    for x, z, c, ry in ((-.32, .04, PLANK, .03), (.0, -.03, WOOD, -.02), (.33, .02, PLANK, .04)):
        box(.29, .055, 1.15, c, x, 0, z, bevel=0, ry=ry)


@prop
def drain_pipe():
    """a house's waste pipe: down the wall (at z 0) and out over the kerb, its mouth at z .8, y .2"""
    tube([(0, .95, .05), (0, .27, .05), (0, .21, .13), (0, .2, .8)], .035, "#b9b4bc", 5, cap=False)
    disc(.03, "#2f2a38", 0, 5, y=.2, z=.8, rx=PI / 2)


@prop
def drain_sludge():
    """what was dug out of the drain, left beside it to dry"""
    lathe([(.46, 0), (.34, .1), (.14, .19), (0, .2)], SLUDGE, 7, sx=1.2, sz=.7, close=False, angle=50)
    lathe([(.2, 0), (.1, .1), (0, .11)], "#6b6156", 5, .5, 0, .12, close=False, angle=50)
    face([(-.2, .16, .12), (-.02, .2, .1), (-.06, .13, .24)], "#5f9fd0", True)      # a plastic bag in it
    blade([(0, 0), (.08, .06), (.2, .02)], .07, "#c9a03f", x=.16, y=.15, z=.05, ry=.6)


@prop
def drain_slipper():
    """one rubber slipper, gone on without its owner"""
    slab([(-.11, -.03), (-.05, -.045), (.06, -.05), (.12, -.02), (.12, .025), (.06, .05), (-.05, .04), (-.11, .03)], .022, "#4a83c0", y=.011, rx=-PI / 2)
    for s in (-1, 1):
        face([(.075, .022, 0), (.0, .022, s * .045), (-.02, .05, s * .03), (.05, .045, 0)], "#e8dfd0", True)


@prop
def paper_boat():
    """a folded paper boat, .36 long, it floats at y 0 (keel −.02)"""
    for s in (-1, 1):
        face([(-.18, .1, 0), (-.07, -.02, 0), (.07, -.02, 0), (.18, .1, 0), (0, .06, s * .075)], "#fbf4e6" if s > 0 else "#e9dfd6", True)
    for s in (-1, 1):
        face([(-.085, .05, s * .004), (.085, .05, s * .004), (0, .17, 0)], "#f1c2b8" if s > 0 else "#fbf4e6", to=(0, 0, s))


# -------------------------------------------------------------------------------------------------------------------- ၃၁ ပန်းချီနံရံ
@prop
def mural_wall():
    """4 × 1.6, .2 thick; painted on +z only; walls stand side by side (x ±2)"""
    Z = .092
    box(4, 1.5, .16, LIME, 0, 0, 0, bevel=0)
    box(4, .1, .22, "#d9a58c", 0, 1.5, 0, bevel=0)
    for x in (-1.92, 1.92):
        box(.16, 1.5, .2, LIME_D, x, 0, 0, bevel=0)

    def flat(pts, c, h=0):
        face([(x, y, Z + .009 * h) for x, y in pts], c, to=(0, 0, 1))

    def dot(x, y, r, c, h=1, n=8, sy=1, w=0):
        flat([(x + r * math.cos(i / n * 2 * PI + w), y + r * sy * math.sin(i / n * 2 * PI + w)) for i in range(n)], c, h)
    flat([(-1.84, .02), (1.84, .02), (1.84, .3), (1.2, .42), (.5, .3), (-.3, .4), (-1.1, .28), (-1.84, .38)], "#8cbf5e")      # a green hill line
    # the sun, with a face, its rays all different
    dot(-1.25, 1.03, .23, PADAUK, 2, 10)
    for i in range(9):
        a, l = i / 9 * 2 * PI, .4 + .05 * (i % 3)
        c, s = math.cos(a), math.sin(a)
        flat([(-1.25 + c * .26 - s * .05, 1.03 + s * .26 + c * .05), (-1.25 + c * .26 + s * .05, 1.03 + s * .26 - c * .05), (-1.25 + c * l, 1.03 + s * l)], "#f29a3a", 1)
    for s in (-1, 1):
        dot(-1.25 + s * .08, 1.08, .025, INK, 3, 5)
    flat([(-1.35, .99), (-1.3, .93), (-1.2, .93), (-1.15, .99), (-1.25, .965)], "#e0574f", 3)
    # flowers as children draw them
    for x, y, c, m in ((-.52, .82, "#e0574f", PADAUK), (.0, .62, "#d98ac0", WHITE), (1.62, .72, "#e0574f", PADAUK)):
        flat([(x - .022, .1), (x + .022, .1), (x + .015, y), (x - .015, y)], "#4f8448", 1)
        flat([(x, .3), (x + .13, .42), (x + .16, .54), (x + .03, .44)], "#4f8448", 1)
        for i in range(5):
            a = i / 5 * 2 * PI + .3
            dot(x + math.cos(a) * .105, y + math.sin(a) * .105, .075, c, 2, 6)
        dot(x, y, .065, m, 3, 6)
    # a gold pagoda, a kite, a fish that flies
    flat([(.4, .3), (1.1, .3), (1.0, .42), (.93, .44), (.88, .66), (.79, .74), (.75, 1.18), (.71, .74), (.62, .66), (.57, .44), (.5, .42)], "#eabf5c", 1)
    flat([(.35, 1.2), (.5, 1.38), (.62, 1.18), (.45, 1.0)], "#5585bd", 1)
    flat([(.45, 1.0), (.47, 1.0), (.36, .84), (.4, .7), (.37, .7), (.33, .84)], INK, 1)
    # hand prints along the top, each its own colour
    for x, y, c, t in ((-.62, 1.24, "#5585bd", .2), (-.22, 1.17, "#e0574f", -.15), (.98, 1.2, "#5f9a4a", .1), (1.38, 1.2, "#a868b0", -.2)):
        dot(x, y, .068, c, 1, 6)
        for i in range(5):
            a = PI / 2 + t + (i - 2) * .42 + (.35 if i == 4 else 0)
            l = .16 if i < 4 else .13
            u, v = math.cos(a), math.sin(a)
            flat([(x + u * .045 - v * .02, y + v * .045 + u * .02), (x + u * .045 + v * .02, y + v * .045 - u * .02), (x + u * l + v * .013, y + v * l - u * .013), (x + u * l - v * .013, y + v * l + u * .013)], c, 1)


# -------------------------------------------------------------------------------------------------------------------- ၃၂ ဝါးအတား
@prop
def bamboo_barrier():
    """3.4 × 1.5: the trestle along x (±1.5, z .3, 1.0 high), behind it on the right a heap of poles and fronds, on the left the folded tarpaulin · tint name: tarp"""
    BD = "#b8924a"
    for x in (-1.15, 1.15):      # crossed legs, lashed
        rod((x - .05, 0, .62), (x + .04, 1.15, .1), .036, BAMBOO, 5)
        rod((x + .05, 0, -.02), (x - .04, 1.15, .5), .036, BD, 5)
        ring(.07, .022, ROPE, x, .88, .28, seg=6, tseg=3)
    tube([(-1.62, .95, .3), (0, .93, .3), (1.62, .97, .3)], [.045, .042, .036], BAMBOO, 5)
    rod((-1.45, .5, .46), (1.45, .46, .46), .034, BD, 5)
    for i in range(5):      # red and white rags on the bar, so that nobody walks into it
        x = -.8 + i * .4
        sheet(lambda u, v, x=x: (x - .08 + .16 * u + .03 * v, .96 - .3 * v, .35 + .02 * math.sin(u * 6 + v * 3)), 1, 2, "#e0574f" if i % 2 == 0 else WHITE)
    # the heap
    for i, (y, z) in enumerate(((.05, -.3), (.05, -.42), (.05, -.54), (.05, -.66), (.14, -.36), (.14, -.48), (.14, -.6), (.23, -.48))):
        d = .1 * ((i * 5) % 4) / 3
        tube([(-.35 + d, y, z), (1.5 + d, y, z + .03 * (-1) ** i)], .046, (BAMBOO, BD, "#d3b06a")[i % 3], 5)
    for k in range(3):
        with put(1.35 - .1 * k, .3 + .05 * k, -.5 + .12 * k, ry=PI + .12 * (k - 1)):
            rod((0, 0, 0), (1.3, .05, 0), .018, "#8a9a4a", 3)
            for j in range(5):
                for s in (-1, 1):
                    blade([(0, 0), (.16, .03), (.36, -.1)], .1, LEAF if (j + k) % 2 else LEAF_L, x=.25 + j * .24, y=.03, z=0, ry=s * .75)
    # the tarpaulin in folds, tied
    for k in range(3):
        box(.74 - .05 * k, .085, .56 - .04 * k, "tinttarp#2f6fb0", -.98, .085 * k, -.42, bevel=0, ry=.12 + .06 * k)
        box(.76 - .05 * k, .012, .57 - .04 * k, "#6a9ad2", -.98, .085 * k + .078, -.42, bevel=0, ry=.12 + .06 * k)
    box(.05, .29, .6, ROPE, -.98, 0, -.42, bevel=0, ry=.18)


# ---------------------------------------------------------------------------------------------------------------- ၃၃ ဝါးခြံစည်းရိုး
def fence(gap):
    """3 m (x ±1.5) of woven split bamboo, 1.15 high; gap = (x0, x1, y): nothing woven there"""
    C = ("#f2d9a0", "#dcb878")
    n, m = 12, 5
    w, h = 3 / n, 1.0 / m
    y0 = .08
    for i in range(n):
        x = -1.5 + i * w
        top = .05 * ((i * 7) % 3)
        hole = gap and gap[0] < x + w / 2 < gap[1]
        for j in range(m):      # over and under: one cell upright strips standing out, the next lying back
            if hole and y0 + j * h < gap[2] - .05:
                continue
            o = (i + j) % 2
            z = .028 if o else .0
            a, b = y0 + j * h, y0 + (j + 1) * h + (top if j == m - 1 else 0)
            face([(x, a, z), (x + w, a, z + (.012 if o else 0)), (x + w, b, z + (.012 if o else 0)), (x, b, z)], C[o], to=(0, 0, 1))
        lo = gap[2] if hole else y0
        face([(x, lo, -.004), (x + w, lo, -.004), (x + w, y0 + 1.0 + top, -.004), (x, y0 + 1.0 + top, -.004)], C[i % 2], to=(0, 0, -1))
    for x in (-1.46, -.5, .5, 1.46):
        rod((x, 0, .05), (x, 1.28, .05), .042, "#8f6e3c", 3)
    for y in (.9,) if gap else (.32, .9):
        rod((-1.5, y, .07), (1.5, y, .07), .024, "#8f6e3c", 3)


@prop
def fence_bamboo():
    """3 m along x (±1.5), 1.2 high, the rails on +z"""
    fence(None)


@prop
def fence_gap():
    """the same with a hole x −.42 … .42, up to .72: a child gets through (the posts are at ±.5)"""
    fence((-.45, .45, .72))
    # broken ends round the hole, the strip somebody bent aside
    for x, y, l in ((-.36, .72, .13), (-.16, .72, .08), (.06, .72, .15), (.27, .72, .1)):
        face([(x - .06, y + .01, .034), (x + .06, y + .01, .034), (x + .02, y - l, .05)], "#d3b06a", True)
    face([(.5, .1, .06), (.5, .6, .06), (.78, .52, .3), (.74, .08, .26)], "#c9a45c", True)


# ----------------------------------------------------------------------------------------------------------------- ၃၄ ဒန်းတင်တဲ့ ကိုင်း
@prop
def swing_bough():
    """a leaning tree; origin = the ground under the place the rope is tied, which is (0, 2.3, 0): hang tyre_swing there. The trunk's foot at x −1.75, the bough's end at 1.3, 3.5 high"""
    B, BL = "#8d7566", "#a08876"
    tube([(-1.8, -.05, 0), (-1.68, .35, .0), (-1.42, 1.1, .03), (-.95, 1.85, .02), (-.35, 2.24, 0), (.35, 2.36, 0), (1.3, 2.62, -.08)], [.34, .21, .175, .16, .13, .1, .05], B, 7, cap=False)
    tube([(-1.12, 1.6, 0), (-1.3, 2.3, -.12), (-1.2, 2.95, -.2)], [.14, .1, .06], B, 5, cap=False)
    for a in (.6, 2.6, 4.4):
        tube([(-1.76 + .2 * math.cos(a), .24, .2 * math.sin(a)), (-1.8 + .5 * math.cos(a), -.03, .5 * math.sin(a))], [.1, .05], BL, 4, cap=False)
    ring(.125, .024, "#b98f5e", .0, 2.3, 0, seg=6, tseg=3, rz=PI / 2)      # the bark is worn where the rope goes round
    G = ("#6b9a55", "#7dab62", "#5c8a4c")
    for i, (x, y, z, r) in enumerate(((-1.25, 3.1, -.15, .78), (1.25, 2.78, -.1, .52))):
        ball(r, G[i], x, y, z, sy=.66, noise=.18, angle=180, ry=i)
    ball(.5, G[2], -.62, 3.0, .3, sy=.66, noise=.18, angle=180)


# T29: the old core in the kit's hand. These come last, so that everything above keeps its dice and its place in the file.
PINK_W, TEAL_W, MINT_W, RIDGE = "#f1c2b8", "#8fb5b0", "#cfe3d2", "#8f5a4a"
BOARD, BOARD_D = "#a8744a", "#8a5a38"      # the upper storeys' planks


def plank(a, b, h, d, col):
    """a board standing on the line a → b (three axes, b higher or lower), h tall, d thick across"""
    a, b = Vector(a), Vector(b)
    n = Vector((b.x - a.x, 0, b.z - a.z)).cross(Vector((0, 1, 0))).normalized() * d / 2
    bm = bmesh.new()
    up = Vector((0, h, 0))
    p = [[bm.verts.new(V(*(q + s * n + t))) for q, t in ((a, up * 0), (b, up * 0), (b, up), (a, up))] for s in (1, -1)]
    bm.faces.new(p[0])
    bm.faces.new(p[1][::-1])
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((p[0][j], p[0][i], p[1][i], p[1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return emit(bm, col, False)


def leaves(w, h, y, z, a, col, on, off=.0):
    """a pair of leaves hinged at the opening's two edges; a = (left, right): 0 flat back on the wall … PI shut; on(width) draws what is
    on the side you see (looking at +z, its foot at 0), so a leaf that is more shut than open wears it outside"""
    for s, q in zip((-1, 1), a):
        with put(s * (w / 2 + off), y, z, ry=-s * q):
            box(w / 2 + off - .008, h, .026, col, s * (w / 4 + off / 2), 0, 0, bevel=0)
            with put(s * (w / 4 + off / 2), 0, .014 if q < PI / 2 else -.014, ry=0 if q < PI / 2 else PI):
                on(w / 2 + off)


def casement(w, h, shut, a=(.5, .5), bars=0, curtain=None, frame=CREAM, louvres=4, **k):
    """window() with each shutter at its own angle (leaves()), and a curtain drawn half across"""
    with put(**k):
        window(w, h, None, None, bars, frame)
        if shut:
            leaves(w, h, 0, .04, a, shut, lambda b: clap(b * .74, h * .09, h * .91, louvres, shut, .025))
        if curtain:
            sheet(lambda u, v: (-w / 2 + .02 + w * .5 * u, h * (.98 - .9 * v), .02 + .012 * math.sin(u * 11)), 3, 1, curtain, False)


def doorway(w, h, leaf, panel, a=(.2, .2), curtain=None, frame=CREAM, **k):
    """the way in: a dark opening looking at +z, frame, threshold, two panelled leaves"""
    with put(**k):
        face([(-w / 2, 0, .012), (w / 2, 0, .012), (w / 2, h, .012), (-w / 2, h, .012)], DARK, to=(0, 0, 1))
        for s in (-1, 1):
            box(.08, h, .08, frame, s * (w / 2 + .04), 0, .03, bevel=0)
        box(w + .22, .08, .1, frame, 0, h, .035, bevel=0)
        box(w + .16, .035, .14, WOOD_D, 0, 0, .05, bevel=0)

        def on(b):
            for y, t in ((.07, .34), (.5, .42)):
                box(b * .64, h * t, .016, panel, 0, h * y, 0, bevel=0)
        leaves(w, h - .05, .04, .075, a, leaf, on, .03)
        if curtain:
            sheet(lambda u, v: (-w / 2 + .02 + w * .5 * u, h * (.97 - .68 * v), .025 + .014 * math.sin(u * 13)), 4, 1, curtain, False)


def gable_wall(hw, y0, rise, n, col, lap=.022, vent=True, **k):
    """the boarded triangle under a gable, looking at +z, a slatted vent near its top"""
    with put(**k):
        bm = bmesh.new()
        for i in range(n):
            lo, hi = i / n, (i + 1) / n
            a, b = hw * (1 - lo), hw * (1 - hi)
            v = [bm.verts.new(V(*p)) for p in ((-a, y0 + rise * lo, 0), (a, y0 + rise * lo, 0), (a, y0 + rise * lo, lap), (-a, y0 + rise * lo, lap))]
            top = [bm.verts.new(V(*p)) for p in (((b, y0 + rise * hi, 0), (-b, y0 + rise * hi, 0)) if i < n - 1 else ((0, y0 + rise, 0),))]
            bm.faces.new((v[3], v[2], *top))
            bm.faces.new((v[0], v[1], v[2], v[3]))
        emit(bm, col, False)
        if vent:
            for i in range(3):
                t = .42 + i * .13
                box(2 * hw * (1 - t) * .5, .05, .03, DARK, 0, y0 + rise * t, .02, bevel=0)


def gable_roof(R, S, ye, yr, col, fresh=(), carved=CREAM, plain=None, ridge=RIDGE, tips=True, waves=6):
    """a zinc gable, its ridge along x at z 0: R half its length, S half its span (both to the edges), ye eaves, yr ridge. fresh: newer or
    rustier sheets (side ±1, first wave (even), waves, colour, from v, to v). Edges: carved teeth of that colour, or a plain board"""
    n = round(2 * R * waves)
    n += n % 2
    st = 2 * R / n
    for s in (1, -1):
        zinc((-R * s, yr, 0), (R * s, yr, 0), (R * s, ye, s * S), (-R * s, ye, s * S), col, n)
    for s, i, m, c, v0, v1 in fresh:
        x0, x1 = -R + i * st, -R + (i + m) * st
        q = lambda x, v: (x, yr + (ye - yr) * v + .016, s * S * v)
        zinc(*((q(x0, v0), q(x1, v0), q(x1, v1), q(x0, v1)) if s > 0 else (q(x1, v0), q(x0, v0), q(x0, v1), q(x1, v1))), c, m, under=None)
    rod((-R - .02, yr + .015, 0), (R + .02, yr + .015, 0), .06, ridge, 4)
    for s in (1, -1):
        if carved:
            teeth((-R, ye - .01, s * S), (R, ye - .01, s * S), .08, round(2 * R / .19), carved, (0, 0, s), .07)
        else:
            box(2 * R, .12, .03, plain, 0, ye - .1, s * (S - .005), bevel=0)
        for z in (1, -1):
            p, q = (s * (R + .01), ye - .02, z * S), (s * (R + .01), yr - .02, 0)
            if carved:
                teeth(p, q, .06, round(S / .2), carved, (s, 0, 0), .1, two=True)
            else:
                plank((p[0] - s * .025, p[1] - .09, p[2]), (q[0] - s * .025, q[1] - .09, 0), .11, .03, plain)
        if carved and tips:
            lathe([(.04, yr - .2), (.045, yr + .08), (0, yr + .26)], carved, 4, s * (R + .01), 0, 0, close=False)


def pots_shelf(x, y, z, ry=0):
    """two drinking pots on a bracket shelf: looks at +z, .3 deep"""
    with put(x, y, z, ry=ry):
        box(.7, .035, .28, PLANK, 0, 0, .15, bevel=0)
        for s in (-1, 1):
            slab([(0, 0), (0, -.24), (.05, -.24), (.24, 0)], .035, WOOD_D, x=s * .26, ry=-PI / 2)
            small_pot(s * .17, .035, .15, .7, 7)


def tin_plant(x, y, z, r=.075, c="#e2b45a", g=(LEAF, LEAF_L), n=5):
    lathe([(r * .9, 0), (r, .15), (r * .7, .15)], c, 6, x, y, z, close=False, angle=40)
    for i in range(n):
        blade([(0, 0), (.09, .17), (.19, .18 - .1 * (i % 2))], .07, g[i % 2], x=x, y=y + .13, z=z, ry=i * 2.4)


def slippers(x, y, z, c="#c8553d"):
    for i in (0, 1):
        box(.075, .025, .18, c, x + i * .12, y, z - .02 * i, bevel=0, ry=.12 * i)


def washing(w, y, z, cloths):
    """a line across a wall that looks at +z, cloths (x, width, length, colour)"""
    rod((-w / 2, y, z), (w / 2, y, z), .012, WHITE, 3)
    for x, b, l, c in cloths:
        sheet(lambda u, v: (x + (u - .5) * b, y - l * v, z + .02 * math.sin(u * 8 + x * 5) * v), 3, 1, c)


def storeys(w, d, j, wall, up, ridge_x, F=.2, S1=1.85, T=3.05, dado=None):
    """the timber houses' body: plinth, a plastered storey, a beam, a boarded storey j further out all round, its two gables (pitch up)"""
    u, L = w / 2 + j, d / 2 + j
    box(w + .06, F, d + .06, CONC_D, 0, 0, 0, bevel=0)
    box(w, S1 - F, d, wall, 0, F, 0, bevel=0)
    if dado:
        box(w + .014, .55, d + .014, dado, 0, F, 0, bevel=0)
    box(2 * u + .06, .1, 2 * L + .06, WOOD_D, 0, S1 - .06, 0, bevel=0)
    for ry, half, out in ((0, u, L), (PI, u, L), (PI / 2, L, u), (-PI / 2, L, u)):
        with put(ry=ry):
            clap(2 * half, S1 + .04, T + .02, 6, BOARD, z=out)
            box(.1, T - S1 - .04, .1, WOOD_D, half - .03, S1 + .04, out - .02, bevel=0)
            if (out == u) == ridge_x:
                gable_wall(half, T + .02, half * up, 5, BOARD, z=out)


def hood(x, z):
    """a little zinc roof over a door in a wall that looks at +z; nothing of it under 1.9"""
    zinc((x - .58, 2.13, z + .1), (x + .58, 2.13, z + .1), (x + .58, 1.97, z + .62), (x - .58, 1.97, z + .62), RUST, 8)
    box(1.16, .06, .03, CREAM, x, 1.91, z + .61, bevel=0)
    for s in (-1, 1):
        rod((x + s * .5, 1.8, z + .02), (x + s * .5, 1.97, z + .5), .022, WOOD_D, 3)


# ------------------------------------------------------------------------------------------------------------- B2 ခြံဝင်းအိမ်
def yard_house(w, d, wall, shut, leaf, door_x, win_x, fresh, up=.6):
    """the narrow timber house of a walled compound: floor .2, storey line 1.85, eaves 3.05, the ridge along z (its long side)"""
    F, T, u, L = .2, 3.05, w / 2 + .1, d / 2 + .1
    storeys(w, d, .1, wall, up, False)
    # the door on the gate's line: a landing, a step, a little zinc hood on brackets
    x, z = door_x, d / 2
    doorway(.8, 1.5, leaf, BOARD, (.25, 1.35), "#f4e6c8", x=x, y=F, z=z)
    box(1.1, F, .36, CONC, x, 0, z + .18, bevel=0)
    box(1.1, F / 2, .26, CONC, x, 0, z + .48, bevel=0)
    hood(x, z)
    casement(.66, .8, shut, (.5, .85), 4, x=win_x, y=F + .7, z=z + .01)
    for i, s in enumerate((-1, 1)):
        casement(.66, .8, shut, ((.55, .45), (.5, 2.3))[i], 0, (None, "#f4e6c8")[1 - i], x=s * (.72 if w > 3 else .64), y=2.2, z=L + .015)
    # the long sides and the back
    for s in (-1, 1):
        for i, zz in enumerate((-1.15, 1.15)):
            if i:      # below, one by the front; the back half of the wall is for the pots
                casement(.66, .8, shut, (.5, .5) if s > 0 else (2.35, .55), 4, x=s * (w / 2 + .01), y=F + .7, z=zz, ry=s * PI / 2)
            casement(.66, .8, shut, (.6, .5) if (i + s) % 3 == 0 else (.45, .6), 0, x=s * (u + .015), y=2.06, z=zz, ry=s * PI / 2)
    casement(.66, .8, shut, (.5, .5), 4, x=-win_x * .6, y=F + .7, z=-z - .01, ry=PI)
    casement(.66, .8, shut, (.5, .6), 0, x=0, y=2.2, z=-L - .015, ry=PI)
    yr = T + .06 + u * up
    with put(ry=PI / 2):
        gable_roof(L + .3, u + .4, yr - (u + .4) * up, yr, ZINC, fresh)
    slippers(x - .42, F, z + .2)


@prop
def yard_house_pink():
    """walls 3.2 × 4.6 (solid()), floor .2, eaves at the wall 3.05; the door at x 1.0 on the gate's line · origin = set.js compound()'s hx, hz on the ground
    (y .02), ry 0: front +z, to the gate"""
    yard_house(3.2, 4.6, PINK_W, "#7ba3a0", "#7f9f94", 1.0, -.62, [(-1, 6, 6, ZINC_R, 0, 1), (1, 20, 6, "#c08068", .45, 1), (1, 4, 4, "#d3dae0", 0, 1)])
    pots_shelf(1.605, .95, -.6, PI / 2)
    tin_plant(-.62, .94, 2.37, .06)
    with put(ry=PI):
        washing(2.6, 1.72, 2.62, [(-.85, .4, .62, "#a8434a"), (-.3, .34, .4, WHITE), (.2, .42, .7, "#3f7a5a"), (.8, .34, .42, "#f2c14e")])
        for s in (-1, 1):
            rod((s * 1.3, 1.72, 2.3), (s * 1.3, 1.72, 2.62), .02, WOOD_D, 3)


@prop
def yard_house_teal():
    """walls 2.6 × 4.6 (solid()), floor .2, eaves at the wall 3.05; the door at x .72 (the gate's line is x 1.0) · origin = set.js compound()'s hx, hz on the
    ground (y .02), ry 0: front +z, to the gate"""
    yard_house(2.6, 4.6, TEAL_W, "#e2c08a", "#8a5a3a", .72, -.68, [(1, 8, 6, ZINC_R, 0, 1), (-1, 18, 8, "#c08068", 0, .55), (1, 24, 4, "#d3dae0", .5, 1)])
    pots_shelf(-1.305, .95, -.6, -PI / 2)
    tin_plant(-.68, .94, 2.37, .06, "#e0574f")


# --------------------------------------------------------------------------------------------------------------- B4 ဈေးရုံ
SHED_X = [-9.5 + 2.4 * i for i in range(8)]


def market_shed(d, skip_s, skip_n):
    """posts, beams, trusses: rows at z ±(d / 2 − .15); skip: the posts left out where people step in (SHED_X's numbers), row −z and row +z"""
    r, Y, HX = d / 2 - .15, 2.6, 9.7      # the posts' rows · their top · half the floor
    yr = 2.75 + (d / 2 + .5) * .51      # the roof's ridge: market_shed_roof()
    for s, skip in ((-1, skip_s), (1, skip_n)):
        for i, x in enumerate(SHED_X):
            if i in skip:
                continue
            box(.2, Y, .2, CONC, x, 0, s * r, bevel=0)
            box(.27, .5, .27, "#c8705a", x, 0, s * r, bevel=0)
            for q in (-1, 1):
                if x + q * .5 > -HX:
                    rod((x + q * .08, 2.2, s * r), (x + q * .46, Y + .02, s * r), .035, WOOD_D, 4)
        # the last one stands in the end of the counter (its solid(): x 8.8), the beam runs on
        box(.2, Y, .2, CONC, 8.69, 0, s * (r - .13), bevel=0)
        box(.27, .5, .27, "#c8705a", 8.69, 0, s * (r - .13), bevel=0)
        for q in (-1, 1):
            rod((8.69 + q * .08, 2.2, s * (r - .06)), (8.69 + q * .46, Y + .02, s * (r - .02)), .035, WOOD_D, 4)
        box(2 * HX + .3, .18, .16, WOOD, 0, Y, s * r, bevel=0)
    # trusses: a tie, two rafters, a king post, two struts
    for x in (-9.5, -2.3, 4.9, 8.69):
        box(.1, .12, 2 * r + .24, WOOD_D, x, Y + .18, 0, bevel=0)
        for s in (-1, 1):
            plank((x, Y + .2, s * (r + .1)), (x, yr - .2, 0), .11, .09, WOOD_D)
            rod((x, Y + .3, s * .08), (x, Y + .28 + (yr - Y - .5) * .5, s * r * .5), .035, WOOD_D, 4)
        box(.09, yr - Y - .42, .09, WOOD_D, x, Y + .28, 0, bevel=0)
    # lived in: enamel lamps over the aisle on their cord, a spring scale
    for x in (-5.9, 1.3, 6.8):
        rod((x, 2.5, 0), (x, yr - .1, 0), .01, INK, 3)
        lathe([(.17, 2.36), (.05, 2.5), (.03, 2.56)], GREEN_P, 7, x, 0, 0, close=False)
        lathe([(.16, 2.365), (.045, 2.49)], CREAM, 7, x, 0, 0, close=False)
        ball(.045, "#ffe7a3", x, 2.4, 0)
    rod((-7.4, .0 + Y, r), (-7.4, 2.3, r), .01, INK, 3)
    disc(.11, WHITE, 0, 8, x=-7.4, y=2.2, z=r + .03, rx=PI / 2)
    lathe([(.12, -.02), (.12, .02)], RED, 8, -7.4, 2.2, r, rx=PI / 2, close=False)


def market_shed_roof(d, fresh):
    """27°, eaves .5 out at 2.75 (as the old roof's, so that the ward's name board still hangs free), a ridge vent under a little roof of its own"""
    S, R0, ye = d / 2 + .5, 10.0, 2.75
    yr = ye + S * .51
    gable_roof(R0, S, ye, yr, ZINC, fresh, None, "#8f8794", ridge="#8f8794")
    # the vent: a slatted band, short posts, its own zinc
    V0, w = 6.0, .42
    for s in (-1, 1):
        y0 = yr - w * .51
        face([(-V0, y0, s * w), (V0, y0, s * w), (V0, yr + .14, s * w), (-V0, yr + .14, s * w)], DARK, to=(0, 0, s))
        face([(s * V0, y0, -w), (s * V0, y0, w), (s * V0, yr + .14, w), (s * V0, yr + .33, 0), (s * V0, yr + .14, -w)], DARK, to=(s, 0, 0))
        for y in (.0, .13, .26):
            box(2 * V0 + .06, .045, .05, "#d9cdb8", 0, y0 + y + .02, s * (w + .02), bevel=0)
        for i in range(5):
            box(.07, yr + .14 - y0, .06, "#d9cdb8", -V0 + i * V0 / 2, y0, s * (w + .02), bevel=0)
    n = 74
    for s in (-1, 1):
        P, Q = V0 + .25, w + .2
        zinc((-P * s, yr + .36, 0), (P * s, yr + .36, 0), (P * s, yr + .36 - Q * .4, s * Q), (-P * s, yr + .36 - Q * .4, s * Q), "#c3cad1", n)
    rod((-P, yr + .37, 0), (P, yr + .37, 0), .05, "#8f8794", 4)


@prop
def market_shed_a():
    """the north market shed's posts, beams and trusses, 19.4 × 3.0 · origin = the floor's middle (set.js block sheds: X .2, z 20.3) on the ground (y .02), ry 0;
    +z is the side with the ward's name board. Its roof is market_shed_a_roof, put down at the same place with model() (it fades)"""
    market_shed(3.0, (1,), (1,))


@prop
def market_shed_b():
    """the south market shed's posts, beams and trusses, 19.4 × 3.2 · origin = the floor's middle (set.js block sheds: X .2, z 27.2) on the ground (y .02), ry 0. Its roof: market_shed_b_roof"""
    market_shed(3.2, (3, 4), ())


@prop
def market_shed_a_roof():
    """origin and turn as market_shed_a; eaves 2.75, ridge 3.77, the vent's top 4.17"""
    market_shed_roof(3.0, [(1, 10, 8, ZINC_R, 0, 1), (1, 52, 12, "#c08068", .4, 1), (1, 88, 6, "#d3dae0", 0, 1), (-1, 24, 10, ZINC_R, .3, 1), (-1, 74, 8, "#c08068", 0, 1)])


@prop
def market_shed_b_roof():
    """origin and turn as market_shed_b; eaves 2.75, ridge 3.82, the vent's top 4.22"""
    market_shed_roof(3.2, [(1, 26, 10, "#c08068", 0, 1), (1, 70, 8, ZINC_R, .35, 1), (1, 104, 6, "#d3dae0", 0, 1), (-1, 12, 8, ZINC_R, 0, 1), (-1, 60, 12, "#c08068", .4, 1), (-1, 96, 6, "#d3dae0", 0, .6)])


# --------------------------------------------------------------------------------------------------------------- B8 မူလတန်းကျောင်း
SCHOOL_G, SCHOOL_R = "#4f8f5a", "#c8553d"


def school(doors, windows, ajar, posts):
    """the classroom block, 9.0 × 2.4 (solid()), one storey, shut for the holiday; the front slope runs on over a .9 m veranda"""
    W2, D2, F, yr, k = 4.5, 1.2, .08, 2.95, .47      # half the block · its floor · the ridge · the roof's pitch (25°)
    top = lambda z: yr - .05 - abs(z) * k
    # white over school green; the front wall runs up to the slope, the ends to the ridge
    box(2 * W2, top(D2), 2 * D2, WHITE, 0, 0, 0, bevel=0)
    box(2 * W2 + .03, .72, 2 * D2 + .03, SCHOOL_G, 0, 0, 0, bevel=0)
    box(2 * W2 + .06, .05, 2 * D2 + .06, "#3f7349", 0, .72, 0, bevel=0)
    for s in (-1, 1):
        slab([(-D2, top(D2)), (D2, top(D2)), (0, top(0))], .06, WHITE, x=s * (W2 - .03), ry=-PI / 2)
        for i in range(4):
            box(.03, .05, .9 - i * .2, "#3f7349", s * (W2 + .01), top(D2) + .1 + i * .1, 0, bevel=0)
    # the veranda: a low floor, slim posts, a beam 1.9 above the ground
    box(2 * W2 + .1, F, .86, CONC, 0, 0, D2 + .41, bevel=0)
    zp = D2 + .72
    for x in posts:
        box(.09, 1.92, .09, WHITE, x, 0, zp, bevel=0)
        box(.12, .5, .12, SCHOOL_G, x, 0, zp, bevel=0)
    box(2 * W2 + .2, .075, .08, "#3f7349", 0, 1.9, zp, bevel=0)
    # doors shut, a hasp and a padlock
    for x in doors:
        doorway(1.0, 1.6, "#6b4a32", WOOD, (PI, PI), None, "#d9cdb8", x=x, y=F, z=D2)
        box(.2, .035, .03, STEEL_D, x, F + .86, D2 + .115, bevel=0)
        box(.075, .085, .04, PADAUK, x, F + .76, D2 + .12, bevel=0)
    # six windows in green louvres, shut; one was left ajar
    for i, x in enumerate(windows):
        casement(.7, .8, SCHOOL_G, (2.35, PI) if i == ajar else (PI, PI), 0, None, "#d9cdb8", 6, x=x, y=.84, z=D2 + .01)
    for x in (-3.3, -1.1, 1.1, 3.3):
        casement(.7, .8, SCHOOL_G, (PI, PI), 0, None, "#d9cdb8", 6, x=x, y=.98, z=-D2 - .01, ry=PI)
    for s in (-1, 1):
        casement(.7, .8, SCHOOL_G, (PI, PI), 0, None, "#d9cdb8", 6, x=s * (W2 + .01), y=.98, z=0, ry=s * PI / 2)
    # the roof: painted zinc, one slope longer than the other, plain boards along its edges
    R0, Z1, Z0 = 4.8, D2 + .87, -D2 - .4
    y = lambda z: yr - abs(z) * k
    n = 58
    zinc((-R0, yr, 0), (R0, yr, 0), (R0, y(Z1), Z1), (-R0, y(Z1), Z1), SCHOOL_R, n)
    zinc((R0, yr, 0), (-R0, yr, 0), (-R0, y(Z0), Z0), (R0, y(Z0), Z0), SCHOOL_R, n)
    st = 2 * R0 / n
    for i, m, c, s, v0, v1 in ((8, 6, "#d97a62", 1, 0, 1), (40, 8, "#b0483a", 1, .45, 1), (20, 8, "#b0483a", -1, 0, 1), (46, 6, "#d97a62", -1, .3, 1)):
        a, b, Z = -R0 + i * st, -R0 + (i + m) * st, Z1 if s > 0 else Z0
        a, b = (a, b) if s > 0 else (b, a)
        zinc((a, y(Z * v0) + .016, Z * v0), (b, y(Z * v0) + .016, Z * v0), (b, y(Z * v1) + .016, Z * v1), (a, y(Z * v1) + .016, Z * v1), c, m, under=None)
    rod((-R0 - .02, yr + .015, 0), (R0 + .02, yr + .015, 0), .06, "#8f3a2c", 4)
    for Z in (Z1, Z0):
        box(2 * R0, .095, .03, WHITE, 0, y(Z) - .075, Z - (.005 if Z > 0 else -.005), bevel=0)
        for s in (-1, 1):
            plank((s * (R0 - .015), y(Z) - .075, Z), (s * (R0 - .015), yr - .09, 0), .095, .03, WHITE)
    # the name's bare board stands on the veranda's edge, on three short irons: seen from the yard and from above, nothing of it under 1.9
    box(6.52, .5, .035, "#3f7349", 0, 1.93, Z1 + .035, bevel=0)
    for x in (-2.6, 0, 2.6):
        rod((x, 2.32, Z1 + .02), (x, y(Z1 - .42) + .02, Z1 - .42), .018, STEEL_D, 4)
    # a brass bell on the end post: the school's day hangs on it
    lathe([(.09, 1.6), (.075, 1.68), (.045, 1.76), (0, 1.79)], PADAUK, 8, posts[0] + .3, 0, zp, close=False)
    rod((posts[0] + .3, 1.78, zp), (posts[0] + .3, 1.92, zp), .012, INK, 3)


@prop
def school_block():
    """9.0 × 2.4 (solid()) + a .9 veranda along +z, one door in the middle · origin = the block's middle (set.js block school: cx, bz) on the ground (y .02),
    ry 0: front +z, to the yard. The name board's plane (6.4 × .42) goes on the bare board on the veranda's edge: its middle y 2.18, z 2.13"""
    school((0,), (-3.75, -2.5, -1.25, 1.25, 2.5, 3.75), 1, [-4.45 + i * 8.9 / 7 for i in range(8)])


@prop
def school_block_3():
    """school_block with a door to each of its three classrooms, to compare; same origin and turn"""
    school((-3, 0, 3), (-4.0, -2.0, -1.0, 1.0, 2.0, 4.0), 1, (-4.45, -3.72, -2.28, -.74, .74, 2.28, 3.72, 4.45))


# --------------------------------------------------------------------------------------------------------------- B5 ဘုန်းကြီးကျောင်း
OCHRE, TEAK, TEAK_D, KRED = GOLD, "#a8744a", "#7a5038", "#9a4a3a"


def arch(w, h, rise, col=DARK, frame=LIME, n=6, **k):
    """an arched opening looking at +z: w wide, h to its spring, a moulding round it"""
    with put(**k):
        c = [(-w / 2 * math.cos(i / n * PI), h + rise * math.sin(i / n * PI)) for i in range(n + 1)]
        face([(-w / 2, 0, .012), (w / 2, 0, .012)] + [(x, y, .012) for x, y in c[::-1]], col, to=(0, 0, 1))
        o = [(-w / 2 - .09, 0)] + [((w / 2 + .09) / (w / 2) * x, h + (rise + .09) / rise * (y - h)) for x, y in c] + [(w / 2 + .09, 0)]
        q = [(-w / 2, 0)] + c + [(w / 2, 0)]
        bm = bmesh.new()
        rows = [[bm.verts.new(V(x, y, z)) for x, y in p] for p, z in ((o, 0), (o, .06), (q, .06), (q, .012))]
        for a, b in zip(rows, rows[1:]):
            for i in range(len(a) - 1):
                bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
        bm.normal_update()
        if rows[1][0].link_faces and sum(f.normal.dot(V(0, 0, 1)) for f in bm.faces) < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        emit(bm, frame, True, 30)


@prop
def kyaung():
    """6.2 × 4.0 below, .1 more all round above (solid()); floor .42, storey line 2.1, eaves at the wall 3.3, ridge 4.57, the finial's top 5.32; the steps z 2.05 … 3.05
    · origin = its middle (set.js block monastery: 21.2, 18.6) on the ground (y .02), ry 0: front +z"""
    X, Z, F, S1, T = 3.1, 2.0, .42, 2.1, 3.3
    SH = "#8fb5b0"
    box(2 * X + .14, F, 2 * Z + .14, CONC, 0, 0, 0, bevel=0)
    box(2 * X + .2, .07, 2 * Z + .2, "#c8705a", 0, F - .07, 0, bevel=0)
    box(2 * X, S1 - F, 2 * Z, CREAM, 0, F, 0, bevel=0)
    for x in (-X, X):
        for z in (-Z, Z):
            box(.26, S1 - F, .26, LIME, x * .985, F, z * .98, bevel=0)
    # the front: the door at the head of the steps, two arched windows on either side
    arch(1.1, 1.3, .26, y=F, z=Z)
    with put(0, F, Z):
        leaves(1.1, 1.3, .02, .07, (1.3, 1.3), "#8a4a36", lambda b: (box(b * .66, .5, .016, OCHRE, 0, .1, 0, bevel=0), box(b * .66, .5, .016, OCHRE, 0, .72, 0, bevel=0)), .03)
    for x in (-2.5, -1.35, 1.35, 2.5):
        arch(.62, .66, .19, y=F + .7, x=x, z=Z)
        box(.8, .06, .12, "#c8705a", x, F + .64, Z + .05, bevel=0)
        with put(x, F + .7, Z):
            leaves(.62, .66, .02, .07, (.75, .75), SH, lambda b: clap(b * .74, .06, .58, 4, SH, .025))
    for i in range(3):
        box(1.6 - .1 * i, .14, 1.0 - .3 * i, CONC if i % 2 else "#d9cdb8", 0, .14 * i, Z + .05 + (1.0 - .3 * i) / 2, bevel=0)
    for s in (-1, 1):      # the steps' cheeks, a lotus bud on each
        box(.16, .5, .9, LIME, s * .9, 0, Z + .5, bevel=0)
        lathe([(.05, .5), (.09, .58), (.06, .68), (0, .78)], OCHRE, 6, s * .9, 0, Z + .85, close=False)
    # sides and back, below: plain barred windows
    for x in (-2.1, 0, 2.1):
        casement(.66, .8, SH, (.5, .5) if x else (2.4, .5), 4, frame=LIME, x=x, y=F + .7, z=-Z - .01, ry=PI)
    for s in (-1, 1):
        casement(.66, .8, SH, (.5, .5), 4, frame=LIME, x=s * (X + .01), y=F + .7, z=0, ry=s * PI / 2)
    # the teak storey on its beam
    U, L = X + .1, Z + .1
    box(2 * U + .08, .13, 2 * L + .08, TEAK_D, 0, S1 - .06, 0, bevel=0)
    teeth((-U - .04, S1 - .05, L + .05), (U + .04, S1 - .05, L + .05), .07, 34, OCHRE, (0, 0, 1), .03)
    for ry, half, out in ((0, U, L), (PI, U, L), (PI / 2, L, U), (-PI / 2, L, U)):
        with put(ry=ry):
            clap(2 * half, S1 + .07, T, 6, TEAK, z=out)
            box(.12, T - S1 - .07, .12, TEAK_D, half - .04, S1 + .07, out - .03, bevel=0)
    up = math.tan(math.radians(30))
    for s in (-1, 1):
        gable_wall(L, T, L * up, 5, TEAK, x=s * U, ry=s * PI / 2)
    for i, x in enumerate((-2.5, -1.35, 0, 1.35, 2.5)):
        casement(.66, .8, "#c8705a", ((.95, .95), (.95, .95), (.6, .6), (.95, 2.6), (.95, .95))[i], 0, "#e2a13f" if i == 2 else None, OCHRE, x=x, y=S1 + .26, z=L + .015)
    for x in (-2.1, 0, 2.1):
        casement(.66, .8, "#c8705a", (.6, .6) if x < 1 else (.6, 2.6), 0, None, OCHRE, x=x, y=S1 + .26, z=-L - .015, ry=PI)
    for s in (-1, 1):
        for z in (-.95, .95):
            casement(.66, .8, "#c8705a", (.6, .6), 0, None, OCHRE, x=s * (U + .015), y=S1 + .26, z=z, ry=s * PI / 2)
    # the plain gable, properly made: carved boards in ochre, flame ends, the one small tiered finial
    yr = T + .06 + L * up
    gable_roof(U + .3, L + .4, yr - (L + .4) * up, yr, KRED, [(1, 6, 6, "#b06a55", 0, 1), (-1, 26, 8, "#b06a55", .35, 1)], OCHRE, ridge=GOLD_D)
    for w, y0 in ((.8, yr - .16), (.56, yr + .04), (.36, yr + .2)):
        box(w * .66, .16, w * .66, LIME, 0, y0, 0, bevel=0)
        loft(rect(1, 1), [(w / 2, y0 + .12), (w / 2 * .5, y0 + .27)], KRED, cap=False)
        loft(rect(1, 1), [(w / 2, y0 + .08), (w / 2, y0 + .125)], OCHRE, cap=False)
    lathe([(.09, yr + .4), (.1, yr + .44), (.035, yr + .54), (.05, yr + .57), (0, yr + .75)], GOLD, 7, 0, 0, 0, close=False)


@prop
def kyaung_gate_roof():
    """the little roof on the kyaung's gate: 2.9 long, .76 up to its middle bud · origin = the top of the gate's lintel (set.js: 15, 2.5, 18.8), ridge along x, front +z:
    turn it ry −PI / 2, so that the front looks at the street (−x)"""
    box(2.6, .1, .5, LIME_D, 0, 0, 0, bevel=0)
    gable_roof(1.45, .46, .1, .42, KRED, (), OCHRE, ridge=GOLD_D, tips=False)
    for s in (-1, 1):
        slab([(-.3, .1), (.3, .1), (0, .36)], .04, LIME, x=s * 1.28, ry=-PI / 2)
    for x, h in ((-1.45, .24), (0, .36), (1.45, .24)):
        lathe([(.05, .4), (.065, .46), (0, .4 + h)], GOLD, 5, x, 0, 0, close=False)


# -------------------------------------------------------------------------------------------------------- B3 ထူးထူးတို့အိမ် · B1 မောင်မောင့်အိမ်
def deck(w, z0, z1, y, n=5):
    """a porch floor of planks laid along x, its top at y"""
    box(w - .06, y - .05, z1 - z0 - .06, WOOD_D, 0, 0, (z0 + z1) / 2, bevel=0)
    for k in range(n):
        b = (z1 - z0) / n
        box(w, .05, b - .012, (PLANK, "#9c6a42")[k % 2], 0, y - .05, z0 + (k + .5) * b, bevel=0)


@prop
def htoo_house():
    """walls 4.6 × 3.2, the porch z 1.6 … 2.5 and its step to 2.83 as before; floor and porch .2, eaves at the wall 3.05, ridge 4.01; the door at x −.9
    · origin = set.js block school: X 29.4, Z 31.8, on the ground (y .02), ry 0: front +z. The upper wall's +x face is x 2.4 as before and is bare round z .4:
    the ladder leans there"""
    w, d, F, T, up, SH = 4.6, 3.2, .2, 3.05, .53, "#e8d9b4"
    u, L = w / 2 + .1, d / 2 + .1
    storeys(w, d, .1, MINT_W, up, True)
    deck(w, 1.6, 2.5, F)
    box(.8, .12, .35, WOOD, -.9, 0, 2.65, bevel=0)
    doorway(.8, 1.5, "#6f9a78", "#5c8466", (.25, 1.2), "#f1c2b8", x=-.9, y=F, z=d / 2)
    hood(-.9, d / 2)
    for i, x in enumerate((.5, 1.65)):
        casement(.66, .8, SH, ((.9, .9), (.9, 2.35))[i], 4, x=x, y=F + .7, z=d / 2 + .01)
    for i, x in enumerate((-1.5, 0, 1.5)):
        casement(.66, .8, SH, ((.5, .6), (2.7, .5), (.6, .5))[i], 0, (None, None, "#f1c2b8")[i], x=x, y=2.16, z=L + .015)
        casement(.66, .8, SH, ((.5, .5), (.6, .5), (.5, 2.7))[i], 0, x=x, y=2.12, z=-L - .015, ry=PI)
    for x in (-1.2, 1.2):
        casement(.66, .8, SH, (.5, .5), 4, x=x, y=F + .7, z=-d / 2 - .01, ry=PI)
    casement(.66, .8, SH, (.6, .6), 4, x=w / 2 + .01, y=F + .7, z=-.85, ry=PI / 2)
    casement(.66, .8, SH, (.6, .6), 0, x=u + .015, y=2.12, z=-.85, ry=PI / 2)
    casement(.66, .8, SH, (.5, .5), 4, x=-w / 2 - .01, y=F + .7, z=0, ry=-PI / 2)
    casement(.66, .8, SH, (.5, 2.3), 0, x=-u - .015, y=2.12, z=0, ry=-PI / 2)
    yr = T + .06 + L * up
    gable_roof(u + .3, L + .4, yr - (L + .4) * up, yr, ZINC, [(1, 6, 8, ZINC_R, 0, 1), (1, 24, 6, "#d3dae0", 0, 1), (-1, 10, 10, "#c08068", .4, 1)])
    # by the door: a water pot, a plant, slippers, a mat rolled up
    small_pot(-1.98, F, 1.82, .85, 8)
    tin_plant(2.1, F, 1.8, .09, "#e0574f", (LEAF_D, LEAF), 6)
    slippers(-.62, F, 1.95, "#5585bd")
    rod((.9, F + .06, 1.72), (1.7, F + .06, 1.72), .06, "#e0a09a", 6)


@prop
def home_house():
    """အမှတ် ၁၂: walls 5.2 × 3.2, the upper storey .15 further out, the porch z 1.6 … 2.5 with its step to 2.85; the porch .2, its beam 2.0, eaves at the wall 3.05,
    ridge 3.96; the door at x −1.2 · origin = set.js HOME on the ground (y .02), ry 0: front +z. The bare board on the porch's edge (.96 × .34, middle
    x −1.2 y 2.11, face z 2.79) is for the house number's plane. The porch bench's seat: .5 at (1.4, 1.95)"""
    w, d, F, T, up, SB, ST = 5.2, 3.2, .2, 3.05, .488, "#6f9fc8", "#d9b98f"
    u, L, RU = w / 2 + .15, d / 2 + .15, "#a4584a"
    storeys(w, d, .15, CREAM, up, True, dado=TEAL_W)
    deck(w, 1.6, 2.5, F)
    box(1.2, .11, .4, WOOD, -1.2, 0, 2.65, bevel=0)
    # the story's door: two leaves back on the wall, a curtain
    doorway(.84, 1.45, "#7f9f94", "#66857b", (.2, .25), "#f1c2b8", x=-1.2, y=F, z=d / 2)
    for i, x in enumerate((.5, 1.85)):
        casement(.66, .8, SB, ((.7, .7), (.7, 2.35))[i], 4, (None, CREAM)[i], x=x, y=F + .7, z=d / 2 + .01)
    for i, x in enumerate((-1.7, 0, 1.7)):
        casement(.66, .72, ST, ((.5, .5), (.6, 2.75), (.5, .5))[i], 0, (None, None, "#f1c2b8")[i], x=x, y=2.28, z=L + .015)
        casement(.66, .8, ST, ((.5, 2.7), (.5, .5), (.5, .6))[i], 0, louvres=3, x=x, y=2.12, z=-L - .015, ry=PI)
    for x in (-1.2, 1.2):
        casement(.66, .8, SB, (.5, .5), 3, louvres=3, x=x, y=F + .7, z=-d / 2 - .01, ry=PI)
    for s in (-1, 1):
        casement(.66, .8, SB, (.5, .5), 3, louvres=3, x=s * (w / 2 + .01), y=F + .7, z=0, ry=s * PI / 2)
        casement(.66, .8, ST, (.5, .6), 0, louvres=3, x=s * (u + .015), y=2.12, z=0, ry=s * PI / 2)
    # the porch: four posts, brackets, a beam, zinc with two newer sheets, a carved edge
    for x in (-2.5, -.45, 1.02, 2.5):
        box(.1, 2.0 - F, .1, WOOD, x, F, 2.42, bevel=0)
        for s in (-1, 1):
            if abs(x + s * .2) < 2.55:
                slab([(0, 0), (0, -.1), (s * .1, -.055), (s * .26, 0)][::s], .035, CREAM, x=x + s * .05, y=2.0, z=2.42)
    box(w + .1, .08, .09, WOOD, 0, 2.0, 2.42, bevel=0)
    P = u + .15
    y = lambda z: 2.3 - (z - 1.76) * .2
    zinc((-P, y(1.76), 1.76), (P, y(1.76), 1.76), (P, y(2.76), 2.76), (-P, y(2.76), 2.76), "#b86f5a", 34)
    st = 2 * P / 34
    zinc((-P + 20 * st, y(1.76) + .015, 1.76), (-P + 26 * st, y(1.76) + .015, 1.76), (-P + 26 * st, y(2.76) + .015, 2.765), (-P + 20 * st, y(2.76) + .015, 2.765), ZINC, 6, under=None)
    teeth((-P, y(2.76) - .005, 2.765), (P, y(2.76) - .005, 2.765), .06, 30, CREAM, (0, 0, 1), .06)
    box(.96, .34, .03, WOOD, -1.2, 1.94, 2.775, bevel=0)
    # the roof
    yr = T + .06 + L * up
    gable_roof(u + .3, L + .4, yr - (L + .4) * up, yr, RU, [(1, 8, 6, ZINC, 0, 1), (1, 26, 6, "#c08068", .4, 1), (-1, 20, 8, "#c08068", 0, 1)])
    # the porch bench, a worn mat, slippers, a plant
    box(1.4, .05, .4, PLANK, 1.4, .45, 1.95, bevel=0)
    for s in (-1, 1):
        box(.06, .25, .34, WOOD_D, 1.4 + s * .6, F, 1.95, bevel=0)
    box(1.1, .012, .42, "#b98a5a", -1.2, F, 2.05, bevel=0)
    slippers(-.72, F, 2.2)
    tin_plant(.02, F, 1.8, .09)


# ------------------------------------------------------------------------------------------------------------------- B6 ဆိုက်ကားဂိတ်
@prop
def trike_stand():
    """posts at x ±1.5, z ±.9 (solid()), beams 2.3, eaves 2.41, ridge 3.09 · origin = set.js DRAWN.STAND on the ground (y .02), ry 0: front +z. The name's plane goes on the
    bare board under the front beam: 1.84 × .42, its middle y 2.08, face z .925"""
    k, yr, S, R0 = .52, 3.09, 1.3, 1.8
    for x in (-1.5, 1.5):
        for z in (-.9, .9):
            box(.12, 2.3, .12, WOOD, x, 0, z, bevel=0)
            box(.24, .1, .24, CONC_D, x, 0, z, bevel=0)
            rod((x, 1.92, z), (x - math.copysign(.36, x), 2.32, z), .03, WOOD_D, 4)
        box(.1, .12, 1.96, WOOD_D, x, 2.42, 0, bevel=0)
        box(.08, yr - 2.62, .08, WOOD_D, x, 2.54, 0, bevel=0)
        for s in (-1, 1):
            plank((x, 2.46, s * .98), (x, yr - .16, 0), .09, .07, WOOD_D)
    for z in (-.9, .9):
        box(3.3, .12, .1, WOOD, 0, 2.3, z, bevel=0)
    gable_roof(R0, S, yr - S * k, yr, ZINC, [(1, 4, 6, ZINC_R, 0, 1), (-1, 12, 6, "#c08068", .3, 1)], None, WOOD, ridge="#8f8794")
    box(1.9, .44, .03, "#2f6f8f", 0, 1.86, .905, bevel=0)
    # on the back beam: a spare inner tube
    ring(.18, .03, INK, .9, 2.11, -.83, seg=11, tseg=3, rx=PI / 2)


# ---------------------------------------------------------------------------------------------------------------- B7 လက်ဖက်ရည်ဆိုင်
@prop
def tea_hall():
    """7.4 × 5.6, walls and columns to 2.76, eaves .5 out at 2.62, ridge 4.2 · origin = set.js block tea: cx 6.1, cz 33 on the ground (y .02), turned ry PI: here the
    front +z is the market's side (three −z) and −x is the street's (three +x); the walls are at −z and +x, the kitchen's door in the +x one at z −.6.
    Bare boards for the names, middles y 2.6 (.62 tall) and 2.07 (.3 tall): market z 3.37, lane z −3.37 (7.2 and 6.8 long), street x −3.78 (4.8 and 4.6)"""
    W2, D2, H, WALL, G, COL = 3.7, 2.8, 2.6, "#f3ead8", "#7fae9a", "#e9e1d2"
    box(2 * W2 - .3, .08, 2 * D2 - .1, "#9a948c", 0, 0, 0, bevel=0)
    box(2 * W2, H, .2, WALL, 0, 0, -D2 + .1, bevel=0)
    box(.2, H, 2 * D2, WALL, W2 - .1, 0, 0, bevel=0)
    box(2 * W2 + .02, 1.0, .23, G, 0, 0, -D2 + .1, bevel=0)
    box(.23, 1.0, 2 * D2 + .02, G, W2 - .1, 0, 0, bevel=0)
    # columns: a green foot, a cap; the plate they carry
    for x, z in ((3.59, 2.69), (1.2, 2.69), (-1.2, 2.69), (-3.59, 2.69), (-3.59, 0), (-3.59, -2.69)):
        box(.22, H, .22, COL, x, 0, z, bevel=0)
        box(.25, 1.0, .25, G, x, 0, z, bevel=0)
        box(.32, .09, .32, COL, x, H - .09, z, bevel=0)
    for s in (-1, 1):
        box(2 * W2 + .1, .16, .2, WOOD, 0, H, s * (D2 - .1), bevel=0)
        box(.2, .16, 2 * D2 - .3, WOOD, s * (W2 - .1), H, 0, bevel=0)
    # the dim inside beyond the front tables: shelves of tins and jars, a clock
    box(5.73, H - .08, .06, DARK, .635, .08, 1.3, bevel=0)
    box(.06, H - .08, 4.0, DARK, -2.2, .08, -.75, bevel=0)
    C = ("#e2b45a", "#c8553d", "#f4e6c8", "#5585bd", "#8fb5b0")
    for y in (1.35, 1.72):
        box(3.0, .035, .2, PLANK, 1.7, y, 1.43, bevel=0)
        for i in range(8):
            if (i + int(y * 10)) % 5:
                box(.17, .2 + .05 * (i % 2), .14, C[(i * 2 + int(y * 10)) % 5], .4 + i * .37, y + .035, 1.43, bevel=0)
    disc(.17, WHITE, 0, 9, x=-.75, y=1.7, z=1.345, rx=PI / 2)
    rod((-.75, 1.7, 1.355), (-.75, 1.82, 1.355), .012, INK, 3)
    rod((-.75, 1.7, 1.355), (-.67, 1.67, 1.355), .012, INK, 3)
    # the walled sides: windows, and the way to the kitchen yard
    for i, x in enumerate((-2.75, -.95, .95, 2.75)):
        casement(.66, .8, G, ((.5, .5), (.5, 2.35), (.5, .5), (.6, .5))[i], 4, frame=LIME, x=x, y=1.05, z=-D2 - .015, ry=PI)
    for z in (1.6, -2.0):
        casement(.66, .8, G, (.55, .55), 4, frame=LIME, x=W2 + .015, y=1.05, z=z, ry=PI / 2)
    doorway(.84, 1.6, "#6f9a78", "#5c8466", (.2, .2), "#e2b45a", frame=LIME, x=W2 + .01, y=.08, z=-.6, ry=PI / 2)
    # the roof on its rafters, plastered gables with a slatted vent
    k, S, R0 = .478, D2 + .5, W2 + .3
    yr = 2.86 + D2 * k
    for s in (-1, 1):
        for i in range(9):
            x = -R0 + .25 + i * (2 * R0 - .5) / 8
            rod((x, yr - (D2 - .5) * k - .09, s * (D2 - .5)), (x, yr - (S - .05) * k - .09, s * (S - .05)), .035, WOOD_D, 3)
        slab([(-D2, H + .16), (D2, H + .16), (0, yr - .06)], .08, WALL, x=s * (W2 - .06), ry=-PI / 2)
        for i in range(4):
            box(.04, .06, 1.5 - i * .3, DARK, s * (W2 - .01), 3.25 + i * .14, 0, bevel=0)
    gable_roof(R0, S, yr - S * k, yr, "#a4584a", [(1, 8, 8, "#c08068", 0, 1), (1, 34, 6, ZINC, .4, 1), (-1, 14, 6, ZINC, 0, 1), (-1, 30, 10, "#c08068", .35, 1)], None, WOOD)
    # the names' boards: over the eaves on the long sides, on the gable by the street
    for s in (-1, 1):
        box(7.3, .7, .04, SCHOOL_R, 0, 2.25, s * (S + .045), bevel=0)
        box(6.9, .35, .04, WHITE, 0, 1.9, s * (S + .045), bevel=0)
        for x in (-3.2, 0, 3.2):      # the irons that hold them
            rod((x, 2.85, s * (S + .02)), (x, 3.0, s * (S - .55)), .015, INK, 3)
    box(.04, .7, 4.9, SCHOOL_R, -W2 - .055, 2.25, 0, bevel=0)
    box(.04, .35, 4.7, WHITE, -W2 - .055, 1.9, 0, bevel=0)


# ---------------------------------------------------------------------------------------------------------------------- the file
def slim(path):
    """a third of the file was its table of contents (three buffer views, two names and long numbers for every mesh): one view for all
    positions, one for normals, one for indices; the numbers in them are not touched"""
    import json
    import struct
    d = open(path, "rb").read()
    n = struct.unpack("<I", d[12:16])[0]
    j, blob = json.loads(d[20:20 + n]), d[28 + n:]
    parts, views = {34962: {8: bytearray(), 4: bytearray()}, 34963: {0: bytearray()}}, []
    order = [(34962, 8), (34962, 4), (34963, 0)]
    for a in j["accessors"]:
        v = j["bufferViews"][a["bufferView"]]
        k = (v["target"], v.get("byteStride", 0))
        b = parts[k[0]][k[1]]
        a["bufferView"], off = order.index(k), len(b)
        if off:
            a["byteOffset"] = off
        b += blob[v["byteOffset"]:v["byteOffset"] + v["byteLength"]]
        if k[1] == 0 and a["componentType"] != 5123:
            raise SystemExit("a mesh with more than 65,535 points")
    out = bytearray()
    for t, s in order:
        b = parts[t][s]
        views.append(dict(buffer=0, byteOffset=len(out), byteLength=len(b), target=t, **({"byteStride": s} if s else {})))
        out += b
        out += b"\0" * (-len(out) % 4)
    for m in j["meshes"]:
        m.pop("name", None)
    for o in j["nodes"]:
        if "mesh" in o:
            o.pop("name", None)
            o["scale"] = [float("%.7g" % c) for c in o["scale"]]
    for m in j["materials"]:
        q = m["pbrMetallicRoughness"]
        q["baseColorFactor"] = [round(c, 6) for c in q["baseColorFactor"]]
        q["roughnessFactor"] = round(q.get("roughnessFactor", 1), 3)
    j.update(bufferViews=views, buffers=[dict(byteLength=len(out))])
    js = json.dumps(j, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(out), 0x004E4942) + out)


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
    parts.update({n: [c for m in n.split("+") for c in parts[m]] for n in names if "+" in n})      # a frame with its roof on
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
            r.stamp_note_text = "%d  %s  %s" % (list(D.PROPS).index(n.split("+")[0]) + 1, n, "front" if side > 0 else "back")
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
    k1 = [n for n in names if n in K1]      # the second batch begins on a sheet of its own (sheet-5)
    runs = [r[i:i + per] for r in (k1, [n for n in names if n not in K1]) for i in range(0, len(r), per)]
    first = 0 if k1 else 4
    for s, run in enumerate(runs):
        rows = [np.concatenate(cells[2 * names.index(n):2 * names.index(n) + 2], 1) for n in run]
        a = np.concatenate(rows[::-1], 0)
        im = bpy.data.images.new("sheet", a.shape[1], a.shape[0])
        im.pixels.foreach_set(a.ravel())
        r.image_settings.file_format, r.image_settings.quality = "JPEG", 88
        im.filepath_raw, im.file_format = os.path.join(folder, "%s.jpg" % run[0].split("+")[0] if per == 1 else "sheet-%d.jpg" % (first + s + 1)), "JPEG"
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
        sheets(folder, argv[argv.index("--only") + 1].split(",") if "--only" in argv else list(tris), 1 if "--each" in argv else 3)
    else:
        assert not over, over
        os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0      # no .blend1 beside it
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "props_town.blend"), compress=True)
        out = os.path.join(HERE, "town.glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_animations=False, export_texcoords=False, export_normals=True)
        D.squeeze(out)
        slim(out)
        print("WROTE", os.path.getsize(out) // 1024, "KB")
