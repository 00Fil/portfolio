"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Pencil, Plus, Trash2, X } from "lucide-react";
import { Bead } from "@/components/glass/Bead";
import { deleteClient, saveClient, setRequestStatus } from "@/app/[locale]/login/actions";
import type { Client } from "@/lib/client-shared";
import { Area, Inp, Pick } from "./ReportsAdmin";

export type AdminClient = Omit<Client, "hash"> & { id: string; env?: boolean };
export type AdminRequest = { id: string; email: string; title: string; body: string; priority: string; status: string; created: string; note?: string };

const PHASES = ["0", "1", "2", "3", "4"] as const;
const PHASE_NAME = ["Analisi", "Pianificazione", "Sviluppo", "Collaudo e rilascio", "Assistenza"];
const ST = ["new", "review", "doing", "done"] as const;
const ST_LABEL = { new: "Ricevuta", review: "In valutazione", doing: "In lavorazione", done: "Completata" } as const;
const ST_COLOR = { new: "#5ec4ff", review: "#f5a524", doing: "#ff8a3d", done: "#30d158" } as const;
const ib = "no-ring flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink";
const small = "no-ring inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--fg,#000)_8%,transparent)] px-2.5 py-1 text-[12px] font-medium text-ink";
const today = () => new Date().toISOString().slice(0, 10);

type Draft = {
  id: string;
  name: string;
  email: string;
  password: string;
  project: string;
  phase: (typeof PHASES)[number];
  progress: string;
  preview: string;
  version: string;
  next: { label: string; date: string };
  updates: { date: string; text: string }[];
  docs: { label: string; url: string; meta: string }[];
};

function ClientForm({ c, onClose }: { c?: AdminClient; onClose: () => void }) {
  const router = useRouter();
  const [d, setD] = useState<Draft>({
    id: c?.id ?? "",
    name: c?.name ?? "",
    email: c?.email ?? "",
    password: "",
    project: c?.project ?? "",
    phase: String(c?.phase ?? 0) as Draft["phase"],
    progress: String(c?.progress ?? 0),
    preview: c?.preview ?? "",
    version: c?.version ?? "",
    next: { label: c?.next?.label ?? "", date: c?.next?.date ?? "" },
    updates: c?.updates ?? [],
    docs: (c?.docs ?? []).map((x) => ({ label: x.label, url: x.url, meta: x.meta ?? "" })),
  });
  const [err, setErr] = useState("");
  const [busy, start] = useTransition();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  return (
    <form
      className="mt-3 grid gap-4 rounded-[28px] p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setErr("");
          const r = await saveClient(JSON.stringify(d));
          if (!r.ok) return setErr(r.error);
          router.refresh();
          onClose();
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Inp label="Nome" value={d.name} onChange={(v) => set("name", v)} />
        <Inp label="Email di accesso" value={d.email} onChange={(v) => set("email", v)} mono />
        <Inp label={c ? "Nuova password (vuoto = invariata)" : "Password"} value={d.password} onChange={(v) => set("password", v)} type="password" mono />
        <Inp label="Progetto" value={d.project} onChange={(v) => set("project", v)} />
        <Pick label="Fase" value={d.phase} list={PHASES} onChange={(v) => set("phase", v)} show={(v) => `${Number(v) + 1} · ${PHASE_NAME[Number(v)]}`} />
        <Inp label="Avanzamento %" value={d.progress} onChange={(v) => set("progress", v)} type="number" mono />
        <Inp label="Versione da provare (URL)" value={d.preview} onChange={(v) => set("preview", v)} mono />
        <Inp label="Numero versione" value={d.version} onChange={(v) => set("version", v)} mono />
        <Inp label="Prossimo traguardo" value={d.next.label} onChange={(v) => set("next", { ...d.next, label: v })} />
        <Inp label="Data traguardo" value={d.next.date} onChange={(v) => set("next", { ...d.next, date: v })} type="date" mono />
      </div>

      <div className="flex items-center justify-between px-2">
        <span className="text-[12.5px] font-medium text-ink-2">Aggiornamenti · {d.updates.length}</span>
        <button type="button" className={small} onClick={() => set("updates", [{ date: today(), text: "" }, ...d.updates])}>
          <Plus size={13} strokeWidth={2} /> Aggiungi
        </button>
      </div>
      {d.updates.map((u, i) => (
        <div key={i} className="grid grid-cols-[140px_minmax(0,1fr)_auto] items-end gap-2">
          <Inp label="Data" value={u.date} onChange={(v) => set("updates", d.updates.map((x, j) => (j === i ? { ...x, date: v } : x)))} type="date" mono />
          <Inp label="Testo" value={u.text} onChange={(v) => set("updates", d.updates.map((x, j) => (j === i ? { ...x, text: v } : x)))} />
          <button type="button" aria-label="Rimuovi" className={ib} onClick={() => set("updates", d.updates.filter((_, j) => j !== i))}>
            <X size={16} />
          </button>
        </div>
      ))}

      <div className="flex items-center justify-between px-2">
        <span className="text-[12.5px] font-medium text-ink-2">Documenti · {d.docs.length}</span>
        <button type="button" className={small} onClick={() => set("docs", [...d.docs, { label: "", url: "", meta: "" }])}>
          <Plus size={13} strokeWidth={2} /> Aggiungi
        </button>
      </div>
      {d.docs.map((x, i) => (
        <div key={i} className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_110px_auto]">
          <Inp label="Nome" value={x.label} onChange={(v) => set("docs", d.docs.map((y, j) => (j === i ? { ...y, label: v } : y)))} />
          <Inp label="Link (https:// o /r/...)" value={x.url} onChange={(v) => set("docs", d.docs.map((y, j) => (j === i ? { ...y, url: v } : y)))} mono />
          <Inp label="Nota" value={x.meta} onChange={(v) => set("docs", d.docs.map((y, j) => (j === i ? { ...y, meta: v } : y)))} />
          <button type="button" aria-label="Rimuovi" className={ib} onClick={() => set("docs", d.docs.filter((_, j) => j !== i))}>
            <X size={16} />
          </button>
        </div>
      ))}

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

function RequestRow({ r }: { r: AdminRequest }) {
  const router = useRouter();
  const [note, setNote] = useState(r.note ?? "");
  const [busy, start] = useTransition();
  const st = (ST as readonly string[]).includes(r.status) ? (r.status as (typeof ST)[number]) : "new";
  const save = (status: string) =>
    start(async () => {
      await setRequestStatus(r.id, status, note);
      router.refresh();
    });
  return (
    <li className="grid gap-2 rounded-[18px] p-3 shadow-[inset_0_0_0_1px_var(--hair,rgba(0,0,0,.08))]">
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: ST_COLOR[st] }} />
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-semibold text-ink">{r.title}</p>
          <p className="mt-1 whitespace-pre-wrap text-[13.5px] leading-snug text-ink-2">{r.body}</p>
          <p className="mt-1 text-[12px] text-ink-3">
            {new Date(r.created).toLocaleDateString("it-IT")} · priorita&apos; {r.priority}
          </p>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-end">
        <Pick label="Stato" value={st} list={ST} onChange={(v) => save(v)} show={(v) => ST_LABEL[v]} />
        <Inp label="Nota per il cliente" value={note} onChange={setNote} />
        <button type="button" disabled={busy} onClick={() => save(st)} className="no-ring h-11 rounded-full px-4 text-[13.5px] font-medium text-ink disabled:opacity-50">
          Salva nota
        </button>
      </div>
    </li>
  );
}

function Row({ c, requests, editing, onEdit, onClose }: { c: AdminClient; requests: AdminRequest[]; editing: boolean; onEdit: () => void; onClose: () => void }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const pending = requests.filter((r) => r.status !== "done").length;
  return (
    <li>
      <Bead as="div" radius={26} className="flex items-center gap-3 p-3 pr-2">
        <span aria-hidden className="ml-1 h-2 w-2 shrink-0 rounded-full" style={{ background: pending ? "#f5a524" : "#30d158" }} />
        <button type="button" className="no-ring min-w-0 flex-1 text-left" onClick={() => setOpen(!open)}>
          <p className="truncate text-[16px] font-semibold text-ink">{c.name}</p>
          <p className="truncate text-[13.5px] text-ink-2">
            {c.email}
            {c.project ? ` · ${c.project}` : ""} · {requests.length} richieste{pending ? `, ${pending} aperte` : ""}
          </p>
        </button>
        {!c.env && (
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
                  await deleteClient(c.id);
                  router.refresh();
                });
              }}
            >
              <Trash2 size={16} strokeWidth={1.7} />
            </button>
          </>
        )}
      </Bead>
      {editing && <ClientForm c={c} onClose={onClose} />}
      {open && (requests.length ? <ul className="mt-3 grid gap-2 px-1">{requests.map((r) => <RequestRow key={r.id + r.status} r={r} />)}</ul> : <p className="mt-3 pl-4 text-[13.5px] text-ink-3">Nessuna richiesta</p>)}
    </li>
  );
}

export function ClientsAdmin({ clients, requests }: { clients: AdminClient[]; requests: AdminRequest[] }) {
  const [edit, setEdit] = useState<string | null>(null);
  return (
    <>
      <div className="mt-12 flex items-center justify-between">
        <h2 className="text-[22px] font-semibold tracking-[-0.03em] text-ink">Clienti</h2>
        <div className="flex items-center gap-2">
          <a href="/accedi" target="_blank" rel="noopener noreferrer" className={ib} aria-label="Apri l'accesso clienti">
            <ArrowUpRight size={18} strokeWidth={1.8} />
          </a>
          <Bead as="button" type="button" tint="sky" radius={999} onClick={() => setEdit(edit === "new" ? null : "new")} aria-label="Nuovo cliente" className="no-ring flex h-11 w-11 items-center justify-center text-ink">
            <Plus size={20} strokeWidth={1.9} className={`transition-transform duration-300 ${edit === "new" ? "rotate-45" : ""}`} />
          </Bead>
        </div>
      </div>
      {edit === "new" && <ClientForm onClose={() => setEdit(null)} />}
      <ul className="mt-4 grid gap-3">
        {clients.map((c) => (
          <Row key={c.id + (c.updated ?? "")} c={c} requests={requests.filter((r) => r.email.toLowerCase() === c.email.toLowerCase())} editing={edit === c.id} onEdit={() => setEdit(c.id)} onClose={() => setEdit(null)} />
        ))}
      </ul>
    </>
  );
}
