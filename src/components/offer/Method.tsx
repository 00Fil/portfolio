import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, CalendarCheck, FlaskConical, History, KeyRound, Rocket, ShieldCheck, UserCheck } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Drop } from "@/components/glass/Drop";
import { Bead } from "@/components/glass/Bead";
import { Tile3D } from "@/components/ui/Tile3D";
import { SectionHead } from "@/components/sections/SectionHead";
import { SERVICES } from "@/content/services";
import type { Locale } from "@/i18n/routing";
import { Roi, type RoiText } from "./Roi";

type Step = { n: string; t: string; b: string };
type Pledge = { t: string; b: string };
const STEP_ICONS = [CalendarCheck, FlaskConical, Rocket];
const PLEDGE_ICONS = [ShieldCheck, UserCheck, History, KeyRound];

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
          <div data-stagger className="relative">
            <span aria-hidden className="absolute left-[12%] right-[12%] top-[34px] hidden h-[3px] rounded-full lg:block" style={{ background: "linear-gradient(90deg,#5ec4ff,#2f6fe0)" }} />
            <ol className="grid gap-4 md:grid-cols-3 lg:gap-5">
              {steps.map((s, i) => (
                <li key={s.n} className="relative flex flex-col items-start gap-5 lg:items-center lg:text-center">
                  <Tile3D Icon={STEP_ICONS[i % STEP_ICONS.length]} size={30} className="relative block h-[68px] w-[68px]" />
                  <Bead as="div" radius={30} className="w-full p-5">
                    <h3 className="text-[20px] font-medium leading-[1.2] tracking-[-0.03em] text-ink">{s.n}</h3>
                    <p className="mt-1 text-[14.5px] text-ink-3">{s.t}</p>
                    <p className="mt-2.5 text-[15px] leading-[1.55] text-ink-2">{s.b}</p>
                  </Bead>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
        <Reveal>
          <ul data-stagger className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5">
            {trust.map((x, i) => (
              <Bead as="li" key={x.t} radius={32} className="flex items-center gap-5 p-4 pr-6 sm:p-5 sm:pr-8">
                <Tile3D Icon={PLEDGE_ICONS[i % PLEDGE_ICONS.length]} size={26} className="block h-[58px] w-[58px] shrink-0" />
                <span className="leading-[1.4]">
                  <span className="block text-[clamp(16px,1.35vw,19px)] font-medium tracking-[-0.015em] text-ink">{x.t}</span>
                  <span className="mt-0.5 block text-[15px] text-ink-2">{x.b}</span>
                </span>
              </Bead>
            ))}
          </ul>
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
