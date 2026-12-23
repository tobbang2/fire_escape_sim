/* 움직임: 이동, 시선, 문 열기, 장비 사용 장면의 카메라, 손 */
Object.assign(Engine.prototype, {
  tween(ms, fn = () => {}, ease = true) {
    return new Promise((res) => this.anims.push({ t: this.spare || 0, d: ms / 1000, fn, res, ease }));
  },

  door(id, open, ms = 620) {
    const d = this.doors[id];
    if (!d || d.k === open) return Promise.resolve();
    const a = d.k;
    d.k = open;
    return this.tween(ms, (k) => {
      d.set(a + (open - a) * k);
      this.r.shadowMap.needsUpdate = true;
    });
  },

  place(node) {
    const [x, z] = this.plan.nav.nodes[node];
    this.at = node;
    this.pos = [x, z];
  },

  lookYaw(p) {
    return Math.atan2(-(p[0] - this.pos[0]), -(p[2] - this.pos[1]));
  },

  face(p, ms = 520) {
    const a = this.yaw,
      d = Math.atan2(Math.sin(this.lookYaw(p) - a), Math.cos(this.lookYaw(p) - a)),
      pa = this.pitch,
      pt = Math.atan2(p[1] - this.eyeTo, Math.max(0.6, Math.hypot(p[0] - this.pos[0], p[2] - this.pos[1]))) * 0.75,
      set = (k) => {
        this.yaw = a + d * k;
        this.pitch = pa + (pt - pa) * k;
      };
    if (this.still || !ms) {
      set(1);
      return Promise.resolve();
    }
    return this.tween(ms, set);
  },

  // 장비 사용 장면: 눈 위치와 보는 곳을 직접 지정한다 [x, y, z, 보는x, 보는y, 보는z]
  shot([x, y, z, lx, ly, lz], ms = 750) {
    const [a, b] = this.pos,
      e = this.eye,
      y0 = this.yaw,
      p0 = this.pitch,
      L = Math.hypot(lx - x, lz - z),
      ty = L < 0.02 ? y0 : Math.atan2(-(lx - x), -(lz - z)),
      dy = Math.atan2(Math.sin(ty - y0), Math.cos(ty - y0)),
      tp = Math.atan2(ly - y, Math.max(0.01, L)),
      set = (k) => {
        this.pos = [a + (x - a) * k, b + (z - b) * k];
        this.eye = this.eyeTo = e + (y - e) * k;
        this.yaw = y0 + dy * k;
        this.pitch = p0 + (tp - p0) * k;
      };
    if (this.still) {
      set(1);
      return Promise.resolve();
    }
    return this.tween(ms, set);
  },

  async walk(to) {
    const path = Plan.route(this.plan, this.fac, this.at, to);
    if (!path) throw Error("이동 불가: " + this.at + "→" + to);
    if (this.still) {
      path.forEach((s) => s.door && this.door(s.door, 1, 10));
      this.place(to);
      return;
    }
    for (const s of path) {
      const [x, z] = this.plan.nav.nodes[s.node],
        [a, b] = this.pos,
        len = Math.hypot(x - a, z - b);
      if (s.door) await Promise.all([this.face([x, 1.4, z], 350), this.door(s.door, 1)]);
      const y0 = this.yaw,
        dy = Math.atan2(-(x - a), -(z - b)),
        turn = Math.atan2(Math.sin(dy - y0), Math.cos(dy - y0)),
        p0 = this.pitch,
        dur = Math.max(260, (len / 3) * 1000),
        tk = Math.min(1, 420 / dur);
      await this.tween(
        dur,
        (k) => {
          this.pos = [a + (x - a) * k, b + (z - b) * k];
          const q = Math.min(1, k / tk);
          this.yaw = y0 + turn * q * q * (3 - 2 * q);
          this.pitch = p0 + (-0.08 - p0) * q;
          this.bob = Math.sin(k * len * 4.2) * 0.014;
        },
        false,
      );
      this.bob = 0;
      this.at = s.node;
    }
  },

  // 손이 화면 아래에서 나와 닿았다가 돌아간다
  async touchHand(ms = 380) {
    const h = Shape.hand(0.12, 1);
    h.rotation.set(1.15, 0.12, 0.1);
    this.vm.add(h);
    const set = (k) => h.position.set(0.05, -0.62 + k * 0.5, -0.38 - k * 0.1);
    set(0);
    await this.tween(ms, set);
    await this.tween(ms * 1.3);
    await this.tween(ms * 0.7, (k) => set(1 - k));
    this.vm.remove(h);
  },
});
