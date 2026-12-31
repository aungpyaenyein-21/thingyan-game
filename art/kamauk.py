"""ခမောက် (kamauk) — ဆိုက်ကား ဆရာ·လယ်သမား ဆောင်းတဲ့ ဝါးခမောက်
ဝါးပြားအကန့်တွေနဲ့ ခေါင်းဝိုင်း (crown)၊ အပေါ်က အဝိုင်းပြား + သံခေါင်း၊ ဝါးပြား ပတ်ပတ်လည် ကြိုး (band)၊ ကျယ်ပြီး နည်းနည်း ကိုင်းတဲ့ အနား (brim)၊ အနားကွပ်

Run:   blender -b -P art/kamauk.py [-- --preview /path/kamauk.png]   -> art/kamauk.glb + art/src/kamauk.blend
ဘောင် — 1 unit = 1 m (တကယ့်အရွယ်: brim ⌀ ≈ 40cm, crown ⌀ ≈ 19cm) · origin = crown အောက်ခြေ အလယ် (ခေါင်းပေါ် ထိုင်တဲ့နေရာ)
         Blender Z အပေါ် = three +Y · seam strip က ±Y ဘက် (= three ±Z, ဘေး)
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "kamauk.glb")

COL = dict(bamboo="#b8844a", rib="#8a5a2c", band="#a87742", cane="#d9b46a", metal="#b9b6ad", seam="#4f6a5c")

def hexlin(h):
    h = h.lstrip("#"); return [((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)] + [1]

def mat(name, rough=.8):
    m = bpy.data.materials.get("kamauk_" + name)
    if m: return m
    m = bpy.data.materials.new("kamauk_" + name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = hexlin(COL[name]); b.inputs["Roughness"].default_value = rough
    return m

def obj(name, bm, material, smooth=True):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(mat(material)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def lathe(prof, seg, ridge=None, cap_top=False, cap_bot=False):
    """prof: [(r, z)] bottom to top. ridge(i, k): radius factor for column i at profile row k (bamboo slats)"""
    bm = bmesh.new(); loops = []
    for k, (r, z) in enumerate(prof):
        row = []
        for i in range(seg):
            a = i / seg * 2 * math.pi; f = ridge(i, k) if ridge else 1
            row.append(bm.verts.new((r * f * math.cos(a), r * f * math.sin(a), z)))
        loops.append(row)
    for a, b in zip(loops, loops[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    if cap_top: bm.faces.new(loops[-1])
    if cap_bot: bm.faces.new(list(reversed(loops[0])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def ring(r, z, tube, seg=64, tseg=6):
    """a cane binding: a thin torus"""
    bm = bmesh.new(); loops = []
    for i in range(seg):
        a = i / seg * 2 * math.pi; c = Vector((r * math.cos(a), r * math.sin(a), z)); out = Vector((math.cos(a), math.sin(a), 0))
        loops.append([bm.verts.new(c + (out * math.cos(b) + Vector((0, 0, 1)) * math.sin(b)) * tube) for b in (j / tseg * 2 * math.pi for j in range(tseg))])
    for i in range(seg):
        A, B = loops[i], loops[(i + 1) % seg]
        for j in range(tseg): bm.faces.new((A[j], B[j], B[(j + 1) % tseg], A[(j + 1) % tseg]))
    return bm

def box(c, size, yaw=0, pitch=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        p = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
        p = Vector((p.x * math.cos(pitch) + p.z * math.sin(pitch), p.y, -p.x * math.sin(pitch) + p.z * math.cos(pitch)))
        v.co = Vector((p.x * math.cos(yaw) - p.y * math.sin(yaw), p.x * math.sin(yaw) + p.y * math.cos(yaw), p.z)) + Vector(c)
    return bm

# ---- shape ------------------------------------------------------------------------------------------------------------------
RC, BAND_H, CROWN_H = .096, .034, .135      # crown radius at the base, band height, crown height above the base
RB, DROOP = .205, .028                      # brim radius, how far the outer edge hangs below the base
SLATS = 26                                  # bamboo slats round the crown

def crown_r(t):
    """crown radius at height fraction t (0 base .. 1 top): straight-ish sides, then a round dome, a flat top disc"""
    return RC * (1 - .06 * t) if t < .45 else RC * .94 * math.cos((t - .45) / .55 * math.pi / 2 * .86)

def build():
    rows = 22
    prof = [(crown_r(k / rows), BAND_H * .6 + (CROWN_H - BAND_H * .6) * (1 - (1 - k / rows) ** 1.25)) for k in range(rows + 1)]
    seg = SLATS * 4
    slat = lambda i, k: 1 + .035 * (1 - abs(math.cos(i / 4 * math.pi)) ** 6) - .02  # noqa: E731  (a raised slat, a groove between)
    obj("crown", lathe(prof, seg, slat), "bamboo", smooth=False)
    # the top: a flat disc of radial strips with a cane ring round it and a metal knob in the middle
    rt, zt = prof[-1][0] + .002, prof[-1][1]
    disc = lathe([(rt, zt), (rt * .5, zt + .006), (.012, zt + .009)], 32, lambda i, k: 1 + .04 * (i % 2), cap_top=True)
    obj("top", disc, "rib", smooth=False)
    obj("top_ring", ring(rt, zt + .001, .0035, 48), "cane")
    knob = bmesh.new(); bmesh.ops.create_uvsphere(knob, u_segments=12, v_segments=6, radius=.013)
    for v in knob.verts: v.co.z = v.co.z * .45 + zt + .011
    obj("knob", knob, "metal")
    # dark lines between the slats (thin vertical ribs, as in the photos)
    for i in range(SLATS):
        a = (i + .5) / SLATS * 2 * math.pi; pts = []
        bm = bmesh.new(); prev = None
        for k in range(1, rows):
            r, z = prof[k]; c = Vector((r * 1.017 * math.cos(a), r * 1.017 * math.sin(a), z)); w = Vector((-math.sin(a), math.cos(a), 0)) * .0016
            pair = (bm.verts.new(c - w), bm.verts.new(c + w))
            if prev: bm.faces.new((prev[0], prev[1], pair[1], pair[0]))
            prev = pair
        obj("rib%02d" % i, bm, "rib", smooth=False)
    # the band round the base of the crown, with a cane binding top and bottom
    obj("band", lathe([(RC + .006, 0), (RC + .007, BAND_H * .5), (RC + .004, BAND_H)], 64), "band")
    obj("band_lo", ring(RC + .007, .004, .004), "cane")
    obj("band_hi", ring(RC + .005, BAND_H, .0035), "cane")
    # the brim: wide, flat near the crown, dropping a little to the edge; a thin double sheet
    def brim_z(r): t = (r - RC) / (RB - RC); return -DROOP * t * t
    rr = [RC + (RB - RC) * k / 10 for k in range(11)]
    top = [(r, brim_z(r) + .002) for r in rr]; bot = [(r, brim_z(r) - .002) for r in reversed(rr)]
    obj("brim", lathe(bot + top, 72), "bamboo")
    obj("brim_edge", ring(RB, brim_z(RB), .0045, 72), "cane")
    # the brim's seam: a bamboo strip laid across each side, following the brim's droop, a green string along it
    for s in (1, -1):
        for name, half, lift, colour in (("seam", .0045, .0028, "cane"), ("string", .0011, .0042, "seam")):
            bm = bmesh.new(); prev = None
            for k in range(13):
                r = RC + .012 + (RB - RC - .022) * k / 12; z = brim_z(r) + lift
                pair = (bm.verts.new((-half, s * r, z)), bm.verts.new((half, s * r, z)))
                if prev: bm.faces.new((prev[0], prev[1], pair[1], pair[0]) if s > 0 else (prev[1], prev[0], pair[0], pair[1]))
                prev = pair
            obj("%s%d" % (name, s), bm, colour, smooth=False)


def join_by_material():
    """one mesh per material, a single root node: hat (origin = crown base centre)"""
    root = bpy.data.objects.new("kamauk", None); bpy.context.scene.collection.objects.link(root)
    for m in [m for m in bpy.data.materials if m.name.startswith("kamauk_")]:
        obs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data.materials and o.data.materials[0] == m]
        if not obs: continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); obs[0].name = m.name.replace("kamauk_", "hat_"); obs[0].parent = root
    return root

def preview(path):
    sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = 560, 420
    sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (.9, .9, .9, 1); bg.inputs["Strength"].default_value = .9
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sun.data.energy = 3.5; sun.rotation_euler = (.6, .1, .9); sc.collection.objects.link(sun)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); cam.data.lens = 60; sc.collection.objects.link(cam); sc.camera = cam
    out = []
    for name, loc in (("q", (.75, .45, .42)), ("side", (.95, 0, .12))):
        cam.location = loc; cam.rotation_euler = (Vector((0, 0, .04)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        f = path.replace(".png", "-" + name + ".png"); sc.render.filepath = f; bpy.ops.render.render(write_still=True); out.append(f)
    return out


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build(); join_by_material()
    os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "kamauk.blend"))
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_animations=False)
    if "--preview" in sys.argv: print("PREVIEW", preview(sys.argv[sys.argv.index("--preview") + 1]))
    print("WROTE", OUT)
