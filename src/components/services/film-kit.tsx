"use client";

import { Fragment, useEffect, useState, type RefObject } from "react";
import { GradientText } from "@/components/ui/GradientText";
import { onIntroLift } from "@/lib/intro";

/* Gli elementi comuni ai film dei servizi: le scritte con le parole chiave nel corsivo del marchio,
   la cornice tra le barre del sito, l'immersione mentre il film gira, il formato verticale del telefono. */

const GT = ["#1f8fd0", "#5ec4ff", "#2f6fe0", "#8fd8ff"];
/** Le parole tra asterischi diventano parole chiave, riempite dal gradiente animato. Con "!" davanti (*!perso*) il gradiente è rosso: una cosa che si perde. */
const GT_RED = ["#d92d20", "#ff6b5e", "#b42318", "#ff8a80"];
const GT_VIOLET = ["#ff00ff", "#ffffff", "#5b00ff", "#ff00c9"];
const GT_GREEN = ["#25D366", "#9af5bd", "#128C7E", "#25D366"];
export function Kw({ text }: { text: string }) {
  const parts = text.split("*");
  // l'apostrofo resta attaccato alla parola evidenziata: «l'intelligenza» non va mai a capo dopo «l'»
  const glue = (p: string, i: number) => (i % 2 === 0 && i + 1 < parts.length ? /\S*['’]$/.exec(p)?.[0] ?? "" : "");
  const word = (p: string, i: number) => {
    const m = /^[.,!?;:]+/.exec(parts[i + 1] ?? "");
    const red = p.startsWith("!");
    const plain = p.startsWith("^");
    const violet = p.startsWith("~");
    const green = p.startsWith("%");
    const full = red || plain || violet || green ? p.slice(1) : p;
    // ogni parola evidenziata è un pezzo a sé: le scritte arrivano sempre parola per parola, anche nel corsivo
    const ws = full.split(" ");
    return (
      <Fragment key={i}>
        {ws.map((x, j) => (
          <Fragment key={j}>
            {j ? " " : ""}
            {one(x + (j === ws.length - 1 && m ? m[0] : ""), j)}
          </Fragment>
        ))}
      </Fragment>
    );
    function one(w: string, j: number) {
    if (plain)
      return (
        <span key={j} data-kw className="inline-block font-semibold" style={{ padding: "0.1em 0.12em", margin: "-0.1em -0.12em" }}>
          <GradientText colors={GT} animationSpeed={8} variant="flow" glow={0.6}>
            {w}
          </GradientText>
        </span>
      );
    return (
      <span key={j} data-kw className="inline-block" style={{ ...(red ? { "--gt-glow-color": "#ff5a52" } : green ? { "--gt-glow-color": "#25D366" } : {}), fontFamily: "var(--font-logo), var(--font-sans)", fontWeight: 400, fontSize: "1.2em", fontSynthesis: "none", letterSpacing: "normal", lineHeight: 1, padding: "0.45em 0.34em 0.5em", margin: "-0.45em -0.34em -0.5em" }}>
        <GradientText colors={red ? GT_RED : violet ? GT_VIOLET : green ? GT_GREEN : GT} animationSpeed={8} variant="flow" glow={violet || green ? 0.8 : 1}>
          {w}
        </GradientText>
      </span>
    );
    }
  };
  return (
    <>
      {parts.map((p, i) => {
        if (i % 2) {
          const g = glue(parts[i - 1], i - 1);
          return g ? (
            <span key={i} className="whitespace-nowrap">
              {g}
              {word(p, i)}
            </span>
          ) : (
            word(p, i)
          );
        }
        const prev = /^[.,!?;:]+/.exec(p);
        const body = i > 0 && prev ? p.slice(prev[0].length) : p;
        const g = glue(p, i);
        return <Fragment key={i}>{g ? body.slice(0, body.length - g.length) : body}</Fragment>;
      })}
    </>
  );
}


/** Ogni scritta sta su una riga sola: il corpo scende quanto serve perché la frase entri nella larghezza del film (il corsivo è più largo). */
export function fitLine(t: string, max: string) {
  const kw = (t.match(/\*[^*]*\*/g) ?? []).join("").replace(/[*!^~%]/g, "").length;
  const plain = t.replace(/\*[^*]*\*/g, "").length;
  const em = plain * 0.54 + kw * 0.66 + 0.4;
  return `min(${max}, calc((100cqw - 64px) / ${em.toFixed(2)}))`;
}
export const CAPS = "pointer-events-none absolute inset-x-0 top-1/2 mx-auto -translate-y-1/2 whitespace-nowrap px-6 text-center font-semibold leading-[1.16] tracking-[-0.045em] [word-spacing:0.16em] cine-fg";
export const CAPL = "pointer-events-none absolute inset-x-0 top-1/2 mx-auto max-w-none whitespace-nowrap -translate-y-1/2 px-6 text-center text-[clamp(30px,6.2cqw,104px)] font-semibold leading-[1.16] tracking-[-0.05em] cine-fg";
export const CAPF = "pointer-events-none absolute inset-x-0 top-1/2 mx-auto max-w-[14ch] -translate-y-1/2 px-6 text-center text-[clamp(38px,7cqw,120px)] font-semibold leading-[1.16] tracking-[-0.05em] cine-fg";
export const CAP = "pointer-events-none absolute inset-x-0 top-[5%] mx-auto max-w-[19ch] px-6 text-center text-[clamp(30px,4.6cqw,76px)] font-semibold leading-[1.06] tracking-[-0.05em] cine-fg md:top-[7%] md:max-w-[24ch]";

/* immersione: mentre il film gira la barra del sito scivola via e la cornice sale; il mouse in alto, un tocco in alto o il tab la riportano subito */
export function useImmersive(active: boolean, embed: boolean) {
  useEffect(() => {
    if (embed) return;
    const h = document.documentElement;
    const on = active && scrollY < 40;
    // la cornice si rimisura anche a barra arrivata: in pausa il riquadro dei comandi sale sopra la barra del sito
    const again = [120, 450, 900].map((d) => window.setTimeout(() => window.dispatchEvent(new Event("resize")), d));
    if (!on) {
      h.removeAttribute("data-film-immersive");
      h.removeAttribute("data-nav-peek");
      window.dispatchEvent(new Event("resize"));
      return () => again.forEach((x) => window.clearTimeout(x));
    }
    h.setAttribute("data-film-immersive", "");
    window.dispatchEvent(new Event("resize"));
    let t = 0;
    const peek = (v: boolean) => {
      window.clearTimeout(t);
      if (v) h.setAttribute("data-nav-peek", "");
      else t = window.setTimeout(() => h.removeAttribute("data-nav-peek"), 650);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (e.clientY < 56) peek(true);
      else if (e.clientY > 150) peek(false);
    };
    const down = (e: PointerEvent) => {
      const edge = e.clientY < 72 || e.clientY > innerHeight - 72;
      if (e.pointerType === "touch" && edge) peek(!h.hasAttribute("data-nav-peek"));
      else if (!edge && e.clientY > 150 && h.hasAttribute("data-nav-peek")) peek(false);
    };
    const fin = (e: FocusEvent) => {
      if ((e.target as HTMLElement).closest?.("[data-site-nav], [data-site-nav-b]")) peek(true);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("focusin", fin);
    return () => {
      window.clearTimeout(t);
      again.forEach((x) => window.clearTimeout(x));
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("focusin", fin);
      h.removeAttribute("data-film-immersive");
      h.removeAttribute("data-nav-peek");
    };
  }, [active, embed]);
}


/* la cornice sta tra la barra in alto e quella in basso, qualunque siano: le misuro */
export function useFrameInsets(root: RefObject<HTMLElement | null>, embed: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || embed) return;
    // le barre del sito sono vetri dentro contenitori fissi: prendo i vetri visibili in alto e quelli larghi in basso
    const measure = () => {
      const W = innerWidth;
      const H = innerHeight;
      let top = 0;
      let bot = H;
      const imm = document.documentElement.hasAttribute("data-film-immersive");
      document.querySelectorAll<HTMLElement>(".drop, .float-glass").forEach((d) => {
        if (el.contains(d)) return;
        if (imm && d.closest("[data-site-nav], [data-site-nav-b]")) return;
        let x: HTMLElement | null = d;
        let fixed = false;
        while (x && x !== document.body) {
          if (getComputedStyle(x).position === "fixed") {
            fixed = true;
            break;
          }
          x = x.parentElement;
        }
        if (!fixed) return;
        const r = d.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > H) return;
        if (d.checkVisibility && !d.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
        if (r.bottom < H * 0.3) top = Math.max(top, r.bottom);
        else if (r.top > H * 0.6 && r.width > W * 0.5) bot = Math.min(bot, r.top);
      });
      const gap = W < 768 ? 8 : 14;
      el.style.setProperty("--ft", `${Math.round(top + gap)}px`);
      el.style.setProperty("--fb", `${Math.round(H - bot + gap)}px`);
    };
    // la barra in alto cambia altezza (intro, banner che si chiude): si rimisura ogni volta, così sopra il video non resta spazio vuoto
    const ts = [400, 1600, 3500, 7000].map((t) => window.setTimeout(measure, t));
    let raf = 0;
    const soon = () => {
      // a pagina scorsa la barra può nascondersi: lì non si tocca la cornice
      if (scrollY > 40) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const off = onIntroLift(() => window.setTimeout(measure, 700));
    const ro = new ResizeObserver(soon);
    document.querySelectorAll("header, nav").forEach((n) => ro.observe(n));
    window.addEventListener("resize", soon);
    return () => {
      ts.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(raf);
      off();
      ro.disconnect();
      window.removeEventListener("resize", soon);
    };
  }, [root, embed]);
}

/** Telefono in verticale: lo decide la forma della sezione, non il dispositivo. */
export function usePort(root: RefObject<HTMLElement | null>) {
  const [port, setPort] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const check = () => setPort(el.offsetWidth < 760 && el.offsetWidth / Math.max(1, el.offsetHeight) < 0.85);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [root]);
  return port;
}
