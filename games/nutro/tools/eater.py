"""Людоед -> public/eater.glb. Части тела отдельными узлами, двигает их игра. Кадры проверки: аргумент - папка."""
import bpy, math, os, sys
import numpy as np
from mathutils import Vector, noise
bpy.ops.wm.read_factory_settings(use_empty=True)
R = np.random.default_rng(5); H = os.path.dirname(os.path.abspath(__file__))
def fbm(p, s, o=3): return noise.fractal(Vector(p) * s, 1.0, 2.0, o)
def g(d, s): return math.exp(-(d / s) ** 2)
mats = {}
def material(n, rough=.9):
    if n not in mats:
        m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
        a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; m.node_tree.links.new(a.outputs[0], b.inputs['Base Color']); mats[n] = m
    return mats[n]
def obj(name, verts, faces, cols, origin=(0, 0, 0), parent=None, mat='skin', smooth=True):
    o = Vector(origin); me = bpy.data.meshes.new(name); me.from_pydata([Vector(v) - o for v in verts], [], faces); me.update()
    c = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for i, k in enumerate(cols): c.data[i].color = (*[max(0, min(1, q)) for q in k], 1)
    me.color_attributes.active_color = c; me.color_attributes.render_color_index = 0
    if smooth: me.shade_smooth()
    me.materials.append(material(mat)); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); ob.location = o
    if parent: ob.parent = parent; ob.location = o - Vector(parent['o'])
    ob['o'] = tuple(o); return ob
def ico(n):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1); o = bpy.context.object; me = o.data
    v = [x.co.copy().normalized() for x in me.vertices]; f = [tuple(p.vertices) for p in me.polygons]; bpy.data.objects.remove(o); return v, f
def tube(pts, rad, seg=14, col=None, cap=True):
    """трубка по точкам, rad(i) -> радиус или (rx, ry)"""
    V, F, C = [], [], []; n = len(pts); up = Vector((0, 1, .01))
    for i, p in enumerate(pts):
        p = Vector(p); t = (Vector(pts[min(i + 1, n - 1)]) - Vector(pts[max(i - 1, 0)])).normalized(); a = t.cross(up).normalized(); b = t.cross(a)
        r = rad(i); rx, ry = r if isinstance(r, tuple) else (r, r)
        for k in range(seg):
            w = 2 * math.pi * k / seg; q = p + a * math.cos(w) * rx + b * math.sin(w) * ry; V.append(q); C.append(col(q, i, w) if col else (1, 1, 1))
    for i in range(n - 1):
        for k in range(seg): F.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    if cap: F += [tuple(range(seg))[::-1], tuple(range((n - 1) * seg, n * seg))]
    return V, F, C
def join(parts):
    V, F, C = [], [], []
    for v, f, c in parts: n = len(V); V += v; F += [tuple(i + n for i in q) for q in f]; C += c
    return V, F, C
def skin(p, k=1.0):
    s = fbm(p, 20); v = abs(fbm((p[0] + 3, p[1], p[2]), 11, 2)); c = np.array((.40, .375, .35)) * (1 + .25 * s) * k
    if v < .03: c = c * (.62, .60, .80)                      # вены
    if fbm((p[0] + 9, p[1], p[2]), 6, 3) > .18: c = c * (.52, .43, .34)  # глина и копоть
    return tuple(c)
def lerp(a, b, t): return Vector(a).lerp(Vector(b), t)
def limb(a, b, r, n=14, seg=18, k=1.0, bend=(0, 0, 0)):
    pts = [lerp(a, b, t) + Vector(bend) * math.sin(t * math.pi) for t in np.linspace(-.03, 1.03, n)]
    return tube(pts, lambda i: r(i / (n - 1)), seg, lambda q, i, w: skin(q, k * (.82 + .18 * math.sin(w * 3 + i))))
def ball(c, r, k=.75, n=3): v, f = ico(n); V = [Vector(c) + Vector((p.x * r[0], p.y * r[1], p.z * r[2])) for p in v]; return V, f, [skin(q, k) for q in V]
# таз: стоит на полусогнутых, спина вперёд. Перёд в -Y
HIP = Vector((0, .06, .86))
def rag(z0, z1, r0, r1, n=10, seg=44):
    V, F, C = [], [], []
    for i in range(n + 1):
        t = i / n; r = r0 + (r1 - r0) * t
        for k in range(seg):
            w = 2 * math.pi * k / seg; f = 1 + .09 * math.sin(w * 8 + t * 3); z = z0 + (z1 - z0) * t - (.09 * (fbm((math.cos(w) * 2, math.sin(w) * 2, 1), 2) + .5) * t); q = Vector((math.sin(w) * r * 1.12 * f, HIP.y - math.cos(w) * r * .85 * f, z)); V.append(q); C.append(tuple(np.array((.13, .095, .07)) * (.6 + .6 * fbm(q, 14) + .3 * (f - .9) * 5)))
    for i in range(n):
        for k in range(seg): F.append((i * seg + k, (i + 1) * seg + k, (i + 1) * seg + (k + 1) % seg, i * seg + (k + 1) % seg))
    return V, F, C
root = obj('hips', *join([ball(HIP + Vector((0, 0, .02)), (.135, .10, .11), .7, 4), rag(.95, .60, .135, .19)]), origin=HIP, mat='cloth')
# грудная клетка: рёбра, впалый живот, горб позвонков
def spine(t): return HIP + Vector((0, -.02 - .24 * t ** 1.35 + .03 * math.sin(t * math.pi), .06 + .53 * t))
def chest():
    V, F, C = [], [], []; n, seg = 60, 56
    for i in range(n + 1):
        t = i / n; c = spine(t); belly = g(t - .27, .16); rib = max(0, min(1, (t - .38) / .1)) * max(0, min(1, (1.0 - t) / .1)); rx = .098 + .062 * math.sin(max(0, t - .22) / .78 * math.pi * .82) - .018 * belly; ry = .078 + .052 * math.sin(max(0, t - .2) / .8 * math.pi * .85) - .028 * belly
        rx += .022 * g(t - .90, .08)
        if t > .9: k = (t - .9) / .1; rx *= 1 - .62 * k * k; ry *= 1 - .42 * k * k
        for s in range(seg):
            w = 2 * math.pi * s / seg; fr = math.cos(w); sd = abs(math.sin(w)); ph = (t - .38) * 62 - 3.2 * sd * (1 if fr > 0 else .5); r = math.sin(ph); bump = .0085 * r * rib * sd ** .5 * (1 if fr > -.75 else .2); st = .010 * g(w if w < math.pi else 2 * math.pi - w, .13) * rib; sp = .014 * max(0, math.sin(t * 58)) * g(w - math.pi, .12)
            q = c + Vector((math.sin(w) * (rx + bump), -math.cos(w) * (ry + bump - st + sp), 0)); V.append(q); C.append(skin(q, (.80 + .30 * max(-1, r) * rib * sd) * (.72 if belly > .6 else 1)))
    for i in range(n):
        for s in range(seg): F.append((i * seg + s, i * seg + (s + 1) % seg, (i + 1) * seg + (s + 1) % seg, (i + 1) * seg + s))
    F.append(tuple(range(n * seg, (n + 1) * seg))); return V, F, C
TO = spine(0); NB = spine(1.0); parts = [chest()]
for s in (-1, 1):
    parts.append(tube([NB + Vector((s * .02, -.055, .0)), NB + Vector((s * .09, -.05, .012)), NB + Vector((s * .165, -.005, .0))], lambda i: [.004, .0075, .006][i], 10, lambda q, i, w: skin(q, .85))) # ключицы
    parts.append(ball(NB + Vector((s * .150, .012, -.045)), (.052, .046, .062), .8, 4)); parts.append(ball(NB + Vector((s * .085, .075, -.10)), (.055, .022, .085), .85)) # плечи, лопатки
torso = obj('torso', *join(parts), origin=TO, parent=root)
# --- голова: глаз нет, на их месте заросшая кожа
NECK = NB + Vector((0, -.045, .01)); HC = NECK + Vector((0, -.085, .125))
neck = tube([NB + Vector((0, .01, -.05)), NECK, lerp(NECK, HC, .5), HC + Vector((0, .02, -.03))], lambda i: [.062, .046, .042, .044][i], 22, lambda q, i, w: skin(q, .62 + .32 * abs(math.sin(w * 3.5))))
obj('neck', *neck, origin=NECK, parent=torso)
def face(d, op):
    x, y, z = d; fr = max(0, -y); X, Z = x * .1, z * .1; col, dark, red = 1.0, 0, 0; p = Vector((x * .078, y * .104, z * .122)); out = .012 * g(z - .55, .5) * max(0, y); jaw = 0
    if y < .3:
        out += .010 * g(math.hypot(abs(X) - .033, (Z - .034) * 1.7), .019) * fr
        e = math.hypot((abs(X) - .034), (Z - .008) * 1.2); out -= .019 * g(e, .021) * fr; dark += .42 * g(e, .017) * fr; col -= .30 * g(e, .02)          # впадины без глаз
        sc = Z - .006 - .35 * (abs(X) - .034) + .002 * math.sin(X * 700); out += .0035 * g(sc, .0016) * g(abs(X) - .034, .017) * fr; col += .35 * g(sc, .0018) * g(abs(X) - .034, .016) * fr   # шрам на месте век
        for j in range(5): w = abs(X) - .034 - (j - 2) * .0065; out -= .0016 * g(w, .0011) * g(sc, .007) * fr; col -= .3 * g(w, .0012) * g(sc, .007) * fr
        out += .012 * g(math.hypot(abs(X) - .050, (Z + .016) * 1.3), .015) * fr; ck = math.hypot(abs(X) - .046, Z + .046); out -= .021 * g(ck, .02) * fr; dark += .34 * g(ck, .017) * fr
        out += .010 * g(X, .010) * g(Z + .012, .018) * fr; nn = math.hypot((abs(X) - .0062) * 1.5, (Z + .021)); dark += 1.1 * g(nn, .0062) * fr; out -= .010 * g(nn, .006) * fr   # вместо носа щели
        w0 = .043; mh = .0052; zz = Z + .055 - .22 * X * X / .036; q = math.sqrt((X / w0) ** 2 + (zz / mh) ** 2); m = 1 / (1 + math.exp((q - 1) * 9)); out -= (.013 + .05 * op) * m * fr; dark += 2.2 * m * fr; lip = g(q - 1.3, .4) * fr; out += .002 * lip; red += .75 * lip
        for j in range(11): a = -.040 + j * .008; out -= .0015 * g(X - a - zz * a * 6, .0012) * g(zz, .016) * (1 - m) * fr; col -= .22 * g(X - a - zz * a * 6, .0013) * g(zz, .015) * (1 - m) * fr
        st = g(X, .030) * max(0, min(1, (-.052 - Z) / .012)) * (fbm((x * 3, 1, z * 1.2), 4) > -.15); red += .55 * st * fr                                   # подбородок в старой крови
        u = max(0, min(1, .5 - zz / (2.6 * mh))); jaw = u * u * (3 - 2 * u) * math.exp(-(max(0, abs(X) - .034) / .030) ** 2) * min(1, max(0, (.3 - y) / .5)); out += .010 * g(math.hypot(X, (Z + .088) * 1.2), .016) * fr
    out += .0024 * fbm(d, 5) + .0011 * fbm(d, 17); p = p + Vector((x, y, z)) * out + Vector((0, .014, -.085)) * op * jaw; p.x *= 1 - .22 * max(0, min(1, (-Z - .02) / .08))
    c = np.array(skin((X * 1.2, y * .1, Z * 1.2))) * max(.2, col); red = min(.9, red); c = c * (1 - red) + np.array((.17, .03, .025)) * red; c = c * max(0, 1 - dark) + np.array((.012, .003, .003)) * min(1, dark); return HC + p, tuple(c)
dv, df = ico(6); A = [face(p, 0) for p in dv]; B = [face(p, 1) for p in dv]; ears = []
for s in (-1, 1): # уши: большие, рваные
    V, F, C = [], [], []; n, m = 14, 7; c0 = HC + Vector((s * .070, .008, .002))
    for i in range(n):
        a = -1.2 + i / (n - 1) * 4.6; L = .034 + .030 * g(a - 1.9, .7) + .002 * math.sin(i * 2.3)
        for j in range(m): t = j / (m - 1); q = c0 + Vector((s * (.030 * math.sin(t * 2.2)), .012 + .020 * t - math.cos(a) * L * t * .62, math.sin(a) * L * t)); V.append(q); C.append(tuple(np.array(skin(q, .9)) * ((.55 + .5 * t), (.42 + .45 * t), (.40 + .42 * t))))
    for i in range(n - 1):
        for j in range(m - 1): k = i * m + j; F += [(k, k + 1, k + m + 1, k + m), (k + m, k + m + 1, k + 1, k)]
    ears.append((V, F, C))
hp = [join([([a[0] for a in S], df, [a[1] for a in S])] + ears) for S in (A, B)]
head = obj('head', *hp[0], origin=NECK, parent=torso); head.shape_key_add(name='Basis'); sk = head.shape_key_add(name='scream')
for i, b in enumerate(hp[1][0]): sk.data[i].co = b - NECK
T = []
for row, z0, sg, cnt in ((0, -.0485, -1, 12),): # подпиленные зубы
    for i in range(cnt): x = -.033 + i * .006; L = R.uniform(.010, .017); a = HC + Vector((x, -.078 + abs(x) * .72, z0)); T.append(tube([a, a + Vector((0, -.001, sg * L * .6)), a + Vector((R.normal() * .001, 0, sg * L))], lambda i: [.0030, .0024, .0004][i], 6, lambda q, i, w: (.40 - .08 * i, .31 - .09 * i, .15 - .05 * i)))
for i in range(26): # редкие волосы
    a = R.uniform(0, 6.28); z = R.uniform(.045, .10); b = HC + Vector((math.sin(a) * .066, math.cos(a) * .080 + .01, z)); L = R.uniform(.08, .22); k = Vector((math.sin(a), math.cos(a), 0)); T.append(tube([b + k * (.035 * math.sin(t * 2.2)) + Vector((0, 0, -L * t * t)) for t in np.linspace(0, 1, 7)], lambda i: .0009 - .0001 * i, 3, lambda q, i, w: (.20, .18, .15)))
obj('teeth', *join(T), origin=NECK, parent=head)
# --- руки ниже колен, пальцы как крючья
for s, n in ((-1, 'R'), (1, 'L')):
    S = NB + Vector((s * .172, .012, -.05)); E = S + Vector((s * .055, .03, -.36)); W_ = E + Vector((s * .01, -.05, -.38))
    up = obj('arm' + n, *join([limb(S, E, lambda t: .037 + .006 * math.sin(t * math.pi) - .010 * t), ball(E, (.029, .030, .032), .65)]), origin=S, parent=torso)
    fo = obj('fore' + n, *limb(E, W_, lambda t: (.027 + .010 * g(t - .22, .2) - .009 * t, .024 + .006 * g(t - .22, .2) - .006 * t), k=.9), origin=E, parent=up)
    P = [ball(W_ + Vector((0, -.004, -.05)), (.018, .042, .056), .8)]; pv, pf = ico(2)
    for j in range(5):
        th = j == 4; b0 = W_ + Vector((0, -.032 + j * .021 if not th else -.036, -.09 if not th else -.03)); ln = [.150, .172, .165, .13, .105][j]; sp = (j - 1.5) * .013 if not th else -.06; cur = -s * .034; pts = [b0, b0 + Vector((-cur * .3, sp * .4, -ln * .38)), b0 + Vector((cur * .3, sp * .8, -ln * .72)), b0 + Vector((cur * 1.4, sp, -ln)), b0 + Vector((cur * 2.6, sp * 1.1, -ln * 1.22))]
        P.append(tube(pts, lambda i: [.0088, .0080, .0072, .0066, .0010][i], 9, lambda q, i, w: (.09, .07, .045) if i >= 4 else skin(q, [.8, .55, .7, .4][i])))
        for t in (1, 2): V = [pts[t] + p * .0104 for p in pv]; P.append((V, pf, [skin(q, .6) for q in V]))
    obj('hand' + n, *join(P), origin=W_, parent=fo)
    H0 = HIP + Vector((s * .085, 0, -.02)); K = Vector((s * .115, -.075, .47)); A0 = Vector((s * .105, .07, .075))
    th = obj('thigh' + n, *join([limb(H0, K, lambda t: .060 - .024 * t + .008 * math.sin(t * math.pi)), ball(K, (.040, .043, .045), .68)]), origin=H0, parent=root)
    fv, ff = ico(3); fc = Vector((s * .108, -.02, .030)); V = [fc + Vector((p.x * .040 * (1.15 if p.y < 0 else .8), p.y * .125, max(-.028, p.z * .040 * (1.25 if p.y > 0 else .7)))) for p in fv]
    toes = [tube([fc + Vector(((j - 2) * .016, -.105, -.008)), fc + Vector(((j - 2) * .021, -.150, -.012)), fc + Vector(((j - 2) * .022, -.178, -.022))], lambda i: [.010, .008, .001][i], 7, lambda q, i, w: (.09, .07, .045) if i == 2 else skin(q, .5)) for j in range(5)]
    obj('shin' + n, *join([limb(K, A0, lambda t: (.036 - .016 * t + .012 * g(t - .28, .18), .038 - .015 * t + .014 * g(t - .28, .18)), k=.75), (V, ff, [skin(q, .5) for q in V])] + toes), origin=K, parent=th)
out = os.path.join(H, '..', 'public', 'eater.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_morph=True, export_morph_normal=False, export_animations=False, export_vertex_color='ACTIVE', export_texcoords=False, export_extras=False)
print('glb', os.path.getsize(out) // 1024, 'КБ')
if len(sys.argv) > 1:
    d = sys.argv[1]; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = 480, 640; sc.view_settings.view_transform = 'AgX'
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .025, .04, 1); sc.world = w
    def light(p, e, col, size=.2): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = col; l.size = size; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector((0, -.1, 1.3)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
    light((-.9, -1.8, 1.0), 45, (1, .75, .45)); light((1.5, .9, 2.4), 30, (.5, .65, 1))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); sc.camera = cam
    def shot(n, p, t, lens, op=0): sk.value = op; cam.location = p; cam.data.lens = lens; cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{d}/{n}.png'; bpy.ops.render.render(write_still=True)
    F = tuple(HC); shot('full', (1.3, -3.2, 1.3), (0, -.05, .82), 50); shot('face', (.16, F[1] - .85, F[2] + .03), F, 75); shot('scream', (-.05, F[1] - .78, F[2] - .03), (0, F[1], F[2] - .03), 65, 1)
