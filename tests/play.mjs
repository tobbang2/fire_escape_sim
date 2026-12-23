// 실제 브라우저로 끝까지 플레이한다.
//   npm run play                  전체 조합, 오답도 모두 골라 본다 (화면 저장 없음)
//   npm run play -- H4            한 상황만
//   npm run play -- H4 first --shots   단계마다 화면을 저장하고 한 장으로 모은다 → tests/out/sheet.png
//   옵션: --right 정답만 / --big 모은 그림을 크게
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { THEMES } from "./themes.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "out");
const args = process.argv.slice(2), flag = (f) => args.includes("--" + f), words = args.filter((a) => !a.startsWith("--"));
const shots = flag("shots"), wrong = !shots && !flag("right");
const jobs = [];
for (const [mode, T] of Object.entries(THEMES)) for (const [v, loc] of Object.entries(T.variants)) for (const fac of T.facs) {
  const names = [mode, v, fac];
  if (words.every((q) => names.includes(q))) jobs.push({ mode, v, fac, loc });
}
if (!jobs.length) { console.log("맞는 상황이 없습니다. tests/themes.mjs의 이름을 확인하세요."); process.exit(1); }
if (shots && jobs.length > 4) { console.log(`--shots는 4개까지입니다(지금 ${jobs.length}개). 예: npm run play -- D2 hatch --shots`); process.exit(1); }
if (shots) { fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); }

const linux = process.platform === "linux";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: linux ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [] });
const files = [];
let failed = 0;

async function worker() {
  const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
  await page.goto(pathToFileURL(path.join(HERE, "../site/index.html")).href);
  // 실제 시간을 기다리지 않고 프레임을 직접 넘긴다
  await page.evaluate(() => {
    window.SIM_MANUAL = true;
    const hid = (id) => document.getElementById(id).hidden, idle = () => new Promise((r) => setTimeout(r, 0));
    window.settle = async (draw) => {
      for (let i = 0; i < 4000; i++) {
        if (hid("play") || !hid("sheet") || (SIM.P && !SIM.P.busy)) break;
        if (!SIM.busy && SIM.eng && !SIM.eng.anims.length) break;
        if (SIM.run && SIM.eng?.pm) SIM.tick(0.05, false);
        await idle();
      }
      if (!hid("play")) { for (let i = 0; i < 14; i++) SIM.tick(0.04, false); if (draw) SIM.tick(0.03); }
    };
    window.act = async (wrong) => {
      if (SIM.P) {
        const P = SIM.P;
        if (P.p.hold) { P.on = true; for (let i = 0; i < 600 && SIM.P === P; i++) SIM.tick(0.05, false); P.on = false; } else P.tap();
        return;
      }
      const s = SIM.run.steps[SIM.run.i];
      if (s.order) { for (let i = 0; i < s.order.length; i++) document.querySelector(`.ord[data-i="${i}"]`).click(); await new Promise((r) => setTimeout(r, 500)); return; }
      window.tried ??= new Set();
      const o = (wrong && s.opts.find((o) => !o.ok && !tried.has(s.id + o.t))) || s.opts.find((o) => o.ok);
      tried.add(s.id + o.t);
      SIM.choose(o);
    };
  });
  for (let j; (j = jobs.shift()); ) {
    errors.length = 0;
    await page.evaluate(({ mode, v, fac, loc }) => {
      window.tried = new Set();
      SIM.setMode(mode);
      Object.assign(SIM.pick, { fac: fac === "first" ? "none" : fac, loc, floor: fac === "descender" ? "low" : "mid" });
      SIM.start(v, fac === "first");
    }, j);
    await page.waitForFunction(() => SIM.run && (SIM.eng?.anims.length || !SIM.busy) && document.getElementById("title").hidden, null, { timeout: 60000 });
    let n = 0, done = false;
    for (; n < 160 && !done; n++) {
      await page.evaluate((d) => settle(d), shots);
      done = await page.evaluate(() => document.getElementById("play").hidden);
      if (done) break;
      if (shots) { await page.waitForTimeout(280); const f = path.join(OUT, `${j.v}-${j.fac}-${String(n).padStart(2, "0")}.png`); await page.screenshot({ path: f }); files.push(f); }
      if (await page.evaluate(() => !document.getElementById("sheet").hidden)) { await page.evaluate(() => document.getElementById("sB").click()); await page.waitForTimeout(wrong ? 320 : 20); }
      else await page.evaluate((w) => act(w), wrong);
    }
    const title = done ? await page.textContent("#rT") : "끝까지 가지 못함", wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (shots && done) { const f = path.join(OUT, `${j.v}-${j.fac}-end.png`); await page.screenshot({ path: f }); files.push(f); }
    const ok = done && !errors.length && !wide;
    if (!ok) failed++;
    if (!ok || words.length) console.log(`${ok ? "완주" : "실패"} ${j.mode} ${j.v} ${j.fac}: ${title}${wide ? " / 가로로 넘침" : ""}${errors.length ? " / 오류: " + [...new Set(errors)].join(" | ") : ""}`);
  }
  await page.close();
}
const total = jobs.length;
await Promise.all(Array.from({ length: shots ? 1 : 2 }, worker));
if (shots) {
  const w = flag("big") ? 300 : 200, page = await browser.newPage({ viewport: { width: (w + 6) * 6, height: 800 } });
  const f = path.join(OUT, "sheet.html");
  fs.writeFileSync(f, `<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:6px">${files.map((x) => `<img src="${path.basename(x)}" width="${w}">`).join("")}`);
  await page.goto(pathToFileURL(f).href);
  await page.screenshot({ path: path.join(OUT, "sheet.png"), fullPage: true });
  console.log("모은 화면: tests/out/sheet.png");
}
await browser.close();
console.log(failed ? `${total}개 중 ${failed}개 실패` : `${total}개 모두 완주`);
process.exit(failed ? 1 : 0);
