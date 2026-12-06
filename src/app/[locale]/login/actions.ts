"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { rateLimited } from "@/lib/session";
import { closeAdminSession, openAdminSession, requireAdmin } from "@/lib/admin";
import { clearGithub, githubInfo, githubToken, saveGithub, adminExists, cards, createAdmin, KINDS, newId, removeLogo, reports, saveCards, saveReports, SEVERITIES, setMaintenance, STATES, TESTS, verifyAdmin, writeLogo, type Card, type Entry, type Report } from "@/lib/admin-store";

export type AuthState = { error?: string; user?: string; ok?: boolean } | undefined;

const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

/** Solo la prima volta: dopo, esiste un admin e la registrazione e' chiusa per sempre. */
export async function register(_: AuthState, form: FormData): Promise<AuthState> {
  const user = String(form.get("user") ?? "").trim();
  const pw = String(form.get("password") ?? "");
  const again = String(form.get("again") ?? "");
  if (adminExists()) return { error: "Chiuso", user };
  if (user.length < 3 || user.length > 60) return { error: "Utente troppo corto", user };
  if (pw.length < 10) return { error: "Password: almeno 10 caratteri", user };
  if (pw !== again) return { error: "Le password non coincidono", user };
  if (!createAdmin(user, pw)) return { error: "Chiuso", user };
  await openAdminSession();
  return { ok: true };
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const user = String(form.get("user") ?? "").trim();
  const pw = String(form.get("password") ?? "");
  if (!user || !pw) return { error: "Compila i campi", user };
  if (rateLimited(`admin:${await ip()}`)) return { error: "Troppi tentativi", user };
  if (!verifyAdmin(user, pw)) return { error: "Credenziali errate", user };
  await openAdminSession();
  return { ok: true };
}

export async function signOut() {
  await closeAdminSession();
  revalidatePath("/", "layout");
}

export async function toggleMaintenance(on: boolean) {
  await requireAdmin();
  setMaintenance(!!on);
  revalidatePath("/", "layout");
}

export type SaveResult = { ok: true } | { ok: false; error: string };
const SLUG = /^[a-z0-9][a-z0-9-]{1,39}$/;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Crea o aggiorna una card. Il logo arriva gia' ridotto a PNG dal browser. */
export async function saveCard(form: FormData): Promise<SaveResult> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim().slice(0, 60);
  const code = String(form.get("code") ?? "").trim().slice(0, 100);
  const user = String(form.get("user") ?? "").slice(0, 200);
  const pass = String(form.get("pass") ?? "").slice(0, 200);
  let url = String(form.get("url") ?? "").trim().slice(0, 500);
  const rawColors = String(form.get("colors") ?? "").trim();
  const rawColor = String(form.get("color") ?? "").trim();
  let parsedColors: string[] = [];
  if (rawColors) {
    try {
      const arr = JSON.parse(rawColors);
      if (Array.isArray(arr)) {
        parsedColors = arr
          .map((v) => String(v ?? "").trim().toUpperCase())
          .filter((v) => /^#[0-9A-F]{6}$/.test(v))
          .slice(0, 4);
      }
    } catch {
      /* fallback */
    }
  }
  if (!parsedColors.length) {
    parsedColors = [/^#[0-9a-f]{6}$/i.test(rawColor) ? rawColor.toUpperCase() : "#3A5864"];
  }
  const color = parsedColors[0];
  const dropLogo = form.get("dropLogo") === "1";
  const file = form.get("logo");

  if (!SLUG.test(slug)) return { ok: false, error: "URL: lettere minuscole, numeri e trattini" };
  if (!name) return { ok: false, error: "Nome mancante" };
  if (code.length < 4) return { ok: false, error: "Codice: almeno 4 caratteri" };
  if (url) {
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    try {
      new URL(url);
    } catch {
      return { ok: false, error: "Link non valido" };
    }
  }
  const list = cards();
  if (list.some((c) => c.slug === slug && c.id !== id)) return { ok: false, error: "URL gia' usato" };

  let logoBuf: Buffer | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > 1_500_000) return { ok: false, error: "Logo troppo pesante" };
    logoBuf = Buffer.from(await file.arrayBuffer());
    if (!logoBuf.subarray(0, 8).equals(PNG)) return { ok: false, error: "Logo non valido" };
  }

  const prev = list.find((c) => c.id === id);
  const cid = prev?.id ?? newId();
  let logo = prev?.logo ?? 0;
  if (logoBuf) {
    writeLogo(cid, logoBuf);
    logo = Date.now();
  } else if (dropLogo) {
    removeLogo(cid);
    logo = 0;
  }
  const next: Card = { id: cid, slug, name, code, user, pass, url, logo, color, colors: parsedColors, created: prev?.created ?? new Date().toISOString() };
  saveCards(prev ? list.map((c) => (c.id === cid ? next : c)) : [...list, next]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCard(id: string) {
  await requireAdmin();
  removeLogo(id);
  saveCards(cards().filter((c) => c.id !== id));
  revalidatePath("/", "layout");
}


const pick = <T extends string>(v: unknown, list: readonly T[], fb: T): T => (list.includes(v as T) ? (v as T) : fb);
const txt = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

/** Crea o aggiorna un documento tecnico. Sempre disponibile: il link e' /r/<url>. */
export async function saveReport(raw: string): Promise<SaveResult & { slug?: string }> {
  await requireAdmin();
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Dati non validi" };
  }
  const id = txt(d.id, 32);
  const list = reports();
  const prev = list.find((r) => r.id === id);
  let slug = txt(d.slug, 40).toLowerCase();
  if (!slug) slug = prev?.slug ?? newId().slice(0, 10);
  if (!SLUG.test(slug)) return { ok: false, error: "URL: lettere minuscole, numeri e trattini" };
  if (list.some((r) => r.slug === slug && r.id !== id)) return { ok: false, error: "URL gia' usato" };
  const title = txt(d.title, 120);
  if (!title) return { ok: false, error: "Titolo mancante" };
  const entries: Entry[] = (Array.isArray(d.entries) ? d.entries : []).slice(0, 300).map((e: Record<string, unknown>) => ({
    id: txt(e.id, 32) || newId().slice(0, 8),
    kind: pick(e.kind, KINDS, "change"),
    title: txt(e.title, 200),
    detail: txt(e.detail, 2000),
    area: txt(e.area, 80),
    commit: txt(e.commit, 40),
    severity: pick(e.severity, SEVERITIES, ""),
    state: pick(e.state, STATES, ""),
    test: pick(e.test, TESTS, "da collaudare"),
    evidence: txt(e.evidence, 600),
  })).filter((e) => e.title);
  const now = new Date().toISOString();
  const next: Report = {
    id: prev?.id ?? newId(),
    slug,
    title,
    project: txt(d.project, 80),
    version: txt(d.version, 40),
    status: d.status === "rilasciato" ? "rilasciato" : "bozza",
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(d.date)) ? String(d.date) : now.slice(0, 10),
    env: txt(d.env, 300),
    summary: txt(d.summary, 2000),
    entries,
    created: prev?.created ?? now,
    updated: now,
  };
  saveReports(prev ? list.map((r) => (r.id === next.id ? next : r)) : [...list, next]);
  revalidatePath("/", "layout");
  return { ok: true, slug };
}

export async function deleteReport(id: string) {
  await requireAdmin();
  saveReports(reports().filter((r) => r.id !== id));
  revalidatePath("/", "layout");
}


/* ---- GitHub ---- */
const REPO = /^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/;
const gj = async (path: string, token: string) => {
  const r = await fetch(`https://api.github.com${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "portfolio-admin" }, cache: "no-store" });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};

/** Collega l'account: il token viene verificato e salvato solo sul server. */
export async function connectGithub(token: string, repo: string): Promise<SaveResult> {
  await requireAdmin();
  token = token.trim();
  repo = repo.trim();
  if (repo && !REPO.test(repo)) return { ok: false, error: "Repository: proprietario/nome" };
  try {
    if (!token) token = githubToken();
    if (!token) return { ok: false, error: "Token mancante" };
    const u = await gj("/user", token);
    if (repo) await gj(`/repos/${repo}`, token);
    saveGithub({ token, login: String(u.login ?? ""), repo });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message === "401" ? "Token non valido" : (e as Error).message === "404" ? "Repository non trovato per questo token" : "GitHub non raggiungibile" };
  }
}

export async function disconnectGithub() {
  await requireAdmin();
  clearGithub();
  revalidatePath("/", "layout");
}

const kindOf = (m: string): Entry["kind"] => {
  if (/^(security|sec|sicurezza)\b|vulnerab|\bcve\b/i.test(m)) return "security";
  if (/^perf\b|prestazion|ottimizz/i.test(m)) return "perf";
  if (/^(bug)\b/i.test(m)) return "bug";
  if (/^(fix|bugfix|hotfix)\b|^(corregg|sistem|risolv)/i.test(m)) return "fix";
  if (/^(feat|feature)\b|^(aggiung|nuov)/i.test(m)) return "feature";
  return "change";
};

export type ImportOut = { ok: true; entries: Entry[]; repo: string } | { ok: false; error: string };

/** Legge i commit del repository e li trasforma in voci del documento (tipo dedotto dal messaggio). */
export async function importCommits(repo: string, since: string, limit: number, branch: string): Promise<ImportOut> {
  await requireAdmin();
  const token = githubToken();
  if (!token) return { ok: false, error: "Account GitHub non collegato" };
  repo = repo.trim() || githubInfo().repo;
  if (!REPO.test(repo)) return { ok: false, error: "Repository: proprietario/nome" };
  const q = new URLSearchParams({ per_page: String(Math.min(100, Math.max(1, Math.floor(limit) || 30))) });
  if (/^\d{4}-\d{2}-\d{2}$/.test(since)) q.set("since", `${since}T00:00:00Z`);
  if (/^[\w./-]{1,100}$/.test(branch)) q.set("sha", branch);
  try {
    const list = (await gj(`/repos/${repo}/commits?${q}`, token)) as { sha: string; commit: { message: string }; parents?: unknown[] }[];
    const entries: Entry[] = list
      .filter((c) => (c.parents?.length ?? 1) < 2)
      .map((c) => {
        const lines = c.commit.message.split("\n");
        let head = lines[0].trim();
        const body = lines.slice(1).filter((l) => !/^(co-authored-by|claude-session|signed-off-by):/i.test(l.trim())).join("\n").trim();
        const m = /^(\w+)(?:\(([^)]+)\))?!?:\s*(.+)$/.exec(head);
        let area = "";
        if (m) {
          area = m[2] ?? "";
          head = m[3];
        }
        return { id: newId().slice(0, 8), kind: kindOf(lines[0]), title: head.slice(0, 200), detail: body.slice(0, 2000), area: area.slice(0, 80), commit: c.sha.slice(0, 7), severity: "", state: "", test: "da collaudare", evidence: "" } satisfies Entry;
      });
    return { ok: true, entries, repo };
  } catch (e) {
    return { ok: false, error: (e as Error).message === "404" ? "Repository o ramo non trovato" : (e as Error).message === "401" ? "Token non valido" : "GitHub non raggiungibile" };
  }
}

/* ---- clienti ---- */
import { hashSecret, payments as allPayments, savePayments, saveClients, storedClients } from "@/lib/admin-store";
import { updateRequest } from "@/lib/requests";
import type { Client, Payment } from "@/lib/client-shared";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const httpUrl = (v: unknown) => {
  const u = txt(v, 500);
  return /^https?:\/\/[^\s]+$/i.test(u) ? u : "";
};
const isoDay = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : "");

/** Crea o aggiorna un cliente. La password si invia solo per crearla o cambiarla, mai indietro al browser. */
export async function saveClient(raw: string): Promise<SaveResult> {
  await requireAdmin();
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Dati non validi" };
  }
  const list = storedClients();
  const id = txt(d.id, 32);
  const prev = list.find((c) => c.id === id);
  const email = txt(d.email, 254).toLowerCase();
  const name = txt(d.name, 80);
  const password = String(d.password ?? "");
  if (!EMAIL.test(email)) return { ok: false, error: "Email non valida" };
  if (!name) return { ok: false, error: "Nome mancante" };
  if (list.some((c) => c.email.toLowerCase() === email && c.id !== id)) return { ok: false, error: "Email gia' usata" };
  if (!prev && password.length < 10) return { ok: false, error: "Password di almeno 10 caratteri" };
  if (prev && password && password.length < 10) return { ok: false, error: "Password di almeno 10 caratteri" };
  const arr = <T,>(v: unknown, n: number, map: (x: Record<string, unknown>) => T | null) => (Array.isArray(v) ? v.slice(0, n).map(map).filter((x): x is T => !!x) : []);
  const next: Client = {
    id: prev?.id ?? newId(),
    created: prev?.created ?? new Date().toISOString(),
    email,
    name,
    hash: password ? hashSecret(password) : prev!.hash,
    project: txt(d.project, 120) || undefined,
    phase: Math.max(0, Math.min(4, Math.floor(Number(d.phase) || 0))),
    progress: Math.max(0, Math.min(100, Math.round(Number(d.progress) || 0))),
    preview: httpUrl(d.preview) || undefined,
    version: txt(d.version, 40) || undefined,
    updated: new Date().toISOString().slice(0, 10),
    next: txt((d.next as Record<string, unknown>)?.label, 120) ? { label: txt((d.next as Record<string, unknown>).label, 120), date: isoDay((d.next as Record<string, unknown>).date) || undefined } : undefined,
    updates: arr(d.updates, 50, (u) => (txt(u.text, 500) ? { date: isoDay(u.date) || new Date().toISOString().slice(0, 10), text: txt(u.text, 500) } : null)),
    docs: arr(d.docs, 50, (x) => (txt(x.label, 120) && (httpUrl(x.url) || /^\/[\w\-/]+$/.test(String(x.url))) ? { label: txt(x.label, 120), url: httpUrl(x.url) || String(x.url), meta: txt(x.meta, 80) || undefined } : null)),
  };
  saveClients(prev ? list.map((c) => (c.id === next.id ? next : c)) : [...list, next]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteClient(id: string) {
  await requireAdmin();
  saveClients(storedClients().filter((c) => c.id !== id));
  revalidatePath("/", "layout");
}

export async function setRequestStatus(id: string, status: string, note: string) {
  await requireAdmin();
  const st = ["new", "review", "doing", "done"].includes(status) ? (status as "new") : "new";
  await updateRequest(txt(id, 40), { status: st, note: txt(note, 1000) || undefined });
  revalidatePath("/", "layout");
}

/* ---- pagamenti ---- */
export async function savePayment(raw: string): Promise<SaveResult> {
  await requireAdmin();
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Dati non validi" };
  }
  const list = allPayments();
  const id = txt(d.id, 32);
  const prev = list.find((p) => p.id === id);
  if (prev && prev.status === "paid") return { ok: false, error: "Gia' pagato: non modificabile" };
  const amountStr = String(d.amount ?? "").replace(/\s/g, "").replace(",", ".");
  const euros = Number(amountStr);
  if (!/^\d+(\.\d{1,2})?$/.test(amountStr) || euros < 0.5 || euros > 100000) return { ok: false, error: "Importo non valido" };
  const title = txt(d.title, 120);
  if (!title) return { ok: false, error: "Causale mancante" };
  const email = txt(d.email, 254).toLowerCase();
  if (email && !EMAIL.test(email)) return { ok: false, error: "Email non valida" };
  let slug = txt(d.slug, 40).toLowerCase();
  if (!slug) slug = prev?.slug ?? newId().slice(0, 12);
  if (!SLUG.test(slug)) return { ok: false, error: "URL: lettere minuscole, numeri e trattini" };
  if (list.some((p) => p.slug === slug && p.id !== id)) return { ok: false, error: "URL gia' usato" };
  const next: Payment = {
    id: prev?.id ?? newId(),
    slug,
    title,
    detail: txt(d.detail, 2000),
    amount: Math.round(euros * 100),
    currency: "eur",
    email,
    status: d.status === "canceled" ? "canceled" : "open",
    created: prev?.created ?? new Date().toISOString(),
    due: isoDay(d.due) || undefined,
  };
  savePayments(prev ? list.map((p) => (p.id === next.id ? next : p)) : [...list, next]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deletePayment(id: string): Promise<SaveResult> {
  await requireAdmin();
  const list = allPayments();
  if (list.find((p) => p.id === id)?.status === "paid") return { ok: false, error: "I pagamenti saldati restano in archivio" };
  savePayments(list.filter((p) => p.id !== id));
  revalidatePath("/", "layout");
  return { ok: true };
}
