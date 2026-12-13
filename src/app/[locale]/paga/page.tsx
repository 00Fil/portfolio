import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { SiteNav } from "@/components/nav/SiteNav";
import { PayFreeForm } from "@/components/pay/PayForms";
import { euro, type Payment } from "@/lib/client-shared";
import { settle } from "@/lib/pay";
import { getCheckout, stripeReady } from "@/lib/stripe";
import s from "@/components/pay/pay.module.css";
import { profile } from "@/content/profile";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Paga", robots: { index: false, follow: false } };

export default async function FreePay({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ s?: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sid = (await searchParams).s;
  let done: Payment | null = null;
  if (sid && stripeReady() && /^cs_[A-Za-z0-9_]+$/.test(sid)) {
    try {
      const cs = await getCheckout(sid);
      if (cs.metadata?.kind === "free") done = settle(cs);
    } catch {}
  }

  return (
    <>
      <main id="main" className={s.page}>
        <div className={s.col}>
          <div className={s.card}>
            <div className={s.top}>
              <span>{profile.name}</span>
              <span>{done ? "Saldato" : "Pagamento"}</span>
            </div>
            <div>
              <p className={s.amount}>{done ? euro(done.amount) : "Paga"}</p>
              {done && <p className={s.title}>{done.title}</p>}
            </div>
          </div>
          {done ? (
            <p className={s.st}>
              <i className={s.dot} style={{ background: "#30d158" }} />
              Pagato
            </p>
          ) : stripeReady() ? (
            <PayFreeForm locale={locale} />
          ) : (
            <p className={s.st}>
              <i className={s.dot} style={{ background: "#8a9aa5" }} />
              Pagamenti non attivi
            </p>
          )}
        </div>
      </main>
      <SiteNav detail={{ title: "Paga", section: "home" }} plain />
    </>
  );
}
