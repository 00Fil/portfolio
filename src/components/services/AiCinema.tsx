"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowUp, Check, Database, FileText, Globe, Mail, MessageCircle, Package, Pause, Phone, Play, RotateCcw, Send, Volume2, VolumeX, X, CalendarDays, Inbox, Star, Clock3 } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { prefersReducedMotion } from "@/lib/env";
import { isLow } from "@/lib/perf";
import { onIntroLift } from "@/lib/intro";
import { soundOn, onSound, setSound } from "@/lib/sound";
import { fx, filmMute } from "@/lib/filmsound";
import { AI_VOICE } from "@/content/aivoice";
import { getLenis, scrollToY } from "@/lib/scroll";
import { Bead } from "@/components/glass/Bead";
import { Wordmark } from "@/components/nav/Wordmark";
import { AppIcon } from "@/components/chat/ChatDock";
import { Tile3D } from "@/components/ui/Tile3D";
import { getAiFilm, type AiFilm, type AiKey } from "@/content/aifilm";
import { getAiIntake } from "@/content/intake";
import { Kw, fitLine, CAPS, useFrameInsets, useImmersive, usePort } from "./film-kit";

gsap.registerPlugin(SplitText, useGSAP);

// Sofia, il questionario e la sua sfera: solo sulla pagina, solo quando servono
const FilmIntake = dynamic(() => import("./FilmIntake").then((m) => m.FilmIntake), { ssr: false });

const HID = { visibility: "hidden" as const, opacity: 0 };
const KEY = "ai-intake";
type Q = (s: string) => HTMLElement[];


/* ───────────── pezzi d'interfaccia, nello stile del sito: vetro, testo dell'interfaccia, accento azzurro ───────────── */

/** Un fumetto di chat: il cliente a destra in vetro azzurro, l'assistente a sinistra in vetro chiaro. */
function Bubble({ me = false, children, ...rest }: { me?: boolean; children: ReactNode; [k: string]: unknown }) {
  return (
    <div className={`flex ${me ? "origin-bottom-right justify-end" : "origin-bottom-left justify-start"}`} style={HID} {...rest}>
      <Bead as="p" tint={me ? "sky" : undefined} radius={20} className={`drop-soft max-w-[82%] px-3.5 py-2 text-[15px] leading-[1.4] text-ink ${me ? "cine-sky" : ""}`}>
        {children}
      </Bead>
    </div>
  );
}

/** Puntino colorato e testo: lo stato, come in tutto il sito. */
const Dot = ({ c, children, className = "" }: { c: string; children: ReactNode; className?: string }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: c }} />
    {children}
  </span>
);
const GREEN = "#2fb36a";
const SKY = "#2b9fe6";
const AMBER = "#f0a54a";
const RED = "#e5484d";

/** Il cursore di chi lavora. */
const Cursor = (p: Record<string, unknown>) => (
  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden className="pointer-events-none absolute left-0 top-0 z-40" style={{ ...HID, filter: "drop-shadow(0 2px 4px rgba(0,0,0,.35))" }} {...p}>
    <path d="M5 3l14 8-6 1.6L10.4 19z" fill="#14171c" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

/** Una notifica del telefono, in vetro. */
function Notif({ icon, t, b, when, ...rest }: { icon: ReactNode; t: string; b: string; when: string; [k: string]: unknown }) {
  return (
    <Bead as="div" radius={22} className="drop-soft flex w-[400px] max-w-full items-start gap-3 p-3.5 text-left" style={HID} {...rest}>
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate text-[14.5px] font-semibold text-ink">{t}</span>
          <span className="shrink-0 text-[12px] text-ink-3">{when}</span>
        </span>
        <span className="mt-1 block text-[14px] leading-[1.35] text-ink-2">{b}</span>
      </span>
    </Bead>
  );
}

/** Una finestra dell'applicazione: barra con i tre pallini e il titolo. */
function Win({ t, w, h, children, className = "", ...rest }: { t: string; w: number; h?: number; children: ReactNode; className?: string; [k: string]: unknown }) {
  return (
    <Bead as="div" radius={24} className={`acrylic relative flex flex-col overflow-hidden text-ink ${className}`} style={{ width: w, height: h }} {...rest}>
      <div className="flex h-[42px] shrink-0 items-center gap-2 border-b border-[var(--hair)] px-4">
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} className="h-[11px] w-[11px] rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 truncate text-[13px] font-medium text-ink-2">{t}</span>
      </div>
      {children}
    </Bead>
  );
}

/** Il foglio di una fattura: carta bianca, intestazione, righe e totale. I campi letti dall'AI hanno data-f. */
function Paper({ f, ...rest }: { f: AiFilm; [k: string]: unknown }) {
  const d = f.docs.doc;
  return (
    <div className="relative w-[330px] rounded-[10px] bg-white p-6 text-[#1b1c20] shadow-[0_24px_60px_-28px_rgba(10,20,40,.55),0_0_0_1px_rgba(0,0,0,.06)]" {...rest}>
      <div className="flex items-start justify-between">
        <span data-f="sup" className="relative text-[15px] font-semibold tracking-[-0.01em]">
          {f.docs.sup}
        </span>
        <span className="text-right text-[12px] leading-tight text-[#6b6d75]">
          <span data-f="no" className="relative block font-semibold text-[#1b1c20]">
            {d.t} {d.no}
          </span>
          {d.date}
        </span>
      </div>
      <p className="mt-3 text-[11.5px] text-[#6b6d75]">{d.to}</p>
      <div className="mt-5 grid gap-2 border-t border-[#e7e7ea] pt-3 text-[12px]">
        {d.items.map(([n, q, p], i) => (
          <div key={n} className="grid grid-cols-[1fr_44px_56px] gap-2">
            <span className="truncate">{n}</span>
            <span className="text-right text-[#6b6d75]">{q}</span>
            <span data-f={i === 0 ? "price" : undefined} className="relative text-right tabular-nums">
              {p}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-baseline justify-between border-t border-[#e7e7ea] pt-3">
        <span className="text-[12px] text-[#6b6d75]">{d.total[0]}</span>
        <span data-f="total" className="relative text-[17px] font-semibold tabular-nums">
          {d.total[1]}
        </span>
      </div>
      {/* la linea di lettura */}
      <span data-scan aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[44px] rounded-[10px]" style={{ ...HID, background: "linear-gradient(180deg, transparent, rgba(94,196,255,.28) 55%, rgba(94,196,255,.65) 58%, transparent 60%)" }} />
    </div>
  );
}

/** La tabella del gestionale. L'ultima riga è quella che si riempie (data-cell), con lo stato in fondo (data-st). */
function Ledger({ f, w = 560, ...rest }: { f: AiFilm; w?: number; [k: string]: unknown }) {
  const t = f.docs.table;
  const grid = "grid grid-cols-[1.3fr_.8fr_1fr_1fr_28px] items-center gap-3";
  return (
    <Win t={t.t} w={w} {...rest}>
      <div className="px-4 pb-4 pt-2 text-[13px]">
        <div className={`${grid} h-[36px] text-[12px] text-ink-3`}>
          {t.cols.map((c) => (
            <span key={c} className="truncate">
              {c}
            </span>
          ))}
          <span />
        </div>
        {t.rows.map((r) => (
          <div key={r[0]} className={`${grid} h-[42px] border-t border-[var(--hair)] text-ink-2`}>
            {r.map((c, j) => (
              <span key={j} className={`truncate ${j === 3 ? "text-right tabular-nums" : ""}`}>
                {c}
              </span>
            ))}
            <Check size={15} strokeWidth={2.4} className="justify-self-end text-[#2fb36a]" />
          </div>
        ))}
        <div data-row className={`${grid} relative h-[42px] border-t border-[var(--hair)] text-ink`}>
          <span data-row-bg aria-hidden className="absolute -inset-x-2 inset-y-1 rounded-[10px] bg-[color-mix(in_srgb,#5ec4ff_18%,transparent)]" style={HID} />
          {[0, 1, 2, 3].map((j) => (
            <span key={j} className={`relative truncate font-medium ${j === 3 ? "text-right tabular-nums" : ""}`}>
              <span data-cell={j} />
              {j === 0 && <span data-caret className="ml-px inline-block h-[15px] w-[1.5px] translate-y-[2px] bg-ink" style={HID} />}
            </span>
          ))}
          <span data-st className="relative justify-self-end" style={HID}>
            <Check size={15} strokeWidth={2.4} className="text-[#2fb36a]" />
          </span>
        </div>
      </div>
    </Win>
  );
}

/** Una tessera con l'etichetta sotto: i passi di un flusso, i canali dell'assistenza. */
function Station({ Icon, label, size = 76, ...rest }: { Icon: typeof Mail; label: string; size?: number; [k: string]: unknown }) {
  return (
    <span className="relative flex flex-col items-center gap-3" {...rest}>
      <span className="relative block" style={{ width: size, height: size }}>
        <Tile3D Icon={Icon} size={Math.round(size * 0.4)} className="block h-full w-full" />
        <span data-ok className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#2fb36a] text-white shadow-[0_4px_10px_-2px_rgba(20,120,60,.5)]" style={HID}>
          <Check size={15} strokeWidth={3} />
        </span>
      </span>
      <span className="whitespace-nowrap text-[15px] font-medium tracking-[-0.01em] text-ink">{label}</span>
    </span>
  );
}

/* ───────────── le scene, una per momento del racconto ───────────── */

function CareChat({ f, port }: { f: AiFilm; port: boolean }) {
  const c = f.care;
  return (
    <Bead as="div" radius={26} className="acrylic relative flex flex-col overflow-hidden text-ink" style={{ width: port ? 360 : 420, height: port ? 600 : 500 }}>
      <div className="relative h-[72px] shrink-0 border-b border-[var(--hair)]">
        {/* prima: l'attività, che non risponde */}
        <div data-h0 className="absolute inset-0 flex items-center gap-3 px-4">
          <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[var(--hover)] text-[17px] font-semibold text-ink-2">{f.name[0]}</span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[15px] font-semibold">{f.name}</span>
            <span className="block truncate text-[12.5px] text-ink-3">{c.seen}</span>
          </span>
          <X size={18} strokeWidth={1.9} className="text-ink-3" />
        </div>
        {/* dopo: l'assistente dell'attività, sempre online */}
        <div data-h1 className="absolute inset-0 flex items-center gap-3 px-4" style={HID}>
          <span className="relative">
            <AppIcon size={46} still />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#30d158] shadow-[0_0_0_2px_var(--acrylic-solid)]" />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[15px] font-semibold">
              {f.assistant} {f.name}
            </span>
            <span data-stat className="block truncate text-[12.5px] text-ink-3">
              {f.online}
            </span>
          </span>
          <X size={18} strokeWidth={1.9} className="text-ink-3" />
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2.5 px-4 pb-4">
          <Bubble me data-q>
            {c.q}
          </Bubble>
          <Bubble me data-q2>
            {c.q2}
          </Bubble>
          <div data-found className="flex justify-start" style={HID}>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--hover)] px-3 py-1.5 text-[12.5px] text-ink-2">
              <Database size={13} strokeWidth={2} className="text-[var(--accent)]" />
              {c.found}
            </span>
          </div>
          <div className="relative">
            <div data-typ className="absolute bottom-0 left-0 origin-bottom-left" style={HID}>
              <Bead as="span" radius={20} className="drop-soft flex gap-1.5 px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} data-tdot className="h-[7px] w-[7px] rounded-full bg-ink-3" />
                ))}
              </Bead>
            </div>
            <Bubble data-a>{c.a}</Bubble>
          </div>
          <div data-track className="origin-bottom-left" style={HID}>
            <Bead as="div" radius={18} className="drop-soft w-[270px] p-3.5">
              <span className="block text-[13px] font-semibold text-ink">{c.track.t}</span>
              <span className="mt-2.5 grid gap-2 text-[13px]">
                {c.track.rows.map(([a, b], i) => (
                  <span key={a + i} data-tr className="flex items-center justify-between gap-3">
                    <Dot c={i === 0 ? GREEN : i === 1 ? SKY : "var(--hair-strong)"} className={i === 2 && !b ? "text-ink-3" : "text-ink"}>
                      {a}
                    </Dot>
                    <span className="text-ink-3">{b}</span>
                  </span>
                ))}
              </span>
            </Bead>
          </div>
        </div>
      </div>
      <div className="shrink-0 border-t border-[var(--hair)] p-3">
        <span className="flex items-center gap-2">
          <Bead as="span" radius={22} className="drop-soft flex h-11 min-w-0 flex-1 items-center px-4 text-[15px] text-ink-3">
            {f.msg}
          </Bead>
          <Bead as="span" tint="sky" radius={22} className="drop-soft cine-sky flex h-11 w-11 shrink-0 items-center justify-center text-ink">
            <ArrowUp size={18} strokeWidth={2.2} />
          </Bead>
        </span>
      </div>
    </Bead>
  );
}

function CareRing({ f, port }: { f: AiFilm; port: boolean }) {
  const icons = [MessageCircle, Mail, Phone, Globe];
  const r = port ? 132 : 210;
  return (
    <div className="relative" style={{ width: port ? 360 : 640, height: port ? 520 : 520 }}>
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span data-orb className="relative block" style={HID}>
          <span data-pulse aria-hidden className="absolute inset-0 rounded-full shadow-[0_0_0_2px_rgba(94,196,255,.55)]" />
          <span data-pulse aria-hidden className="absolute inset-0 rounded-full shadow-[0_0_0_2px_rgba(94,196,255,.4)]" />
          <AppIcon size={port ? 104 : 140} still />
        </span>
      </span>
      {f.care.ch.map((l, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 4 + Math.PI / 4;
        return (
          <span key={l} className="absolute" style={{ left: (port ? 360 : 640) / 2 + Math.cos(a) * r, top: 260 + Math.sin(a) * r }}>
            <span className="block -translate-x-1/2 -translate-y-1/2">
              <span data-chn className="block" style={HID}>
                <Station Icon={icons[i]} label={l} size={port ? 62 : 78} />
              </span>
            </span>
          </span>
        );
      })}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${port ? 360 : 640} 520`}>
        {[0, 1, 2, 3].map((i) => {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 4 + Math.PI / 4;
          const cx = (port ? 360 : 640) / 2;
          return <line key={i} data-cln x1={cx} y1={260} x2={cx + Math.cos(a) * (r - 46)} y2={260 + Math.sin(a) * (r - 46)} stroke="#5ec4ff" strokeWidth="2" strokeDasharray="4 6" opacity="0" />;
        })}
      </svg>
    </div>
  );
}

function CareHand({ f }: { f: AiFilm }) {
  const h = f.care.hand;
  return (
    <div className="relative flex w-[420px] flex-col items-stretch gap-3">
      <Notif data-hn icon={<AppIcon size={40} still />} t={`${f.assistant} ${f.name}`} b={h.b} when={f.now} />
      <Bead as="div" data-hs radius={24} className="drop-soft p-5" style={HID}>
        <span className="flex items-center justify-between">
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-ink">{h.t}</span>
          <Dot c={AMBER} className="text-[13px] text-ink-2">
            {f.now}
          </Dot>
        </span>
        <span className="mt-3 grid gap-2.5 text-[14px]">
          {h.rows.map(([a, b]) => (
            <span key={a} data-hr className="flex justify-between gap-4 border-t border-[var(--hair)] pt-2.5">
              <span className="text-ink-3">{a}</span>
              <span className="font-medium text-ink">{b}</span>
            </span>
          ))}
        </span>
        <Bead as="span" tint="sky" radius={999} className="drop-soft cine-sky mt-4 flex h-11 items-center justify-center text-[15px] font-medium text-ink">
          {h.cta}
        </Bead>
      </Bead>
      <Cursor data-hcur />
    </div>
  );
}

function DocsPile({ f }: { f: AiFilm }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 520, height: 560 }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} data-pp className="absolute" style={HID}>
          <Paper f={f} />
        </div>
      ))}
      <Bead as="div" data-pc radius={22} className="drop-soft absolute -right-6 top-6 flex items-center gap-3 px-4 py-3" style={HID}>
        <Inbox size={20} strokeWidth={1.9} className="text-ink-2" />
        <span className="leading-tight">
          <span className="block text-[12.5px] text-ink-3">{f.docs.pile}</span>
          <span data-pn className="block text-[24px] font-semibold tabular-nums tracking-[-0.02em] text-ink">
            0
          </span>
        </span>
      </Bead>
    </div>
  );
}

function DocsWork({ f, port }: { f: AiFilm; port: boolean }) {
  return (
    <div className={`relative flex items-center justify-center ${port ? "flex-col gap-5" : "gap-10"}`}>
      <div data-dpap className="relative" style={port ? { transform: "scale(.86)", margin: "-30px 0" } : undefined}>
        <Paper f={f} />
        {(["sup", "no", "price", "total"] as const).map((k) => (
          <span key={k} data-hl={k} aria-hidden className="pointer-events-none absolute rounded-[8px]" style={{ ...HID, boxShadow: `0 0 0 2px ${k === "price" ? RED : "#5ec4ff"}`, background: k === "price" ? "rgba(229,72,77,.12)" : "rgba(94,196,255,.16)" }} />
        ))}
      </div>
      <div className="relative flex flex-col items-stretch gap-4">
        <Ledger f={f} w={port ? 360 : 560} />
        <Notif data-flag icon={<span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[color-mix(in_srgb,#e5484d_16%,transparent)] text-[#e5484d]"><FileText size={20} strokeWidth={2} /></span>} t={f.docs.flag.t} b={f.docs.flag.b} when={f.now} />
      </div>
      <Cursor data-dcur />
    </div>
  );
}

function DayCard({ t, big, label, rows, bars, days }: { t: string; big: string; label: string; rows?: [string, string, string][]; bars: number[]; days: string[] }) {
  return (
    <Bead as="div" radius={30} className="drop-soft w-[380px] p-6">
      <span className="text-[14px] text-ink-3">{t}</span>
      <span className="mt-1 flex items-baseline gap-2.5">
        <span data-big className="text-[54px] font-semibold leading-none tabular-nums tracking-[-0.04em] text-ink">
          {big}
        </span>
        <span className="text-[16px] text-ink-2">{label}</span>
      </span>
      {rows && (
        <span className="mt-4 grid gap-2 text-[14px]">
          {rows.map(([c, a, b]) => (
            <Dot key={b} c={c} className="text-ink-2">
              <b className="font-semibold text-ink">{a}</b> {b}
            </Dot>
          ))}
        </span>
      )}
      <span className="mt-5 flex h-[86px] items-end gap-[10px]">
        {bars.map((h, j) => (
          <span key={j} data-bar className="flex-1 origin-bottom rounded-t-[6px] bg-gradient-to-t from-[#2a9be0] to-[#86d6ff]" style={{ height: `${h}%` }} />
        ))}
      </span>
      <span className="mt-1.5 flex justify-between px-[8px] text-[11px] text-ink-3">
        {days.map((d, j) => (
          <span key={j}>{d}</span>
        ))}
      </span>
    </Bead>
  );
}

function DeptMail({ f, port }: { f: AiFilm; port: boolean }) {
  const m = f.dept.mail;
  return (
    <Win t={`Posta · ordini@${f.slug}.it`} w={port ? 360 : 820} h={port ? 560 : 470}>
      <div className={`flex min-h-0 flex-1 ${port ? "flex-col" : ""}`}>
        <div className={`${port ? "border-b" : "w-[300px] border-r"} shrink-0 border-[var(--hair)] p-2`}>
          {m.list.slice(0, port ? 2 : 4).map(([a, b], i) => (
            <div key={a} data-ml={i} className={`rounded-[14px] px-3 py-2.5 ${i === 0 ? "" : ""}`}>
              <span className="flex items-center justify-between text-[13.5px]">
                <span className={`font-semibold ${i === 0 ? "text-ink" : "text-ink-2"}`}>{a}</span>
                {i === 0 && <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />}
              </span>
              <span className="mt-0.5 block truncate text-[13px] text-ink-3">{b}</span>
            </div>
          ))}
        </div>
        <div data-mo className="min-w-0 flex-1 p-5" style={HID}>
          <span className="block text-[19px] font-semibold tracking-[-0.02em] text-ink">{m.subj}</span>
          <span className="mt-1 block text-[13px] text-ink-3">{m.from}</span>
          <p className="mt-4 text-[15px] leading-[1.55] text-ink-2">{m.body}</p>
        </div>
      </div>
    </Win>
  );
}

function DeptFlow({ f, port }: { f: AiFilm; port: boolean }) {
  const icons = [Mail, Database, Package, Send];
  return (
    <div className="relative" style={{ width: port ? 360 : 940, height: port ? 640 : 420 }}>
      <div className={`absolute ${port ? "inset-x-0 top-0 bottom-[150px] flex flex-col items-center justify-between py-2" : "inset-x-0 top-[70px] flex items-start justify-between px-6"}`}>
        <span aria-hidden className={`absolute bg-[var(--hair-strong)] ${port ? "left-1/2 top-[40px] bottom-[64px] w-[3px] -translate-x-1/2" : "left-[96px] right-[96px] top-[36px] h-[3px]"}`}>
          <span data-fill className={`absolute inset-0 rounded-full ${port ? "origin-top" : "origin-left"}`} style={{ background: "linear-gradient(90deg,#5ec4ff,#2f6fe0)", transform: port ? "scaleY(0)" : "scaleX(0)" }} />
        </span>
        {f.dept.steps.map((l, i) => (
          <span key={l} data-stn={i} className="relative z-10">
            <Station Icon={icons[i]} label={l} size={port ? 58 : 76} />
          </span>
        ))}
        <span data-agent className="absolute z-20" style={{ ...HID, left: port ? "50%" : 96, top: port ? 40 : 36, transform: "translate(-50%,-50%)" }}>
          <AppIcon size={42} still />
        </span>
        <Cursor data-fcur />
      </div>
      <span className={`absolute left-1/2 -translate-x-1/2 ${port ? "bottom-[90px]" : "bottom-4"}`}>
        <Bead as="div" data-clock radius={999} className="drop-soft flex items-center gap-2 px-4 py-2 text-[15px] font-medium text-ink" style={HID}>
          <Clock3 size={17} strokeWidth={2} className="text-ink-2" />
          <span data-clockt className="tabular-nums">0:00</span>
        </Bead>
      </span>
      {/* la decisione, sul telefono */}
      <div data-ask className={`absolute ${port ? "inset-x-0 bottom-0" : "left-[calc(50%+80px)] top-[180px]"}`} style={HID}>
        <Bead as="div" radius={24} className="drop-soft w-[330px] max-w-full p-4">
          <span className="flex items-center gap-3">
            <AppIcon size={34} still />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[14.5px] font-semibold text-ink">{f.dept.ask.t}</span>
              <span className="mt-0.5 block text-[13px] text-ink-3">{f.dept.ask.b}</span>
            </span>
          </span>
          <span className="mt-3.5 grid grid-cols-2 gap-2 text-[14.5px] font-medium">
            <span className="flex h-10 items-center justify-center rounded-full bg-[var(--hover)] text-ink-2">{f.dept.ask.no}</span>
            <Bead as="span" data-yes tint="sky" radius={999} className="drop-soft cine-sky flex h-10 items-center justify-center text-ink">
              {f.dept.ask.yes}
            </Bead>
          </span>
        </Bead>
      </div>
    </div>
  );
}

function SalesForm({ f, port }: { f: AiFilm; port: boolean }) {
  const s = f.sales;
  return (
    <div className="relative flex flex-col items-center gap-4">
      <Notif data-sn icon={<span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--accent)] text-white"><Star size={19} strokeWidth={2} /></span>} t={s.notif.t} b={s.notif.b} when="22:41" />
      <Win t={`${f.slug}.it`} w={port ? 360 : 520}>
        <div className="p-6">
          <span className="block text-[22px] font-semibold tracking-[-0.03em] text-ink">{s.form.t}</span>
          <div className="mt-4 grid gap-3">
            {s.form.f.map(([l], i) => (
              <label key={l} className="grid gap-1.5 text-[12.5px] text-ink-3">
                {l}
                <span className="flex h-11 items-center rounded-[12px] bg-[var(--hover)] px-3.5 text-[15px] text-ink">
                  <span data-ff={i} />
                </span>
              </label>
            ))}
          </div>
          <Bead as="span" data-ssend tint="sky" radius={999} className="drop-soft cine-sky mt-5 flex h-11 w-[140px] items-center justify-center text-[15px] font-medium text-ink">
            {s.form.send}
          </Bead>
        </div>
      </Win>
      <Cursor data-scur />
    </div>
  );
}

function SalesLate({ f, port }: { f: AiFilm; port: boolean }) {
  const s = f.sales;
  return (
    <div className="relative flex flex-col items-center gap-6">
      <div className={`grid gap-3 ${port ? "grid-cols-2" : "grid-cols-4"}`}>
        {s.days.map((d, i) => (
          <Bead as="div" key={d} data-day={i} radius={22} className="drop-soft flex h-[150px] w-[170px] flex-col justify-between p-4" style={HID}>
            <span className="flex items-center gap-2 text-[14px] font-semibold text-ink">
              <CalendarDays size={16} strokeWidth={2} className="text-ink-3" />
              {d}
            </span>
            {i < 3 ? (
              <Dot c={AMBER} className="text-[13px] text-ink-3">
                {i === 0 ? "22:41" : "—"}
              </Dot>
            ) : (
              <Dot c={SKY} className="text-[13px] text-ink">
                {s.quote.t}
              </Dot>
            )}
          </Bead>
        ))}
      </div>
      <Notif data-late icon={<span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--hover)] text-[15px] font-semibold text-ink-2">{s.late.from[0]}</span>} t={s.late.from} b={s.late.b} when={f.now} />
    </div>
  );
}

function SalesAuto({ f, port }: { f: AiFilm; port: boolean }) {
  const s = f.sales;
  return (
    <div className={`relative flex items-center justify-center ${port ? "flex-col gap-4" : "gap-8"}`}>
      <Bead as="div" data-lead radius={26} className="drop-soft w-[330px] p-5" style={HID}>
        <span className="flex items-center gap-3">
          <AppIcon size={38} still />
          <span className="leading-tight">
            <span className="block text-[17px] font-semibold tracking-[-0.02em] text-ink">{s.lead.t}</span>
            <span className="block text-[13px] text-ink-3">22:41</span>
          </span>
        </span>
        <span className="mt-4 grid gap-2 text-[14px]">
          {s.lead.tags.map((t, i) => (
            <span key={t} data-tag>
              <Dot c={i === 1 ? AMBER : SKY} className="text-ink">
                {t}
              </Dot>
            </span>
          ))}
        </span>
      </Bead>
      <div className="relative">
        <div data-quote className="w-[340px] rounded-[12px] bg-white p-6 text-[#1b1c20] shadow-[0_24px_60px_-28px_rgba(10,20,40,.55),0_0_0_1px_rgba(0,0,0,.06)]" style={HID}>
          <span className="flex items-baseline justify-between">
            <span className="text-[15px] font-semibold">{f.name}</span>
            <span className="text-[12px] text-[#6b6d75]">{s.quote.t}</span>
          </span>
          <span className="mt-5 grid gap-2.5 border-t border-[#e7e7ea] pt-3 text-[13px]">
            {s.quote.items.map(([a, b]) => (
              <span key={a} data-qi className="flex justify-between">
                <span>{a}</span>
                <span className="tabular-nums">{b}</span>
              </span>
            ))}
          </span>
          <span data-qt className="mt-5 flex items-baseline justify-between border-t border-[#e7e7ea] pt-3">
            <span className="text-[12px] text-[#6b6d75]">{s.quote.total[0]}</span>
            <span className="text-[19px] font-semibold tabular-nums">{s.quote.total[1]}</span>
          </span>
        </div>
        <span className="absolute -bottom-16 left-0 right-0 flex flex-col items-center gap-2">
          <span data-sent style={HID}>
            <Dot c={GREEN} className="text-[14px] font-medium text-ink">
              {s.sent}
            </Dot>
          </span>
          <span data-call style={HID}>
            <Dot c={SKY} className="text-[14px] text-ink-2">
              {s.call}
            </Dot>
          </span>
        </span>
      </div>
    </div>
  );
}

/* ───────────── il film ───────────── */

/** `embed`: dentro una scheda, a misura del contenitore, muto e senza comandi; `play` lo avvia e lo ferma, in fondo riparte. */
export function AiCinema({ k, title, embed = false, play = true }: { k: AiKey; title: string; embed?: boolean; play?: boolean }) {
  const locale = useLocale() as Locale;
  const [ans, setAns] = useState<Record<string, string> | null>(null);
  const f = useMemo(() => getAiFilm(locale, ans), [locale, ans]);
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const flags = useRef({ visible: false, paused: embed, ended: false, lifted: embed, playing: false, outro: false });
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [snd, setSnd] = useState(false);
  const [gate, setGate] = useState(false);
  const [run, setRun] = useState(0);
  const port = usePort(root);
  useFrameInsets(root, embed);
  useImmersive(playing || gate, embed);

  useEffect(() => {
    if (!embed) return;
    filmMute(true);
    return () => filmMute(false);
  }, [embed]);
  useEffect(() => {
    setSnd(soundOn());
    const off = onSound(setSnd);
    return () => void off();
  }, []);
  // Sofia chiede una volta sola per visita: le risposte restano per gli altri film dei servizi
  useEffect(() => {
    if (embed || prefersReducedMotion()) return;
    let saved: Record<string, string> | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    } catch {}
    if (saved) {
      setAns(saved);
      setRun((r) => r + 1);
      return;
    }
    flags.current.paused = true;
    setGate(true);
  }, [embed]);
  const begin = (a: Record<string, string> | null, withSound: boolean) => {
    if (withSound) setSound(true);
    if (a) {
      try {
        sessionStorage.setItem(KEY, JSON.stringify(a));
      } catch {}
    }
    const done = () => {
      setGate(false);
      setAns(a);
      flags.current = { ...flags.current, ended: false, paused: false, playing: false, outro: false };
      fx.reset();
      setRun((r) => r + 1);
    };
    if (gateRef.current) gsap.to(gateRef.current, { autoAlpha: 0, duration: 0.5, ease: "power2.out", onComplete: done });
    else done();
  };

  useGSAP(
    () => {
      const el = root.current!;
      const $ = gsap.utils.selector(el) as Q;
      const one = (s: string) => $(s)[0];
      const endCard = one("[data-end]");
      if (prefersReducedMotion()) {
        gsap.set(endCard, { autoAlpha: 1 });
        return;
      }
      const low = isLow();
      const blur = (n: number) => (low ? "blur(0px)" : `blur(${n}px)`);
      const cam = one("[data-cam]");
      const rig = one("[data-rig]");
      // ogni scena si disegna a misura fissa e si scala nella cornice, grande quanto ci sta
      const fitAll = () =>
        $("[data-fit]").forEach((e) => {
          const w = Math.max(1, e.offsetWidth);
          const h = Math.max(1, e.offsetHeight);
          const s = port ? Math.min(1.3, (cam.offsetWidth * 0.92) / w, (cam.offsetHeight * 0.84) / h) : Math.min(1.5, (cam.offsetWidth * 0.84) / w, (cam.offsetHeight * 0.8) / h);
          gsap.set(e, { scale: s, xPercent: -50, yPercent: -50 });
        });
      fitAll();
      const ro = new ResizeObserver(fitAll);
      ro.observe(cam);

      const tl = gsap.timeline({ paused: true, onUpdate: () => void (bar.current && (bar.current.style.transform = `scaleX(${tl.progress()})`)) });
      let t = 0.35;

      /* la voce: un clip per film, letto a frasi (inizio e fine di ciascuna); sul film dentro le schede della home non c'è */
      const vs = embed ? null : AI_VOICE[locale === "en" ? "en" : "it"][k];
      const au = vs && typeof Audio !== "undefined" ? new Audio(vs.src) : null;
      if (au) au.preload = "auto";
      let stopAt = 0;
      const vseg = (n: number, at: number) => {
        const sg = vs?.seg[n];
        if (!au || !sg) return 0;
        tl.call(
          () => {
            if (!soundOn() || !flags.current.playing) return;
            au.currentTime = sg[0];
            stopAt = sg[1];
            void au.play().catch(() => {});
          },
          undefined,
          at,
        );
        return sg[1] - sg[0];
      };

      /* una scritta: le parole entrano una alla volta, la parola chiave un poco dopo; poi escono insieme */
      const say = (i: number) => {
        const lines = $(`[data-say="${i}"]`);
        const dur = vseg(i, t);
        const need = t + dur + 0.3;
        lines.forEach((line, j) => {
          SplitText.create(line, { type: "words", wordsClass: "cw", ignore: "[data-kw]" });
          const u = Array.from(line.querySelectorAll<HTMLElement>(".cw, [data-kw]"));
          tl.set(line, { autoAlpha: 1 }, t);
          let at = t;
          u.forEach((w) => {
            const kw = w.hasAttribute("data-kw");
            if (kw) at += 0.08;
            tl.fromTo(w, { autoAlpha: 0, yPercent: 45, filter: blur(kw ? 12 : 8) }, { autoAlpha: 1, yPercent: 0, filter: blur(0), duration: kw ? 0.55 : 0.42, ease: "power3.out" }, at);
            at += kw ? 0.2 : 0.15;
          });
          tl.call(() => fx.whoosh(0.45, true, 0.3), undefined, t);
          const out = j === lines.length - 1 ? Math.max(at + 0.95, need) : at + 0.55;
          tl.to(u, { autoAlpha: 0, yPercent: -30, filter: blur(6), duration: 0.32, ease: "power2.in", stagger: 0.012 }, out);
          tl.set(line, { autoAlpha: 0 }, out + 0.42);
          t = out + 0.42;
        });
        t += 0.05;
      };
      /* una scena: entra con un movimento di camera, `build` la anima a partire da t0 e dice quanto dura */
      let shots = 0;
      const moves = [{ scale: 1.1, yPercent: 3 }, { scale: 0.92, xPercent: -2 }, { scale: 1.08, xPercent: 3 }, { scale: 1.12, yPercent: -2 }];
      const scene = (name: string, build: (t0: number) => number) => {
        const sc = one(`[data-sc="${name}"]`);
        const t0 = t;
        tl.set(cam, { autoAlpha: 1 }, t0).set(sc, { autoAlpha: 1 }, t0);
        tl.call(() => fx.glass(0.7), undefined, t0);
        const d = build(t0);
        if (!port) {
          const m = moves[shots++ % moves.length];
          tl.fromTo(rig, { xPercent: 0, yPercent: 0, ...m }, { scale: shots % 2 ? 0.985 : 1.02, xPercent: 0, yPercent: 0, duration: d, ease: "power2.out", immediateRender: false }, t0);
        }
        tl.to(sc, { autoAlpha: 0, duration: 0.3, ease: "power2.in" }, t0 + d - 0.3);
        tl.set(cam, { autoAlpha: 0 }, t0 + d);
        t = t0 + d + 0.15;
      };
      const pop = (q: string | HTMLElement | HTMLElement[], at: number, from: gsap.TweenVars = { scale: 0.85, y: 16 }) => tl.fromTo(q, { autoAlpha: 0, ...from }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.55, ease: "back.out(1.6)" }, at);
      /** scrive lettera per lettera, con il suono dei tasti */
      const type = (e: HTMLElement, text: string, at: number, dur: number) => {
        const o = { n: 0 };
        tl.fromTo(o, { n: 0 }, { n: text.length, duration: dur, ease: "none", immediateRender: false, onUpdate: () => void (e.textContent = text.slice(0, Math.round(o.n))) }, at);
        const n = Math.max(1, Math.floor(text.length / 2));
        for (let j = 0; j < n; j++) tl.call(() => fx.pluck(0, 0.4), undefined, at + (dur * j) / n);
      };
      /** il cursore va su un elemento (coordinate dentro il contenitore della scena) e clicca */
      const click = (cur: HTMLElement, target: HTMLElement, at: number, from?: { x: number; y: number }) => {
        const box = cur.parentElement as HTMLElement;
        const pos = () => {
          const k = box.getBoundingClientRect().width / box.offsetWidth || 1;
          const a = box.getBoundingClientRect();
          const b = target.getBoundingClientRect();
          return { x: (b.left - a.left + b.width * 0.55) / k, y: (b.top - a.top + b.height * 0.6) / k };
        };
        tl.fromTo(cur, { autoAlpha: 0, x: () => from?.x ?? box.offsetWidth * 0.9, y: () => from?.y ?? box.offsetHeight * 0.95 }, { autoAlpha: 1, x: () => pos().x, y: () => pos().y, duration: 0.7, ease: "power3.inOut", immediateRender: false }, at)
          .to(cur, { scale: 0.88, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, at + 0.72)
          .to(target, { scale: 0.95, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, at + 0.72)
          .call(() => fx.tick(1), undefined, at + 0.72);
        return at + 0.96;
      };
      const count = (e: HTMLElement, to: number, at: number, dur: number) => {
        const o = { v: 0 };
        tl.fromTo(o, { v: 0 }, { v: to, duration: dur, ease: "power2.out", immediateRender: false, onUpdate: () => void (e.textContent = Math.round(o.v).toLocaleString(locale === "en" ? "en-GB" : "it-IT")) }, at);
      };
      const bars = (q: HTMLElement[], at: number) => tl.fromTo(q, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out", stagger: 0.06 }, at);

      // a ogni riproduzione i testi scritti dal film tornano vuoti
      $("[data-cell], [data-ff]").forEach((e) => (e.textContent = ""));
      gsap.set($("[data-sc]"), { autoAlpha: 0 });
      gsap.set(cam, { autoAlpha: 0 });

      if (k === "care") {
        say(0);
        say(1);
        scene("chat", (t0) => {
          gsap.set($("[data-h1]"), { autoAlpha: 0 });
          tl.set(one("[data-h0]"), { autoAlpha: 1 }, t0);
          pop(one("[data-sc='chat'] [data-fit] > *"), t0, { scale: 0.94, y: 30 });
          pop(one("[data-q]"), t0 + 0.6).call(() => fx.bell(0, 0.7), undefined, t0 + 0.6);
          pop(one("[data-q2]"), t0 + 2.2).call(() => fx.bell(0, 0.6), undefined, t0 + 2.2);
          tl.call(() => fx.sigh(0.8), undefined, t0 + 3.6);
          return 4.4;
        });
        say(2);
        say(3);
        scene("chat", (t0) => {
          tl.set([one("[data-q2]")], { autoAlpha: 0 }, t0)
            .set(one("[data-h0]"), { autoAlpha: 0 }, t0)
            .set(one("[data-h1]"), { autoAlpha: 1 }, t0)
            .set(one("[data-q]"), { autoAlpha: 1, scale: 1, y: 0 }, t0);
          pop(one("[data-sc='chat'] [data-fit] > *"), t0, { scale: 0.96, y: 20 });
          const typ = one("[data-typ]");
          pop(typ, t0 + 0.7);
          tl.fromTo($("[data-tdot]"), { y: 0 }, { y: -4, duration: 0.25, yoyo: true, repeat: 5, stagger: 0.12, ease: "sine.inOut" }, t0 + 0.8);
          pop(one("[data-found]"), t0 + 1.2, { y: 10, scale: 0.95 }).call(() => fx.tick(0.7), undefined, t0 + 1.2);
          tl.to(typ, { autoAlpha: 0, scale: 0.9, duration: 0.2 }, t0 + 2.1);
          pop(one("[data-a]"), t0 + 2.15).call(() => fx.bell(0, 0.9), undefined, t0 + 2.15);
          pop(one("[data-track]"), t0 + 3.0, { y: 20, scale: 0.92 });
          tl.fromTo($("[data-tr]"), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.14, ease: "power3.out" }, t0 + 3.2).call(() => fx.chord([], 0.6), undefined, t0 + 3.5);
          return 5.8;
        });
        say(4);
        scene("ring", (t0) => {
          pop(one("[data-orb]"), t0 + 0.1, { scale: 0.6 });
          // l'assistente ascolta: due onde che partono dalla sfera
          $("[data-pulse]").forEach((p, i) => tl.fromTo(p, { scale: 1, opacity: 0.9 }, { scale: 1.9, opacity: 0, duration: 1.6, ease: "power2.out", repeat: 1 }, t0 + 0.4 + i * 0.8));
          $("[data-chn]").forEach((e, i) => {
            const a = -Math.PI / 2 + (i * Math.PI * 2) / 4 + Math.PI / 4;
            tl.fromTo(e, { autoAlpha: 0, x: Math.cos(a) * 120, y: Math.sin(a) * 120 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.8, ease: "expo.out" }, t0 + 0.5 + i * 0.18).call(() => fx.bell(0, 0.5), undefined, t0 + 0.5 + i * 0.18);
          });
          tl.to($("[data-cln]"), { opacity: 0.7, duration: 0.5, stagger: 0.1 }, t0 + 1.4);
          tl.fromTo($("[data-chn] [data-tile]"), { rotationY: -20, rotationX: 8 }, { rotationY: 12, rotationX: -4, duration: 3, ease: "sine.inOut" }, t0 + 0.5);
          return 3.9;
        });
        say(5);
        scene("hand", (t0) => {
          const n = one("[data-hn]");
          tl.fromTo(n, { autoAlpha: 0, y: -60, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out" }, t0 + 0.2).call(() => fx.bell(0, 0.8), undefined, t0 + 0.2);
          const c1 = click(one("[data-hcur]"), n, t0 + 1.1);
          pop(one("[data-hs]"), c1 + 0.05, { y: 24, scale: 0.94 });
          tl.fromTo($("[data-hr]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.12 }, c1 + 0.4).to(one("[data-hcur]"), { autoAlpha: 0, duration: 0.2 }, c1 + 0.3);
          return c1 - t0 + 2.4;
        });
      }

      if (k === "docs") {
        say(0);
        scene("pile", (t0) => {
          $("[data-pp]").forEach((p, i) => {
            const r = [-7, 4, -2, 6, -4, 1][i];
            tl.fromTo(p, { autoAlpha: 0, y: -340, rotation: r * 2 }, { autoAlpha: 1, y: i * -6, x: (i % 2 ? 1 : -1) * i * 5, rotation: r, duration: 0.6, ease: "power3.in" }, t0 + 0.2 + i * 0.28).call(() => fx.kick(0.35), undefined, t0 + 0.8 + i * 0.28);
          });
          pop(one("[data-pc]"), t0 + 0.6);
          count(one("[data-pn]"), 312, t0 + 0.7, 2.4);
          return 3.9;
        });
        say(1);
        scene("work", (t0) => {
          tl.set($("[data-hl], [data-flag], [data-row-bg], [data-st]"), { autoAlpha: 0 }, t0).set(one("[data-dpap]"), { autoAlpha: 1 }, t0);
          pop(one("[data-sc='work'] [data-fit] > *"), t0, { scale: 0.96, y: 20 });
          const cells = $("[data-cell]");
          tl.set(one("[data-caret]"), { autoAlpha: 1 }, t0 + 0.6).to(one("[data-caret]"), { autoAlpha: 0, duration: 0.01, repeat: 7, yoyo: true, repeatDelay: 0.24 }, t0 + 0.6);
          type(cells[0], f.docs.sup, t0 + 0.9, 1.4);
          type(cells[1], "318", t0 + 2.5, 0.5);
          type(cells[2], f.docs.order, t0 + 3.2, 0.8);
          type(cells[3], f.docs.doc.total[1].replace(/\s?€/, ""), t0 + 4.2, 0.7);
          tl.set(one("[data-caret]"), { autoAlpha: 0 }, t0 + 5);
          return 5.6;
        });
        say(2);
        say(3);
        scene("work", (t0) => {
          const cells = $("[data-cell]");
          tl.call(() => cells.forEach((c) => (c.textContent = "")), undefined, t0);
          pop(one("[data-sc='work'] [data-fit] > *"), t0, { scale: 0.96, y: 20 });
          const scan = one("[data-scan]");
          tl.fromTo(scan, { autoAlpha: 1, y: -30 }, { y: 380, duration: 1.4, ease: "sine.inOut" }, t0 + 0.4).to(scan, { autoAlpha: 0, duration: 0.2 }, t0 + 1.8).call(() => fx.riser(1.4), undefined, t0 + 0.4);
          // ogni campo letto si accende sul foglio e passa nella riga del gestionale
          const keys = ["sup", "no", "price", "total"] as const;
          const vals = [f.docs.sup, "318", f.docs.order, f.docs.doc.total[1].replace(/\s?€/, "")];
          keys.forEach((kk, i) => {
            const hl = one(`[data-hl="${kk}"]`);
            const src = one(`[data-dpap] [data-f="${kk}"]`);
            const at = t0 + 0.7 + i * 0.32;
            tl.call(
              () => {
                const pb = (hl.parentElement as HTMLElement).getBoundingClientRect();
                const sb = src.getBoundingClientRect();
                const s = pb.width / (hl.parentElement as HTMLElement).offsetWidth || 1;
                gsap.set(hl, { left: (sb.left - pb.left) / s - 5, top: (sb.top - pb.top) / s - 3, width: sb.width / s + 10, height: sb.height / s + 6 });
              },
              undefined,
              at - 0.01,
            );
            tl.fromTo(hl, { autoAlpha: 0, scale: 1.15 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at).call(() => fx.tick(0.5), undefined, at);
            if (kk !== "price") tl.to(hl, { autoAlpha: 0, duration: 0.4 }, at + 1.6);
            const ci = i === 2 ? 2 : i === 3 ? 3 : i;
            tl.call(() => void (cells[ci].textContent = vals[i]), undefined, at + 0.25).fromTo(cells[ci], { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.3 }, at + 0.25);
          });
          pop(one("[data-st]"), t0 + 2.2, { scale: 0.4 }).call(() => fx.chord([], 0.5), undefined, t0 + 2.2);
          tl.fromTo(one("[data-flag]"), { autoAlpha: 0, y: 20, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, t0 + 2.9).call(() => fx.bell(0, 0.8), undefined, t0 + 2.9);
          return 5.4;
        });
        say(4);
        scene("day", (t0) => {
          pop(one("[data-sc='day'] [data-fit] > *"), t0 + 0.1, { scale: 0.92, y: 24 });
          count(one("[data-sc='day'] [data-big]"), 37, t0 + 0.4, 1.6);
          bars($("[data-sc='day'] [data-bar]"), t0 + 0.5);
          tl.call(() => fx.chord([], 0.6), undefined, t0 + 1.9);
          return 3.4;
        });
      }

      if (k === "dept") {
        say(0);
        scene("mail", (t0) => {
          pop(one("[data-sc='mail'] [data-fit] > *"), t0, { scale: 0.95, y: 24 });
          tl.fromTo($("[data-ml]"), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.45, stagger: 0.1, ease: "power3.out" }, t0 + 0.3).call(() => fx.bell(0, 0.6), undefined, t0 + 0.3);
          tl.to(one("[data-ml='0']"), { backgroundColor: "color-mix(in srgb, #5ec4ff 20%, transparent)", duration: 0.3 }, t0 + 1.3).call(() => fx.tick(0.8), undefined, t0 + 1.3);
          tl.fromTo(one("[data-mo]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, t0 + 1.5);
          return 4.3;
        });
        say(1);
        const flow = (t0: number, auto: boolean) => {
          const st = $("[data-stn]");
          const fill = one("[data-fill]");
          tl.set($("[data-sc='flow'] [data-ok]"), { autoAlpha: 0 }, t0).set(fill, port ? { scaleY: 0 } : { scaleX: 0 }, t0).set([one("[data-ask]"), one("[data-agent]"), one("[data-fcur]"), one("[data-clock]")], { autoAlpha: 0 }, t0);
          tl.fromTo(st, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, t0 + 0.1);
          tl.fromTo($("[data-sc='flow'] [data-tile]"), { rotationY: -18, rotationX: 8 }, { rotationY: 10, rotationX: -4, duration: auto ? 6 : 4.4, ease: "sine.inOut" }, t0);
          const pos = (i: number) => {
            const box = st[0].parentElement as HTMLElement;
            const s = box.getBoundingClientRect().width / box.offsetWidth || 1;
            const a = box.getBoundingClientRect();
            const b = (st[i].querySelector("[data-tile]") as HTMLElement).getBoundingClientRect();
            return { x: (b.left - a.left + b.width / 2) / s, y: (b.top - a.top + b.height / 2) / s };
          };
          if (!auto) {
            const cur = one("[data-fcur]");
            const clk = one("[data-clockt]");
            pop(one("[data-clock]"), t0 + 0.4);
            const o = { m: 0 };
            tl.fromTo(o, { m: 0 }, { m: 120, duration: 3.6, ease: "none", immediateRender: false, onUpdate: () => void (clk.textContent = `${Math.floor(o.m / 60)}:${String(Math.floor(o.m % 60)).padStart(2, "0")}`) }, t0 + 0.5);
            tl.set(cur, { autoAlpha: 1, x: () => pos(0).x, y: () => pos(0).y + 30 }, t0 + 0.6);
            [1, 2, 3].forEach((i) => tl.to(cur, { x: () => pos(i).x, y: () => pos(i).y + 30, duration: 1, ease: "power1.inOut" }, t0 + 0.6 + (i - 1) * 1.1).call(() => fx.tick(0.5), undefined, t0 + 1.6 + (i - 1) * 1.1));
            tl.call(() => fx.sigh(0.6), undefined, t0 + 4);
            return 4.6;
          }
          const ag = one("[data-agent]");
          tl.set(ag, { autoAlpha: 1, left: () => pos(0).x, top: () => pos(0).y }, t0 + 0.5);
          const go = (i: number, at: number) => {
            tl.to(ag, { left: () => pos(i).x, top: () => pos(i).y, duration: 0.45, ease: "power3.inOut" }, at).to(fill, port ? { scaleY: i / 3, duration: 0.45, ease: "power3.inOut" } : { scaleX: i / 3, duration: 0.45, ease: "power3.inOut" }, at);
          };
          const ok = (i: number, at: number) => pop(st[i].querySelector("[data-ok]") as HTMLElement, at, { scale: 0.3 }).call(() => fx.bell(0, 0.6), undefined, at);
          ok(0, t0 + 0.7);
          go(1, t0 + 0.9);
          ok(1, t0 + 1.35);
          go(2, t0 + 1.55);
          // la merce c'è, lo sconto no: chiede a una persona
          tl.fromTo(one("[data-ask]"), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, t0 + 2.1).call(() => fx.bell(0, 0.9), undefined, t0 + 2.1);
          const yes = one("[data-yes]");
          tl.to(yes, { scale: 0.92, duration: 0.12, yoyo: true, repeat: 1 }, t0 + 3.2).call(() => fx.tick(1), undefined, t0 + 3.2).to(one("[data-ask]"), { autoAlpha: 0, y: -14, duration: 0.35, ease: "power2.in" }, t0 + 3.5);
          ok(2, t0 + 3.6);
          go(3, t0 + 3.8);
          ok(3, t0 + 4.25);
          tl.call(() => fx.chord([], 0.7), undefined, t0 + 4.3);
          return 5.6;
        };
        scene("flow", (t0) => flow(t0, false));
        say(2);
        scene("flow", (t0) => flow(t0, true));
        say(3);
        scene("day", (t0) => {
          pop(one("[data-sc='day'] [data-fit] > *"), t0 + 0.1, { scale: 0.92, y: 24 });
          count(one("[data-sc='day'] [data-big]"), 14, t0 + 0.4, 1.4);
          bars($("[data-sc='day'] [data-bar]"), t0 + 0.5);
          tl.call(() => fx.chord([], 0.6), undefined, t0 + 1.8);
          return 3.4;
        });
      }

      if (k === "sales") {
        say(0);
        scene("form", (t0) => {
          tl.set(one("[data-sn]"), { autoAlpha: 0 }, t0);
          pop(one("[data-sc='form'] [data-fit] > * > :nth-child(2)"), t0, { scale: 0.95, y: 24 });
          const ff = $("[data-ff]");
          f.sales.form.f.forEach(([, v], i) => type(ff[i], v, t0 + 0.5 + i * 0.85, 0.7));
          const c1 = click(one("[data-scur]"), one("[data-ssend]"), t0 + 2.9);
          tl.fromTo(one("[data-sn]"), { autoAlpha: 0, y: -50, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out" }, c1 + 0.2).call(() => fx.bell(0, 0.9), undefined, c1 + 0.2).to(one("[data-scur]"), { autoAlpha: 0, duration: 0.2 }, c1);
          return c1 - t0 + 1.8;
        });
        say(1);
        scene("late", (t0) => {
          tl.set(one("[data-late]"), { autoAlpha: 0 }, t0);
          $("[data-day]").forEach((d, i) => pop(d, t0 + 0.2 + i * 0.55, { y: 20, scale: 0.94 }).call(() => fx.tick(0.5), undefined, t0 + 0.2 + i * 0.55));
          tl.fromTo(one("[data-late]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out" }, t0 + 2.8).call(() => fx.sigh(0.7), undefined, t0 + 3);
          return 4.6;
        });
        say(2);
        say(3);
        scene("auto", (t0) => {
          pop(one("[data-lead]"), t0 + 0.1, { y: 20, scale: 0.94 });
          tl.fromTo($("[data-tag]"), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.25, ease: "power3.out" }, t0 + 0.6).call(() => fx.tick(0.6), undefined, t0 + 0.6);
          pop(one("[data-quote]"), t0 + 1.6, { y: 30, scale: 0.94 }).call(() => fx.glass(0.8), undefined, t0 + 1.6);
          tl.fromTo($("[data-qi], [data-qt]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.2, ease: "power3.out" }, t0 + 1.9);
          tl.to(one("[data-quote]"), { x: port ? 0 : 40, y: -18, rotation: 2, scale: 0.92, duration: 0.5, ease: "power3.in" }, t0 + 3.3).to(one("[data-quote]"), { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: "power3.out" }, t0 + 3.8).call(() => fx.whoosh(0.5, true, 0.8), undefined, t0 + 3.3);
          pop(one("[data-sent]"), t0 + 3.9, { y: 10, scale: 0.9 }).call(() => fx.chord([], 0.8), undefined, t0 + 3.9);
          pop(one("[data-call]"), t0 + 4.5, { y: 10, scale: 0.9 });
          return 6.2;
        });
        say(4);
      }

      // chiusura: la frase del servizio, poi il nome
      const eh = one("[data-eh]");
      SplitText.create(eh, { type: "words", wordsClass: "cw", ignore: "[data-kw]" });
      const eu = Array.from(eh.querySelectorAll<HTMLElement>(".cw, [data-kw]"));
      tl.set(endCard, { autoAlpha: 1 }, t);
      eu.forEach((w, i) => tl.fromTo(w, { autoAlpha: 0, yPercent: 45, filter: blur(10) }, { autoAlpha: 1, yPercent: 0, filter: blur(0), duration: 0.5, ease: "power3.out" }, t + i * 0.16));
      tl.call(() => fx.shine(0.8), undefined, t);
      const edur = vseg(f[k].say.length, t);
      t += Math.max(eu.length * 0.16 + 1.6, edur + 0.7);
      tl.to(eu, { autoAlpha: 0, yPercent: -30, filter: blur(6), duration: 0.35, ease: "power2.in" }, t);
      t += 0.45;
      const logo = one("[data-logo]");
      tl.set(one("[data-end2]"), { autoAlpha: 1 }, t).fromTo(logo, { autoAlpha: 0, scale: 0.9, filter: blur(14) }, { autoAlpha: 1, scale: 1, filter: blur(0), duration: 1, ease: "expo.out" }, t);
      t += 2.2;
      tl.set({}, {}, t);

      // sulla pagina, a film finito si scende alla prima sezione scritta
      if (!embed)
        tl.call(
          () => {
            const fl = flags.current;
            if (!fl.playing || fl.outro) return;
            const nx = el.nextElementSibling as HTMLElement | null;
            if (!nx || el.getBoundingClientRect().top < -40 || el.getBoundingClientRect().top > innerHeight * 0.4) return;
            fl.outro = true;
            const y = nx.getBoundingClientRect().top + scrollY + 18;
            const l = getLenis();
            if (l) l.scrollTo(y, { duration: 2.2, easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) });
            else scrollToY(y);
          },
          undefined,
          t - 0.6,
        );

      /* il tempo lo muoviamo noi, con un passo massimo: se il telefono rallenta, il film rallenta con lui invece di saltare */
      const drive = (_t: number, dt: number) => {
        if (!flags.current.playing) return;
        if (au) {
          au.muted = !soundOn();
          if (!au.paused && au.currentTime >= stopAt) au.pause();
        }
        const next = Math.min(tl.duration(), tl.time() + Math.min(dt, 34) / 1000);
        tl.time(next);
        if (next >= tl.duration()) {
          flags.current.ended = true;
          flags.current.playing = false;
          setEnded(true);
          setPlaying(false);
        }
      };
      gsap.ticker.add(drive);
      const go = () => {
        const fl = flags.current;
        const on = (fl.visible || fl.outro) && fl.lifted && !fl.paused && !fl.ended;
        if (on !== fl.playing) fx.chill(on);
        if (au) {
          if (!on) au.pause();
          else if (soundOn() && au.currentTime > 0 && au.currentTime < stopAt) void au.play().catch(() => {});
        }
        fl.playing = on;
        setPlaying(on);
      };
      const io = new IntersectionObserver(
        ([en]) => {
          flags.current.visible = en.isIntersecting;
          go();
        },
        { threshold: embed ? 0.3 : 0.55 },
      );
      io.observe(el);
      if (embed) go();
      else
        onIntroLift(() => {
          flags.current.lifted = true;
          go();
        });
      (el as unknown as { __go: () => void }).__go = go;
      return () => {
        ro.disconnect();
        io.disconnect();
        gsap.ticker.remove(drive);
        au?.pause();
        fx.chill(false);
      };
    },
    { scope: root, dependencies: [locale, run, port, k], revertOnUpdate: true },
  );

  useEffect(() => {
    if (!embed) return;
    flags.current.paused = !play;
    (root.current as unknown as { __go?: () => void } | null)?.__go?.();
  }, [embed, play]);
  const replay = () => {
    flags.current = { ...flags.current, ended: false, paused: false, playing: false, outro: false };
    setEnded(false);
    fx.reset();
    setRun((r) => r + 1);
  };
  useEffect(() => {
    if (!embed || !ended) return;
    const id = window.setTimeout(() => !flags.current.paused && replay(), 2200);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embed, ended]);
  const toggle = () => {
    if (flags.current.ended) return;
    flags.current.paused = flags.current.playing;
    (root.current as unknown as { __go: () => void }).__go();
  };

  const say = f[k].say;
  const sc = (name: string, children: ReactNode) => (
    <div key={name} data-sc={name} className="absolute inset-0" style={HID}>
      <div data-fit className="absolute left-1/2 top-1/2 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
  return (
    <section ref={root} className={embed ? "relative h-full w-full [container-type:size]" : "relative h-svh min-h-[560px] [container-type:size]"} aria-label={title} style={{ "--ft": "84px", "--fb": "16px" } as CSSProperties}>
      {!embed && <h1 className="sr-only">{title}</h1>}
      <div key={run} className={embed ? "cine-film cine-acr absolute inset-0 overflow-hidden" : "cine-film cine-acr absolute overflow-hidden rounded-[34px] shadow-[inset_0_0_0_1px_var(--hair-strong)] transition-[top,bottom] duration-[800ms] ease-[cubic-bezier(.22,1,.36,1)] max-md:left-2 max-md:right-2 md:left-4 md:right-4"} style={embed ? undefined : { top: "var(--ft)", bottom: "var(--fb)" }}>
        {say.map((s, i) =>
          s.split("|").map((x, j) => (
            <p key={`${i}-${j}`} data-say={i} className={CAPS} style={{ ...HID, fontSize: fitLine(x, "clamp(34px,6.4cqw,108px)") }}>
              <Kw text={x} />
            </p>
          )),
        )}
        <div data-rig className="absolute inset-0 will-change-transform">
          <div data-cam className="absolute inset-0" style={HID}>
            {k === "care" && (
              <>
                {sc("chat", <CareChat f={f} port={port} />)}
                {sc("ring", <CareRing f={f} port={port} />)}
                {sc("hand", <CareHand f={f} />)}
              </>
            )}
            {k === "docs" && (
              <>
                {sc("pile", <DocsPile f={f} />)}
                {sc("work", <DocsWork f={f} port={port} />)}
                {sc("day", <DayCard t={f.docs.day.t} big={f.docs.day.ok[0]} label={f.docs.day.ok[1]} rows={[[AMBER, f.docs.day.check[0], f.docs.day.check[1]]]} bars={[46, 58, 52, 70, 88]} days={f.dept.day.days} />)}
              </>
            )}
            {k === "dept" && (
              <>
                {sc("mail", <DeptMail f={f} port={port} />)}
                {sc("flow", <DeptFlow f={f} port={port} />)}
                {sc("day", <DayCard t={f.dept.day.t} big={f.dept.day.n} label={f.dept.day.l} rows={[[AMBER, "2", f.dept.day.wait.replace(/^2\s/, "")]]} bars={[40, 55, 48, 66, 84]} days={f.dept.day.days} />)}
              </>
            )}
            {k === "sales" && (
              <>
                {sc("form", <SalesForm f={f} port={port} />)}
                {sc("late", <SalesLate f={f} port={port} />)}
                {sc("auto", <SalesAuto f={f} port={port} />)}
              </>
            )}
          </div>
        </div>
        <div data-end className="absolute inset-0 flex flex-col items-center justify-center" style={HID}>
          <p data-eh className="mx-auto whitespace-nowrap px-6 text-center font-medium leading-[1.16] tracking-[-0.045em] [word-spacing:0.16em] cine-fg" style={{ fontSize: fitLine(f[k].end, "clamp(38px,6.6cqw,108px)") }}>
            <Kw text={f[k].end} />
          </p>
        </div>
        <div data-end2 className="absolute inset-0 flex flex-col items-center justify-center" style={HID}>
          <div data-logo className="[--logo-size:clamp(46px,10.5cqw,136px)]" style={HID}>
            <Wordmark />
          </div>
        </div>
        {gate && (
          <div ref={gateRef} className="absolute inset-0 z-30">
            <FilmIntake en={locale === "en"} copy={getAiIntake(locale === "en")} onDone={(a, s) => begin(a, s)} onSkip={(s) => begin(null, s)} />
          </div>
        )}
        {!embed && !prefersReducedMotion() && (
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center px-5">
            <Bead as="div" radius={24} className="cine-fg relative flex h-12 items-center gap-1 overflow-hidden px-1.5">
              <button type="button" onClick={ended ? replay : toggle} aria-label={ended ? f.ctl.replay : playing ? f.ctl.pause : f.ctl.play} className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover)]">
                {ended ? <RotateCcw size={18} strokeWidth={1.9} /> : playing ? <Pause size={18} strokeWidth={1.9} /> : <Play size={18} strokeWidth={1.9} />}
              </button>
              <span className="relative mx-1 block h-[3px] w-[clamp(96px,22cqw,200px)] overflow-hidden rounded-full bg-[var(--hair-strong)]">
                <span ref={bar} className="absolute inset-0 origin-left bg-[var(--accent)]" style={{ transform: "scaleX(0)" }} />
              </span>
              <button type="button" onClick={() => setSound(!snd)} aria-label={snd ? f.ctl.on : f.ctl.off} className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover)]">
                {snd ? <Volume2 size={18} strokeWidth={1.9} /> : <VolumeX size={18} strokeWidth={1.9} />}
              </button>
            </Bead>
          </div>
        )}
      </div>
    </section>
  );
}
