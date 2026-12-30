"""ကစားစရာ ပစ္စည်းများ (docs/plans/T31-play.md) → art/play.glb + art/src/props_play.blend

Run:   blender -b -P art/props_play.py [-- --preview DIR [--only a,b]]

What the kid can ride, and the train. The helpers are props_town.py's and props_day1.py's (neither is changed, their files are not written);
three.js axes, 1 unit = 1 m, front = +z, vehicles face +x. props.js loads the three files into one table: names must not repeat.
Budgets as the game draws them: a ride 300, a coach 1,200.
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import props_town as T  # noqa: E402
from props_town import CONC, CONC_D, DARK, STEEL_D, STEEL_G, ZINC, D, disc, face, rod, slab  # noqa: E402
from props_day1 import CREAM, PADAUK, PI, PLANK, RED, WHITE, WOOD, WOOD_D, box, lathe, prop, put, ring, tube  # noqa: E402

D.PROPS.clear()      # only this file's parts from here on
BUDGET = {"train_loco": 1200, "train_coach": 1200}      # everything else: 300
BODY, BODY_D, ROOF = "#a8483c", "#7d3a34", "#8d8a86"      # dull red under cream, a sooty roof


# ------------------------------------------------------------------------------------------------------------------- ၁ ကျောင်းဒန်း
@prop
def swing_frame():
    """town.glb's swing_set without its two seats: the bar's middle 2.05, seats hang at x ±.55 · tint name: frame"""
    P = "tintframe#e0574f"
    for s in (-1, 1):
        for z in (-1, 1):
            tube([(s * 1.35, 0, z * .72), (s * 1.18, 2.05, 0)], .042, P if s * z > 0 else PADAUK, 5, cap=False)
            box(.16, .05, .16, CONC_D, s * 1.35, 0, z * .72, bevel=0)
        rod((s * 1.29, .75, -.46), (s * 1.29, .75, .46), .028, WHITE, 4)
    tube([(-1.3, 2.06, 0), (1.3, 2.06, 0)], .048, "#5585bd", 6)
    for x in (-.55, .55):
        disc(.32, "#cfae84", .012, 8, x=x, sz=.7)      # earth worn by feet


@prop
def swing_seat():
    """origin = the bar (y 0), so it swings; the seat's top at −1.555"""
    for s in (-1, 1):
        ring(.05, .014, STEEL_D, s * .2, .0, 0, seg=5, tseg=3, rz=PI / 2)
        for k in range(2):
            box(.016 if k else .03, .75, .03 if k else .016, "#7d7686", s * .2, -.8 - .75 * k, 0, bevel=0)
        box(.05, .012, .23, "#e0574f", s * .2, -1.553, 0, bevel=0)
    box(.54, .045, .22, PLANK, 0, -1.6, 0, bevel=0)


# --------------------------------------------------------------------------------------------------------------- ၂ ခုန်တန်း (seesaw)
@prop
def seesaw_base():
    """the axle's middle at .56, along z; the plank goes along x"""
    for s in (-1, 1):
        for x in (-1, 1):
            tube([(x * .3, 0, s * .24), (x * .02, .6, s * .2)], .045, WOOD, 5, cap=False)
        box(.72, .06, .12, WOOD_D, 0, 0, s * .24, bevel=0)
    tube([(0, .56, -.3), (0, .56, .3)], .034, STEEL_D, 6)
    for s in (-1, 1):      # the ground worn where feet push off, half a tyre to land on
        disc(.3, "#cfae84", .013, 8, x=s * 1.32, sz=.8)


@prop
def seesaw_plank():
    """origin = the axle; seats at x ±1.3, their top at .06; tint name: seat"""
    box(3.0, .05, .24, PLANK, 0, .0, 0, bevel=0)
    box(.3, .05, .2, WOOD_D, 0, -.05, 0, bevel=0)
    for s in (-1, 1):
        box(.32, .012, .26, "tintseat#4f83c4", s * 1.3, .05, 0, bevel=0)
        tube([(s * .98, .04, -.1), (s * .96, .3, -.1), (s * .96, .3, .1), (s * .98, .04, .1)], .018, STEEL_G, 4, cap=False)
        tube([(s * .96, .3, -.13), (s * .96, .3, .13)], .026, RED, 5)


# --------------------------------------------------------------------------------------------------------------- ၃ မြို့ပတ်ရထား
W2, FL = 1.02, .72      # half a coach's width · its floor


def wheels(xs, r=.27):
    for x in xs:
        for s in (-1, 1):
            lathe([(0, .07), (r * .6, .03), (r, .03), (r, -.05)], STEEL_D, 8, x, r, s * .62, rx=s * PI / 2, close=False, angle=40)
        rod((x, r, -.6), (x, r, .6), .04, DARK, 3)


def arched(x0, x1, y, h, col, w=W2 + .05, n=5):
    """a rounded roof along x"""
    p = [(-w + 2 * w * i / n, y + h * math.sin(PI * i / n) ** .7) for i in range(n + 1)]
    for (z0, a), (z1, b) in zip(p, p[1:]):
        face([(x0, a, z0), (x1, a, z0), (x1, b, z1), (x0, b, z1)], col, to=(0, 1, (z0 + z1) * .4))
        face([(x0, a - .03, z0), (x1, a - .03, z0), (x1, b - .03, z1), (x0, b - .03, z1)], CREAM, to=(0, -1, 0))
    for x, s in ((x0, -1), (x1, 1)):
        face([(x, a, z) for z, a in p], CREAM, to=(s, 0, 0))


@prop
def train_coach():
    """6.6 long, 2.04 wide, 2.62 high; floor .72; a door in either side at x ±2.45 (z ±1.02, 1.0 wide), open windows between"""
    L = 3.2
    box(2 * L, .1, 2 * W2, DARK, 0, FL - .1, 0, bevel=0)
    box(2 * L - .5, .16, .5, STEEL_D, 0, FL - .26, 0, bevel=0)
    for z in (-1, 1):
        # red below, cream above, the posts between the windows; the doors are holes
        box(3.9, .62, .05, BODY, 0, FL, z * W2, bevel=0)
        box(3.9, .07, .07, CREAM, 0, FL + .62, z * W2, bevel=0)
        for k in range(6):
            box(.12, .62, .05, CREAM, -1.89 + k * .756, FL + .69, z * W2, bevel=0)
        for k in range(5):      # one bar across each window
            rod((-1.83 + k * .756, FL + .95, z * W2), (-1.19 + k * .756, FL + .95, z * W2), .012, STEEL_G, 3)
        box(2 * L, .26, .06, CREAM, 0, FL + 1.31, z * W2, bevel=0)
        for s in (-1, 1):
            box(.25, 1.33, .05, BODY, s * (L - .125), FL, z * W2, bevel=0)
            rod((s * 1.99, FL + .1, z * (W2 + .06)), (s * 1.99, FL + 1.15, z * (W2 + .06)), .016, STEEL_G, 3)
            rod((s * 2.92, FL + .1, z * (W2 + .06)), (s * 2.92, FL + 1.15, z * (W2 + .06)), .016, STEEL_G, 3)
            box(.86, .04, .24, STEEL_D, s * 2.45, FL - .24, z * (W2 + .06), bevel=0)      # the step
        # the long bench down each side
        box(3.7, .06, .36, PLANK, 0, FL + .38, z * .8, bevel=0)
        box(3.6, .38, .05, WOOD_D, 0, FL, z * .66, bevel=0)
    for s in (-1, 1):
        for z in (-1, 1):
            box(.05, 1.55, .72, BODY, s * L, FL, z * .66, bevel=0)
        box(.05, .3, .62, CREAM, s * L, FL + 1.27, 0, bevel=0)
        box(.22, .1, .16, STEEL_D, s * (L + .1), FL - .2, 0, bevel=0)
    arched(-L - .06, L + .06, FL + 1.55, .3, ROOF)
    for x in (-1.9, 0, 1.9):
        box(.34, .1, .3, STEEL_G, x, FL + 1.82, 0, bevel=0)
    for x in (-.8, .8):      # the straps standing people hold
        rod((x - .7, FL + 1.42, 0), (x + .7, FL + 1.42, 0), .014, STEEL_G, 3)
    for s in (-1, 1):
        box(1.35, .16, .1, DARK, s * 2.2, .3, .74, bevel=0)
        box(1.35, .16, .1, DARK, s * 2.2, .3, -.74, bevel=0)
        wheels((s * 2.2 - .42, s * 2.2 + .42))


@prop
def train_loco():
    """5.4 long, faces +x: a cab at the front, a hood with its grilles behind, a headlamp, a blank board"""
    L = 2.7
    box(2 * L, .18, 2 * W2, DARK, 0, FL - .18, 0, bevel=0)
    # the hood behind, lower and narrower, a walkway with a rail along it
    box(3.3, 1.12, 1.44, BODY, -.98, FL, 0, bevel=.06)
    box(3.31, .16, 1.46, CREAM, -.98, FL + .72, 0, bevel=0)
    for z in (-1, 1):
        for k in range(5):
            box(.46, .4, .03, BODY_D, -2.25 + k * .62, FL + .2, z * .73, bevel=0)
        rod((-2.6, FL + .62, z * .98), (.62, FL + .62, z * .98), .016, WHITE, 3)
        for k in range(4):
            rod((-2.55 + k * 1.04, FL, z * .98), (-2.55 + k * 1.04, FL + .62, z * .98), .014, WHITE, 3)
    for x in (-1.9, -1.1):
        lathe([(.3, 0), (.3, .07), (.24, .1), (0, .1)], STEEL_D, 9, x, FL + 1.12, 0, angle=40)
    box(.26, .22, .2, DARK, -.2, FL + 1.12, 0, bevel=0)      # the exhaust
    # the cab: red below, cream round the windows
    x0, x1 = .72, 2.55
    m, w = (x0 + x1) / 2, x1 - x0
    box(w, .78, 2 * W2 - .06, BODY, m, FL, 0, bevel=0)
    box(w + .02, .1, 2 * W2 - .04, PADAUK, m, FL + .56, 0, bevel=0)
    for x in (x0 + .06, x1 - .06):
        for z in (-.93, .93, 0) if x > 1 else (-.93, .93):
            box(.12, .62, .12, CREAM, x, FL + .78, z, bevel=0)
    for z in (-.93, .93):
        box(.1, .62, .1, CREAM, m, FL + .78, z, bevel=0)
    box(w - .14, .3, 1.7, DARK, m, FL + .78, 0, bevel=0)      # the desk's dark behind the glass
    box(w, .16, 2 * W2 - .06, CREAM, m, FL + 1.4, 0, bevel=0)
    arched(x0 - .1, x1 + .14, FL + 1.55, .24, ROOF)
    for z in (-1, 1):
        lathe([(.0, .05), (.1, .05), (.12, 0)], WHITE, 8, x1 + .01, FL + .42, z * .62, rz=-PI / 2, close=False, angle=40)
        lathe([(.0, .1), (.055, .1), (.06, 0)], RED, 6, x1 + .01, FL + .42, z * .86, rz=-PI / 2, close=False, angle=40)
        lathe([(.12, 0), (.12, .16), (.07, .17), (.07, 0)], STEEL_D, 7, L, FL - .1, z * .6, rz=-PI / 2, close=False, angle=40)
    lathe([(0, .08), (.14, .08), (.16, 0)], WHITE, 9, x1 + .02, FL + 1.78 - .3, 0, rz=-PI / 2, close=False, angle=40)
    box(.03, .22, .8, DARK, x1 + .02, FL + .08, 0, bevel=0)
    slab([(-.95, .12), (.95, .12), (.7, .5), (-.7, .5)], .05, PADAUK, x=L - .03, ry=PI / 2)      # the cowcatcher's yellow plate
    for k in range(3):
        slab([(-.62 + k * .5, .14), (-.44 + k * .5, .14), (-.28 + k * .5, .48), (-.46 + k * .5, .48)], .06, DARK, x=L - .028, ry=PI / 2)
    for s in (-1, 1):
        for z in (-.76, .76):
            box(1.45, .16, .1, DARK, s * 1.7, .3, z, bevel=0)
        wheels((s * 1.7 - .46, s * 1.7 + .46), .28)
    box(.9, .3, 1.5, STEEL_D, 0, .24, 0, bevel=0)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris, over = D.build_all(), []
    for n, t in tris.items():
        lim = BUDGET.get(n, 300)
        over += [n] if T.drawn(n) > lim else []
        print("TRIS %-14s %5d in the file, %5d drawn of %d%s · %d colours" % (n, t, T.drawn(n), lim, "  OVER" if n in over else "", len(bpy.data.objects[n].children)))
    if "--preview" in argv:
        folder = os.path.abspath(argv[argv.index("--preview") + 1])
        os.makedirs(folder, exist_ok=True)
        T.sheets(folder, argv[argv.index("--only") + 1].split(",") if "--only" in argv else list(tris))
    else:
        assert not over, over
        os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "props_play.blend"), compress=True)
        out = os.path.join(HERE, "play.glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_animations=False, export_texcoords=False, export_normals=True)
        D.squeeze(out)
        T.slim(out)
        print("WROTE", os.path.getsize(out) // 1024, "KB")
