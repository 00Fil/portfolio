import type { ReactNode } from "react";
import { ArrowRight, Check, Clock3, Database, FileText, Inbox, Mail, MessageCircle, Package, Phone, Globe, Send, Search, PencilLine, UserRound, CalendarDays, Star, ScanLine, ShieldCheck, ListChecks, type LucideIcon } from "lucide-react";
import { Bead } from "@/components/glass/Bead";
import { AppIcon } from "@/components/chat/ChatDock";
import type { AiFilm, AiKey } from "@/content/aifilm";

/* I diagrammi delle pagine dei servizi AI, nello stesso linguaggio della pagina dei siti web:
   nodi di vetro, frecce, superfici chiare, l'accento azzurro solo dove succede la cosa importante. */

const surface = "bg-[var(--bg-surface)] shadow-[inset_0_0_0_1px_var(--hair-strong),0_14px_32px_-18px_rgba(0,0,0,.28)]";
const blue = "linear-gradient(180deg,#3b8cff,#1f6ae8)";
const Arrow = ({ className = "" }: { className?: string }) => <ArrowRight size={18} strokeWidth={1.8} className={`shrink-0 text-ink-3 ${className}`} aria-hidden />;
const Dot = ({ c, children, className = "" }: { c: string; children: ReactNode; className?: string }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: c }} />
    {children}
  </span>
);
const GREEN = "#2fb36a";
const SKY = "#2b9fe6";
const AMBER = "#f0a54a";

/** Icona d'app in vetro azzurro, piccola. */
const Ico = ({ I, size = 34 }: { I: LucideIcon; size?: number }) => (
  <span className="flex shrink-0 items-center justify-center rounded-[10px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.4),0_6px_14px_-6px_rgba(31,106,232,.6)]" style={{ width: size, height: size, background: blue }}>
    <I size={Math.round(size * 0.5)} strokeWidth={2} aria-hidden />
  </span>
);

const FLOW_ICONS: Record<AiKey, LucideIcon[]> = {
  care: [MessageCircle, Database, Send, UserRound],
  docs: [Inbox, ScanLine, ListChecks, Database],
  dept: [Mail, ListChecks, ShieldCheck, Send],
  sales: [Inbox, Search, FileText, CalendarDays],
};

/** Come lavora: i quattro passi, in fila. */
export function FlowDiagram({ k, steps }: { k: AiKey; steps: string[] }) {
  const I = FLOW_ICONS[k];
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-center">
      {steps.map((s, i) => (
        <div key={s} className="contents">
          <Bead as="div" radius={22} tint={i === steps.length - 1 ? "sky" : undefined} className="flex items-center gap-3 px-4 py-4 text-[15.5px] font-medium leading-tight text-ink">
            {i === 0 ? <AppIcon size={34} still /> : <Ico I={I[i]} />}
            {s}
          </Bead>
          {i < steps.length - 1 && <Arrow className="mx-auto rotate-90 lg:rotate-0" />}
        </div>
      ))}
    </div>
  );
}

/** Cosa cambia: oggi a sinistra, con l'agente a destra, riga per riga. */
export function ShiftDiagram({ rows, before, after }: { rows: [string, string][]; before: string; after: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
      <p className="hidden text-[14px] font-medium text-ink-3 sm:block">{before}</p>
      <span className="hidden sm:block" />
      <p className="hidden text-[14px] font-medium text-ink-2 sm:block">{after}</p>
      {rows.map(([b, a]) => (
        <div key={b} className="contents">
          <span className={`flex items-center gap-3 rounded-[18px] px-4 py-3.5 text-[15px] leading-snug text-ink-3 ${surface}`}>
            <Clock3 size={17} strokeWidth={1.9} className="shrink-0" aria-hidden />
            {b}
          </span>
          <Arrow className="mx-auto rotate-90 sm:rotate-0" />
          <Bead as="span" tint="sky" radius={18} className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-medium leading-snug text-ink">
            <Check size={17} strokeWidth={2.4} className="shrink-0" aria-hidden />
            {a}
          </Bead>
        </div>
      ))}
    </div>
  );
}

/** Si collega a: l'agente al centro, i tuoi strumenti intorno. */
export function LinksDiagram({ stack, more }: { stack: { name: string; path?: string }[]; more: string }) {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative flex items-center justify-center">
        <span aria-hidden className="absolute h-[150px] w-[150px] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,#5ec4ff_28%,transparent),transparent_70%)]" />
        <AppIcon size={84} still />
      </div>
      <ul className="flex flex-wrap justify-center gap-3">
        {stack.map((s) => (
          <Bead as="li" key={s.name} radius={18} className="flex items-center gap-2.5 px-4 py-3 text-[15px] font-medium text-ink">
            {s.path && (
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden>
                <path d={s.path} />
              </svg>
            )}
            {s.name}
          </Bead>
        ))}
      </ul>
      <p className="text-center text-[14.5px] text-ink-3">{more}</p>
    </div>
  );
}

/* ───────────── cosa comprende: il servizio al lavoro, fermo nel momento migliore ───────────── */

const Bubble = ({ me, children }: { me?: boolean; children: ReactNode }) => (
  <div className={`flex ${me ? "justify-end" : "justify-start"}`}>
    <Bead as="p" tint={me ? "sky" : undefined} radius={18} className="max-w-[86%] px-3.5 py-2 text-[14.5px] leading-[1.4] text-ink">
      {children}
    </Bead>
  </div>
);

function CareWhat({ f }: { f: AiFilm }) {
  const c = f.care;
  const ch: [LucideIcon, string][] = [[MessageCircle, c.ch[0]], [Mail, c.ch[1]], [Phone, c.ch[2]], [Globe, c.ch[3]]];
  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:items-center">
      <div className={`flex flex-col gap-2.5 rounded-[26px] p-4 ${surface}`}>
        <span className="flex items-center gap-3 border-b border-[var(--hair)] pb-3">
          <AppIcon size={38} still />
          <span className="leading-tight">
            <span className="block text-[14.5px] font-semibold text-ink">
              {f.assistant} {f.name}
            </span>
            <span className="block text-[12.5px] text-ink-3">{f.online}</span>
          </span>
        </span>
        <Bubble me>{c.q}</Bubble>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--hover)] px-3 py-1.5 text-[12.5px] text-ink-2">
          <Database size={13} strokeWidth={2} className="text-[var(--accent)]" aria-hidden />
          {c.found}
        </span>
        <Bubble>{c.a}</Bubble>
      </div>
      <ul className="grid gap-2.5">
        {ch.map(([I, l]) => (
          <li key={l} className={`flex items-center justify-between rounded-[18px] px-4 py-3 ${surface}`}>
            <span className="flex items-center gap-3 text-[15px] font-medium text-ink">
              <Ico I={I} size={30} />
              {l}
            </span>
            <Dot c={GREEN} className="text-[13px] text-ink-3">
              {f.online}
            </Dot>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DocsWhat({ f }: { f: AiFilm }) {
  const d = f.docs;
  return (
    <div className="grid gap-5 lg:grid-cols-[auto_1fr] lg:items-center">
      <div className="mx-auto w-[300px] rounded-[10px] bg-white p-5 text-[#1b1c20] shadow-[0_24px_60px_-28px_rgba(10,20,40,.55),0_0_0_1px_rgba(0,0,0,.06)]">
        <span className="flex items-start justify-between">
          <span className="rounded-[6px] px-1 text-[14px] font-semibold shadow-[0_0_0_2px_#5ec4ff]">{d.sup}</span>
          <span className="text-[11.5px] font-semibold">
            {d.doc.t} {d.doc.no}
          </span>
        </span>
        <span className="mt-4 grid gap-1.5 border-t border-[#e7e7ea] pt-3 text-[11.5px]">
          {d.doc.items.map(([n, q, p], i) => (
            <span key={n} className="grid grid-cols-[1fr_36px_50px] gap-2">
              <span className="truncate">{n}</span>
              <span className="text-right text-[#6b6d75]">{q}</span>
              <span className={`rounded-[5px] text-right tabular-nums ${i === 0 ? "bg-[rgba(240,165,74,.18)] shadow-[0_0_0_2px_#f0a54a]" : ""}`}>{p}</span>
            </span>
          ))}
        </span>
        <span className="mt-4 flex justify-between border-t border-[#e7e7ea] pt-3">
          <span className="text-[11.5px] text-[#6b6d75]">{d.doc.total[0]}</span>
          <span className="rounded-[6px] px-1 text-[15px] font-semibold tabular-nums shadow-[0_0_0_2px_#5ec4ff]">{d.doc.total[1]}</span>
        </span>
      </div>
      <div className="grid gap-2.5">
        <div className={`rounded-[22px] p-4 ${surface}`}>
          <span className="mb-2 block text-[13px] text-ink-3">{d.table.t}</span>
          {[...d.table.rows, [d.sup, "318", d.order, d.doc.total[1].replace(/\s?€/, "")]].map((r, i) => (
            <span key={r[1]} className="grid grid-cols-[1.3fr_.7fr_1fr_1fr_20px] items-center gap-3 border-t border-[var(--hair)] py-2.5 text-[13.5px] text-ink">
              <span className="truncate">{r[0]}</span>
              <span className="truncate text-ink-2">{r[1]}</span>
              <span className="truncate text-ink-2">{r[2]}</span>
              <span className="text-right tabular-nums">{r[3]}</span>
              {i < 2 ? <Check size={15} strokeWidth={2.4} className="text-[#2fb36a]" aria-hidden /> : <span className="h-[7px] w-[7px] justify-self-end rounded-full" style={{ background: AMBER }} />}
            </span>
          ))}
        </div>
        <Bead as="div" radius={20} className="flex items-start gap-3 p-4">
          <FileText size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-[#f0a54a]" aria-hidden />
          <span className="leading-tight">
            <span className="block text-[14.5px] font-semibold text-ink">{d.flag.t}</span>
            <span className="mt-1 block text-[13.5px] text-ink-2">{d.flag.b}</span>
          </span>
        </Bead>
      </div>
    </div>
  );
}

function DeptWhat({ f }: { f: AiFilm }) {
  const d = f.dept;
  const icons = [Mail, Database, Package, Send];
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-center">
      <div className={`rounded-[26px] p-5 ${surface}`}>
        <span className="block text-[13px] text-ink-3">{d.mail.from}</span>
        <span className="mt-1 block text-[17px] font-semibold tracking-[-0.02em] text-ink">{d.mail.subj}</span>
        <p className="mt-3 text-[14.5px] leading-[1.55] text-ink-2">{d.mail.body}</p>
      </div>
      <div className="grid gap-2.5">
        {d.steps.map((s, i) => (
          <span key={s} className={`flex items-center justify-between gap-3 rounded-[18px] px-4 py-3 ${surface}`}>
            <span className="flex items-center gap-3 text-[15px] font-medium text-ink">
              <Ico I={icons[i]} size={30} />
              {s}
            </span>
            {i === 2 ? (
              <Dot c={GREEN} className="text-[13px] text-ink-2">
                {d.ask.yes}
              </Dot>
            ) : (
              <Check size={16} strokeWidth={2.4} className="text-[#2fb36a]" aria-hidden />
            )}
          </span>
        ))}
        <Bead as="div" radius={20} className="flex items-center gap-3 p-4">
          <AppIcon size={32} still />
          <span className="leading-tight">
            <span className="block text-[14.5px] font-semibold text-ink">{d.ask.t}</span>
            <span className="mt-0.5 block text-[13px] text-ink-3">{d.ask.b}</span>
          </span>
        </Bead>
      </div>
    </div>
  );
}

function SalesWhat({ f }: { f: AiFilm }) {
  const s = f.sales;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
      <div className="grid gap-2.5">
        <div className={`rounded-[26px] p-5 ${surface}`}>
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--hover)] text-[15px] font-semibold text-ink-2">{s.lead.t[0]}</span>
            <span className="leading-tight">
              <span className="block text-[16px] font-semibold text-ink">{s.lead.t}</span>
              <span className="block text-[13px] text-ink-3">{s.notif.b}</span>
            </span>
          </span>
          <span className="mt-4 grid gap-2 text-[14px]">
            {s.lead.tags.map((t, i) => (
              <Dot key={t} c={i === 1 ? AMBER : SKY} className="text-ink">
                {t}
              </Dot>
            ))}
          </span>
        </div>
        <span className="flex flex-wrap gap-x-5 gap-y-2 px-1">
          <Dot c={GREEN} className="text-[14px] font-medium text-ink">
            {s.sent}
          </Dot>
          <Dot c={SKY} className="text-[14px] text-ink-2">
            {s.call}
          </Dot>
        </span>
      </div>
      <div className="mx-auto w-[300px] rounded-[12px] bg-white p-5 text-[#1b1c20] shadow-[0_24px_60px_-28px_rgba(10,20,40,.55),0_0_0_1px_rgba(0,0,0,.06)]">
        <span className="flex items-baseline justify-between">
          <span className="truncate text-[14px] font-semibold">{f.name}</span>
          <span className="text-[11.5px] text-[#6b6d75]">{s.quote.t}</span>
        </span>
        <span className="mt-4 grid gap-2 border-t border-[#e7e7ea] pt-3 text-[12.5px]">
          {s.quote.items.map(([a, b]) => (
            <span key={a} className="flex justify-between">
              <span>{a}</span>
              <span className="tabular-nums">{b}</span>
            </span>
          ))}
        </span>
        <span className="mt-4 flex items-baseline justify-between border-t border-[#e7e7ea] pt-3">
          <span className="text-[11.5px] text-[#6b6d75]">{s.quote.total[0]}</span>
          <span className="text-[17px] font-semibold tabular-nums">{s.quote.total[1]}</span>
        </span>
        <span className="mt-4 flex h-9 items-center justify-center gap-2 rounded-full text-[13px] font-medium text-white" style={{ background: blue }}>
          <Star size={14} strokeWidth={2} aria-hidden />
          {s.quote.send}
        </span>
      </div>
    </div>
  );
}

export function WhatDiagram({ k, f }: { k: AiKey; f: AiFilm }) {
  if (k === "care") return <CareWhat f={f} />;
  if (k === "docs") return <DocsWhat f={f} />;
  if (k === "dept") return <DeptWhat f={f} />;
  return <SalesWhat f={f} />;
}

export const PAIN_ICONS: LucideIcon[] = [Clock3, PencilLine, Search];
