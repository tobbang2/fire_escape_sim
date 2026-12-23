/* 하향식 피난구. 문구와 순서는 data 폴더의 시나리오가 정하고, 여기서는 모형과 동작만 만든다.
   act: { cam 카메라 [x,y,z, 보는x,y,z], at 표시 위치, tap(i) 누를 때, hold(k) 누르는 동안 0~1 } */
{
  const { mat, add, ball, tube, round, PI, metal, lerp, sm, along } = Rigs.tools;
  Rigs.hatch = (eng) => {
    const [a, b, c, d] = eng.plan.facility.hatch,
      w = c - a,
      l = d - b,
      Z = (b + d) / 2,
      B = eng.b,
      y0 = -2.75,
      yel = 0xe0a92e;
    for (const q of [
      [a - 0.05, b - 0.05, c + 0.05, b],
      [a - 0.05, d, c + 0.05, d + 0.05],
      [a - 0.05, b, a, d],
      [c, b, c + 0.05, d],
    ])
      B.box(q[0], -0.24, q[1], q[2], 0.022, q[3], yel, 0.004);
    B.slab(7, y0 - 0.1, 8, 11.4, y0, 9.4, 0xd2ccbf, "low");
    B.slab(7, y0, 7.94, 11.4, -0.25, 8, 0xf0e8da, "low");
    B.slab(6.94, y0, 8, 7, -0.25, 9.4, 0xf0e8da, "low");
    B.slab(11.4, y0, 8, 11.46, -0.25, 9.4, 0xf0e8da, "low");
    B.slab(7, y0, 9.4, 11.4, y0 + 1.05, 9.46, 0xf0e8da, "low");
    B.slab(7, y0 + 2.2, 9.4, 11.4, -0.25, 9.46, 0xf0e8da, "low");
    for (let i = 0; i < 4; i++) B.box(7 + i * 1.45, y0 + 1.05, 9.4, 7.06 + i * 1.45, y0 + 2.2, 9.45, 0xfbf9f4, 0.006);
    B.box(7, y0 + 1.03, 9.36, 11.4, y0 + 1.07, 9.5, 0xffffff, 0.008);
    for (let i = 1; i < 13; i++) B.box(7 + i * 0.35, y0, 8, 7.006 + i * 0.35, y0 + 0.002, 9.4, 0xa9a294, 0.001);
    B.geo(tube(0.06, 0.06, 0.012, 22), Shape.at(8.6, -0.257, 8.7), 0xfff1d6, 1.8);
    eng.halo(8.6, -0.33, 8.7, 0.6, 0xffd9a0, 0.3);
    eng.sign(eng.root, "아래층 발코니", "", 7.01, y0 + 1.65, 8.7, 0.8, 0.22, PI / 2, "#3b4347");
    eng.sign(eng.root, "하향식 피난구", "덮개 위 물건 금지", 11.325, 1.45, 8.7, 0.72, 0.36, -PI / 2);
    B.box(7.2, y0, 8.1, 7.6, y0 + 0.5, 8.4, 0xc79a6a, 0.012);
    const lid = new THREE.Group();
    lid.position.set(c, 0.04, Z);
    eng.root.add(lid);
    eng.part(w, 0.035, l, 0xc9cfcf, -w / 2, 0, 0, lid, 0.01, { specular: 0x888888, shininess: 60 });
    for (let i = 0; i < 5; i++)
      eng.part(w * 0.72, 0.006, 0.02, 0xaab1b1, -w / 2 + 0.05, 0.02, -0.2 + i * 0.1, lid, 0.002);
    eng.part(0.22, 0.004, 0.12, 0x00794a, -w / 2, 0.0245, 0.27, lid, 0.001);
    const lock = new THREE.Group();
    lock.position.set(-w + 0.1, 0.03, 0);
    lid.add(lock);
    add(lock, tube(0.05, 0.055, 0.02), mat(0xb42a1e));
    add(lock, round(0.15, 0.022, 0.035, 0.009), mat(0xd9412f), 0, 0.02, 0);
    const st = new THREE.Group();
    st.position.set(c - 0.02, 0.03, b + 0.04);
    add(st, round(0.022, 0.36, 0.022, 0.006), metal(0xaeb4b4), 0, 0.18, 0);
    add(st, ball(0.024), mat(0xd9412f), 0, 0.36, 0);
    st.visible = false;
    eng.root.add(st);
    const lad = new THREE.Group(),
      n = 9,
      rung = [];
    lad.position.set(a + 0.05, 0, Z);
    eng.root.add(lad);
    const rail = [-0.17, 0.17].map((z) => {
      const m = add(lad, round(0.028, 1, 0.028, 0.008), metal(0xb9bfbf));
      m.position.z = z;
      return m;
    });
    for (let i = 0; i < n; i++) rung.push(add(lad, tube(0.014, 0.014, 0.34, 12), metal(0xe0a92e), 0, 0, 0, PI / 2));
    const lever = add(eng.root, round(0.06, 0.03, 0.1, 0.01), mat(0xd9412f), a - 0.02, 0.035, Z + 0.24);
    const ext = (k) => {
      const L = lerp(0.2, 2.62, k);
      for (const r of rail) {
        r.scale.y = L;
        r.position.y = -0.05 - L / 2;
      }
      rung.forEach((m, i) => (m.position.y = -0.08 - ((L - 0.08) * i) / (n - 1)));
    };
    ext(0);
    const over = [9.05, 1.45, 8.7, 10.3, 0.05, 8.7];
    let hands;
    return {
      acts: {
        lock: {
          cam: over,
          at: [a + 0.1, 0.12, Z],
          async tap() {
            await eng.tween(550, (k) => {
              lock.rotation.y = (k * PI) / 2;
            });
            await eng.tween(300, (k) => {
              lock.position.y = 0.03 + k * 0.05;
              lock.position.x = -w + 0.1 - k * 0.0;
            });
          },
        },
        open: {
          cam: [9.0, 1.4, 8.7, 10.3, 0.2, 8.7],
          at: [a + 0.12, 0.2, Z],
          hold(k) {
            lid.rotation.z = -sm(k) * 1.78;
            eng.r.shadowMap.needsUpdate = true;
          },
        },
        fix: {
          cam: [9.1, 1.4, 8.75, 10.65, 0.25, 8.6],
          at: [c - 0.02, 0.4, b + 0.06],
          async tap() {
            st.visible = true;
            await eng.tween(650, (k) => {
              st.rotation.z = lerp(1.5, -0.12, k);
              st.rotation.x = 0;
            });
          },
        },
        ladder: {
          cam: [9.45, 1.5, 8.95, 10.25, -0.6, 8.66],
          at: [a - 0.02, 0.1, Z + 0.24],
          async tap() {
            await eng.tween(200, (k) => (lever.position.y = 0.035 - k * 0.018));
            await eng.tween(1500, (k) => ext(Math.min(1, k * 1.06 - Math.max(0, k * 1.06 - 1))));
            eng.bob = 0;
          },
        },
        down: {
          cam: [9.45, 1.5, 8.95, 10.25, -0.6, 8.66],
          at: () => [a + 0.05, eng.eye - 0.35, Z],
          path: along(eng, [
            [9.45, 1.5, 8.95, 10.25, -0.6, 8.66],
            [10.36, 1.35, 8.7, 9.95, 0.6, 8.7],
            [10.4, 0.2, 8.7, 9.95, 0, 8.7],
            [10.4, -1.25, 8.7, 9.95, -1.35, 8.7],
          ]),
          hold(k) {
            this.path(k);
            if (k > 0.3 && !hands) {
              hands = [-1, 1].map((s) => {
                const h = Shape.hand(1, s);
                h.rotation.set(0.5, 0, 0);
                eng.vm.add(h);
                return h;
              });
            }
            if (hands)
              hands.forEach((h, i) =>
                h.position.set(i ? 0.14 : -0.14, -0.2 + Math.sin(k * 26 + i * PI) * 0.055, -0.38),
              );
            if (k >= 1) {
              hands.forEach((h) => eng.vm.remove(h));
              eng.shot([9.35, -1.25, 8.7, 7, -1.3, 8.8], 900);
            }
          },
        },
      },
    };
  };
}
