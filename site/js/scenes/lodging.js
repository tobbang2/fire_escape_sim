/* 숙박시설 장면: 객실 소품, 피난안내도, 자는 가족, 상황별 불과 연기, 연출. 평면은 plan-hotel.js */
{
  const PI = Math.PI,
    box = (e, b, y0, y1, k, r = 0.012, i = 0) => e.b.box(b[0] + i, y0, b[1] + i, b[2] - i, y1, b[3] - i, k, r);
  function mapCanvas() {
    // 피난안내도 그림
    const c = document.createElement("canvas");
    c.width = 720;
    c.height = 430;
    const g = c.getContext("2d"),
      F = 'Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif',
      T = (t, x, y, s, k = "#2b211f", w = 800) => {
        g.fillStyle = k;
        g.font = `${w} ${s}px ${F}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(t, x, y);
      };
    g.fillStyle = "#fffdf7";
    g.fillRect(0, 0, 720, 430);
    g.fillStyle = "#00794a";
    g.fillRect(0, 0, 720, 70);
    T("피난안내도  7층", 360, 37, 36, "#fff");
    g.lineWidth = 4;
    g.strokeStyle = "#5b4a42";
    const rooms = [
      ["702", 150, 95],
      ["704", 270, 95],
      ["706", 510, 95],
      ["701", 150, 275],
      ["703", 390, 275],
      ["705", 510, 275],
    ];
    for (const [n, x, y] of rooms) {
      g.fillStyle = n === "703" ? "#ffe1a8" : "#f3e9d9";
      g.fillRect(x, y, 112, 100);
      g.strokeRect(x, y, 112, 100);
      T(n, x + 56, y + 52, 28);
    }
    g.fillStyle = "#f3e9d9";
    g.fillRect(270, 275, 112, 100);
    g.strokeRect(270, 275, 112, 100);
    g.fillStyle = "#ddd3c4";
    g.fillRect(390, 95, 112, 100);
    g.strokeRect(390, 95, 112, 100);
    T("승강기", 446, 135, 22, "#75625a");
    T("화재 때 금지", 446, 165, 17, "#c9301c");
    for (const x of [28, 630]) {
      g.fillStyle = "#00794a";
      g.fillRect(x, 195, 66, 80);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = "#fff";
        g.fillRect(x + 10 + i * 9, 250 - i * 9, 9, 4 + i * 9);
      }
    }
    T("비상계단", 61, 300, 21, "#00794a");
    T("비상계단", 660, 300, 21, "#00794a");
    g.strokeStyle = "#e2401f";
    g.lineWidth = 8;
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(446, 268);
    g.lineTo(446, 235);
    g.lineTo(612, 235);
    g.stroke();
    g.fillStyle = "#e2401f";
    g.beginPath();
    g.moveTo(626, 235);
    g.lineTo(602, 221);
    g.lineTo(602, 249);
    g.fill();
    g.setLineDash([14, 12]);
    g.beginPath();
    g.moveTo(446, 235);
    g.lineTo(122, 235);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(100, 235);
    g.lineTo(124, 221);
    g.lineTo(124, 249);
    g.fill();
    g.beginPath();
    g.arc(446, 290, 9, 0, 7);
    g.fill();
    T("현재 위치", 446, 402, 22, "#c9301c");
    return c;
  }
  const lying = (p) => {
    p.matrixAutoUpdate = true;
    p.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(
        new THREE.Vector3(0, 0, -1),
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, 1, 0),
      ),
    );
  };
  Scenes.lodging = {
    zones: ["home", "hall", "sE", "sW", "bath", "out"],
    open: ["room", "entry"],
    smoke: [11.4, 8.1, 4.7, 6.5],
    start: "room",
    door: 0x7a5236,
    light: { sun: [9.2, 5.8, 22.5], target: [12, 0, 7.6], alarm: [12.2, 1.6, 8.2], alarm2: [14.4, 2.2, 3.9] },
    zoneAt(e) {
      const [x, z] = e.pos;
      return z > 11.45 ? "out" : z < 3 ? "sW" : x > 18 ? "sE" : z < 4.8 ? "hall" : x < 12.1 && z < 7 ? "bath" : "home";
    },
    img: { map: mapCanvas },
    furniture: {
      hdesk(e, { box: [a, b, c, d] }) {
        const B = (...q) => e.b.box(...q);
        B(a, 0.7, b, c, 0.74, d, 0x9a6b42, 0.01);
        B(a + 0.02, 0, b, c, 0.7, b + 0.04, 0x8a5e39, 0.006);
        B(a + 0.02, 0, d - 0.04, c, 0.7, d, 0x8a5e39, 0.006);
        B(c - 0.05, 0.98, b + 0.2, c - 0.005, 1.68, d - 0.25, 0x101114, 0.012);
        B(c - 0.054, 1.0, b + 0.22, c - 0.049, 1.66, d - 0.27, 0x232833, 0.002);
        e.b.geo(Shape.tube(0.055, 0.055, 0.018, 20), Shape.at(a + 0.2, 0.75, d - 0.22), 0xf3ecdf);
        e.b.geo(Shape.tube(0.032, 0.026, 0.085, 16), Shape.at(a + 0.2, 0.8, d - 0.22), 0xffffff);
        e.b.box(a + 0.1, 0.742, b + 0.25, a + 0.34, 0.752, b + 0.55, 0xf6ecdc, 0.003);
      },
      minibar(e, { box: q }) {
        box(e, q, 0.02, 0.8, 0x5b4436, 0.012);
        e.b.box(q[0] - 0.008, 0.05, q[1] + 0.02, q[0] + 0.01, 0.77, q[3] - 0.02, 0x6a5040, 0.005);
        e.b.box(q[0] - 0.03, 0.5, q[3] - 0.08, q[0] - 0.008, 0.68, q[3] - 0.06, 0xc9b896, 0.005);
        e.b.geo(Shape.tube(0.05, 0.065, 0.17, 18), Shape.at((q[0] + q[2]) / 2, 0.885, (q[1] + q[3]) / 2), 0xd9dcdc);
      },
      luggage(e, { box: [a, b, c, d] }) {
        for (const [x, w, h, k] of [
          [a, 0.34, 0.66, 0x3f6f86],
          [a + 0.36, 0.24, 0.46, 0xe0a458],
        ]) {
          e.b.box(x, 0.05, b + 0.1, x + w, h, d - 0.08, k, 0.045);
          for (let i = 1; i < 4; i++)
            e.b.box(
              x + (w * i) / 4 - 0.004,
              0.1,
              b + 0.092,
              x + (w * i) / 4 + 0.004,
              h - 0.05,
              b + 0.104,
              0x2b3a44,
              0.002,
            );
          e.b.box(x + w / 2 - 0.07, h, b + 0.18, x + w / 2 + 0.07, h + 0.04, b + 0.21, 0x26282c, 0.008);
        }
      },
      planter(e, f) {
        e.furniture({ type: "plant", box: f.box });
      },
      vending(e, { box: [a, b, c, d] }) {
        e.b.box(a, 0.02, b, c, 1.8, d, 0xc9443a, 0.025);
        e.b.box(a + 0.07, 0.75, d - 0.005, c - 0.25, 1.68, d + 0.008, 0xfff1d6, 0.006, e.night ? 0.55 : 1.2);
        for (let i = 0; i < 12; i++)
          e.b.box(
            a + 0.1 + (i % 4) * 0.13,
            0.82 + Math.floor(i / 4) * 0.29,
            d + 0.006,
            a + 0.18 + (i % 4) * 0.13,
            1.02 + Math.floor(i / 4) * 0.29,
            d + 0.03,
            [0xd9775a, 0x5f7a86, 0xe0a458, 0x90a49b][(i * 3) % 4],
            0.012,
          );
      },
    },
    details(e, floor) {
      const D = e.doors,
        plate = (id, n) => {
          const g = D[id].g,
            z = id === "r702" || id === "r704" ? 0.029 : -0.029;
          e.sign(g, n, "", D[id].len / 2, 1.72, z, 0.17, 0.09, z > 0 ? 0 : PI, "#2b211f", "#f3dcb4");
        };
      for (const [id, n] of [
        ["front", "703"],
        ["r701", "701"],
        ["r702", "702"],
        ["r704", "704"],
        ["r705", "705"],
      ])
        plate(id, n);
      const t = new THREE.CanvasTexture(mapCanvas());
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.275), new THREE.MeshLambertMaterial({ map: t }));
      m.position.set(D.front.len / 2, 1.42, 0.03);
      D.front.g.add(m);
      D.front.g.children
        .filter((o) => o.position.y === 1.5 && o.position.z === 0)
        .forEach((o) => (o.position.y = 1.62));
      e.b.box(3.06, 0.75, 4.35, 3.14, 1.7, 4.72, 0xc23a2b, 0.012);
      e.b.box(3.13, 1.5, 4.48, 3.16, 1.6, 4.58, 0xffd9c9, 0.02, 1.5);
      for (const [x, y, z, r, s] of [
        [17.92, 2.27, 3.9, -PI / 2, 0.62],
        [3.7, 2.27, 3.08, 0, 0.62],
      ]) {
        e.sign(e.root, "비상구", "", x, y, z, s, 0.2, r);
        e.halo(x + (r ? -0.1 : 0), y, z + (r ? 0 : 0.1), 1.5, 0x35d08a, 0.3);
      }
      e.sign(e.root, "▼ 지상 방향", "", 22.36, -0.42, 3.9, 0.5, 0.17, -PI / 2);
      e.sign(e.root, "▼ 지상 방향", "", 7.36, -0.42, 2.1, 0.5, 0.17, -PI / 2);
      for (const [x, z] of [
        [11.2, 8],
        [14, 3.9],
      ]) {
        e.b.geo(Shape.tube(0.065, 0.05, 0.045, 22), Shape.at(x, 2.378, z), 0xffffff);
        e.b.box(x - 0.008, 2.35, z - 0.008, x + 0.008, 2.358, z + 0.008, 0xff3b2a, 0.002, 3);
      }
      e.b.box(10.45, 2.37, 6, 10.75, 2.4, 6.3, 0xdedad2, 0.005); // 화장실 환기구
      for (let x = 3.4; x < 18; x += 0.02) {
        e.b.box(3.1, 0.001, 3.35, 17.9, 0.006, 4.45, 0x8c4a44, 0.001);
        e.b.box(3.1, 0.006, 3.42, 17.9, 0.0075, 3.45, 0xe0b98a, 0.0005);
        e.b.box(3.1, 0.006, 4.35, 17.9, 0.0075, 4.38, 0xe0b98a, 0.0005);
        break;
      }
      e.flash = new THREE.Group();
      Shape.add(e.flash, Shape.tube(0.026, 0.022, 0.17), Shape.mat(0xe2401f), 0, 0, 0);
      Shape.add(e.flash, Shape.tube(0.034, 0.028, 0.045), Shape.mat(0xf6ecdc), 0, 0.1, 0);
      e.flash.position.set(9.12, 1.25, 9.2);
      e.root.add(e.flash);
      e.sign(e.root, "휴대용 비상조명등", "", 9.068, 1.44, 9.2, 0.3, 0.06, PI / 2, "#c9301c");
      const a = Shape.person({ cloth: 0x7f9fb8, pants: 0x5b6680, long: true, hairC: 0x3a2822 }),
        c = Shape.person({ cloth: 0xe0a458, pants: 0x6a8f7a, hairC: 0x2a211e });
      c.scale.setScalar(0.83);
      c.children.forEach((o) => {
        if (o.position.y > 1.4) {
          o.position.y = 1.4 + (o.position.y - 1.4) * 1.1;
        }
      });
      e.root.add(a, c);
      e.people = [a, c];
      e.duvet = [
        [9.82, 7.35, 11.12, 8.1, 0.25],
        [9.72, 9.62, 11.0, 10.36, 0.24],
      ].map(([x0, z0, x1, z1, h]) => {
        const o = e.part(x1 - x0, h, z1 - z0, 0x8fa3b0, (x0 + x1) / 2, 0.53 + h / 2, (z0 + z1) / 2, e.root, 0.12);
        o.visible = false;
        return o;
      });
      e.rig = Rigs.simple(e);
    },
    asleep(e, on) {
      e.duvet.forEach((o) => (o.visible = on));
      if (on)
        e.people.forEach((p, i) => {
          p.visible = true;
          lying(p);
          p.position.set(i ? 10.76 : 11.08, 0.7, i ? 9.98 : 7.72);
        });
    },
    env(e, v, run) {
      if (!e.night) {
        e.rig.place(run.spot, 2);
        return;
      }
      e.rig.place("ready", 3);
      {
        const l = new THREE.PointLight(0xffc680, 26, 22, 1.1);
        l.position.set(13.6, -(e.floor - 1) * 2.8 + 3.6, 15.4);
        e.root.add(l);
      } // 가로등
      if (v === "H1") {
        e.fire(13.42, 0.12, 10.35, 0.62);
        e.part(0.16, 0.035, 0.09, 0x1c1d20, 13.42, 0.1, 10.35, e.root, 0.01);
        e.part(0.34, 0.08, 0.3, 0xc79a6a, 13.42, 0.04, 10.35, e.root, 0.01);
      }
      Object.assign(e.zone, {
        home: { H1: 0.09, H2: 0.018, H4: 0.05 }[v] || 0,
        hall: v === "H4" ? 0.85 : 0,
        sE: v === "H2" ? 0.85 : 0,
      });
      e.zone.bath = e.zone.home;
      if (v === "H4")
        e.emit.gap = { p: [12.95, 0.08, 4.95], rate: 12, s: 0.3, o: 0.5, wx: 4, wz: 0.3, d: [0, 0.22, 0.35], t: 0.3 };
      if (v === "H3") {
        e.doors.win.set(1);
        e.doors.win.k = 1;
      }
    },
    fx: (e, run) => ({
      found: () => {
        if (run.spot === "curtain")
          return e.tween(700, (k) => (e.curtains[0].position.x = -k * 0.5)).then(() => e.tween(400));
        return (run.spot === "desk" ? e.shot([12.45, 1.05, 8.55, 13.5, 0.3, 8.5], 600) : e.tween(100)).then(() =>
          e.tween(400),
        );
      },
      third() {
        e.rig.place("ready", 3);
        return e.shot([12.2, 1.5, 9.4, 10.6, 0.5, 11.05]);
      },
      async wake() {
        const f = e.flash,
          p = f.position.clone();
        await e.face([9.12, 1.25, 9.2], 300);
        await e.tween(420, (k) => f.position.set(p.x + k * 2.6, p.y - k * 0.2, p.z));
        f.visible = false;
        e.lightOn();
        await e.face([10.2, 0.9, 8.6], 350);
        Sound.play("ok");
        await e.tween(150);
        Scenes.lodging.asleep(e, false);
        run.stand(LODGING.beds);
        await e.face([11.2, 1.15, 8.93], 350);
        await e.tween(100);
      },
      thick() {
        e.zone.home = Math.max(e.zone.home, 0.36);
        e.zone.hall = Math.max(e.zone.hall, 0.5);
      },
      vent() {
        e.zone.bath = 0.42;
        e.emit.vent = { p: [10.6, 2.3, 6.15], rate: 26, s: 0.4, o: 0.6, d: [0.2, -0.7, -0.2], t: 0.4 };
        return e.face([10.4, 2.1, 6.1], 500).then(() => e.tween(1300));
      },
      async evDark() {
        await e.face([15.1, 1.3, 3], 300);
        e.dimTo = 0.35;
        e.zone.hall = 0.34;
        e.emit.ev = { p: [15.1, 0.6, 3.15], rate: 26, s: 0.4, o: 0.6, wx: 3, wz: 0.3, d: [0, 0.3, 0.5] };
        e.door("elevator", 1);
        await e.tween(1300);
      },
      async hallSmoke() {
        e.zone.hall = 0.45;
        e.emit.st = { p: [16.6, 0.5, 3.9], rate: 30, s: 0.6, o: 0.6, wz: 3, d: [-0.7, 0.3, 0] };
        await e.face([17.5, 1.3, 3.9], 500);
        await e.tween(900);
      },
      async closeFront() {
        Sound.play("door");
        await e.door("front", 0);
      },
      bell() {
        Sound.play("ok");
      },
      low() {
        e.eyeTo = 1.08;
      },
      async peek() {
        await e.touchHand();
        await e.door("front", 0.32);
        await e.tween(500);
      },
      async peekSmoke() {
        await e.touchHand();
        e.emit.peek = { p: [13.2, 1.1, 4.7], rate: 34, s: 0.5, o: 0.62, wx: 1.5, wz: 0.3, d: [0, 0.35, 0.7] };
        e.zone.home = 0.12;
        await e.door("front", 0.32, 500);
        await e.tween(800);
      },
      async shut() {
        Sound.play("door");
        await e.door("front", 0);
        delete e.emit.peek;
        e.zone.home = 0.07;
      },
      noSmoke: () => e.face([12.95, 0.35, 4.9], 500).then(() => e.tween(500)),
      closeWin() {
        Sound.play("door");
        return e.door("win", 0, 900);
      },
      async smokyStair() {
        await e.face([18, 1.3, 3.9], 300);
        e.emit.sE = { p: [18.1, 0.9, 3.9], rate: 36, s: 0.55, o: 0.65, wz: 2.4, spread: 0.2, d: [-0.75, 0.4, 0] };
        e.zone.hall = 0.1;
        await e.door("stairE", 0.55);
        await e.tween(1000);
      },
      async shutStair() {
        await e.face([18, 1.2, 3.9], 250);
        Sound.play("door");
        await e.door("stairE", 0);
        delete e.emit.sE;
        e.zone.hall = 0.03;
      },
      async smokeIn() {
        e.emit.gap = { p: [12.95, 0.2, 5.0], rate: 34, s: 0.5, o: 0.6, wx: 4, wz: 0.3, d: [0, 0.4, 0.5], t: 0.25 };
        e.zone.home = 0.11;
        run.stand([
          [11.7, 10.75, Math.PI * 0.75],
          [11.2, 10.8, Math.PI * 0.75],
        ]);
        await e.shot([12.75, 1.5, 8.2, 12.95, 0.6, 5]);
      },
    }),
  };
}
