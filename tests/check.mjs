// 데이터 검사(몇 초): 이동 경로가 벽·가구를 뚫지 않는지, 단계마다 정답이 하나인지, 장비 동작이 모두 있는지
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { THEMES } from "./themes.mjs";

const SITE = path.join(path.dirname(fileURLToPath(import.meta.url)), "../site");
const read = (f) => fs.readFileSync(path.join(SITE, f), "utf8");
const w = { console, Math };
w.window = w;
vm.createContext(w);
const html = read("index.html");
// 화면과 같은 순서로 불러온다
for (const f of [...[...html.matchAll(/<script src="(data\/[^"]+)"/g)].map((m) => m[1]), "js/plan.js"]) vm.runInContext(read(f), w, { filename: f });

const bad = [];
for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) if (!fs.existsSync(path.join(SITE, src))) bad.push(`index.html: 없는 파일 ${src}`);
for (const dir of ["data", "js", "js/engine", "js/rigs", "js/scenes"])
  for (const f of fs.readdirSync(path.join(SITE, dir))) if (f.endsWith(".js") && !html.includes(`"${dir}/${f}"`)) bad.push(`index.html에 빠진 파일: ${dir}/${f}`);

const acts = fs.readdirSync(path.join(SITE, "js/rigs")).map((f) => read("js/rigs/" + f)).join("\n");
let steps = 0;
for (const [name, T] of Object.entries(THEMES)) {
  const S = w[T.data];
  if (!w.PLANS[T.plan] || !S) { bad.push(`${name}: 평면 또는 시나리오를 찾을 수 없음`); continue; }
  for (const fac of T.facs) for (const m of w.Plan.check(w.PLANS[T.plan], fac === "unknown" || fac === "first" ? "none" : fac)) bad.push(`${name}/${fac}: ${m}`);
  for (const [v, loc] of Object.entries(T.variants)) for (const fac of T.facs) for (const list of T.build(S, v, fac, loc)) {
    const alt = (T.alt || {})[v], plan = w.PLANS[alt ? alt.plan : T.plan]; // alt: 다른 평면을 쓰는 상황
    let at = alt ? alt.start : T.start;
    const go = (to, where) => { if (!w.Plan.route(plan, fac === "unknown" || fac === "first" ? "none" : fac, at, to)) bad.push(`${name} ${v} ${where}: ${at}에서 ${to}(으)로 갈 수 없음`); };
    for (const s of list) {
      steps++;
      const where = `${v}/${fac}/${s.id}`;
      if (s.node) { go(s.node, where); at = s.node; }
      if (s.proc) { for (const p of s.proc) if (!new RegExp(`\\b${p.act}: \\{`).test(acts)) bad.push(`${name} ${where}: 장비 동작 ${p.act} 없음`); if (!s.end) bad.push(`${name} ${where}: 마무리 설명(end) 없음`); continue; }
      if (s.order) { if (!s.why) bad.push(`${name} ${where}: 설명(why) 없음`); continue; }
      const ok = (s.opts || []).filter((o) => o.ok);
      if (ok.length !== 1) bad.push(`${name} ${where}: 정답이 ${ok.length}개`);
      for (const o of s.opts || []) { if (!o.why) bad.push(`${name} ${where}: 설명 없는 선택지 "${o.t}"`); if (o.go) go(o.go, where); }
      if (ok[0]?.go) at = ok[0].go;
    }
  }
}
const uniq = [...new Set(bad)];
console.log(uniq.length ? `문제 ${uniq.length}개\n` + uniq.join("\n") : `이상 없음 (단계 ${steps}개 확인)`);
process.exit(uniq.length ? 1 : 0);
