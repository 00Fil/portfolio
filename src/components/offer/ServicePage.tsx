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
        <div className={`${s.island} ${s[sv.key]} mx-auto max-w-[1400px]`}>
          <div className="grid gap-10 px-6 pb-10 pt-12 sm:px-10 sm:pb-14 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:px-14 lg:py-20">
            <Reveal>
              <p data-reveal className={s.kicker}>
                <ServiceIcon k={sv.key} size={34} className="text-white" />
                {L(sv.label)}
              </p>
              <h1 data-reveal className="mt-6 max-w-[14ch] text-[clamp(40px,6vw,84px)] font-medium leading-[0.98] tracking-[-0.055em]">
                {L(sv.title)}
              </h1>
              <p data-reveal className="mt-6 max-w-[52ch] text-[16px] leading-[1.6] text-white/75 sm:text-[18px]">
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
            <div className={`${s.live} mx-auto w-full max-w-[520px]`} aria-hidden>
              <Demo k={sv.key} d={d} />
            </div>
          </div>
        </div>
      </section>

      {/* il problema */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={H2}>
            {t("pains")}
          </h2>
          <ul data-stagger className="mt-10 grid gap-4 md:grid-cols-3">
            {sv.pains.map((p, i) => (
              <li key={i} className="rounded-[26px] bg-[var(--bg-surface)] p-6 shadow-[inset_0_0_0_1px_var(--hair)]">
                <span className="t-label t-fig text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-5 text-[19px] leading-[1.4] tracking-[-0.02em] text-ink">{L(p)}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* come funziona */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={H2}>
            {t("flow")}
          </h2>
          <ol data-stagger className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {sv.flow.map((f, i) => (
              <li key={i} className="border-t border-[var(--hair-strong)] pt-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--sky)] font-mono text-[13px] text-[#0b1a22]">{i + 1}</span>
                <h3 className="mt-5 text-[21px] font-medium tracking-[-0.03em] text-ink">{L(f.title)}</h3>
                <p className="mt-2 text-[15.5px] leading-[1.55] text-ink-2">{L(f.body)}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* cosa include */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={H2}>
            {t("includes")}
          </h2>
          <ul data-stagger className="mt-10 grid gap-4 sm:grid-cols-2">
            {sv.includes.map((x, i) => (
              <li key={i} className="rounded-[26px] p-6 shadow-[inset_0_0_0_1px_var(--hair)] sm:p-7">
                <h3 className="text-[20px] font-medium tracking-[-0.025em] text-ink">{L(x.title)}</h3>
                <p className="mt-2 text-[15.5px] leading-[1.55] text-ink-2">{L(x.body)}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* cosa cambia */}
      <section className={SEC}>
        <Reveal>
          <h2 data-reveal data-split className={H2}>
            {t("shift")}
          </h2>
          <div data-reveal className="mt-10 overflow-hidden rounded-[28px] shadow-[inset_0_0_0_1px_var(--hair)]">
            <div className="grid grid-cols-2 bg-[var(--chip)] text-[13px] text-ink-3">
              <p className="px-5 py-3 sm:px-7">{t("before")}</p>
              <p className="px-5 py-3 sm:px-7">{t("after")}</p>
            </div>
            <ul className="divide-y divide-[var(--hair)]">
              {sv.shift.map((x, i) => (
                <li key={i} className="grid grid-cols-2">
                  <p className="px-5 py-5 text-[15.5px] leading-[1.45] text-ink-3 sm:px-7">{L(x.before)}</p>
                  <p className="flex gap-2.5 px-5 py-5 text-[15.5px] font-medium leading-[1.45] text-ink sm:px-7">
                    <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-[var(--sky)]" aria-hidden />
                    {L(x.after)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* integrazioni e pilota */}
      <section className={SEC}>
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal>
            <div data-reveal className="h-full rounded-[28px] p-6 shadow-[inset_0_0_0_1px_var(--hair)] sm:p-8">
              <h2 className="text-[26px] font-medium tracking-[-0.035em] text-ink">{t("stack")}</h2>
              <p className="mt-2 text-[15px] leading-[1.55] text-ink-2">{t("stackLead")}</p>
              <ul className="mt-7 flex flex-wrap gap-2">
                {sv.stack.map((x) => (
                  <li key={x.name} className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--chip)] px-4 text-[14px] text-ink-2 shadow-[inset_0_0_0_1px_var(--hair)]">
                    {x.path && (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current text-ink" aria-hidden>
                        <path d={x.path} />
                      </svg>
                    )}
                    {x.name}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal>
            <div data-reveal className="theme-dark relative flex h-full flex-col overflow-hidden rounded-[28px] bg-[#0b1a22] p-6 text-[#f2f2f0] sm:p-8">
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_70%_at_100%_0%,rgba(94,196,255,.3),transparent_70%)]" />
              <p className="relative flex items-center justify-between gap-4">
                <span className="text-[26px] font-medium tracking-[-0.035em]">{t("pilot")}</span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[13px] text-white/80">{L(sv.pilot.weeks)}</span>
              </p>
              <p className="relative mt-3 text-[15.5px] leading-[1.6] text-white/75">{L(sv.pilot.body)}</p>
              <div className="relative mt-auto pt-8">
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
          <h2 data-reveal className="t-label text-ink-3">
            {t("others")}
          </h2>
          <ul data-stagger className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/servizi/${o.slug}`} className="group flex h-full items-start gap-4 rounded-[24px] p-5 shadow-[inset_0_0_0_1px_var(--hair)] transition-colors hover:bg-[var(--hover)]">
                  <ServiceIcon k={o.key} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-medium tracking-[-0.02em] text-ink">{L(o.title)}</span>
                    <span className="mt-1 line-clamp-2 block text-[13.5px] leading-[1.45] text-ink-3">{L(o.short)}</span>
                  </span>
                  <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden className="mt-1 shrink-0 text-ink-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  );
}
