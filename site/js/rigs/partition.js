/* 경량칸막이. 문구와 순서는 data 폴더의 시나리오가 정하고, 여기서는 모형과 동작만 만든다.
   act: { cam 카메라 [x,y,z, 보는x,y,z], at 표시 위치, tap(i) 누를 때, hold(k) 누르는 동안 0~1 } */
{
  const { mat, add, cap, round, PI, lerp, along } = Rigs.tools;
  Rigs.partition = (eng) => {
    const { len, h, x, z } = eng.partition,
      g = new THREE.Group();
    g.position.set(x, 0, z);
    eng.root.add(g);
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 1024;
    const q = c.getContext("2d"),
      F = 'Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    q.fillStyle = "#efe6d4";
    q.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 900; i++) {
      q.fillStyle = `rgba(120,95,65,${Math.random() * 0.05})`;
      q.fillRect(Math.random() * 512, Math.random() * 1024, 26, 2);
    }
    q.fillStyle = "#00794a";
    q.fillRect(70, 215, 372, 190);
    q.strokeStyle = "rgba(255,255,255,.65)";
    q.lineWidth = 5;
    q.strokeRect(82, 227, 348, 166);
    q.fillStyle = "#fff";
    q.textAlign = "center";
    q.font = `800 66px ${F}`;
    q.fillText("비상탈출구", 256, 305);
    q.font = `500 32px ${F}`;
    q.fillText("부수고 탈출하세요", 256, 360);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const M = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }),
      edge = mat(0xcbbd9f),
      nx = 6,
      ny = 11,
      P = [];
    let sd = 5;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++)
        P.push([
          (len * (i + (i && i < nx ? (rn() - 0.5) * 0.75 : 0))) / nx,
          (h * (j + (j && j < ny ? (rn() - 0.5) * 0.75 : 0))) / ny,
        ]);
    const sh = [];
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i,
          A = P[a],
          B = P[a + 1],
          C = P[a + nx + 2],
          D = P[a + nx + 1];
        for (const T of rn() < 0.5
          ? [
              [A, B, C],
              [A, C, D],
            ]
          : [
              [A, B, D],
              [B, C, D],
            ]) {
          const m = [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3],
            geo = new THREE.BufferGeometry(),
            pos = [],
            uv = [],
            w = 0.009;
          for (const s of [-w, w])
            for (const t of T) {
              pos.push(s, t[1] - m[1], t[0] - m[0]);
              uv.push(1 - t[0] / len, t[1] / h);
            }
          geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
          geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv.map((v, i) => (i % 2 ? v : 1 - v))), 2));
          geo.setIndex([0, 1, 2, 3, 5, 4, 0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5, 2, 5, 0, 0, 5, 3]);
          const o = geo.toNonIndexed ? geo.toNonIndexed() : geo;
          o.computeVertexNormals();
          const s = add(g, o, M, 0, m[1], m[0]);
          s.c = m;
          s.d = Math.hypot(m[0] - len / 2, (m[1] - 0.95) * 0.7);
          sh.push(s);
        }
      }
    const junk = [
      [10.75, 8.45, 0.5, 0.52, 0.46, 0xc89f6c],
      [10.9, 8.98, 0.42, 0.4, 0.42, 0xb98d5b],
    ].map(([X, Z, w, hh, d, k]) => {
      const b = new THREE.Group();
      eng.part(w, hh, d, k, 0, hh / 2, 0, b, 0.012);
      eng.part(w + 0.002, 0.004, 0.06, 0xe9d3a6, 0, hh, 0, b, 0.001);
      eng.part(0.002, hh * 0.35, 0.06, 0xe9d3a6, -w / 2 - 0.001, hh * 0.82, 0, b, 0.0005);
      eng.part(0.003, 0.09, 0.16, 0xf6ecdc, -w / 2 - 0.001, hh * 0.35, 0.06, b, 0.001);
      b.position.set(X, 0, Z);
      eng.root.add(b);
      return b;
    });
    {
      const s = new THREE.Group();
      eng.part(0.36, 0.34, 0.3, 0xd5b183, 0, 0.17, 0, s, 0.012);
      s.position.y = 0.52;
      s.rotation.y = 0.2;
      junk[0].add(s);
    }
    const leg = new THREE.Group();
    add(leg, cap(0.062, 0.42), mat(0x46526b), 0, 0, 0.3, PI / 2);
    add(leg, round(0.1, 0.26, 0.1, 0.04), mat(0xf4efe6), 0, 0.06, 0);
    add(leg, round(0.104, 0.27, 0.026, 0.012), mat(0xd9775a), 0, 0.06, -0.055);
    eng.b.box(14.3, 0, 8.08, 15.2, 0.75, 8.42, 0xc79a6a, 0.015);
    eng.furniture({ type: "plant", box: [16.2, 8.2, 16.5, 8.5] });
    eng.furniture({ type: "plant", box: [14.5, 8.12, 14.75, 8.35] });
    eng.sign(eng.root, "옆집 발코니", "", 16.925, 1.7, 8.7, 0.8, 0.24, -PI / 2, "#3b4347");
    const stand = [10.05, 1.45, 8.7, 11.4, 1.0, 8.7];
    return {
      acts: {
        clear: {
          cam: [9.45, 1.5, 8.7, 10.9, 0.55, 8.7],
          at: (i) => (i ? [10.9, 0.45, 8.98] : [10.75, 0.75, 8.45]),
          async tap(i) {
            const b = junk[i],
              p = b.position.clone();
            eng.tween(900, (k) => (eng.r.shadowMap.needsUpdate = true));
            await eng.tween(850, (k) => {
              b.position.set(lerp(p.x, 8.6 - i * 0.5, k), Math.sin(k * PI) * 0.16, lerp(p.z, i ? 9.05 : 8.3, k));
            });
          },
        },
        kick: {
          cam: stand,
          at: [11.36, 0.95, 8.7],
          async tap(i) {
            eng.vm.add(leg);
            const y = eng.pitch;
            await eng.tween(
              190,
              (k) => {
                leg.position.set(0.06, lerp(-1.1, -0.3, k), lerp(-0.4, -1.0, k));
                leg.rotation.x = lerp(0.6, 0.12, k);
                eng.pitch = y + k * 0.05;
              },
              false,
            );
            for (const s of sh) {
              const n = (i + 1) * 0.26;
              if (s.d < n + 0.12) {
                s.rotation.set((Math.random() - 0.5) * 0.12 * (i + 1), (Math.random() - 0.5) * 0.3 * (i + 1), 0);
                s.position.x = Math.max(0, n + 0.12 - s.d) * 0.16;
                s.scale.setScalar(0.93 - i * 0.03);
              }
            }
            for (let j = 0; j < 7; j++)
              eng.puff(
                { p: [11.35, 1, 8.7], rate: 60, spread: 0.16, s: 0.12, o: 0.35, white: 0.6, t: 1, d: [-0.3, 0.1, 0] },
                0.03,
              );
            eng.tween(260, (k) => {
              eng.pos[0] = stand[0] + Math.sin(k * PI) * 0.03 * (1 - k);
              eng.bob = Math.sin(k * 26) * 0.012 * (1 - k);
            });
            if (i === 2)
              for (const s of sh)
                if (
                  s.c[1] < 1.92 &&
                  !(s.c[0] < 0.1 && Math.random() < 0.6) &&
                  !(s.c[0] > len - 0.1 && Math.random() < 0.6)
                ) {
                  const p = s.position.clone(),
                    v = [1.6 + Math.random() * 2.2, 0.6 + Math.random() * 1.6, (Math.random() - 0.5) * 1.1],
                    r = [Math.random() * 9 - 4, Math.random() * 9 - 4],
                    T = 1.25;
                  eng.tween(
                    T * 1000,
                    (k) => {
                      const t = k * T,
                        yy = p.y + v[1] * t - 4.9 * t * t;
                      if (yy > 0.02) {
                        s.position.set(p.x + v[0] * t, yy, Math.max(0, Math.min(len, p.z + v[2] * t)));
                        s.rotation.set(r[0] * t, r[1] * t, 0);
                      } else {
                        s.position.y = 0.012;
                        s.rotation.set(0, 0, PI / 2);
                      }
                    },
                    false,
                  );
                }
            await eng.tween(300, (k) => {
              leg.position.set(0.06, lerp(-0.3, -1.2, k), lerp(-1.0, -0.4, k));
              eng.pitch = y + (1 - k) * 0.05;
            });
            eng.vm.remove(leg);
            eng.r.shadowMap.needsUpdate = true;
            if (i === 2) await eng.tween(850);
          },
        },
        cross: {
          cam: [10.05, 1.5, 8.7, 12.6, 1.2, 8.7],
          at: [12.2, 1.1, 8.7],
          async tap() {
            const p = along(eng, [
              [10.05, 1.5, 8.7, 12.6, 1.2, 8.7],
              [11.2, 1.3, 8.7, 13.6, 1.0, 8.7],
              [12.9, 1.5, 8.7, 16.9, 1.35, 8.7],
            ]);
            await eng.tween(2300, p, false);
          },
        },
      },
    };
  };
}
