"""Модель бабы Зины -> public/granny.glb. Части тела отдельными узлами, двигает их игра. Кадры проверки: аргумент - папка."""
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
    s = fbm(p, 22); v = abs(fbm((p[0] + 3, p[1], p[2]), 14, 2)); c = np.array((.40, .335, .27)) * (1 + .28 * s) * k
    if fbm((p[0], p[1] + 7, p[2]), 34, 2) > .42: c *= (.62, .5, .45)
    if v < .035: c = c * (.72, .74, .92)
    return tuple(c)
# --- платье: перёд смотрит в -Y
def cloth(p, base, k=1.0):
    d = .75 + .35 * fbm(p, 9); u, v = math.atan2(p[0], -p[1]) * 9, p[2] * 21; f = 1.0
    if (math.sin(u * 2) * math.sin(v * 2) > .86): f = 2.0 # выцветший цветочек
    return tuple(np.array(base) * d * f * k)
def dress(z0, z1, prof, base, n=30, seg=72, lean=None, hem=0):
    V, F, C = [], [], []
    for i in range(n + 1):
        t = i / n; z = z0 + (z1 - z0) * t; rx, ry = prof(z)
        for k in range(seg):
            w = 2 * math.pi * k / seg; fold = 1 + .055 * math.sin(w * 11 + 2 * math.sin(z * 4)) * min(1, max(0, (1.05 - z) * 2)) + .04 * fbm((math.cos(w) * .4, math.sin(w) * .4, z), 5)
            x, y = math.sin(w) * rx * fold, -math.cos(w) * ry * fold; zz = z + (hem * fbm((x * 3, y * 3, 0), 4) if i == 0 else 0); q = Vector((x, y + (lean(z) if lean else 0), zz)); V.append(q)
            dirt = .35 + .65 * min(1, max(0, (z - .05) * 2.2)); fk = .6 + .5 * (fold - .93) / .14; C.append(cloth(q, base, dirt * max(.25, min(1.2, fk))))
    for i in range(n):
        for k in range(seg): F.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    F.append(tuple(range(n * seg, (n + 1) * seg))); return V, F, C
GOWN = (.115, .085, .10)
def skirt(z): t = max(0, 1 - z / 1.0); return (.165 + .15 * t ** .8, .135 + .17 * t ** .8)
v, f, c = dress(.07, 1.02, skirt, GOWN, 34, hem=.05); root = obj('skirt', v, f, c, (0, 0, 0), mat='cloth')
# горб: спина уходит вперёд
def lean(z): t = (z - .95) / .55; return -.02 - .17 * max(0, t) ** 1.6
def chest(z):
    t = min(1, max(0, (z - .95) / .53)); a = .165 + .055 * math.sin(t * math.pi * .8); s = 1 - .5 * max(0, (t - .72) / .28) ** 2; return (a * s, (.135 + .075 * math.sin(t * math.pi * .9)) * s)
v, f, c = dress(.93, 1.48, chest, GOWN, 26, lean=lean)
hv, hf = ico(4); hv2 = [Vector((p.x * .15, p.y * .13 + .015, p.z * .17 + 1.33)) for p in hv]
SH = (.20, .185, .17)
def shawl():
    V, F, C = [], [], []; n, seg = 22, 80
    for i in range(n + 1):
        t = i / n
        for k in range(seg):
            w = 2 * math.pi * k / seg; fr = max(0, math.cos(w)); drop = (.40 + .16 * fr ** 6 + .1 * math.cos(w / 2) ** 8) * t; z = 1.485 - drop * (1 - .12 * math.cos(2 * w)); s = min(1, t * 2.0); rr = .075 + (.175 * math.sin(s * math.pi / 2)) + .02 * t; bump = 1 + .05 * math.sin(w * 9 + z * 9) * t
            q = Vector((math.sin(w) * rr * 1.03 * bump, -math.cos(w) * rr * .86 * bump + lean(z) * .92 + .01, z)); V.append(q); wv = .8 + .3 * math.sin(q.z * 260) * math.sin(w * 90); C.append(tuple(np.array(SH) * wv * (.7 + .5 * fbm(q, 12)) * (.6 + .6 * (bump - .95) * 10 * t + .3 * (1 - t))))
    for i in range(n):
        for k in range(seg): F.append((i * seg + k, (i + 1) * seg + k, (i + 1) * seg + (k + 1) % seg, i * seg + (k + 1) % seg))
    fr = []
    for k in range(0, seg, 2): # бахрома
        p = V[n * seg + k]; fr.append(tube([p, p + Vector((0, 0, -.03)), p + Vector((R.normal() * .006, 0, -.06))], lambda i: .0035, 3, lambda q, i, w: tuple(np.array(SH) * .7)))
    return join([(V, F, C)] + fr)
torso = obj('torso', *join([(v, f, c), (hv2, hf, [cloth(p, GOWN) for p in hv2]), shawl()]), origin=(0, 0, .95), parent=root, mat='cloth')
# --- голова
NECK = Vector((0, -.175, 1.44)); HC = NECK + Vector((0, -.055, .135))
neck = tube([NECK + Vector((0, .05, -.06)), NECK, NECK + Vector((0, -.03, .06)), HC + Vector((0, .02, -.03))], lambda i: (.043, .047), 20, lambda q, i, w: tuple(np.array(skin(q)) * (.55 + .25 * math.sin(w * 7) ** 2)))
def face(d, op):
    """точка кожи по направлению d из центра головы; op - насколько открыт рот"""
    x, y, z = d; fr = max(0, -y); r = .098; ax = abs(x)
    X, Z = x * .1, z * .1; k = 1.0; col = 1.0; dark = 0; red = 0
    p = Vector((x * .080, y * .098, z * .118)) # вытянутый череп
    out = 0.0
    if y < .25:
        zm = -.052 # рот
        out += .014 * g(math.hypot((abs(X) - .034) , (Z - .030) * 1.5), .02) * fr        # надбровье
        e = math.hypot((abs(X) - .035) * 1.0, (Z - .010) * 1.12); out -= .030 * g(e, .0185) * fr; dark += 1.05 * g(e, .021) * fr # глазницы
        out += .013 * g(math.hypot(abs(X) - .050, (Z + .014) * 1.3), .017) * fr           # скулы
        ck = math.hypot(abs(X) - .046, (Z + .044)); out -= .020 * g(ck, .019) * fr; dark += .42 * g(ck, .017) * fr # впалые щёки
        nz = max(0, min(1, (.022 - Z) / .046)) if -.030 < Z < .030 else 0
        out += (.010 + .026 * nz ** 1.4) * g(X, .0085 + .006 * nz) * (g(max(0, -.022 - Z), .006)) * (1 if Z < .03 else g(Z - .03, .012)) * fr # нос
        nn = math.hypot(abs(X) - .0075, Z + .0275); dark += .8 * g(nn, .0042); out -= .006 * g(nn, .0045)
        w = .038; mh = .0046; zz = Z - zm - .32 * X * X / .036 # улыбка до ушей
        q = math.sqrt((X / w) ** 2 + (zz / mh) ** 2); m = 1 / (1 + math.exp((q - 1) * 9))
        out -= (.012 + .045 * op) * m * fr; dark += 2.2 * m * fr; lip = g(q - 1.25, .35) * fr; out += .003 * lip; red += .5 * lip
        for j in range(9): # морщины вокруг рта
            a = -.034 + j * .0085; out -= .0016 * g(X - a - (zz * a * 5), .0013) * g(zz, .017) * (1 - m) * fr; col -= .22 * g(X - a - (zz * a * 5), .0014) * g(zz, .016) * (1 - m) * fr
        nl = abs(X) - (.021 + (-.022 - Z) * .62); s = g(nl, .0035) * (1 if -.058 < Z < -.018 else 0); out -= .005 * s; col -= .5 * s # складки
        for j in range(6): # лоб
            a = .045 + j * .0068 + .003 * math.sin(X * 70 + j); s = g(Z - a, .0017) * g(X, .042); out -= .0022 * s; col -= .33 * s
        for j in range(5):
            a = .003 - j * .0065; s = g(Z - a - (abs(X) - .05) * (.3 - j * .35), .0015) * g(abs(X) - .060, .012); out -= .0018 * s; col -= .28 * s
        out += .010 * g(math.hypot(X, (Z + .083) * 1.2), .016) * fr                  # подбородок
    out += .0022 * fbm(d, 5) + .0010 * fbm(d, 17)
    jaw = 0
    if y < .25: u = max(0, min(1, .5 - zz / (2.6 * mh))); jaw = u * u * (3 - 2 * u) * math.exp(-(max(0, abs(X) - .030) / .030) ** 2) * min(1, max(0, (.25 - y) / .5))
    drop = Vector((0, .012, -.066)) * op * jaw
    p = p + Vector((x, y, z)) * out + drop; p.x *= 1 - .20 * max(0, min(1, (-Z - .02) / .08)); p.x += .0035 * math.sin(Z * 40) # лицо чуть перекошено
    c = np.array(skin((X * 1.2, y * .1, Z * 1.2))) * max(.2, col); c = c * (1 - red) + c * np.array((.62, .30, .28)) * red; c = c * max(.0, 1 - dark) ** 1.0 + np.array((.012, .004, .004)) * min(1, dark)
    return HC + p, tuple(c)
dv, df = ico(6); keep = {i for i, p in enumerate(dv) if p.y < .42}; idx = {o: n for n, o in enumerate(sorted(keep))}; dv = [dv[i] for i in sorted(keep)]; df = [tuple(idx[i] for i in q) for q in df if all(i in keep for i in q)]
A = [face(p, 0) for p in dv]; B = [face(p, 1) for p in dv]
head = obj('head', [a[0] for a in A], df, [a[1] for a in A], NECK, torso)
head.shape_key_add(name='Basis'); sk = head.shape_key_add(name='scream')
for i, b in enumerate(B): sk.data[i].co = b[0] - NECK
obj('neck', *neck, origin=NECK, parent=torso)
# платок
def scarf():
    sv, sf = ico(5); V, C, keep = [], [], []
    for p in sv:
        x, y, z = p; edge = (x / .80) ** 2 + ((z + .12) / .93) ** 2; hole = y < -.05 and edge < 1; keep.append(not hole)
        rim = g(edge - 1.0, .16) if y < 0 else 0; r = 1.14 + .05 * rim + .035 * math.sin(math.atan2(x, z) * 13 + y * 5) * (.4 + max(0, y)) + .03 * fbm(p, 4)
        q = HC + Vector((x * .080 * r, y * .100 * r + .004, z * .118 * r)); q.z -= .02 * max(0, y); V.append(q); s = .7 + .4 * fbm(p, 8); f = 1.9 if math.sin(x * 26) * math.sin(z * 26) * math.sin(y * 26 + 1) > .55 else 1; C.append(tuple(np.array((.17, .035, .035)) * s * f * (1 - .4 * rim)))
    F = [q for q in sf if sum(keep[i] for i in q) == 3]; P = [(V, F, C)]
    ch = HC + Vector((0, -.055, -.150)); red = lambda q, i, w: tuple(np.array((.15, .03, .03)) * (.7 + .5 * fbm(q, 30)))
    P.append(tube([ch + Vector((-.02, 0, 0)), ch, ch + Vector((.02, 0, 0))], lambda i: [.012, .019, .012][i], 10, red))
    for s in (-1, 1): P.append(tube([ch + Vector((s * .01, 0, 0)), ch + Vector((s * .035, -.02, -.035)), ch + Vector((s * .05, -.015, -.095))], lambda i: [(.010, .006), (.022, .006), (.028, .004)][i], 10, red))
    for s in (-1, 1): P.append(tube([HC + Vector((s * .086, -.01, -.04)), HC + Vector((s * .066, -.035, -.105)), ch], lambda i: [(.02, .010), (.018, .011), (.012, .010)][i], 10, red))
    for i in range(16): # седые пряди
        s = R.choice((-1, 1)); a = HC + Vector((s * R.uniform(.046, .064), -.066 + R.uniform(0, .012), R.uniform(.035, .075))); L = R.uniform(.05, .13); k = R.uniform(.004, .016); wv = R.uniform(0, 6); P.append(tube([a + Vector((s * k * math.sin(t * 3) + .003 * math.sin(t * 9 + wv), -.020 * math.sin(t * 2.6), -L * t)) for t in np.linspace(0, 1, 9)], lambda i: .0008 - .00007 * i, 3, lambda q, i, w: (.33, .32, .30)))
    return join(P)
obj('scarf', *scarf(), origin=NECK, parent=head, mat='cloth')
# глаза: мутные, зрачок точкой, один больше
for s, r in ((-1, .0150), (1, .0168)):
    ev, ef = ico(4); c0 = HC + Vector((s * .0290, -.0660, .0095)); look = Vector((s * -.05, -1, -.05)).normalized(); V = [c0 + p * r for p in ev]; C = []
    for p in ev:
        a = p.angle(look); vein = .25 * max(0, .06 - abs(fbm((p.x, p.y, p.z), 5, 2))) / .06; k = (.02, .02, .02) if a < .13 else (.50, .53, .50) if a < .46 else (.62 - vein * .3, .56 - vein, .46 - vein); C.append(k)
    obj('eye' + ('L' if s < 0 else 'R'), V, ef, C, c0, head, 'eye')
# зубы: верхние сидят на голове, редкие
T = []
for i in range(7):
    if i == 4: continue
    x = -.024 + i * .008; L = R.uniform(.008, .015); a = HC + Vector((x, -.0745 + abs(x) * .55, -.0465)); T.append(tube([a, a + Vector((R.normal() * .001, -.001, -L * .6)), a + Vector((R.normal() * .002, 0, -L))], lambda i: [.0036, .0033, .0014][i], 7, lambda q, i, w: (.36 - .1 * i, .29 - .1 * i, .15 - .05 * i)))
obj('teeth', *join(T), origin=NECK, parent=head)
# --- руки: длинные, до колен
SL = (.10, .075, .088)
for s, n in ((-1, 'R'), (1, 'L')):
    S = Vector((s * .185, -.095, 1.385)); E = Vector((s * .245, -.09, 1.06)); W = Vector((s * .25, -.12, .66))
    slv = lambda q, i, w: cloth(q, SL, .8 + .4 * math.sin(w * 5 + i))
    up = obj('arm' + n, *tube([S.lerp(E, t) for t in np.linspace(-.08, 1.05, 12)], lambda i: .062 - .0016 * i + .004 * math.sin(i * 2.1), 18, slv), origin=S, parent=torso, mat='cloth')
    a = tube([E.lerp(W, t) for t in np.linspace(-.1, .62, 9)], lambda i: .046 + .0022 * i + .003 * math.sin(i * 2.4), 18, slv); b = tube([E.lerp(W, t) for t in np.linspace(.5, 1.02, 8)], lambda i: (.022 - .0006 * i, .019), 14, lambda q, i, w: skin(q, .75 + .2 * math.sin(w * 4)))
    fo = obj('fore' + n, *join([a, b]), origin=E, parent=up)
    P = []; pv, pf = ico(3); pc = W + Vector((0, -.004, -.045)); V = [pc + Vector((p.x * .019, p.y * .038, p.z * .05)) for p in pv]; P.append((V, pf, [skin(q, .85) for q in V]))
    for j in range(5):
        th = j == 4; y = -.030 + j * .019 if not th else -.034; b0 = W + Vector((0, y, -.082 if not th else -.03)); ln = [.135, .156, .15, .12, .095][j]; sp = (j - 1.5) * .010 if not th else -.05; cur = -s * .030
        pts = [b0, b0 + Vector((cur * .05, sp * .4, -ln * .38)), b0 + Vector((cur * .5, sp * .8, -ln * .72)), b0 + Vector((cur * 1.2, sp, -ln)), b0 + Vector((cur * 1.75, sp * 1.1, -ln * 1.2))]
        P.append(tube(pts, lambda i: [.0078, .0074, .0066, .0056, .0012][i] * (1.0), 9, lambda q, i, w: (.14, .11, .06) if i >= 4 else skin(q, [.8, .62, .8, .6][i])))
        for t in (1, 2): V = [pts[t] + p * .0092 for p in pv]; P.append((V, pf, [skin(q, .7) for q in V]))
    obj('hand' + n, *join(P), origin=W, parent=fo)
    # ступня
    fv, ff = ico(3); fc = Vector((s * .085, -.05, .035)); V = [fc + Vector((p.x * .042, p.y * .115, max(-.034, p.z * .042 * (1.2 if p.y > 0 else .8)))) for p in fv]
    leg = tube([Vector((s * .085, .02, .05)), Vector((s * .085, .02, .2)), Vector((s * .085, .02, .42))], lambda i: [.028, .036, .045][i], 12, lambda q, i, w: skin(q, .6)); obj('foot' + n, *join([(V, ff, [skin(q, .55) for q in V]), leg]), origin=(s * .085, .02, .6), parent=root)
out = os.path.join(H, '..', 'public', 'granny.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_morph=True, export_morph_normal=False, export_animations=False, export_vertex_color='ACTIVE', export_texcoords=False, export_extras=False)
print('glb', os.path.getsize(out) // 1024, 'КБ')
if len(sys.argv) > 1:
    d = sys.argv[1]; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = 480, 640; sc.view_settings.view_transform = 'AgX'
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .025, .04, 1); sc.world = w
    def light(p, e, col, size=.2): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = col; l.size = size; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector((0, -.1, 1.3)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
    light((-.9, -1.8, 1.0), 45, (1, .75, .45)); light((1.5, .9, 2.4), 30, (.5, .65, 1))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); sc.camera = cam
    def shot(n, p, t, lens, op=0): sk.value = op; cam.location = p; cam.data.lens = lens; cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{d}/{n}.png'; bpy.ops.render.render(write_still=True)
    shot('full', (1.1, -3.4, 1.4), (0, -.05, .82), 50); shot('face', (.12, -.95, 1.6), (0, -.2, 1.565), 75); shot('scream', (-.05, -.85, 1.55), (0, -.2, 1.54), 65, 1)
