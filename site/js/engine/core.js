/* 엔진 본체: 화면 준비, 장면 불러오기(load), 매 프레임 갱신(update)과 그리기(render) */
window.Engine = class {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
    this.ratio = Math.min(devicePixelRatio || 1, 1.75);
    this.r.setPixelRatio(this.ratio);
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.12;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.r.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(76, 1, 0.04, 160);
    this.cam.rotation.order = "YXZ";
    this.scene.add(this.cam);
    this.vm = new THREE.Group();
    this.cam.add(this.vm);
    this.yaw = 0;
    this.pitch = -0.06;
    this.eye = this.eyeTo = 1.55;
    this.anims = [];
    this.still = false;
    this.t = 0;
    this.pos = [0, 0];
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
    this.resize();
  }

  resize() {
    const e = this.r.domElement.parentElement,
      w = e.clientWidth || 1,
      h = e.clientHeight || 1;
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.fov = w < h ? 82 : 62;
    const up = Math.round((this.under || 0) * 0.42);
    this.cam.setViewOffset(w, h, 0, up, w, h);
    this.cam.updateProjectionMatrix();
    this.w = w;
    this.h = h;
  }

  load(plan, { facility, floor, scene, night = false }) {
    const kill = (o) => {
      o.geometry && o.geometry.dispose();
      if (o.material) {
        o.material.map && o.material.map.dispose();
        o.material.dispose();
      }
    };
    if (this.root) {
      this.scene.remove(this.root);
      this.root.traverse(kill);
    }
    this.vm.traverse(kill);
    this.vm.clear();
    this.plan = plan;
    this.fac = facility;
    this.floor = floor;
    this.scn = scene;
    this.night = night;
    this.size = plan.size || [19.2, 9.6];
    this.people = [];
    this.curtains = [];
    this.fireObj = null;
    this.doors = {};
    this.anims = [];
    this.emit = {};
    this.rig = null;
    this.busy = false;
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.zone = Object.fromEntries(scene.zones.map((z) => [z, 0]));
    this.air = 0;
    this.eye = this.eyeTo = 1.55;
    this.dim = this.dimTo = 1;
    const H = plan.height;
    this.rooms = plan.rooms.filter((m) => Plan.active(m, facility));
    this.wl = Plan.walls(plan, facility);
    this.lamps = plan.lamps.filter(([x]) => x < 11.4 || facility === "partition" || x !== 13.5);
    this.b = new Shape.Baker((p, n, own) => this.light(p, n, own));
    const hole = facility === "hatch" ? plan.facility.hatch : null;
    this.floorTex();
    for (const m of this.rooms) {
      const [a, b, c, d] = m.box;
      for (const q of hole && m.id === "balcony"
        ? [
            [a, b, hole[0], d],
            [hole[2], b, c, d],
            [hole[0], b, hole[2], hole[1]],
            [hole[0], hole[3], hole[2], d],
          ]
        : [[a, b, c, d]])
        this.floorPiece(q);
      this.b.slab(a, H, b, c, H + 0.12, d, 0xf8f3ea, "top");
    }
    for (const w of this.wl) this.wall(w, H);
    for (const f of plan.furniture)
      scene.furniture && scene.furniture[f.type] ? scene.furniture[f.type](this, f) : this.furniture(f);
    for (const d of plan.decor || []) this.decor(d);
    this.stairInfos = [];
    for (const q of [].concat(plan.stairs)) this.stairs(q);
    this.lampModels();
    scene.details(this, floor);
    this.root.add(this.b.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })));
    this.lights();
    this.city(floor);
    this.particles();
    this.ceilingSmoke();
    this.r.shadowMap.needsUpdate = true;
  }

  update(dt) {
    this.t += dt;
    this.spare = 0;
    const t = this.t,
      over = [];
    for (const a of this.anims.slice()) {
      a.t += dt;
      const k = Math.min(1, a.t / a.d);
      a.fn(a.ease ? k * k * (3 - 2 * k) : k);
      if (k >= 1) {
        this.anims.splice(this.anims.indexOf(a), 1);
        over.push(a.t - a.d);
        a.res();
      }
    }
    // 끝난 동작이 넘긴 시간은 이어지는 동작이 이어받는다(느린 기기에서 늘어지지 않게)
    if (over.length) this.spare = Math.min(...over);
    const s = this.stairInfos.find((q) => this.pos[1] > q.z0 && this.pos[1] < q.z1 && this.pos[0] > q.x0),
      sy = s ? Math.min(1, (this.pos[0] - s.x0) / (s.x1 - s.x0)) * s.drop : 0;
    this.eye += (this.eyeTo - this.eye) * Math.min(1, dt * 3);
    this.cam.position.set(this.pos[0], this.eye - sy + (this.bob || 0), this.pos[1]);
    this.cam.rotation.set(this.pitch, this.yaw, 0);
    this.cam.updateMatrixWorld();
    this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert();
    this.air += (this.zone[this.zoneAt()] - this.air) * Math.min(1, dt * 1.6);
    this.dim += (this.dimTo - this.dim) * Math.min(1, dt * 4);
    const D = this.dim;
    this.scene.fog.density = this.air * 0.6;
    this.night
      ? this.scene.fog.color.setRGB(0.1 * D, 0.1 * D, 0.12 * D)
      : this.scene.fog.color.setRGB(0.27 * D, 0.235 * D, 0.215 * D);
    this.hemi.intensity = this.L.hemi * D;
    this.sun.intensity = this.L.sun * D;
    this.fill.intensity = this.L.fill * D;
    this.r.toneMappingExposure = this.night ? 1.45 : 1.12;
    this.cs.material.uniforms.t.value = t;
    this.cs.material.uniforms.a.value = Math.min(0.85, this.zone.home * 5);
    this.cs.visible = this.zone.home > 0.01 && this.zoneAt() !== "out";
    this.alarm.intensity = this.still ? 0.7 : 0.35 + (0.5 + 0.5 * Math.sin(t * 2.2)) * 1.5;
    this.alarm2.intensity = this.alarm.intensity * 0.55; // 약 0.35Hz: 번쩍임 없이 천천히
    if (this.fireObj) {
      this.flame.uniforms.t.value = t;
      this.flame.uniforms.p.value = Math.min(1, this.fpow * 1.4);
      for (const m of this.flames)
        m.rotation.y = Math.atan2(this.pos[0] - this.fireObj.position.x, this.pos[1] - this.fireObj.position.z);
      this.fl.intensity = (8 + Math.sin(t * 7) + Math.sin(t * 11.3) * 0.7) * this.fpow;
      this.glow.material.opacity = (0.42 + 0.05 * Math.sin(t * 5)) * this.fpow;
    }
    if (this.rig && this.rig.tick) this.rig.tick(t, dt);
    for (const e of Object.values(this.emit)) this.puff(e, dt);
    for (let i = 0; i < this.N; i++) {
      const q = this.pv[i];
      if (q.life <= 0) {
        this.pa[i * 4 + 1] = 0;
        continue;
      }
      q.life -= dt * q.t;
      const y = this.pp[i * 3 + 1];
      if (y > 2.15) {
        q.v[1] = 0;
        q.v[0] += (Math.random() - 0.5) * 0.1;
        q.v[2] += (Math.random() - 0.4) * 0.1;
      }
      for (let j = 0; j < 3; j++) this.pp[i * 3 + j] += q.v[j] * dt;
      const L = Math.max(0, q.life);
      this.pa[i * 4] = q.s * (1 + (1 - L) * q.g);
      this.pa[i * 4 + 1] = q.o * Math.min(1, (1 - L) * 6) * Math.min(1, L * 2.2);
    }
    this.pm.geometry.attributes.position.needsUpdate = this.pm.geometry.attributes.a.needsUpdate = true;
    this.pm.material.uniforms.k.value = this.h * this.r.getPixelRatio() * 0.6;
  }

  // 느린 기기에서는 해상도를 자동으로 낮춘다
  pace(ms) {
    this.slow = (this.slow || 0) * 0.95 + (ms > 48 ? 0.05 : 0);
    if (this.slow > 0.6 && this.ratio > 1) {
      this.ratio = Math.max(1, this.ratio - 0.35);
      this.r.setPixelRatio(this.ratio);
      this.resize();
      this.slow = 0;
    }
  }

  render() {
    this.r.render(this.scene, this.cam);
  }

  zoneAt() {
    return this.scn.zoneAt(this);
  }

  project(p) {
    const v = (this.v = this.v || new THREE.Vector3());
    v.set(...p).project(this.cam);
    const d = Math.atan2(-(p[0] - this.pos[0]), -(p[2] - this.pos[1])) - this.yaw;
    return {
      x: ((v.x + 1) / 2) * this.w,
      y: ((1 - v.y) / 2) * this.h,
      front: v.z < 1,
      turn: Math.atan2(Math.sin(d), Math.cos(d)),
    };
  }
};
