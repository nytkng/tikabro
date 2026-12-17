#!/usr/bin/env node
// شاشات محلية تاع "/" في 390 px ببيانات حقيقية (tests/fixtures/ui/*.json) بلا انترنت وبلا Supabase.
// Local 390 px screenshot harness for the static home (public/index.html + public/s/*.js).
//  - serves ./public with node:http (no new dependency)
//  - routes *.supabase.co/rest/v1/rpc/<fn> to tests/fixtures/ui/<fn>.json (missing → [])
//  - every other external request: images get a grey placeholder PNG, the rest is aborted
//  - freezes the clock at the fixture capture time (tests/fixtures/ui/meta.json)
// Usage: node scripts/ui-shot.mjs --out <dir> [--scale 2] [--path /] [--lang ar,en,fr] [--width 390]
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");
const FIX = path.join(ROOT, "tests", "fixtures", "ui");

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const OUT = path.resolve(opt("out", "ui-shots"));
const SCALE = Number(opt("scale", "1")) || 1;
const PAGE = opt("path", "/");
const LANGS = opt("lang", "ar,en").split(",").map((s) => s.trim()).filter(Boolean);
const W = Number(opt("width", "390")) || 390, H = 844;
const meta = JSON.parse(fs.readFileSync(path.join(FIX, "meta.json"), "utf8"));
const NOW = new Date(opt("now", meta.capturedAt));

// 1×1 grey PNG (#4A4D52): الصور الخارجية (espncdn, thesportsdb) تتبدل بمربع رمادي باش التخطيط يبقى واقعي
const GREY = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGPw8g0CAAHOAOrl0grKAAAAAElFTkSuQmCC", "base64");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain", ".xml": "application/xml", ".ico": "image/x-icon" };

function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(PUB, p);
    if (!f.startsWith(PUB)) { res.writeHead(403); return res.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); } catch { /* 404 below */ }
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("not found"); }
      res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
      res.end(buf);
    });
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}

function fixture(fn) {
  try { return fs.readFileSync(path.join(FIX, fn.replace(/[^a-z0-9_]/gi, "") + ".json"), "utf8"); } catch { return "[]"; }
}

async function shoot(browser, base, lang) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true,
    locale: lang === "ar" ? "ar-DZ" : lang === "fr" ? "fr-FR" : "en-GB", timezoneId: "Africa/Algiers",
    serviceWorkers: "block", reducedMotion: "reduce",
  });
  // اللغة تجي من الكوكي hadaf_lang (today.js pickLang / board.js)
  await ctx.addCookies([{ name: "hadaf_lang", value: lang, url: base }]);
  await ctx.clock.install({ time: NOW });
  const errors = [], rpcs = [];
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.origin === base) return route.continue();
    const m = u.hostname.endsWith(".supabase.co") && u.pathname.match(/^\/rest\/v1\/rpc\/([a-z0-9_]+)/i);
    if (m) { rpcs.push(m[1]); return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: fixture(m[1]) }); }
    if (route.request().resourceType() === "image") return route.fulfill({ status: 200, contentType: "image/png", body: GREY });
    return route.abort();
  });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + PAGE, { waitUntil: "load" });
  // نستناو الكروت (بلا الهيكل الرمادي .sk) ولا 6 ثواني
  await page.waitForFunction(() => !document.querySelector("#sb .sk") && document.querySelectorAll("a[href*='/m/'], a[href^='/match/']").length > 3, null, { timeout: 6000 }).catch(() => {});
  await ctx.clock.runFor(1500).catch(() => {});
  await page.waitForTimeout(300);
  const tag = lang + (SCALE !== 1 ? "@" + SCALE + "x" : "");
  const files = [];
  const full = path.join(OUT, `home-${tag}-full.png`);
  await page.screenshot({ path: full, fullPage: true }); files.push(full);
  const fold = path.join(OUT, `home-${tag}-fold.png`);
  await page.screenshot({ path: fold }); files.push(fold);
  // أول ~3 شاشات: الصفحة الكاملة طويلة بزاف (120 ماتش) باش تتقرا في صورة وحدة
  const top = path.join(OUT, `home-${tag}-top.png`);
  const ph = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: top, fullPage: true, clip: { x: 0, y: 0, width: W, height: Math.min(ph, H * 3) } }); files.push(top);
  const sb = page.locator("#sb");
  if (await sb.count() && await sb.isVisible()) {
    // اللوحة "صاب / غلط" وحدها (3 صفوف، كيما يشوفها الزائر قبل "شوف الكل")
    const f = path.join(OUT, `scoreboard-${tag}.png`);
    // الهيدر اللاصق والزر العايم يغطيو اللوحة في صورة العنصر: نخبّيوهم غير لهاد الصورة (ماشي العمود اللاصق اللي فيه اللوحة في الكمبيوتر)
    await page.evaluate(() => { for (const e of document.querySelectorAll("body *")) { const p = getComputedStyle(e).position; if ((p === "fixed" || p === "sticky") && !e.contains(document.getElementById("sb"))) e.setAttribute("data-shot-hidden", e.style.visibility || "-"), e.style.visibility = "hidden"; } });
    await sb.screenshot({ path: f }); files.push(f);
    await page.evaluate(() => { for (const e of document.querySelectorAll("[data-shot-hidden]")) { const v = e.getAttribute("data-shot-hidden"); e.style.visibility = v === "-" ? "" : v; e.removeAttribute("data-shot-hidden"); } });
  }
  const info = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight,
    lang: document.documentElement.lang, dir: document.documentElement.dir,
    links: document.querySelectorAll("a[href*='/m/'], a[href^='/match/']").length,
    errorState: !!document.querySelector(".err, [data-state='error']"),
  }));
  await ctx.close();
  return { lang, ...info, rpcs: [...new Set(rpcs)], errors, files };
}

const srv = await serve();
const base = "http://127.0.0.1:" + srv.address().port;
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
let bad = false;
try {
  for (const lang of LANGS) {
    const r = await shoot(browser, base, lang);
    const ok = r.scrollWidth === W;
    if (!ok || r.errors.length || r.links < 3) bad = true;
    console.log(`[${r.lang}/${r.dir}] scrollWidth=${r.scrollWidth}${ok ? "" : " (expected " + W + ")"} height=${r.height} match-links=${r.links} rpc=${r.rpcs.join(",") || "none"}`);
    for (const e of r.errors) console.log("  console error: " + e);
    for (const f of r.files) console.log("  " + f);
  }
} finally {
  await browser.close();
  srv.close();
}
process.exitCode = bad ? 1 : 0;
