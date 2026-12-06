"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { paymentBySlug } from "@/lib/admin-store";
import { rateLimited } from "@/lib/session";
import { siteOrigin } from "@/lib/pay";
import { createCheckout, stripeReady } from "@/lib/stripe";

export type PayState = { error?: string } | undefined;

const loc = (v: FormDataEntryValue | null) => (v === "en" ? "en" : "it");

/** Avvia il pagamento di una richiesta creata dal pannello. */
export async function payRequest(_: PayState, fd: FormData): Promise<PayState> {
  const locale = loc(fd.get("locale"));
  const p = paymentBySlug(String(fd.get("slug") ?? ""));
  if (!p || p.status !== "open") return { error: "Pagamento non disponibile" };
  if (!stripeReady()) return { error: "Pagamenti non attivi" };
  const origin = await siteOrigin();
  let url: string | null = null;
  try {
    const cs = await createCheckout({
      ref: p.id,
      title: p.title,
      detail: p.detail,
      amount: p.amount,
      email: p.email || undefined,
      success: `${origin}/${locale}/paga/${p.slug}?s={CHECKOUT_SESSION_ID}`,
      cancel: `${origin}/${locale}/paga/${p.slug}`,
      meta: { kind: "request", slug: p.slug },
    });
    url = cs.url;
  } catch {
    return { error: "Stripe non raggiungibile, riprova" };
  }
  if (!url) return { error: "Stripe non raggiungibile, riprova" };
  redirect(url);
}

/** Importo libero: chi paga sceglie importo e causale. */
export async function payFree(_: PayState, fd: FormData): Promise<PayState> {
  const locale = loc(fd.get("locale"));
  const raw = String(fd.get("amount") ?? "").replace(/\s/g, "").replace(",", ".");
  const euros = Number(raw);
  const title = String(fd.get("title") ?? "").trim().slice(0, 120);
  if (!Number.isFinite(euros) || euros < 1 || euros > 20000 || !/^\d+(\.\d{1,2})?$/.test(raw)) return { error: "Importo tra 1 e 20.000 €" };
  if (title.length < 3) return { error: "Causale mancante" };
  if (!stripeReady()) return { error: "Pagamenti non attivi" };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (rateLimited(`pay:${ip}`)) return { error: "Troppi tentativi, riprova tra qualche minuto" };
  const origin = await siteOrigin();
  let url: string | null = null;
  try {
    const cs = await createCheckout({
      ref: "free",
      title,
      amount: Math.round(euros * 100),
      success: `${origin}/${locale}/paga?s={CHECKOUT_SESSION_ID}`,
      cancel: `${origin}/${locale}/paga`,
      meta: { kind: "free", title },
    });
    url = cs.url;
  } catch {
    return { error: "Stripe non raggiungibile, riprova" };
  }
  if (!url) return { error: "Stripe non raggiungibile, riprova" };
  redirect(url);
}
