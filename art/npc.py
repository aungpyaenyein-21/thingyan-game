"""ရပ်ကွက်က လူကြီး NPC (glb) — ပထမဆုံး တစ်ယောက်: ဒေါ်ဒေါ် (ဆံထုံး · ပန်း · ရင်ဖုံး · ထဘီ · သနပ်ခါး)
main.js の auntie (hair bun, flower, yinphone #e9a0b4, htamein #7a4a9a/#c79be0, SKINS[1]) と同じ見た目。

Run:   blender -b -P art/npc.py [-- --preview /path/npc.png]   -> art/npc-auntie.glb + art/src/npc-auntie.blend
ပုံစံ — hero glb (Tripo) နဲ့ အရိုးနာမည်·ပုံစံ တူ: mixamorig:* bones, A-pose, +X ရှေ့, +Y ဘယ်, Z အပေါ်, အရပ် ≈1.0
         gltfchibi.js attachModel() က ဒီ glb ကို proxy အရပ်နဲ့ ညှိပြီး ChibiAnimator နဲ့ လှုပ်တယ် (hero နဲ့ အတူတူ)
ပစ္စည်း — texture တစ်ခု (palette swatch) — attachModel က map တစ်ခုတည်းပဲ ယူလို့
hero mesh ကို ဘာမှ မကူးဘူး (လိုင်စင်) — အရိုးအချိုး ကိုပဲ ကိုးကားတယ်
"""
import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "npc-auntie.glb")

LOOK = dict(skin="#d9a07a", hair="#2b1d1a", top="#e9a0b4", topDark="#d4879d", skirt="#7a4a9a", skirtHi="#c79be0", hem="#f2c14e",
            thanaka="#f3dfb0", eye="#1e1412", white="#fff6ea", lip="#b0524a", sandal="#6e4428", flower="#e0574f", flowerMid="#f2c14e", brow="#2b1d1a")

# ---- skeleton (Blender coords: +X front, +Y character's left, Z up) ----------------------------------------------
# hero: hips .32 · neck .545 · head .60 · top 1.0 (big kid head). An adult: longer legs and body, head ≈ 1/3.
J = dict(Root=(0, 0, 0), Hips=(0, 0, .40), Spine=(0, 0, .45), Spine1=(0, 0, .51), Spine2=(0, 0, .57), Neck=(0, 0, .645), Head=(0, 0, .675), HeadTop=(0, 0, 1.0))
for S, s in (("Left", 1), ("Right", -1)):
    J[S + "Shoulder"] = (0, 0, .62)
    J[S + "Arm"] = (0, .112 * s, .62)
    J[S + "ForeArm"] = (.004, .168 * s, .478)
    J[S + "Hand"] = (.012, .214 * s, .36)
    J[S + "HandEnd"] = (.018, .232 * s, .30)
    J[S + "UpLeg"] = (0, .058 * s, .40)
    J[S + "Leg"] = (.006, .062 * s, .215)
    J[S + "Foot"] = (-.004, .064 * s, .035)
    J[S + "ToeBase"] = (.05, .066 * s, .012)
    J[S + "ToeEnd"] = (.085, .066 * s, .012)
V = {k: Vector(v) for k, v in J.items()}

# bone: (name, head joint, tail joint, parent)
BONES = [("Root", "Root", "Hips", None), ("Hips", "Hips", "Spine", "Root"), ("Spine", "Spine", "Spine1", "Hips"),
         ("Spine1", "Spine1", "Spine2", "Spine"), ("Spine2", "Spine2", "Neck", "Spine1"), ("Neck", "Neck", "Head", "Spine2"),
         ("Head", "Head", "HeadTop", "Neck")]
for S in ("Left", "Right"):
    BONES += [(S + "Shoulder", S + "Shoulder", S + "Arm", "Spine2"), (S + "Arm", S + "Arm", S + "ForeArm", S + "Shoulder"),
              (S + "ForeArm", S + "ForeArm", S + "Hand", S + "Arm"), (S + "Hand", S + "Hand", S + "HandEnd", S + "ForeArm"),
              (S + "UpLeg", S + "UpLeg", S + "Leg", "Hips"), (S + "Leg", S + "Leg", S + "Foot", S + "UpLeg"),
              (S + "Foot", S + "Foot", S + "ToeBase", S + "Leg"), (S + "ToeBase", S + "ToeBase", S + "ToeEnd", S + "Foot")]
BN = lambda n: n if n == "Root" else "mixamorig:" + n  # noqa: E731  (same names as the Tripo/Mixamo hero)

# ---- palette texture: one 8x8-px swatch per colour ------------------------------------------------------------------
NAMES = list(LOOK)
GRID = 8
def hexrgb(h):
    h = h.lstrip("#"); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def swatch_uv(name):
    i = NAMES.index(name); return ((i % GRID + .5) / GRID, 1 - (i // GRID + .5) / GRID)
def palette_image():
    px = GRID * 8; img = bpy.data.images.new("npc-palette", px, px); buf = [0.0] * (px * px * 4)
    for i, n in enumerate(NAMES):
        r, g, b = hexrgb(LOOK[n]); cx, cy = (i % GRID) * 8, px - 8 - (i // GRID) * 8  # image rows go bottom-up
        for y in range(cy, cy + 8):
            for x in range(cx, cx + 8):
                buf[(y * px + x) * 4:(y * px + x) * 4 + 4] = [r, g, b, 1]
    img.pixels.foreach_set(buf); img.update(); img.pack()
    return img

# ---- mesh helpers: every part is (bmesh, colour, weight fn) ------------------------------------------------------------
PARTS = []
def part(bm, colour, weights):
    PARTS.append((bm, colour, weights)); return bm

def ellipsoid(c, r, seg=16, rings=10):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2])) + Vector(c)
    return bm

def surf(c, r, d):
    """point on ellipsoid (centre c, radii r) in direction d"""
    d = Vector(d).normalized(); k = 1 / math.sqrt(sum((d[i] / r[i]) ** 2 for i in range(3))); return Vector(c) + d * k

def lathe(rings, seg=20, cap=(True, True)):
    """rings: [(z, ry, rx, dx)] — elliptic cross-sections up the Z axis (ry across, rx front-back, dx forward shift)"""
    bm = bmesh.new(); loops = []
    for z, ry, rx, *dx in rings:
        dx = dx[0] if dx else 0
        loops.append([bm.verts.new((dx + rx * math.cos(a), ry * math.sin(a), z)) for a in (i / seg * 2 * math.pi for i in range(seg))])
    for a, b in zip(loops, loops[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    if cap[0]: bm.faces.new(list(reversed(loops[0])))
    if cap[1]: bm.faces.new(loops[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def tube(pts, radii, seg=10, steps=4):
    """a smooth limb along joint points (one ring set per segment, rounded ends)"""
    rings = []
    for i in range(len(pts) - 1):
        a, b = Vector(pts[i]), Vector(pts[i + 1])
        for s in range(steps + (i == len(pts) - 2)):
            t = s / steps; rings.append((a.lerp(b, t), radii[i] + (radii[i + 1] - radii[i]) * t, (b - a).normalized()))
    bm = bmesh.new(); loops = []
    for c, r, d in rings:
        u = d.orthogonal().normalized(); w = d.cross(u)
        loops.append([bm.verts.new(c + (u * math.cos(a) + w * math.sin(a)) * r) for a in (i / seg * 2 * math.pi for i in range(seg))])
    for a, b in zip(loops, loops[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    for loop, c, d, sgn in ((loops[0], rings[0][0], rings[0][2], -1), (loops[-1], rings[-1][0], rings[-1][2], 1)):
        tip = bm.verts.new(c + d * sgn * rings[0 if sgn < 0 else -1][1] * .8)
        for i in range(seg): bm.faces.new((loop[i], loop[(i + 1) % seg], tip))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

# ---- weights ----------------------------------------------------------------------------------------------------------------
def rigid(bone):
    return lambda co: {bone: 1.0}

def chain(bones, blend=.035):
    """nearest bone segment, blended across each joint (bones = [(name, head, tail)])"""
    def f(co):
        best = None
        for i, (n, h, t) in enumerate(bones):
            seg = V[t] - V[h]; u = max(0, min(1, (co - V[h]).dot(seg) / seg.length_squared)); d = (co - (V[h] + seg * u)).length
            if best is None or d < best[0]: best = (d, i, u * seg.length, seg.length)
        _, i, along, L = best; n = bones[i][0]
        if along < blend and i > 0:
            w = .5 + .5 * along / blend; return {n: w, bones[i - 1][0]: 1 - w}
        if L - along < blend and i < len(bones) - 1:
            w = .5 + .5 * (L - along) / blend; return {n: w, bones[i + 1][0]: 1 - w}
        return {n: 1.0}
    return f

SPINE = chain([("Hips", "Hips", "Spine"), ("Spine", "Spine", "Spine1"), ("Spine1", "Spine1", "Spine2"), ("Spine2", "Spine2", "Neck")], .03)
def arm(S): return chain([(S + "Arm", S + "Arm", S + "ForeArm"), (S + "ForeArm", S + "ForeArm", S + "Hand"), (S + "Hand", S + "Hand", S + "HandEnd")])
def leg(S): return chain([(S + "UpLeg", S + "UpLeg", S + "Leg"), (S + "Leg", S + "Leg", S + "Foot")], .04)
def torso(co):
    """the blouse: spine, but the shoulder corners go with the upper arm a little"""
    w = SPINE(co); side = abs(co.y) - .08
    if co.z > .57 and side > 0:
        k = min(.6, side / .04 * .6); S = "Left" if co.y > 0 else "Right"; w = {b: x * (1 - k) for b, x in w.items()}; w[S + "Arm"] = k
    return w
def skirt(co):
    """htamein: the waist stays with the hips; lower down it follows the thighs part-way, the left edge the left thigh,
    the front and back middle both thighs equally (a split there tears the cloth open)"""
    t = .9 * smooth(.44, .24, co.z); b = smooth(.26, .12, co.z); s = smooth(-.11, .11, co.y)  # thighs, then the shins below the knee: seated, it drapes over the lap and down
    return {"Hips": 1 - t, "LeftUpLeg": t * (1 - b) * s, "RightUpLeg": t * (1 - b) * (1 - s), "LeftLeg": t * b * s, "RightLeg": t * b * (1 - s)}

# ---- the body -------------------------------------------------------------------------------------------------------------
HC, HR = (.0, 0, .838), (.166, .176, .162)  # head centre, radii (front-back, across, up) — chibi: head ≈ 1/3 of the height, like the game's adults

def build():
    # head, ears, nose
    part(ellipsoid(HC, HR, 24, 16), "skin", rigid("Head"))
    for s in (1, -1):
        part(ellipsoid(surf(HC, HR, (-.03, s, -.1)), (.024, .017, .034), 10, 6), "skin", rigid("Head"))
    part(ellipsoid(surf(HC, HR, (1, 0, -.18)), (.014, .016, .012), 8, 6), "skin", rigid("Head"))
    # face: eyes (dark ovals + highlight), brows, smile, thanaka on the cheeks
    for s in (1, -1):
        e = surf(HC, HR, (1, s * .36, .02)); yaw = math.atan2(s * .36, 1)
        part(rot(ellipsoid(e, (.008, .017, .024), 10, 8), e, yaw), "eye", rigid("Head"))
        hl = surf(HC, HR, (1, s * .34 - .03, .09)); part(ellipsoid(hl + Vector((.004, 0, 0)), (.004, .006, .006), 6, 4), "white", rigid("Head"))
        b = surf(HC, HR, (1, s * .38, .26)); part(rot(ellipsoid(b, (.006, .022, .005), 8, 4), b, yaw), "brow", rigid("Head"))
        t = surf(HC, HR, (1, s * .62, -.22)); part(rot(ellipsoid(t, (.005, .024, .022), 12, 6), t, math.atan2(s * .62, 1)), "thanaka", rigid("Head"))
    m = surf(HC, HR, (1, 0, -.42)); part(ellipsoid(m, (.006, .02, .007), 10, 4), "lip", rigid("Head"))
    # hair: a cap over the skull with the face cut out, pulled back into a bun, a flower on the bun
    cap = ellipsoid((HC[0] - .008, 0, HC[2] + .012), (HR[0] * 1.07, HR[1] * 1.07, HR[2] * 1.07), 32, 20)
    for v in cap.verts:  # where the face shows, sink the cap inside the skull: a soft hairline instead of a jagged cut
        d = v.co - Vector(HC); k = hair_hide(d); v.co = Vector(HC) + d * (1 - .12 * k)
    part(cap, "hair", rigid("Head"))
    bun = Vector(HC) + Vector((-.145, 0, .1)); part(ellipsoid(bun, (.075, .08, .07), 16, 10), "hair", rigid("Head"))
    fl = bun + Vector((.0, .075, .03))
    for i in range(5):
        a = i / 5 * 2 * math.pi; p = fl + Vector((math.cos(a) * .018, .006, math.sin(a) * .018))
        part(ellipsoid(p, (.014, .008, .014), 8, 6), "flower", rigid("Head"))
    part(ellipsoid(fl + Vector((0, .012, 0)), (.009, .006, .009), 6, 4), "flowerMid", rigid("Head"))
    # neck
    part(lathe([(.61, .032, .03), (.69, .03, .028)]), "skin", rigid("Neck"))
    # blouse (yinphone): fitted, a little flare at the hip, short sleeves
    part(lathe([(.385, .118, .1), (.42, .11, .093), (.45, .104, .088), (.50, .098, .084), (.555, .108, .09), (.60, .118, .088), (.632, .10, .075), (.652, .05, .045)], 24), "top", torso)
    part(lathe([(.383, .1195, .1015), (.395, .118, .1)], 24, (False, False)), "topDark", SPINE)  # hem line
    for S, s in (("Left", 1), ("Right", -1)):
        a, e, h = V[S + "Arm"], V[S + "ForeArm"], V[S + "Hand"]
        part(tube([a + Vector((0, -s * .02, 0)), a.lerp(e, .55)], [.042, .036], 12, 3), "top", arm(S))
        part(tube([a, e, h], [.027, .023, .02], 10, 4), "skin", arm(S))
        hand = V[S + "Hand"].lerp(V[S + "HandEnd"], .45)
        part(ellipsoid(hand, (.024, .017, .034), 10, 8), "skin", rigid(S + "Hand"))
        part(ellipsoid(hand + Vector((.018, -s * .004, .012)), (.009, .008, .015), 6, 4), "skin", rigid(S + "Hand"))
    # htamein: waist to ankle, a lighter wrap stripe, the yellow border at the hem
    part(lathe([(.47, .088, .076), (.42, .1, .086), (.38, .108, .092), (.33, .116, .098), (.20, .118, .10), (.075, .122, .104)], 24, (True, False)), "skirt", skirt)
    part(lathe([(.30, .1175, .0995), (.27, .1180, .1000)], 24, (False, False)), "skirtHi", skirt)
    part(lathe([(.075, .123, .105), (.045, .125, .107)], 24, (False, True)), "hem", skirt)
    # legs (mostly under the skirt), feet, sandals (flip-flops)
    for S, s in (("Left", 1), ("Right", -1)):
        part(tube([V[S + "Leg"].lerp(V[S + "UpLeg"], .25), V[S + "Leg"], V[S + "Foot"]], [.034, .032, .026], 10, 4), "skin", leg(S))  # no thighs: always under the skirt
        f = V[S + "Foot"]
        part(ellipsoid(f + Vector((.03, 0, -.012)), (.05, .026, .02), 12, 8), "skin", chain([(S + "Foot", S + "Foot", S + "ToeBase"), (S + "ToeBase", S + "ToeBase", S + "ToeEnd")], .02))
        sole = lathe([(.0, .03, .06, .032), (.008, .03, .06, .032)], 16)
        for v in sole.verts: v.co.y += f.y
        part(sole, "sandal", chain([(S + "Foot", S + "Foot", S + "ToeBase"), (S + "ToeBase", S + "ToeBase", S + "ToeEnd")], .02))
        part(tube([f + Vector((.07, 0, .005)), f + Vector((.035, s * .024, .012))], [.005, .005], 6, 2), "sandal", rigid(S + "Foot"))
        part(tube([f + Vector((.07, 0, .005)), f + Vector((.035, -s * .024, .012))], [.005, .005], 6, 2), "sandal", rigid(S + "Foot"))

def smooth(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def hair_hide(d):
    """0 = hair, 1 = hidden inside the skull (d: from the head centre). The hair is pulled back to the bun: forehead, ears and jaw show."""
    x, y, z = d.x / HR[0], d.y / HR[1], d.z / HR[2]
    face = smooth(-.05, .12, x) * smooth(.05, -.05, z - (.68 - .40 * y * y))   # hairline, higher at the middle parting
    ear = smooth(.45, .6, abs(y)) * smooth(.12, -.02, z) * smooth(-.55, -.35, x)
    under = smooth(-.22, -.38, z) * smooth(-.85, -.6, x)                        # nape: the hair ends behind, under the jaw is skin
    return max(face, ear, under)

def rot(bm, c, yaw):
    bmesh.ops.rotate(bm, verts=bm.verts, cent=c, matrix=Matrix.Rotation(yaw, 3, "Z")); return bm

# ---- assemble: one skinned mesh, one material, an armature ---------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    arm_data = bpy.data.armatures.new("Armature"); rig = bpy.data.objects.new("Armature", arm_data); bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT")
    for n, h, t, p in BONES:
        b = arm_data.edit_bones.new(BN(n)); b.head, b.tail = V[h], V[t]
        if (b.tail - b.head).length < 1e-4: b.tail = b.head + Vector((0, 0, .03))
        if p: b.parent = arm_data.edit_bones[BN(p)]
    bpy.ops.object.mode_set(mode="OBJECT")

    build()
    img = palette_image()
    mat = bpy.data.materials.new("npc-auntie"); mat.use_nodes = True
    tex = mat.node_tree.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.interpolation = "Closest"
    bsdf = mat.node_tree.nodes["Principled BSDF"]; mat.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"]); bsdf.inputs["Roughness"].default_value = .9

    bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap"); dl = bm.verts.layers.deform.new()
    groups = [BN(n) for n, *_ in BONES]
    for pbm, colour, wfn in PARTS:
        u = swatch_uv(colour); m = {}
        for v in pbm.verts:
            nv = bm.verts.new(v.co); m[v] = nv
            for bone, w in wfn(v.co).items():
                if w > 1e-4: nv[dl][groups.index(BN(bone))] = w
        for f in pbm.faces:
            nf = bm.faces.new([m[v] for v in f.verts]); nf.smooth = True
            for loop in nf.loops: loop[uv].uv = u
        pbm.free()
    me = bpy.data.meshes.new("npc-auntie"); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    ob = bpy.data.objects.new("npc-auntie", me); bpy.context.scene.collection.objects.link(ob)
    for g in groups: ob.vertex_groups.new(name=g)
    ob.parent = rig; mod = ob.modifiers.new("Armature", "ARMATURE"); mod.object = rig

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "src", "npc-auntie.blend"))  # to open and edit by hand in Blender
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_skins=True, export_yup=True, export_animations=False,
                              export_image_format="AUTO", export_apply=False)
    return rig, ob, me


def preview(path):
    """front + side + back render, for checking without the game"""
    sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = 360, 440
    sc.render.film_transparent = False; sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (.85, .78, .7, 1); bg.inputs["Strength"].default_value = .8
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sun.data.energy = 3; sun.rotation_euler = (.7, .2, 1.0); sc.collection.objects.link(sun)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); cam.data.lens = 55; sc.collection.objects.link(cam); sc.camera = cam
    tiles = []
    for name, loc in (("front", (2.4, .5, .55)), ("side", (0, 2.5, .5)), ("back", (-2.4, -.4, .55))):
        cam.location = loc; cam.rotation_euler = (Vector((0, 0, .5)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        f = path.replace(".png", "-" + name + ".png"); sc.render.filepath = f; bpy.ops.render.render(write_still=True); tiles.append(f)
    return tiles


if __name__ == "__main__":
    main()
    import sys
    if "--preview" in sys.argv:
        print("PREVIEW", preview(sys.argv[sys.argv.index("--preview") + 1]))
    print("WROTE", OUT)
