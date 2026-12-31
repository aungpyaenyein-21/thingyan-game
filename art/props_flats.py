"""တိုက်ခန်းနဲ့ ဆိုင်တန်း အစိတ်အပိုင်းများ (docs/plans/T37-flats.md) → art/flats.glb + art/src/props_flats.blend

Run:   blender -b -P art/props_flats.py [-- --preview DIR [--only a,b] [--each]]

The parts yangon/set.js puts a Yangon block of flats and a shop-house together from. The helpers are props_town.py's and props_day1.py's (neither is
changed, their files are not written); three.js axes, 1 unit = 1 m, front = +z. props.js loads the files into one table: names must not repeat.

One bay is 2.6 wide (the game stretches a shop's along x). A storey's part: x 0 = the bay's middle, y 0 = its floor, z 0 = the frame's front; the loggia goes
back to z −.9 (a shop's room to −1.6), the slab lies under it (y −.18 … 0). Storeys: the ground one 2.2, the upper ones 2.0 (1.82 clear), the rail .8.
Material names: "tintwall / tintframe / tintshut / tintrail …" the game's colours · "window" glows in the evening (world.js) · "hit_hard" / "hit_soft": a box
round what the bucket of mission 1 can touch (T38). props.js keeps those out of what is drawn: hits(name).
Budgets as the game draws them, without the hit boxes: a storey's part 260, clutter 150.
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import props_town as T  # noqa: E402
from props_town import CONC, CONC_D, DARK, STEEL_D, STEEL_G, ZINC, D, blade, clap, disc, face, leaves, rod, zinc  # noqa: E402
from props_day1 import CLAY, CREAM, INK, LEAF, LEAF_L, PADAUK, PI, RED, WHITE, WOOD, WOOD_D, box, lathe, prop, put, sheet, tube  # noqa: E402

D.PROPS.clear()      # only this file's parts from here on
BUDGET = {"stair_ground": 300, "bay_shutters": 300, "shop_shelves": 300, "front_curly": 260}      # everything else: 260 a bay's part, 150 clutter
CLUTTER = ("wash_pole", "awning_zinc", "aircon", "dish", "downpipe", "rail_pots", "shop_counter")
B, H, CL, DEEP, ROOM, G = 1.3, 2.0, 1.82, .9, 1.6, 2.02      # half a bay · a storey · its clear height · the loggia · the shop's room · the ground storey's clear height
P = .09      # half a pillar
WALL, FRAME, SHUT, RAIL = "tintwall#f4e6c8", "tintframe#fbf4e6", "tintshut#5f9f9a", "tintrail#3f5f58"
GLOW = "window#5b6c9a"
SHADE, STAIN, FLOOR = "#cbbfb4", "tintstain#ddd0ba", "#b9a694"      # a slab's underside · the light stain under a slab's edge · a balcony's floor
BLUE, BLUE_D = "#3f7fc0", "#326aa6"


def wall(x0, y0, x1, y1, z, col):
    """an upright rectangle looking at +z"""
    return face([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], col, to=(0, 0, 1))


def flat(x0, z0, x1, z1, y, col, up=1):
    return face([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], col, to=(0, up, 0))


def side(x, y0, y1, z0, z1, col, to):
    return face([(x, y0, z0), (x, y0, z1), (x, y1, z1), (x, y1, z0)], col, to=(to, 0, 0))


def hit(kind, x0, y0, z0, x1, y1, z1):
    box(x1 - x0, y1 - y0, z1 - z0, "hit_%s#%s" % (kind, "e0302f" if kind == "hard" else "3fd3e0"), (x0 + x1) / 2, y0, (z0 + z1) / 2, bevel=0)


def slab(deep=DEEP):
    """the storey's floor: top, underside, its edge in front with a little of the rain's stain"""
    flat(-B, -deep, B, 0, 0, FLOOR)
    flat(-B, -deep, B, 0, -.18, SHADE, -1)
    box(2 * B, .18, .06, FRAME, 0, -.18, .01, bevel=0)


def stains(*l):
    """under a slab's edge: narrow streaks on the wall z"""
    for x, y, z, w, h in l:
        face([(x - w / 2, y, z), (x + w / 2, y, z), (x + w * .34, y - h * .7, z), (x + w * .05, y - h, z), (x - w * .2, y - h * .5, z)], STAIN, to=(0, 0, 1))


def pillars(h, deep, col=WALL):
    """half a pillar on either side, the walls between the bays, what is behind"""
    for s in (-1, 1):
        wall(min(s * B, s * (B - P)), 0, max(s * B, s * (B - P)), h, 0, FRAME)
        side(s * (B - P), 0, h, -deep, 0, col, -s)


def strip(a, b, w, z, col):
    """a flat bar from a to b (x, y) looking at +z: 2 triangles"""
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy) or 1
    px, py = -dy / n * w / 2, dx / n * w / 2
    face([(a[0] + px, a[1] + py, z), (b[0] + px, b[1] + py, z), (b[0] - px, b[1] - py, z), (a[0] - px, a[1] - py, z)], col, to=(0, 0, 1))


def ribbon(pts, w, z, col):
    for a, b in zip(pts, pts[1:]):
        strip(a, b, w, z, col)


def lattice(x0, y0, x1, y1, z, n, col, w=.022):
    """bars crossing in diamonds inside a rectangle"""
    W, HH = x1 - x0, y1 - y0
    st = W / n
    for s in (1, -1):
        k = -math.ceil(HH / st)
        while k < n + math.ceil(HH / st):
            # the line x = x0 + k·st + t, y = y0 + t (or mirrored), cut to the rectangle
            t0, t1 = max(0, -k * st), min(HH, W - k * st)
            if t1 - t0 > .03:
                a, b = (k * st + t0, y0 + t0), (k * st + t1, y0 + t1)
                strip((x0 + a[0] if s > 0 else x1 - a[0], a[1]), (x0 + b[0] if s > 0 else x1 - b[0], b[1]), w, z, col)
            k += 1


def jamb(w, h, d, col, x, y, z, upright):
    """a bar on a wall, its back and its two ends left out: 6 triangles"""
    x0, x1, z0, z1 = x - w / 2, x + w / 2, z - d / 2, z + d / 2
    wall(x0, y, x1, y + h, z1, col)
    if upright:
        side(x0, y, y + h, z0, z1, col, -1)
        side(x1, y, y + h, z0, z1, col, 1)
    else:
        flat(x0, z0, x1, z1, y, col, -1)
        flat(x0, z0, x1, z1, y + h, col, 1)


def opening(x, y, w, h, z, col=DARK, sill=True):
    """a hole in the wall z: dark (or a window that glows), a frame round it"""
    wall(x - w / 2, y, x + w / 2, y + h, z + .008, col)
    for s in (-1, 1):
        jamb(.06, h, .06, FRAME, x + s * (w / 2 + .03), y, z + .03, True)
    jamb(w + .12, .06, .07, FRAME, x, y + h, z + .035, False)
    if sill:
        jamb(w + .18, .05, .12, FRAME, x, y - .05, z + .06, False)


# ----------------------------------------------------------------------------------------------------------------- the storeys' bays
@prop
def bay_door():
    """a loggia with a diamond-grille door and a small window · tint names: wall, frame, shut"""
    slab()
    pillars(CL, DEEP)
    Z = -DEEP
    wall(-B + P, 0, B - P, CL, Z, WALL)
    opening(-.48, .02, .84, 1.58, Z, sill=False)
    lattice(-.88, .06, -.08, 1.58, Z + .05, 4, SHUT)
    for x in (-.88, -.48, -.08):
        strip((x, .04), (x, 1.6), .035, Z + .055, SHUT)
    strip((-.9, .82), (-.06, .82), .05, Z + .056, SHUT)
    opening(.62, .72, .62, .78, Z, GLOW)
    strip((.62, .72), (.62, 1.5), .035, Z + .03, FRAME)
    strip((.31, 1.18), (.93, 1.18), .03, Z + .03, FRAME)
    stains((-1.0, CL, Z + .004, .16, .5), (.98, CL, Z + .004, .12, .34))


@prop
def bay_shutters():
    """a loggia with a pair of louvred doors and a shuttered window · tint names: wall, frame, shut"""
    slab()
    pillars(CL, DEEP)
    Z = -DEEP
    wall(-B + P, 0, B - P, CL, Z, WALL)
    opening(.42, .02, .8, 1.58, Z, sill=False)
    with put(.42, 0, Z):
        leaves(.8, 1.5, .04, .05, (.25, PI - .5), SHUT, lambda b: clap(b * .74, .1, 1.4, 6, SHUT, .022))
    opening(-.66, .72, .5, .78, Z, GLOW)
    with put(-.66, .72, Z):
        leaves(.5, .78, 0, .06, (.35, .6), SHUT, lambda b: clap(b * .74, .07, .71, 4, SHUT, .022))
    stains((-.2, CL, Z + .004, .14, .42), (1.04, CL, Z + .004, .14, .55))


# ----------------------------------------------------------------------------------------------------------------- the balcony fronts
def bars(y0, y1, n, r=.011):
    for i in range(n):
        x = -B + P + (i + 1) * 2 * (B - P) / (n + 1)
        rod((x, y0, -.03), (x, y1, -.03), r, RAIL, 3)


@prop
def front_plain():
    """a plain rail, its top .8 · tint name: rail"""
    box(2 * (B - P), .05, .06, RAIL, 0, .75, -.03, bevel=0)
    box(2 * (B - P), .035, .035, RAIL, 0, .08, -.03, bevel=0)
    bars(.1, .76, 13)


@prop
def front_curly():
    """a rail of bars with scrolls between them, its top .8 · tint name: rail"""
    box(2 * (B - P), .05, .06, RAIL, 0, .75, -.03, bevel=0)
    for y in (.08, .56):
        box(2 * (B - P), .03, .03, RAIL, 0, y, -.03, bevel=0)
    n = 6
    st = 2 * (B - P) / n
    for i in range(n + 1):
        x = -B + P + i * st
        if 0 < i < n:
            rod((x, .1, -.03), (x, .76, -.03), .012, RAIL, 3)
        if i == n:
            break
        m = x + st / 2
        # a scroll: an S whose two ends roll in, every other one mirrored
        q = 1 if i % 2 else -1
        c = [(.0, .055), (.05, .03), (.045, -.03), (-.015, -.045), (-.085, .0), (-.08, .07), (-.02, .115), (.06, .09)]      # from the curl's heart outwards, round (m, .43)
        S = [(m + q * x, .425 + y) for x, y in c] + [(m - q * x, .235 - y) for x, y in reversed(c)]
        S[7:9] = [(m + q * .03, .33)]
        ribbon(S, .022, -.02, RAIL)
        face([(m, .62, -.02), (m + .045, .665, -.02), (m, .71, -.02), (m - .045, .665, -.02)], RAIL, to=(0, 0, 1))


@prop
def front_cage():
    """a grille from floor to slab, flush with the frame, diamonds over its middle · tint name: rail"""
    for y in (.03, .78, 1.28, CL - .05):
        box(2 * (B - P), .035, .035, RAIL, 0, y, -.03, bevel=0)
    bars(.05, CL - .03, 12, .0105)
    lattice(-B + P, .815, B - P, 1.28, -.012, 7, RAIL, .018)
    for s in (-1, 1):
        box(.05, CL, .05, RAIL, s * (B - P - .025), 0, -.03, bevel=0)
        hit("hard", s * (B - P - .025) - .025, 0, -.055, s * (B - P - .025) + .025, CL, -.005)


# ----------------------------------------------------------------------------------------------------------------- the stair, the ground
@prop
def stair_storey():
    """the open stair's landing: a breast wall with slots, the flight going up behind it · tint names: wall, frame"""
    slab()
    pillars(CL, DEEP, SHADE)
    Z = -DEEP
    wall(-B + P, 0, B - P, CL, Z, "#a5969c")
    box(2 * (B - P), .72, .07, WALL, 0, 0, -.04, bevel=0)
    box(2 * (B - P), .05, .12, FRAME, 0, .72, -.03, bevel=0)
    for i in range(7):
        x = -.96 + i * .32
        wall(x - .07, .16, x + .07, .56, .003, "#8b7c86")
    # the flight: a sloping slab with its steps' edges, from the left at the floor to the right at the next one
    with put(0, 0, -.62):
        a, b = (-.95, .0), (1.05, CL)
        face([(a[0], a[1], .2), (b[0], b[1], .2), (b[0], b[1] - .2, .2), (a[0] + .2, a[1], .2)], CONC, to=(0, 0, 1))
        face([(a[0] + .2, a[1], .2), (b[0], b[1] - .2, .2), (b[0], b[1] - .2, -.28), (a[0] + .2, a[1], -.28)], CONC_D, to=(.6, -1, 0))
        for i in range(9):
            t = (i + .5) / 9
            x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            face([(x - .11, y - .1, .2), (x + .11, y + .1, .2), (x - .11, y + .1, .2)], CONC, to=(0, 0, 1))
        strip((a[0] - .05, a[1] + .62), (b[0] - .55, b[1] - .02), .035, .21, STEEL_D)
        for t in (.12, .36, .6):
            x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            strip((x, y + .06), (x, y + .68), .025, .208, STEEL_D)


@prop
def stair_ground():
    """the way in to the stair, open to the street; over it a bare plate for the block's name (1.0 × .26 at y 1.72, z .03) · tint names: wall, frame"""
    W2, HH = .72, 1.62
    for s in (-1, 1):
        wall(min(s * B, s * W2), 0, max(s * B, s * W2), G, 0, WALL)
        side(s * W2, 0, HH, -DEEP, 0, SHADE, -s)
        box(.09, HH, .05, FRAME, s * (W2 + .045), 0, .02, bevel=0)
    wall(-W2, HH, W2, G, 0, WALL)
    flat(-W2, -DEEP, W2, 0, HH, SHADE, -1)
    box(2 * W2 + .24, .07, .16, FRAME, 0, HH, .06, bevel=0)
    box(1.06, .3, .03, FRAME, 0, 1.7, .015, bevel=0)
    wall(-W2, 0, W2, HH, -DEEP, "#8b7c86")
    for i in range(6):      # the steps going up into the dark
        y, z = i * .19, -.12 - i * .13
        wall(-W2, y, W2, y + .19, z, CONC)
        flat(-W2, z - .13, W2, z, y + .19, "#ddd4c8")
    strip((-W2 + .06, .8), (-W2 + .5, 1.6), .03, -.5, STEEL_D)
    # the letter boxes, the meters
    for i in range(3):
        for j in range(2):
            box(.14, .17, .05, ("#6f9a78", "#b9bec0", "#c8553d")[(i + j) % 3], .9 + i * .15 - .05, .95 + j * .19, .025, bevel=0)
    for i in range(2):
        box(.17, .22, .08, "#b9bec0", -.95 - i * .2, 1.2, .04, bevel=0)
        disc(.055, WHITE, 0, 6, x=-.95 - i * .2, y=1.33, z=.083, rx=PI / 2)
    tube([(-.95, 1.42, .03), (-.95, 1.75, .03), (-1.2, G, .03)], .014, INK, 3, cap=False)
    stains((-1.1, G, .004, .16, .4), (1.08, G, .004, .14, .5))


@prop
def flat_ground():
    """a ground-floor flat: a diamond-grille door on a step, a barred window · tint names: wall, frame, shut, dado"""
    wall(-B, 0, B, G, 0, WALL)
    wall(-B, 0, -.98, .5, .006, "tintdado#8fb5b0")
    wall(-.02, 0, B, .5, .006, "tintdado#8fb5b0")
    for s in (-1, 1):
        box(P, G, .05, FRAME, s * (B - P / 2), 0, .005, bevel=0)
    opening(-.5, .06, .84, 1.6, .0, sill=False)
    lattice(-.9, .1, -.1, 1.64, .05, 4, SHUT)
    for x in (-.9, -.5, -.1):
        strip((x, .08), (x, 1.66), .035, .055, SHUT)
    box(1.1, .07, .32, CONC, -.5, 0, .17, bevel=0)
    opening(.62, .8, .8, .74, .0, GLOW)
    for i in range(6):
        strip((.29 + i * .132, .8), (.29 + i * .132, 1.54), .022, .05, STEEL_D)
    strip((.22, 1.17), (1.02, 1.17), .025, .06, STEEL_D)
    box(.17, .22, .08, "#b9bec0", .06, 1.3, .04, bevel=0)
    disc(.055, WHITE, 0, 6, x=.06, y=1.43, z=.083, rx=PI / 2)
    stains((.02, G, .004, .18, .34), (1.12, G, .004, .12, .5))


@prop
def shop_ground():
    """a shop's room 1.6 deep, open in front (1.76 high), its floor the pavement's; over it a bare sign band (2.5 × .44 at y 2.06, z .11) and the shutter's box · tint names: wall, frame, band"""
    pillars(G, ROOM)
    wall(-B + P, 0, B - P, G, -ROOM, WALL)
    wall(-B + P, 0, B - P, .62, -ROOM + .006, "tintdado#8fb5b0")
    for s in (-1, 1):
        side(s * (B - P - .006), 0, .62, -ROOM, -.02, "tintdado#8fb5b0", -s)
    flat(-B, -ROOM, B, 0, G, SHADE, -1)
    box(2 * B, .5, .09, "tintband#c8553d", 0, 1.81, .06, bevel=0)
    for y in (1.79, 2.3):
        box(2 * B, .035, .12, FRAME, 0, y, .06, bevel=0)
    box(2 * (B - P), .17, .16, ZINC, 0, 1.76, -.1, bevel=0)
    for s in (-1, 1):
        box(.04, 1.78, .05, STEEL_G, s * (B - P - .02), 0, -.03, bevel=0)
    # a way through to the back, a curtain in it, a lamp's tube on the ceiling
    wall(.55, 0, 1.12, 1.56, -ROOM + .012, DARK)
    sheet(lambda u, v: (.57 + .53 * u, 1.54 - 1.1 * v, -ROOM + .03 + .015 * math.sin(u * 14)), 4, 1, "tintcurtain#d9803f", False)
    box(1.1, .04, .06, WHITE, -.1, 1.96, -.8, bevel=0)


@prop
def parapet():
    """the roof's edge over a bay: the slab that closes the top loggia, a low wall with a coping, .42 high · tint names: wall, frame"""
    flat(-B, -DEEP, B, 0, -.18, SHADE, -1)
    box(2 * B, .18, .08, FRAME, 0, -.18, .02, bevel=0)
    box(2 * B, .36, .1, WALL, 0, 0, -.06, bevel=0)
    box(2 * B, .06, .18, FRAME, 0, .36, -.05, bevel=0)
    stains((-.7, 0, -.005, .2, -.26), (.4, 0, -.005, .14, -.2))


# ------------------------------------------------------------------------------------------------------------------------- the clutter
@prop
def wash_pole():
    """a bamboo pole on two brackets before the rail, four things drying on it: x ±.68, y .3 … 1.0, z .02 … .22 · tint names: longyi, shirt"""
    rod((-.68, .97, .14), (.68, .97, .14), .018, "#c9a45c", 5)
    for s in (-1, 1):
        rod((s * .6, .78, -.02), (s * .6, .97, .15), .012, STEEL_D, 3)
    for x, w, h, c in ((-.44, .34, .62, "tintlongyi#7a3f52"), (-.08, .24, .4, WHITE), (.2, .22, .36, "tintshirt#2f6fb0"), (.47, .26, .54, "#e2b45a")):
        sheet(lambda u, v: (x + (u - .5) * w, .98 - h * v, .14 + .025 * math.sin(u * 7 + x * 9) * v), 3, 1, c)
        if c.startswith("tintlongyi"):
            for k in (.3, .62):
                sheet(lambda u, v: (x + (u - .5) * w, .98 - h * (k + .07 * v), 0.152 + .025 * math.sin(u * 7 + x * 9) * (k + .07 * v)), 3, 1, "#e9c9a8", False)
    hit("soft", -.61, .36, .1, .6, .98, .18)


@prop
def awning_zinc():
    """a blue corrugated sheet under the slab above: 1.3 wide, from the slab's edge (y 1.8) out and down to y 1.56, z .52"""
    zinc((-.65, 1.8, .04), (.65, 1.8, .04), (.65, 1.56, .52), (-.65, 1.56, .52), BLUE, 14, .016, under=BLUE_D)
    for s in (-1, 1):
        rod((s * .56, 1.42, .0), (s * .56, 1.6, .44), .012, STEEL_D, 3)
    hit("hard", -.65, 1.545, .04, .65, 1.815, .53)


@prop
def aircon():
    """the outside unit on two brackets: .62 × .42 × .26, its back on z 0, its foot at y 0"""
    box(.62, .42, .24, "#e9e6ea", 0, 0, .14, bevel=0)
    disc(.155, "#8f8794", 0, 9, x=-.1, y=.21, z=.263, rx=PI / 2)
    disc(.05, "#e9e6ea", 0, 5, x=-.1, y=.21, z=.267, rx=PI / 2)
    for k in range(3):
        strip((.12, .12 + k * .09), (.27, .12 + k * .09), .025, .262, "#b9bec0")
    for s in (-1, 1):
        box(.03, .03, .27, STEEL_D, s * .22, -.03, .135, bevel=0)
    tube([(.31, .1, .12), (.36, .04, .08), (.36, .3, .0)], .016, CREAM, 3, cap=False)
    hit("hard", -.31, -.02, .0, .31, .42, .265)


@prop
def dish():
    """a blue satellite dish on an arm: its foot at (0, 0, 0) on a wall or a rail, its middle at (0, .34, .26), r .3"""
    tube([(0, 0, 0), (0, .02, .12), (0, .26, .17)], .018, STEEL_D, 4, cap=False)
    with put(0, .34, .19, rx=PI / 2 - .45):
        lathe([(0, 0), (.16, .025), (.3, .09)], "leaf" + BLUE, 12, angle=60, close=False)
        rod((0, .07, .28), (0, .27, .0), .009, STEEL_D, 3)
        box(.05, .05, .05, CREAM, 0, .26, .0, bevel=0)
    hit("hard", -.28, .06, .1, .28, .6, .4)


@prop
def downpipe():
    """one storey of a blue drain pipe, y 0 … 2.0, r .045, its middle .06 off the wall; a collar, a clamp"""
    lathe([(.045, 0), (.045, 2.0)], BLUE, 6, 0, 0, .06, close=False)
    lathe([(.06, .1), (.06, .22)], BLUE_D, 6, 0, 0, .06, close=False, angle=30)
    strip((-.075, 1.22), (.075, 1.22), .035, .112, STEEL_D)
    hit("hard", -.05, 0, .01, .05, 2.0, .12)


@prop
def rail_pots():
    """three pots hung on the rail's outside: x −.62 … .62, y .52 … 1.2"""
    for i, (x, c, g, f) in enumerate(((-.45, CLAY, LEAF, RED), (0, BLUE, LEAF_L, PADAUK), (.44, CLAY, LEAF, PADAUK))):
        lathe([(.07, .54), (.1, .74)], c, 6, x, 0, .11, close=False, angle=40)
        disc(.095, "#5a4238", .73, 6, x=x, z=.11)
        for k in range(4):
            blade([(0, 0), (.09, .19), (.18, .22 - .1 * (k % 2))], .11, g, x=x, y=.72, z=.11, ry=k * 1.57 + i)
        lathe([(0, .9), (.045, .95), (0, 1.0)], f, 4, x + .04, 0, .15)
    hit("soft", -.6, .54, .01, .6, .96, .22)


# ----------------------------------------------------------------------------------------------------------------------- the shop's room
@prop
def shop_counter():
    """2.4 × .74 × .4, looking at +z, glass in front · tint names: counter, goods"""
    box(2.4, .3, .38, "tintcounter#a8744a", 0, 0, 0, bevel=0)
    box(2.4, .05, .42, WOOD, 0, .7, 0, bevel=0)
    wall(-1.16, .3, 1.16, .7, .16, "#cfe0e0")
    for x in (-1.18, -.4, .4, 1.18):
        box(.04, .4, .04, WOOD_D, x, .3, .17, bevel=0)
    for i in range(7):
        x = -1.0 + i * .33
        wall(x - .11, .33, x + .11, .33 + (.2, .14, .24)[i % 3], .165, ("tintgoods#e0574f", "#f2c14e", "#6fa98a")[i % 3])
    wall(-1.2, .3, 1.2, .7, -.19, WOOD_D)
    face([(-1.2, 0, -.19), (-1.2, .7, -.19), (1.2, .7, -.19), (1.2, 0, -.19)], WOOD_D, to=(0, 0, -1))


@prop
def shop_shelves():
    """on the room's back wall: 1.6 wide (x −1.15 … .45), 1.72 high, .28 deep, four boards of goods · tint names: a, b, c"""
    X0, X1 = -1.15, .45
    for x in (X0, X1):
        box(.04, 1.72, .28, WOOD_D, x, 0, .14, bevel=0)
    C = ("tinta#e0574f", "tintb#f2c14e", "tintc#6fa98a", WHITE)
    for j, y in enumerate((.12, .54, .96, 1.36)):
        box(X1 - X0, .03, .28, WOOD, (X0 + X1) / 2, y, .14, bevel=0)
        x, i = X0 + .05, 0
        while x < X1 - .16:
            w = (.13, .2, .16, .11)[(i + j) % 4]
            h = (.2, .28, .16, .24)[(i * 3 + j) % 4]
            c = C[(i + j * 2) % 4]
            z = .2 + .02 * (i % 2)
            wall(x, y + .03, x + w, y + .03 + h, z, c)
            flat(x, z - .14, x + w, z, y + .03 + h, c)
            side(x + w, y + .03, y + .03 + h, z - .14, z, c, 1)
            x += w + .035
            i += 1


def drawn(name):
    """as the game draws it: two-sided twice, the hit boxes not at all"""
    return sum(D.count(o) * (1 if o.data.materials[0].use_backface_culling else 2) for o in bpy.data.objects[name].children if not o.data.materials[0].name.startswith("hit_"))


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris, over = D.build_all(), []
    for n in tris:
        lim = BUDGET.get(n, 150 if n in CLUTTER else 260)
        over += [n] if drawn(n) > lim else []
        print("TRIS %-14s %5d drawn of %d%s · %d colours" % (n, drawn(n), lim, "  OVER" if n in over else "", len(bpy.data.objects[n].children)))
    if "--preview" in argv:
        folder = os.path.abspath(argv[argv.index("--preview") + 1])
        os.makedirs(folder, exist_ok=True)
        for n in tris:      # (the hit boxes are not what is looked at here)
            for o in list(bpy.data.objects[n].children):
                if o.data.materials[0].name.startswith("hit_"):
                    bpy.data.objects.remove(o)
        T.sheets(folder, argv[argv.index("--only") + 1].split(",") if "--only" in argv else list(tris), 1 if "--each" in argv else 4)
    else:
        assert not over, over
        os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "props_flats.blend"), compress=True)
        out = os.path.join(HERE, "flats.glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_animations=False, export_texcoords=False, export_normals=True)
        D.squeeze(out)
        T.slim(out)
        print("WROTE", os.path.getsize(out) // 1024, "KB")
