// Collaudo dei film dei servizi: Sofia, i fotogrammi del film, la pagina sotto, le schede in home al passaggio del mouse.
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const OUT = "shots/film";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const log = [];
const AI = { name: "Ferramenta Rossi", sector: "trade", team: "m" };

async function ctxFor(vp, mobile, prefill) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: "no-preference" });
  await ctx.addInitScript((p) => {
    sessionStorage.setItem("intro", "1");
    localStorage.setItem("theme", "light");
    if (p) {
      sessionStorage.setItem("ai-intake", JSON.stringify(p.ai));
      sessionStorage.setItem("film-intake", JSON.stringify(p.web));
    }
  }, prefill ? { ai: AI, web: { name: "Pasticceria Rossi", sector: "food", site: "old", goal: "leads", found: "google" } } : null);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => log.push(`ERR ${e.message.slice(0, 200)}`));
  p.on("console", (m) => m.type() === "error" && log.push(`console ${m.text().slice(0, 200)}`));
  return { ctx, p };
}
const snap = (p, n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: "jpeg", quality: 55 });
async function frames(p, tag, n, every) {
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const w = t0 + i * every - Date.now();
    if (w > 0) await p.waitForTimeout(w);
    await snap(p, `${tag}-f${String(i).padStart(2, "0")}`);
  }
}

// assistenza: Sofia fa le sue domande, poi il film
{
  const { ctx, p } = await ctxFor({ width: 1440, height: 900 }, false, false);
  await p.goto(`${BASE}/it/servizi/assistenza-clienti-ai`, { waitUntil: "networkidle" });
  for (let i = 0; i < 6; i++) {
    await snap(p, `care-i${i}`);
    await p.waitForTimeout(700);
  }
  try {
    const inp = p.locator("input[placeholder]").first();
    await inp.waitFor({ timeout: 15000 });
    await inp.fill(AI.name);
    await snap(p, "care-q1");
    await inp.press("Enter");
    for (const name of ["Commercio e distribuzione", "Da 6 a 20"]) {
      await p.waitForTimeout(1200);
      await snap(p, `care-q-${name.slice(0, 5)}`);
      await p.getByRole("button", { name }).first().click();
    }
  } catch (e) {
    log.push(`intake ${e.message.slice(0, 200)}`);
  }
  await frames(p, "care", 50, 900);
  await ctx.close();
}
// gli altri film, con le risposte già date
for (const [tag, slug] of [["docs", "controllo-documenti"], ["dept", "reparti-ai"], ["sales", "vendite-preventivi"]]) {
  const { ctx, p } = await ctxFor({ width: 1440, height: 900 }, false, true);
  await p.goto(`${BASE}/it/servizi/${slug}`, { waitUntil: "networkidle" });
  await frames(p, tag, 42, 1000);
  await ctx.close();
}
// il film dei siti web, ripristinato
{
  const { ctx, p } = await ctxFor({ width: 1440, height: 900 }, false, true);
  await p.goto(`${BASE}/it/servizi/siti-web`, { waitUntil: "networkidle" });
  await frames(p, "web", 14, 5000);
  await ctx.close();
}
// telefono: un film in verticale e la pagina sotto
for (const [tag, slug] of [["mcare", "assistenza-clienti-ai"], ["mdocs", "controllo-documenti"]]) {
  const { ctx, p } = await ctxFor({ width: 390, height: 844 }, true, true);
  await p.goto(`${BASE}/it/servizi/${slug}`, { waitUntil: "networkidle" });
  await frames(p, tag, 20, 2000);
  await ctx.close();
}
// la pagina sotto il film, scorsa per intero
for (const [tag, vp, mobile] of [["pd", { width: 1440, height: 900 }, false], ["pm", { width: 390, height: 844 }, true]]) {
  const { ctx, p } = await ctxFor(vp, mobile, true);
  await p.goto(`${BASE}/it/servizi/assistenza-clienti-ai`, { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = vp.height; y < H; y += Math.round(vp.height * 0.85)) {
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(1300);
    await snap(p, `${tag}-${String(i++).padStart(2, "0")}`);
  }
  await ctx.close();
}
// home: le schede, e il film al passaggio del mouse
{
  const { ctx, p } = await ctxFor({ width: 1440, height: 900 }, false, true);
  await p.goto(`${BASE}/it`, { waitUntil: "networkidle" });
  const cards = p.locator("[data-card]");
  await cards.first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500);
  await snap(p, "home-cards");
  for (const [n, i] of [["care", 0], ["web", 4]]) {
    await cards.nth(i).scrollIntoViewIfNeeded();
    await cards.nth(i).hover();
    for (let j = 0; j < 5; j++) {
      await p.waitForTimeout(1500);
      await snap(p, `home-${n}-${j}`);
    }
    await p.mouse.move(5, 5);
  }
  await ctx.close();
}
fs.writeFileSync(`${OUT}/log.txt`, log.join("\n"));
await b.close();
