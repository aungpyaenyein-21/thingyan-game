"""T2 · ရပ်ကွက် (yangon) ဈေးဆိုင် ၂ ခု → art/stalls.glb  (home, teashop: T29 from art/props_town.py → art/town.glb)
yangon/set.js က code နဲ့ ဆောက်ထားတဲ့ ပုံ (stand-in) ကို အရင်ပြ၊ ဒီ .glb ရောက်မှ world.js hero() က လဲ (await မလုပ်)

Run:   blender -b -P art/buildings.py            or   python art/buildings.py   (pip install bpy — Python 3.11)
ဆိုင်းဘုတ် စာ = art/signs/sign-*.png (art/signs.html — Blender text က ဗမာစာ မပေါင်းနိုင်လို့)

ဘောင် — 1 unit = 1 m · origin = set.js ထဲက ဒီအဆောက်အအုံ နေရာ (ground ပေါ်) · Blender −Y = three +Z (ရှေ့)
အရွယ် — set.js ရဲ့ stand-in နဲ့ အတိအကျ တူအောင် (solid() collision မပြောင်းရ)
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import building  # noqa: E402  (camlab shop: hexcol / mat / box helpers)
from building import box, hexcol  # noqa: E402

SIGNS = os.path.join(HERE, "signs")
PAL = dict(cream="#f4e6c8", mint="#bfd9c4", pink="#f1c2b8", ochre="#e2b45a", teal="#8fb5b0", brick="#c8553d", zinc="#7a6a5a",
           window="#5b6c9a", frame="#fff7ea", plank="#a8744a", dark="#3b2a24", wood="#8a5a3a", rust="#9a4a3a")


def m(name, colour=None, image=None, rough=.9):
    return building.mat(name, colour, image, rough)


def board(name, w, h, loc, facing):
    """a sign board with its PNG, facing one of '+x' '-x' '+y' '-y' (Blender axes)"""
    rz = {"-y": 0, "+y": math.pi, "+x": math.pi / 2, "-x": -math.pi / 2}[facing]
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=(math.pi / 2, 0, rz))
    o = bpy.context.active_object
    o.name = f"sign-{name}-{facing}"
    o.scale = (w, h, 1)
    bpy.ops.object.transform_apply(scale=True, rotation=False)
    o.data.materials.append(m(f"sign-{name}", image=os.path.join(SIGNS, f"sign-{name}.png"), rough=.7))
    return o


# ---------------------------------------------------------------- ③ mohinga + vegetable stalls side by side (set.js 9.4, 14.2 — the pot and tables stay code-built)
def stalls():
    wood, zinc = m("post", PAL["wood"]), m("zinc-grey", PAL["zinc"])
    for i, (x, name, roof) in enumerate(((-1.15, "mohinga", "#e0843f"), (1.15, "veg", "#4f8f5a"))):
        for px in (x - 1.1, x + 1.1):
            for py in (-.75, .75):
                box(f"post{i}{px}{py}", (.08, .08, 2.1), (px, py, .02 + 1.05), wood)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0, 2.18), rotation=(-.12, 0, 0))  # a sloped tin roof, painted
        r = bpy.context.active_object
        r.name = f"roof-{name}"
        r.scale = (2.35, 1.75, .05)
        bpy.ops.object.transform_apply(scale=True)
        r.data.materials.append(m(f"roof-{name}", roof, rough=.6))
        board(name, 1.6, .5, (x, .78, 1.7), "+y")    # facing the market (three −Z… the stand-in's sign faced +Z: keep both)
        board(name, 1.6, .5, (x, -.78, 1.7), "-y")
        box(f"valance{i}", (2.3, .04, .18), (x, -.86, 1.98), zinc)
    # the vegetable side: a slatted shelf at the back with baskets of greens, chillies, onions
    box("shelf", (2.0, .32, .06), (1.15, .62, .55), wood)
    for k, c in enumerate(("#6a9f58", "#86b96d", "#e0574f", "#7a4a9a", "#6a9f58", "#f2c14e")):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.13, location=(.4 + k * .3, .62, .7), segments=10, ring_count=6)
        s = bpy.context.active_object
        s.scale = (1, .9, .6)
        s.data.materials.append(m(f"veg{k}", c))
        box(f"basket{k}", (.28, .28, .1), (.4 + k * .3, .62, .63), m("basket", "#c99a5b"))


def export(name, fn):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    building._mats.clear()  # the factory reset dropped the old materials
    fn()
    out = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True, export_yup=True)
    print("wrote", out, os.path.getsize(out), "bytes")


if __name__ == "__main__":
    export("stalls", stalls)
