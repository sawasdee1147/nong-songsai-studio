#!/usr/bin/env node
// เรนเดอร์ฉาก 3D เป็น mp4: headless Chrome (WebGL/SwiftShader) → PNG ทีละเฟรม → ffmpeg
// ใช้: node tools/story3d/render.mjs --scene demo-chase --out episodes/_demo-3d/demo-3d.mp4 [--fps 30] [--w 1080 --h 1920] [--frames "0,1.5,3"  (ภาพนิ่ง)] [--sheet path.png]
//      ช็อตจาก story.json:  --spec <EP>/video/3d/sc3.json --out <EP>/video/assets/3d/sc3.mp4   (make.sh เรียกให้เอง ไม่มีเสียง)
//      แผ่นท่า 3D ทั้งหมด:   --poses episodes/_demo-3d-hybrid/poses.png
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
const args = Object.fromEntries(process.argv.slice(2).join(" ").split("--").filter(Boolean).map((s) => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(" ") || "1"]; }));
const scene = args.scene || "demo-chase", fps = +(args.fps || 30), W = +(args.w || 1080), H = +(args.h || 1920);
const out = path.resolve(args.out || `episodes/_demo-3d/${scene}.mp4`);
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const PUP = process.env.PUPPETEER_CORE || "/opt/node22/lib/node_modules/hyperframes/node_modules/puppeteer-core";
const puppeteer = createRequire(import.meta.url)(PUP);

const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let p = path.join(HERE, u);
  if (u === "/kid.js") p = path.join(ROOT, "character/kid.js");               // สีหน้าชุดเดียวกับ 2.5D
  else if (u === "/spec.json" && args.spec) p = path.resolve(args.spec);
  else if (u.startsWith("/fonts/")) p = path.join(ROOT, "assets", u);
  else if (!p.startsWith(HERE)) p = "";
  if (!p || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(res);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const q = args.poses ? "poses=1" : args.spec ? "spec=/spec.json" : `scene=${scene}`;
const url = `http://127.0.0.1:${server.address().port}/index.html?${q}&w=${W}&h=${H}`;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", `--window-size=${W},${H}`] });
const page = await browser.newPage();
page.on("console", (m) => console.log("[page]", m.text()));
page.on("pageerror", (e) => { console.error("[pageerror]", e.message); process.exitCode = 1; });
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "load" });
await page.waitForFunction("window.READY === true", { timeout: 600000 });
const dur = await page.evaluate("window.DURATION");
const shot = async (t) => { await page.evaluate((t) => window.renderAt(t), t); return page.screenshot({ type: "png", clip: { x: 0, y: 0, width: W, height: H } }); };

const t0 = Date.now();
if (args.poses) { // แผ่นท่า: poses.js วาดตารางเป็นหน้า HTML แล้วถ่ายทั้งหน้า
  const sz = await page.evaluate("[document.body.scrollWidth, document.body.scrollHeight]");
  await page.setViewport({ width: sz[0], height: sz[1], deviceScaleFactor: 1 });
  await page.evaluate("document.fonts.ready");
  fs.mkdirSync(path.dirname(path.resolve(args.poses)), { recursive: true });
  await page.screenshot({ path: path.resolve(args.poses), fullPage: true });
  console.log(`poses -> ${args.poses} (${sz.join("x")}) ${((Date.now() - t0) / 1000).toFixed(1)}s`);
} else if (args.frames) { // ภาพนิ่งสำหรับตรวจ
  const dir = path.resolve(args.framesDir || path.join(path.dirname(out), "frames")); fs.mkdirSync(dir, { recursive: true });
  const ts = args.frames.split(",").map(Number); const files = [];
  for (const t of ts) { const f = path.join(dir, `t${t.toFixed(2).padStart(5, "0")}.png`); fs.writeFileSync(f, await shot(t)); files.push(f); }
  if (args.sheet) await new Promise((ok, no) => { // contact sheet 3 คอลัมน์
    const n = files.length, cols = 3, rows = Math.ceil(n / cols);
    const inputs = files.flatMap((f) => ["-i", f]);
    const fc = files.map((_, i) => `[${i}:v]scale=360:-1,drawtext=text='t=${ts[i].toFixed(1)}s':x=10:y=10:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(";")
      + ";" + files.map((_, i) => `[v${i}]`).join("") + `xstack=inputs=${n}:layout=` + files.map((_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`).join("|") + `:fill=black[o]`;
    const p = spawn("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", fc, "-map", "[o]", "-frames:v", "1", path.resolve(args.sheet)], { stdio: "inherit" });
    p.on("exit", (c) => (c ? no(new Error("ffmpeg sheet " + c)) : ok()));
  });
  console.log("frames:", files.length, "->", dir, args.sheet ? "sheet: " + args.sheet : "");
} else {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const n = Math.round(dur * fps);
  const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-shortest",
    "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < n; i++) {
    const buf = await shot(i / fps);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 30 === 0) process.stdout.write(`frame ${i}/${n} (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on("exit", r));
  console.log(`done ${n} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${out}`);
}
await browser.close(); server.close();
