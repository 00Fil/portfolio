import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Drop } from "@/components/glass/Drop";
import { SectionHead } from "@/components/sections/SectionHead";
import { SERVICES } from "@/content/services";
import type { Locale } from "@/i18n/routing";
import { Roi, type RoiText } from "./Roi";

type Step = { n: string; t: string; b: string };
type Pill = { t: string; b: string };

/** Il calcolo del risparmio e il percorso per arrivarci: prima i numeri, poi l'investimento. */
export async function Method() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("roi");
  const tp = await getTranslations("process");
  const steps = tp.raw("steps") as Step[];
  const trust = tp.raw("trust") as Pill[];
  const processes = SERVICES.filter((s) => s.key !== "web").map((s) => ({ key: s.key, label: s.label[locale], share: s.share }));
  return (
    <>
      <section id="roi" className="relative mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-36">
        <Reveal>
          <SectionHead index="02" title={t("title")} lead={t("lead")} />
        </Reveal>
        <Reveal>
          <div data-reveal>
            <Roi t={t.raw("ui") as RoiText} processes={processes} />
          </div>
        </Reveal>
      </section>

      <section id="method" className="relative mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-36">
        <Reveal>
          <SectionHead index="03" title={tp("title")} lead={tp("lead")} />
        </Reveal>
        <Reveal>
          <ol data-stagger className="grid gap-4 lg:grid-cols-3">
            {steps.map((st, i) => (
              <li key={st.n} className="relative flex flex-col rounded-[28px] bg-[var(--bg-surface)] p-6 shadow-[inset_0_0_0_1px_var(--hair)] sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <span className="t-label t-fig text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  <span className="rounded-full bg-[var(--chip)] px-3 py-1 text-[12.5px] text-ink-2 shadow-[inset_0_0_0_1px_var(--hair)]">{st.t}</span>
                </div>
                <h3 className="mt-8 text-[26px] font-medium leading-[1.1] tracking-[-0.035em] text-ink">{st.n}</h3>
                <p className="mt-3 text-[15.5px] leading-[1.55] text-ink-2">{st.b}</p>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal>
          <ul data-stagger className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trust.map((x) => (
              <li key={x.t} className="rounded-[24px] p-5 shadow-[inset_0_0_0_1px_var(--hair)]">
                <p className="flex items-center gap-2 text-[15px] font-medium text-ink">
                  <span className="h-2 w-2 rounded-full bg-[var(--sky)]" aria-hidden />
                  {x.t}
                </p>
                <p className="mt-2 text-[14px] leading-[1.5] text-ink-2">{x.b}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          <div data-reveal className="mt-10 flex justify-start">
            <Drop href="#brief" accent className="h-12 px-5 font-medium text-ink">
              {tp("cta")}
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
            </Drop>
          </div>
        </Reveal>
      </section>
    </>
  );
}
