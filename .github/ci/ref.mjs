// Riferimento: la pagina del servizio siti web sotto il film, scorsa per intero (versione precedente).
import { chromium } from "playwright";
import fs from "node:fs";
const BASE = "http://localhost:3000";
const OUT = "shots";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
for (const [tag, vp, mobile] of [["pd", { width: 1440, height: 900 }, false], ["pm", { width: 390, height: 844 }, true]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(() => { sessionStorage.setItem("intro", "1"); localStorage.setItem("theme", "light"); sessionStorage.setItem("film-intake", JSON.stringify({ name: "Pasticceria Rossi", sector: "food", site: "old", goal: "leads", found: "google" })); });
  const p = await ctx.newPage();
  await p.goto(BASE + "/it/servizi/siti-web-app", { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; y < H; y += Math.round(vp.height * 0.85)) {
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(1600);
    await p.screenshot({ path: `${OUT}/${tag}-${String(i++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 55 });
  }
  await ctx.close();
}
await b.close();
