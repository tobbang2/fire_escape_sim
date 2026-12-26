/* 지하주차장 장면: 자동차, 기둥, 충전기, 유도등, 상황별 불과 연기, 연출. 평면은 plan-parking.js */
{
  const PI = Math.PI,
    W = 0.9; // 자동차 폭의 절반
  /* 옆모습 윤곽 [앞뒤 위치, 높이]을 좌우로 늘여 차체를 만든다. 가장자리를 한 번 깎아 둥글게 보이게 한다 */
  function hull(profile, width) {
    const n = profile.length,
      cz = profile.reduce((a, p) => a + p[0], 0) / n,
      cy = profile.reduce((a, p) => a + p[1], 0) / n,
      ring = (side, k, inset) =>
        profile.map(([z, y]) => [side * (width(y) - inset), cy + (y - cy) * k, cz + (z - cz) * k]),
      rings = [ring(-1, 0.93, 0), ring(-1, 1, 0.07), ring(1, 1, 0.07), ring(1, 0.93, 0)],
      P = [],
      N = [],
      tri = (a, b, c) => {
        const u = b.map((v, i) => v - a[i]),
          v = c.map((q, i) => q - a[i]);
        let m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const L = Math.hypot(...m) || 1,
          out = m[0] * a[0] + m[1] * (a[1] - cy) + m[2] * (a[2] - cz) < 0 ? -1 : 1;
        m = m.map((q) => (q * out) / L);
        for (const p of out > 0 ? [a, b, c] : [a, c, b]) {
          P.push(...p);
          N.push(...m);
        }
      };
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          [a, b, c, d] = [rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]];
        tri(a, b, c);
        tri(a, c, d);
      }
    for (const r of [rings[0], rings[3]]) {
      const c = [r[0][0], cy, cz];
      for (let i = 0; i < n; i++) tri(c, r[i], r[(i + 1) % n]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N), 3));
    return g;
  }
  const BODY = [
      [2.08, 0.3],
      [2.1, 0.58],
      [1.98, 0.74],
      [1.05, 0.9],
      [-1.75, 0.95],
      [-2.05, 0.86],
      [-2.1, 0.5],
      [-2.02, 0.28],
    ],
    GLASS = [
      [1.0, 0.86],
      [0.28, 1.4],
      [-1.05, 1.42],
      [-1.75, 0.9],
    ],
    ROOF = [
      [0.36, 1.375],
      [0.2, 1.45],
      [-0.98, 1.47],
      [-1.16, 1.4],
    ],
    narrow = (y) => W - 0.06 - Math.max(0, y - 0.86) * 0.3;
  function car(e, { box: [a, b, c, d], color, face, ev }) {
    const x = (a + c) / 2,
      z = (b + d) / 2,
      at = (px, y, pz, ...r) => Shape.at(x + px * face, y, z + pz * face, ...r),
      M = Shape.at(x, 0, z, 1, 1, 1, 0, face > 0 ? 0 : PI),
      B = (x0, y0, z0, x1, y1, z1, k, r, glow) => {
        const X = [x + x0 * face, x + x1 * face].sort((p, q) => p - q),
          Z = [z + z0 * face, z + z1 * face].sort((p, q) => p - q);
        e.b.box(X[0], y0, Z[0], X[1], y1, Z[1], k, r, glow);
      };
    e.b.geo(
      hull(BODY, () => W),
      M,
      color,
    );
    e.b.geo(hull(GLASS, narrow), M, 0x2c3840);
    e.b.geo(
      hull(ROOF, (y) => narrow(y) + 0.015),
      M,
      color,
    );
    for (const s of [-1, 1]) {
      B(s * (narrow(1.1) + 0.02) - 0.012, 0.92, -0.42, s * (narrow(1.1) + 0.02) + 0.012, 1.4, -0.34, color, 0.004);
      B(s * 0.93 - 0.07, 0.9, 0.62, s * 0.93 + 0.07, 1.02, 0.74, color, 0.03);
      B(s * 0.9 - 0.008, 0.72, -0.28, s * 0.9 + 0.008, 0.745, -0.12, 0xd9dcdc, 0.004);
      B(s * 0.66 - 0.17, 0.6, 2.0, s * 0.66 + 0.17, 0.7, 2.1, 0xfdf6e4, 0.02, 1.15);
      B(s * 0.68 - 0.15, 0.66, -2.12, s * 0.68 + 0.15, 0.78, -2.02, 0xb5271d, 0.02);
      for (const w of [1.3, -1.28]) {
        e.b.geo(Shape.tube(0.335, 0.335, 0.05, 26), at(s * 0.885, 0.33, w, 1, 1, 1, 0, 0, PI / 2), 0x16181a);
        e.b.geo(Shape.tube(0.315, 0.315, 0.21, 26), at(s * 0.81, 0.315, w, 1, 1, 1, 0, 0, PI / 2), 0x232528);
        e.b.geo(Shape.tube(0.2, 0.2, 0.018, 20), at(s * 0.918, 0.315, w, 1, 1, 1, 0, 0, PI / 2), 0xc3c8c9);
        e.b.geo(Shape.tube(0.055, 0.055, 0.026, 12), at(s * 0.921, 0.315, w, 1, 1, 1, 0, 0, PI / 2), 0x5b6063);
      }
    }
    B(-0.42, 0.36, 2.04, 0.42, 0.5, 2.115, 0x25282b, 0.015);
    B(-0.26, 0.52, 2.08, 0.26, 0.63, 2.118, ev ? 0x9cc9e6 : 0xf4f4ef, 0.006); // 전기차 번호판은 하늘색
    B(-0.26, 0.55, -2.118, 0.26, 0.66, -2.08, ev ? 0x9cc9e6 : 0xf4f4ef, 0.006);
  }
  const back = (e) => (e.at === "farStair" ? "sW" : "sE");
  Scenes.parking = {
    zones: ["home", "east", "sE", "sW"],
    open: ["lot"],
    smoke: [14, 10.4, 22, 14.8],
    start: "start",
    // 창이 없는 곳: 해 대신 천장 바로 아래에서 내려오는 약한 빛으로 차 밑 그림자만 만든다
    light: {
      sun: [14.8, 9, 11.6],
      target: [14, 0, 10.2],
      sky: [0xf6f8f4, 0xaaa69c],
      level: { hemi: 1.8, sun: 0.75, fill: 0.2 },
      shadow: { left: -14, right: 14, top: 10, bottom: -10, near: 7, far: 14 },
      alarm: [15, 1.9, 9],
      alarm2: [23.5, 2, 10.5],
    },
    zoneAt(e) {
      const [x, z] = e.pos;
      return x > 25 ? "sE" : z < 3 ? "sW" : x > 18.4 ? "east" : "home";
    },
    furniture: {
      car,
      pillar(e, { box: [a, b, c, d], name }) {
        const x = (a + c) / 2,
          z = (b + d) / 2,
          zone = name[0] === "C" ? 0x2f8f86 : 0xd98a3c;
        e.b.box(a, 0, b, c, 2.4, d, 0xeae5da, 0.03);
        e.b.box(a - 0.006, 1.2, b - 0.006, c + 0.006, 1.86, d + 0.006, zone, 0.03);
        for (let i = 0; i < 5; i++)
          e.b.box(
            a - 0.008,
            i * 0.16,
            b - 0.008,
            c + 0.008,
            i * 0.16 + 0.16,
            d + 0.008,
            i % 2 ? 0x2c2e30 : 0xe9b93c,
            0.02,
          );
        const bg = "#" + zone.toString(16).padStart(6, "0"),
          m = e.sign(e.root, name, "", x, 1.53, d + 0.012, 0.46, 0.4, 0, bg);
        for (const [px, pz, r] of [
          [x, b - 0.012, PI],
          [a - 0.012, z, -PI / 2],
          [c + 0.012, z, PI / 2],
        ]) {
          const q = m.clone();
          q.position.set(px, 1.53, pz);
          q.rotation.y = r;
          e.root.add(q);
        }
      },
      charger(e, { box: [a, b, c, d] }) {
        e.b.box(a, 0.02, b, c, 1.45, d, 0xf2f4f2, 0.05);
        e.b.box(a + 0.07, 0.95, b - 0.008, c - 0.07, 1.3, b + 0.02, 0x22303a, 0.015);
        e.b.box(a + 0.11, 1.05, b - 0.012, c - 0.11, 1.22, b, 0x62d6a0, 0.006, 1.1);
        e.b.box(a, 0.3, b - 0.004, c, 0.42, b + 0.02, 0x2f9e6e, 0.006);
      },
    },
    details(e) {
      const line = (x0, z0, x1, z1, k = 0xf2efe6, y = 0.004) => e.b.box(x0, 0.001, z0, x1, y, z1, k, 0.0005);
      // 주차 칸과 차로 표시
      e.b.box(9.35, 0.0005, 13.05, 11.85, 0.002, 17.6, 0x3f9f78, 0.0004);
      for (const x of [6.95, 9.3, 11.85, 12.55, 15.05, 17.45, 18.15, 20.65, 23.05]) {
        line(x - 0.05, 3.1, x + 0.05, 7.7);
        line(x - 0.05, 13.1, x + 0.05, 17.6);
      }
      for (let x = 5.6; x < 22; x += 2.4) line(x, 10.35, x + 1.2, 10.45, 0xe9b93c);
      const ev = e.sign(e.root, "EV", "", 10.6, 0.008, 12.6, 1.1, 0.5, 0, "#3f9f78");
      ev.rotation.set(-PI / 2, 0, PI);
      // 벽 아래 띠와 층 표시
      for (const [x0, z0, x1, z1] of [
        [4.5, 3.06, 24.9, 3.075],
        [3.1, 17.725, 24.9, 17.74],
        [3.06, 3.1, 3.075, 17.7],
        [24.925, 10.95, 24.94, 17.7],
      ])
        e.b.box(x0, 0.7, z0, x1, 1.02, z1, 0x2f8f86, 0.002);
      e.sign(e.root, "B2", "지하 2층", 24.93, 1.62, 13.2, 1.5, 0.8, -PI / 2, "#2f8f86");
      e.sign(e.root, "B2", "지하 2층", 3.07, 1.62, 10.2, 1.5, 0.8, PI / 2, "#2f8f86");
      e.sign(e.root, "전기차 충전구역", "", 10.7, 1.75, 17.73, 1.5, 0.32, PI, "#2f9e6e");
      // 천장 배관
      for (const [z, r, k] of [
        [8.6, 0.05, 0xb8413a],
        [8.85, 0.035, 0xc9cdca],
        [12.75, 0.035, 0xb8413a],
      ])
        e.b.geo(Shape.tube(r, r, 21.8, 12), Shape.at(14, 2.28, z, 1, 1, 1, 0, 0, PI / 2), k);
      for (let x = 5; x < 25; x += 3.2)
        for (const z of [8.6, 12.75]) {
          e.b.geo(Shape.tube(0.016, 0.016, 0.1, 8), Shape.at(x, 2.2, z), 0xb8413a);
          e.b.geo(Shape.tube(0.045, 0.03, 0.012, 14), Shape.at(x, 2.145, z), 0xd9c27a);
        }
      // 유도등: 문 위와 천장에 매단 것
      const lit = (t, x, y, z, w, r, both) => {
        e.sign(e.root, t, "", x, y, z, w, 0.22, r);
        if (both) e.sign(e.root, both, "", x - Math.sin(r) * 0.05, y, z - Math.cos(r) * 0.05, w, 0.22, r + PI);
        e.halo(x + Math.sin(r) * 0.1, y, z + Math.cos(r) * 0.1, 1.5, 0x35d08a, 0.3);
      };
      lit("비상구", 24.9, 2.25, 10.3, 0.66, -PI / 2);
      lit("비상구", 3.8, 2.25, 3.1, 0.66, 0);
      lit("비상구 →", 5.7, 2.02, 8.8, 0.86, PI / 2, "비상구 ↑");
      lit("비상구 ↑", 12.2, 2.02, 10.4, 0.86, PI / 2, "비상구 ↑");
      lit("비상구 ↑", 22.4, 2.02, 10.4, 0.86, -PI / 2, "비상구 ↑");
      for (const [x, z] of [
        [5.7, 8.8],
        [12.2, 10.4],
        [22.4, 10.4],
      ])
        for (const s of [-0.3, 0.3])
          e.b.box(x - 0.03, 2.12, z + s - 0.008, x - 0.014, 2.4, z + s + 0.008, 0x55595a, 0.002);
      // 계단실
      for (const [x, z] of [
        [29.8, 10.3],
        [7.8, 1.9],
      ]) {
        // 계단 끝: 바깥빛이 들어오는 지상 출입문
        e.b.box(x - 0.05, 1.7, z - 0.56, x + 0.01, 3.72, z + 0.56, 0x4c565b, 0.01);
        for (const s of [-1, 1])
          e.b.box(
            x - 0.062,
            1.86,
            z + (s > 0 ? 0.03 : -0.47),
            x - 0.045,
            3.62,
            z + (s > 0 ? 0.47 : -0.03),
            0xffe7bd,
            0.004,
            1.25,
          );
        e.sign(e.root, "▲ 지상 1층", "", x - 0.03, 3.9, z, 0.9, 0.24, -PI / 2);
        e.halo(x - 0.2, 2.8, z, 3, 0xffd9a0, 0.35);
      }
      // 화재경보 단추
      e.b.box(24.86, 0.95, 9.12, 24.94, 1.75, 9.52, 0xc23a2b, 0.012);
      e.b.box(24.845, 1.5, 9.26, 24.87, 1.62, 9.38, 0xffd9c9, 0.02, 1.4);
      // 충전선: 충전기에서 전기차 앞바퀴 위까지
      let q = null;
      for (let i = 0; i <= 18; i++) {
        const k = i / 18,
          p = [12.05 - k * 0.42, 0.85 - Math.sin(k * PI) * 0.72, 17.28 - k * 2.95];
        if (q) Rigs.tools.line(e.root, 0.018, 0x1d2022).set(q, p);
        q = p;
      }
      e.part(0.07, 0.09, 0.16, 0x2f9e6e, 11.62, 0.84, 14.32, e.root, 0.02);
      const p = Shape.person({ cloth: 0x5f7f9a, pants: 0x3f4350 });
      e.root.add(p);
      e.people = [p];
      e.rig = Rigs.none(e);
    },
    env(e, v) {
      if (v === "P1") {
        e.fire(12.2, 0.34, 12.5, 0.46);
        for (const [x, y, z, w, h, r] of [
          [12.2, 0.17, 12.55, 0.5, 0.34, 0.1],
          [12.72, 0.12, 12.7, 0.36, 0.24, -0.3],
          [11.82, 0.1, 12.66, 0.3, 0.2, 0.4],
        ]) {
          e.part(w, h, w * 0.78, 0xc79a6a, x, y, z, e.root, 0.012).rotation.y = r;
          e.part(0.05, h + 0.004, w * 0.78 + 0.004, 0xe3c79a, x, y, z, e.root, 0.004).rotation.y = r;
        }
        e.ext = Rigs.extinguisher(e, { at: [17.22, 12.8], fire: [12.2, 12.5], bin: false });
        e.zone.home = 0.008;
      } else e.ext = Rigs.extinguisher(e, { at: [17.22, 12.8], bin: false });
      if (v === "P2") {
        e.zone.home = 0.012;
        e.emit.ev = {
          p: [10.7, 0.2, 13.35],
          rate: 26,
          s: 0.34,
          o: 0.5,
          wx: 7,
          wz: 2,
          d: [0.05, 0.42, -0.22],
          t: 0.3,
          white: 0.55,
        };
      }
      if (v === "P3") {
        e.fire(21.85, 0.86, 13.9, 0.9);
        e.zone.home = 0.022;
        e.zone.east = 0.34;
        e.emit.wall = {
          p: [22.4, 1.6, 11.2],
          rate: 24,
          s: 1.1,
          o: 0.62,
          wx: 9,
          wz: 18,
          d: [-0.22, 0.12, -0.1],
          t: 0.2,
        };
        e.emit.door = { p: [24.2, 1.2, 10.3], rate: 10, s: 1.2, o: 0.6, wx: 3, wz: 12, d: [-0.1, 0.1, 0], t: 0.2 };
      }
      e.place("start");
      for (let i = 0; i < 50; i++) e.update(0.1); // 처음부터 연기가 퍼져 있게 미리 돌린다
    },
    fx: (e) => ({
      async shout() {
        const p = e.people[0],
          a = p.rotation.y,
          b = Math.atan2(e.pos[0] - p.position.x, e.pos[1] - p.position.z);
        Sound.play("ok");
        await e.tween(420, (k) => (p.rotation.y = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k));
      },
      grab: () => e.ext.grab(),
      grow: () => e.tween(900, (k) => e.setFire(1 + k * 0.9)),
      async flare() {
        e.zone.home = 0.3;
        e.emit.ev = { ...e.emit.ev, rate: 44, s: 0.6, o: 0.65, white: 0.2, d: [0.1, 0.55, -0.6] };
        await e.tween(1100);
      },
      async thick() {
        e.zone.home = Math.max(e.zone.home, 0.2);
        e.zone.east = Math.max(e.zone.east, 0.5);
        await e.tween(900);
      },
      async spread() {
        e.zone.home = 0.05;
        e.emit.wall = { p: [11.2, 1.95, 10.2], rate: 24, s: 0.6, o: 0.45, wx: 6, wz: 16, d: [-0.45, 0.05, 0], t: 0.24 };
        await e.face([13, 1.7, 10.4], 450);
        await e.tween(900);
      },
      async evDark() {
        await e.face([25, 1.3, 8.15], 300);
        e.dimTo = 0.3;
        e.zone.east = Math.max(e.zone.east, 0.3);
        e.emit.lift = { p: [24.8, 0.6, 8.15], rate: 26, s: 0.4, o: 0.6, wx: 0.3, wz: 3, d: [-0.5, 0.3, 0] };
        e.door("elevator", 1);
        await e.tween(1300);
      },
      low() {
        e.eyeTo = 1.08;
      },
      async peek() {
        await e.touchHand();
        await e.door("stairW", 0.3);
        await e.tween(500);
      },
      async shutE() {
        Sound.play("door");
        await e.door("stairE", 0);
      },
      async shutW() {
        e.eyeTo = 1.55;
        Sound.play("door");
        await e.door("stairW", 0);
      },
      async stairSmoke() {
        const west = back(e) === "sW";
        e.emit.st = west
          ? { p: [3.9, 1.3, 2.9], rate: 30, s: 0.5, o: 0.6, wx: 3, d: [0.2, 0.4, -0.6] }
          : { p: [25.1, 1.3, 10.3], rate: 30, s: 0.5, o: 0.6, wz: 3, d: [0.6, 0.4, 0] };
        await e.face(west ? [3.8, 1.3, 3] : [25, 1.3, 10.3], 400);
        e.zone[back(e)] = 0.32;
        await e.tween(1000);
      },
    }),
  };
}
