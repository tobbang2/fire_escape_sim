/* 장비 모형이 함께 쓰는 도구. 여기 있는 이름은 각 장비 파일에서 Rigs.tools로 꺼내 쓴다
   along: 여러 장면을 이어 카메라를 움직임 / facade: 건물 외벽과 지상 / waver: 천 흔들기 / line: 두 점을 잇는 줄 */
window.Rigs = {};
Rigs.tools = (() => {
  const { mat, add, cap, ball, tube, round } = Shape,
    PI = Math.PI,
    metal = (c) => mat(c, { specular: 0xaaaaaa, shininess: 80 }),
    lerp = (a, b, k) => a + (b - a) * k,
    sm = (k) => k * k * (3 - 2 * k),
    cl = (k) => Math.max(0, Math.min(1, k));
  const V = (...a) => new THREE.Vector3(...a);
  function line(par, r, color) {
    const m = add(par, new THREE.CylinderGeometry(r, r, 1, 8), mat(color));
    m.set = (a, b) => {
      const p = V(...a),
        q = V(...b),
        d = q.clone().sub(p),
        L = d.length() || 0.001;
      m.position.copy(p).addScaledVector(d, 0.5);
      m.scale.set(1, L, 1);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(L));
    };
    return m;
  }
  function along(eng, keys) {
    const Y = keys.map(([x, , z, lx, , lz]) => Math.atan2(-(lx - x), -(lz - z)));
    for (let i = 1; i < Y.length; i++)
      while (Math.abs(Y[i] - Y[i - 1]) > PI + 0.01) Y[i] += Y[i] < Y[i - 1] ? 2 * PI : -2 * PI;
    const Q = keys.map(([x, y, z, lx, ly, lz]) => Math.atan2(ly - y, Math.max(0.01, Math.hypot(lx - x, lz - z))));
    return (k) => {
      const n = keys.length - 1,
        t = cl(k) * n,
        i = Math.min(n - 1, Math.floor(t)),
        f = sm(t - i),
        a = keys[i],
        b = keys[i + 1];
      eng.pos = [lerp(a[0], b[0], f), lerp(a[2], b[2], f)];
      eng.eye = eng.eyeTo = lerp(a[1], b[1], f);
      eng.yaw = lerp(Y[i], Y[i + 1], f);
      eng.pitch = lerp(Q[i], Q[i + 1], f);
    };
  }
  function cloth(eng) {
    const g = new THREE.Group(),
      geo = new THREE.PlaneGeometry(0.42, 0.34, 14, 8),
      m = add(
        g,
        geo,
        new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, emissive: 0x4a4038 }),
        0.22,
        0.1,
        0,
      ),
      h = Shape.hand(0.95, 1);
    h.rotation.set(1.2, 0, 0);
    h.position.set(0, -0.03, 0.02);
    g.add(h);
    const base = geo.attributes.position.array.slice();
    g.wave = (t) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = base[i * 3] + 0.21;
        p.setZ(i, Math.sin(u * 13 - t * 9) * 0.05 * u * 2.4);
        p.setY(i, base[i * 3 + 1] - u * 0.12 + Math.sin(u * 8 - t * 7) * 0.02);
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    };
    return g;
  }
  function waver(eng) {
    let g,
      on = 0;
    return {
      async tap(i) {
        if (!g) {
          g = cloth(eng);
          eng.vm.add(g);
          await eng.tween(350, (k) => g.position.set(-0.02, lerp(-0.8, -0.16, k), -0.62));
        }
        on = 1;
        await eng.tween(800, (k) => {
          const s = Math.sin(k * PI * 2);
          g.position.x = -0.02 + s * 0.13;
          g.rotation.z = -s * 0.32;
          g.position.y = -0.16 + Math.abs(s) * 0.05;
        });
        if (i === 2) {
          await eng.tween(350, (k) => (g.position.y = lerp(-0.16, -0.9, k)));
          eng.vm.remove(g);
        }
      },
      tick(t) {
        if (on && g) g.wave(t);
      },
    };
  }
  function facade(eng, { z, dx, L, R, cx }) {
    const ground = -(eng.floor - 1) * 2.8,
      dz = z - 9.475,
      Z0 = z,
      B = eng.b,
      G = eng.night ? 0.42 : 1.05;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const g = c.getContext("2d"),
      s = 1024 / 11.4;
    g.fillStyle = "#e9dcc6";
    g.fillRect(0, 0, 1024, 512);
    g.fillStyle = "#d9c8ac";
    g.fillRect(0, 470, 1024, 42);
    g.fillStyle = "#c9b594";
    g.fillRect(0, 505, 1024, 7);
    const y = (v) => 512 - (v / 2.8) * 512;
    for (const [x0, x1] of [
      [0.4, 7.2],
      [7.7, 9.3],
    ]) {
      g.fillStyle = "#fbf9f4";
      g.fillRect(x0 * s - 6, y(2.55), (x1 - x0) * s + 12, 215);
      const n = Math.round((x1 - x0) / 1.4);
      for (let i = 0; i < n; i++) {
        const w = ((x1 - x0) * s) / n,
          q = g.createLinearGradient(0, y(2.5), 0, y(1.4));
        const lit = (i + (x0 > 5 ? 1 : 0)) % 3 === 0;
        q.addColorStop(0, lit ? "#ffdf9e" : "#8a6f7c");
        q.addColorStop(1, lit ? "#f3b56b" : "#c98f82");
        g.fillStyle = q;
        g.fillRect(x0 * s + i * w + 4, y(2.5), w - 8, 200);
      }
    }
    g.fillStyle = "#b9a588";
    g.fillRect(10.2 * s, 0, 9, 512);
    const T = (rx, ry, oy = 0) => {
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(rx, ry);
        t.offset.y = oy;
        t.anisotropy = 4;
        return new THREE.MeshLambertMaterial({ map: t });
      },
      W = 34.2,
      pl = (w, h, x, y, m) => {
        const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
        o.position.set(x, y, Z0);
        eng.root.add(o);
      };
    const nf = eng.floor - 1;
    if (nf) pl(W, nf * 2.8, cx, ground / 2 - 0.25 + 0.0, T(3, nf));
    pl(11.4, 2.8, L, 1.15, T(1, 1));
    pl(11.4, 2.8, R, 1.15, T(1, 1));
    pl(W, 14, cx, 9.55, T(3, 5));
    const gy = ground - 0.25,
      k = document.createElement("canvas");
    k.width = k.height = 1024;
    const q = k.getContext("2d");
    q.fillStyle = "#7f9a63";
    q.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) {
      q.fillStyle = ["rgba(90,120,70,.35)", "rgba(160,180,110,.28)"][i % 2];
      q.fillRect(Math.random() * 1024, Math.random() * 1024, 4, 7);
    }
    q.fillStyle = "#d8cbb4";
    q.fillRect(0, 0, 1024, 120);
    q.fillStyle = "#6d6a6c";
    q.fillRect(0, 300, 1024, 190);
    q.fillStyle = "#f3e9d6";
    for (let i = 0; i < 14; i++) q.fillRect(i * 80, 391, 44, 7);
    q.strokeStyle = "#e9dcc6";
    q.lineWidth = 34;
    q.beginPath();
    q.moveTo(560, 0);
    q.bezierCurveTo(560, 160, 480, 200, 500, 300);
    q.stroke();
    q.strokeStyle = "rgba(120,100,80,.3)";
    q.lineWidth = 2;
    for (let i = 0; i < 40; i++) q.strokeRect(i * 26, 0, 26, 120);
    const t = new THREE.CanvasTexture(k);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const f = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 46).rotateX(-PI / 2),
      new THREE.MeshLambertMaterial({ map: t }),
    );
    f.position.set(6 + dx, gy, 32.4 + dz);
    eng.root.add(f);
    for (let [x, z, s] of [
      [2, 19, 1],
      [5.4, 21, 1.25],
      [14.5, 19.5, 1.1],
      [18, 22, 1.35],
      [-4, 20, 1.2],
      [12.2, 34, 1.4],
      [3, 35, 1.3],
      [-8, 27, 1.5],
      [21, 33, 1.5],
      [-1, 15.2, 0.7],
      [15.5, 14.6, 0.75],
    ]) {
      x += dx;
      z += dz;
      B.geo(tube(0.08 * s, 0.13 * s, 1.5 * s, 8), Shape.at(x, gy + 0.75 * s, z), 0x7a5435);
      for (const [dx, dy, dz, r, kk] of [
        [0, 2.1, 0, 1, 0x6f9455],
        [0.55, 1.7, 0.2, 0.7, 0x5f8549],
        [-0.5, 1.8, -0.2, 0.75, 0x7da262],
        [0.1, 2.8, 0.1, 0.65, 0x8bae6b],
      ])
        B.geo(ball(r * s, 12, 9), Shape.at(x + dx * s, gy + dy * s, z + dz * s), kk, G);
    }
    for (let [x, k2] of [
      [1, 0xf3ecdf],
      [10, 0x5f7a86],
      [16, 0xd9775a],
    ]) {
      x += dx;
      B.box(x, gy + 0.25, 27.3 + dz, x + 4.1, gy + 0.85, 29.1 + dz, k2, 0.2, G);
      B.box(x + 0.8, gy + 0.8, 27.45 + dz, x + 3.2, gy + 1.4, 28.95 + dz, 0x2f3a42, 0.25, G);
    }
  }
  return { mat, add, cap, ball, tube, round, PI, metal, lerp, sm, cl, V, line, along, facade, cloth, waver };
})();
