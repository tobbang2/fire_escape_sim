/* 집 짓기: 벽, 문과 창, 바닥, 계단, 표지판. 평면 JSON만 보고 만든다 */
Object.assign(Engine.prototype, {
  floorTex() {
    const W = 2048,
      Hh = 1024,
      S = (this.fs = W / this.size[0]),
      c = document.createElement("canvas");
    c.width = W;
    c.height = Hh;
    const g = c.getContext("2d");
    let sd = 11;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.fillStyle = "#888";
    g.fillRect(0, 0, W, Hh);
    for (const m of this.rooms) {
      const [a, b, x1, z1] = m.box.map((v) => v * S),
        w = x1 - a,
        h = z1 - b;
      g.save();
      g.beginPath();
      g.rect(a - 2, b - 2, w + 4, h + 4);
      g.clip();
      if (m.floor === "wood") {
        const pw = 0.145 * S;
        for (let j = 0, y = 0; y < Hh; y += pw, j++)
          for (let x = -((j * 0.47) % 1.1) * S; x < W; x += 1.1 * S) {
            const t = R(),
              L = 63 + t * 9;
            if (x > x1 || x + 1.1 * S < a || y > z1 || y + pw < b) continue;
            g.fillStyle = `hsl(${29 + t * 4} ${41 + t * 8}% ${L}%)`;
            g.fillRect(x, y, 1.1 * S, pw);
            g.globalAlpha = 0.13;
            g.strokeStyle = "#7a4d28";
            g.lineWidth = 0.8;
            for (let i = 0; i < 4; i++) {
              const yy = y + R() * pw;
              g.beginPath();
              g.moveTo(x, yy);
              g.bezierCurveTo(x + 30, yy + R() * 5 - 2, x + 80, yy - R() * 5 + 2, x + 1.1 * S, yy);
              g.stroke();
            }
            g.globalAlpha = 0.4;
            g.fillStyle = "#6d4424";
            g.fillRect(x, y, 1.1 * S, 0.9);
            g.fillRect(x, y, 0.9, pw);
            g.globalAlpha = 1;
          }
      } else {
        const [base, ln, sz] = {
          tile: ["#d9dcd6", "#b6bcb6", 0.3],
          balcony: ["#c9c4b8", "#aea898", 0.35],
          stone: ["#c4beb4", "#a49d92", 0.6],
          epoxy: ["#8d9893", "#7f8a85", 5.6],
        }[m.floor];
        g.fillStyle = base;
        g.fillRect(a - 2, b - 2, w + 4, h + 4);
        const q = sz * S;
        for (let y = b; y < z1; y += q)
          for (let x = a; x < x1; x += q) {
            g.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "60,50,40"},${R() * 0.09})`;
            g.fillRect(x, y, q, q);
            g.strokeStyle = ln;
            g.lineWidth = 1.4;
            g.strokeRect(x, y, q, q);
          }
        if (m.floor === "stone")
          for (let i = 0; i < (w * h) / 70; i++) {
            g.fillStyle = `rgba(70,60,52,${R() * 0.2})`;
            g.fillRect(a + R() * w, b + R() * h, 1.6, 1.6);
          }
      }
      g.restore();
    }
    g.save();
    g.shadowOffsetX = 5000;
    const soft = (x, z, w, d, blur, al) => {
      g.shadowColor = `rgba(38,20,10,${al})`;
      g.shadowBlur = blur * S;
      g.fillRect(x * S - 5000, z * S, w * S, d * S);
    };
    for (const w of this.wl) {
      let u = w.from;
      for (const o of Plan.openings(w, this.fac)
        .filter((o) => Plan && !(o.sill > 0))
        .sort((p, q) => p.from - q.from)
        .concat({ from: w.to })) {
        const l = o.from - u;
        if (l > 0)
          for (const [bl, al] of [
            [0.5, 0.4],
            [0.16, 0.45],
          ])
            w.axis === "x" ? soft(u, w.at - 0.06, l, 0.12, bl, al) : soft(w.at - 0.06, u, 0.12, l, bl, al);
        u = o.to;
      }
    }
    for (const f of this.plan.furniture)
      if (!f.flat) {
        const [a, b, x1, z1] = f.box;
        for (const [bl, al] of [
          [0.34, 0.5],
          [0.1, 0.5],
        ])
          soft(a + 0.02, b + 0.02, x1 - a - 0.04, z1 - b - 0.04, bl, al);
      }
    g.restore();
    g.globalCompositeOperation = "soft-light";
    for (const [x, z, t] of this.lamps) {
      if (this.night && t !== "emg") continue;
      const r = (t === "round" ? 2 : 1.2) * S,
        q = g.createRadialGradient(x * S, z * S, 0, x * S, z * S, r);
      q.addColorStop(0, "rgba(255,224,170,.6)");
      q.addColorStop(1, "rgba(255,224,170,0)");
      g.fillStyle = q;
      g.fillRect(x * S - r, z * S - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    this.fm = new THREE.MeshPhongMaterial({ map: t, specular: 0x3a2c1e, shininess: 34 });
  },

  floorPiece([a, b, c, d]) {
    const g = new THREE.PlaneGeometry(c - a, d - b),
      u = g.attributes.uv;
    g.rotateX(-Math.PI / 2);
    g.translate((a + c) / 2, 0, (b + d) / 2);
    const p = g.attributes.position;
    for (let i = 0; i < 4; i++) u.setXY(i, p.getX(i) / this.size[0], 1 - p.getZ(i) / this.size[1]);
    const m = new THREE.Mesh(g, this.fm);
    m.receiveShadow = true;
    this.root.add(m);
    this.b.box(a, -0.25, b, c, -0.012, d, 0x9b9890, 0);
  },

  part(w, h, d, color, x, y, z, par = this.root, r = 0.012, o) {
    const m = new THREE.Mesh(Shape.round(w, h, d, r), Shape.mat(color, o));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    par.add(m);
    return m;
  },

  wall(w, H) {
    const T = 0.06,
      shared = w.shared !== undefined ? w.shared : w.at > 11.4 || (w.axis === "x" && w.from >= 11.4),
      c = shared ? 0xe2dcd0 : { bathWest: 0xf0e9dc, bedEast: 0xf0e9dc }[w.id] || 0xf5eee1,
      ax = w.axis === "x";
    const S = (a, b, y0, y1, k = c, t = T) => {
      if (b - a > 0.001 && y1 - y0 > 0.001)
        ax
          ? this.b.slab(a, y0, w.at - t, b, y1, w.at + t, k, w.id)
          : this.b.slab(w.at - t, y0, a, w.at + t, y1, b, k, w.id);
    };
    const P = (a, b, y0, y1, k, t, r = 0.008) => {
      if (b - a > 0.001)
        ax ? this.b.box(a, y0, w.at - t, b, y1, w.at + t, k, r) : this.b.box(w.at - t, y0, a, w.at + t, y1, b, k, r);
    };
    const ops = Plan.openings(w, this.fac)
      .slice()
      .sort((a, b) => a.from - b.from);
    let cur = w.from - (ax ? T : 0);
    const end = w.to + (ax ? T : 0),
      solid = (a, b) => {
        S(a, b, 0, H);
        if (b - a > 0.03) {
          P(a, b, 0, 0.085, shared ? 0x8a857b : 0xfaf6ee, T + 0.012);
          if (!shared) P(a, b, H - 0.055, H, 0xfdfaf4, T + 0.022, 0.018);
        }
      };
    for (const o of ops) {
      const sill = o.sill || 0,
        head = o.head || 2.1;
      solid(cur, o.from);
      S(o.from, o.to, head, H);
      if (sill) {
        S(o.from, o.to, 0, sill);
        P(o.from, o.to, 0, 0.085, 0xfaf6ee, T + 0.012);
        P(o.from - 0.05, o.to + 0.05, sill - 0.035, sill + 0.004, 0xffffff, T + 0.045);
      }
      const win = ["window", "slide", "slidewin", "partition"].includes(o.type),
        fr = win ? 0xfbf9f4 : o.type === "elevator" ? 0x9a948b : o.steel ? 0x4c565b : 0xf3ebdd,
        e = T + 0.02;
      P(o.from - 0.06, o.from + 0.012, sill, head + 0.06, fr, e);
      P(o.to - 0.012, o.to + 0.06, sill, head + 0.06, fr, e);
      P(o.from + 0.012, o.to - 0.012, head - 0.012, head + 0.06, fr, e);
      this.opening(w, o, sill, head);
      cur = o.to;
    }
    solid(cur, end);
  },

  opening(w, o, sill, head) {
    const len = o.to - o.from,
      h = head - sill,
      g = new THREE.Group(),
      ax = w.axis === "x",
      part = (...a) => this.part(...a);
    ax ? g.position.set(o.from, sill, w.at) : g.position.set(w.at, sill, o.from);
    if (!ax) g.rotation.y = -Math.PI / 2;
    this.root.add(g);
    const glass = (par, x, l, z = 0) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(l, h),
        new THREE.MeshPhongMaterial({
          color: 0xcfe0ea,
          transparent: true,
          opacity: 0.1,
          specular: 0xffffff,
          shininess: 90,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      m.position.set(x + l / 2, h / 2, z);
      par.add(m);
    };
    const pane = (par, x, l, z) => {
      glass(par, x, l, z);
      for (const [a, b, c, d] of [
        [x + 0.028, h / 2, 0.056, h],
        [x + l - 0.028, h / 2, 0.056, h],
        [x + l / 2, 0.03, l, 0.06],
        [x + l / 2, h - 0.03, l, 0.06],
      ])
        part(c, d, 0.036, 0xfaf8f3, a, b, z, par, 0.008);
    };
    if (o.type === "window") {
      const n = Math.max(2, Math.round(len / 1.5));
      for (let i = 0; i < n; i++) pane(g, (len * i) / n, len / n, i % 2 ? 0.018 : -0.018);
    } else if (o.type === "slide" || o.type === "slidewin") {
      pane(g, 0, len / 2, 0.022);
      const s = new THREE.Group();
      pane(s, len / 2, len / 2, -0.022);
      part(0.02, 0.2, 0.05, 0x8d8f8c, len / 2 + 0.05, Math.min(1, h / 2), -0.05, s);
      g.add(s);
      this.doors[o.id] = { k: o.type === "slide" ? 1 : 0, set: (k) => (s.position.x = ((-k * len) / 2) * 0.94) };
      this.doors[o.id].set(this.doors[o.id].k);
    } else if (o.type === "door" || o.type === "room") {
      const p = new THREE.Group();
      g.add(p);
      const main = o.id === "front" || o.type === "room",
        col = main ? this.scn.door || 0x3d5257 : o.steel ? 0x8b9a94 : 0xe9dcc6;
      part(
        len - 0.02,
        h - 0.02,
        0.046,
        col,
        len / 2,
        h / 2,
        0,
        p,
        0.006,
        main ? { specular: 0x4a5a5e, shininess: 40 } : undefined,
      );
      for (const s of [-1, 1]) {
        if (!o.steel)
          for (const [y, hh] of [
            [0.52, 0.72],
            [1.45, 0.92],
          ]) {
            part(len - 0.26, hh, 0.008, 0xdccdb4, len / 2, y, s * 0.024, p, 0.004);
            part(len - 0.32, hh - 0.06, 0.012, 0xefe4d1, len / 2, y, s * 0.025, p, 0.005);
          }
        if (main)
          for (const x of [0.2, len - 0.24]) part(0.012, h - 0.3, 0.008, 0x567077, x, h / 2, s * 0.025, p, 0.003);
        if (main) {
          part(0.062, 0.36, 0.03, 0x1d2326, len - 0.1, 1.08, s * 0.04, p, 0.014, { shininess: 80, specular: 0x777777 });
          part(0.022, 0.16, 0.05, 0xc9cdcd, len - 0.1, 1.0, s * 0.06, p, 0.01, { shininess: 90, specular: 0x999999 });
        } else {
          part(0.05, 0.05, 0.02, 0xb9a98a, len - 0.08, 1, s * 0.032, p, 0.012);
          part(0.13, 0.022, 0.022, 0xc9b896, len - 0.125, 1, s * 0.056, p, 0.01, { shininess: 90, specular: 0x887755 });
        }
      }
      if (main) part(0.035, 0.035, 0.056, 0x15191b, len / 2, 1.5, 0, p, 0.012);
      const set = (k) => (p.rotation.y = (ax ? -1 : 1) * (o.swing || 1) * k * 1.65),
        open = ["bed", "room1", "room2"].includes(o.id) ? 1 : 0;
      this.doors[o.id] = { k: open, set, g: p, len, h };
      set(open);
    } else if (o.type === "elevator") {
      const met = { specular: 0x999999, shininess: 60 },
        L = part(len / 2 - 0.004, h, 0.03, 0xb9b4aa, len / 4, h / 2, 0.02, g, 0.004, met),
        R = part(len / 2 - 0.004, h, 0.03, 0xb1aca2, len * 0.75, h / 2, 0.02, g, 0.004, met);
      part(len, h, 0.02, 0x17130f, len / 2, h / 2, -0.05, g);
      part(0.09, 0.2, 0.025, 0x33302c, len + 0.2, 1.12, 0.08, g, 0.01);
      part(0.034, 0.034, 0.012, 0xffc56b, len + 0.2, 1.1, 0.093, g, 0.01, { emissive: 0xff9b2a });
      this.sign(g, `▼ ${this.floor}`, "", len / 2, head + 0.13, 0.075, 0.3, 0.1, 0, "#1f1b18", "#ffb35c");
      this.doors.elevator = {
        k: 0,
        set: (k) => {
          L.position.x = len / 4 - k * 0.12;
          R.position.x = len * 0.75 + k * 0.12;
        },
      };
    } else if (o.type === "partition") this.partition = { len, h, x: w.at, z: o.from };
  },

  sign(parent, a, b, x, y, z, w, h, ry = 0, bg = "#00794a", fg = "#fff") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    const g = c.getContext("2d"),
      H = c.height,
      F = 'Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, H);
    g.strokeStyle = "rgba(255,255,255,.55)";
    g.lineWidth = 6;
    if (h / w > 0.3) g.strokeRect(14, 14, 484, H - 28);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${b ? 84 : Math.min(118, H * 0.64)}px ${F}`;
    g.fillText(a, 256, H * (b ? 0.38 : 0.54), 450);
    if (b) {
      g.font = `500 44px ${F}`;
      g.fillText(b, 256, H * 0.72, 450);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: 0xe6e6e6 }));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    parent.add(m);
    return m;
  },

  stairs({ box: [x0, z0, x1, z1], steps, drop, land = 14.56, door }) {
    const w = (x1 - x0) / steps,
      h = drop / steps;
    for (let i = 0; i < steps; i++) {
      const y = -h * (i + 1);
      this.b.box(x0 + w * i, y - 0.3, z0, x0 + w * (i + 1), y, z1, 0xbdb6aa, 0.004);
      this.b.box(x0 + w * i, y, z0 + 0.12, x0 + w * i + 0.05, y + 0.006, z1 - 0.05, 0xe3b04a, 0.001);
    }
    const top = 2.5 + Math.max(0, -drop); // drop이 음수면 올라가는 계단
    this.b.slab(land, -2.2, z0 - 0.12, x1, top, z0, 0xe2dcd0, "s1");
    this.b.slab(land, -2.2, z1, x1, door ? -0.02 : top, z1 + 0.12, 0xe2dcd0, "s2");
    this.b.slab(x1, -2.6, z0, x1 + 0.12, top, z1, 0xd8d1c4, "s3");
    this.b.slab(x0, top - 0.1, z0, x1, top, z1, 0xf1ece2, "s4");
    if (drop < 0 && door) this.b.slab(land, 2.4, z1, x1, top, z1 + 0.12, 0xe2dcd0, "s6");
    if (drop < 0) this.b.slab(x0 - 0.1, 2.4, z0, x0, top, z1, 0xe2dcd0, "s5");
    const L = Math.hypot(x1 - x0, drop);
    this.b.geo(
      Shape.tube(0.022, 0.022, L, 12),
      Shape.at((x0 + x1) / 2, 0.92 - drop / 2, z0 + 0.09, 1, 1, 1, 0, 0, Math.PI / 2 - Math.atan2(drop, x1 - x0)),
      0xc79a6a,
    );
    for (let i = 0; i <= steps; i += 2)
      this.b.geo(Shape.tube(0.01, 0.01, 0.85, 8), Shape.at(x0 + w * i, 0.48 - h * i, z0 + 0.09), 0x6a6f70);
    this.stairInfos.push({ x0, x1, z0, z1, drop });
  },

  decor(d) {
    if (d.type === "curtain") {
      const n = 26,
        g = new THREE.PlaneGeometry(1, 1, n, 6),
        p = g.attributes.position,
        W = d.to - d.from;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5,
          v = 0.5 - p.getY(i);
        p.setXYZ(i, d.from + u * W, 2.28 - v * 2.24, d.at + Math.sin(u * W * 42) * (0.018 + v * 0.02) - 0.03);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(
        g,
        new THREE.MeshLambertMaterial({ color: 0xf3e4cd, side: THREE.DoubleSide, emissive: 0x2c1c10 }),
      );
      m.castShadow = true;
      m.receiveShadow = true;
      this.root.add(m);
      this.curtains.push(m);
      this.b.box(d.from - 0.03, 2.27, d.at - 0.06, d.to + 0.03, 2.33, d.at, 0xfbf9f4, 0.01);
    }
    if (d.type === "art") {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = Math.round((256 * d.h) / d.w);
      const g = c.getContext("2d"),
        H = c.height;
      g.fillStyle = "#f6ecdc";
      g.fillRect(0, 0, 256, H);
      const set = [
        ["#e0a458", 0.62, 0.36, 0.2],
        ["#d9775a", 0.3, 0.62, 0.3],
        ["#7d9189", 0.72, 0.8, 0.3],
        ["#46526b", 0.45, 0.95, 0.24],
      ];
      for (const [k, x, y, r] of set) {
        g.fillStyle = k;
        g.globalAlpha = 0.9;
        g.beginPath();
        g.ellipse(x * 256, y * H, r * 256, r * 256 * 0.8, 0.3, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      g.strokeStyle = "#f6ecdc";
      g.lineWidth = 34;
      g.strokeRect(0, 0, 256, H);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const ry = d.wall === "z" ? (d.face * Math.PI) / 2 : d.face > 0 ? 0 : Math.PI,
        m = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), new THREE.MeshLambertMaterial({ map: t })),
        x = d.wall === "z" ? d.at + d.face * 0.021 : d.pos,
        z = d.wall === "z" ? d.pos : d.at + d.face * 0.021;
      m.position.set(x, d.y, z);
      m.rotation.y = ry;
      this.root.add(m);
      const w = d.w / 2 + 0.018,
        h = d.h / 2 + 0.018,
        s =
          d.wall === "z"
            ? [d.at - 0.012, d.pos - w, d.at + 0.015, d.pos + w]
            : [d.pos - w, d.at - 0.012, d.pos + w, d.at + 0.015];
      this.b.box(s[0], d.y - h, s[1], s[2], d.y + h, s[3], 0xb98a5c, 0.006);
    }
  },
});
