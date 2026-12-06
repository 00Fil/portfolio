import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { AdminAuth } from "@/components/auth/AdminAuth";
import { AdminPanel } from "@/components/auth/AdminPanel";
import { isAdmin } from "@/lib/admin";
import { adminExists, cards, dataPersistent, githubInfo, payments, reports, storedClients, storedMaintenance } from "@/lib/admin-store";
import { clients } from "@/lib/session";
import { allRequests } from "@/lib/requests";
import { stripeLive, stripeReady } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function Login({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!adminExists()) return <AdminAuth mode="register" />;
  if (!(await isAdmin())) return <AdminAuth mode="login" />;
  const own = new Set(storedClients().map((c) => c.email.toLowerCase()));
  // l'hash della password non arriva mai al browser
  const cl = clients().map(({ hash: _h, ...c }) => ({ ...c, id: c.id ?? `env-${c.email}`, env: !own.has(c.email.toLowerCase()) }));
  const extra = {
    clients: cl,
    requests: await allRequests(),
    payments: payments(),
    stripe: { ready: stripeReady(), live: stripeLive(), webhook: !!process.env.STRIPE_WEBHOOK_SECRET },
  };
  return <AdminPanel {...extra} cards={cards()} reports={reports()} github={githubInfo()} maintenance={storedMaintenance() ?? process.env.MAN === "1"} persist={dataPersistent()} />;
}
