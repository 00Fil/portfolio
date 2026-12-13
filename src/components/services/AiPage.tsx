"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, FlaskConical, Gauge, History, KeyRound, Layers, Plus, Rocket, ShieldCheck, UserCheck, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Bead } from "@/components/glass/Bead";
import { Drop } from "@/components/glass/Drop";
import { Tile3D } from "@/components/ui/Tile3D";
import { Script } from "@/components/ui/Script";
import { ServiceIcon } from "@/components/services/ServiceIcon";
import type { Locale } from "@/i18n/routing";
import type { Service } from "@/content/services";
import { getAiPage } from "@/content/aipage";
import { getAiFilm, type AiKey } from "@/content/aifilm";
import { Chapter, container, h2, lede, usePageReveal } from "./page-kit";
import { FlowDiagram, LinksDiagram, PAIN_ICONS, ShiftDiagram, WhatDiagram } from "./AiDiagrams";

type Step = { n: string; t: string; b: string };
type Pledge = { t: string; b: string };
type Other = { slug: string; key: Service["key"]; title: string; short: string };

const FACT_ICONS = [Gauge, Layers, UserCheck];
const STEP_ICONS = [CalendarCheck, FlaskConical, Rocket];
const PROMISE_ICONS = [ShieldCheck, UserCheck, History, KeyRound];

/** La pagina di un servizio AI, sotto il film: lo stesso racconto della pagina dei siti web, capitolo per capitolo. */
export function AiPage({ sv, locale, steps, trust, cta, stackLead, others }: { sv: Service; locale: Locale; steps: Step[]; trust: Pledge[]; cta: string; stackLead: string; others: Other[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);
  usePageReveal(root);
  const k = sv.key as AiKey;
  const L = (x: Record<Locale, string>) => x[locale];
  const P = getAiPage(locale);
  const p = P[k];
  // i diagrammi mostrano un esempio: lo stesso del film, senza nome personale
  const f = useMemo(() => getAiFilm(locale, null), [locale]);
  const brief = `#brief-${sv.key}`;

  return (
    <div ref={root} className="pb-8">
      {/* offerta */}
      <section className={`${container} pt-24 text-center sm:pt-36`}>
        <h2 data-rv className="mx-auto max-w-[13ch] text-balance text-[clamp(46px,8.4vw,132px)] font-medium leading-[0.98] tracking-[-0.06em] text-ink">
          <Script text={p.hero} />
        </h2>
        <p data-rv className="mx-auto mt-8 max-w-[58ch] text-balance text-[clamp(17px,1.6vw,21px)] leading-[1.6] text-ink-2">
          {L(sv.lead)}
        </p>
        <div data-rv className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
          <Drop href={brief} accent className="h-[56px] px-8 text-[17px] font-medium text-ink">
            {cta}
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
          </Drop>
          <a href="#how" className="group inline-flex h-[56px] items-center gap-2 text-[16px] font-medium text-ink-2 transition-colors hover:text-ink">
            {P.more}
            <ArrowRight size={17} strokeWidth={1.8} className="rotate-90 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
          </a>
        </div>
        <ul className="mt-16 grid gap-4 text-left sm:mt-20 md:grid-cols-3">
          {p.facts.map(([v, l], i) => (
            <Bead as="li" key={v} data-rv radius={36} className="flex flex-col gap-5 p-6 sm:p-7">
              <Tile3D Icon={FACT_ICONS[i]} size={28} className="block h-[62px] w-[62px] shrink-0" />
              <span className="leading-tight">
                <span className="block text-[clamp(26px,2.6vw,36px)] font-medium tracking-[-0.045em] text-ink">{v}</span>
                <span className="mt-2 block text-[15.5px] leading-[1.5] text-ink-2">{l}</span>
              </span>
            </Bead>
          ))}
        </ul>
      </section>

      {/* il problema, con le parole di chi lo vive */}
      <section className={`${container} pt-28 sm:pt-44`}>
        <h2 data-rv className={`${h2} mb-12 sm:mb-16`}>
          <Script text={p.pains} />
        </h2>
        <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
          {sv.pains.map((x, i) => (
            <Bead as="li" key={i} data-rv radius={32} className="flex flex-col gap-5 p-6">
              <Tile3D Icon={PAIN_ICONS[i % PAIN_ICONS.length]} size={26} className="block h-[58px] w-[58px] shrink-0" />
              <span className="text-[clamp(18px,1.5vw,21px)] font-medium leading-[1.35] tracking-[-0.02em] text-ink">{L(x)}</span>
            </Bead>
          ))}
        </ul>
      </section>

      {/* il film, spiegato: un capitolo per ogni cosa mostrata */}
      <div id="how" className="scroll-mt-10">
        <Chapter title={p.how[0]} lead={p.how[1]} diagram={<FlowDiagram k={k} steps={sv.flow.map((x) => L(x.title))} />} specs={sv.flow.map((x) => [L(x.title), L(x.body)])} />
      </div>
      <Chapter title={p.what[0]} lead={p.what[1]} diagram={<WhatDiagram k={k} f={f} />} specs={sv.includes.map((x) => [L(x.title), L(x.body)])} />
      <Chapter title={p.change[0]} lead={p.change[1]} diagram={<ShiftDiagram rows={sv.shift.map((x) => [L(x.before), L(x.after)])} before={P.before} after={P.after} />} />
      <Chapter title={p.links[0]} lead={p.links[1]} diagram={<LinksDiagram stack={sv.stack} more={stackLead} />} />

      {/* passi */}
      <section className={`${container} pt-28 sm:pt-44`}>
        <header className="mb-12 sm:mb-16">
          <h2 data-rv className={h2}>
            <Script text={P.steps[0]} />
          </h2>
          <p data-rv className={lede}>
            {P.steps[1]}
          </p>
        </header>
        <div data-steps className="relative">
          <span aria-hidden className="absolute left-[12%] right-[12%] top-[34px] hidden h-[3px] rounded-full bg-[var(--hover)] lg:block">
            <span data-sfill className="absolute inset-0 origin-left rounded-full" style={{ background: "linear-gradient(90deg,#5ec4ff,#2f6fe0)" }} />
          </span>
          <ol className="grid gap-4 md:grid-cols-3 lg:gap-5">
            {steps.map((s, i) => (
              <li key={s.n} data-rv className="relative flex flex-col items-start gap-5 lg:items-center lg:text-center">
                <Tile3D Icon={STEP_ICONS[i % STEP_ICONS.length]} size={30} className="relative block h-[68px] w-[68px]" />
                <Bead as="div" radius={30} className="w-full p-5">
                  <h3 className="text-[20px] font-medium leading-[1.2] tracking-[-0.03em] text-ink">{s.n}</h3>
                  <p className="mt-1 text-[14.5px] text-ink-3">{i === 1 ? L(sv.pilot.weeks) : s.t}</p>
                  <p className="mt-2.5 text-[15px] leading-[1.55] text-ink-2">{i === 1 ? L(sv.pilot.body) : s.b}</p>
                </Bead>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* invito a metà pagina */}
      <section className={`${container} pt-28 sm:pt-44`}>
        <Bead as="div" radius={48} className="flex flex-col items-center gap-8 p-8 text-center sm:p-14">
          <h2 data-rv className="max-w-[18ch] text-balance text-[clamp(32px,4.6vw,72px)] font-medium leading-[1.02] tracking-[-0.055em] text-ink">
            <Script text={P.cta[0]} />
          </h2>
          <p data-rv className="max-w-[46ch] text-balance text-[18px] leading-[1.55] text-ink-2">
            {P.cta[1]}
          </p>
          <div data-rv className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <Drop href={brief} accent className="h-[56px] px-8 text-[17px] font-medium text-ink">
              {cta}
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
            </Drop>
            <Link href="/#roi" className="group inline-flex h-[56px] items-center gap-2 text-[16px] font-medium text-ink-2 transition-colors hover:text-ink">
              {P.roi}
              <ArrowRight size={17} strokeWidth={1.8} className="transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </Bead>
      </section>

      {/* garanzie */}
      <section className={`${container} pt-28 sm:pt-44`}>
        <h2 data-rv className={`${h2} mb-12 sm:mb-16`}>
          <Script text={P.promise} />
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {trust.map((y, i) => (
            <Bead as="li" key={y.t} data-rv radius={32} className="flex items-center gap-5 p-4 pr-6 sm:p-5 sm:pr-8">
              <Tile3D Icon={PROMISE_ICONS[i % PROMISE_ICONS.length]} size={26} className="block h-[58px] w-[58px] shrink-0" />
              <span className="leading-[1.4]">
                <span className="block text-[clamp(16px,1.35vw,19px)] font-medium tracking-[-0.015em] text-ink">{y.t}</span>
                <span className="mt-0.5 block text-[15px] text-ink-2">{y.b}</span>
              </span>
            </Bead>
          ))}
        </ul>
        <div data-rv className="mt-10">
          <p className="text-[15px] font-medium text-ink-2">{P.no.title}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {P.no.items.map((n) => (
              <li key={n} className="flex items-start gap-3 text-[16px] leading-[1.5] text-ink-2">
                <X size={17} strokeWidth={1.8} className="mt-[3px] shrink-0 text-ink-3" aria-hidden />
                {n}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* domande */}
      <section className={`${container} pt-28 sm:pt-44`}>
        <div className="mx-auto max-w-[860px]">
          <h2 data-rv className={`${h2} mb-12 sm:mb-16`}>
            <Script text={P.faq} />
          </h2>
          <ul className="grid gap-3">
            {sv.faq.map((it, i) => {
              const on = open === i;
              return (
                <Bead as="li" key={i} data-rv radius={28} className="overflow-hidden">
                  <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="flex w-full items-center justify-between gap-5 px-5 py-4 text-left sm:px-6 sm:py-5">
                    <span className="text-[clamp(16px,1.4vw,19px)] font-medium leading-[1.3] tracking-[-0.02em] text-ink">{L(it.q)}</span>
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--hover)] text-ink transition-transform duration-500 ease-[var(--ease-out)] ${on ? "rotate-45" : ""}`}>
                      <Plus size={17} strokeWidth={1.8} aria-hidden />
                    </span>
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out)] ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-[58ch] px-5 pb-6 text-[16px] leading-[1.65] text-ink-2 sm:px-6">{L(it.a)}</p>
                    </div>
                  </div>
                </Bead>
              );
            })}
          </ul>
        </div>
      </section>

      {/* gli altri servizi */}
      <section className={`${container} pt-28 sm:pt-44`}>
        <h2 data-rv className={`${h2} mb-12 sm:mb-16`}>
          <Script text={P.others} />
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((o) => (
            <li key={o.slug} data-rv>
              <Link href={`/servizi/${o.slug}`} className="group block h-full">
                <Bead as="span" radius={30} className="flex h-full flex-col gap-4 p-5">
                  <span className="flex items-center justify-between">
                    <ServiceIcon k={o.key} size={46} />
                    <ArrowUpRight size={20} strokeWidth={1.7} className="text-ink-3 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
                  </span>
                  <span className="text-[19px] font-medium leading-[1.2] tracking-[-0.03em] text-ink">{o.title}</span>
                  <span className="text-[14.5px] leading-[1.5] text-ink-2">{o.short}</span>
                </Bead>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
