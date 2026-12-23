/* 아파트 장면: 표지와 소품, 조명, 연기 구역, 상황별 불과 연기, 연출. 평면은 plan-3bay.js */
window.Scenes = window.Scenes || {};
Scenes.apartment = {
  zones: ["home", "hall", "bath", "bed", "balcony", "out"],
  open: ["living", "kitchen", "entry"],
  smoke: [5.7, 4.7, 11.3, 9.3],
  start: "start",
  light: { sun: [5.2, 5.6, 19.5], target: [8.4, 0, 5.2], alarm: [6.5, 1.5, 4.9], alarm2: [12.9, 2.2, 2.6] },
  zoneAt(e) {
    const [x, z] = e.pos;
    return z > 9.45 || (e.eye < 0.1 && z > 8)
      ? "out"
      : x > 11.4 && z < 4.6
        ? "hall"
        : z > 8
          ? "balcony"
          : x < 4 && z > 4.4
            ? "bed"
            : x > 7.2 && x < 9.2 && z < 2.6
              ? "bath"
              : "home";
  },
  details(e, floor) {
    e.sign(e.root, "비상계단", "", 14.41, 2.27, 3.6, 0.5, 0.18, -Math.PI / 2);
    e.sign(e.root, floor + "층", "", 14.41, 1.72, 2.83, 0.32, 0.2, -Math.PI / 2, "#3b4347");
    e.sign(e.root, "▼ 지상 방향", "", 18.86, -0.42, 3.6, 0.5, 0.17, -Math.PI / 2);
    e.b.box(11.45, 0.75, 1.72, 11.56, 1.75, 2.42, 0xc23a2b, 0.012);
    e.b.box(11.55, 0.82, 1.79, 11.575, 1.45, 2.35, 0xd04a38, 0.008);
    e.b.box(11.56, 1.54, 1.98, 11.59, 1.66, 2.1, 0xffd9c9, 0.02, 1.5);
    for (const [x, z] of [
      [7.0, 3.9],
      [12.4, 3.6],
    ]) {
      e.b.geo(Shape.tube(0.065, 0.05, 0.045, 22), Shape.at(x, 2.378, z), 0xffffff);
      e.b.box(x - 0.008, 2.35, z - 0.008, x + 0.008, 2.358, z + 0.008, 0xff3b2a, 0.002, 3);
    }
    e.b.box(8.65, 2.37, 1.2, 8.95, 2.4, 1.5, 0xdedad2, 0.005);
    for (let i = 0; i < 5; i++) e.b.box(8.68, 2.364, 1.23 + i * 0.053, 8.92, 2.372, 1.25 + i * 0.053, 0x8b867d, 0.001);
    const p = Shape.person();
    e.root.add(p);
    e.people = [p];
    e.rig = Rigs[e.fac] ? Rigs[e.fac](e) : Rigs.none(e);
  },
  env(e, v) {
    const key = v[0],
      f = { S: [4.3, 0.28, 3.75, 0.46], A: [5.0, 0.95, 0.42, 1.0], B: [10, 0.12, 3.5, 1.05] }[v];
    if (f) e.fire(...f);
    if (v === "S") e.ext = Rigs.extinguisher(e);
    if (v === "B") {
      const c = 0x26282c;
      e.part(0.85, 0.05, 0.16, c, 10, 0.13, 3.5, undefined, 0.02);
      e.part(0.045, 1.0, 0.045, c, 10.4, 0.62, 3.5, undefined, 0.015);
      e.part(0.045, 0.045, 0.44, c, 10.4, 1.12, 3.5, undefined, 0.015);
      for (const x of [9.6, 10.42])
        Shape.add(e.root, new THREE.TorusGeometry(0.09, 0.03, 10, 22), Shape.mat(0x17181a), x, 0.1, 3.5);
    }
    const smoky = key === "D";
    Object.assign(e.zone, {
      home: { S: 0.012, A: 0.1, B: 0.11 }[v] || (smoky ? 0.055 : 0),
      hall: v === "D2" ? 0.9 : 0,
      bed: smoky || v === "B" ? 0.035 : 0,
    });
    e.zone.bath = e.zone.home;
    if (smoky)
      e.emit.gap = { p: [11.25, 0.08, 3.5], rate: 12, s: 0.3, o: 0.5, wx: 0.3, wz: 4.5, d: [-0.35, 0.22, 0], t: 0.3 };
  },
  fx: (e) => ({
    async family() {
      const p = e.people[0];
      await e.tween(420, (k) => {
        p.position.x = 3.25 + k * 0.2;
        p.rotation.y = Math.PI / 2 + Math.sin(k * Math.PI) * 0.14;
      });
    },
    thick() {
      e.zone.home = Math.max(e.zone.home, 0.36);
      e.zone.hall = Math.max(e.zone.hall, 0.45);
    },
    grab: () => e.ext.grab(),
    grow: () => e.tween(900, (k) => e.setFire(1 + k * 0.9)),
    vent() {
      e.zone.bath = 0.42;
      e.emit.vent = { p: [8.8, 2.3, 1.35], rate: 26, s: 0.4, o: 0.6, d: [-0.3, -0.7, 0.1], t: 0.4 };
      return e.face([8.8, 2.1, 1.0], 500).then(() => e.tween(1300));
    },
    async evDark() {
      await e.face([14.5, 1.3, 2.08], 300);
      e.dimTo = 0.25;
      e.zone.hall = 0.36;
      e.emit.ev = { p: [14.35, 0.6, 2.08], rate: 26, s: 0.4, o: 0.6, wx: 0.3, wz: 3, d: [-0.5, 0.3, 0] };
      e.door("elevator", 1);
      await e.tween(1300);
    },
    async hallSmoke() {
      e.zone.hall = 0.45;
      e.emit.st = { p: [14.2, 0.4, 3.5], rate: 30, s: 0.6, o: 0.6, wz: 3, d: [-0.7, 0.3, 0] };
      await e.face([14.5, 1.3, 3.5], 500);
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
      await e.door("front", 0.3);
      await e.tween(500);
    },
    async peekSmoke() {
      await e.touchHand();
      e.emit.peek = { p: [11.5, 1.1, 3.8], rate: 34, s: 0.5, o: 0.62, wz: 1.5, wx: 0.3, d: [-0.7, 0.35, 0] };
      e.zone.home = 0.15;
      await e.door("front", 0.3, 500);
      await e.tween(800);
    },
    async hot() {
      const h = e.halo(11.0, 1.15, 3.5, 1.7, 0xff5a1a, 0);
      e.tween(900, (k) => (h.material.opacity = k * 0.6));
      await e.touchHand(620);
      e.zone.home = 0.08;
    },
    async shut() {
      Sound.play("door");
      await e.door("front", 0);
      delete e.emit.peek;
      e.zone.home = 0.08;
    },
    noSmoke: () => e.face([11.3, 0.4, 3.5], 500).then(() => e.tween(500)),
    closeWin() {
      Sound.play("door");
      return e.door("slide", 0, 900);
    },
  }),
};
