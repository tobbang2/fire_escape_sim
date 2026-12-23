/* 평면 데이터 해석: 길찾기와 벽·문 충돌 검사. 3D 코드에 의존하지 않는다. */
window.Plan = (() => {
  const active = (x, fac) => (!x.when || x.when === fac) && (!x.unless || x.unless !== fac);
  const walls = (p, fac) => p.walls.filter((w) => active(w, fac));
  const openings = (w, fac) => (w.openings || []).filter((o) => active(o, fac));
  const walkable = (o) => !["window", "slidewin", "elevator", "room"].includes(o.type);
  const edges = (p, fac) =>
    p.nav.edges.filter(
      ([a, b, d]) => !(d === "shelter" && fac !== "shelter") && !(d === "partition" && fac !== "partition"),
    );

  function route(p, fac, from, to) {
    const N = p.nav.nodes,
      dist = { [from]: 0 },
      prev = {},
      todo = new Set(Object.keys(N));
    while (todo.size) {
      let u = null;
      for (const k of todo) if (k in dist && (u === null || dist[k] < dist[u])) u = k;
      if (u === null) break;
      todo.delete(u);
      if (u === to) break;
      for (const [a, b, door] of edges(p, fac)) {
        const v = a === u ? b : b === u ? a : null;
        if (!v) continue;
        const d = dist[u] + Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]);
        if (!(v in dist) || d < dist[v]) {
          dist[v] = d;
          prev[v] = [u, door];
        }
      }
    }
    if (!(to in dist)) return null;
    const out = [];
    for (let k = to; k !== from; k = prev[k][0]) out.unshift({ node: k, door: prev[k][1] });
    return out;
  }
  // 이동 경로마다 0.05m 간격으로 벽·가구와의 거리를 검사한다. 문제 목록을 돌려준다(빈 배열이면 정상).
  function check(p, fac, radius = 0.22) {
    const bad = [],
      N = p.nav.nodes;
    for (const [a, b, door] of edges(p, fac)) {
      const A = N[a],
        B = N[b],
        n = Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1]) / 0.05);
      let used = false;
      for (let i = 0; i <= n; i++) {
        const x = A[0] + ((B[0] - A[0]) * i) / n,
          z = A[1] + ((B[1] - A[1]) * i) / n;
        for (const w of walls(p, fac)) {
          const along = w.axis === "x" ? x : z,
            off = Math.abs((w.axis === "x" ? z : x) - w.at);
          if (off > 0.06 + radius || along < w.from - radius || along > w.to + radius) continue;
          const o = openings(w, fac).find((o) => walkable(o) && along >= o.from + radius && along <= o.to - radius);
          if (!o) {
            bad.push(`${a}→${b}: 벽 ${w.id} (${x.toFixed(2)}, ${z.toFixed(2)})`);
            break;
          }
          if (off < 0.06) {
            if (o.id === door) used = true;
            else {
              bad.push(`${a}→${b}: 문 ${o.id} 미표기`);
              break;
            }
          }
        }
        for (const f of p.furniture)
          if (
            !f.flat &&
            x > f.box[0] - radius &&
            x < f.box[2] + radius &&
            z > f.box[1] - radius &&
            z < f.box[3] + radius
          ) {
            bad.push(`${a}→${b}: 가구 ${f.type}`);
            break;
          }
        if (bad.length && bad[bad.length - 1].startsWith(`${a}→${b}`)) break;
      }
      if (door && !used) bad.push(`${a}→${b}: 문 ${door}을 지나지 않음`);
    }
    return bad;
  }
  return { walls, openings, route, check, active };
})();
