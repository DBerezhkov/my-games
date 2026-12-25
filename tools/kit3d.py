"""Набор для лепки вещей: детали с фасками, точёные, мягкие, трубки. Ось y вверх, метры, перёд смотрит на +z.
Затенение в щелях запекается в цвет вершин. Всё складывается в один файл things.bin, его читает shared/things.ts.
Запуск: games/<игра>/tools/blender.sh games/<игра>/tools/things.py"""
import json, math, random
import bpy, bmesh, numpy as np
from mathutils import Euler, Matrix, Vector, noise
from mathutils.bvhtree import BVHTree
SCALE = {}  # материал -> повторов рисунка на метр
LIB = {}
def hexa(c): return np.array([(c >> 16 & 255), (c >> 8 & 255), c & 255]) / 255
def nz(p, s=1.0, o=2): return noise.fractal(Vector(p) * s, 1.0, 2.0, o)
class M:
    def __init__(s, name, floor=True): s.name, s.floor, s.parts, s.r, s.base = name, floor, [], random.Random(name), Matrix(); LIB[name] = s
    def at(s, x=0, y=0, z=0, rot=(0, 0, 0)): s.base = Matrix.Translation((x, y, z)) @ Euler(rot).to_matrix().to_4x4(); return s
    def add(s, V, F, UV, mat, at=(0, 0, 0), rot=(0, 0, 0), tint=0xffffff, sharp=35, vc=None):
        """UV: по точке на каждый угол каждой грани; vc: множитель цвета на вершину"""
        T = s.base @ Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4(); s.parts.append(([T @ Vector(v) for v in V], F, UV, mat, hexa(tint), math.cos(math.radians(sharp)), vc)); return s
    def _boxuv(s, V, F, mat, dims, along=None):
        k = SCALE.get(mat, 1); g = along if along is not None else int(np.argmax(dims)); du, dv = s.r.random(), s.r.random(); out = []
        for f in F:
            a, b, c = (Vector(V[f[i]]) for i in (0, 1, 2)); n = (b - a).cross(c - a); m = max(range(3), key=lambda i: abs(n[i])); ax = [i for i in range(3) if i != m]
            v = g if g in ax else (1 if 1 in ax else ax[1]); u = ax[0] if ax[1] == v else ax[1]; out.append([(V[i][u] * k + du, V[i][v] * k + dv) for i in f])
        return out
    def box(s, w, h, d, at, mat, bev=.006, rot=(0, 0, 0), tint=0xffffff, along=None, cut=.45, seg=1, warp=0):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); 
        for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * h, v.co.z * d))
        b = min(bev, w * .45, h * .45, d * .45)
        if b > .0008: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.5, affect='EDGES')
        for i, q in enumerate((w, h, d)):
            for j in range(1, math.ceil(q / cut)): co = [0, 0, 0]; no = [0, 0, 0]; co[i] = -q / 2 + q * j / math.ceil(q / cut); no[i] = 1; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
        bm.verts.index_update(); V = [tuple(v.co) for v in bm.verts]; F = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free()
        uv = s._boxuv(V, F, mat, (w, h, d), along)
        if warp: o = s.r.random() * 50; V = [tuple(Vector(v) + Vector((nz((v[0] + o, v[1], v[2]), 5), nz((v[0], v[1] + o, v[2]), 5), nz((v[0], v[1], v[2] + o), 5))) * warp) for v in V]
        return s.add(V, F, uv, mat, at, rot, tint)
    def lathe(s, prof, at, mat, n=20, rot=(0, 0, 0), tint=0xffffff, squash=1, sharp=35, warp=0, a0=0, a1=2 * math.pi):
        """prof: [(радиус, высота)] снизу вверх"""
        full = a1 - a0 > 6.28; k = SCALE.get(mat, 1); R = max(p[0] for p in prof); turns = max(1, round(2 * math.pi * R * k)); V, F, UV = [], [], []; m = n if full else n + 1; o = s.r.random(); L = [0]
        for i in range(1, len(prof)): L.append(L[-1] + math.dist(prof[i], prof[i - 1]) * k)
        sd = s.r.random() * 50
        for r, y in prof:
            for j in range(m):
                a = a0 + (a1 - a0) * j / n; x, z = math.sin(a) * r, math.cos(a) * r * squash; q = 1 + warp * nz((x * 4 + sd, y * 4, z * 4)) if warp else 1; V.append((x * q, y, z * q))
        for i in range(len(prof) - 1):
            for j in range(n):
                b, c = i * m + j, i * m + (j + 1) % m; d, e = c + m, b + m; f = [b, c, d, e]; u = [(j / n * turns + o, L[i]), ((j + 1) / n * turns + o, L[i]), ((j + 1) / n * turns + o, L[i + 1]), (j / n * turns + o, L[i + 1])]
                if prof[i][0] < 1e-6: f, u = [b, d, e], [u[0], u[2], u[3]]
                elif prof[i + 1][0] < 1e-6: f, u = [b, c, d], u[:3]
                F.append(tuple(f)); UV.append(u)
        return s.add(V, F, UV, mat, at, rot, tint, sharp)
    def cyl(s, r, h, at, mat, r2=None, rot=(0, 0, 0), tint=0xffffff, n=16, bev=.004, warp=0):
        r2 = r if r2 is None else r2; b = min(bev, h * .3, r * .3, max(r2, .002) * .5); a = -h / 2; return s.lathe([(0, a), (r - b, a), (r, a + b), (r2, -a - b), (max(0, r2 - b), -a), (0, -a)], at, mat, n, rot, tint, warp=warp)
    def ball(s, r, at, mat, rot=(0, 0, 0), tint=0xffffff, n=14, warp=0, rough=4, half=False):
        r = r if isinstance(r, tuple) else (r,) * 3; m = max(5, n // 2 + 1); k = SCALE.get(mat, 1); V, F, UV = [], [], []; sd = s.r.random() * 50; t0 = math.pi / 2 if half else 0
        for i in range(m + 1):
            t = t0 + (math.pi - t0) * i / m if not half else math.pi / 2 * (1 + i / m); 
            for j in range(n):
                a = 2 * math.pi * j / n; p = Vector((math.sin(t) * math.sin(a), -math.cos(t), math.sin(t) * math.cos(a))); q = 1 + warp * nz((p.x + sd, p.y, p.z), rough / 4) if warp else 1; V.append((p.x * r[0] * q, p.y * r[1] * q, p.z * r[2] * q))
        c = max(1, round(2 * math.pi * max(r) * k))
        for i in range(m):
            for j in range(n):
                b, d = i * n + j, i * n + (j + 1) % n; f = [b, d, d + n, b + n]; u = [(j / n * c, i / m * c / 2), ((j + 1) / n * c, i / m * c / 2), ((j + 1) / n * c, (i + 1) / m * c / 2), (j / n * c, (i + 1) / m * c / 2)]
                if i == 0 and not half: f, u = [f[0], f[2], f[3]], [u[0], u[2], u[3]]
                if i == m - 1: f, u = f[:3], u[:3]
                F.append(tuple(f)); UV.append(u)
        return s.add(V, F, UV, mat, at, rot, tint, 80)
    def tube(s, pts, r, mat, n=8, tint=0xffffff, loop=False, cap=True, at=(0, 0, 0), rot=(0, 0, 0), warp=0):
        """r: число или функция от доли длины"""
        P = [Vector(p) for p in pts]; N = len(P); k = SCALE.get(mat, 1); rr = r if callable(r) else (lambda t: r); V, F, UV = [], [], []; up = None; L = 0; sd = s.r.random() * 50; ls = []
        for i, p in enumerate(P):
            t = ((P[(i + 1) % N] - P[i - 1]) if loop else (P[min(i + 1, N - 1)] - P[max(i - 1, 0)])).normalized()
            if up is None: up = t.orthogonal().normalized()
            up = (up - t * up.dot(t)).normalized(); b = t.cross(up); q = rr(i / max(1, N - 1)); ls.append(L); L += (P[(i + 1) % N] - p).length * k
            for j in range(n): a = 2 * math.pi * j / n; o = up * math.cos(a) * q + b * math.sin(a) * q; w = 1 + warp * nz((p.x * 6 + o.x * 9 + sd, p.y * 6 + o.y * 9, p.z * 6 + o.z * 9)) if warp else 1; V.append(tuple(p + o * w))
        ls.append(L); c = max(1, round(2 * math.pi * rr(0) * k)); E = N if loop else N - 1
        for i in range(E):
            for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; i2 = (i + 1) % N; F.append((a, b, i2 * n + (j + 1) % n, i2 * n + j)); UV.append([(j / n * c, ls[i]), ((j + 1) / n * c, ls[i]), ((j + 1) / n * c, ls[i + 1]), (j / n * c, ls[i + 1])])
        if cap and not loop:
            for e, f in ((0, tuple(range(n))[::-1]), (N - 1, tuple(range((N - 1) * n, N * n)))): F.append(f); UV.append([(math.cos(j * 6.283 / n) * rr(e / (N - 1)) * k + .5, math.sin(j * 6.283 / n) * rr(e / (N - 1)) * k + .5) for j in range(n)])
        return s.add(V, F, UV, mat, at, rot, tint, 50)
    def ring(s, R, r, at, mat, rot=(0, 0, 0), n=20, m=7, tint=0xffffff, a=2 * math.pi, squash=1): # лежит в плоскости xz
        full = a > 6.28; c = n if full else n + 1; return s.tube([(math.cos(a * i / n) * R, 0, math.sin(a * i / n) * R * squash) for i in range(c)], r, mat, m, tint, full, True, at, rot)
    def soft(s, w, h, d, at, mat, rot=(0, 0, 0), tint=0xffffff, e=.35, n=10, lump=.02, sag=0, rough=3):
        """подушка: куб со скруглением e и вмятинами"""
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=n - 1, use_grid_fill=True); bm.verts.index_update(); V0 = [Vector(v.co) for v in bm.verts]; F = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); sd = s.r.random() * 50; V = []; H = Vector((w / 2, h / 2, d / 2)); R = min(H) * min(1, e * 2)
        for c in V0:
            p = Vector((c.x * H.x, c.y * H.y, c.z * H.z)); q = Vector([max(-(H[i] - R), min(H[i] - R, p[i])) for i in range(3)]); t = p - q; p = q + (t.normalized() * R if t.length > 1e-6 else t); n0 = (t if t.length > 1e-6 else c).normalized(); f = nz((p.x + sd, p.y, p.z), rough, 3); p += n0 * f * lump; p.y -= sag * max(0, 1 - (p.x / H.x) ** 2) * max(0, 1 - (p.z / H.z) ** 2) * (p.y > 0); V.append(tuple(p))
        return s.add(V, F, s._boxuv(V, F, mat, (w, h, d)), mat, at, rot, tint, 70)
    def sheet(s, f, nu, nv, mat, uv=None, at=(0, 0, 0), rot=(0, 0, 0), tint=0xffffff, both=True, sharp=70):
        """поверхность f(u, v), u и v от 0 до 1; uv - размер рисунка в повторах"""
        V = [tuple(f(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)]; W = nu + 1; F, UV = [], []; a, b = uv or (1, 1)
        for j in range(nv):
            for i in range(nu): F.append((j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i)); UV.append([(i / nu * a, j / nv * b), ((i + 1) / nu * a, j / nv * b), ((i + 1) / nu * a, (j + 1) / nv * b), (i / nu * a, (j + 1) / nv * b)])
        if both: k = len(V); V = V + V; UV = UV + [u[::-1] for u in UV]; F = F + [tuple(q + k for q in g[::-1]) for g in F]
        return s.add(V, F, UV, mat, at, rot, tint, sharp)
    def pic(s, w, h, at, mat, rot=(0, 0, 0), uv=(0, 0, 1, 1), tint=0xffffff): # рисунок целиком, смотрит на +z
        return s.add([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(0, 1, 2, 3)], [[(uv[0], uv[1]), (uv[2], uv[1]), (uv[2], uv[3]), (uv[0], uv[3])]], mat, at, rot, tint)
    def disc(s, r, at, mat, rot=(0, 0, 0), n=24, tint=0xffffff): # круг с рисунком, смотрит на +z
        A = [2 * math.pi * i / n for i in range(n)]; return s.add([(math.cos(a) * r, math.sin(a) * r, 0) for a in A], [tuple(range(n))], [[(math.cos(a) / 2 + .5, math.sin(a) / 2 + .5) for a in A]], mat, at, rot, tint)
def hemi(n):
    out = []
    for i in range(n): r = math.sqrt((i + .5) / n); a = i * 2.39996; out.append((r * math.cos(a), r * math.sin(a), math.sqrt(1 - r * r)))
    return out
HEMI = hemi(20)
def bake(m, reach=.3, power=.8):
    AV, AF = [], []
    for V, F, *_ in m.parts: k = len(AV); AV += V; AF += [tuple(i + k for i in f) for f in F]
    if m.floor: k = len(AV); AV += [Vector(p) for p in ((-9, 0, -9), (-9, 0, 9), (9, 0, 9), (9, 0, -9))]; AF.append((k, k + 1, k + 2, k + 3))
    tree = BVHTree.FromPolygons(AV, AF); memo = {}
    def ao(p, n):
        key = (round(p.x, 3), round(p.y, 3), round(p.z, 3), round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if key in memo: return memo[key]
        a = n.orthogonal().normalized(); b = n.cross(a); h = 0; o = p + n * .003
        for x, y, z in HEMI:
            d = tree.ray_cast(o, a * x + b * y + n * z, reach)[3]
            if d is not None: h += 1 - d / reach * .6
        memo[key] = r = 1 - power * h / len(HEMI); return r
    G = {}
    for V, F, UV, mat, col, cs, vc in m.parts:
        fn = []; near = [[] for _ in V]
        for i, f in enumerate(F):
            n = Vector((0, 0, 0)); 
            for a in range(1, len(f) - 1): n += (V[f[a]] - V[f[0]]).cross(V[f[a + 1]] - V[f[0]])
            fn.append(n); [near[v].append(i) for v in f]
        P, N, U, C, I = G.setdefault(mat, ([], [], [], [], [])); seen = {}
        for i, f in enumerate(F):
            if fn[i].length < 1e-12: continue
            un = fn[i].normalized(); ids = []
            for c, v in enumerate(f):
                n = sum((fn[j] for j in near[v] if fn[j].length > 1e-12 and fn[j].normalized().dot(un) > cs), Vector((0, 0, 0))).normalized(); u = UV[i][c]; key = (v, round(n.x, 2), round(n.y, 2), round(n.z, 2), round(u[0], 4), round(u[1], 4))
                if key not in seen: seen[key] = len(P); P.append(tuple(V[v])); N.append(tuple(n)); U.append(u); C.append(tuple(col * ao(V[v], n) ** .6 * (vc[v] if vc else 1)))
                ids.append(seen[key])
            for a in range(1, len(ids) - 1): I.append((ids[0], ids[a], ids[a + 1]))
    return G
def save(path, only=None):
    head, blob = {}, bytearray(); tv = tt = 0
    for name, m in LIB.items():
        if only and name not in only: continue
        G = bake(m); head[name] = []; vs = ts = 0
        for mat, (P, N, U, C, I) in G.items():
            U = np.array(U, float); U -= np.floor(U.min(0)); n = len(P); assert n < 65536 and U.max() < 60, (name, mat, n, U.max()); a = len(blob)
            for arr in (np.round(np.array(P) * 4000).astype('<i2'), np.round(U * 512).astype('<i2'), np.array(I, '<u2'), np.round(np.array(N) * 127).astype('i1'), np.round(np.clip(C, 0, 1) * 255).astype('u1')): blob += arr.tobytes()
            blob += b'\0' * (-len(blob) % 4); head[name].append([mat, a, n, len(I)]); vs += n; ts += len(I)
        tv += vs; tt += ts; print(f'{name}: {vs} точек, {ts} треугольников')
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(len(h).to_bytes(4, 'little') + h + blob); print(f'всего {len(head)} вещей, {tt} треугольников, {(len(h) + len(blob)) // 1024} КБ')
