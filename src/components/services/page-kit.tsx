"use client";

import { type ReactNode, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Bead } from "@/components/glass/Bead";
import { Script } from "@/components/ui/Script";
import { prefersReducedMotion } from "@/lib/env";
import { isLow } from "@/lib/perf";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* Gli elementi comuni alle pagine dei servizi, sotto il film: titoli centrati con la parola nel corsivo del marchio,
   pannelli di vetro con un diagramma, note brevi sotto. */
export const container = "mx-auto w-full max-w-[1280px] px-5 sm:px-8";
export const h2 = "mx-auto max-w-[18ch] text-balance text-center text-[clamp(36px,5.4vw,80px)] font-medium leading-[1.02] tracking-[-0.05em] text-ink";
export const lede = "mx-auto mt-6 max-w-[56ch] text-balance text-center text-[clamp(17px,1.5vw,20px)] leading-[1.6] text-ink-2";

/** Le sezioni entrano quando arrivano sullo schermo; le tessere 3D stanno ferme, appena ruotate; la linea dei passi si riempie scorrendo. */
export function usePageReveal(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const low = isLow();
      gsap.set("[data-rv]", { autoAlpha: 0, y: 26, ...(low ? {} : { filter: "blur(8px)" }) });
      ScrollTrigger.batch("[data-rv]", { start: "top 102%", once: true, onEnter: (els) => void gsap.to(els, { autoAlpha: 1, y: 0, ...(low ? {} : { filter: "blur(0px)" }), duration: low ? 0.6 : 1.1, stagger: 0.09, ease: "power3.out", overwrite: true, clearProps: "filter" }) });
      gsap.set("[data-tile]", { rotationY: -16, rotationX: 7 });
      if (document.querySelector("[data-steps]")) gsap.fromTo("[data-sfill]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 75%", end: "bottom 60%", scrub: 0.6 } });
    },
    { scope: root },
  );
}

/** Un capitolo: titolo centrato, un diagramma che mostra il concetto e quattro note brevi sotto. */
export function Chapter({ title, lead, diagram, specs }: { n?: number; title: string; lead: string; diagram: ReactNode; specs?: [string, string][] }) {
  return (
    <section className={`${container} pt-24 sm:pt-36`}>
      <h2 data-rv className={h2}>
        <Script text={title} />
      </h2>
      <p data-rv className={lede}>
        {lead}
      </p>
      <Bead as="div" data-rv radius={40} className="relative mt-12 overflow-hidden p-5 sm:mt-14 sm:p-9">
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[60%] bg-[radial-gradient(60%_70%_at_50%_30%,color-mix(in_srgb,#5ec4ff_16%,transparent),transparent)]" />
        <div className="relative">{diagram}</div>
      </Bead>
      {specs && specs.length > 0 && (
      <dl className={`mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 ${specs.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        {specs.map(([t, b]) => (
          <div key={t} data-rv className="border-t border-[var(--hair-strong)] pt-4">
            <dt className="text-[16.5px] font-medium tracking-[-0.02em] text-ink">{t}</dt>
            <dd className="mt-1.5 text-[14.5px] leading-[1.55] text-ink-2">{b}</dd>
          </div>
        ))}
      </dl>
      )}
    </section>
  );
}

