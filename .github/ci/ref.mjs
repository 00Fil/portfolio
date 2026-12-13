// Riferimento: registra in fotogrammi l'onboarding con Sofia e il film del servizio siti web (versione precedente).
import { chromium } from "playwright";
import fs from "node:fs";
const BASE = "http://localhost:3000";
const OUT = "shots";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const log = [];
async function run(tag, vp, mobile, theme, frames, every) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: "no-preference" });
  await ctx.addInitScript((t) => { sessionStorage.setItem("intro", "1"); localStorage.setItem("theme", t); }, theme);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => log.push(tag + " ERR " + e.message.slice(0, 160)));
  await p.goto(BASE + "/it/servizi/siti-web-app", { waitUntil: "networkidle" });
  const t0 = Date.now();
  const snap = async (n) => p.screenshot({ path: `${OUT}/${tag}-${String(n).padStart(3, "0")}.jpg`, type: "jpeg", quality: 55 });
  // presentazione di Sofia
  for (let i = 0; i < 16; i++) { await snap("i" + i); await p.waitForTimeout(450); }
  try {
    const inp = p.locator("input[placeholder]").first();
    await inp.waitFor({ timeout: 15000 });
    await snap("q1");
    await inp.fill("Pasticceria Rossi");
    await p.waitForTimeout(400); await snap("q1b");
    await inp.press("Enter");
    for (const name of ["Ristorazione", "Sì, ma è vecchio", "Più clienti", "Google"]) {
      await p.waitForTimeout(1300); await snap("q-" + name.slice(0, 4));
      await p.getByRole("button", { name }).first().click();
    }
    for (let i = 0; i < 6; i++) { await p.waitForTimeout(250); await snap("z" + i); }
  } catch (e) { log.push(tag + " intake " + e.message.slice(0, 200)); }
  log.push(tag + " intake done at " + (Date.now() - t0));
  const f0 = Date.now();
  for (let i = 0; i < frames; i++) {
    const due = f0 + i * every;
    const w = due - Date.now();
    if (w > 0) await p.waitForTimeout(w);
    await snap("f" + String(i).padStart(3, "0"));
  }
  // la pagina sotto il film
  await p.evaluate(() => window.scrollTo(0, innerHeight * 1.2));
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/${tag}-page.jpg`, fullPage: true, type: "jpeg", quality: 50 });
  await ctx.close();
}
await run("d", { width: 1440, height: 900 }, false, "light", 100, 1000);
await run("m", { width: 390, height: 844 }, true, "light", 30, 3000);
// la scheda del servizio in home, con il film dentro al passaggio del mouse
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { sessionStorage.setItem("intro", "1"); localStorage.setItem("theme", "light"); });
  const p = await ctx.newPage();
  await p.goto(BASE + "/it", { waitUntil: "networkidle" });
  const card = p.locator("#approach a").first();
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${OUT}/home-approach.jpg`, type: "jpeg", quality: 60 });
  await card.hover();
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/home-hover-${i}.jpg`, type: "jpeg", quality: 60 }); }
  await ctx.close();
}
fs.writeFileSync(`${OUT}/log.txt`, log.join("\n"));
await b.close();
