// 같은 와이파이의 휴대폰에서 볼 수 있게 연다: npm run serve
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../site"), PORT = process.env.PORT || 8080;
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".png": "image/png", ".glb": "model/gltf-binary" };
http.createServer((q, r) => {
  const f = path.join(ROOT, path.normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)).replace(/\/$/, "/index.html"));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end("없음");
  r.writeHead(200, { "Content-Type": TYPE[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(f).pipe(r);
}).listen(PORT, () => {
  console.log(`맥에서:     http://localhost:${PORT}`);
  for (const a of Object.values(os.networkInterfaces()).flat()) if (a.family === "IPv4" && !a.internal) console.log(`휴대폰에서: http://${a.address}:${PORT}   (같은 와이파이)`);
  console.log("끝내기: Control + C");
});
