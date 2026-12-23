/* 간이완강기 (숙박시설). 문구와 순서는 data 폴더의 시나리오가 정하고, 여기서는 모형과 동작만 만든다.
   act: { cam 카메라 [x,y,z, 보는x,y,z], at 표시 위치, tap(i) 누를 때, hold(k) 누르는 동안 0~1 } */
{
  const { mat, add, cap, tube, PI, metal, lerp, sm, cl, V, line, along, facade } = Rigs.tools;
  Rigs.simple = (eng) => {
    const GY = -(eng.floor - 1) * 2.8 - 0.25,
      Zf = 11.475,
      red = mat(0xcf2f22, { specular: 0x777777, shininess: 60 }),
      steel = metal(0xb9bfbf),
      A = V(13.5, 1.52, 11.27),
      P0 = new THREE.Group();
    eng.root.add(P0);
    facade(eng, { z: Zf, dx: 6.8, L: 3.24, R: 19.56, cx: 11.4 });
    // 벽 고리(앵커) 하나를 셋이 함께 쓴다
    eng.part(0.12, 0.12, 0.014, 0xaeb4b4, A.x, A.y, 11.333, P0, 0.006, { specular: 0x999999, shininess: 70 });
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      add(P0, tube(0.007, 0.007, 0.01, 6), steel, A.x + x * 0.044, A.y + y * 0.044, 11.322, PI / 2);
    add(P0, new THREE.TorusGeometry(0.052, 0.0095, 12, 30), metal(0xe0a92e), A.x, A.y - 0.012, 11.275, 0, PI / 2, 0);
    eng.sign(P0, "간이완강기 고리", "", A.x, A.y + 0.17, 11.336, 0.3, 0.07, PI, "#cf2f22");
    const boxes = [0, 1, 2].map(() => {
      const g = new THREE.Group();
      eng.part(0.36, 0.26, 0.02, 0xf6f1e6, 0, 0.13, 0.09, g, 0.006);
      for (const s of [-1, 1]) eng.part(0.02, 0.26, 0.18, 0xf6f1e6, s * 0.17, 0.13, 0, g, 0.006);
      eng.part(0.36, 0.02, 0.18, 0xf6f1e6, 0, 0.01, 0, g, 0.006);
      eng.part(0.36, 0.02, 0.18, 0xf6f1e6, 0, 0.25, 0, g, 0.006);
      const d = new THREE.Group();
      d.position.set(0.18, 0.13, -0.095);
      eng.part(0.36, 0.26, 0.014, 0xcf2f22, -0.18, 0, 0, d, 0.006);
      eng.sign(d, "간이완강기", "본 제품은 1회용임", -0.18, 0.01, -0.0085, 0.3, 0.17, PI, "#cf2f22");
      g.add(d);
      g.lid = d;
      P0.add(g);
      return g;
    });
    const spots = {
      desk: [
        [13.5, 0, 8.3, PI / 2],
        [13.5, 0, 8.75, PI / 2],
      ],
      curtain: [
        [10.15, 0, 11.28, 0],
        [10.55, 0, 11.28, 0],
      ],
      bed: [
        [9.62, 0, 9.2, PI / 2],
        [9.62, 0.26, 9.2, PI / 2],
      ],
      ready: [
        [10.42, 0, 10.93, 0],
        [10.82, 0, 10.93, 0],
        [10.62, 0.26, 10.93, 0],
      ],
    };
    // 한 벌: 고리(로프 끝), 조속기, 벨트, 릴
    function unit(seat) {
      const u = {
        g: new THREE.Group(),
        hook: new THREE.Group(),
        reg: new THREE.Group(),
        reel: new THREE.Group(),
        belt: new THREE.Group(),
        rz: 0.29,
      };
      P0.add(u.g);
      u.g.add(u.hook, u.reg, u.reel, u.belt);
      add(u.hook, new THREE.TorusGeometry(0.03, 0.0072, 10, 24, 5.3), steel, 0, 0, 0, 0, 0, 0.9);
      u.scr = add(u.hook, tube(0.013, 0.013, 0.036, 6), metal(0xe0a92e), 0.03, -0.012, 0);
      add(u.hook, tube(0.009, 0.009, 0.05), steel, 0, -0.055, 0);
      add(
        u.reg,
        new THREE.LatheGeometry(
          [
            [0, -0.075],
            [0.034, -0.075],
            [0.05, -0.05],
            [0.05, 0.045],
            [0.032, 0.07],
            [0, 0.07],
          ].map((p) => new THREE.Vector2(...p)),
          28,
        ),
        red,
      );
      add(u.reg, tube(0.0512, 0.0512, 0.046, 28), mat(0xf6f1e6), 0, 0, 0);
      add(u.reg, tube(0.014, 0.014, 0.03), steel, 0, 0.08, 0);
      add(u.reg, tube(0.014, 0.014, 0.03), steel, 0, -0.085, 0);
      eng.sign(u.reg, "조속기", "", 0, 0, 0.0525, 0.062, 0.03, 0, "#f6f1e6", "#cf2f22");
      add(u.reel, tube(0.08, 0.08, 0.08, 24), mat(0xe9dfcb), 0, 0, 0, PI / 2);
      for (const s of [-1, 1]) add(u.reel, tube(0.112, 0.112, 0.011, 26), red, 0, 0, s * 0.045, PI / 2);
      u.loop = add(
        u.belt,
        new THREE.CylinderGeometry(0.21, 0.21, 0.065, 40, 1, true),
        mat(0xe0892e, { side: THREE.DoubleSide }),
      );
      u.stripe = add(
        u.belt,
        new THREE.CylinderGeometry(0.212, 0.212, 0.012, 40, 1, true),
        mat(0xf6ecdc, { side: THREE.DoubleSide }),
      );
      u.ring = add(u.belt, new THREE.TorusGeometry(0.024, 0.008, 10, 22), steel, 0, 0, 0.29, 0, PI / 2, 0);
      u.s1 = line(u.belt, 0.0105, 0xe0892e);
      u.s2 = line(u.belt, 0.0105, 0xe0892e);
      u.s3 = line(u.g, 0.011, 0xe0892e);
      u.r = [0, 1, 2].map(() => line(u.g, 0.006, 0xf3ecdf));
      u.size = (r) => {
        u.loop.scale.set(r / 0.21, 1, r / 0.21);
        u.stripe.scale.copy(u.loop.scale);
        u.ring.position.z = u.rz;
        u.s1.set([0.045, 0, r * 0.96], [0.004, 0, u.rz]);
        u.s2.set([-0.045, 0, r * 0.96], [-0.004, 0, u.rz]);
      };
      u.size(0.21);
      u.S = V(seat, 0.925, 11.43);
      u.S2 = V(seat, 0.9, 11.5);
      // 로프: 고리 → (창틀) → 조속기 → 릴
      u.rope = (out) => {
        const h = u.hook.position,
          g = u.reg.position,
          l = u.reel.position,
          a = [h.x, h.y - 0.08, h.z],
          b = [g.x, g.y + 0.09, g.z];
        if (out) {
          u.r[0].set(a, u.S.toArray());
          u.r[1].set(u.S2.toArray(), b);
        } else {
          u.r[0].set(a, b);
          u.r[1].set(b, b);
        }
        u.r[2].set([g.x, g.y - 0.09, g.z], [l.x, l.y, l.z]);
        const r = u.ring.getWorldPosition(V(0, 0, 0));
        u.s3.set([r.x, r.y, r.z], [g.x, g.y - 0.07, g.z]);
      };
      u.g.visible = false;
      return u;
    }
    const me = unit(12.78),
      crew = [unit(12.5), unit(12.64)],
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
    P0.add(torso);
    crew.forEach((u, i) => {
      u.hook.position.set(A.x - 0.012 + i * 0.014, A.y - 0.085, A.z);
      u.size(0.2);
    });
    let st = 0,
      by = 0,
      thrown = false,
      hands,
      tow;
    const REST = V(12.7, 1.42, 10.72);
    // 가족의 장비는 몸을 따라간다
    const wear = (i) => {
      const p = eng.people[i],
        u = crew[i],
        s = p.scale.y,
        y = p.rotation.y;
      u.belt.position.set(p.position.x, p.position.y + 1.13 * s, p.position.z);
      u.belt.rotation.y = y;
      u.belt.scale.setScalar(s);
      const f = V(0, 0.2 * s, 0.34 * s).applyAxisAngle(V(0, 1, 0), y);
      u.reg.position.copy(u.belt.position).add(f);
      u.belt.updateWorldMatrix(true, true);
      if (u.land !== undefined) u.reel.position.set(u.S.x - 0.1, GY + 0.12, 12.35);
      else u.reel.position.set(u.reg.position.x - 0.12, u.reg.position.y - 0.45, u.reg.position.z);
      u.rope(p.position.z > 11.3 || p.position.y < -0.5);
    };
    async function descend(i) {
      // 창틀을 넘어 땅까지 내려간다
      const p = eng.people[i],
        u = crew[i],
        x = u.S.x,
        a = p.position.clone(),
        h0 = p.scale.y;
      u.land = 1;
      const K = [
        [a.x, 0, a.z],
        [x, 0.12, 11.02],
        [x, 0.82, 11.36],
        [x, 0.4, 11.9],
        [x, -0.9, 11.95],
      ];
      await eng.tween(
        1900,
        (k) => {
          const t = k * 4,
            j = Math.min(3, Math.floor(t)),
            f = sm(t - j);
          p.position.set(...K[j].map((v, q) => lerp(v, K[j + 1][q], f)));
          p.rotation.y = PI;
        },
        false,
      );
      eng.shot([12.98, 1.5, 11.74, 12.55, GY + 1, 14.3], 900);
      await eng.tween(
        eng.still ? 900 : 2700,
        (k) => {
          p.position.set(x, lerp(-0.9, GY, k), 11.95 + Math.abs(Math.sin(k * PI * 4)) * 0.22 * (1 - k * 0.5));
        },
        false,
      );
      const e = i ? [12.75, 13.9] : [11.95, 13.7];
      u.land = 2;
      u.belt.visible = u.s3.visible = false;
      await eng.tween(650, (k) => {
        p.position.set(lerp(x, e[0], k), GY, lerp(11.95, e[1], k));
        p.rotation.y = lerp(PI, 0.15, k);
      });
      u.reg.position.set(x, GY + 0.1, 12.2);
      u.rope(true);
      await eng.tween(250);
    }
    const face = () => {
      const [x, z] = eng.pos,
        y = eng.yaw + PI;
      torso.position.set(x, eng.eye - 0.2, z);
      torso.rotation.y = y;
      me.belt.position.set(x, eng.eye - 0.44 + by, z);
      me.belt.rotation.y = y;
      me.belt.updateWorldMatrix(true, true);
      const f = V(0.02, 0.17, 0.36).applyAxisAngle(V(0, 1, 0), y);
      me.reg.position.copy(me.belt.position).add(f);
      me.reg.rotation.y = y + PI;
    };
    const tick = () => {
      crew.forEach((u, i) => {
        u.g.visible = !!u.on;
        if (u.on && u.land !== 2) wear(i);
      });
      me.g.visible = st > 0;
      if (!st) return;
      if (st < 3) {
        me.belt.position.set(me.reg.position.x, me.reg.position.y - 0.3, me.reg.position.z - 0.02);
        me.belt.rotation.y = PI;
        me.belt.scale.setScalar(0.85);
        me.belt.updateWorldMatrix(true, true);
      } else {
        me.belt.scale.setScalar(1);
        face();
      }
      if (!thrown)
        me.reel.position.set(
          me.reg.position.x + (st < 3 ? 0.17 : 0.3),
          me.reg.position.y - 0.22,
          me.reg.position.z + (st < 3 ? 0 : 0.02),
        );
      me.rope(eng.pos[1] > 11.3);
      if (me.done) me.r.forEach((l) => (l.visible = false));
    };
    const cHook = [12.95, 1.6, 10.48, 13.48, 1.46, 11.3],
      cBelt = [12.62, 1.56, 10.5, 12.74, 1.3, 11.6],
      out = [12.78, 0.72, 12.62, 12.78, 0.55, 11.4];
    return {
      tick,
      place(where, n) {
        boxes.forEach((b, i) => {
          const q = spots[where][i];
          b.visible = i < n && !!q;
          if (q) {
            b.position.set(q[0], q[1], q[2]);
            b.rotation.y = q[3] === 0 ? 0 : -q[3];
            if (where === "bed") b.rotation.y = PI / 2 + PI;
          }
        });
        if (where === "bed") boxes.forEach((b) => (b.rotation.y = -PI / 2));
        if (where === "desk") boxes.forEach((b) => (b.rotation.y = PI / 2));
      },
      acts: {
        towel: {
          cam: [12.95, 1.25, 6.05, 12.95, 0.05, 4.9],
          at: (i) => [i ? 13.12 : 12.75, 0.12, 4.95],
          async tap(i) {
            if (!tow) {
              tow = new THREE.Group();
              for (let j = 0; j < 3; j++)
                add(
                  tow,
                  cap(0.04, 0.78),
                  mat([0xf3ecdf, 0xfbf7ef, 0xe6dccb][j]),
                  0,
                  0.035 + (j === 2 ? 0.042 : 0),
                  [-0.02, 0.035, 0.01][j],
                  0,
                  0,
                  PI / 2,
                );
              P0.add(tow);
              await eng.tween(700, (k) => {
                tow.position.set(12.95, lerp(0.8, 0, k * k), lerp(5.6, 4.93, k));
                tow.rotation.z = lerp(0.35, 0.09, k);
              });
              eng.emit.gap && (eng.emit.gap.rate = 7);
            } else {
              await eng.tween(420, (k) => {
                tow.rotation.z = lerp(0.09, 0, k);
                tow.position.z = lerp(4.93, 4.9, k);
              });
              eng.emit.gap && (eng.emit.gap.rate = 3);
              eng.zone.home = 0.035;
            }
          },
        },
        open: {
          cam: [12.35, 1.6, 9.15, 12.15, 1.2, 11.4],
          at: [12.6, 1.45, 11.35],
          async tap() {
            crew[0].on = true;
            await eng.door("win", 1, 1000);
          },
        },
        adult: {
          cam: [12.2, 1.6, 9.3, 11.95, 1.05, 11.2],
          at: () => {
            const p = eng.people[0].position;
            return [p.x, p.y + 1.15, p.z];
          },
          tap: () => descend(0),
        },
        cbelt: {
          cam: () => {
            eng.people[1].position.set(12.35, 0, 10.75);
            eng.people[1].rotation.y = PI;
            crew[1].on = true;
            return [12.4, 1.32, 9.72, 12.35, 0.93, 10.75];
          },
          at: () => {
            const p = eng.people[1].position;
            return [p.x, 1.0, p.z - 0.25];
          },
          async tap(i) {
            const u = crew[1];
            await eng.tween(340, (k) => {
              u.rz = 0.29 - (i + k) * 0.028;
              u.size(0.2 - (i + k) * 0.011);
            });
            if (i === 2) await eng.tween(250, (k) => (eng.people[1].position.y = Math.sin(k * PI) * 0.02));
          },
          start() {
            eng.people[1].rotation.y = PI;
          },
        },
        cgo: {
          cam: [11.95, 1.5, 9.6, 12.35, 0.95, 11.2],
          at: () => {
            const p = eng.people[1].position;
            return [p.x, p.y + 1.0, p.z];
          },
          tap: () => descend(1),
        },
        take: {
          cam: [11.5, 1.42, 9.95, 10.62, 0.36, 10.93],
          at: [10.62, 0.42, 10.8],
          async tap() {
            const b = boxes[2];
            boxes[0].lid.rotation.y = boxes[1].lid.rotation.y = -1.9;
            await eng.tween(550, (k) => (b.lid.rotation.y = -k * 1.9));
            st = 1;
            const p = V(10.62, 0.4, 10.85);
            await Promise.all([
              eng.shot([12.3, 1.55, 9.75, 12.7, 1.35, 10.8], 1100),
              eng.tween(1100, (k) => {
                me.reg.position.lerpVectors(p, REST, k);
                me.reg.position.y += Math.sin(k * PI) * 0.16;
                me.hook.position.set(me.reg.position.x + 0.13 * k, me.reg.position.y + 0.17, me.reg.position.z);
              }),
            ]);
          },
        },
        hook: {
          cam: [12.72, 1.58, 9.98, 13.05, 1.4, 11.2],
          at: () => [me.hook.position.x, me.hook.position.y, me.hook.position.z],
          async tap() {
            const p = me.hook.position.clone(),
              t = V(A.x + 0.016, A.y - 0.085, A.z);
            await eng.tween(950, (k) => {
              me.hook.position.lerpVectors(p, t, k);
              me.hook.position.y += Math.sin(k * PI) * 0.06;
              me.hook.position.z -= Math.sin(k * PI) * 0.05;
            });
            st = 2;
          },
        },
        screw: {
          cam: [13.12, 1.55, 10.72, 13.5, 1.46, 11.3],
          at: () => [me.hook.position.x + 0.03, me.hook.position.y - 0.012, me.hook.position.z],
          async tap(i) {
            await eng.tween(400, (k) => {
              me.scr.rotation.y = (i + k) * PI * 1.3;
              me.scr.position.y = -0.012 + (i + k) * 0.007;
            });
            if (i === 2) {
              const y = me.hook.position.y;
              await eng.tween(420, (k) => (me.hook.position.y = y - Math.abs(Math.sin(k * PI * 2)) * 0.012));
            }
          },
        },
        belt: {
          cam: cBelt,
          at: () => [eng.pos[0] + 0.1, eng.eye, eng.pos[1] + 0.5],
          hold(k) {
            if (st < 3) {
              st = 3;
              torso.visible = true;
            }
            by = lerp(0.95, 0, sm(k));
            eng.pitch = lerp(-0.2, -0.66, sm(cl(k * 1.6 - 0.6)));
          },
        },
        tight: {
          cam: [12.62, 1.56, 10.45, 12.7, 0.72, 11.0],
          at: () => {
            const r = me.ring.getWorldPosition(V(0, 0, 0));
            return [r.x, r.y, r.z];
          },
          async tap(i) {
            const a = me.rz;
            await eng.tween(340, (k) => {
              me.rz = lerp(a, 0.29 - (i + 1) * 0.027, k);
              me.size(0.21 - (i + k) * 0.007);
            });
          },
        },
        throw: {
          cam: [12.62, 1.74, 11.08, 12.95, -0.4, 12.4],
          at: () => [me.reel.position.x, me.reel.position.y, me.reel.position.z],
          async tap() {
            const p = me.reel.position.clone(),
              q = V(12.95, 1.25, 11.9),
              H = q.y - (GY + 0.12);
            thrown = true;
            await eng.tween(420, (k) => {
              me.reel.position.lerpVectors(p, q, k);
              me.reel.position.y += Math.sin(k * PI) * 0.22;
            });
            eng.shot([12.66, 1.55, 11.72, 12.9, GY, 13.6], 600);
            await eng.tween(
              Math.sqrt(H / 4.2) * 1000,
              (k) => {
                me.reel.position.set(12.95, q.y - H * k * k, 11.9 + k * 0.4);
                me.reel.rotation.z = k * 22;
              },
              false,
            );
            await eng.tween(350);
          },
        },
        out: {
          cam: cBelt,
          at: () => [12.78, eng.eye - 0.15, eng.pos[1] > 11.8 ? eng.pos[1] - 0.45 : eng.pos[1] + 0.6],
          path: along(eng, [cBelt, [12.7, 1.7, 11.2, 12.85, 0.8, 12.6], [12.72, 1.5, 11.85, 13.4, 0.9, 12.0], out]),
          hold(k) {
            this.path(k);
            if (!hands)
              hands = [-1, 1].map((s) => {
                const h = Shape.hand(1, s);
                h.rotation.order = "YXZ";
                h.rotation.set(0.5, s * 0.32, (-s * PI) / 2);
                h.scale.setScalar(0.82);
                eng.vm.add(h);
                return h;
              });
            hands.forEach((h, i) =>
              h.position.set(i ? 0.05 : -0.03, lerp(-0.7, i ? -0.13 : -0.05, sm(cl(k * 5))), -0.42),
            );
          },
        },
        down: {
          cam: out,
          at: () => [12.78, eng.eye - 0.1, 11.5],
          async tap(i) {
            const y0 = i ? eng.eye : out[1],
              end = GY + 1.5,
              y1 = lerp(out[1], end, (i + 1) / 5),
              T = 900 + Math.min(1500, (y0 - y1) * 260),
              L = [-0.03, 0.05];
            await eng.tween(
              T,
              (k) => {
                eng.eye = eng.eyeTo = lerp(y0, y1, k);
                const s = Math.sin(k * PI);
                eng.pos[1] = out[2] + s * 0.4;
                eng.pitch = -0.14 - s * 0.05;
                const q = Math.max(0, 1 - Math.abs(k - 0.08) * 7) + Math.max(0, 1 - (1 - k) * 7);
                hands.forEach((h, j) => {
                  const sg = j ? 1 : -1;
                  h.position.set(L[j] + sg * q * 0.13, (j ? -0.13 : -0.05) - q * (j ? 0 : 0.08), -0.42 - q * 0.34);
                  h.rotation.set(0.5 + q * 0.5, sg * 0.32 * (1 - q), ((-sg * PI) / 2) * (1 - q));
                });
              },
              false,
            );
            if (i === 4) {
              hands.forEach((h) => eng.vm.remove(h));
              await eng.tween(350, (k) => (eng.eye = eng.eyeTo = end - Math.sin(k * PI) * 0.12));
              await eng.tween(200);
              me.done = true;
              eng.people.forEach((p) => (p.rotation.y = PI + 0.1));
              await eng.shot([12.78, end, 12.35, 12.4, end - 0.3, 13.9], 1200);
            }
          },
        },
      },
    };
  };
}
