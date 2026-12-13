import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { SiteNav } from "@/components/nav/SiteNav";
import { PayRequestForm } from "@/components/pay/PayForms";
import { paymentBySlug } from "@/lib/admin-store";
import { euro } from "@/lib/client-shared";
import { settle } from "@/lib/pay";
import { getCheckout, stripeReady } from "@/lib/stripe";
import s from "@/components/pay/pay.module.css";
import { profile } from "@/content/profile";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pagamento", robots: { index: false, follow: false } };

const date = (iso: string) => new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

export default async function PayPage({ params, searchParams }: { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ s?: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  let p = paymentBySlug(slug);
  if (!p) notFound();

  // ritorno da Stripe: conferma subito, senza aspettare il webhook
  const sid = (await searchParams).s;
  if (sid && p.status === "open" && stripeReady() && /^cs_[A-Za-z0-9_]+$/.test(sid)) {
    try {
      const cs = await getCheckout(sid);
      if (cs.metadata?.ref === p.id) p = settle(cs) ?? p;
    } catch {}
  }

  return (
    <>
      <main id="main" className={s.page}>
        <div className={s.col}>
          <div className={s.card}>
            <div className={s.top}>
              <span>{profile.name}</span>
              <span>{p.status === "paid" ? "Saldato" : p.due ? `Entro ${date(p.due)}` : "Pagamento"}</span>
            </div>
            <div>
              <p className={s.amount}>{euro(p.amount)}</p>
              <p className={s.title}>{p.title}</p>
            </div>
          </div>

          {p.detail && <p className={s.detail}>{p.detail}</p>}

          {p.status === "paid" ? (
            <p className={s.st}>
              <i className={s.dot} style={{ background: "#30d158" }} />
              Pagato{p.paidAt ? ` il ${date(p.paidAt)}` : ""}
            </p>
          ) : p.status === "canceled" ? (
            <p className={s.st}>
              <i className={s.dot} style={{ background: "#8a9aa5" }} />
              Annullato
            </p>
          ) : stripeReady() ? (
            <>
              {sid && (
                <p className={s.st}>
                  <i className={s.dot} style={{ background: "#f5a524" }} />
                  In verifica
                </p>
              )}
              <PayRequestForm slug={p.slug} locale={locale} label={`Paga ${euro(p.amount)}`} />
              <p className={s.fine}>
                <span>Carta</span>
                <span>Apple Pay</span>
                <span>Google Pay</span>
                <span>Stripe</span>
              </p>
            </>
          ) : (
            <p className={s.st}>
              <i className={s.dot} style={{ background: "#8a9aa5" }} />
              Pagamenti non attivi
            </p>
          )}
        </div>
      </main>
      <SiteNav detail={{ title: "Pagamento", section: "home" }} plain />
    </>
  );
}
