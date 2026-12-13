import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Drop } from "@/components/glass/Drop";
import { SectionHead } from "@/components/sections/SectionHead";
import { SERVICES } from "@/content/services";
import type { Locale } from "@/i18n/routing";
import { Roi, type RoiText } from "./Roi";
import { Steps } from "./Steps";

type Step = { n: string; t: string; b: string };
type Pledge = { t: string; b: string };

/** Il calcolo del risparmio e il percorso per arrivarci: prima i numeri, poi l'investimento. */
export async function Method() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("roi");
  const tp = await getTranslations("process");
  const steps = tp.raw("steps") as Step[];
  const trust = tp.raw("trust") as Pledge[];
  const processes = SERVICES.filter((s) => s.key !== "web").map((s) => ({ key: s.key, label: s.label[locale], share: s.share }));
  return (
    <>
      <section id="roi" className="relative mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-36">
        <Reveal>
          <SectionHead title={t("title")} lead={t("lead")} />
        </Reveal>
        <Reveal>
          <div data-reveal>
            <Roi t={t.raw("ui") as RoiText} processes={processes} />
          </div>
        </Reveal>
      </section>

      <section id="method" className="relative mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-36">
        <Reveal>
          <SectionHead title={tp("title")} lead={tp("lead")} />
        </Reveal>
        <Reveal>
          <Steps items={steps.map((x) => ({ title: x.n, meta: x.t, body: x.b }))} />
        </Reveal>
        <Reveal>
          {/* le garanzie, dette di seguito come in una lettera: il titolo apre la frase */}
          <p data-reveal className="mt-20 max-w-[34em] text-[clamp(1.25rem,1rem+1vw,1.75rem)] leading-[1.45] tracking-[-0.02em] text-ink-3 text-pretty sm:mt-28">
            {trust.map((x, i) => (
              <span key={x.t}>
                <span className="font-medium text-ink">{x.t}.</span> {x.b}
                {i < trust.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </Reveal>
        <Reveal>
          <div data-reveal className="mt-10">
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
