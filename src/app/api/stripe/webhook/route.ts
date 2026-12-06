import { settle } from "@/lib/pay";
import { verifyWebhook, type CheckoutSession } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Endpoint da registrare in Stripe: eventi checkout.session.completed e checkout.session.async_payment_succeeded. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("stripe-signature"))) return new Response("firma non valida", { status: 400 });
  let ev: { type: string; data: { object: CheckoutSession } };
  try {
    ev = JSON.parse(raw);
  } catch {
    return new Response("json", { status: 400 });
  }
  if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") settle(ev.data.object);
  return Response.json({ received: true });
}
