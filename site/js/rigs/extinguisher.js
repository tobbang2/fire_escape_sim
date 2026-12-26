/* 소화기. 문구와 순서는 data 폴더의 시나리오가 정하고, 여기서는 모형과 동작만 만든다.
   act: { cam 카메라 [x,y,z, 보는x,y,z], at 표시 위치, tap(i) 누를 때, hold(k) 누르는 동안 0~1 } */
{
  const { mat, add, ball, tube, round, PI, metal, lerp, V, line } = Rigs.tools;
  // at: 소화기가 놓인 곳, fire: 불이 난 곳 [x, z], bin: 불붙은 휴지통을 둘지
  Rigs.extinguisher = (eng, { at = [7.55, 2.84], fire: [fx, fz] = [4.3, 3.75], bin: hasBin = true } = {}) => {
    const g = new THREE.Group(),
      red = mat(0xcf2f22, { specular: 0x888888, shininess: 70 }),
      blk = mat(0x1d1e20);
    add(
      g,
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.072, 0],
          [0.078, 0.02],
          [0.078, 0.34],
          [0.06, 0.4],
          [0.026, 0.42],
          [0.026, 0.45],
          [0, 0.45],
        ].map((p) => new THREE.Vector2(...p)),
        28,
      ),
      red,
    );
    add(g, tube(0.0795, 0.0795, 0.13, 28), mat(0xf6f1e6), 0, 0.2, 0);
    add(g, tube(0.0798, 0.0798, 0.03, 28), mat(0x00794a), 0, 0.28, 0);
    add(g, tube(0.028, 0.032, 0.05), metal(0xc2a469), 0, 0.46, 0);
    const low = add(g, round(0.028, 0.012, 0.17, 0.005), blk, 0, 0.485, 0.045),
      up = add(g, round(0.03, 0.012, 0.18, 0.005), blk, 0, 0.525, 0.05, 0.2);
    add(g, tube(0.019, 0.019, 0.016), metal(0xe8e4da), 0.035, 0.46, 0, 0, 0, PI / 2);
    const pin = new THREE.Group();
    add(pin, tube(0.004, 0.004, 0.09, 8), metal(0xe6c44a), 0, 0, 0, 0, 0, PI / 2);
    add(pin, new THREE.TorusGeometry(0.022, 0.0042, 8, 22), metal(0xe6c44a), -0.066, 0, 0);
    pin.position.set(0, 0.505, 0.01);
    g.add(pin);
    const curve = [
        [0, 0.46, -0.03],
        [-0.08, 0.44, -0.07],
        [-0.11, 0.3, -0.05],
        [-0.1, 0.14, -0.02],
      ],
      hose = Array.from({ length: 7 }, () => line(g, 0.0105, 0x1d1e20)),
      noz = new THREE.Group();
    add(noz, tube(0.012, 0.024, 0.11, 16), blk, 0, -0.055, 0);
    g.add(noz);
    const c0 = curve.map((p) => p.slice()),
      c1 = [
        [0, 0.46, -0.03],
        [-0.1, 0.5, -0.05],
        [-0.17, 0.47, -0.14],
        [-0.17, 0.44, -0.26],
      ];
    const setHose = (k) => {
      const c = c0.map((p, i) => p.map((v, j) => lerp(v, c1[i][j], k))),
        P = (t) =>
          [0, 1, 2].map(
            (j) =>
              (1 - t) ** 3 * c[0][j] +
              3 * t * (1 - t) ** 2 * c[1][j] +
              3 * t * t * (1 - t) * c[2][j] +
              t ** 3 * c[3][j],
          );
      for (let i = 0; i < 7; i++) hose[i].set(P(i / 7), P((i + 1) / 7));
      noz.position.set(...c[3]);
      noz.rotation.x = lerp(0, 1.62, k);
    };
    setHose(0);
    g.position.set(at[0], 0, at[1]);
    eng.root.add(g);
    const bin = new THREE.Group();
    add(
      bin,
      new THREE.CylinderGeometry(0.17, 0.13, 0.36, 26, 1, true),
      mat(0x8d9a93, { side: THREE.DoubleSide }),
      0,
      0.18,
      0,
    );
    add(bin, tube(0.13, 0.13, 0.02), mat(0x5f6a65), 0, 0.02, 0);
    add(bin, new THREE.TorusGeometry(0.17, 0.01, 8, 30), mat(0xaab6b0), 0, 0.36, 0, PI / 2);
    for (let i = 0; i < 6; i++)
      add(
        bin,
        ball(0.055, 7, 5),
        mat([0xf6ecdc, 0xe9dcc4, 0x4a3a30][i % 3]),
        Math.cos(i * 2) * 0.08,
        0.29 + (i % 2) * 0.03,
        Math.sin(i * 2) * 0.08,
      );
    bin.position.set(fx, 0, fz);
    if (hasBin) eng.root.add(bin);
    const look = [fx, 0.42, fz];
    let sp = false;
    return {
      async grab() {
        await eng.face([at[0], 0.4, at[1]], 350);
        eng.vm.attach(g);
        const p = g.position.clone(),
          q = g.quaternion.clone(),
          z = new THREE.Quaternion();
        await eng.tween(650, (k) => {
          g.position.set(lerp(p.x, 0.17, k), lerp(p.y, -0.66, k), lerp(p.z, -0.62, k));
          g.quaternion.slerpQuaternions(q, z, k);
        });
        g.traverse((o) => (o.castShadow = false));
      },
      acts: {
        pin: {
          cam: [fx + 2, 1.5, fz - 0.35, ...look],
          at: () => {
            const v = pin.getWorldPosition(V(0, 0, 0));
            return [v.x, v.y + 0.02, v.z];
          },
          async tap() {
            await eng.tween(520, (k) => {
              pin.position.x = -k * 0.24;
              pin.position.y = 0.505 + k * 0.1;
              pin.rotation.z = k * 1.4;
            });
            await eng.tween(320, (k) => {
              pin.position.y = 0.6 - k * k * 0.9;
            });
            pin.visible = false;
          },
        },
        nozzle: {
          cam: [fx + 1.8, 1.45, fz - 0.35, ...look],
          at: () => {
            const v = noz.getWorldPosition(V(0, 0, 0));
            return [v.x, v.y, v.z];
          },
          tap: () => eng.tween(700, setHose),
        },
        spray: {
          cam: [fx + 1.6, 1.4, fz - 0.3, ...look],
          at: () => [fx, 0.75, fz],
          hold(k, dt, active) {
            sp = active && k < 1;
            up.rotation.x = active ? 0.05 : 0.2;
            const f = V(0, 0, 0);
            noz.getWorldPosition(f);
            if (sp) {
              const d = V(fx, 0.3, fz).sub(f).normalize(),
                a = Math.sin(eng.t * 4) * 0.22;
              eng.emit.spray = {
                p: [f.x + d.x * 0.1, f.y + d.y * 0.1, f.z + d.z * 0.1],
                rate: 75,
                s: 0.1,
                o: 0.55,
                grow: 6,
                t: 1.15,
                spread: 0.01,
                j: 0.5,
                white: 1,
                d: [d.x * 2.7 - d.z * a * 2, d.y * 2.7, d.z * 2.7 + d.x * a * 2],
              };
              noz.rotation.z = a;
            } else delete eng.emit.spray;
            eng.setFire(Math.max(0, 1 - k * 1.08));
            if (k >= 1) {
              eng.zone.home = 0;
              eng.emit.fire && (eng.emit.fire.rate = 0);
              eng.tween(600, (q) => {
                g.position.y = lerp(-0.66, -1.5, q);
              });
            }
          },
        },
      },
    };
  };
}
