import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Drop } from "@/components/glass/Drop";
import { SectionHead } from "@/components/sections/SectionHead";
import { SERVICES } from "@/content/services";
import type { Locale } from "@/i18n/routing";
import { ServiceCards } from "./ServiceCards";

/** I servizi: una scheda per servizio, e dentro il suo film. */
export async function Services() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("offer");
  const cards = SERVICES.map((sv) => ({ slug: sv.slug, key: sv.key, label: sv.label[locale], title: sv.title[locale], short: sv.short[locale] }));
  return (
    <section id="approach" className="relative mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-36">
      <Reveal>
        <SectionHead title={t("title")} lead={t("lead")} />
      </Reveal>
      <Reveal>
        <div data-reveal>
          <ServiceCards cards={cards} open={t("open")} />
        </div>
      </Reveal>
      <Reveal>
        <div data-reveal className="mt-10 flex flex-col items-start justify-between gap-5 px-1 sm:flex-row sm:items-center">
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
