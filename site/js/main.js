/* 화면 흐름: 설정 → 체험 → 결과. 엔진(그리기)과 시나리오(내용)를 연결한다. */
{
  const $ = (id) => document.getElementById(id);
  /* 테마별 설정. 문구는 data 폴더의 UI에 있다.
     view: 상황에 맞는 평면과 장면 / panel: 첫 화면의 고르기 칸 / next: 다음에 할 상황 / make: 체험 한 번의 조건
     where: 위쪽 장소 표시 / who: 결과 화면의 조건 / past: 닫힌 문 너머라 발자국을 그리지 않는 곳
     captions: 밤으로 바뀔 때의 자막을 쓰는지 / extra: 결과 화면에 덧붙이는 칸 */
  const APT = { plan: window.PLANS["3bay"], scene: Scenes.apartment, past: (x) => eng.pos[0] < 11 && x > 11.3 },
    HOTEL = { plan: window.PLANS.hotel, scene: Scenes.lodging, past: (x, z) => eng.pos[1] > 4.8 && z < 4.95 },
    LOT = {
      plan: window.PLANS.parking,
      scene: Scenes.parking,
      past: (x, z) => (eng.pos[0] < 24.9 && x > 24.8) || (eng.pos[1] > 3.1 && z < 3.2),
    };
  const fresh = (l) => {
    const left = l.filter((k) => !done.has(k));
    return rnd(left.length ? left : l);
  };
  const MODES = {
    home: {
      S: window.SCENARIOS,
      view: () => APT,
      panel: "setHome",
      next: (loc) => {
        const k = fresh(loc === "home" ? ["S", "A", "B"] : ["C", "D"]);
        return k === "D" ? dVar() : k;
      },
      again: (key) => {
        pick.loc = "SAB".includes(key) ? "home" : pick.loc === "home" ? "below" : pick.loc;
        return key === "D" ? dVar() : key;
      },
      make: (variant) => {
        const loc = "SAB".includes(variant) ? "home" : pick.loc === "home" ? "below" : pick.loc;
        return {
          key: variant[0],
          loc,
          fac: pick.fac,
          n: S.FLOOR[pick.floor].n,
          night: true,
          dark: false,
          steps: S.build(variant, pick.fac, loc),
        };
      },
      where: () => (run.loc === "home" ? `우리 집 ${run.n}층에서 불` : `우리 집 ${run.n}층, 불 ${fireFloor()}층`),
      who: () =>
        [
          S.FLOOR[run.floor].name,
          "피난시설 " + S.FACILITY[run.fac].name,
          "불 " + { home: "우리 집", below: "아래층", above: "위층" }[run.loc],
        ].join(" · "),
      ending: () => {
        const k = run.key,
          f = run.fac === "unknown" ? "none" : run.fac,
          inside = k === "B" || run.variant === "D2" || run.variant === "D3";
        return k === "S" ? "fire" : k === "C" ? "wait" : inside ? f : "out";
      },
    },
    lodging: {
      S: window.LODGING,
      view: () => HOTEL,
      panel: "setStay",
      next: () => fresh(KEYS),
      again: (key) => key,
      make: (variant, first) => {
        const spot = rnd(["desk", "curtain", "bed"]);
        return {
          key: variant,
          loc: "stay",
          fac: "none",
          n: S.FLOOR,
          spot,
          night: !first,
          dark: !first,
          steps: S.build(variant, first, spot),
        };
      },
      where: () => (run.night ? S.UI.where : S.UI.before),
      who: () => S.UI.who,
      ending: () => run.key,
      captions: true,
      extra: "rX",
    },
    parking: {
      S: window.PARKING,
      view: (variant) => (variant === "P4" ? APT : LOT), // P4는 집 안에서 시작한다
      panel: "setPark",
      next: () => fresh(KEYS),
      again: (key) => key,
      make: (variant) => ({
        key: variant,
        loc: "stay",
        fac: "none",
        n: variant === "P4" ? S.FLOOR : "B2",
        night: true,
        dark: false,
        steps: S.build(variant),
      }),
      where: () => (run.key === "P4" ? S.UI.whereHome : S.UI.where),
      who: () => (run.key === "P4" ? S.UI.whoHome : S.UI.who),
      ending: () => run.key,
    },
  };
  let S = MODES.home.S,
    KEYS = Object.keys(S.SITUATION),
    ALL = Object.values(MODES).flatMap((m) => Object.keys(m.S.SITUATION));
  const pick = { mode: "home", loc: "home", floor: "mid", fac: "unknown" };
  let done = new Set(),
    eng,
    run = null,
    marks = [],
    busy = true,
    token = 0,
    feet = [],
    P = null;
  const setMode = (m) => {
    pick.mode = m;
    S = MODES[m].S;
    KEYS = Object.keys(S.SITUATION);
  };
  try {
    const s = JSON.parse(localStorage.getItem("fire-sim") || "{}");
    done = new Set((s.done || []).filter((k) => ALL.includes(k)));
  } catch {}
  const save = () => {
    try {
      localStorage.setItem("fire-sim", JSON.stringify({ done: [...done] }));
    } catch {}
  };
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const show = (id) => {
      for (const s of ["setup", "play", "result"]) $(s).hidden = s !== id;
    },
    rnd = (a) => a[Math.floor(Math.random() * a.length)],
    wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---- 설정 화면 ---- */
  const fireFloor = () => {
    const n = S.FLOOR[pick.floor].n;
    return pick.loc === "home" ? n : pick.loc === "below" ? Math.max(1, n - (n > 5 ? 5 : 2)) : Math.min(24, n + 4);
  };
  const ICON = {
    home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
    below: "M12 4v13m-6-6 6 6 6-6M5 21h14",
    above: "M12 20V7M6 13l6-6 6 6M5 3h14",
    shelter: "M5 21V3h14v18M3 21h18M9 21V8h6v13M13 14.5v.1",
    partition: "M4 3v18M20 3v18M4 3h16M4 21h16M12 8l-3 4 4 1-3 4M13 13l4-2M9 12 6 10",
    hatch: "M3 6h6M15 6h6M9 6v15M15 6v15M9 10h6M9 14h6M9 18h6",
    descender: "M3 4h11M14 4v5M14 9a2.4 2.4 0 1 0 .1 0M14 14v3M9.5 19.5a4.5 2 0 1 0 9 0 4.5 2 0 1 0-9 0",
    none: "M5 21V3h14v18M3 21h18M9.500 9.500l5 5M14.500 9.500l-5 5",
    unknown:
      "M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18",
  };
  const svg = (d) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    s.setAttribute("viewBox", "0 0 24 24");
    p.setAttribute("d", d);
    s.append(p);
    return s;
  };
  /* 지하주차장: 땅을 잘라 본 그림. 지하 2층에 불과 비상계단 */
  function garage() {
    const R = (x, y, w, h, k, r = 2, o = 1) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${k}" opacity="${o}"/>`,
      car = (x, y, k) =>
        `<path d="M${x} ${y}v-8q1-3 5-3l5-7h15l6 7q6 0 6 4v7z" fill="${k}"/><circle cx="${x + 9}" cy="${y}" r="4" fill="#2b211f"/><circle cx="${x + 28}" cy="${y}" r="4" fill="#2b211f"/>`,
      up = (x, y) =>
        `<path d="M${x} ${y}h7v-8h7v-8h7v-8h7v-8h7" fill="none" stroke="#35c98a" stroke-width="3.500" stroke-linejoin="round"/>`,
      tag = (x, y, k, t) =>
        R(x, y, t.length * 8.4 + 14, 22, k, 11) +
        `<text x="${x + 7 + t.length * 4.2}" y="${y + 15.4}" fill="#fff" text-anchor="middle" font-weight="800" font-size="12">${t}</text>`;
    let s = `<defs><radialGradient id="gF"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".95"/><stop offset=".4" stop-color="#ff7a2a" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient></defs>`;
    for (const [x, w, y] of [
      [196, 62, 60],
      [284, 66, 84],
    ]) {
      s += R(x, y, w, 100 + 60 - y + 10, "#f3dcc0", 3);
      for (let j = 0; y + 10 + j * 13 < 158; j++)
        for (let i = 0; i < 3; i++)
          s += R(x + 7 + (i * (w - 10)) / 3, y + 8 + j * 13, 13, 7, (i * 5 + j * 3) % 4 ? "#a7727a" : "#ffcf7d", 1);
    }
    s += R(-300, 166, 700, 160, "#5a3446", 0) + R(-300, 162, 700, 7, "#8fae7d", 0);
    for (const y of [176, 226]) s += R(196, y, 178, 44, "#e9e1d3", 3) + R(196, y + 40, 178, 4, "#8d9893", 1);
    for (const y of [176, 226]) for (const x of [238, 330]) s += R(x, y, 6, 40, "#c9bfae", 0);
    s += car(250, 212, "#8a9aa3") + car(291, 212, "#3f6f86") + car(291, 262, "#d9b36a");
    s += up(200, 214) + up(200, 264) + up(337, 214) + up(337, 264);
    s += `<circle cx="268" cy="250" r="34" fill="url(#gF)"/>` + car(248, 262, "#f4f2ec");
    s += `<g fill="#5b4146"><circle cx="258" cy="238" r="7" opacity=".4"/><circle cx="276" cy="233" r="9" opacity=".3"/><circle cx="294" cy="235" r="8" opacity=".2"/></g><g transform="translate(268 250)"><path d="M-10 0C-14-8-6-11-6-20C0-16 1-11 3-8C5-11 4-14 4-16C11-9 13-3 9 0Z" fill="#e2401f"/><path d="M-5.500 0C-7-5-2-7-1.500-12C3-8 6-3 4 0Z" fill="#ffc94a"/></g>`;
    return `<g transform="translate(0 -30)">${s + tag(126, 236, "#2b211f", "지하 2층")}</g>`;
  }
  function tower() {
    if (pick.mode === "parking") return void ($("tower").innerHTML = garage());
    const L = pick.mode === "lodging",
      home = L ? S.FLOOR : S.FLOOR[pick.floor].n,
      fire = L ? home - 2 : fireFloor(),
      F = L ? 12 : 24,
      h = 9.6,
      x = 158,
      w = 100,
      base = 276,
      y = (f) => base - f * h;
    let s = "",
      sd = 3;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    s += `<defs><linearGradient id="gA" x1="0" x2="1"><stop offset="0" stop-color="#fff3df"/><stop offset="1" stop-color="#f3d9bb"/></linearGradient><linearGradient id="gB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b98a86"/><stop offset="1" stop-color="#8d5f6c"/></linearGradient><linearGradient id="gC" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d9847a"/><stop offset="1" stop-color="#e9a283"/></linearGradient><radialGradient id="gF"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".95"/><stop offset=".4" stop-color="#ff7a2a" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient></defs>`;
    for (const [bx, by, bw] of [
      [20, 190, 46],
      [74, 168, 38],
      [120, 196, 50],
      [286, 150, 44],
      [338, 176, 50],
    ]) {
      s += `<rect x="${bx}" y="${by}" width="${bw}" height="120" rx="2" fill="url(#gC)" opacity=".75"/>`;
    }
    for (const [bx, by, bw] of [
      [-10, 214, 54],
      [290, 200, 58],
      [352, 214, 40],
    ]) {
      s += `<rect x="${bx}" y="${by}" width="${bw}" height="90" rx="2" fill="#a85560"/>`;
      for (let i = 0; i < 24; i++)
        if (R() < 0.42)
          s += `<rect x="${bx + 6 + ((i % 4) * (bw - 12)) / 4}" y="${by + 8 + Math.floor(i / 4) * 11}" width="6" height="5" rx="1" fill="#ffd89a"/>`;
    }
    s += `<rect x="${x + 34}" y="${y(F) - 19}" width="34" height="16" rx="2" fill="#e5c6a6"/><rect x="${x}" y="${y(F) - 6}" width="${w}" height="${base - y(F) + 10}" rx="3" fill="url(#gA)"/><path d="M${x + w} ${y(F) - 4}l20 9v${base - y(F) - 3}h-20z" fill="url(#gB)"/>`;
    for (let f = 1; f <= F; f++) {
      for (let i = 0; i < 3; i++) {
        const lit = R(),
          wx = x + 7 + i * 31;
        s += `<rect x="${wx}" y="${y(f) + 1.6}" width="28" height="5" rx="1" fill="${lit < 0.32 ? "#ffcf7d" : lit < 0.5 ? "#f2b185" : "#a7727a"}"/><path d="M${wx + 14} ${y(f) + 1.6}v5" stroke="#fff3df" stroke-width="1"/>`;
      }
      s += `<path d="M${x + 4} ${y(f) + 8}h${w - 8}" stroke="#e3c4a2" stroke-width="1.100"/>`;
    }
    const hy = y(home),
      fy = y(fire),
      fx = x + 22;
    if (L) {
      s += `<rect x="${x + 12}" y="${y(F) - 34}" width="76" height="25" rx="4" fill="#4a2438"/><text x="${x + 50}" y="${y(F) - 16}" fill="#ffd98f" text-anchor="middle" font-weight="800" font-size="16" letter-spacing="2">HOTEL</text>`;
    }
    s += `<rect x="${x - 3}" y="${hy - 1.2}" width="${w + 6}" height="${h + 1.4}" rx="2.500" fill="#fffdf6" stroke="#2b211f" stroke-width="1.600"/><rect x="${x + 4}" y="${hy + 1.6}" width="${w - 8}" height="5" rx="1" fill="#ffd98f"/>`;
    s += `<circle cx="${fx}" cy="${fy + 2}" r="30" fill="url(#gF)"/><g fill="#5b4146">`;
    for (const [a, b, r, o] of [
      [-3, -20, 7, 0.45],
      [-9, -34, 10, 0.34],
      [-18, -50, 13, 0.24],
      [-30, -68, 16, 0.15],
    ])
      s += `<circle cx="${fx + a}" cy="${fy + b}" r="${r}" opacity="${o}"/>`;
    s += `</g><g transform="translate(${fx} ${fy + h - 1})"><path d="M-10 0C-14-8-6-11-6-20C0-16 1-11 3-8C5-11 4-14 4-16C11-9 13-3 9 0Z" fill="#e2401f"/><path d="M-5.500 0C-7-5-2-7-1.500-12C3-8 6-3 4 0Z" fill="#ffc94a"/></g>`;
    const tag = (ty, k, t) =>
      `<path d="M${x + w + 3} ${ty + 4}h9" stroke="${k}" stroke-width="1.600"/><rect x="${x + w + 10}" y="${ty - 7}" width="${t.length * 8.4 + 14}" height="22" rx="11" fill="${k}"/><text x="${x + w + 17 + t.length * 4.2}" y="${ty + 8.4}" fill="#fff" text-anchor="middle" font-weight="800" font-size="12">${t}</text>`;
    s += L
      ? tag(hy, "#2b211f", "703호 7층")
      : tag(hy, "#2b211f", `우리 집 ${home}층`) + (pick.loc === "home" ? "" : tag(fy, "#c9301c", `불 ${fire}층`));
    s += `<path d="M-10 284V272q30-12 62-3 24-13 52-2 30-9 60 3h130q26-14 54-3 30-8 52 5v12z" fill="#6b3b4b"/>`;
    $("tower").innerHTML = s;
  }
  function cards(id, key, list) {
    const box = $(id);
    box.replaceChildren(
      ...list.map(([v, name, sub, off]) => {
        const b = el("button", "card");
        b.type = "button";
        b.id = `${key}-${v}`;
        if (ICON[v]) b.append(svg(ICON[v]));
        b.append(el("b", "", name));
        if (sub) b.append(el("span", "", sub));
        b.setAttribute("aria-pressed", pick[key] === v);
        b.disabled = !!off;
        b.onclick = () => {
          pick[key] = v;
          if (key === "floor") {
            if (v === "high" && pick.fac === "descender") pick.fac = "unknown";
            facs();
          }
          for (const o of box.children) o.setAttribute("aria-pressed", o === b);
          tower();
        };
        return b;
      }),
    );
  }
  const facs = () =>
    cards(
      "facs",
      "fac",
      Object.entries(S.FACILITY).map(([k, f]) => [
        k,
        f.name,
        f.floors ? "3~10층" : "",
        f.floors && !f.floors.includes(pick.floor),
      ]),
    );
  function setup() {
    token++;
    run = P = null;
    Sound.alarm(false);
    show("setup");
    for (const [m, M] of Object.entries(MODES)) {
      $("mode-" + m).setAttribute("aria-pressed", pick.mode === m);
      $(M.panel).hidden = pick.mode !== m;
    }
    $("hT").textContent = S.UI.title;
    $("hS").textContent = S.UI.sub;
    tower();
    if (pick.mode !== "home") return;
    cards("locs", "loc", [
      ["home", "우리 집"],
      ["below", "아래층"],
      ["above", "위층"],
    ]);
    cards("floors", "floor", [
      ["low", "저층", "1~5층"],
      ["mid", "중층", "6~15층"],
      ["high", "고층", "16층 이상"],
    ]);
    facs();
  }
  const hash = () => {
    const m = location.hash.slice(1);
    if (Object.hasOwn(MODES, m)) setMode(m);
  };
  for (const m of Object.keys(MODES))
    $("mode-" + m).onclick = () => {
      setMode(m);
      try {
        history.replaceState(null, "", "#" + m);
      } catch {}
      setup();
    };
  addEventListener("hashchange", () => {
    if (!$("setup").hidden) {
      hash();
      setup();
    }
  });
  $("snd").checked = false;
  $("go").onclick = () => {
    Sound.set($("snd").checked);
    if (Sound.on) Sound.init();
    start(undefined, true);
  };

  /* ---- 체험 ---- */
  const dVar = () => (pick.loc === "above" ? "D1" : rnd(["D1", "D2", "D3"]));
  const fade = (on) => {
    $("fade").classList.toggle("on", on);
    return wait(eng && eng.still ? 60 : 280);
  };
  const loadScene = (night) => {
    const { plan, scene } = run.view;
    eng.ext = null;
    eng.load(plan, { facility: run.fac, floor: run.n, scene, night });
    scene.env(eng, run.variant, run);
    FX = scene.fx(eng, run);
    eng.place(scene.start);
  };
  let FX = {};
  async function start(variant = MODES[pick.mode].next(pick.loc), first = false) {
    const my = ++token,
      M = MODES[pick.mode];
    show("play");
    busy = true;
    P = null;
    clear();
    $("sheet").hidden = true;
    $("title").hidden = true;
    $("fade").classList.add("on");
    $("say").textContent = S.UI.loading;
    $("step").textContent = "";
    $("dots").hidden = true;
    $("quiz").replaceChildren();
    await wait(30);
    try {
      eng = eng || new Engine($("gl"));
    } catch (e) {
      $("nogl").hidden = false;
      return;
    }
    if (document.fonts) await Promise.race([document.fonts.load("800 20px Pretendard", "비상구"), wait(1500)]);
    if (my !== token) return;
    eng.resize();
    eng.still = $("calm").checked || matchMedia("(prefers-reduced-motion:reduce)").matches;
    run = {
      mode: pick.mode,
      variant,
      floor: pick.floor,
      view: M.view(variant),
      i: 0,
      log: [],
      ...M.make(variant, first),
    };
    run.stand = (l) =>
      eng.people.forEach((p, i) => {
        const c = (l || [])[i];
        p.visible = !!c;
        if (c) {
          p.position.set(c[0], c[3] || 0, c[1]);
          p.rotation.set(0, c[2], 0);
        }
      });
    loadScene(run.dark);
    run.stand([]);
    eng.yaw = eng.lookYaw(run.steps[0].look);
    eng.pitch = -0.06;
    $("where").textContent = M.where();
    $("where").classList.toggle("calm", !run.night);
    Sound.alarm(run.night);
    loop();
    await wait(120);
    if (M.captions && run.night) await caption("밤 11시", "가족 모두 잠든 시간");
    await fade(false);
    if (my === token) step(my);
  }
  async function caption(a, b) {
    $("tA").textContent = a;
    $("tB").textContent = b;
    $("title").hidden = false;
    await wait(1500);
    $("title").hidden = true;
  }
  function clear() {
    $("play").classList.remove("pick");
    marks.forEach((m) => m.b.remove());
    marks = [];
    feet.forEach((f) => {
      f.parent && f.parent.remove(f);
      f.geometry.dispose();
      f.material.dispose();
    });
    feet = [];
  }
  let footTex;
  const past = (x, z) => run.view.past(x, z); // 닫힌 문 너머에는 발자국을 그리지 않는다
  function footprints(opt) {
    if (!opt.go || opt.go === eng.at) return;
    const { plan } = run.view,
      N = plan.nav.nodes,
      path = Plan.route(plan, run.fac, eng.at, opt.go);
    let [x, z] = eng.pos,
      side = 1,
      acc = 0.75,
      tot = 0;
    if (!footTex) {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 128;
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.beginPath();
      g.moveTo(32, 6);
      g.bezierCurveTo(62, 6, 56, 50, 47, 72);
      g.bezierCurveTo(44, 80, 20, 80, 17, 72);
      g.bezierCurveTo(8, 50, 4, 6, 32, 6);
      g.fill();
      g.beginPath();
      g.ellipse(32, 103, 14.5, 19, 0, 0, 7);
      g.fill();
      footTex = new THREE.CanvasTexture(c);
    }
    const put = (w, h, map, px, pz, a) => {
      const m = new THREE.Mesh(
        map ? new THREE.PlaneGeometry(w, h) : new THREE.CircleGeometry(w, 40),
        new THREE.MeshBasicMaterial({
          map: map || null,
          color: map ? 0xffffff : 0x18b06a,
          transparent: true,
          opacity: map ? 0.92 : 0.42,
          depthWrite: false,
          fog: false,
          toneMapped: false,
        }),
      );
      m.rotation.order = "YXZ";
      m.rotation.set(-Math.PI / 2, a, 0);
      m.position.set(px, map ? 0.036 : 0.03, pz);
      m.opt = opt;
      eng.root.add(m);
      feet.push(m);
    };
    for (const s of path) {
      const [bx, bz] = N[s.node],
        L = Math.hypot(bx - x, bz - z),
        ux = (bx - x) / L,
        uz = (bz - z) / L;
      for (; acc < L; acc += 0.42) {
        const px = x + ux * acc - uz * 0.1 * side,
          pz = z + uz * acc + ux * 0.1 * side;
        side = -side;
        if (tot + acc > 6 || past(px, pz)) break;
        if (!feet.some((f) => Math.hypot(f.position.x - px, f.position.z - pz) < 0.2))
          put(0.115, 0.25, footTex, px, pz, Math.atan2(-ux, -uz));
      }
      acc -= L;
      if (acc < 0) acc = 0.2;
      tot += L;
      x = bx;
      z = bz;
    }
    if (!past(x, z)) {
      put(0.27, 0, null, x, z, 0);
      put(0.17, 0, null, x, z, 0);
    }
  }
  const under = () => {
    eng.under = $("sheet").hidden ? $("card").offsetHeight : $("sheet").offsetHeight;
    eng.resize();
  };
  function card(s, title, say) {
    $("step").textContent = title;
    $("say").textContent = say;
    $("bar").replaceChildren(...run.steps.map((_, i) => el("i", i < run.i ? "d" : i === run.i ? "c" : "")));
    $("quiz").replaceChildren();
    $("hint").hidden = !!(s.quiz || s.order || s.proc);
    $("card").classList.toggle("proc", !!s.proc);
    $("dots").hidden = !s.proc;
  }
  async function step(my) {
    const s = run.steps[run.i];
    if (!s) return finish();
    busy = true;
    clear();
    if (s.night && !run.night) {
      await fade(true);
      if (my !== token) return;
      run.night = true;
      loadScene(true);
      $("where").textContent = MODES[run.mode].where();
      $("where").classList.remove("calm");
      eng.yaw = eng.lookYaw(s.look);
      await caption("그날 밤 11시", "가족 모두 잠든 시간");
      Sound.alarm(true);
      await fade(false);
      if (my !== token) return;
    }
    if ((!s.proc && !s.enter) || s.crew) run.stand(s.crew);
    if (s.sleep) run.view.scene.asleep(eng, true); // crew: 함께 있는 가족의 위치
    if (s.node && s.node !== eng.at) await eng.walk(s.node);
    if (my !== token) return;
    if (s.enter) await FX[s.enter]();
    if (s.look) await eng.face(s.look, 380);
    if (my !== token) return;
    run.cur = run.cur && run.cur.id === s.id ? run.cur : { id: s.id, title: s.title, tries: 0 };
    if (s.proc) return proc(s, my);
    run.snap = {
      zone: { ...eng.zone },
      emit: { ...eng.emit },
      doors: Object.fromEntries(Object.entries(eng.doors).map(([k, d]) => [k, d.k])),
      yaw: eng.yaw,
      pitch: eng.pitch,
      eyeTo: eng.eyeTo,
    };
    card(s, `${run.i + 1}단계`, s.say);
    if (s.order) order(s, my);
    else if (s.quiz)
      $("quiz").append(
        ...s.opts.map((o) => {
          const b = el("button", "answer", o.t);
          b.type = "button";
          b.onclick = () => !busy && choose(o);
          return b;
        }),
      );
    else
      for (const o of s.opts) {
        const b = el("button", "mark");
        b.type = "button";
        b.append(el("i"), el("span", "", o.t));
        b.onclick = () => {
          if (busy) return;
          const m = marks.find((m) => m.b === b);
          if (m && m.off) eng.face(o.at, 450);
          else choose(o);
        };
        $("marks").append(b);
        fit(b.lastChild);
        marks.push({ b, o, off: false });
        footprints(o);
      }
    $("play").classList.toggle("pick", !!s.opts); // 고르는 동안만 장면을 어둡게
    busy = false;
    under();
    place();
  }
  /* 두 줄이 된 글의 오른쪽 빈자리를 없애 표시가 장면을 덜 가리게 한다 */
  function fit(span) {
    const r = document.createRange();
    r.selectNodeContents(span);
    span.style.width = Math.ceil(r.getBoundingClientRect().width) + 1 + "px";
  }
  function order(s, my) {
    let n = 0;
    const list = s.order.map((t, i) => ({ t, i }));
    do list.sort(() => Math.random() - 0.5);
    while (list.every((x, i) => x.i === i));
    $("quiz").append(
      ...list.map((x) => {
        const b = el("button", "answer ord");
        b.type = "button";
        b.dataset.i = x.i;
        b.append(el("em", "", ""), el("span", "", x.t));
        b.onclick = () => {
          if (busy || b.classList.contains("done")) return;
          if (x.i !== n) {
            run.cur.tries++;
            Sound.play("no");
            b.classList.remove("shake");
            void b.offsetWidth;
            b.classList.add("shake");
            $("say").textContent = [
              "먼저 무슨 일인지 짧게 알려 주세요.",
              "출동할 수 있게 주소부터 정확히 말하세요.",
              "이제 상황과 사람이 어디 있는지 말하세요.",
              "마지막까지 전화를 끊지 않습니다.",
            ][n];
            under();
            return;
          }
          n++;
          b.classList.add("done");
          b.firstChild.textContent = n;
          Sound.play("step");
          if (n === s.order.length) {
            busy = true;
            setTimeout(() => my === token && (Sound.play("ok"), sheet({ ok: true, why: s.why }, my)), 450);
          }
        };
        return b;
      }),
    );
  }
  /* ---- 장비 사용 절차: 한 동작씩 누르거나 누르고 있으면서 진행 ---- */
  async function proc(s, my) {
    const rig = s.rig === "extinguisher" ? eng.ext : eng.rig;
    card(s, s.title, s.proc[0].d);
    if (rig.start) await rig.start();
    if (my !== token) return;
    for (let i = 0; i < s.proc.length; i++) {
      const p = s.proc[i],
        act = rig.acts[p.act];
      $("step").textContent = `${s.title}  ${i + 1}/${s.proc.length}`;
      $("say").textContent = p.d;
      $("dots").replaceChildren(...s.proc.map((_, j) => el("i", j < i ? "d" : j === i ? "c" : "")));
      under();
      await eng.shot(typeof act.cam === "function" ? act.cam() : act.cam, 520);
      if (my !== token) return;
      await new Promise((res) => {
        const b = el("button", "act" + (p.hold ? " hold" : ""));
        b.type = "button";
        b.append(
          el("i"),
          el("span", "", p.t),
          el("small", "", p.hold ? "꾹 누르고 있기" : p.taps ? `${p.taps}번 누르기` : "누르기"),
        );
        $("marks").append(b);
        const m = { b, o: { at: [0, 0, 0] }, act, n: 0 };
        marks = [m];
        P = { p, act, m, k: 0, on: false, busy: false, n: 0 };
        const end = () => {
          P = null;
          clear();
          res();
        };
        P.tap = async () => {
          const q = P;
          if (!q || q.busy || p.hold) return;
          q.busy = true;
          b.classList.add("press");
          Sound.play(p.act === "kick" ? "kick" : p.act === "close" || p.act === "clear" ? "door" : "step");
          await act.tap(q.n, p.taps || 1);
          if (my !== token) return res();
          q.n++;
          b.classList.remove("press");
          if (q.n >= (p.taps || 1)) return end();
          b.lastChild.textContent = `${p.taps - q.n}번 더`;
          b.style.setProperty("--k", q.n / p.taps);
          q.busy = false;
        };
        P.done = end;
        if (p.hold) {
          b.onpointerdown = (e) => {
            P && (P.on = true);
            try {
              b.setPointerCapture(e.pointerId);
            } catch {}
          };
          b.onpointerup =
            b.onpointercancel =
            b.onlostpointercapture =
              () => {
                if (P && P.on) {
                  P.on = false;
                  act.hold(P.k, 0, false);
                }
              };
          b.onkeydown = (e) => {
            if ((e.key === " " || e.key === "Enter") && P) P.on = true;
          };
          b.onkeyup = () => P && (P.on = false);
          b.oncontextmenu = (e) => e.preventDefault();
        } else b.onclick = () => P && P.tap();
        place();
      });
      if (my !== token) return;
      Sound.play("ok");
      await eng.tween(160);
      if (my !== token) return;
    }
    sheet({ ok: true, why: s.end }, my);
  }
  async function choose(o) {
    const my = token;
    busy = true;
    clear();
    $("quiz").replaceChildren();
    if (o.at) await eng.face(o.at, 300);
    if (o.pre) await FX[o.pre]();
    if (o.fx === "low") FX.low();
    if (o.go) {
      Sound.play("step");
      await eng.walk(o.go);
      if (o.end) await eng.face(o.end, 400);
    }
    if (
      o.at &&
      ![
        "bath",
        "down",
        "facility",
        "hall",
        "stair",
        "kitchen",
        "farDoor",
        "farStair",
        "stand",
        "nearStair",
        "nearDown",
        "farDown",
      ].includes(o.go)
    )
      await eng.face(o.at, 250);
    if (o.fx && o.fx !== "low") await FX[o.fx]();
    if (my !== token) return;
    if (!o.ok && !o.empty) run.cur.tries++;
    Sound.play(o.ok ? "ok" : "no");
    sheet(o, my);
  }
  function sheet(o, my) {
    busy = true;
    const k = o.ok ? "ok" : o.empty ? "empty" : o.note ? "note" : "no",
      im = $("sI");
    im.replaceChildren();
    if (o.img) {
      const c = run.view.scene.img[o.img]();
      c.setAttribute("role", "img");
      c.setAttribute("aria-label", "7층 피난안내도. 비상계단은 복도 양쪽 끝에 있고 703호에서는 오른쪽이 가깝다");
      im.append(c);
    }
    im.hidden = !o.img;
    $("sheet").className = k;
    $("sheet").hidden = false;
    $("sT").textContent = {
      ok: "맞아요",
      note: "1순위가 아니에요",
      no: run.night ? "잠깐, 위험해요" : "다시 생각해 보세요",
      empty: "여기에는 없어요",
    }[k];
    $("sP").textContent = o.why;
    const b = $("sB");
    b.textContent = o.ok
      ? run.i === run.steps.length - 1
        ? "결과 보기"
        : "다음"
      : o.empty
        ? "다른 곳 찾기"
        : "다시 선택하기";
    b.focus({ preventScroll: true });
    under();
    b.onclick = async () => {
      if (my !== token) return;
      b.onclick = null;
      $("sheet").hidden = true;
      if (o.ok) {
        run.log.push(run.cur);
        run.cur = null;
        run.i++;
        return step(my);
      }
      await fade(true);
      const s = run.steps[run.i],
        q = run.snap;
      if (s.node) eng.place(s.node);
      eng.zone = { ...q.zone };
      eng.air = eng.zone[eng.zoneAt()];
      eng.emit = { ...q.emit };
      if (eng.fireObj) eng.setFire(1);
      eng.dimTo = 1;
      eng.eyeTo = q.eyeTo;
      for (const [d, v] of Object.entries(q.doors)) {
        eng.doors[d].k = v;
        eng.doors[d].set(v);
      }
      eng.r.shadowMap.needsUpdate = true;
      eng.yaw = q.yaw;
      eng.pitch = q.pitch;
      eng.pv.forEach((p) => (p.life = 0));
      await fade(false);
      if (my === token) step(my);
    };
  }
  /* ---- 표시(마커)를 화면에 배치 ---- */
  function place() {
    if (!eng || !marks.length) return;
    const W = eng.w,
      top = 96,
      bot = eng.h - $("card").offsetHeight - 22;
    if (marks[0].act) {
      const m = marks[0],
        a = m.act.at,
        p = eng.project(typeof a === "function" ? a(P ? P.n : 0) : a),
        w = m.b.offsetWidth,
        h = m.b.offsetHeight,
        x = p.front ? p.x : W / 2,
        y = p.front ? p.y : bot;
      m.b.style.transform = `translate(${Math.round(Math.max(8, Math.min(W - w - 8, x - w / 2)))}px,${Math.round(Math.max(top, Math.min(bot - h, y - 36)))}px)`;
      return;
    }
    const L = [],
      R = [],
      on = [];
    for (const m of marks) {
      const p = eng.project(m.o.at),
        off = !(p.front && Math.abs(p.turn) < 1.2 && p.x > 24 && p.x < W - 24),
        left = off && p.turn > 0;
      m.off = off;
      m.b.classList.toggle("L", left);
      m.b.classList.toggle("R", off && !left);
      const w = (m.w = m.b.offsetWidth),
        h = (m.h = m.b.offsetHeight),
        half = w / 2 + 8;
      if (off) (left ? L : R).push(m);
      else {
        m.x = Math.max(half, Math.min(W - half, p.x));
        m.y = Math.max(top + h / 2, Math.min(bot - h / 2, p.y));
        on.push(m);
      }
    }
    /* 원하는 높이에서 가장 가까운 빈자리에 놓는다 */
    const all = [],
      hit = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 6 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 7,
      put = (m) => {
        const near = all.filter((o) => Math.abs(o.x - m.x) < (o.w + m.w) / 2 + 6),
          y = m.y;
        const free = [y, ...near.flatMap((o) => [-1, 1].map((d) => o.y + d * ((o.h + m.h) / 2 + 8)))]
          .filter((v) => v >= top + m.h / 2 && v <= bot - m.h / 2 && !near.some((o) => hit(o, { ...m, y: v })))
          .sort((a, b) => Math.abs(a - y) - Math.abs(b - y));
        if (free.length) m.y = free[0];
        all.push(m);
      };
    for (const [l, left] of [
      [L, true],
      [R, false],
    ])
      for (const m of l) {
        m.x = left ? m.w / 2 + 8 : W - m.w / 2 - 8;
        m.y = top + (bot - top) * 0.06 + m.h / 2;
        put(m);
      }
    on.sort((a, b) => a.y - b.y).forEach(put);
    for (const m of all)
      m.b.style.transform = `translate(${Math.round(m.x - m.w / 2)}px,${Math.round(m.y - m.h / 2)}px)`;
  }
  let raf = 0,
    last = 0,
    turn = 0,
    drawn = 0;
  function frame(now) {
    raf = 0;
    if (!run || $("play").hidden) return;
    raf = requestAnimationFrame(frame);
    if (window.SIM_MANUAL) return;
    if (now - drawn < 30) return;
    drawn = now;
    const d = now - last;
    last = now;
    eng.pace(d);
    tick(Math.min(0.25, d / 1000 || 0.016)); // 실제 흐른 시간만큼 진행한다. 0.25초 넘게 멈췄을 때만 끊어 준다
  } // 최대 약 30fps로 발열을 줄인다
  function hold(dt) {
    if (!P || !P.on || P.busy) return;
    P.k = Math.min(1, P.k + (dt * 1000) / P.p.hold);
    P.act.hold(P.k, dt, true);
    P.m.b.style.setProperty("--k", P.k);
    if (P.k >= 1) {
      const q = P;
      q.busy = true;
      q.done();
    }
  }
  function tick(dt, draw = true) {
    if (turn && !busy) eng.yaw += turn * dt * 1.5;
    hold(dt);
    eng.update(dt);
    if (draw) {
      eng.render();
      place();
    }
  }
  const loop = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  let drag = null;
  const gl = $("gl");
  gl.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, m: 0 };
    try {
      gl.setPointerCapture(e.pointerId);
    } catch {}
  };
  gl.onpointermove = (e) => {
    if (!drag || !eng) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.m += Math.abs(dx) + Math.abs(dy);
    if (!busy) {
      eng.yaw += dx * 0.0052;
      eng.pitch = Math.max(-1, Math.min(0.8, eng.pitch + dy * 0.0035));
    }
  };
  gl.onpointerup = (e) => {
    if (drag && drag.m < 9 && !busy && eng) {
      const b = gl.getBoundingClientRect(),
        r = new THREE.Raycaster();
      r.setFromCamera(
        new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
        eng.cam,
      );
      const h = r.intersectObjects(feet)[0];
      if (h) choose(h.object.opt);
    }
    drag = null;
  };
  gl.onpointercancel = () => (drag = null);
  for (const [id, d] of [
    ["tl", 1],
    ["tr", -1],
  ]) {
    const b = $(id);
    b.onpointerdown = () => (turn = d);
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => (turn = 0);
    b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = (e) => {
      if (e.detail === 0 && eng) eng.yaw += d * 0.5;
    };
  }
  $("quit").onclick = setup;
  $("mute").onclick = () => {
    Sound.set(!Sound.on);
    $("snd").checked = Sound.on;
    mute();
  };
  const mute = () => {
    $("mute").textContent = Sound.on ? "소리 끄기" : "소리 켜기";
  };
  new MutationObserver(mute).observe($("play"), { attributes: true });
  mute();

  /* ---- 결과 화면 ---- */
  function finish() {
    Sound.alarm(false);
    Sound.play("end");
    done.add(run.key);
    save();
    clear();
    show("result");
    scrollTo(0, 0);
    const k = run.key,
      M = MODES[run.mode],
      end = S.ENDING[M.ending()],
      first = run.log.filter((l) => !l.tries).length,
      q = S.SITUATION[k];
    $("rT").textContent = end[0];
    $("rS").textContent = end[1];
    $("rN").textContent = `${first}/${run.log.length}`;
    $("rK").textContent = q.name;
    $("rR").textContent = q.rule;
    $("rC").textContent = M.who();
    $("rL").replaceChildren(
      ...run.log.map((l) => {
        const li = el("li", l.tries ? "re" : "");
        li.append(el("span", "", l.title), el("b", "", l.tries ? "다시 선택" : "한 번에"));
        return li;
      }),
    );
    $("rH").replaceChildren(
      ...S.checklist(run.fac, run.floor, k).map((t, i) => {
        const l = el("label"),
          c = el("input");
        c.type = "checkbox";
        c.id = "chk" + i;
        l.append(c, el("span", "", t));
        return l;
      }),
    );
    $("more").replaceChildren(
      ...KEYS.map((key) => {
        const v = S.SITUATION[key],
          b = el("button", done.has(key) ? "seen" : "");
        b.type = "button";
        b.id = "sit-" + key;
        b.append(el("b", "", v.short), el("span", "", done.has(key) ? "체험함" : "해보기"));
        b.onclick = () => start(M.again(key));
        return b;
      }),
    );
    const nd = KEYS.filter((x) => done.has(x)).length;
    $("hC").textContent = S.UI.check;
    $("rX").hidden = M.extra !== "rX";
    $("src").textContent = S.UI.source;
    $("mT").textContent =
      nd === KEYS.length ? "모든 상황을 체험했습니다" : `다른 상황도 해보세요 (${nd}/${KEYS.length})`;
    run = null;
  }
  $("again").onclick = setup;
  addEventListener("visibilitychange", () => {
    last = performance.now();
  });
  window.SIM = {
    pick,
    setMode,
    start,
    tick,
    setup,
    get eng() {
      return eng;
    },
    get run() {
      return run;
    },
    get marks() {
      return marks;
    },
    get busy() {
      return busy;
    },
    get P() {
      return P;
    },
    choose,
  };
  hash();
  setup();
}
