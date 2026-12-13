"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Drop } from "@/components/glass/Drop";
import { prefersReducedMotion } from "@/lib/env";
import { scrollToY } from "@/lib/scroll";
import { useTheme } from "@/lib/theme";
import { isLow } from "@/lib/perf";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Grainient = dynamic(() => import("@/components/reactbits/Grainient"), { ssr: false });

/** Invito finale: la domanda enorme, la risposta in corsivo e un tasto che segue il cursore. */
export function FooterCta({ q, a, cta, href }: { q: string; a: string; cta: string; href: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-cl]", {
        yPercent: 105,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 85%" },
      });
      if (!window.matchMedia("(pointer: fine)").matches) return;
      const btn = root.current!.querySelector<HTMLElement>("[data-mag]")!;
      const x = gsap.quickTo(btn, "x", { duration: 0.8, ease: "elastic.out(1, 0.5)" });
      const y = gsap.quickTo(btn, "y", { duration: 0.8, ease: "elastic.out(1, 0.5)" });
      const move = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const near = Math.hypot(dx, dy) < 180;
        x(near ? dx * 0.35 : 0);
        y(near ? dy * 0.35 : 0);
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    },
    { scope: root },
  );
  return (
    <div ref={root} className="text-[clamp(40px,6.6vw,108px)] font-medium leading-[0.98] tracking-[-0.055em] text-ink">
      <p className="overflow-hidden pb-[0.06em]">
        <span data-cl className="block">
          {q}
        </span>
      </p>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
        <p className="overflow-hidden pb-[0.12em]">
          <span data-cl className="block text-ink-3">
            {a}
          </span>
        </p>
        <span data-mag className="mb-[0.3em] inline-block tracking-normal">
          <Drop href={href} accent className="h-16 whitespace-nowrap px-8 text-[17px] font-medium text-ink">
            {cta}
            <span aria-hidden className="text-[20px] leading-none">
              →
            </span>
          </Drop>
        </span>
      </div>
    </div>
  );
}

/**
 * Il nome a tutta larghezza in fondo al sito. Le lettere sono finestre su un gradiente azzurro (Grainient di React Bits)
 * che scorre da solo e si mescola sotto il cursore: sopra c'è un velo nero con il testo bianco in "multiply".
 */
/*
 * Nel tema chiaro le lettere si fondono con "lighten" sul colore della pagina: nessun canale del gradiente
 * deve superare quello del fondo (#f6f6f3), altrimenti attorno al nome compare una fascia più chiara.
 */
const LIGHT_RAMP = ["#061722", "#0b3550", "#1f7fb8", "#4fb6ec", "#bfe0f0"].map((c) => c.replace(/[0-9a-f]{2}$/i, (b) => Math.min(parseInt(b, 16), 0xf0).toString(16).padStart(2, "0")));

export function FooterGiant({ first, last }: { first: string; last: string }) {
  const theme = useTheme();
  const band = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const [on, setOn] = useState(false);
  const [still, setStill] = useState(false);

  // il nome riempie sempre la larghezza
  useEffect(() => {
    const el = text.current!;
    const fit = () => {
      el.style.fontSize = "100px";
      const w = el.scrollWidth;
      el.style.fontSize = `${(100 * band.current!.clientWidth * 0.94) / w}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(band.current!);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    // il gradiente vivo solo su computer: su telefono e sui dispositivi lenti resta il gradiente fermo qui sotto
    setStill(prefersReducedMotion() || isLow() || !window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches);
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "200px" });
    io.observe(band.current!);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // si alza tutto una volta sola: legato allo scorrimento, su telefono la barra degli indirizzi
      // impediva di arrivare alla fine e il nome restava a metà, nascosto
      gsap.from("[data-ch]", {
        yPercent: 100,
        rotate: 6,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.035,
        scrollTrigger: { trigger: band.current, start: "top 92%", once: true },
      });
    },
    { scope: band },
  );

  const chars = (s: string, serif = false) =>
    Array.from(s).map((c, i) => (
      <span key={i} data-ch className={`inline-block ${serif ? "font-normal" : ""}`}>
        {c === " " ? " " : c}
      </span>
    ));

  return (
    <div ref={band} className="relative isolate overflow-hidden" aria-label={`${first} ${last}`} role="img">
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(90% 140% at 50% 110%, ${theme === "light" ? "#4fb6ec" : "#5ec4ff"}, #1f7fb8 45%, #0b2f45 85%)` }}>
        {on && !still && (
          <Grainient colors={theme === "light" ? LIGHT_RAMP : ["#061722", "#0b3550", "#1f7fb8", "#5ec4ff", "#d9f2ff"]} angle={20} speed={0.6} flow={0.7} silk={0.4} grainAmount={0.04} stir={1.4} intro={false} dpr={0.6} />
        )}
      </div>
      <div aria-hidden className="giant-mask pointer-events-none relative flex justify-center">
        <p ref={text} className="whitespace-nowrap py-[0.02em] text-[100px] font-medium leading-[0.86] tracking-[-0.06em]">
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            {chars(first)}
            {" "}
            {chars(last, true)}
          </span>
        </p>
      </div>
    </div>
  );
}

export function ToTop({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => scrollToY(0)} className="group inline-flex items-center gap-2 text-ink-2 transition-colors hover:text-ink">
      {label}
      <span aria-hidden className="inline-block transition-transform duration-500 group-hover:-translate-y-1">
        ↑
      </span>
    </button>
  );
}
