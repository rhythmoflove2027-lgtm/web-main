"""
Builds Kamarajar Arangam for The Rhythm of Love in Blender and renders 360° views from seats.

Run from the web/ folder:
  blender -b -P scripts/blender/build_hall.py -- [--ids a-centre,m-left] [--res 3072] [--samples 96] [--save hall.blend]

Coordinates come from hall.json (exported from src/lib/hall3d.ts, three.js axes: x, y up, z towards the back).
Blender axes used here: X = x, Y = -z (stage is +Y), Z = y.
"""

import bpy, bmesh, json, math, os, sys
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default

IDS = arg("--ids")
RES = int(arg("--res", "3072"))
SAMPLES = int(arg("--samples", "96"))
OUT = os.path.abspath(arg("--out", os.path.join(HERE, "renders")))
SAVE = arg("--save")

H = json.load(open(os.path.join(HERE, "hall.json")))
C = H["consts"]
STAGE_W, STAGE_D, STAGE_H = C["STAGE_W"], C["STAGE_D"], C["STAGE_H"]
ROW_D = C["ROW_D"]
HALL_HALF = 22.0
CEIL = 15.0

def B(x, y, z):  # three.js -> Blender
    return Vector((x, -z, y))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ------------------------------------------------------------------ materials
def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, emit=None, strength=1.0, sheen=0.0, sheen_tint=(1, 1, 1), coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if sheen:
        p.inputs["Sheen Weight"].default_value = sheen
        p.inputs["Sheen Tint"].default_value = (*sheen_tint, 1)
        p.inputs["Sheen Roughness"].default_value = 0.4
    if coat:
        p.inputs["Coat Weight"].default_value = coat
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = strength
    return m

def add_bump(m, scale=60.0, strength=0.15, detail=8.0):
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    nt.links.new(n.outputs["Fac"], b.inputs["Height"])
    nt.links.new(b.outputs["Normal"], p.inputs["Normal"])
    return m

def velvet(name, color):
    m = mat(name, color, rough=0.85, sheen=1.0, sheen_tint=(1.0, 0.55, 0.65))
    return add_bump(m, scale=220, strength=0.08)

def wood_floor(name):
    m = mat(name, (0.16, 0.08, 0.04), rough=0.28, coat=0.4)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")  # planks
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Brick Width"].default_value = 2.4
    brick.inputs["Row Height"].default_value = 0.18
    brick.inputs["Mortar Size"].default_value = 0.004
    brick.inputs["Color1"].default_value = (0.20, 0.10, 0.05, 1)
    brick.inputs["Color2"].default_value = (0.13, 0.065, 0.035, 1)
    brick.inputs["Mortar"].default_value = (0.03, 0.015, 0.01, 1)
    nt.links.new(coord.outputs["Object"], brick.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 3.0
    wave.inputs["Distortion"].default_value = 6.0
    nt.links.new(coord.outputs["Object"], wave.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 0.35
    nt.links.new(brick.outputs["Color"], mix.inputs[6])
    nt.links.new(wave.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], p.inputs["Base Color"])
    return m

def emission(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1)
    e.inputs["Strength"].default_value = strength
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs[0], o.inputs[0])
    return m

M_SEAT = velvet("SeatVelvet", (0.32, 0.018, 0.035))
M_SEAT_VIP = velvet("VipVelvet", (0.18, 0.03, 0.09))
M_FRAME = velvet("ChairShell", (0.09, 0.006, 0.014))
M_ARM = mat("Armrest", (0.12, 0.06, 0.03), rough=0.35, coat=0.3)
M_CARPET = add_bump(mat("Carpet", (0.07, 0.015, 0.03), rough=0.95), scale=400, strength=0.2)
M_RISER = mat("RiserFace", (0.03, 0.012, 0.02), rough=0.9)
M_WALL = add_bump(mat("Wall", (0.03, 0.018, 0.035), rough=0.9), scale=30, strength=0.05)
M_SLAT = mat("WoodSlat", (0.22, 0.1, 0.045), rough=0.45, coat=0.2)
M_CEIL = mat("Ceiling", (0.012, 0.008, 0.014), rough=1.0)
M_STAGE = wood_floor("StageWood")
M_SKIRT = mat("StageSkirt", (0.01, 0.008, 0.01), rough=0.7)
M_CURTAIN = velvet("Curtain", (0.25, 0.012, 0.06))
M_GOLD_LED = emission("GoldLED", (1.0, 0.72, 0.32), 22)
M_STEP = emission("StepLight", (1.0, 0.62, 0.25), 18)
M_SCONCE = emission("Sconce", (1.0, 0.68, 0.38), 14)
M_DOWN = emission("Downlight", (1.0, 0.85, 0.65), 6)
M_TRUSS = mat("Truss", (0.55, 0.55, 0.58), rough=0.3, metal=1.0)
M_BLACK = mat("BlackMetal", (0.02, 0.02, 0.022), rough=0.35, metal=0.6)
M_CHROME = mat("Chrome", (0.9, 0.9, 0.92), rough=0.12, metal=1.0)
M_DRUM = mat("DrumShell", (0.45, 0.03, 0.06), rough=0.2, coat=1.0)
M_HEAD = mat("DrumHead", (0.85, 0.82, 0.75), rough=0.5)
M_BRASS = mat("Cymbal", (0.75, 0.55, 0.2), rough=0.2, metal=1.0)

# ------------------------------------------------------------------ helpers
def cube(name, size, loc, material, bevel=0.0, segs=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segs
        mod.limit_method = "NONE"
    o.data.materials.append(material)
    return o

def cyl(name, r, depth, loc, material, verts=32, rot=(0, 0, 0), r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    return o

def join(objs, name):
    for o in objs:
        for m in list(o.modifiers):
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    j = bpy.context.active_object
    j.name = name
    return j

col_hidden = bpy.data.collections.new("Prototypes")
scene.collection.children.link(col_hidden)

# ------------------------------------------------------------------ chair prototype (faces +Y, the stage)
def make_chair(name, velvet_mat):
    parts = []
    parts.append(cube("cushion", (0.47, 0.45, 0.11), (0, 0.03, 0.45), velvet_mat, bevel=0.035))
    back = cube("back", (0.47, 0.09, 0.6), (0, -0.2, 0.8), velvet_mat, bevel=0.04, rot=(math.radians(-12), 0, 0))
    parts.append(back)
    parts.append(cube("shell", (0.49, 0.025, 0.64), (0, -0.255, 0.79), M_FRAME, bevel=0.01, rot=(math.radians(-12), 0, 0)))
    for sx in (-1, 1):
        parts.append(cube("arm", (0.06, 0.44, 0.045), (sx * 0.275, 0.01, 0.64), M_ARM, bevel=0.018))
        parts.append(cube("standard", (0.045, 0.36, 0.6), (sx * 0.275, -0.02, 0.31), M_FRAME, bevel=0.012))
    ch = join(parts, name)
    for p in ch.data.polygons:
        p.use_smooth = True
    ch.data.shade_auto_smooth(angle=math.radians(40)) if hasattr(ch.data, "shade_auto_smooth") else None
    bpy.context.view_layer.objects.active = ch
    try:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
    except Exception:
        pass
    for c in ch.users_collection:
        c.objects.unlink(ch)
    col_hidden.objects.link(ch)
    return ch

CHAIR = make_chair("Chair", M_SEAT)
CHAIR_VIP = make_chair("ChairVIP", M_SEAT_VIP)
col_hidden.hide_render = True
col_hidden.hide_viewport = True

seats_col = bpy.data.collections.new("Seats")
scene.collection.children.link(seats_col)

def place_chair(proto, x, y, z, name):
    o = bpy.data.objects.new(name, proto.data)
    o.location = B(x, y, z)
    seats_col.objects.link(o)
    return o

for s in H["seats"]:
    place_chair(CHAIR, s["x"], s["y"], s["z"], "S_" + s["id"])
vip_z = C["FRONT"]
for i in range(16):
    place_chair(CHAIR_VIP, (i - 7.5) * C["SEAT_W"], 0, vip_z, f"VIP_{i}")

# ------------------------------------------------------------------ floor, risers, aisles
last = max(r["z"] for r in H["rows"])
depth = last + 5
cube("FloorFront", (HALL_HALF * 2, depth, 0.1), B(0, -0.05, depth / 2), M_CARPET)
for r in H["rows"]:
    h = r["y"] + 0.02
    if h > 0.04:
        cube("Riser_" + r["row"], (HALL_HALF * 2 - 0.4, ROW_D + 0.6, h), B(0, h / 2 - 0.02, r["z"] + 0.25), M_CARPET)
        cube("RiserNose_" + r["row"], (HALL_HALF * 2 - 0.4, 0.04, 0.03), B(0, h - 0.01, r["z"] - 0.2 - 0.025), M_RISER)

# aisle step lights between centre and side blocks (positions from row L)
rowL = [s for s in H["seats"] if s["row"] == "L"]
xs = sorted(s["x"] for s in rowL)
gaps = sorted(((xs[i + 1] - xs[i]), (xs[i + 1] + xs[i]) / 2) for i in range(len(xs) - 1))[-2:]
aisles = [g[1] for g in gaps]
for r in H["rows"]:
    for ax in aisles:
        for off in (-0.42, 0.42):
            cube("Step", (0.16, 0.04, 0.03), B(ax + off, r["y"] + 0.05, r["z"] - 0.25), M_STEP)

# ------------------------------------------------------------------ walls, ceiling, back wall
length = depth + STAGE_D + 4
for sx in (-1, 1):
    cube("Wall", (0.3, length, CEIL), B(sx * (HALL_HALF + 0.15), CEIL / 2, (depth - STAGE_D) / 2), M_WALL)
    slat = cube("Slat", (0.07, 0.2, 9.0), B(sx * (HALL_HALF - 0.05), 5.3, 1.5), M_SLAT, bevel=0.01)
    arr = slat.modifiers.new("arr", "ARRAY")
    arr.count = int(depth / 0.45)
    arr.use_relative_offset = False
    arr.use_constant_offset = True
    arr.constant_offset_displace = (0, -0.45, 0)
    for i in range(int(depth / 6)):
        cube("Sconce", (0.06, 0.32, 0.85), B(sx * (HALL_HALF - 0.12), 3.3, 4 + i * 6), M_SCONCE, bevel=0.02)
cube("BackWall", (HALL_HALF * 2, 0.3, CEIL), B(0, CEIL / 2, depth + 0.2), M_WALL)
cube("Ceiling", (HALL_HALF * 2 + 1, length, 0.2), B(0, CEIL + 0.1, (depth - STAGE_D) / 2), M_CEIL)
for z in range(4, int(depth), 5):
    for x in range(-15, 16, 6):
        cyl("Down", 0.09, 0.02, B(x, CEIL - 0.01, z), M_DOWN, verts=16)

# ------------------------------------------------------------------ stage
stage_top = cube("Stage", (STAGE_W, STAGE_D, 0.12), B(0, STAGE_H - 0.06, -STAGE_D / 2), M_STAGE)
cube("StageBody", (STAGE_W, STAGE_D, STAGE_H - 0.12), B(0, (STAGE_H - 0.12) / 2, -STAGE_D / 2 - 0.02), M_SKIRT)
cube("LipLED", (STAGE_W, 0.04, 0.04), B(0, STAGE_H + 0.005, 0.02), M_GOLD_LED)
cube("LipLED2", (STAGE_W, 0.04, 0.04), B(0, 0.12, 0.05), M_GOLD_LED)

# proscenium curtains with folds
def curtain(name, width, height, loc, folds=14, amp=0.18):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=folds * 8, y_subdivisions=4, size=1, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.scale = (width, height, 1)
    bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices:
        v.co.z = math.sin(v.co.x / width * folds * 2 * math.pi) * amp
    o.rotation_euler = (math.radians(90), 0, 0)
    o.location = loc
    sol = o.modifiers.new("sol", "SOLIDIFY")
    sol.thickness = 0.03
    o.data.materials.append(M_CURTAIN)
    bpy.ops.object.shade_smooth()
    return o

for sx in (-1, 1):
    curtain("Leg", 3.4, CEIL, B(sx * (STAGE_W / 2 + 0.9), CEIL / 2, -0.3))
curtain("Valance", STAGE_W + 6, 2.8, B(0, CEIL - 1.5, -0.2), folds=40, amp=0.12)
cube("ValanceTrim", (STAGE_W + 6, 0.05, 0.05), B(0, CEIL - 2.92, 0.05), M_GOLD_LED)
curtain("Backdrop", STAGE_W + 2, CEIL, B(0, CEIL / 2, -STAGE_D + 0.2), folds=60, amp=0.1)

# LED wall
LED_W = 18.5
LED_H = LED_W / 2.4
led_img = bpy.data.images.load(os.path.join(HERE, "led.png"))
m_led = bpy.data.materials.new("LEDWall")
m_led.use_nodes = True
nt = m_led.node_tree
nt.nodes.clear()
tex = nt.nodes.new("ShaderNodeTexImage")
tex.image = led_img
em = nt.nodes.new("ShaderNodeEmission")
em.inputs["Strength"].default_value = 3.0
out = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(tex.outputs["Color"], em.inputs["Color"])
nt.links.new(em.outputs[0], out.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1, location=B(0, STAGE_H + 1.3 + LED_H / 2, -STAGE_D + 1.2), rotation=(math.radians(90), 0, 0))
led = bpy.context.active_object
led.name = "LED"
led.scale = (LED_W, LED_H, 1)
led.data.materials.append(m_led)
cube("LEDFrame", (LED_W + 0.4, 0.2, LED_H + 0.4), B(0, STAGE_H + 1.3 + LED_H / 2, -STAGE_D + 1.08), M_BLACK)

# band gear: drum riser + kit, keyboards, mic stands, wedges
SZ = -STAGE_D * 0.62
cube("DrumRiser", (4.0, 3.0, 0.5), B(0, STAGE_H + 0.25, SZ), M_SKIRT, bevel=0.02)
base = STAGE_H + 0.5
cyl("Kick", 0.28, 0.45, B(0, base + 0.3, SZ + 0.3), M_DRUM, rot=(0, 0, 0)).rotation_euler = (math.radians(90), 0, 0)
for dx, h, r in ((-0.45, 0.62, 0.17), (0.45, 0.62, 0.17), (-0.75, 0.5, 0.2), (0.8, 0.45, 0.22)):
    cyl("Tom", r, 0.25, B(dx, base + h, SZ + 0.1), M_DRUM)
    cyl("Head", r * 0.98, 0.005, B(dx, base + h + 0.128, SZ + 0.1), M_HEAD)
for dx, h in ((-0.9, 1.05), (0.95, 1.15), (0.3, 1.2)):
    cyl("Cymbal", 0.24, 0.01, B(dx, base + h, SZ + 0.25), M_BRASS, verts=48)
    cyl("CStand", 0.012, h, B(dx, base + h / 2, SZ + 0.25), M_CHROME, verts=8)
for kx in (-5.2, 5.2):
    cube("Keys", (1.3, 0.38, 0.1), B(kx, STAGE_H + 0.9, SZ + 2.2), M_BLACK, bevel=0.01)
    cube("KeysWhite", (1.2, 0.14, 0.01), B(kx, STAGE_H + 0.955, SZ + 2.3), mat("Ivory", (0.9, 0.88, 0.84), 0.3))
    for s in (-1, 1):
        cube("KStand", (0.03, 0.03, 1.0), B(kx + s * 0.3, STAGE_H + 0.45, SZ + 2.2), M_CHROME, rot=(0, math.radians(s * 25), 0))
for i in range(6):
    mx = (i - 2.5) * 2.6
    mz = -3.0 - abs(i - 2.5) * 0.35
    cyl("MicBase", 0.16, 0.02, B(mx, STAGE_H + 0.01, mz), M_BLACK)
    cyl("MicPole", 0.012, 1.5, B(mx, STAGE_H + 0.75, mz), M_CHROME, verts=12)
    cyl("Mic", 0.025, 0.18, B(mx, STAGE_H + 1.55, mz + 0.06), M_BLACK, verts=16, r2=0.018).rotation_euler = (math.radians(-55), 0, 0)
    w = cube("Wedge", (0.6, 0.45, 0.32), B(mx, STAGE_H + 0.16, -1.0), M_BLACK, bevel=0.02)
    w.rotation_euler = (math.radians(-25), 0, 0)

# truss with moving heads
TRUSS_Z = CEIL - 3.4
for tz in (-2.5, -8.0):
    for dy in (-0.18, 0.18):
        for dz in (-0.18, 0.18):
            cyl("TrussTube", 0.025, STAGE_W - 1, B(0, TRUSS_Z + dz, tz + dy), M_TRUSS, verts=10, rot=(0, math.radians(90), 0))
beam_cols = [(1.0, 0.75, 0.4), (1.0, 0.3, 0.65), (0.65, 0.4, 1.0), (1.0, 0.75, 0.4), (0.65, 0.4, 1.0), (1.0, 0.3, 0.65), (1.0, 0.75, 0.4)]
for i, colr in enumerate(beam_cols):
    x = (i - 3) * 3.0
    cyl("Head", 0.22, 0.45, B(x, TRUSS_Z - 0.45, -2.5), M_BLACK)
    cyl("Lens", 0.18, 0.01, B(x, TRUSS_Z - 0.68, -2.5), emission("Lens%d" % i, colr, 40))
    ld = bpy.data.lights.new("Beam%d" % i, "SPOT")
    ld.color = colr
    ld.energy = 24000
    ld.spot_size = math.radians(16)
    ld.spot_blend = 0.35
    ld.shadow_soft_size = 0.08
    lo = bpy.data.objects.new("Beam%d" % i, ld)
    lo.location = B(x, TRUSS_Z - 0.7, -2.5)
    tilt = (i - 3) * -0.07
    lo.rotation_euler = (math.radians(12) * (1 if i % 2 else -1), tilt, 0)
    scene.collection.objects.link(lo)

# ------------------------------------------------------------------ lighting
def area(name, loc, rot, size, energy, color):
    ld = bpy.data.lights.new(name, "AREA")
    ld.size = size
    ld.energy = energy
    ld.color = color
    o = bpy.data.objects.new(name, ld)
    o.location = loc
    o.rotation_euler = rot
    scene.collection.objects.link(o)
    return o

def spot(name, loc, target, energy, color, size_deg, blend=0.5, radius=0.3):
    ld = bpy.data.lights.new(name, "SPOT")
    ld.energy = energy
    ld.color = color
    ld.spot_size = math.radians(size_deg)
    ld.spot_blend = blend
    ld.shadow_soft_size = radius
    o = bpy.data.objects.new(name, ld)
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(o)
    return o

stage_c = B(0, STAGE_H, -STAGE_D / 2)
spot("FOH", B(0, 14, 20), stage_c, 120000, (1.0, 0.86, 0.68), 55, radius=1.0)
spot("SideL", B(-15, 11, 2), B(-4, STAGE_H, -5), 30000, (1.0, 0.35, 0.7), 40)
spot("SideR", B(15, 11, 2), B(4, STAGE_H, -5), 30000, (0.7, 0.35, 1.0), 40)
area("BackGlow", B(0, 9, -STAGE_D + 0.8), (math.radians(90), 0, 0), 20, 4000, (0.75, 0.25, 1.0))
area("HouseFill", B(0, CEIL - 0.5, depth / 2), (0, 0, 0), 30, 1800, (1.0, 0.7, 0.45))
# only the coloured truss beams should show in the haze
for ob in scene.objects:
    if ob.type == "LIGHT" and not ob.name.startswith("Beam"):
        for attr in ("visible_volume_scatter",):
            if hasattr(ob, attr):
                setattr(ob, attr, False)

# haze: thin everywhere, denser over the stage so the beams read
haze_mat = bpy.data.materials.new("Haze")
haze_mat.use_nodes = True
nt = haze_mat.node_tree
nt.nodes.clear()
vol = nt.nodes.new("ShaderNodeVolumePrincipled")
vol.inputs["Density"].default_value = 0.03
vol.inputs["Color"].default_value = (0.9, 0.85, 1.0, 1)
o = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(vol.outputs[0], o.inputs["Volume"])
hz = cube("HazeStage", (STAGE_W - 0.5, STAGE_D - 1.5, CEIL - 3.5), B(0, (CEIL - 3.5) / 2 + STAGE_H, -STAGE_D / 2 - 0.6), haze_mat)

world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.004, 0.002, 0.006, 1)

# ------------------------------------------------------------------ render settings
scene.render.engine = "CYCLES"
cy = scene.cycles
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            if any(d.type == kind for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == kind
                cy.device = "GPU"
                print("Using", kind)
                break
        except Exception as e:
            print("device", kind, e)
except Exception as e:
    print("GPU setup failed", e)
cy.samples = SAMPLES
cy.use_denoising = True
cy.max_bounces = 6
cy.diffuse_bounces = 3
cy.glossy_bounces = 3
cy.transmission_bounces = 2
cy.volume_bounces = 0
cy.volume_step_rate = 4.0
cy.caustics_reflective = False
cy.caustics_refractive = False
scene.view_settings.view_transform = "AgX"
try:
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
scene.view_settings.exposure = 0.3
scene.render.resolution_x = RES
scene.render.resolution_y = RES // 2
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_depth = "8"

cam_data = bpy.data.cameras.new("Pano")
cam_data.type = "PANO"
try:
    cam_data.panorama_type = "EQUIRECTANGULAR"
except Exception:
    cam_data.cycles.panorama_type = "EQUIRECTANGULAR"
cam = bpy.data.objects.new("Pano", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

if SAVE:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(SAVE))

views = H["viewpoints"]
if IDS:
    want = set(IDS.split(","))
    views = [v for v in views if v["id"] in want]
os.makedirs(OUT, exist_ok=True)
for v in views:
    # hide the chair the viewer is sitting in (and its neighbours' backs stay)
    cam.location = B(v["x"], v["y"], v["z"] + 0.12)
    cam.rotation_euler = (math.radians(90), 0, 0)  # looking at the stage (+Y)
    hidden = []
    for o in seats_col.objects:
        if (o.location.xy - cam.location.xy).length < 0.35:
            o.hide_render = True
            hidden.append(o)
    scene.render.filepath = os.path.join(OUT, v["id"] + ".png")
    bpy.ops.render.render(write_still=True)
    for o in hidden:
        o.hide_render = False
    print("RENDERED", v["id"])
