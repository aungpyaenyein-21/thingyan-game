"""ဈေးသည် ခမောက် — ဈေးမှာ ရောင်းတဲ့သူတွေ ဆောင်းတဲ့ ကျယ်ပြီး ပြားတဲ့ ကတော့ပုံ ခမောက် (ဝါးနဲ့ သစ်ရွက်)
အောက်ပိုင်း ကတော့ပြား (ဝါးနံရိုး အကန့်တွေ)၊ အလယ်က ကြိမ်ကွင်း အထပ်ထပ်၊ အပေါ်ပိုင်း ပိုမတ်တဲ့ ကတော့၊ ထိပ်က သစ်သားခေါင်း၊ အနားကွပ်၊ အတွင်းက ခေါင်းကွင်း

Run:   blender -b -P art/market-hat.py [-- --preview /path/hat.png]   -> art/market-hat.glb + art/src/market-hat.blend
       or, in an open Blender (MCP): exec this file with __name__ = "gui", then build()
ဘောင် — 1 unit = 1 m (အနား ⌀ ≈ 50cm) · origin = အတွင်း ခေါင်းကွင်း အောက်ခြေ အလယ် (ခေါင်းထိပ် ထိတဲ့နေရာ) · Blender Z = three +Y
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "market-hat.glb")

COL = dict(leaf="#a8683c", leafDark="#7f4f2f", rib="#8e5a35", cane="#d2a66a", knob="#9c6a44", inner="#6e4428")

# profile (radius, height) — the rim at z 0; lifted so the head ring's bottom is the origin
R_RIM, R_MID, Z_MID, Z_TOP, R_TOP = .25, .095, .062, .128, .009
RIBS = 30
HEAD_R, HEAD_Z = .074, .05   # the inner ring that rests on the head
LIFT = -HEAD_Z

def hexlin(h):
    h = h.lstrip("#"); return [((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)] + [1]

def mat(name, rough=.85):
    m = bpy.data.materials.get("mhat_" + name)
    if m: return m
    m = bpy.data.materials.new("mhat_" + name); m.use_nodes = True; m.use_backface_culling = False  # one sheet, seen from below too
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = hexlin(COL[name]); b.inputs["Roughness"].default_value = rough
    return m

def obj(name, bm, material, smooth=True, parent=None):
    for v in bm.verts: v.co.z += LIFT
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(mat(material)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def lathe(prof, seg, ridge=None, cap_top=False):
    bm = bmesh.new(); loops = []
    for k, (r, z) in enumerate(prof):
        loops.append([bm.verts.new((r * (ridge(i, k) if ridge else 1) * math.cos(a), r * (ridge(i, k) if ridge else 1) * math.sin(a), z))
                      for i, a in ((i, i / seg * 2 * math.pi) for i in range(seg))])
    for a, b in zip(loops, loops[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    if cap_top: bm.faces.new(loops[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def ring(r, z, tube, seg=72, tseg=6):
    bm = bmesh.new(); loops = []
    for i in range(seg):
        a = i / seg * 2 * math.pi; c = Vector((r * math.cos(a), r * math.sin(a), z)); out = Vector((math.cos(a), math.sin(a), 0))
        loops.append([bm.verts.new(c + (out * math.cos(b) + Vector((0, 0, 1)) * math.sin(b)) * tube) for b in (j / tseg * 2 * math.pi for j in range(tseg))])
    for i in range(seg):
        A, B = loops[i], loops[(i + 1) % seg]
        for j in range(tseg): bm.faces.new((A[j], B[j], B[(j + 1) % tseg], A[(j + 1) % tseg]))
    return bm

def lower_z(r):
    """the wide lower cone, a touch convex (it bellies up a little between rim and middle)"""
    t = (R_RIM - r) / (R_RIM - R_MID); return Z_MID * (t * .82 + .18 * t * t) if t > 0 else 0

def upper_z(r):
    t = (R_MID - r) / (R_MID - R_TOP); return Z_MID + .008 + (Z_TOP - Z_MID - .008) * t

def build(root_name="market_hat"):
    root = bpy.data.objects.new(root_name, None); bpy.context.scene.collection.objects.link(root)
    seg = RIBS * 4
    panel = lambda i, k: 1 - .012 * (abs(math.sin(i / 4 * math.pi)))  # noqa: E731  (each leaf panel sags a little between two ribs)
    # lower cone: leaf panels between bamboo ribs
    rr = [R_RIM - (R_RIM - R_MID) * k / 12 for k in range(13)]
    obj("lower", lathe([(r, lower_z(r)) for r in rr], seg, panel), "leaf", smooth=False, parent=root)
    for i in range(RIBS):  # the ribs: thin raised strips from the rim to the middle
        a = i / RIBS * 2 * math.pi; bm = bmesh.new(); prev = None; d = Vector((math.cos(a), math.sin(a), 0)); w = Vector((-d.y, d.x, 0)) * .0022
        for r in rr:
            c = d * r + Vector((0, 0, lower_z(r) + .0022)); pair = (bm.verts.new(c - w), bm.verts.new(c + w))
            if prev: bm.faces.new((prev[0], prev[1], pair[1], pair[0]))
            prev = pair
        obj("rib%02d" % i, bm, "rib", smooth=False, parent=root)
    for k in range(5):  # the middle: five thin cane rings, each a little smaller, stacked up the cone
        dr, dz, t = .006 - k * .0028, k * .0034, .0022
        obj("mid_ring%d" % k, ring(R_MID + dr, Z_MID + dz, t, 72, 5), "cane", parent=root)
    # upper cone: steeper, plain leaf with faint seams, a wooden knob on top
    ur = [R_MID - (R_MID - R_TOP) * k / 8 for k in range(9)]
    obj("upper", lathe([(r, upper_z(r)) for r in ur], 64, lambda i, k: 1 - .006 * (i % 4 == 0)), "leaf", smooth=False, parent=root)
    obj("knob", lathe([(R_TOP + .002, Z_TOP - .006), (R_TOP, Z_TOP + .004), (.022, Z_TOP + .006), (.023, Z_TOP + .010), (.016, Z_TOP + .015), (.004, Z_TOP + .018), (.001, Z_TOP + .018)], 24, cap_top=True), "knob", parent=root)  # a short neck, a flat mushroom cap
    # rim binding, a darker underside sheet, and the head ring inside
    obj("rim", ring(R_RIM, .0, .006, 96, 8), "cane", parent=root)
    obj("under", lathe([(r * .995, lower_z(r) - .004) for r in rr], 64), "leafDark", parent=root)
    obj("head_ring", lathe([(HEAD_R, HEAD_Z), (HEAD_R + .002, HEAD_Z + .02)], 32), "inner", parent=root)
    for i in range(4):  # struts from the head ring up to the cone
        a = i / 4 * 2 * math.pi + math.pi / 4; bm = bmesh.new(); d = Vector((math.cos(a), math.sin(a), 0)); w = Vector((-d.y, d.x, 0)) * .004
        p0, p1 = d * HEAD_R + Vector((0, 0, HEAD_Z + .02)), d * R_MID * .98 + Vector((0, 0, Z_MID - .004))
        vs = [bm.verts.new(p) for p in (p0 - w, p0 + w, p1 + w, p1 - w)]; bm.faces.new(vs)
        obj("strut%d" % i, bm, "inner", smooth=False, parent=root)
    return root

def join_by_material(root):
    for m in [m for m in bpy.data.materials if m.name.startswith("mhat_")]:
        obs = [o for o in root.children if o.type == "MESH" and o.data.materials[0] == m]
        if not obs: continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); obs[0].name = m.name.replace("mhat_", "hat_")

def save_and_export():
    os.makedirs(os.path.join(HERE, "src"), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "market-hat.blend"))
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_animations=False)

def preview(path):
    sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = 560, 380
    sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (.9, .9, .9, 1); bg.inputs["Strength"].default_value = .9
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sun.data.energy = 3.5; sun.rotation_euler = (.6, .1, .9); sc.collection.objects.link(sun)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); cam.data.lens = 55; sc.collection.objects.link(cam); sc.camera = cam
    out = []
    for name, loc in (("q", (.9, .5, .45)), ("side", (1.15, 0, .02))):
        cam.location = loc; cam.rotation_euler = (Vector((0, 0, .0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        f = path.replace(".png", "-" + name + ".png"); sc.render.filepath = f; bpy.ops.render.render(write_still=True); out.append(f)
    return out


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    join_by_material(build()); save_and_export()
    if "--preview" in sys.argv: print("PREVIEW", preview(sys.argv[sys.argv.index("--preview") + 1]))
    print("WROTE", OUT)
