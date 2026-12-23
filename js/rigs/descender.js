/* 완강기 (아파트). 문구와 순서는 data 폴더의 시나리오가 정하고, 여기서는 모형과 동작만 만든다.
   act: { cam 카메라 [x,y,z, 보는x,y,z], at 표시 위치, tap(i) 누를 때, hold(k) 누르는 동안 0~1 } */
{
  const { mat, add, tube, round, PI, metal, lerp, sm, cl, V, line, along, facade } = Rigs.tools;
  Rigs.descender = (eng) => {
    const ground = -(eng.floor - 1) * 2.8,
      B = eng.b,
      px = 9.24,
      py = 1.93,
      pz = 9.3,
      L = 0.78,
      red = mat(0xcf2f22, { specular: 0x777777, shininess: 60 }),
      steel = metal(0xb9bfbf);
    facade(eng, { z: 9.475, dx: 0, L: -5.76, R: 17.16, cx: 5.7 });
    // 완강기함
    const bx = new THREE.Group();
    bx.position.set(9.92, 0.5, 9.2);
    eng.root.add(bx);
    eng.part(0.5, 0.62, 0.02, 0xf6f1e6, 0, 0, 0.12, bx);
    for (const s of [-1, 1]) {
      eng.part(0.02, 0.62, 0.24, 0xf6f1e6, s * 0.24, 0, 0, bx, 0.006);
      eng.part(0.5, 0.02, 0.24, 0xf6f1e6, 0, s * 0.3, 0, bx, 0.006);
    }
    const dr = new THREE.Group();
    dr.position.set(0.25, 0, -0.125);
    eng.part(0.5, 0.62, 0.016, 0xcf2f22, -0.25, 0, 0, dr, 0.006);
    eng.sign(dr, "완강기", "25~150kg · 한 명씩", -0.25, 0.08, -0.011, 0.4, 0.2, PI, "#cf2f22");
    eng.part(0.02, 0.1, 0.02, 0xe6e2d8, -0.45, -0.12, -0.016, dr, 0.006);
    bx.add(dr);
    eng.sign(eng.root, "완강기", "위치 표지", 9.92, 1.35, 9.335, 0.42, 0.24, PI);
    // 지지대
    add(eng.root, tube(0.026, 0.026, 1.1), steel, px, 1.44, pz);
    add(eng.root, tube(0.05, 0.055, 0.03), steel, px, 0.965, pz);
    const arm = new THREE.Group();
    arm.position.set(px, py, pz);
    eng.root.add(arm);
    add(arm, tube(0.02, 0.02, L), steel, -L / 2, 0, 0, 0, 0, PI / 2);
    add(arm, tube(0.034, 0.034, 0.12), steel, 0, 0, 0);
    add(arm, tube(0.012, 0.012, 0.42, 10), steel, -0.16, -0.14, 0, 0, 0, -0.82);
    add(arm, new THREE.TorusGeometry(0.034, 0.009, 10, 24), metal(0xe0a92e), -L + 0.03, -0.05, 0, 0, PI / 2, 0);
    // 완강기 본체: 후크, 나사, 조속기, 줄, 릴, 벨트
    const dev = new THREE.Group();
    eng.root.add(dev);
    const hk = add(dev, new THREE.TorusGeometry(0.034, 0.0085, 10, 26, 5.2), steel, 0, 0.09, 0, 0, 0, 1.0),
      scr = new THREE.Group();
    add(scr, tube(0.015, 0.015, 0.042, 6), metal(0xe0a92e));
    scr.position.set(0.034, 0.075, 0);
    dev.add(scr);
    add(dev, tube(0.011, 0.011, 0.05), steel, 0, 0.04, 0);
    const drum = add(dev, tube(0.072, 0.072, 0.05, 30), red, 0, -0.05, 0, PI / 2);
    add(dev, tube(0.05, 0.05, 0.054, 26), steel, 0, -0.05, 0, PI / 2);
    add(dev, round(0.05, 0.07, 0.04, 0.01), mat(0x2b2d30), 0, -0.13, 0);
    const reel = new THREE.Group();
    add(reel, tube(0.085, 0.085, 0.09, 26), mat(0xe9dfcb), 0, 0, 0, PI / 2);
    for (const s of [-1, 1]) add(reel, tube(0.12, 0.12, 0.012, 28), red, 0, 0, s * 0.05, PI / 2);
    eng.root.add(reel);
    const belt = new THREE.Group(),
      bm = mat(0xe0892e, { side: THREE.DoubleSide }),
      loop = add(belt, new THREE.CylinderGeometry(0.21, 0.21, 0.065, 40, 1, true), bm);
    add(belt, new THREE.CylinderGeometry(0.212, 0.212, 0.012, 40, 1, true), mat(0xf6ecdc, { side: THREE.DoubleSide }));
    const ring = add(belt, new THREE.TorusGeometry(0.026, 0.009, 10, 22), steel, 0, 0, 0.3, 0, PI / 2, 0),
      s1 = line(belt, 0.011, 0xe0892e),
      s2 = line(belt, 0.011, 0xe0892e);
    eng.root.add(belt);
    const r1 = line(eng.root, 0.0065, 0xf3ecdf),
      r2 = line(eng.root, 0.0065, 0xf3ecdf),
      torso = new THREE.Group();
    add(
      torso,
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.05, 0],
          [0.13, -0.07],
          [0.175, -0.2],
          [0.165, -0.5],
          [0.16, -0.75],
          [0, -0.75],
        ].map((p) => new THREE.Vector2(...p)),
        30,
      ),
      mat(0x3f6f86),
    ).scale.z = 0.78;
    torso.visible = false;
    eng.root.add(torso);
    let st = 0,
      rz = 0.3,
      by = 0,
      drop = 0,
      dir = 1,
      hands;
    const rad = { v: 0.21 },
      D = V(9.92, 0.5, 9.16),
      tip = () => arm.localToWorld(V(-L + 0.03, -0.05 - 0.115, 0)),
      rest = V(8.62, 1.5, 9.02);
    dev.position.copy(D);
    const beltR = (r) => {
      loop.scale.set(r / 0.21, 1, r / 0.21);
      belt.children[1].scale.copy(loop.scale);
      ring.position.z = rz;
      s1.set([0.05, 0, r * 0.96], [0.004, 0, rz]);
      s2.set([-0.05, 0, r * 0.96], [-0.004, 0, rz]);
    };
    beltR(0.21);
    const face = () => {
      const [x, z] = eng.pos;
      torso.position.set(x, eng.eye - 0.2, z);
      torso.rotation.y = eng.yaw + PI;
      belt.position.set(x, eng.eye - 0.44 + by, z);
      belt.rotation.y = eng.yaw + PI;
    };
    const tick = () => {
      if (st >= 2) {
        arm.updateWorldMatrix(true, false);
        dev.position.copy(tip());
      }
      const p = dev.position;
      if (st < 5) {
        belt.position.set(p.x - 0.1, p.y - 0.42, p.z + (st < 1 ? 0 : 0));
        belt.rotation.set(st < 1 ? 0 : 0, 0, 0);
        belt.scale.setScalar(st < 1 ? 0.6 : 0.85);
        r1.set([p.x - 0.015, p.y - 0.16, p.z], [belt.position.x, belt.position.y + 0.02, belt.position.z + 0.2]);
      } else {
        belt.scale.setScalar(1);
        face();
        const f = V(0, 0, rz)
          .applyAxisAngle(V(0, 1, 0), belt.rotation.y)
          .add(belt.position);
        r1.set([p.x - 0.015, p.y - 0.16, p.z], [f.x, f.y, f.z]);
      }
      if (!drop) {
        reel.position.set(p.x + 0.1, p.y - 0.36, p.z);
      }
      r2.set([p.x + 0.015, p.y - 0.16, p.z], [reel.position.x, reel.position.y, reel.position.z]);
      r1.visible = r2.visible = belt.visible = reel.visible = dev.visible = st > 0 || dr.rotation.y !== 0;
    };
    const cHook = [8.78, 1.6, 8.42, 8.62, 1.72, 9.3],
      cOut = [8.72, 1.62, 8.68, 9.12, 1.62, 10.2],
      cSit = [8.98, 1.6, 9.12, 9.2, 1.35, 10.3],
      out = [px, 0.98, 10.85, px, 0.8, 9.4];
    return {
      tick,
      start: () => {
        tick();
      },
      acts: {
        take: {
          cam: [9.35, 1.4, 8.35, 9.88, 0.55, 9.2],
          at: [9.92, 0.45, 9.1],
          async tap() {
            await eng.tween(650, (k) => (dr.rotation.y = -k * 2.0));
            st = 1;
            const p = dev.position.clone();
            await Promise.all([
              eng.shot(cHook, 1100),
              eng.tween(1100, (k) => {
                dev.position.lerpVectors(p, rest, k);
                dev.position.y += Math.sin(k * PI) * 0.12;
              }),
            ]);
          },
        },
        hook: {
          cam: cHook,
          at: () => {
            const t = tip();
            return [t.x, t.y + 0.2, t.z];
          },
          async tap() {
            arm.updateWorldMatrix(true, false);
            const p = dev.position.clone(),
              t = tip();
            await eng.tween(800, (k) => {
              dev.position.lerpVectors(p, t, k);
              dev.position.y += Math.sin(k * PI) * 0.05;
            });
            st = 2;
          },
        },
        screw: {
          cam: [8.6, 1.72, 8.72, 8.5, 1.78, 9.3],
          at: () => [dev.position.x + 0.03, dev.position.y + 0.07, dev.position.z],
          async tap(i) {
            await eng.tween(420, (k) => {
              scr.rotation.y = (i + k) * PI * 1.3;
              scr.position.y = 0.075 + (i + k) * 0.007;
            });
            if (i === 2) {
              arm.rotation.z = 0;
              await eng.tween(420, (k) => {
                arm.rotation.z = Math.sin(k * PI * 2) * 0.02;
              });
            }
          },
        },
        push: {
          cam: cOut,
          at: () => {
            arm.updateWorldMatrix(true, false);
            const t = arm.localToWorld(V(-0.4, 0, 0));
            return [t.x, t.y - 0.1, t.z];
          },
          hold(k) {
            const w = sm(cl(k / 0.42)),
              a = sm(cl((k - 0.42) / 0.58));
            eng.doors.rope.set(w);
            eng.doors.rope.k = w > 0.5 ? 1 : 0;
            arm.rotation.y = (a * PI) / 2;
            eng.r.shadowMap.needsUpdate = true;
          },
        },
        throw: {
          cam: [8.92, 1.8, 9.12, 9.45, 0.1, 10.5],
          at: () => [reel.position.x, reel.position.y, reel.position.z],
          async tap() {
            const p = reel.position.clone(),
              H = p.y - (ground - 0.1);
            drop = 1;
            const T = Math.min(2.4, Math.sqrt(H / 4.2));
            await eng.tween(
              T * 1000,
              (k) => {
                reel.position.set(p.x + k * 0.1, p.y - H * k * k, p.z + Math.min(0.5, k * 1.4));
                reel.rotation.z = k * 22;
              },
              false,
            );
            await eng.tween(350);
          },
        },
        belt: {
          cam: cSit,
          at: () => [eng.pos[0] + 0.12, eng.eye + 0.02, eng.pos[1] + 0.5],
          hold(k) {
            if (st < 5) {
              st = 5;
              torso.visible = true;
              by = 0.95;
            }
            by = lerp(0.95, 0, sm(k));
            eng.pitch = lerp(-0.2, -0.72, sm(cl(k * 1.6 - 0.6)));
          },
        },
        tight: {
          cam: [8.98, 1.6, 9.0, 9.12, 0.72, 9.55],
          at: () => {
            const f = V(0, 0.02, rz)
              .applyAxisAngle(V(0, 1, 0), belt.rotation.y)
              .add(belt.position);
            return [f.x, f.y, f.z];
          },
          async tap(i) {
            const a = rz,
              b = 0.3 - (i + 1) * 0.03,
              r0 = 0.21 - i * 0.007;
            await eng.tween(340, (k) => {
              rz = lerp(a, b, k);
              beltR(r0 - 0.007 * k);
            });
          },
        },
        sit: {
          cam: cSit,
          at: () => [px, eng.eye - 0.12, Math.max(eng.pos[1] + (eng.pos[1] > 9.9 ? -0.4 : 0.6), 9.6)],
          path: along(eng, [cSit, [9.0, 1.72, 9.32, 9.2, 1.0, 10.6], [9.0, 1.62, 9.85, 9.7, 1.1, 10.0], out]),
          hold(k) {
            this.path(k);
            if (!hands) {
              hands = [-1, 1].map((s) => {
                const h = Shape.hand(1, s);
                h.rotation.order = "YXZ";
                h.rotation.set(0.5, s * 0.32, (-s * PI) / 2);
                h.scale.setScalar(0.82);
                eng.vm.add(h);
                return h;
              });
            }
            hands.forEach((h, i) =>
              h.position.set(i ? 0.03 : -0.03, lerp(-0.7, i ? -0.2 : -0.11, sm(cl(k * 5))), -0.42),
            );
          },
        },
        down: {
          cam: out,
          at: () => [px, eng.eye - 0.32, 9.5],
          async tap(i) {
            const y0 = i ? eng.eye : out[1],
              end = ground - 0.25 + 1.5,
              y1 = lerp(out[1], end, (i + 1) / 5),
              T = 900 + Math.min(1500, (y0 - y1) * 260),
              h = hands[1];
            await eng.tween(
              T,
              (k) => {
                eng.eye = eng.eyeTo = lerp(y0, y1, k);
                const s = Math.sin(k * PI);
                eng.pos[1] = out[2] + s * 0.42;
                eng.pitch = -0.08 - s * 0.05;
                const q = Math.max(0, 1 - Math.abs(k - 0.08) * 7) + Math.max(0, 1 - (1 - k) * 7);
                h.position.set(0.03 + q * 0.15, -0.2 + q * 0.03, -0.42 - q * 0.34);
                h.rotation.set(0.5 + q * 0.5, 0.32 * (1 - q), (-PI / 2) * (1 - q));
              },
              false,
            );
            if (i === 4) {
              hands.forEach((x) => eng.vm.remove(x));
              await eng.tween(350, (k) => (eng.eye = eng.eyeTo = end - Math.sin(k * PI) * 0.12));
              await eng.tween(250);
              st = 0;
              dr.rotation.y = 0;
              torso.visible = false;
              await eng.shot([px, end, 10.9, 11.5, end + 0.2, 26], 1100);
            }
          },
        },
      },
    };
  };
}
