/* 조명과 바깥 풍경: 구운 그림자(light), 해와 달, 비상조명등, 도시 배경 */
Object.assign(Engine.prototype, {
  // 구석 그림자(AO)와 천장등 불빛을 미리 계산해 굽는다
  light(p, n, own) {
    const H = this.plan.height,
      x = p[0] + n[0] * 0.1,
      y = p[1],
      z = p[2] + n[2] * 0.1;
    let a = 1;
    if (n[1] < 0.5) a *= 1 - 0.3 * Math.exp(-Math.max(0, y) / 0.2);
    if (n[1] > -0.5) a *= 1 - 0.2 * Math.exp(-Math.max(0, H - y) / 0.22);
    let d = 9;
    for (const w of this.wl) {
      if (w.id === own) continue;
      const u = w.axis === "x" ? x : z,
        v = (w.axis === "x" ? z : x) - w.at,
        g = Math.max(w.from - u, 0, u - w.to),
        e = Math.hypot(g, Math.max(0, Math.abs(v) - 0.06));
      if (e < d && !(w.openings || []).some((o) => o.type === "pass")) d = e;
    }
    a *= 1 - 0.26 * Math.exp(-d / 0.24);
    const l = this.night ? [0.62 * a, 0.68 * a, 0.86 * a] : [0.8 * a, 0.77 * a, 0.75 * a],
      rm = this.rooms.find(
        (m) => x >= m.box[0] - 0.02 && x <= m.box[2] + 0.02 && z >= m.box[1] - 0.02 && z <= m.box[3] + 0.02,
      ),
      open = (id) => this.scn.open.includes(id),
      N = this.night;
    for (const [lx, lz, t] of this.lamps) {
      if (N && t !== "emg") continue;
      const o = this.rooms.find((m) => lx > m.box[0] && lx < m.box[2] && lz > m.box[1] && lz < m.box[3]);
      if (!rm || !o || !(rm === o || (open(rm.id) && open(o.id)))) continue;
      const ly = t === "pendant" ? 1.55 : H - 0.08,
        q = [lx - x, ly - y, lz - z],
        r2 = q[0] ** 2 + q[1] ** 2 + q[2] ** 2,
        c = Math.max(0.12, (q[0] * n[0] + q[1] * n[1] + q[2] * n[2]) / Math.sqrt(r2)),
        k = (((t === "round" ? 0.85 : t === "tube" ? 1.5 : t === "pendant" ? 0.6 : 0.42) * c) / (0.5 + r2 * 0.6)) * a;
      l[0] += k;
      l[1] += k * (t === "tube" ? 1.0 : 0.82);
      l[2] += k * (t === "tube" ? 0.96 : 0.58);
    }
    return l;
  },

  lights() {
    const Q = this.scn.light,
      N = this.night;
    this.L = N ? { hemi: 0.62, sun: 0.9, fill: 0.16 } : { hemi: 2.0, sun: 2.3, fill: 0.38 };
    Object.assign(this.L, Q.level); // 햇빛이 없는 장소
    this.hemi = new THREE.HemisphereLight(...(Q.sky || (N ? [0xb9c8ee, 0x4a4458] : [0xfff3e2, 0xb89a80])), this.L.hemi);
    this.sun = new THREE.DirectionalLight(N ? 0x93a9e0 : 0xffb27a, this.L.sun);
    this.sun.position.set(...Q.sun);
    this.sun.target.position.set(...Q.target);
    this.torch = null;
    this.sun.castShadow = true;
    const s = this.sun.shadow;
    s.mapSize.set(2048, 2048);
    Object.assign(s.camera, { left: -11, right: 11, top: 6, bottom: -6, near: 4, far: 34, ...Q.shadow });
    s.bias = -0.0012;
    s.normalBias = 0.025;
    s.radius = 3;
    this.fill = new THREE.DirectionalLight(0xbfcdf0, 0.38);
    this.fill.position.set(4, 3, -5);
    this.alarm = new THREE.PointLight(0xff3a22, 0, 9, 1.5);
    this.alarm.position.set(...Q.alarm);
    this.alarm2 = new THREE.PointLight(0xff3a22, 0, 7, 1.1);
    this.alarm2.position.set(...Q.alarm2);
    this.root.add(this.hemi, this.sun, this.sun.target, this.fill, this.alarm, this.alarm2);
    this.scene.fog = new THREE.FogExp2(0x6d6660, 0);
    this.scene.background = new THREE.Color(0xc77b63);
  },

  // 휴대용 비상조명등
  lightOn() {
    if (this.torch) return;
    const t = (this.torch = new THREE.SpotLight(0xffe9c4, 3.6, 18, 0.72, 0.9, 0.35));
    t.position.set(0.05, -0.05, -0.5);
    t.target.position.set(0, -0.12, -4);
    this.vm.add(t, t.target);
    this.L.hemi = 0.95;
  },

  halo(x, y, z, s, color, o, par = this.root) {
    if (!this.hTex) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d"),
        q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      q.addColorStop(0, "#fff");
      q.addColorStop(0.25, "rgba(255,255,255,.42)");
      q.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = q;
      g.fillRect(0, 0, 128, 128);
      this.hTex = c;
    }
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(s, s),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(this.hTex),
        color,
        transparent: true,
        opacity: o,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    m.position.set(x, y, z);
    m.onBeforeRender = (r, sc, cam) => {
      m.quaternion.copy(cam.getWorldQuaternion(new THREE.Quaternion()));
      m.updateMatrixWorld();
      m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld);
    };
    par.add(m);
    return m;
  },

  city(floor) {
    const W = 2048,
      H = 1024,
      c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d"),
      s = g.createLinearGradient(0, 0, 0, H);
    [
      [0, "#3c3457"],
      [0.28, "#7d5170"],
      [0.5, "#cf7a68"],
      [0.64, "#f0a86f"],
      [0.76, "#ffd9a0"],
      [1, "#f3b98a"],
    ].forEach((a) => s.addColorStop(...a));
    g.fillStyle = s;
    g.fillRect(0, 0, W, H);
    const sun = g.createRadialGradient(760, 730, 10, 760, 730, 420);
    sun.addColorStop(0, "rgba(255,244,210,1)");
    sun.addColorStop(0.09, "rgba(255,232,178,.9)");
    sun.addColorStop(1, "rgba(255,200,130,0)");
    g.fillStyle = sun;
    g.fillRect(0, 0, W, H);
    let sd = 7;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 16; i++) {
      const y = 200 + R() * 380,
        x = R() * W;
      g.fillStyle = `rgba(255,${190 + R() * 40},${160 + R() * 40},.13)`;
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.ellipse(x + j * 60 - 120, y + R() * 14, 120 + R() * 130, 7 + R() * 11, 0, 0, 7);
        g.fill();
      }
    }
    if (this.night) {
      const q = g.createLinearGradient(0, 0, 0, H);
      q.addColorStop(0, "#141329");
      q.addColorStop(0.6, "#2b2747");
      q.addColorStop(1, "#4a3a5e");
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) {
        g.fillStyle = `rgba(255,250,235,${R() * 0.7})`;
        g.fillRect(R() * W, R() * 420, 2, 2);
      }
      g.fillStyle = "#f6ecd2";
      g.beginPath();
      g.arc(1300, 210, 34, 0, 7);
      g.fill();
    }
    const lift = floor > 15 ? 230 : floor > 6 ? 120 : 0;
    const hill = (y, a, k) => {
      g.fillStyle = k;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 16)
        g.lineTo(x, y + lift * 0.5 - Math.sin(x * 0.004 + a) * 46 - Math.sin(x * 0.011 + a * 2) * 20);
      g.lineTo(W, H);
      g.fill();
    };
    hill(700, 1, this.night ? "#26233f" : "#c98a83");
    hill(745, 3, this.night ? "#1f1c35" : "#a86a72");
    for (const [k, k2, lo, hi, w, lt] of this.night
      ? [
          ["#2c2947", "#343153", 230, 380, 84, 0.3],
          ["#211f38", "#292645", 150, 330, 128, 0.4],
          ["#17162a", "#1e1c34", 60, 230, 176, 0.36],
        ]
      : [
          ["#a5646c", "#b9747a", 230, 380, 84, 0.25],
          ["#6f4559", "#80526a", 150, 330, 128, 0.42],
          ["#46304a", "#563c5b", 60, 230, 176, 0.5],
        ])
      for (let x = -40; x < W; x += w + 14 + R() * 60) {
        const h = Math.max(0, lo + R() * (hi - lo) + 90 - lift),
          y = H - h - 60;
        g.fillStyle = k;
        g.fillRect(x, y, w, H);
        g.fillStyle = k2;
        g.fillRect(x, y, w * 0.72, H);
        g.fillStyle = k;
        g.fillRect(x + w * 0.24, y - 14, w * 0.3, 16);
        const cw = w / 9;
        for (let a = 0; a < 6; a++)
          for (let b = y + 14; b < H; b += 19)
            if (R() < lt) {
              g.fillStyle = `rgba(255,${205 + R() * 40},${130 + R() * 70},${0.55 + R() * 0.45})`;
              g.fillRect(x + cw * 0.6 + a * cw * 1.02 + (a > 2 ? 4 : 0), b, cw * 0.66, 9);
            }
      }
    const hz = g.createLinearGradient(0, 640, 0, H);
    hz.addColorStop(0, "rgba(255,206,150,0)");
    hz.addColorStop(1, this.night ? "rgba(120,100,160,.2)" : "rgba(255,190,140,.28)");
    g.fillStyle = hz;
    g.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    for (const [z, ry] of [
      [52, Math.PI],
      [-44, 0],
    ]) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(150, 75),
        new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }),
      );
      m.position.set(6, 13, z);
      m.rotation.y = ry;
      this.root.add(m);
    }
  },
});
