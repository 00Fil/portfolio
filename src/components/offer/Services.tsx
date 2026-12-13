import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { Drop } from "@/components/glass/Drop";
import { SectionHead } from "@/components/sections/SectionHead";
import { SERVICES, type ServiceKey } from "@/content/services";
import type { Locale } from "@/i18n/routing";
import { Demo, type DemoText } from "./Demos";
import { Spotlight } from "./Spotlight";
import s from "./offer.module.css";

/** Ingombro di ogni scheda sulla griglia a quattro colonne: la prima grande, le altre larghe. */
const SIZE: Record<ServiceKey, string> = { care: s.big, docs: s.wide, dept: s.wide, sales: s.wide, web: s.wide };

/**
 * I servizi in schede scure: cosa fa, per chi, e sotto il servizio in azione.
 * Tutto HTML e CSS dal server: nessun disegno a ogni fotogramma, nessuno script per scheda.
 */
export async function Services() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("offer");
  const d = t.raw("demo") as DemoText;
  return (
    <section id="approach" className="relative mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-36">
      <Reveal>
        <SectionHead index="01" title={t("title")} lead={t("lead")} />
      </Reveal>
      <Spotlight className={s.grid}>
        {SERVICES.map((sv) => (
          <Link key={sv.slug} href={`/servizi/${sv.slug}`} data-card className={`${s.card} ${s[sv.key]} ${SIZE[sv.key]}`} aria-label={`${sv.title[locale]}: ${t("open")}`}>
            <div className={s.text}>
              <span className={s.kicker}>{sv.label[locale]}</span>
              <h3 className={s.title}>{sv.title[locale]}</h3>
              <p className={s.short}>{sv.short[locale]}</p>
              <span className={s.arrow} aria-hidden>
                <ArrowUpRight size={18} strokeWidth={1.8} />
              </span>
            </div>
            <div className={s.stage} aria-hidden>
              <Demo k={sv.key} d={d} />
            </div>
          </Link>
        ))}
      </Spotlight>
      <Reveal>
        <div data-reveal className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[28px] px-1 sm:flex-row sm:items-center">
          <p className="max-w-[52ch] text-[17px] leading-[1.5] text-ink-2">{t("more")}</p>
          <Drop href="#brief" accent className="h-12 shrink-0 px-5 font-medium text-ink">
            {t("moreCta")}
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
          </Drop>
        </div>
      </Reveal>
    </section>
  );
}
