"""Blender pieces for the blog's cover pictures: materials, lights and props.

Z is up, things face -Y (the camera), and one unit is roughly the height of a phone's half.
Everything is modeled here. No downloaded models, no company's logo, and never our own logo on
money, because it reads as if we take the fee.
"""
import math
import os
import random

import bpy
import bmesh  # only there once bpy is loaded
from mathutils import Matrix, Vector

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../site'))
TAU = math.tau
C = dict(green='#14705a', deep='#0b4f3f', night='#0a2f2a', mint='#dcebe5', mint2='#b9dccf', mid='#46a085', cream='#efe4cf', paper='#f7f1e4',
         ink='#1c2024', gold='#e0a339', amber='#f0a83c', clay='#b9583f', brick='#a4553f', wood='#8a5a37', dark='#3a2619', white='#f6f6f2',
         leaf='#379a6a', leaf2='#66b577', sky='#8fc7cf', blue='#2c6f8f', pink='#e58f86', stone='#a9b3a9', iron='#1a2422', lamp='#ffbd77')

_mats, _fonts, _images = {}, {}, {}


def lin(h, a=1.0):
    h = C.get(h, h).lstrip('#')
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v) + (a,)


def reset(res=(1600, 900), samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear(); _fonts.clear(); _images.clear()
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .03
    s.cycles.use_denoising = True
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 6
    s.cycles.transparent_max_bounces = 20
    s.cycles.sample_clamp_indirect = 4
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = res
    s.view_settings.view_transform = 'Khronos PBR Neutral'  # keeps the app's green the app's green
    s.render.image_settings.file_format = 'PNG'
    return s


# ---- materials ----

def mat(color, rough=.6, metal=0, bump=.15, scale=18, vary=.12, coat=0, glow=0, sheen=0, key=''):
    """A painted surface: the color drifts a little, and fine grain catches the light."""
    k = (color, rough, metal, bump, scale, vary, coat, glow, sheen, key)
    if k in _mats:
        return _mats[k]
    m = bpy.data.materials.new(str(k)[:60])
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .08
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Base Color'].default_value = lin(color)
    if glow:
        b.inputs['Emission Color'].default_value = lin(color)
        b.inputs['Emission Strength'].default_value = glow
    if vary or bump:
        co = n.new('ShaderNodeTexCoord')
        t = n.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value = scale * .12
        t.inputs['Detail'].default_value = 6
        l.new(co.outputs['Object'], t.inputs['Vector'])
        if vary:
            h = n.new('ShaderNodeHueSaturation')
            h.inputs['Color'].default_value = lin(color)
            r = n.new('ShaderNodeMapRange')
            r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .3, .7
            r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = 1 - vary, 1 + vary
            l.new(t.outputs['Fac'], r.inputs['Value'])
            l.new(r.outputs['Result'], h.inputs['Value'])
            l.new(h.outputs['Color'], b.inputs['Base Color'])
        if bump:
            g = n.new('ShaderNodeTexNoise')
            g.inputs['Scale'].default_value = scale
            g.inputs['Detail'].default_value = 8
            g.inputs['Roughness'].default_value = .65
            l.new(co.outputs['Object'], g.inputs['Vector'])
            u = n.new('ShaderNodeBump')
            u.inputs['Strength'].default_value = bump
            u.inputs['Distance'].default_value = .05
            l.new(g.outputs['Fac'], u.inputs['Height'])
            l.new(u.outputs['Normal'], b.inputs['Normal'])
    _mats[k] = m
    return m


def gold():
    return mat('gold', .28, 1, .06, 40, .1)


def wood(color='wood', scale=1.0):
    k = ('wood', color, scale)
    if k in _mats:
        return _mats[k]
    m = bpy.data.materials.new('wood')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = .55
    co, mp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (.7 * scale, 7 * scale, 7 * scale)
    w = n.new('ShaderNodeTexNoise')
    w.inputs['Scale'].default_value = 2.2
    w.inputs['Detail'].default_value = 9
    w.inputs['Distortion'].default_value = 1.4
    r = n.new('ShaderNodeValToRGB')
    a = lin(color)
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .3, .72
    r.color_ramp.elements[0].color = (a[0] * .45, a[1] * .42, a[2] * .4, 1)
    r.color_ramp.elements[1].color = (min(1, a[0] * 1.45), min(1, a[1] * 1.45), min(1, a[2] * 1.4), 1)
    u = n.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = .25
    u.inputs['Distance'].default_value = .03
    l.new(co.outputs['Object'], mp.inputs['Vector'])
    l.new(mp.outputs['Vector'], w.inputs['Vector'])
    l.new(w.outputs['Fac'], r.inputs['Fac'])
    l.new(r.outputs['Color'], b.inputs['Base Color'])
    l.new(w.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    _mats[k] = m
    return m


def brick(color='brick', scale=2.2):
    k = ('brick', color, scale)
    if k in _mats:
        return _mats[k]
    m = bpy.data.materials.new('brick')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = .9
    co, mp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (math.pi / 2, 0, 0)
    t = n.new('ShaderNodeTexBrick')
    a = lin(color)
    t.inputs['Color1'].default_value = a
    t.inputs['Color2'].default_value = (a[0] * .6, a[1] * .55, a[2] * .55, 1)
    t.inputs['Mortar'].default_value = lin('#cbbfae')
    t.inputs['Scale'].default_value = scale
    t.inputs['Mortar Size'].default_value = .018
    u = n.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = .7
    u.inputs['Distance'].default_value = .03
    u.invert = True
    l.new(co.outputs['Object'], mp.inputs['Vector'])
    l.new(mp.outputs['Vector'], t.inputs['Vector'])
    l.new(t.outputs['Color'], b.inputs['Base Color'])
    l.new(t.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    _mats[k] = m
    return m


def glass(color='#ffffff', rough=.02):
    k = ('glass', color, rough)
    if k not in _mats:
        m = bpy.data.materials.new('glass')
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        g, t, mix, lp = n.new('ShaderNodeBsdfGlossy'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeMixShader'), n.new('ShaderNodeLayerWeight')
        g.inputs['Roughness'].default_value = rough
        t.inputs['Color'].default_value = lin(color)
        # The same from both sides. A real Fresnel turns the inside of a jar black.
        lp.inputs['Blend'].default_value = .12
        l.new(lp.outputs['Facing'], mix.inputs['Fac'])
        l.new(t.outputs['BSDF'], mix.inputs[1])
        l.new(g.outputs['BSDF'], mix.inputs[2])
        l.new(mix.outputs['Shader'], n['Material Output'].inputs['Surface'])
        _mats[k] = m
    return _mats[k]


def picture(path, glow=0, rough=.5, alpha=False):
    """A flat image, such as a phone's screen or a printed page."""
    k = ('picture', path, glow, rough, alpha)
    if k in _mats:
        return _mats[k]
    m = bpy.data.materials.new('picture')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    t = n.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path if os.path.isabs(path) else os.path.join(SITE, path))
    t.extension = 'EXTEND'
    b.inputs['Roughness'].default_value = rough
    if glow:
        # A screen makes its own light. Lit from outside as well, its words wash out.
        l.new(t.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = glow
        b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        b.inputs['Specular IOR Level'].default_value = .25
    else:
        l.new(t.outputs['Color'], b.inputs['Base Color'])
    if alpha:
        l.new(t.outputs['Alpha'], b.inputs['Alpha'])
    _mats[k] = m
    return m


# ---- shapes ----

def link(ob, m=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=1, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    ob.location, ob.rotation_euler = loc, rot
    ob.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    if m and ob.data is not None:
        ob.data.materials.clear()
        ob.data.materials.append(m)
    if parent:
        ob.parent = parent
    return ob


def empty(loc=(0, 0, 0), rot=(0, 0, 0), scale=1, parent=None):
    return link(bpy.data.objects.new('group', None), None, loc, rot, scale, parent)


def from_bm(bm, smooth=True):
    me = bpy.data.meshes.new('m')
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.shade_smooth()
    return me


def box(size, m, loc=(0, 0, 0), rot=(0, 0, 0), r=.03, parent=None, seg=4):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    ob = link(bpy.data.objects.new('box', from_bm(bm, r > 0)), m, loc, rot, 1, parent)
    if r:
        b = ob.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.limit_method = min(r, min(size) * .49), seg, 'NONE'
        b.harden_normals = False
        ob.modifiers.new('n', 'WEIGHTED_NORMAL').keep_sharp = False
    return ob


def cyl(r1, h, m, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, bevel=.02, seg=64, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r1 if r2 is None else r2, depth=h)
    ob = link(bpy.data.objects.new('cyl', from_bm(bm)), m, loc, rot, 1, parent)
    if bevel:
        b = ob.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.angle_limit = bevel, 3, math.radians(40)
    ob.modifiers.new('n', 'WEIGHTED_NORMAL')
    return ob


def ball(r, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), seg=48, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    return link(bpy.data.objects.new('ball', from_bm(bm)), m, loc, rot, scale, parent)


def tube(points, r, m, loc=(0, 0, 0), rot=(0, 0, 0), radii=None, smooth=True, cyclic=False, parent=None, res=12):
    cu = bpy.data.curves.new('t', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', r, 6, True
    s = cu.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(points) - 1)
        for i, (p, q) in enumerate(zip(s.bezier_points, points)):
            p.co, p.handle_left_type, p.handle_right_type = q, 'AUTO', 'AUTO'
            p.radius = radii[i] if radii else 1
    else:
        s.points.add(len(points) - 1)
        for p, q in zip(s.points, points):
            p.co = (*q, 1)
    s.resolution_u, s.use_cyclic_u = res, cyclic
    return link(bpy.data.objects.new('tube', cu), m, loc, rot, 1, parent)


def font(w=700):
    name = {500: '500Medium', 600: '600SemiBold', 700: '700Bold', 800: '800ExtraBold'}[w]
    if w not in _fonts:
        _fonts[w] = bpy.data.fonts.load(os.path.join(SITE, f'fonts/PlusJakartaSans_{name}.ttf'))
    return _fonts[w]


def text(s, size, m, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), depth=.05, bevel=.012, w=700, width=None, align='CENTER', parent=None):
    """Solid letters. `width` shrinks them to fit."""
    cu = bpy.data.curves.new('text', 'FONT')
    cu.body, cu.size, cu.font = s, size, font(w)
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = depth, bevel, 3
    cu.offset = -bevel  # or the bevel fattens the letters until they touch
    cu.align_x, cu.align_y, cu.space_character = align, 'CENTER', 1.0
    ob = link(bpy.data.objects.new('text', cu), m, loc, rot, 1, parent)
    if width:
        bpy.context.view_layer.update()
        if ob.dimensions.x > width:
            cu.size = size * width / ob.dimensions.x
    return ob


def outline(pts, depth, m, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), bevel=.02, parent=None):
    """A flat shape cut from (x, y) points, with thickness."""
    cu = bpy.data.curves.new('o', 'CURVE')
    cu.dimensions, cu.fill_mode, cu.extrude, cu.bevel_depth, cu.bevel_resolution = '2D', 'BOTH', depth / 2, bevel, 3
    s = cu.splines.new('POLY')
    s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts):
        p.co = (q[0], q[1], 0, 1)
    s.use_cyclic_u = True
    return link(bpy.data.objects.new('o', cu), m, loc, rot, 1, parent)


def rounded(w, h, r, n=12):
    out = []
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 1), (-w / 2 + r, -h / 2 + r, 2), (w / 2 - r, -h / 2 + r, 3)):
        out += [(cx + r * math.cos((a + i / n) * math.pi / 2), cy + r * math.sin((a + i / n) * math.pi / 2)) for i in range(n + 1)]
    return out


def plate(w, h, m, loc=(0, 0, 0), rot=(0, 0, 0), r=0, crop=None, bend=None, parent=None, nx=1, ny=1):
    """An upright sheet facing -Y with the picture on it. `bend(u, v)` moves it off the plane."""
    me = bpy.data.meshes.new('plate')
    if r:
        pts = rounded(w, h, r)
        verts, faces = [(x, 0, y) for x, y in pts], [tuple(range(len(pts)))]
    else:
        verts = [((i / nx - .5) * w, bend(i / nx, j / ny) if bend else 0, (j / ny - .5) * h) for j in range(ny + 1) for i in range(nx + 1)]
        faces = [(a, a + 1, a + nx + 2, a + nx + 1) for j in range(ny) for i in range(nx) for a in (j * (nx + 1) + i,)]
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new()
    x0, y0, x1, y1 = crop or (0, 0, 1, 1)
    for lo in me.loops:
        v = me.vertices[lo.vertex_index].co
        uv.data[lo.index].uv = (x0 + (v.x / w + .5) * (x1 - x0), y0 + (v.z / h + .5) * (y1 - y0))
    if not r:
        me.shade_smooth()
    return link(bpy.data.objects.new('plate', me), m, loc, rot, 1, parent)


def scatter(proto, places, parent=None):
    """Copies that share one mesh: (location, rotation, scale)."""
    out = []
    for loc, rot, sc in places:
        ob = bpy.data.objects.new('copy', proto.data)
        for md in proto.modifiers:
            q = ob.modifiers.new(md.name, md.type)
            for a in ('width', 'segments', 'limit_method', 'angle_limit', 'thickness'):
                if hasattr(md, a):
                    setattr(q, a, getattr(md, a))
        out.append(link(ob, None, loc, rot, sc, parent))
    return out


# ---- light and camera ----

def camera(at, look, lens=50, focus=None, stop=4.0):
    cam = bpy.data.cameras.new('cam')
    cam.lens = lens * .86
    ob = link(bpy.data.objects.new('cam', cam), None, at)
    ob.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    if focus:
        cam.dof.use_dof = True
        cam.dof.focus_distance = (Vector(focus) - Vector(at)).length
        cam.dof.aperture_fstop = stop
    bpy.context.scene.camera = ob
    return ob


def area(at, look, size, power, color='#ffffff'):
    li = bpy.data.lights.new('a', 'AREA')
    li.size, li.energy, li.color = size, power, lin(color)[:3]
    ob = link(bpy.data.objects.new('a', li), None, at)
    ob.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    return ob


def lamp(at, power, color='lamp', r=.08):
    li = bpy.data.lights.new('p', 'POINT')
    li.energy, li.color, li.shadow_soft_size = power, lin(color)[:3], r
    return link(bpy.data.objects.new('p', li), None, at)


def world(top, bottom, strength=1.0):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    co, sp, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.0, .55
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = lin(bottom), lin(top)
    l.new(co.outputs['Generated'], sp.inputs['Vector'])
    l.new(sp.outputs['Z'], r.inputs['Fac'])
    bg = n.get('Background') or n.new('ShaderNodeBackground')
    out = n.get('World Output') or n.new('ShaderNodeOutputWorld')
    l.new(r.outputs['Color'], bg.inputs['Color'])
    l.new(bg.outputs['Background'], out.inputs['Surface'])
    bg.inputs['Strength'].default_value = strength


def sweep(color, depth=9, m=None, z=0):
    """A studio floor that curves up into the wall."""
    pts = [(-14, 0)] + [(depth - 3 + 3 * math.sin(a), 3 - 3 * math.cos(a)) for a in (i / 16 * math.pi / 2 for i in range(17))] + [(depth, 30)]
    me = bpy.data.meshes.new('sweep')
    verts = [(x, y, z) for y, z in pts for x in (-40, 40)]
    me.from_pydata(verts, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)])
    me.shade_smooth()
    return link(bpy.data.objects.new('sweep', me), m or mat(color, .85, bump=.12, scale=9, vary=.03), (0, 0, z))


def studio(color='mint', key=1100, warm='#fff0dc', fill='#cfeee4', z=0):
    """Daylight in a paper-colored room."""
    world('#ffffff', '#dfeee9', .85)
    sweep(color, z=z)
    area((-5.5, -6, 8), (0, 0, 1), 4, key, warm)
    area((7, -4, 4), (0, 0, 1), 6, key * .22, fill)
    area((2, 6.5, 7), (0, 0, 1), 3, key * .4, '#ffffff')


def sun(rot, power, color='#fff1d8', soft=.03):
    li = bpy.data.lights.new('sun', 'SUN')
    li.energy, li.color, li.angle = power, lin(color)[:3], soft
    return link(bpy.data.objects.new('sun', li), None, (0, 0, 20), rot)


def day(ground='#6fb35f', sky=('#4fa9d6', '#dff3f2'), light='#fff0d2', power=3.6, strength=.8, rot=(.85, .1, -.65)):
    """Outdoors in the sun."""
    world(sky[0], sky[1], strength)
    if ground:
        link(bpy.data.objects.new('ground', plane_mesh(60)), mat(ground, .95, bump=.4, scale=5, vary=.2))
    sun(rot, power, light)


def dusk(ground='#2a7a5c', sky=('#0c4644', '#4fb59c'), strength=.75):
    """The film's evening: green air, a low moon, and warm light from the windows."""
    world(sky[0], sky[1], strength)
    if ground:
        link(bpy.data.objects.new('ground', plane_mesh(60)), mat(ground, .95, bump=.4, scale=5, vary=.25))
    area((-7, -5, 9), (0, 0, 1), 5, 900, '#b9ecdc')
    area((8, 6, 6), (0, 0, 1), 5, 700, '#8fdcca')


def plane_mesh(s):
    me = bpy.data.meshes.new('g')
    me.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    return me


# ---- props ----

def coin(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, sign='$', parent=None):
    """Radius .32, lying flat. Copies of one mesh, so a pile of hundreds is cheap."""
    k = 'coin' + sign
    if k not in _images:
        m = gold()
        bm = bmesh.new()
        n, r, h = 120, .32, .035
        prof = [(0, h - .012), (r * .8, h - .012), (r * .84, h), (r * .95, h), (r, h - .012), (r, 0)]
        prof += [(a, -b) for a, b in reversed(prof[:-1])]
        rings = []
        for i in range(n):
            a = i / n * TAU
            rings.append([bm.verts.new(((q * (.985 if q == r and i % 2 else 1)) * math.cos(a), (q * (.985 if q == r and i % 2 else 1)) * math.sin(a), z)) for q, z in prof[1:-1]])
        for i in range(n):
            A, B = rings[i], rings[(i + 1) % n]
            for j in range(len(A) - 1):
                bm.faces.new((A[j], A[j + 1], B[j + 1], B[j]))
        bm.faces.new([R[0] for R in rings])
        bm.faces.new([R[-1] for R in reversed(rings)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        base = bpy.data.objects.new('c', from_bm(bm, False))
        cu = bpy.data.curves.new('s', 'FONT')
        cu.body, cu.size, cu.font, cu.extrude, cu.bevel_depth, cu.align_x, cu.align_y = sign, .42, font(700), .008, .004, 'CENTER', 'CENTER'
        t = bpy.data.objects.new('s', cu)
        bpy.context.scene.collection.objects.link(t)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(t)
        bm = bmesh.new()
        bm.from_mesh(base.data)
        for flip in (False, True):
            q = me.copy()
            q.transform((Matrix.Rotation(math.pi, 4, 'Y') if flip else Matrix.Identity(4)) @ Matrix.Translation((0, 0, h - .014)))
            bm.from_mesh(q)
        out = bpy.data.meshes.new('coin')
        bm.to_mesh(out)
        bm.free()
        out.materials.clear()
        out.materials.append(m)
        for p in out.polygons:
            p.material_index = 0
        _images[k] = out
    return link(bpy.data.objects.new('coin', _images[k]), None, loc, rot, s, parent)


def stack(n, loc, seed=0, s=1.0, sign='$', parent=None):
    q = random.Random(seed)
    return [coin((loc[0] + q.uniform(-.02, .02) * s, loc[1] + q.uniform(-.02, .02) * s, loc[2] + (.036 + i * .072) * s), (0, 0, q.uniform(0, 6)), s, sign, parent) for i in range(n)]


def spill(n, center, spread, seed=0, s=1.0, sign='$'):
    q = random.Random(seed)
    for i in range(n):
        a, r = q.uniform(0, TAU), abs(q.gauss(0, spread))
        coin((center[0] + math.cos(a) * r, center[1] + math.sin(a) * r * .7, center[2] + .036 * s + i * .0012), (q.uniform(-.04, .04), q.uniform(-.04, .04), q.uniform(0, 6)), s, sign)


def phone(screen=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, body='#20302c', glow=.9, crop=None, m=None):
    """1.7 by 3.5, standing, its screen facing -Y."""
    g = empty(loc, rot, s)
    w, h, d = 1.7, 3.56, .17
    frame = outline(rounded(w, h, .27, 16), d - .06, mat(body, .3, .85, .02), bevel=.03, parent=g)
    outline(rounded(w - .06, h - .06, .245, 16), .012, mat('#050807', .08, 0, 0, vary=0, coat=1), (0, -d / 2 - .002, 0), bevel=.004, parent=g)
    plate(w - .16, h - .16, m or picture(screen, glow, .25), (0, -d / 2 - .0125, 0), r=.2, crop=crop, parent=g)
    outline(rounded(.44, .115, .057, 10), .004, mat('#020303', .1, 0, 0, vary=0), (0, -d / 2 - .015, h / 2 - .22), bevel=.001, parent=g)
    for x, z, l in ((w / 2 + .022, .55, .5), (-w / 2 - .022, .95, .2), (-w / 2 - .022, .55, .34), (-w / 2 - .022, .1, .34)):
        box((.03, .06, l), mat(body, .3, .85, .02), (x, 0, z), r=.012, parent=g)
    return g


def leaf_mesh():
    """An oval leaf, folded along its middle, its tip bending down."""
    if 'leaf' not in _images:
        nx, ny, vs = 4, 8, []
        for j in range(ny + 1):
            v = j / ny
            w = .36 * math.sin(math.pi * min(1, v * .97 + .02)) ** .75 * (1 - .25 * v)
            for i in range(nx + 1):
                u = i / nx * 2 - 1
                vs.append((u * w, v * 1.15, abs(u) * w * .38 - .22 * v * v + .03 * math.sin(v * 9) * abs(u)))
        me = bpy.data.meshes.new('leaf')
        me.from_pydata(vs, [], [(a, a + 1, a + nx + 2, a + nx + 1) for j in range(ny) for i in range(nx) for a in (j * (nx + 1) + i,)])
        me.shade_smooth()
        _images['leaf'] = me
    return _images['leaf']


def foliage(center, radius, n, m, seed=0, size=.2, squash=1.0, parent=None):
    """A bush or a treetop: hundreds of leaves on a ball."""
    q = random.Random(seed)
    key = f'leaf{m.name}'
    if key not in _images:
        me = leaf_mesh().copy()
        me.materials.clear()
        me.materials.append(m)
        _images[key] = me
    n, size = int(n * 2.4), size * .72
    for i in range(n):
        v = Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized()
        r = radius * (.62 + .42 * q.random()) * (1 + .16 * math.sin(v.x * 5 + seed) * math.cos(v.z * 6))
        p = Vector(center) + Vector((v.x * r, v.y * r, v.z * r * squash))
        e = (v + Vector((q.uniform(-.6, .6), q.uniform(-.6, .6), q.uniform(-.9, .3)))).to_track_quat('Y', 'Z').to_euler()
        link(bpy.data.objects.new('l', _images[key]), None, p, e, size * q.uniform(.7, 1.25), parent)
    ball(radius * .72, mat('#1c5a41', .95, bump=1, scale=14, vary=.3), center, (1, 1, squash), parent=parent)


def tree(loc, s=1.0, seed=0, n=420, color='leaf'):
    g = empty(loc, scale=s)
    tube([(0, 0, 0), (.05, 0, .8), (-.03, 0, 1.5), (.02, 0, 2.2)], .11, wood('#5a3d2a'), radii=[1.5, 1, .8, .5], parent=g)
    for a, b, c in ((-.5, .1, 2.0), (.45, -.1, 2.1), (.1, .3, 2.3)):
        tube([(0, 0, 1.3), (a * .5, b * .5, 1.65), (a, b, c)], .05, wood('#5a3d2a'), radii=[1, .8, .4], parent=g)
    foliage((0, 0, 2.55), .85, n, mat(color, .7, bump=0, vary=.35, scale=30), seed, .19, .92, g)
    foliage((-.55, -.1, 2.15), .5, n // 3, mat('leaf2', .7, bump=0, vary=.3, scale=30), seed + 1, .17, .9, g)
    foliage((.55, -.1, 2.25), .5, n // 3, mat(color, .7, bump=0, vary=.35, scale=30), seed + 2, .17, .9, g)
    return g


def pine(loc, s=1.0, seed=0, color='#1f6048'):
    g = empty(loc, scale=s)
    cyl(.09, .7, wood('#5a3d2a'), (0, 0, .35), parent=g)
    for i in range(5):
        foliage((0, 0, .75 + i * .42), .62 - i * .11, 110 - i * 14, mat(color, .75, bump=0, vary=.35, scale=30), seed + i, .17, .5, g)
    return g


def grass(area_, n, seed=0, h=.18, color='#2f8a5c', avoid=()):
    """Blades over (x0, x1, y0, y1)."""
    q = random.Random(seed)
    k = 'grass' + color
    if k not in _images:
        me = bpy.data.meshes.new('grass')
        vs, fs = [], []
        r = random.Random(3)
        for i in range(9):
            a, x, y, t = r.uniform(0, TAU), r.uniform(-.1, .1), r.uniform(-.1, .1), r.uniform(.6, 1.1)
            c, s_, b = math.cos(a) * .012, math.sin(a) * .012, len(vs)
            lx, ly = r.uniform(-.35, .35) * t, r.uniform(-.35, .35) * t
            vs += [(x - c, y - s_, 0), (x + c, y + s_, 0), (x + lx * .4 + c * .7, y + ly * .4 + s_ * .7, t * .6), (x + lx * .4 - c * .7, y + ly * .4 - s_ * .7, t * .6), (x + lx, y + ly, t)]
            fs += [(b, b + 1, b + 2, b + 3), (b + 3, b + 2, b + 4)]
        me.from_pydata(vs, [], fs)
        me.materials.append(mat(color, .7, bump=0, vary=.3, scale=20))
        _images[k] = me
    x0, x1, y0, y1 = area_
    for _ in range(n):
        x, y = q.uniform(x0, x1), q.uniform(y0, y1)
        if any(a <= x <= b and c <= y <= d for a, b, c, d in avoid):
            continue
        link(bpy.data.objects.new('g', _images[k]), None, (x, y, 0), (0, 0, q.uniform(0, 6)), (1, 1, h * q.uniform(.6, 1.4)))


def flower(loc, color='pink', s=1.0, seed=0, stem=.3, parent=None):
    q = random.Random(seed)
    g = empty(loc, (q.uniform(-.2, .2), q.uniform(-.2, .2), q.uniform(0, 6)), s, parent)
    tube([(0, 0, 0), (.02, 0, stem * .5), (0, 0, stem)], .008, mat('leaf', .7, bump=0), parent=g)
    for i in range(6):
        a = i / 6 * TAU
        ball(.045, mat(color, .6, bump=0, vary=.1), (math.cos(a) * .052, math.sin(a) * .052, stem), (1, .7, .35), (0, 0, a), 16, g)
    ball(.03, mat('amber', .6, bump=0), (0, 0, stem + .012), seg=16, parent=g)


def plant(loc, s=1.0, seed=0, pot='clay', kind='leaf', parent=None):
    q = random.Random(seed)
    g = empty(loc, scale=s, parent=parent)
    cyl(.24, .42, mat(pot, .8, bump=.25), (0, 0, .21), r2=.32, bevel=.015, parent=g)
    cyl(.35, .09, mat(pot, .8, bump=.25), (0, 0, .43), bevel=.02, parent=g)
    cyl(.3, .02, mat('dark', 1, bump=.8, scale=40), (0, 0, .47), parent=g)
    for i in range(16):
        a, l, t = i * 2.4, q.uniform(.55, 1.05), q.uniform(.25, .75)
        me = leaf_mesh()
        k = f'big{kind}'
        if k not in _images:
            _images[k] = me.copy()
            _images[k].materials.append(mat(kind, .5, bump=0, vary=.25, scale=20, coat=.2))
        tip = Vector((math.cos(a) * l * t, math.sin(a) * l * t, .47 + l * .75))
        tube([(math.cos(a) * .05, math.sin(a) * .05, .45), tuple(tip * .55 + Vector((0, 0, .27))), tuple(tip)], .011, mat('leaf', .6, bump=0), parent=g)
        e = Vector((math.cos(a), math.sin(a), q.uniform(-.1, .7))).to_track_quat('Y', 'Z').to_euler()
        link(bpy.data.objects.new('pl', _images[k]), None, tip, e, q.uniform(.38, .55), g)
    return g


def bulbs(a, b, sag, n, parent=None, glow=4):
    pts = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)) for t in (i / (n + 1) for i in range(n + 2))]
    tube(pts, .012, mat('iron', .7, bump=0), parent=parent)
    for x, y, z in pts[1:-1]:
        cyl(.02, .05, mat('iron', .5, bump=0), (x, y, z - .03), bevel=.004, seg=12, parent=parent)
        ball(.045, mat('#ffcf94', .4, bump=0, vary=0, glow=glow), (x, y, z - .09), (1, 1, 1.15), seg=16, parent=parent)


def roof(w, run, pitch, m, loc, flip, parent):
    """One slope of clay tiles, each its own piece."""
    q = random.Random(int(w * 100) + flip)
    k = f'tile{m.name}'
    if k not in _images:
        bm = bmesh.new()
        n = 10
        ring = [[bm.verts.new((math.cos(i / n * math.pi) * rr * (1 if y else 1.12), y, math.sin(i / n * math.pi) * rr * .8)) for i in range(n + 1)] for y, rr in ((0, .1), (.36, .1), (.36, .082), (0, .082))]
        for a in range(4):
            for i in range(n):
                bm.faces.new((ring[a][i], ring[a][i + 1], ring[(a + 1) % 4][i + 1], ring[(a + 1) % 4][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        _images[k] = from_bm(bm)
        _images[k].materials.append(m)
    g = empty(loc, (0, 0, math.pi if flip else 0), parent=parent)
    slope = empty((0, 0, 0), (pitch, 0, 0), parent=g)
    L = run / math.cos(pitch)
    box((w, L, .08), mat('#6f3526', .9), (0, -L / 2, -.05), r=.01, parent=slope)
    cols, rows = int(w / .19), int(L / .28) + 1
    for r in range(rows):
        for c in range(cols + 1):
            link(bpy.data.objects.new('tile', _images[k]), None, ((c - cols / 2) * w / cols, -L - .05 + r * .28, .02 + q.uniform(0, .012)), (-.07, q.uniform(-.05, .05), q.uniform(-.03, .03)), 1, slope)


def window(w, h, loc, parent, trim='white', shutters='green', glow=1.6, box_=True, seed=0, light='#f9a855', people=False, d=.5):
    """A lit room behind glass: curtains, a lamp, a shelf, and sometimes someone at home."""
    q = random.Random(seed)
    g = empty(loc, parent=parent)
    t = mat(trim, .6)
    for x, z, a, b in ((0, h / 2, w + .2, .1), (0, -h / 2, w + .2, .1), (-w / 2, 0, .1, h), (w / 2, 0, .1, h), (0, 0, .05, h), (0, h * .16, w, .045)):
        box((a, .13, b), t, (x, -.04, z), r=.015, parent=g)
    box((w + .32, .2, .07), t, (0, -.08, -h / 2 - .06), r=.02, parent=g)
    plate(w, h, mat(light, 1, bump=0, vary=.25, scale=6, glow=glow), (0, .012, 0), parent=g)
    plate(w, h, glass(), (0, -.06, 0), parent=g)
    for sx in (-1, 1):
        plate(w * .26, h, mat('#d9705a' if seed % 2 else '#e9d9b8', .9, bump=.1, sheen=.4), (sx * w * .38, -.028, 0), bend=lambda u, v: math.sin(u * 28) * .015, nx=48, ny=2, parent=g)
    if people:
        dark = mat('#2a1712', 1, bump=0)
        for x, s in ((-w * .2, .95), (w * .02, .62), (w * .2, 1.05)):
            ball(h * .13 * s, dark, (x, -.008, -h * .16 + h * .22 * s), (1, .1, 1.15), seg=24, parent=g)
            ball(h * .2 * s, dark, (x, -.006, -h * .5 + h * .16 * s), (1.05, .06, 1.35), seg=24, parent=g)
            ball(h * .06 * s, dark, (x + .02, -.008, -h * .16 + h * .4 * s), (1, .1, 1), seg=16, parent=g)
    if shutters:
        for sx in (-1, 1):
            x = sx * (w / 2 + .1 + w * .16)
            box((w * .3, .06, h + .08), mat(shutters, .6), (x, -.04, 0), r=.015, parent=g)
            for i in range(int(h / .085)):
                box((w * .23, .04, .05), mat(shutters, .55, vary=.2), (x, -.075, -h / 2 + .07 + i * .085), (.5, 0, 0), .008, g)
    if box_:
        box((w + .1, .26, .2), wood('#7a4a2c'), (0, -.2, -h / 2 - .2), r=.02, parent=g)
        for i in range(int(w * 26)):
            x, y = q.uniform(-w / 2, w / 2), q.uniform(-.28, -.1)
            flower((x, y, -h / 2 - .12), q.choice(['pink', 'white', 'clay', 'amber']), q.uniform(.7, 1.05), i, q.uniform(.12, .24), g)
        foliage((0, -.2, -h / 2 - .08), .14, int(w * 90), mat('leaf', .7, bump=0, vary=.3, scale=30), seed, .09, .7, g)
        for i in range(int(w * 60)):
            link(bpy.data.objects.new('l', next(v for k, v in _images.items() if k.startswith('leafM') or k.startswith("leaf('leaf'"))), None, (q.uniform(-w / 2, w / 2), q.uniform(-.34, -.1), -h / 2 - .1 + q.uniform(-.05, .06)), (q.uniform(-1, 1), q.uniform(-1, 1), q.uniform(0, 6)), .1, g)
    return g


def door(w, h, loc, parent, color='#5c3522', lit=True):
    g = empty(loc, parent=parent)
    box((w + .18, .12, h + .1), mat('white', .6), (0, 0, h / 2 + .03), r=.02, parent=g)
    box((w, .12, h), wood(color), (0, -.03, h / 2), r=.015, parent=g)
    for sx in (-1, 1):
        for z, k in ((h * .25, h * .32), (h * .62, h * .26)):
            box((w * .34, .05, k), wood(color), (sx * w * .22, -.085, z), r=.025, parent=g)
    if lit:
        plate(w * .74, h * .13, mat('#ffc684', 1, bump=0, glow=3), (0, -.095, h * .87), parent=g)
    ball(.045, gold(), (w * .37, -.14, h * .47), seg=24, parent=g)
    for i in range(3):
        box((w + .4 + i * .2, .26, .1), mat('stone', .95, bump=.4), (0, -.16 - i * .22, .02 - i * .0 + (2 - i) * .07 - .06), r=.02, parent=g)
    return g


def lantern(loc, parent=None, power=18):
    g = empty(loc, parent=parent)
    box((.05, .12, .2), mat('iron', .5, .5), (0, -.03, 0), r=.01, parent=g)
    tube([(0, -.06, .08), (0, -.18, .16), (0, -.24, .1)], .014, mat('iron', .5, .5), parent=g)
    cyl(.1, .07, mat('iron', .5, .5), (0, -.24, .08), r2=.03, seg=4, bevel=.005, parent=g)
    box((.12, .12, .17), mat('#ffd7a0', .5, bump=0, vary=0, glow=4), (0, -.24, -.045), r=.01, parent=g)
    box((.15, .15, .02), mat('iron', .5, .5), (0, -.24, -.14), r=.005, parent=g)
    p = lamp((0, -.42, -.05), power)
    p.parent = g
    return g


def house(loc=(0, 0, 0), rot=0, s=1.0, wall='#efe3cb', tile='clay', shutters='green', people=True, seed=0):
    """Three units wide: stucco, clay tiles, a lit window over flowers, a door with steps."""
    g = empty(loc, (0, 0, rot), s)
    W, D, H, P = 3.4, 2.4, 1.9, .62
    st = mat(wall, .95, bump=.55, scale=26, vary=.07)
    box((W, D, H), st, (0, 0, H / 2), r=.03, parent=g)
    rise = (D / 2) * math.tan(P)
    me = bpy.data.meshes.new('gable')
    x = W / 2
    me.from_pydata([(-x, -D / 2, 0), (-x, D / 2, 0), (-x, 0, rise), (x, -D / 2, 0), (x, D / 2, 0), (x, 0, rise)], [], [(0, 2, 1), (3, 4, 5), (0, 3, 5, 2), (1, 2, 5, 4), (0, 1, 4, 3)])
    link(bpy.data.objects.new('gable', me), st, (0, 0, H), parent=g)
    t = mat(tile, .75, bump=.25, scale=20, vary=.35)
    for f in (0, 1):
        roof(W + .5, D / 2 + .3, P, t, (0, 0, H + rise + .09), f, g)
    for i in range(16):
        a = -W / 2 - .2 + i * (W + .4) / 15
        cyl(.11, .28, t, (a, 0, H + rise + .1), (0, math.pi / 2, 0), r2=.095, bevel=0, seg=20, parent=g)
    box((.42, .42, 1.1), brick(scale=5), (-W * .28, .35, H + rise + .1), r=.01, parent=g)
    box((.54, .54, .1), mat('stone', .9), (-W * .28, .35, H + rise + .68), r=.02, parent=g)
    box((W + .06, D + .06, .26), mat('stone', .95, bump=.6, scale=12, vary=.25), (0, 0, .12), r=.03, parent=g)
    window(1.25, .88, (-.62, -D / 2 - .02, 1.12), g, shutters=shutters, people=people, seed=seed)
    door(.66, 1.38, (1.05, -D / 2 - .02, .02), g)
    lantern((.5, -D / 2 - .03, 1.38), g)
    return g


def awning(w, loc, parent, a='green', b='white', drop=.5, out=.75, n=None):
    n = n or max(6, int(w / .24)) | 1
    k = w / n
    g = empty(loc, parent=parent)
    ang = math.atan2(drop, out)
    L = math.hypot(drop, out)
    for i in range(n):
        x = -w / 2 + k * (i + .5)
        m = mat(a if i % 2 == 0 else b, .85, bump=.2, scale=60, sheen=.2)
        box((k * 1.002, L, .03), m, (x, -out / 2, -drop / 2), (ang, 0, 0), .004, g)
        pts = [(-k / 2, .0), (k / 2, .0)] + [(math.cos(t) * k / 2, -.12 - math.sin(t) * k / 2) for t in (j / 10 * math.pi for j in range(11))]
        outline(pts, .02, m, (x, -out, -drop + .01), bevel=.003, parent=g)
    for sx in (-1, 1):
        tube([(sx * w / 2, 0, -drop * 1.0), (sx * w / 2, -out, -drop)], .014, mat('iron', .4, .7), smooth=False, parent=g)


def shop(name, loc=(0, 0, 0), rot=0, s=1.0, front='deep', wall=None, stripe='green', seed=0, sign='green', word='white'):
    """A money transfer counter as a small shop, its name in solid letters over the awning."""
    q = random.Random(seed)
    g = empty(loc, (0, 0, rot), s)
    W, H, D = 3.6, 3.5, 2
    box((W, D, H), wall or brick(), (0, D / 2, H / 2), r=.02, parent=g)
    f = mat(front, .5, bump=.08, coat=.2)
    box((W + .1, .16, .34), f, (0, -.04, .17), r=.03, parent=g)
    for x in (-W / 2 + .1, .42, W / 2 - .1):
        box((.2, .18, 2.1), f, (x, -.05, 1.05), r=.03, parent=g)
    # the counter behind the glass
    ww, wx = 2.02, -.69
    back = -.0
    plate(ww, 1.62, mat('#f7a24e', 1, bump=0, vary=.35, scale=5, glow=1.7), (wx, -.012, 1.2), parent=g)
    for z in (1.18, 1.52):
        box((ww * .9, .05, .03), wood('#7a4a2c'), (wx, -.02, z), r=.005, parent=g)
        x = wx - ww * .42
        while x < wx + ww * .4:
            w, h = q.uniform(.06, .14), q.uniform(.12, .25)
            box((w, .04, h), mat(q.choice(['green', 'clay', 'mint2', 'blue', 'amber', 'white', 'pink']), .7, bump=0), (x, -.03, z + .02 + h / 2), r=.008, parent=g)
            x += w + q.uniform(.015, .09)
    box((ww * .96, .06, .5), wood('#8f5c38'), (wx, -.05, .62), r=.01, parent=g)
    box((ww, .08, .05), mat('stone', .3, bump=0, coat=.5), (wx, -.06, .89), r=.01, parent=g)
    ball(.12, mat('#3a2018', 1, bump=0), (wx + .1, -.04, 1.28), (1, .25, 1.15), seg=24, parent=g)
    ball(.24, mat(stripe, .9, bump=0), (wx + .1, -.035, .98), (1, .15, .8), seg=24, parent=g)
    for i in range(3):
        stack(3 + i * 2, (wx - .62 + i * .13, -.085, .915), seed + i, .17, parent=g)
    plate(ww, 1.7, glass(), (wx, -.11, 1.18), parent=g)
    for x in (wx - ww / 6, wx + ww / 6):
        box((.035, .05, 1.7), f, (x, -.11, 1.18), r=.006, parent=g)
    # the door
    dx = 1.06
    box((.92, .08, 2.0), f, (dx, -.03, 1.0), r=.02, parent=g)
    plate(.68, 1.35, mat('#f7a24e', 1, bump=0, vary=.35, scale=5, glow=1.1), (dx, -.075, 1.22), parent=g)
    plate(.68, 1.35, glass(), (dx, -.085, 1.22), parent=g)
    tube([(dx - .36, -.1, .85), (dx - .36, -.17, .9), (dx - .36, -.17, 1.25), (dx - .36, -.1, 1.3)], .016, gold(), parent=g)
    box((.36, .02, .19), mat('paper', .8), (dx, -.105, 1.42), (0, .04, 0), .01, g)
    text('OPEN', .1, mat('green', .6, bump=0), (dx, -.118, 1.42), depth=.002, bevel=0, parent=g)
    awning(W + .1, (0, -.1, 2.52), g, stripe)
    li = area((0, 0, 0), (0, 0, -1), 1.6, 26, '#ffbd77')
    li.parent, li.location, li.rotation_euler = g, (-.4, -.5, 2.0), (.5, 0, 0)
    # the sign
    box((W + .16, .16, .74), mat(sign, .5, bump=.06, coat=.25), (0, -.06, 2.98), r=.05, parent=g)
    box((W + .02, .05, .6), mat(sign, .5, bump=.06, vary=.05), (0, -.135, 2.98), r=.02, parent=g)
    text(name, .5, mat(word, .35, bump=0, vary=0, coat=.4), (0, -.19, 2.98), width=W - .4, depth=.035, bevel=.012, parent=g)
    for x in (-1.2, 0, 1.2):
        tube([(x, -.1, 3.38), (x, -.34, 3.62), (x, -.46, 3.5)], .018, mat('iron', .4, .6), parent=g)
        cyl(.1, .1, mat('iron', .4, .6), (x, -.48, 3.47), (.5, 0, 0), r2=.03, bevel=.01, seg=24, parent=g)
        ball(.045, mat('#ffd7a0', .5, bump=0, vary=0, glow=6), (x, -.5, 3.42), seg=12, parent=g)
        p = lamp((x, -.62, 3.3), 9)
        p.parent = g
    box((W + .3, D + .1, .16), mat('stone', .9, bump=.3), (0, D / 2 - .05, H + .06), r=.03, parent=g)
    for i in range(15):
        box((.1, .14, .12), mat('stone', .9), (-W / 2 + .1 + i * (W - .2) / 14, -.06, H - .08), r=.015, parent=g)
    plant((-W / 2 + .1, -.55, 0), .8, seed, 'clay', parent=g)
    plant((W / 2 - .05, -.5, 0), .75, seed + 5, 'stone', parent=g)
    return g


def pavement(x0, x1, y0, y1, loc_z=0, seed=0):
    q = random.Random(seed)
    s = .62
    y = y0
    while y < y1 - .01:
        x = x0 + (.3 if int((y - y0) / s) % 2 else 0)
        while x < x1:
            box((s - .03, s - .03, .1), mat(q.choice(['#8f9a92', '#9aa59c', '#86928a']), .95, bump=.5, scale=14, vary=.15), (x + s / 2, y + s / 2, loc_z + q.uniform(-.006, .006)), r=.02, seg=2)
            x += s
        y += s


def streetlamp(loc, s=1.0, power=60, side=1):
    g = empty(loc, scale=s)
    m = mat('iron', .45, .6, .1)
    cyl(.16, .3, m, (0, 0, .15), r2=.1, parent=g)
    cyl(.05, 3.2, m, (0, 0, 1.7), r2=.035, parent=g)
    for z in (.45, 1.1, 2.9):
        cyl(.075, .05, m, (0, 0, z), parent=g)
    tube([(0, 0, 3.2), (side * .1, 0, 3.55), (side * .45, 0, 3.65), (side * .7, 0, 3.45)], .03, m, parent=g)
    cyl(.24, .2, m, (side * .7, 0, 3.38), r2=.05, parent=g)
    ball(.12, mat('#ffd7a0', .5, bump=0, vary=0, glow=5), (side * .7, 0, 3.26), seg=20, parent=g)
    p = lamp((side * .7, -.1, 3.05), power * s * s, r=.15)
    p.parent = g
    return g


def signpost(names, loc=(0, 0, 0), s=1.0, colors=None):
    """Planks on a post, pointing left and right in turn."""
    g = empty(loc, scale=s)
    n = len(names)
    H = .75 + n * .56
    cyl(.1, H, wood('#6b452b'), (0, .0, H / 2), r2=.085, seg=12, bevel=.02, parent=g)
    ball(.13, wood('#6b452b'), (0, 0, H + .04), seg=24, parent=g)
    for i, name in enumerate(names):
        side = 1 if i % 2 else -1
        z = H - .32 - i * .56
        w = max(1.6, .2 * len(name) + .8)
        c = colors[i % len(colors)] if colors else 'cream'
        p = empty((side * w * .28, -.13, z), (0, (-.03 if side > 0 else .035) * (1 + i % 3), .08 * -side), parent=g)
        a, h = w / 2, .21
        pts = [(-a, -h), (a - .2, -h), (a, 0), (a - .2, h), (-a, h)]
        outline(pts if side > 0 else [(-x, y) for x, y in reversed(pts)], .07, wood(c, .8) if c.startswith('#') else mat(c, .7, bump=.3, scale=22, vary=.2), bevel=.015, parent=p)
        text(name, .34, mat('white' if c in ('green', 'deep', 'clay', 'blue') else 'ink', .5, bump=0, vary=0), (-side * .06, -.055, -.005), depth=.012, bevel=.005, width=w - .55, parent=p)
        for x in (-side * w * .28 - .05, -side * w * .28 + .05):
            cyl(.022, .02, mat('iron', .4, .8), (x, -.055, h - .07 if x < -side * w * .28 else -h + .07), (math.pi / 2, 0, 0), seg=12, bevel=.004, parent=p)
    return g


def remmy(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, look=(0, 0), wink=False):
    """Our assistant, from the film's own proportions."""
    g = empty(loc, rot, s)
    Z = .82
    skin = mat('#0f7a5f', .3, bump=.03, vary=.06, coat=.8)
    white = mat('white', .25, bump=0, vary=0, coat=.6)
    fx, fy = (lambda x: (x - 32) / 24), (lambda y: (30 - y) / 24)

    def on(x, y, lift=0):
        X, Y = fx(x), fy(y)
        return (X, -(Z * math.sqrt(max(.02, 1 - X * X - Y * Y)) + lift), Y)

    ball(1, skin, scale=(1, Z, 1), seg=96, parent=g)
    tube([(-.3, 0, -.6), (-.47, -.02, -.86), (-.66, -.03, -1.04), (-.89, -.03, -1.17)], .33, skin, radii=[1, .72, .42, .1], parent=g)

    def stroke(a, c, b, r, lift=0):
        pts = []
        for i in range(13):
            t = i / 12
            u = 1 - t
            pts.append(on(u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], lift))
        tube(pts, r, white, parent=g)
        for p in (pts[0], pts[-1]):
            ball(r, white, p, seg=20, parent=g)

    stroke((17, 23), (32, 10), (47, 23), .068)
    stroke((25, 39), (32, 44.5), (39, 39), .056)
    for x in (25, 39):
        if wink and x == 39:
            stroke((35.6, 31), (39, 27.4), (42.4, 31), .043, .03)
            continue
        e = empty(on(x, 30, -.02), parent=g)
        ball(1, white, scale=(.152, .085, .194), parent=e)
        ball(.082, mat('#0a2f26', .25, bump=0, coat=.6), (look[0], -.052, look[1]), (1, .62, 1), parent=e)
        ball(.024, mat('#ffffff', .3, bump=0, vary=0, glow=1.5), (look[0] + .028, -.108, look[1] + .036), seg=12, parent=e)
    return g


def bubble(w, h, color, loc, rot=(0, 0, 0), side=-1, d=.34, r=.3, parent=None):
    """A thick chat bubble with its tail."""
    g = empty(loc, rot, parent=parent)
    m = mat(color, .4, bump=.04, vary=.05, coat=.4)
    outline(rounded(w, h, r, 14), d - .12, m, bevel=.06, parent=g)
    x = side * (w / 2 - .42)
    outline([(x - .2, 0), (x + .22, 0), (x + side * .32, -.42)], d - .14, m, (0, 0, -h / 2 + .06), bevel=.05, parent=g)
    return g


def card(path, w, h, loc, rot=(0, 0, 0), curl=0.0, thick=.012, parent=None, rough=.75):
    """A printed sheet with a little curl."""
    f = (lambda u, v: -curl * (v - .5) ** 2 * 4 * h * .25) if curl else None
    o = plate(w, h, picture(path, 0, rough), loc, rot, bend=f, nx=2, ny=40, parent=parent)
    sm = o.modifiers.new('s', 'SOLIDIFY')
    sm.thickness = thick
    return o


def book(size, color, loc, rot=(0, 0, 0), title='', parent=None):
    w, d, h = size
    g = empty(loc, rot, parent=parent)
    m = mat(color, .6, bump=.2, scale=50)
    for z in (.015, h - .015):
        box((w, d, .03), m, (0, 0, z), r=.01, parent=g)
    box((w, .04, h), m, (0, -d / 2 + .01, h / 2), r=.015, parent=g)
    box((w - .06, d - .06, h - .06), mat('paper', .9, bump=.5, scale=3), (0, .01, h / 2), r=0, parent=g)
    for x in (-w * .38, w * .38):
        box((.03, .012, h), gold(), (x, -d / 2 - .012, h / 2), r=0, parent=g)
    if title:
        text(title, h * .6, mat('paper', .5, bump=0, vary=0), (0, -d / 2 - .012, h / 2), depth=.003, bevel=0, width=w * .68, parent=g)
    return g


def render(path, percent=100):
    s = bpy.context.scene
    s.render.resolution_percentage = percent
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ---- scenery ----

def moon(loc, r=.7):
    ball(r, mat('#f4f0da', 1, bump=.5, scale=6, vary=.12, glow=1.3), loc, seg=64)


def stars(n, seed=0, y=45, x=40, z=(3, 26)):
    q = random.Random(seed)
    m = mat('#e8fff6', 1, bump=0, vary=0, glow=5)
    p = ball(.05, m, (0, -500, 0), seg=8)
    scatter(p, [((q.uniform(-x, x), y, q.uniform(*z)), (0, 0, 0), q.uniform(.3, 1.3)) for _ in range(n)])


def hills(colors, seed=0, y=14, step=7, base=1.2, amp=1.6, trees=0):
    """Rolling ridges, the far ones paler, each with its own trees."""
    q = random.Random(seed)
    for i, c in enumerate(colors):
        Y, n = y + (len(colors) - 1 - i) * step, 90
        ph = [q.uniform(0, 6) for _ in range(4)]
        top = lambda x: base + (len(colors) - 1 - i) * 1.5 + amp * (.55 * math.sin(x * .13 + ph[0]) + .3 * math.sin(x * .31 + ph[1]) + .1 * math.sin(x * .8 + ph[2]))
        vs, fs = [], []
        for j in range(n + 1):
            x = -45 + 90 * j / n
            h = top(x)
            for k in range(7):
                t = k / 6
                vs.append((x, Y - 4 + 4 * t, h * math.sin(t * math.pi / 2) if k else -2))
        for j in range(n):
            for k in range(6):
                a = j * 7 + k
                fs.append((a, a + 7, a + 8, a + 1))
        me = bpy.data.meshes.new('hill')
        me.from_pydata(vs, [], fs)
        me.shade_smooth()
        link(bpy.data.objects.new('hill', me), mat(c, 1, bump=.6, scale=4, vary=.18))
        for j in range(trees):
            x = q.uniform(-22, 22)
            cone = cyl(.3, 1.1, mat(c, .95, bump=.8, scale=12, vary=.4), (x, Y - .6, top(x) + .35), r2=.0, bevel=0, seg=9)
            cone.scale = (q.uniform(.7, 1.4),) * 3


def path(points, w, m, seed=0):
    """Flagstones along a curve on the ground."""
    q = random.Random(seed)
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / .42))
        for i in range(n):
            t = i / n
            for sx in (-1, 0, 1):
                x, y = x0 + (x1 - x0) * t + sx * w / 3 + q.uniform(-.05, .05), y0 + (y1 - y0) * t + q.uniform(-.06, .06)
                o = cyl(.2, .06, m, (x, y, .04 + q.uniform(0, .02)), (0, 0, q.uniform(0, 6)), seg=7, bevel=.02)
                o.scale = (q.uniform(.8, 1.15), q.uniform(.7, 1), 1)


def fence(x0, x1, y, seed=0, m=None):
    m = m or mat('white', .7, bump=.3)
    n = int((x1 - x0) / .2)
    for i in range(n + 1):
        x = x0 + i * .2
        outline([(-.06, 0), (.06, 0), (.06, .5), (0, .6), (-.06, .5)], .03, m, (x, y, 0), bevel=.008)
    for z in (.16, .38):
        box((x1 - x0 + .1, .03, .06), m, ((x0 + x1) / 2, y + .035, z), r=.01)


def table(color='wood', y=0, m=None):
    box((40, 12, .3), m or wood(color, .5), (0, y + 3, -.15), r=.04)


def paint(color, coat=.35):
    """A smooth painted surface."""
    return mat(color, .42, bump=.02, vary=.02, coat=coat)


def mug(loc, color='green', s=1.0):
    g = empty(loc, scale=s)
    m = mat(color, .3, bump=.05, coat=.7)
    cyl(.3, .62, m, (0, 0, .31), bevel=.04, parent=g)
    cyl(.255, .02, mat('#5a3420', .15, bump=0, coat=1), (0, 0, .615), bevel=0, parent=g)
    bpy.context.view_layer.update()
    tube([(.28, 0, .48), (.5, 0, .46), (.5, 0, .2), (.28, 0, .15)], .045, m, parent=g)
    tor = tube([(math.cos(a) * .282, math.sin(a) * .282, .62) for a in (i / 24 * TAU for i in range(24))], .022, m, cyclic=True, parent=g)
    return g


def pencil(a, rot, color='amber', L=1.6):
    g = empty(a, rot)
    cyl(.055, L, mat(color, .4, bump=0, coat=.5), (L / 2, 0, .055), (0, math.pi / 2, 0), seg=6, bevel=.004, parent=g)
    cyl(.055, .18, mat('#e9c79a', .8), (L + .09, 0, .055), (0, math.pi / 2, 0), r2=.014, seg=6, bevel=0, parent=g)
    cyl(.016, .05, mat('ink', .6, bump=0), (L + .19, 0, .055), (0, math.pi / 2, 0), r2=.002, seg=8, bevel=0, parent=g)
    cyl(.06, .12, mat('#c7ccc9', .25, 1), (-.03, 0, .055), (0, math.pi / 2, 0), seg=16, parent=g)
    cyl(.052, .12, mat('pink', .8), (-.13, 0, .055), (0, math.pi / 2, 0), seg=16, parent=g)


def cloud(loc, s=1.0, seed=0, m=None):
    q = random.Random(seed)
    g = empty(loc, scale=s)
    for i in range(9):
        x = q.uniform(-1, 1)
        ball(.5 * (1.1 - abs(x) * .5) * q.uniform(.7, 1), m or mat('white', .95, bump=.35, scale=7, vary=.03), (x, q.uniform(-.2, .2), q.uniform(-.1, .3) * (1 - abs(x))), (1, .8, .85), seg=32, parent=g)


def plane(loc, rot, s=1.0, m=None):
    """A folded paper plane."""
    me = bpy.data.meshes.new('pp')
    me.from_pydata([(0, 1, 0), (-.62, -.8, .1), (-.1, -.8, .02), (0, -.8, -.34), (.1, -.8, .02), (.62, -.8, .1)], [], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)])
    o = link(bpy.data.objects.new('pp', me), m or mat('paper', .85, bump=.15, vary=.03), loc, rot, s)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .015
    return o


def envelope(loc, rot=(0, 0, 0), s=1.0, color='paper', stamp='clay'):
    g = empty(loc, rot, s)
    box((1.7, .06, 1.1), mat(color, .85, bump=.2, scale=30), (0, 0, 0), r=.02, parent=g)
    outline([(-.83, .53), (.83, .53), (.06, -.1), (-.06, -.1)], .02, mat(color, .85, bump=.2, scale=30, vary=.16, key='flap'), (0, -.045, 0), bevel=.006, parent=g)
    cyl(.13, .04, mat(stamp, .35, bump=.3, coat=.5), (0, -.075, -.06), (math.pi / 2, 0, 0), bevel=.015, parent=g)
    return g


ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art')


def globe(loc, r, rot=(0, 0, 0), sea='#2f7f8f', land='#5fae78'):
    """The real coastlines (Natural Earth, public domain), with the land raised off the sea."""
    m = bpy.data.materials.new('globe')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    t, mix, ns, ad = n.new('ShaderNodeTexImage'), n.new('ShaderNodeMix'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBump')
    t.image = bpy.data.images.load(os.path.join(ART, 'land.png'))
    t.image.colorspace_settings.name = 'Non-Color'
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value, mix.inputs[7].default_value = lin(sea), lin(land)
    ns.inputs['Scale'].default_value, ns.inputs['Detail'].default_value = 26, 6
    ad.inputs['Strength'].default_value, ad.inputs['Distance'].default_value = .35, .05
    l.new(t.outputs['Color'], mix.inputs[0])
    l.new(mix.outputs[2], b.inputs['Base Color'])
    l.new(ns.outputs['Fac'], ad.inputs['Height'])
    l.new(ad.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value, b.inputs['Coat Weight'].default_value = .45, .3
    nu, nv = 720, 360
    im = t.image
    px, (W, H) = list(im.pixels[:]), im.size
    ch = im.channels
    vs, fs, uv = [], [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, v = i / nu, j / nv
            k = px[(min(H - 1, int(v * H)) * W + int(u * W) % W) * ch]
            q = r * (1 + .028 * k)
            a, e = u * TAU, (v - .5) * math.pi
            vs.append((q * math.cos(e) * math.cos(a), q * math.cos(e) * math.sin(a), q * math.sin(e)))
            uv.append((u, v))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            fs.append((a, a + 1, a + nu + 2, a + nu + 1))
    me = bpy.data.meshes.new('globe')
    me.from_pydata(vs, [], fs)
    la = me.uv_layers.new()
    for lo in me.loops:
        la.data[lo.index].uv = uv[lo.vertex_index]
    me.shade_smooth()
    return link(bpy.data.objects.new('globe', me), m, loc, rot)


def on_globe(lat, lon, r):
    a, e = math.radians(lon + 180), math.radians(lat)
    return Vector((r * math.cos(e) * math.cos(a), r * math.cos(e) * math.sin(a), r * math.sin(e)))


def main(scenes, file):
    """blender-less: python scenes.py OUTDIR [--draft] [slug ...]"""
    import sys
    import time
    args = [a for a in sys.argv[1:] if a != '--draft']
    out, names, draft = args[0], args[1:] or list(scenes), '--draft' in sys.argv
    os.makedirs(out, exist_ok=True)
    for name in names:
        t = time.time()
        reset(samples=32 if draft else 80)
        random.seed(name)
        scenes[name]()
        render(os.path.join(out, name + '.png'), 50 if draft else 100)
        print(f'done {name} {time.time() - t:.0f}s', flush=True)
