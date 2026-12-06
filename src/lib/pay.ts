import "server-only";
import { headers } from "next/headers";
import { newId, updatePayment } from "./admin-store";
import type { Payment } from "./client-shared";
import type { CheckoutSession } from "./stripe";

/** Indirizzo pubblico del sito: SITE_URL se c'e', altrimenti dalle intestazioni del proxy. */
export async function siteOrigin() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Registra un Checkout saldato. Idempotente: la pagina di ritorno e il webhook possono chiamarlo entrambi. */
export function settle(cs: CheckoutSession): Payment | null {
  if (cs.payment_status !== "paid") return null;
  const now = new Date().toISOString();
  const payer = cs.customer_details?.email || cs.customer_details?.name || "";
  if (cs.metadata?.kind === "free") {
    return updatePayment(
      (p) => p.session === cs.id,
      () => null,
      { id: newId(), slug: newId().slice(0, 10), title: cs.metadata.title || "Pagamento", detail: "", amount: cs.amount_total, currency: "eur", email: cs.customer_details?.email || "", status: "paid", created: now, paidAt: now, session: cs.id, payer, free: true },
    );
  }
  const ref = cs.metadata?.ref || cs.client_reference_id;
  if (!ref) return null;
  return updatePayment(
    (p) => p.id === ref,
    (p) => (p.status === "paid" ? null : { ...p, status: "paid", paidAt: now, session: cs.id, payer }),
  );
}
