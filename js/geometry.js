/* 모양 만들기: 모서리가 둥근 상자, 사람, 손, 식물. 정적인 것은 한 덩어리로 합쳐 빠르게 그린다. */
window.Shape = (() => {
  // 모서리를 깎고 법선을 섞어 적은 면으로 둥글게 보이는 상자
  const quads = [],
    bit = (c, a) => (c >> a) & 1;
  for (let a = 0; a < 3; a++)
    for (let s = 0; s < 2; s++) {
      const u = (a + 1) % 3,
        v = (a + 2) % 3,
        c = (i, j) => (s << a) | (i << u) | (j << v);
      quads.push([
        [c(0, 0), a],
        [c(1, 0), a],
        [c(1, 1), a],
        [c(0, 1), a],
      ]);
    }
  for (let e = 0; e < 3; e++)
    for (let i = 0; i < 4; i++) {
      const a = (e + 1) % 3,
        b = (e + 2) % 3,
        c = ((i & 1) << a) | ((i >> 1) << b),
        d = c | (1 << e);
      quads.push([
        [c, a],
        [c, b],
        [d, b],
        [d, a],
      ]);
    }
  const topo = [];
  {
    const P = ([c, a]) => [0, 1, 2].map((i) => (bit(c, i) ? 1 : -1) * (i === a ? 1 : 0.8));
    const tri = (p, q, r) => {
      const A = P(p),
        B = P(q),
        C = P(r),
        u = B.map((x, i) => x - A[i]),
        v = C.map((x, i) => x - A[i]),
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
        m = A.map((x, i) => x + B[i] + C[i]);
      const id = ([c, a]) => c * 3 + a;
      topo.push(...(n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0 ? [id(p), id(q), id(r)] : [id(p), id(r), id(q)]));
    };
    for (const [a, b, c, d] of quads) {
      tri(a, b, c);
      tri(a, c, d);
    }
    for (let c = 0; c < 8; c++) tri([c, 0], [c, 1], [c, 2]);
  }
  const verts = (b, r) => {
    const o = [];
    for (let c = 0; c < 8; c++)
      for (let a = 0; a < 3; a++) {
        const p = [0, 1, 2].map((i) => {
            const lo = b[i],
              hi = b[i + 3],
              q = i === a ? 0 : Math.min(r, (hi - lo) / 2);
            return bit(c, i) ? hi - q : lo + q;
          }),
          n = [0, 0, 0];
        n[a] = bit(c, a) ? 1 : -1;
        o.push([p, n]);
      }
    return o;
  };
  function round(w, h, d, r = 0.02) {
    const g = new THREE.BufferGeometry(),
      P = [],
      N = [];
    for (const [p, n] of verts([-w / 2, -h / 2, -d / 2, w / 2, h / 2, d / 2], r)) {
      P.push(...p);
      N.push(...n);
    }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N), 3));
    g.setIndex(topo.slice());
    return g;
  }
  const C = new Map(),
    rgb = (k) => {
      if (!C.has(k)) {
        const c = new THREE.Color(k);
        C.set(k, [c.r, c.g, c.b]);
      }
      return C.get(k);
    };
  // 정적 형상 모음. light(p, n, own)가 돌려준 밝기를 꼭짓점 색에 구워 넣는다.
  class Baker {
    constructor(light) {
      this.P = [];
      this.N = [];
      this.K = [];
      this.I = [];
      this.light = light;
    }
    v(p, n, k, own, glow) {
      const c = rgb(k),
        l = glow ? [glow, glow, glow] : this.light(p, n, own);
      this.P.push(...p);
      this.N.push(...n);
      this.K.push(c[0] * l[0], c[1] * l[1], c[2] * l[2]);
      return this.P.length / 3 - 1;
    }
    box(x0, y0, z0, x1, y1, z1, k, r = 0.012, glow = 0) {
      const b = [x0, y0, z0, x1, y1, z1],
        i0 = this.P.length / 3;
      for (const [p, n] of verts(b, r)) this.v(p, n, k, null, glow);
      for (const i of topo) this.I.push(i0 + i);
    }
    // 넓은 면은 잘게 나눠 구석 그림자와 조명 번짐이 부드럽게 보이게 한다
    panel(o, u, v, n, k, own, cell = 0.36) {
      const L = (a) => Math.hypot(...a),
        nu = Math.max(1, Math.ceil(L(u) / cell)),
        nv = Math.max(1, Math.ceil(L(v) / cell)),
        i0 = this.P.length / 3;
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++)
          this.v(
            o.map((x, q) => x + (u[q] * i) / nu + (v[q] * j) / nv),
            n,
            k,
            own,
          );
      const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
        flip = c[0] * n[0] + c[1] * n[1] + c[2] * n[2] < 0;
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = i0 + j * (nu + 1) + i,
            b = a + 1,
            d = a + nu + 1,
            e = d + 1;
          this.I.push(...(flip ? [a, d, b, b, d, e] : [a, b, d, b, e, d]));
        }
    }
    slab(x0, y0, z0, x1, y1, z1, k, own) {
      const X = x1 - x0,
        Y = y1 - y0,
        Z = z1 - z0;
      this.panel([x0, y0, z0], [X, 0, 0], [0, Y, 0], [0, 0, -1], k, own);
      this.panel([x0, y0, z1], [X, 0, 0], [0, Y, 0], [0, 0, 1], k, own);
      this.panel([x0, y0, z0], [0, 0, Z], [0, Y, 0], [-1, 0, 0], k, own);
      this.panel([x1, y0, z0], [0, 0, Z], [0, Y, 0], [1, 0, 0], k, own);
      this.panel([x0, y1, z0], [X, 0, 0], [0, 0, Z], [0, 1, 0], k, own);
      this.panel([x0, y0, z0], [X, 0, 0], [0, 0, Z], [0, -1, 0], k, own);
    }
    geo(g, m, k, glow = 0) {
      const p = g.attributes.position,
        n = g.attributes.normal,
        i0 = this.P.length / 3,
        a = new THREE.Vector3(),
        b = new THREE.Vector3(),
        nm = m.clone().invert().transpose();
      for (let i = 0; i < p.count; i++) {
        a.fromBufferAttribute(p, i).applyMatrix4(m);
        b.fromBufferAttribute(n, i).transformDirection(nm);
        this.v([a.x, a.y, a.z], [b.x, b.y, b.z], k, null, glow);
      }
      const ix = g.index;
      for (let i = 0; i < (ix ? ix.count : p.count); i++) this.I.push(i0 + (ix ? ix.getX(i) : i));
      g.dispose();
    }
    mesh(mat) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.P), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.N), 3));
      g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.K), 3));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.I), 1));
      const m = new THREE.Mesh(g, mat);
      m.castShadow = m.receiveShadow = true;
      return m;
    }
  }
  const at = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const q = new THREE.Quaternion(),
      a = new THREE.Quaternion();
    for (const [v, t] of [
      [[0, 1, 0], ry],
      [[1, 0, 0], rx],
      [[0, 0, 1], rz],
    ])
      if (t) q.multiply(a.setFromAxisAngle(new THREE.Vector3(...v), t));
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
  };
  const mat = (color, o = {}) => new THREE.MeshPhongMaterial({ color, specular: 0x222222, shininess: 24, ...o });
  const add = (par, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.castShadow = true;
    par.add(o);
    return o;
  };
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12),
    ball = (r, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b),
    tube = (r0, r1, h, s = 18) => new THREE.CylinderGeometry(r0, r1, h, s);
  function person({ cloth = 0xd9775a, pants = 0x46526b, hairC = 0x33251f, long = false } = {}) {
    const g = new THREE.Group(),
      skin = mat(0xf2c7a4),
      top = mat(cloth),
      leg = mat(pants),
      hair = mat(hairC, { shininess: 50 }),
      dark = mat(0x2a2220);
    for (const s of [-1, 1]) {
      add(g, cap(0.068, 0.56), leg, s * 0.095, 0.42, 0);
      add(g, Shape.round(0.12, 0.07, 0.23, 0.03), mat(0xf4efe6), s * 0.095, 0.045, 0.035);
      add(g, cap(0.05, 0.36), top, s * 0.235, 1.08, 0, 0, 0, s * 0.16);
      add(g, ball(0.052), skin, s * 0.275, 0.83, 0.01);
    }
    const pts = [
      [0, 0.68],
      [0.17, 0.7],
      [0.185, 0.85],
      [0.17, 1.05],
      [0.185, 1.2],
      [0.15, 1.3],
      [0.07, 1.35],
      [0, 1.36],
    ].map((p) => new THREE.Vector2(...p));
    add(g, new THREE.LatheGeometry(pts, 22), top).scale.z = 0.72;
    add(g, tube(0.05, 0.055, 0.1), skin, 0, 1.38, 0);
    const h = add(g, ball(0.135, 24, 18), skin, 0, 1.535, 0);
    h.scale.set(0.95, 1.08, 0.95);
    const c = add(g, new THREE.SphereGeometry(0.147, 24, 14, 0, 6.29, 0, 1.75), hair, 0, 1.555, -0.018);
    c.rotation.x = -0.36;
    add(g, ball(0.03), skin, -0.13, 1.53, 0);
    add(g, ball(0.03), skin, 0.13, 1.53, 0);
    for (const s of [-1, 1]) {
      add(g, ball(0.0145), dark, s * 0.047, 1.545, 0.122);
      add(g, Shape.round(0.042, 0.008, 0.008, 0.004), hair, s * 0.048, 1.59, 0.12, 0, 0, s * 0.18);
    }
    add(g, ball(0.014), skin, 0, 1.52, 0.132);
    add(g, ball(0.017), mat(0xb0584a), 0, 1.475, 0.118).scale.set(1, 1.2, 0.5);
    if (long) add(g, cap(0.105, 0.16), hair, 0, 1.45, -0.062).scale.z = 0.62;
    return g;
  }
  // 손: 손바닥이 -y를 보고 손가락이 -z를 향한다. curl로 쥔 정도를 정한다.
  function hand(curl = 0, side = 1) {
    const g = new THREE.Group(),
      skin = mat(0xf0c3a0, { specular: 0x1a1210 }),
      slv = mat(0x3f6f86);
    add(g, Shape.round(0.082, 0.03, 0.09, 0.013), skin);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group();
      f.position.set(-0.03 + i * 0.02, 0, -0.042);
      f.rotation.x = -curl * 1.25;
      add(f, cap(0.0098, 0.03), skin, 0, 0, -0.02, Math.PI / 2);
      const t = new THREE.Group();
      t.position.z = -0.04;
      t.rotation.x = -curl * 1.35;
      add(t, cap(0.009, 0.026 - (i % 3 ? 0 : 0.006)), skin, 0, 0, -0.016, Math.PI / 2);
      f.add(t);
      g.add(f);
    }
    const th = new THREE.Group();
    th.position.set(-side * 0.04, -0.004, 0.012);
    th.rotation.set(-curl * 0.7, side * (0.75 - curl * 0.4), 0);
    add(th, cap(0.0115, 0.042), skin, 0, 0, -0.026, Math.PI / 2);
    g.add(th);
    add(g, cap(0.029, 0.06), skin, 0, 0, 0.075, Math.PI / 2).scale.y = 1;
    add(g, tube(0.043, 0.055, 0.3), slv, 0, 0, 0.24, Math.PI / 2);
    add(g, new THREE.TorusGeometry(0.042, 0.007, 8, 20), slv, 0, 0, 0.092);
    return g;
  }
  return { round, Baker, at, mat, add, cap, ball, tube, person, hand };
})();
