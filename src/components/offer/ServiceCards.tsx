"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Bead } from "@/components/glass/Bead";
import { isLow } from "@/lib/perf";
import type { ServiceKey } from "@/content/services";
import type { AiKey } from "@/content/aifilm";

// il film del servizio si scarica solo al primo passaggio del mouse, mai su telefono
const AiCinema = dynamic(() => import("@/components/services/AiCinema").then((m) => m.AiCinema), { ssr: false });
const WebCinema = dynamic(() => import("@/components/services/WebCinema").then((m) => m.WebCinema), { ssr: false });

export type Card = { slug: string; key: ServiceKey; label: string; title: string; short: string };

/** Ingombro sulla griglia a quattro colonne: assistenza, vendite e siti grandi; documenti e back office larghi. */
const SPAN: Record<ServiceKey, string> = { care: "lg:col-span-2 lg:row-span-2", docs: "lg:col-span-2", dept: "lg:col-span-2", sales: "lg:col-span-2 lg:row-span-2", web: "lg:col-span-2 lg:row-span-2" };

function One({ c, open }: { c: Card; open: string }) {
  const [hover, setHover] = useState(false);
  // il film si monta al primo passaggio e poi resta: si ferma e riparte con il cursore
  const [seen, setSeen] = useState(false);
  const can = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches && !isLow();
  return (
    <Link
      href={`/servizi/${c.slug}`}
      data-card
      aria-label={`${c.title}: ${open}`}
      onPointerEnter={() => {
        if (!can()) return;
        setHover(true);
        setSeen(true);
      }}
      onPointerLeave={() => setHover(false)}
      className={`group theme-dark relative block h-[440px] overflow-hidden rounded-[30px] bg-[#071827] shadow-[inset_0_0_0_1px_rgba(255,255,255,.07)] sm:h-[400px] lg:h-full ${SPAN[c.key]}`}
    >
      <span aria-hidden className={`svc-bg svc-bg-${c.key} absolute inset-0`} />
      {seen && (
        <div className="svc-vis theme-page absolute inset-0 overflow-hidden">
          {c.key === "web" ? <WebCinema title={c.title} embed play={hover} /> : <AiCinema k={c.key as AiKey} title={c.title} embed play={hover} />}
        </div>
      )}
      <div className="svc-rest pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <span className="flex items-center gap-2.5 font-mono text-[11.5px] uppercase tracking-[0.16em] text-white/75">
          <span className="h-px w-6 bg-white/40" />
          {c.label}
          <span className="h-px w-6 bg-white/40" />
        </span>
        <h3 className="mt-4 max-w-[16ch] text-[clamp(28px,2.9vw,44px)] font-medium leading-[1.02] tracking-[-0.045em] text-white">{c.title}</h3>
        <p className="mt-4 max-w-[38ch] text-[14px] leading-[1.5] text-white/70">{c.short}</p>
        <Bead tint="rgba(255,255,255,.14)" className="svc-arrow mt-7 flex h-11 w-11 items-center justify-center text-white" aria-hidden>
          <ArrowUpRight size={18} strokeWidth={1.8} />
        </Bead>
      </div>
    </Link>
  );
}

/** Le schede dei servizi: a riposo il titolo su un fondo a grana; al passaggio del mouse, il film del servizio a tutta scheda. */
export function ServiceCards({ cards, open }: { cards: Card[]; open: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:auto-rows-[360px] lg:gap-[22px]">
      {cards.map((c) => (
        <One key={c.slug} c={c} open={open} />
      ))}
    </div>
  );
}
