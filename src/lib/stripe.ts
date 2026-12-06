import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Stripe via API REST, senza SDK. Chiavi solo nell'ambiente:
 * STRIPE_SECRET_KEY (sk_live_... o sk_test_...) e STRIPE_WEBHOOK_SECRET (whsec_...).
 */
const KEY = () => process.env.STRIPE_SECRET_KEY || "";
export const stripeReady = () => /^(sk|rk)_(live|test)_/.test(KEY());
export const stripeLive = () => KEY().includes("_live_");

function form(obj: Record<string, unknown>, prefix = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) v.forEach((x, i) => (typeof x === "object" ? form(x as Record<string, unknown>, `${key}[${i}]`, out) : out.append(`${key}[${i}]`, String(x))));
    else if (typeof v === "object") form(v as Record<string, unknown>, key, out);
    else out.append(key, String(v));
  }
  return out;
}

async function api<T>(method: "GET" | "POST", path: string, body?: Record<string, unknown>, idem?: string): Promise<T> {
  const r = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${KEY()}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Stripe-Version": "2024-06-20",
      ...(idem ? { "Idempotency-Key": idem } : {}),
    },
    body: body ? form(body) : undefined,
    cache: "no-store",
  });
  const j = (await r.json()) as T & { error?: { message?: string } };
  if (!r.ok) throw new Error(j.error?.message || `Stripe ${r.status}`);
  return j;
}

export type CheckoutSession = {
  id: string;
  url: string | null;
  status: "open" | "complete" | "expired";
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number;
  currency: string;
  client_reference_id: string | null;
  metadata: Record<string, string>;
  customer_details?: { email?: string | null; name?: string | null } | null;
};

/** Sessione di Checkout ospitata da Stripe: carte, Apple Pay, Google Pay e i metodi attivi nel pannello Stripe. */
export function createCheckout(o: { ref: string; title: string; detail?: string; amount: number; email?: string; success: string; cancel: string; meta?: Record<string, string>; idem?: string }) {
  return api<CheckoutSession>(
    "POST",
    "/checkout/sessions",
    {
      mode: "payment",
      locale: "it",
      client_reference_id: o.ref,
      customer_email: o.email || undefined,
      success_url: o.success,
      cancel_url: o.cancel,
      invoice_creation: { enabled: true },
      line_items: [{ quantity: 1, price_data: { currency: "eur", unit_amount: o.amount, product_data: { name: o.title.slice(0, 250), description: o.detail?.slice(0, 500) || undefined } } }],
      metadata: { ref: o.ref, ...o.meta },
      payment_intent_data: { description: o.title.slice(0, 250), metadata: { ref: o.ref, ...o.meta } },
    },
    o.idem,
  );
}

export const getCheckout = (id: string) => api<CheckoutSession>("GET", `/checkout/sessions/${encodeURIComponent(id)}`);

/** Verifica la firma del webhook (Stripe-Signature: t=...,v1=...), con tolleranza di 5 minuti. */
export function verifyWebhook(raw: string, header: string | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]).filter((p) => p.length === 2 && p[0] === "t"));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const want = createHmac("sha256", secret).update(`${t}.${raw}`).digest();
  return header
    .split(",")
    .filter((p) => p.startsWith("v1="))
    .some((p) => {
      const got = Buffer.from(p.slice(3), "hex");
      return got.length === want.length && timingSafeEqual(got, want);
    });
}
