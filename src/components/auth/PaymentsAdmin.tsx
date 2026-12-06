"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { Bead } from "@/components/glass/Bead";
import { deletePayment, savePayment } from "@/app/[locale]/login/actions";
import { euro, type Payment } from "@/lib/client-shared";
import { Area, Inp, Pick } from "./ReportsAdmin";

const COLOR = { open: "#f5a524", paid: "#30d158", canceled: "#8a9aa5" } as const;
const LABEL = { open: "Da pagare", paid: "Pagato", canceled: "Annullato" } as const;
const ib = "no-ring flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink";

type Draft = { id: string; slug: string; title: string; detail: string; amount: string; email: string; due: string; status: "open" | "canceled" };

function PayForm({ p, clients, onClose }: { p?: Payment; clients: { email: string; name: string }[]; onClose: () => void }) {
  const router = useRouter();
  const [d, setD] = useState<Draft>({
    id: p?.id ?? "",
    slug: p?.slug ?? "",
    title: p?.title ?? "",
    detail: p?.detail ?? "",
    amount: p ? (p.amount / 100).toFixed(2).replace(".", ",") : "",
    email: p?.email ?? "",
    due: p?.due ?? "",
    status: p?.status === "canceled" ? "canceled" : "open",
  });
  const [err, setErr] = useState("");
  const [busy, start] = useTransition();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const who = ["", ...clients.map((c) => c.email)];
  return (
    <form
      className="mt-3 grid gap-4 rounded-[28px] p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setErr("");
          const r = await savePayment(JSON.stringify(d));
          if (!r.ok) return setErr(r.error);
          router.refresh();
          onClose();
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Inp label="Causale" value={d.title} onChange={(v) => set("title", v)} />
        <Inp label="Importo (€)" value={d.amount} onChange={(v) => set("amount", v)} mono />
        <Pick label="Cliente" value={who.includes(d.email) ? d.email : ""} list={who} onChange={(v) => set("email", v)} show={(v) => (v ? `${clients.find((c) => c.email === v)?.name} · ${v}` : "Chiunque abbia il link")} />
        <Inp label="Scadenza" value={d.due} onChange={(v) => set("due", v)} type="date" mono />
        <Inp label="URL (vuoto = casuale)" value={d.slug} onChange={(v) => set("slug", v)} prefix="/paga/" mono />
        <Pick label="Stato" value={d.status} list={["open", "canceled"] as const} onChange={(v) => set("status", v)} show={(v) => LABEL[v]} />
      </div>
      <Area label="Dettaglio" value={d.detail} onChange={(v) => set("detail", v)} rows={2} />
      <div className="flex items-center gap-3">
        <Bead as="button" type="submit" tint="sky" radius={999} disabled={busy} className="no-ring flex h-12 min-w-[120px] items-center justify-center px-6 text-[15px] font-semibold text-ink disabled:opacity-60">
          {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : "Salva"}
        </Bead>
        <button type="button" onClick={onClose} className="no-ring h-12 rounded-full px-4 text-[15px] text-ink-2 hover:text-ink">
          Annulla
        </button>
        <p role="alert" className="ml-auto text-[13.5px] text-[#e5484d]">
          {err}
        </p>
      </div>
    </form>
  );
}

function Row({ p, clients, editing, onEdit, onClose }: { p: Payment; clients: { email: string; name: string }[]; editing: boolean; onEdit: () => void; onClose: () => void }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState(false);
  const [err, setErr] = useState("");
  const [, start] = useTransition();
  const href = `/paga/${p.slug}`;
  const who = p.email ? clients.find((c) => c.email === p.email)?.name || p.email : p.payer || "";
  return (
    <li>
      <Bead as="div" radius={26} className="flex items-center gap-3 p-3 pr-2">
        <span aria-hidden className="ml-1 h-2 w-2 shrink-0 rounded-full" style={{ background: COLOR[p.status] }} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-semibold text-ink">
            {euro(p.amount)} <span className="font-normal text-ink-2">· {p.title}</span>
          </p>
          <p className="truncate text-[13.5px] text-ink-2">
            {LABEL[p.status]}
            {p.paidAt ? ` ${new Date(p.paidAt).toLocaleDateString("it-IT")}` : ""}
            {who ? ` · ${who}` : ""}
            {p.free ? " · importo libero" : ` · ${href}`}
            {err ? ` · ${err}` : ""}
          </p>
        </div>
        {!p.free && (
          <>
            <button
              type="button"
              className={ib}
              aria-label="Copia link"
              onClick={() =>
                void navigator.clipboard?.writeText(`${location.origin}${href}`).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1200);
                })
              }
            >
              {copied ? <Check size={17} strokeWidth={1.9} /> : <Copy size={17} strokeWidth={1.7} />}
            </button>
            <a href={href} target="_blank" rel="noopener noreferrer" className={ib} aria-label="Apri">
              <ArrowUpRight size={18} strokeWidth={1.8} />
            </a>
          </>
        )}
        {p.status !== "paid" && (
          <>
            <button type="button" className={ib} aria-label="Modifica" onClick={editing ? onClose : onEdit}>
              <Pencil size={16} strokeWidth={1.7} />
            </button>
            <button
              type="button"
              aria-label="Elimina"
              className={`${ib} ${ask ? "!text-[#e5484d]" : ""}`}
              onClick={() => {
                if (!ask) {
                  setAsk(true);
                  setTimeout(() => setAsk(false), 2500);
                  return;
                }
                start(async () => {
                  const r = await deletePayment(p.id);
                  if (!r.ok) setErr(r.error);
                  router.refresh();
                });
              }}
            >
              <Trash2 size={16} strokeWidth={1.7} />
            </button>
          </>
        )}
      </Bead>
      {editing && <PayForm p={p} clients={clients} onClose={onClose} />}
    </li>
  );
}

export function PaymentsAdmin({ payments, clients, stripe }: { payments: Payment[]; clients: { email: string; name: string }[]; stripe: { ready: boolean; live: boolean; webhook: boolean } }) {
  const [edit, setEdit] = useState<string | null>(null);
  const paid = payments.filter((p) => p.status === "paid").reduce((a, p) => a + p.amount, 0);
  const open = payments.filter((p) => p.status === "open").reduce((a, p) => a + p.amount, 0);
  const sorted = [...payments].sort((a, b) => (b.paidAt ?? b.created).localeCompare(a.paidAt ?? a.created));
  return (
    <>
      <div className="mt-12 flex items-center justify-between">
        <h2 className="text-[22px] font-semibold tracking-[-0.03em] text-ink">Pagamenti</h2>
        <Bead as="button" type="button" tint="sky" radius={999} onClick={() => setEdit(edit === "new" ? null : "new")} aria-label="Nuova richiesta di pagamento" className="no-ring flex h-11 w-11 items-center justify-center text-ink">
          <Plus size={20} strokeWidth={1.9} className={`transition-transform duration-300 ${edit === "new" ? "rotate-45" : ""}`} />
        </Bead>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 pl-2 text-[13.5px] text-ink-2">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: stripe.ready ? (stripe.live ? "#30d158" : "#f5a524") : "#8a9aa5" }} />
          {stripe.ready ? (stripe.live ? "Stripe attivo" : "Stripe in modalita' test") : "Stripe non configurato"}
        </span>
        {stripe.ready && (
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: stripe.webhook ? "#30d158" : "#f5a524" }} />
            {stripe.webhook ? "Webhook attivo" : "Webhook non configurato"}
          </span>
        )}
        <span>Incassato {euro(paid)}</span>
        <span>Da incassare {euro(open)}</span>
        <a href="/paga" target="_blank" rel="noopener noreferrer" className="text-ink underline-offset-4 hover:underline">
          /paga
        </a>
      </p>
      {edit === "new" && <PayForm clients={clients} onClose={() => setEdit(null)} />}
      <ul className="mt-4 grid gap-3">
        {sorted.map((p) => (
          <Row key={p.id + p.status} p={p} clients={clients} editing={edit === p.id} onEdit={() => setEdit(p.id)} onClose={() => setEdit(null)} />
        ))}
      </ul>
    </>
  );
}
