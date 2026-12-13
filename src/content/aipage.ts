import type { Locale } from "@/i18n/routing";
import type { ServiceKey } from "./services";

/**
 * Le pagine dei servizi AI, sotto il film: stessa struttura della pagina dei siti web.
 * `*parola*` nel corsivo del marchio. I dettagli (passi, cosa include, prima/dopo, domande) vengono da services.ts.
 */
type Page = {
  hero: string;
  facts: [string, string][];
  pains: string;
  how: [string, string];
  what: [string, string];
  change: [string, string];
  links: [string, string];
};
type Common = {
  more: string;
  roi: string;
  steps: [string, string];
  cta: [string, string];
  promise: string;
  no: { title: string; items: string[] };
  faq: string;
  before: string;
  after: string;
  others: string;
};

const IT: Common & Record<Exclude<ServiceKey, "web">, Page> = {
  more: "Guarda come funziona",
  roi: "Calcola il risparmio",
  steps: ["Dalla prima chiamata *all’agente in servizio*.", "Prima i numeri, poi l’investimento. A ogni passo vedi un risultato che puoi verificare."],
  cta: ["Parliamo del *tuo processo*.", "In 30 minuti capiamo quale lavoro conviene affidare all’AI per primo e quanto tempo può restituire al tuo team."],
  promise: "Le nostre *garanzie*.",
  no: { title: "Cosa non promettiamo", items: ["Di sostituire le persone che decidono: l’agente lavora, le scelte importanti restano a voi.", "Risultati senza misurarli: il pilota esiste per vedere i numeri veri.", "Un prodotto preconfezionato spacciato per su misura."] },
  faq: "Domande *frequenti*.",
  before: "Oggi",
  after: "Con l’agente",
  others: "Gli altri *servizi*.",
  care: {
    hero: "Assistenza clienti *sempre aperta*.",
    facts: [["In pochi secondi", "La risposta arriva subito, anche di notte e nei giorni di festa."], ["Su ogni canale", "Chat, email, WhatsApp e telefono, con le stesse informazioni."], ["Mai da solo", "I casi delicati passano al tuo team, già riassunti."]],
    pains: "Ti *riconosci*?",
    how: ["Come *lavora*.", "Legge la richiesta, controlla i tuoi sistemi e risponde con il dato vero."],
    what: ["Cosa *comprende*.", "Un agente configurato sulla tua attività, non un risponditore generico."],
    change: ["Cosa *cambia*.", "Lo stesso lavoro, misurato prima e dopo."],
    links: ["Si collega a *ciò che usi*.", "Nessun programma nuovo da imparare: l’agente lavora dentro i tuoi strumenti."],
  },
  docs: {
    hero: "Documenti *sempre in ordine*.",
    facts: [["Letti in secondi", "Fatture, DDT, ordini e contratti, anche scansionati o fotografati."], ["Controllati", "Ogni dato confrontato con ordini, listini e contratti."], ["Solo le eccezioni", "A te arrivano le anomalie, con il motivo."]],
    pains: "Ti *riconosci*?",
    how: ["Come *lavora*.", "Raccoglie, legge, verifica e registra: tu vedi solo ciò che non torna."],
    what: ["Cosa *comprende*.", "Dalla casella email al gestionale, senza ricopiare niente."],
    change: ["Cosa *cambia*.", "Lo stesso lavoro, misurato prima e dopo."],
    links: ["Si collega a *ciò che usi*.", "Il gestionale resta il tuo: l’agente ci scrive dentro, come farebbe una persona."],
  },
  dept: {
    hero: "Il back office *che non si ferma*.",
    facts: [["Flussi interi", "Ordini, acquisti e amministrazione portati avanti da un agente."], ["Decidi tu", "Le operazioni importanti aspettano sempre un’approvazione."], ["Tutto registrato", "Ogni passo si può rivedere e annullare."]],
    pains: "Ti *riconosci*?",
    how: ["Come *lavora*.", "Segue il processo come lo fate oggi, passo per passo, e si ferma quando serve una persona."],
    what: ["Cosa *comprende*.", "Un reparto in più, che lavora dentro i vostri strumenti."],
    change: ["Cosa *cambia*.", "Lo stesso lavoro, misurato prima e dopo."],
    links: ["Si collega a *ciò che usi*.", "Email, gestionale, fogli e banca: l’agente lavora dove lavorate voi."],
  },
  sales: {
    hero: "Vendite *che non dormono*.",
    facts: [["Risposta in minuti", "Ogni richiesta riceve una risposta, anche alle undici di sera."], ["Preventivi pronti", "Dai tuoi listini, nel tuo formato, da approvare con un clic."], ["Nessuno dimenticato", "Richiami e solleciti al momento giusto."]],
    pains: "Ti *riconosci*?",
    how: ["Come *lavora*.", "Qualifica il contatto, prepara il preventivo e segue il cliente fino alla firma."],
    what: ["Cosa *comprende*.", "Dal modulo del sito al CRM, senza contatti persi per strada."],
    change: ["Cosa *cambia*.", "Lo stesso lavoro, misurato prima e dopo."],
    links: ["Si collega a *ciò che usi*.", "CRM, email e calendario: l’agente aggiorna tutto mentre lavora."],
  },
};

const EN: typeof IT = {
  more: "See how it works",
  roi: "Estimate the savings",
  steps: ["From the first call *to an agent at work*.", "Numbers first, then the investment. Every step ends with a result you can check."],
  cta: ["Let’s talk about *your process*.", "In 30 minutes we work out which job to hand to AI first and how much time it can give back to your team."],
  promise: "Our *guarantees*.",
  no: { title: "What we won’t promise", items: ["To replace the people who decide: the agent works, the important choices stay with you.", "Results without measuring them: the pilot exists to see the real numbers.", "An off-the-shelf product passed off as bespoke."] },
  faq: "Frequently asked *questions*.",
  before: "Today",
  after: "With the agent",
  others: "Other *services*.",
  care: {
    hero: "Customer service *always open*.",
    facts: [["In seconds", "Answers arrive right away, at night and on holidays too."], ["On every channel", "Chat, email, WhatsApp and phone, with the same information."], ["Never alone", "Sensitive cases go to your team, already summarised."]],
    pains: "Sound *familiar*?",
    how: ["How it *works*.", "It reads the request, checks your systems and answers with the real data."],
    what: ["What’s *included*.", "An agent set up for your business, not a generic responder."],
    change: ["What *changes*.", "The same work, measured before and after."],
    links: ["Works with *what you use*.", "No new software to learn: the agent works inside your tools."],
  },
  docs: {
    hero: "Paperwork *always in order*.",
    facts: [["Read in seconds", "Invoices, delivery notes, orders and contracts, scanned or photographed too."], ["Checked", "Every figure matched against orders, price lists and contracts."], ["Only exceptions", "You get the anomalies, with the reason."]],
    pains: "Sound *familiar*?",
    how: ["How it *works*.", "It collects, reads, checks and records: you only see what doesn’t add up."],
    what: ["What’s *included*.", "From the inbox to your ERP, without retyping anything."],
    change: ["What *changes*.", "The same work, measured before and after."],
    links: ["Works with *what you use*.", "Your ERP stays yours: the agent writes into it, as a person would."],
  },
  dept: {
    hero: "A back office *that never stops*.",
    facts: [["Whole workflows", "Orders, purchasing and admin carried forward by an agent."], ["You decide", "Important operations always wait for approval."], ["Everything logged", "Every step can be reviewed and undone."]],
    pains: "Sound *familiar*?",
    how: ["How it *works*.", "It follows the process the way you do it today, step by step, and stops when a person is needed."],
    what: ["What’s *included*.", "One more department, working inside your tools."],
    change: ["What *changes*.", "The same work, measured before and after."],
    links: ["Works with *what you use*.", "Email, ERP, spreadsheets and bank: the agent works where you work."],
  },
  sales: {
    hero: "Sales *that never sleep*.",
    facts: [["Replies in minutes", "Every enquiry gets an answer, even at eleven at night."], ["Quotes ready", "From your price lists, in your format, approved with one click."], ["No one forgotten", "Follow-ups and reminders at the right time."]],
    pains: "Sound *familiar*?",
    how: ["How it *works*.", "It qualifies the lead, prepares the quote and follows the customer to signature."],
    what: ["What’s *included*.", "From the website form to the CRM, with no leads lost on the way."],
    change: ["What *changes*.", "The same work, measured before and after."],
    links: ["Works with *what you use*.", "CRM, email and calendar: the agent updates everything as it works."],
  },
};

export const getAiPage = (l: Locale) => (l === "en" ? EN : IT);
