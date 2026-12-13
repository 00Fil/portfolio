import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHead } from "@/components/sections/SectionHead";

/** Domande frequenti: le obiezioni prima della chiamata. Apertura nativa del browser, nessuno script. */
export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <ul className="divide-y divide-[var(--hair)] border-y border-[var(--hair)]">
      {items.map((it) => (
        <li key={it.q}>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[18px] font-medium tracking-[-0.02em] text-ink sm:text-[20px] [&::-webkit-details-marker]:hidden">
              {it.q}
              <Plus size={20} strokeWidth={1.7} aria-hidden className="shrink-0 text-ink-3 transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="max-w-[68ch] pb-6 text-[16px] leading-[1.6] text-ink-2">{it.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export async function Faq() {
  const t = await getTranslations("faq");
  const items = t.raw("items") as { q: string; a: string }[];
  return (
    <section id="faq" className="relative mx-auto w-full max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-36">
      <Reveal>
        <SectionHead index="05" title={t("title")} lead={t("lead")} />
      </Reveal>
      <Reveal>
        <div data-reveal>
          <FaqList items={items} />
        </div>
      </Reveal>
    </section>
  );
}
