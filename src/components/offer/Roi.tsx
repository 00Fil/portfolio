"use client";

import { useId, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Drop } from "@/components/glass/Drop";
import type { ServiceKey } from "@/content/services";

export type RoiText = {
  process: string;
  people: string;
  hours: string;
  cost: string;
  share: string;
  shareHint: string;
  out1: string;
  out2: string;
  out3: string;
  note: string;
  cta: string;
  perHour: string;
  perWeek: string;
};

/** Settimane lavorative in un anno e ore di una persona a tempo pieno: le stesse scritte nella nota sotto il risultato. */
const WEEKS = 46;
const FULL_TIME = 40;

function Slider({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show: string }) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[14px] text-ink-2">
          {label}
        </label>
        <output htmlFor={id} className="text-[17px] font-medium tabular-nums tracking-[-0.02em] text-ink">
          {show}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="roi-range mt-3 w-full"
        style={{ ["--p" as string]: `${pct}%` }}
      />
    </div>
  );
}

/**
 * Stima del valore del lavoro ripetitivo che l'AI può prendere in carico. Tutto si calcola nel browser,
 * con i numeri scelti da chi visita: nessun dato viene inviato.
 */
export function Roi({ t, processes }: { t: RoiText; processes: { key: ServiceKey; label: string; share: number }[] }) {
  const locale = useLocale();
  const [proc, setProc] = useState(processes[0].key);
  const [people, setPeople] = useState(4);
  const [hours, setHours] = useState(15);
  const [cost, setCost] = useState(30);
  const [share, setShare] = useState(processes[0].share);

  const nf = useMemo(() => new Intl.NumberFormat(locale === "en" ? "en-GB" : "it-IT", { maximumFractionDigits: 0 }), [locale]);
  const cf = useMemo(() => new Intl.NumberFormat(locale === "en" ? "en-GB" : "it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }), [locale]);
  const nf1 = useMemo(() => new Intl.NumberFormat(locale === "en" ? "en-GB" : "it-IT", { maximumFractionDigits: 1 }), [locale]);

  const week = people * hours * (share / 100);
  const month = (week * WEEKS) / 12;
  const year = week * WEEKS * cost;
  const fte = week / FULL_TIME;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8">
      <div className="rounded-[30px] bg-[var(--bg-surface)] p-6 shadow-[inset_0_0_0_1px_var(--hair)] sm:p-8">
        <p className="text-[14px] text-ink-2">{t.process}</p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={t.process}>
          {processes.map((p) => (
            <button
              key={p.key}
              type="button"
              role="radio"
              aria-checked={proc === p.key}
              onClick={() => {
                setProc(p.key);
                setShare(p.share);
              }}
              className={`h-10 rounded-full px-4 text-[14px] transition-colors duration-300 ${proc === p.key ? "bg-[var(--sky)] font-medium text-[#0b1a22]" : "bg-[var(--chip)] text-ink-2 shadow-[inset_0_0_0_1px_var(--hair)] hover:text-ink"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-7">
          <Slider label={t.people} value={people} min={1} max={50} step={1} onChange={setPeople} show={nf.format(people)} />
          <Slider label={t.hours} value={hours} min={1} max={40} step={1} onChange={setHours} show={`${nf.format(hours)} ${t.perWeek}`} />
          <Slider label={t.cost} value={cost} min={15} max={90} step={1} onChange={setCost} show={`${cf.format(cost)}${t.perHour}`} />
          <div>
            <Slider label={t.share} value={share} min={10} max={90} step={5} onChange={setShare} show={`${share}%`} />
            <p className="mt-2 text-[13px] leading-[1.45] text-ink-3">{t.shareHint}</p>
          </div>
        </div>
      </div>

      <div className="theme-dark relative flex flex-col overflow-hidden rounded-[30px] bg-[#0b1a22] p-6 text-[#f2f2f0] shadow-[inset_0_1px_0_rgba(255,255,255,.14)] sm:p-8">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_100%_0%,rgba(94,196,255,.32),transparent_70%),radial-gradient(70%_60%_at_0%_100%,rgba(47,111,224,.3),transparent_70%)]" />
        <dl className="relative grid gap-7" aria-live="polite">
          <div>
            <dt className="text-[14px] text-white/65">{t.out2}</dt>
            <dd className="mt-2 text-[clamp(44px,6vw,72px)] font-medium leading-none tracking-[-0.05em] tabular-nums">{cf.format(year)}</dd>
          </div>
          <div className="grid grid-cols-2 gap-5 border-t border-white/12 pt-6">
            <div>
              <dt className="text-[13.5px] text-white/65">{t.out1}</dt>
              <dd className="mt-2 text-[30px] font-medium leading-none tracking-[-0.04em] tabular-nums">{nf.format(month)} h</dd>
            </div>
            <div>
              <dt className="text-[13.5px] text-white/65">{t.out3}</dt>
              <dd className="mt-2 text-[30px] font-medium leading-none tracking-[-0.04em] tabular-nums">{nf1.format(fte)}</dd>
            </div>
          </div>
        </dl>
        <p className="relative mt-7 text-[13px] leading-[1.5] text-white/55">{t.note}</p>
        <div className="relative mt-auto pt-8">
          <Drop href="#brief" accent className="h-12 px-5 font-medium text-[#f2f2f0]">
            {t.cta}
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
          </Drop>
        </div>
      </div>
    </div>
  );
}
