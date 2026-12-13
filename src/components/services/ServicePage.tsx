import { getTranslations } from "next-intl/server";
import { SERVICES, type Service } from "@/content/services";
import { getWebCopy } from "@/content/webpage";
import { projects } from "@/content/projects";
import type { Locale } from "@/i18n/routing";
import type { AiKey } from "@/content/aifilm";
import { ServiceView } from "./ServiceView";

const ICON: Record<string, string> = { creacloud: "/work/creacloud/icon.svg", unispace: "/work/unispace/mascot-base.webp", relay: "/work/relay/icon.svg" };

/** Pagina di un servizio: il film (con Sofia che chiede due cose per personalizzarlo), poi il racconto capitolo per capitolo. */
export async function ServicePage({ sv, locale }: { sv: Service; locale: Locale }) {
  const t = await getTranslations("detail");
  const tp = await getTranslations("process");
  const L = (x: Record<Locale, string>) => x[locale];
  const title = L(sv.title);
  if (sv.key === "web") {
    const en = locale === "en";
    const tale = {
      promise: {
        yes: en
          ? ["A written quote before we start: what we do, how long it takes, what it costs.", "You always talk to the same people, from the first call to support.", "Code, domain, data and accounts stay in your name.", "No lock-in: if you ever want to switch, we hand everything over, documented."]
          : ["Un preventivo scritto prima di iniziare: cosa facciamo, in quanto tempo, con quali costi.", "Parli sempre con le stesse persone, dalla prima chiamata all’assistenza.", "Codice, dominio, dati e account restano intestati a te.", "Nessun vincolo: se un giorno vuoi cambiare, ti passiamo tutto, documentato."],
        no: en ? ["First place on Google: nobody can guarantee it.", "Features you don’t need, just to inflate the project.", "A ready-made template passed off as bespoke."] : ["Il primo posto su Google: nessuno può garantirlo.", "Funzioni che non ti servono, solo per gonfiare il progetto.", "Un modello già pronto spacciato per su misura."],
        noTitle: en ? "What we won’t promise" : "Cosa non promettiamo",
      },
      faq: { items: sv.faq.map((x) => ({ q: L(x.q), a: L(x.a) })) },
      close: { title: en ? "Tell us what you need." : "Raccontaci cosa ti serve.", lead: en ? "In 30 minutes we work out whether and how we can help. If the answer is no, we say so." : "In 30 minuti capiamo se e come possiamo aiutarti. Se la risposta è no, te lo diciamo." },
    };
    const proof = projects
      .filter((p) => p.slug !== "relay")
      .map((p) => ({ slug: p.slug, name: p.name, headline: L(p.headline), context: L(p.context), tags: p.tags[locale], icon: ICON[p.slug] ?? "" }));
    return <ServiceView kind="web" title={title} page={{ locale, copy: getWebCopy(locale), tale, proof, ctaLabel: t("cta"), ctaLead: tale.close.lead }} />;
  }
  const others = SERVICES.filter((x) => x.slug !== sv.slug).map((x) => ({ slug: x.slug, key: x.key, title: L(x.title), short: L(x.short) }));
  return (
    <ServiceView
      kind="ai"
      k={sv.key as AiKey}
      title={title}
      page={{ sv, locale, steps: tp.raw("steps") as { n: string; t: string; b: string }[], trust: tp.raw("trust") as { t: string; b: string }[], cta: t("cta"), stackLead: t("stackLead"), others }}
    />
  );
}
