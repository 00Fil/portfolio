import { getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { Drop } from "@/components/glass/Drop";
import { ServiceIcon } from "@/components/services/ServiceIcon";
import { SERVICES, type Service } from "@/content/services";
import type { Locale } from "@/i18n/routing";
import { Demo, type DemoText } from "./Demos";
import { FaqList } from "./Faq";
import { Steps } from "./Steps";
import s from "./offer.module.css";

const H2 = "t-title1 text-ink";
const SEC = "mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-32";

/**
 * Pagina di un servizio, nell'ordine in cui un cliente decide: si riconosce nel problema, capisce come funziona
 * e cosa riceve, vede cosa cambia, sa da dove si parte. Tutto dal server, senza disegni a ogni fotogramma.
 */
export async function ServicePage({ sv, locale }: { sv: Service; locale: Locale }) {
  const t = await getTranslations("detail");
  const to = await getTranslations("offer");
  const d = to.raw("demo") as DemoText;
  const L = (x: Record<Locale, string>) => x[locale];
  const others = SERVICES.filter((x) => x.slug !== sv.slug);

  return (
    <>
      {/* apertura */}
      <section className="px-3 pt-[calc(var(--bar-h)+20px)] sm:px-5">
        <div className={`${s.island} mx-auto max-w-[1400px]`}>
          <div className="grid gap-10 px-6 pb-10 pt-12 sm:px-10 sm:pb-14 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:px-14 lg:py-20">
            <Reveal>
              <p data-reveal className="flex items-center gap-3 text-[15px] text-white/70">
                <ServiceIcon k={sv.key} size={34} className="text-white" />
                {L(sv.label)}
              </p>
              <h1 data-reveal className="mt-6 max-w-[14ch] text-[clamp(2.5rem,1.5rem+4vw,5.25rem)] font-medium leading-[0.98] tracking-[-0.055em] text-balance">
                {L(sv.title)}
              </h1>
              <p data-reveal className="mt-6 max-w-[52ch] text-[16px] leading-[1.6] text-white/75 text-pretty sm:text-[18px]">
                {L(sv.lead)}
              </p>
              <div data-reveal className="mt-8 flex flex-wrap gap-3">
                <Drop href={`#brief-${sv.key}`} accent className="h-12 px-5 font-medium text-white">
                  {t("cta")}
                  <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
                </Drop>
                <Link href="/#roi" className="inline-flex h-12 items-center rounded-full px-5 text-[15px] font-medium text-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)] transition-colors hover:text-white">
                  {t("roi")}
                </Link>
              </div>
            </Reveal>
            <div className={`${s.play} mx-auto w-full max-w-[520px]`} aria-hidden>
              <Demo k={sv.key} d={d} />
            </div>
          </div>
        </div>
      </section>

      {/* il problema, con le parole di chi lo vive */}
      <section className={SEC}>
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <h2 data-reveal data-split className={H2}>
              {t("pains")}
            </h2>
            <ul data-stagger className="grid gap-9 sm:gap-11">
              {sv.pains.map((p, i) => (
                <li key={i} className="max-w-[30ch] text-[clamp(1.375rem,1rem+1.3vw,2.125rem)] font-medium leading-[1.22] tracking-[-0.035em] text-ink text-pretty">
                  {L(p)}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* come funziona */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={`${H2} mb-12 sm:mb-16`}>
            {t("flow")}
          </h2>
          <Steps items={sv.flow.map((f) => ({ title: L(f.title), body: L(f.body) }))} />
        </Reveal>
      </section>

      {/* cosa include */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={H2}>
            {t("includes")}
          </h2>
          <ul data-stagger className="mt-12 grid gap-x-14 gap-y-11 sm:grid-cols-2">
            {sv.includes.map((x, i) => (
              <li key={i}>
                <h3 className="text-[1.3rem] font-medium leading-[1.2] tracking-[-0.03em] text-ink">{L(x.title)}</h3>
                <p className="mt-2.5 max-w-[46ch] text-[1rem] leading-[1.55] text-ink-2 text-pretty">{L(x.body)}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* cosa cambia: oggi e con l'agente, riga per riga */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={H2}>
            {t("shift")}
          </h2>
          <table data-reveal className="mt-12 w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="text-[0.875rem] text-ink-3">
                <th scope="col" className="pb-4 pr-6 font-normal">
                  {t("before")}
                </th>
                <th scope="col" className="pb-4 font-normal">
                  {t("after")}
                </th>
              </tr>
            </thead>
            <tbody>
              {sv.shift.map((x, i) => (
                <tr key={i} className="border-t border-[var(--hair-strong)] align-top">
                  <td className="py-6 pr-6 text-[1rem] leading-[1.45] text-ink-3 sm:text-[1.1rem]">{L(x.before)}</td>
                  <td className="py-6 text-[1.1rem] font-medium leading-[1.35] tracking-[-0.02em] text-ink sm:text-[1.375rem]">{L(x.after)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      {/* integrazioni e pilota */}
      <section className={SEC}>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-stretch lg:gap-8">
          <Reveal>
            <div data-reveal className="flex h-full flex-col justify-center lg:pr-10">
              <h2 className="text-[1.75rem] font-medium tracking-[-0.035em] text-ink">{t("stack")}</h2>
              <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-4">
                {sv.stack.map((x) => (
                  <li key={x.name} className="inline-flex items-center gap-2.5 text-[1rem] text-ink">
                    {x.path && (
                      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden>
                        <path d={x.path} />
                      </svg>
                    )}
                    {x.name}
                  </li>
                ))}
              </ul>
              <p className="mt-7 max-w-[44ch] text-[0.95rem] leading-[1.55] text-ink-3">{t("stackLead")}</p>
            </div>
          </Reveal>
          <Reveal>
            <div data-reveal className="theme-dark flex h-full flex-col rounded-[32px] bg-[#0b0c0f] p-7 text-[#f2f2f0] sm:p-10">
              <h2 className="text-[1rem] text-white/60">{t("pilot")}</h2>
              <p className="mt-3 text-[clamp(2.5rem,1.6rem+3vw,4rem)] font-medium leading-none tracking-[-0.05em]">{L(sv.pilot.weeks)}</p>
              <p className="mt-6 max-w-[48ch] text-[1rem] leading-[1.6] text-white/75 text-pretty">{L(sv.pilot.body)}</p>
              <div className="mt-auto pt-9">
                <Drop href={`#brief-${sv.key}`} accent className="h-12 px-5 font-medium text-white">
                  {t("cta")}
                  <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
                </Drop>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* domande */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={`${H2} mb-10`}>
            {t("faq")}
          </h2>
          <div data-reveal>
            <FaqList items={sv.faq.map((f) => ({ q: L(f.q), a: L(f.a) }))} />
          </div>
        </Reveal>
      </section>

      {/* gli altri servizi */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal className={`${H2} mb-8`}>
            {t("others")}
          </h2>
          <ul data-stagger className="border-b border-[var(--hair-strong)]">
            {others.map((o) => (
              <li key={o.slug} className="border-t border-[var(--hair-strong)]">
                <Link href={`/servizi/${o.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-6 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)_auto] sm:py-7">
                  <span className="text-[clamp(1.375rem,1rem+1.2vw,2rem)] font-medium leading-[1.1] tracking-[-0.04em] text-ink transition-colors duration-300 group-hover:text-[var(--sky)]">{L(o.title)}</span>
                  <span className="col-start-1 row-start-2 max-w-[52ch] text-[0.95rem] leading-[1.5] text-ink-3 sm:col-start-2 sm:row-start-1">{L(o.short)}</span>
                  <ArrowUpRight size={22} strokeWidth={1.6} aria-hidden className="row-span-2 text-ink-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink sm:row-span-1" />
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  );
}
