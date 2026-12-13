// Collaudo visivo e prestazioni: schermate delle pagine principali e misura dello scorrimento su telefono lento.
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const OUT = "shots";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const report = {};

async function page(vp, theme = "light", mobile = false) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, reducedMotion: "no-preference" });
  await ctx.addInitScript((t) => {
    sessionStorage.setItem("intro", "1");
    localStorage.setItem("theme", t);
  }, theme);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e.message).slice(0, 200)));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
  return { p, ctx, errs };
}

async function full(name, url, vp, theme, mobile) {
  const { p, ctx, errs } = await page(vp, theme, mobile);
  await p.goto(BASE + url, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  // scorre tutta la pagina perche' le entrate si attivino, poi torna su
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 600));
  });
  await p.screenshot({ path: `${OUT}/${name}.jpg`, fullPage: true, type: "jpeg", quality: 70 });
  report[name] = { errors: errs, overflow: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) };
  await ctx.close();
}

await full("home-desktop-light", "/it", { width: 1440, height: 900 }, "light");
await full("home-desktop-dark", "/it", { width: 1440, height: 900 }, "dark");
await full("home-mobile-light", "/it", { width: 390, height: 844 }, "light", true);
await full("service-desktop", "/it/servizi/assistenza-clienti-ai", { width: 1440, height: 900 }, "light");
await full("service-mobile", "/it/servizi/controllo-documenti", { width: 390, height: 844 }, "dark", true);
await full("home-en-mobile", "/en", { width: 390, height: 844 }, "dark", true);

// una scheda dei servizi con il cursore sopra, a meta' della scena
{
  const { p, ctx } = await page({ width: 1440, height: 900 });
  await p.goto(BASE + "/it", { waitUntil: "networkidle" });
  const card = p.locator("[data-card]").first();
  await card.scrollIntoViewIfNeeded();
  await p.waitForTimeout(800);
  await card.hover();
  await p.waitForTimeout(2600);
  await p.screenshot({ path: `${OUT}/card-hover.jpg`, type: "jpeg", quality: 75 });
  // il calcolo del risparmio, dopo aver mosso un cursore
  await p.locator("#roi").scrollIntoViewIfNeeded();
  await p.waitForTimeout(600);
  await p.locator("#roi input[type=range]").first().fill("12");
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/roi.jpg`, type: "jpeg", quality: 75 });
  report.roiYear = await p.locator("#roi dd").first().innerText();
  await ctx.close();
}

// barra in basso su telefono: tocco su una voce, la bolla deve muoversi senza salti
{
  const { p, ctx } = await page({ width: 390, height: 844 }, "dark", true);
  await p.goto(BASE + "/it", { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  const xs = [];
  await p.exposeFunction("__push", (v) => xs.push(v));
  await p.evaluate(() => {
    const bub = document.querySelector("[data-bubble]");
    const loop = () => {
      const m = bub && /translate3d\(([-\d.]+)px/.exec(bub.style.transform);
      if (m) window.__push(Number(m[1]));
      requestAnimationFrame(loop);
    };
    loop();
  });
  const tab = p.locator('a[data-tab][href="#roi"]');
  await tab.tap();
  await p.waitForTimeout(2600);
  const jumps = xs.slice(1).map((v, i) => Math.abs(v - xs[i]));
  report.tabBar = { frames: xs.length, maxStep: Math.max(0, ...jumps).toFixed(1), from: xs[0], to: xs[xs.length - 1], path: xs.filter((_, i) => i % 6 === 0).map((v) => Math.round(v)).join(" ") };
  await p.screenshot({ path: `${OUT}/tabbar-after-tap.jpg`, type: "jpeg", quality: 70 });
  await ctx.close();
}

// prestazioni: telefono con processore rallentato, tre passate per configurazione (il runner condiviso e' rumoroso)
async function measure(rate, low) {
  const { p, ctx } = await page({ width: 390, height: 844 }, "light", true);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  await p.addInitScript((low) => {
    if (low) sessionStorage.setItem("perf", "low");
    window.__lt = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(Math.round(e.duration)))).observe({ type: "longtask", buffered: true });
  }, low);
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 1000 });
  await cdp.send("Profiler.start");
  const t0 = Date.now();
  await p.goto(BASE + "/it", { waitUntil: "load" });
  const load = Date.now() - t0;
  await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => {
    const ft = [];
    let last = performance.now();
    let run = true;
    const loop = (t) => {
      ft.push(t - last);
      last = t;
      if (run) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y < H; y += 40) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 16));
    }
    await new Promise((r) => setTimeout(r, 400));
    run = false;
    ft.sort((a, b) => a - b);
    const q = (x) => +ft[Math.floor(ft.length * x)].toFixed(1);
    return { p50: q(0.5), p90: q(0.9), over50: ft.filter((x) => x > 50).length, canvases: document.querySelectorAll("canvas").length, perf: document.documentElement.dataset.perf || "full" };
  });
  const { profile } = await cdp.send("Profiler.stop");
  const lt = await p.evaluate(() => window.__lt);
  // tempo per script e funzione, per sapere dove va il processore
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const self = new Map();
  profile.samples.forEach((id, i) => {
    const n = byId.get(id);
    const cf = n.callFrame;
    const k = `${(cf.url || "(" + cf.functionName + ")").split("/").pop()} ${cf.functionName}`;
    self.set(k, (self.get(k) || 0) + (profile.timeDeltas[i] || 0));
  });
  const top = [...self].filter(([k]) => !/^\((idle|program|garbage collector)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${Math.round(v / 1000)}ms ${k}`);
  await ctx.close();
  return { load, ...r, longTasks: lt.length, longTotal: lt.reduce((a, b) => a + b, 0), longMax: Math.max(0, ...lt), top };
}
for (const [name, rate, low] of [["mobile-4x", 4, false], ["mobile-6x-low", 6, true]]) {
  const runs = [];
  for (let i = 0; i < 3; i++) runs.push(await measure(rate, low));
  runs.sort((a, b) => a.longTotal - b.longTotal);
  report[name] = { median: runs[1], all: runs.map((r) => ({ p50: r.p50, p90: r.p90, longTotal: r.longTotal })) };
}

fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await b.close();
