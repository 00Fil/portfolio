import type { Locale } from "@/i18n/routing";
import { cleanName, nameSlug } from "./intake";

/**
 * I film dei servizi AI: una storia per servizio, nello stesso linguaggio del film dei siti web.
 * Le scritte: `*parola*` nel corsivo del marchio, `*!parola*` in rosso (una cosa che si perde), `|` va a capo su un'altra battuta.
 * `{name}` è il nome dell'attività dato a Sofia (o un nome d'esempio).
 */
export type AiKey = "care" | "docs" | "dept" | "sales";

type Common = {
  ctl: { play: string; pause: string; replay: string; on: string; off: string };
  you: string;
  now: string;
  typing: string;
  msg: string;
  online: string;
  assistant: string;
};

type Film = {
  /** le scritte, nell'ordine */
  say: string[];
  end: string;
};

export type AiFilm = Common & {
  name: string;
  slug: string;
  care: Film & {
    seen: string;
    q: string;
    q2: string;
    a: string;
    found: string;
    track: { t: string; rows: [string, string][] };
    ch: string[];
    hand: { t: string; b: string; rows: [string, string][]; cta: string };
  };
  docs: Film & {
    sup: string;
    doc: { t: string; no: string; date: string; items: [string, string, string][]; total: [string, string]; to: string };
    pile: string;
    table: { t: string; cols: string[]; rows: string[][] };
    order: string;
    flag: { t: string; b: string };
    day: { t: string; ok: [string, string]; check: [string, string] };
  };
  dept: Film & {
    mail: { list: [string, string][]; from: string; subj: string; body: string };
    steps: string[];
    slow: string;
    ask: { t: string; b: string; no: string; yes: string };
    day: { t: string; n: string; l: string; wait: string; days: string[] };
  };
  sales: Film & {
    form: { t: string; f: [string, string][]; send: string };
    notif: { t: string; b: string };
    days: string[];
    late: { from: string; b: string };
    lead: { t: string; tags: string[] };
    quote: { t: string; items: [string, string][]; total: [string, string]; send: string };
    sent: string;
    call: string;
  };
};

const IT: Omit<AiFilm, "name" | "slug"> = {
  ctl: { play: "Riproduci", pause: "Pausa", replay: "Rivedi", on: "Audio attivo", off: "Audio spento" },
  you: "Tu",
  now: "ora",
  typing: "sta scrivendo…",
  msg: "Messaggio",
  online: "online",
  assistant: "Assistente",
  care: {
    say: ["Sono le *22:41*.", "Ti scrive *un cliente*.", "Nessuno *!risponde*.", "Ora immagina *il contrario*.", "Su *ogni canale*.", "E quando serve,|*passa a te*."],
    end: "Assistenza *sempre aperta*.",
    seen: "ultimo accesso ieri alle 18:02",
    q: "Ciao, il mio ordine 4821 non è ancora arrivato",
    q2: "C’è qualcuno?",
    a: "È in consegna oggi tra le 14 e le 18. Ti ho mandato il link per seguirlo.",
    found: "Ordine 4821 trovato nel gestionale",
    track: { t: "Ordine 4821", rows: [["Spedito", "ieri"], ["In consegna", "oggi, 14–18"], ["Consegnato", ""]] },
    ch: ["WhatsApp", "Email", "Telefono", "Sito"],
    hand: { t: "Serve una persona", b: "Reso dopo 40 giorni: fuori dalle regole. Ti ho preparato il riepilogo.", rows: [["Cliente", "Giulia R."], ["Richiesta", "Reso di un ordine di marzo"], ["Proposta", "Buono del 20%"]], cta: "Rispondi tu" },
  },
  docs: {
    say: ["Ogni mese,|*centinaia* di fatture.", "Copiate *a mano*.", "E un errore *!si paga*.", "Ora immagina *il contrario*.", "*Tu* controlli solo|le eccezioni."],
    end: "Documenti *in ordine*.",
    sup: "Metalli Nord S.r.l.",
    doc: { t: "Fattura", no: "n. 318", date: "12/03", items: [["Profilato 40×40", "380", "12,40"], ["Staffa zincata", "120", "0,88"], ["Trasporto", "1", "36,00"]], total: ["Totale", "4.812,00 €"], to: "Spett.le {name}" },
    pile: "Da registrare",
    table: { t: "Gestionale · fatture passive", cols: ["Fornitore", "Numero", "Ordine", "Totale"], rows: [["Ferri & Co.", "1.204", "ORD-2280", "1.090,00"], ["Gallo Group", "77", "ORD-2284", "312,40"]] },
    order: "ORD-2291",
    flag: { t: "Fattura 318 da verificare", b: "Prezzo 12,40 € invece di 11,90 € dell’ordine." },
    day: { t: "Oggi", ok: ["37", "registrate"], check: ["1", "da verificare"] },
  },
  dept: {
    say: ["Un ordine arriva *per email*.", "Qualcuno lo copia,|lo controlla, *lo conferma*.", "Ora lo fa *un agente*.", "*Decidi tu*.|Il resto va da solo."],
    end: "Il reparto *che non si ferma*.",
    mail: { list: [["Ferri & Co.", "Ordine 50 pz art. 2291"], ["Banca", "Estratto conto"], ["Gallo Group", "Conferma consegna"], ["Studio Conti", "Scadenze di aprile"]], from: "acquisti@ferri.it", subj: "Ordine 50 pz art. 2291", body: "Buongiorno, vi ordiniamo 50 pezzi dell’articolo 2291 con consegna entro venerdì. Possiamo avere lo sconto dell’ultima volta?" },
    steps: ["Email letta", "Ordine creato", "Merce disponibile", "Conferma inviata"],
    slow: "2 ore",
    ask: { t: "Sconto del 5% per Ferri & Co.?", b: "Cliente dal 2019, ultimi ordini puntuali.", no: "No", yes: "Approva" },
    day: { t: "Oggi", n: "14", l: "ordini gestiti", wait: "2 aspettano te", days: ["L", "M", "M", "G", "V"] },
  },
  sales: {
    say: ["Una richiesta arriva|*alle 22:41*.", "Il preventivo,|*dopo tre giorni*.", "Troppo *!tardi*.", "Ora immagina *il contrario*.", "Il cliente ha|*già la risposta*."],
    end: "Vendite *che non dormono*.",
    form: { t: "Richiedi un preventivo", f: [["Azienda", "Studio Ferri"], ["Di cosa hai bisogno", "12 postazioni e assistenza"], ["Budget", "8–10 mila €"]], send: "Invia" },
    notif: { t: "Nuova richiesta dal sito", b: "Studio Ferri, 12 postazioni" },
    days: ["Lun", "Mar", "Mer", "Gio"],
    late: { from: "Studio Ferri", b: "Grazie, abbiamo già scelto un altro fornitore." },
    lead: { t: "Studio Ferri", tags: ["Budget 8–10 mila €", "Priorità alta", "Decide il titolare"] },
    quote: { t: "Preventivo P-118", items: [["12 postazioni", "7.440 €"], ["Installazione", "960 €"], ["Assistenza 12 mesi", "960 €"]], total: ["Totale", "9.360 €"], send: "Invia" },
    sent: "Inviato alle 22:44",
    call: "Richiamo · giovedì alle 10",
  },
};

const EN: Omit<AiFilm, "name" | "slug"> = {
  ctl: { play: "Play", pause: "Pause", replay: "Replay", on: "Sound on", off: "Sound off" },
  you: "You",
  now: "now",
  typing: "typing…",
  msg: "Message",
  online: "online",
  assistant: "Assistant",
  care: {
    say: ["It’s *10:41 pm*.", "A *customer* writes.", "No one *!answers*.", "Now imagine *the opposite*.", "On *every channel*.", "And when needed,|*it hands over*."],
    end: "Support that’s *always open*.",
    seen: "last seen yesterday at 6:02 pm",
    q: "Hi, my order 4821 hasn’t arrived yet",
    q2: "Anyone there?",
    a: "It’s out for delivery today, 2–6 pm. I’ve sent you the tracking link.",
    found: "Order 4821 found in your system",
    track: { t: "Order 4821", rows: [["Shipped", "yesterday"], ["Out for delivery", "today, 2–6 pm"], ["Delivered", ""]] },
    ch: ["WhatsApp", "Email", "Phone", "Website"],
    hand: { t: "A person is needed", b: "Return after 40 days: outside the policy. I’ve prepared a summary.", rows: [["Customer", "Julia R."], ["Request", "Return of a March order"], ["Suggestion", "20% voucher"]], cta: "Reply yourself" },
  },
  docs: {
    say: ["Every month,|*hundreds* of invoices.", "Typed in *by hand*.", "And a mistake *!costs*.", "Now imagine *the opposite*.", "*You* only check|the exceptions."],
    end: "Paperwork *in order*.",
    sup: "Northern Metals Ltd",
    doc: { t: "Invoice", no: "no. 318", date: "12/03", items: [["Profile 40×40", "380", "12.40"], ["Galvanised bracket", "120", "0.88"], ["Shipping", "1", "36.00"]], total: ["Total", "€4,812.00"], to: "To {name}" },
    pile: "To record",
    table: { t: "ERP · supplier invoices", cols: ["Supplier", "Number", "Order", "Total"], rows: [["Ferri & Co.", "1,204", "ORD-2280", "1,090.00"], ["Gallo Group", "77", "ORD-2284", "312.40"]] },
    order: "ORD-2291",
    flag: { t: "Invoice 318 to check", b: "Price €12.40 instead of the €11.90 ordered." },
    day: { t: "Today", ok: ["37", "recorded"], check: ["1", "to check"] },
  },
  dept: {
    say: ["An order arrives *by email*.", "Someone copies it,|checks it, *confirms it*.", "Now *an agent* does it.", "*You decide*.|The rest runs itself."],
    end: "A department *that never stops*.",
    mail: { list: [["Ferri & Co.", "Order 50 pcs item 2291"], ["Bank", "Statement"], ["Gallo Group", "Delivery confirmed"], ["Conti & Partners", "April deadlines"]], from: "purchasing@ferri.com", subj: "Order 50 pcs item 2291", body: "Hello, we’d like 50 pieces of item 2291, delivered by Friday. Can we have the same discount as last time?" },
    steps: ["Email read", "Order created", "Stock available", "Confirmation sent"],
    slow: "2 hours",
    ask: { t: "5% discount for Ferri & Co.?", b: "Customer since 2019, recent orders paid on time.", no: "No", yes: "Approve" },
    day: { t: "Today", n: "14", l: "orders handled", wait: "2 waiting for you", days: ["M", "T", "W", "T", "F"] },
  },
  sales: {
    say: ["An enquiry arrives|*at 10:41 pm*.", "The quote,|*three days later*.", "Too *!late*.", "Now imagine *the opposite*.", "The customer|*already has an answer*."],
    end: "Sales *that never sleep*.",
    form: { t: "Request a quote", f: [["Company", "Ferri Studio"], ["What you need", "12 workstations and support"], ["Budget", "€8–10k"]], send: "Send" },
    notif: { t: "New enquiry from the site", b: "Ferri Studio, 12 workstations" },
    days: ["Mon", "Tue", "Wed", "Thu"],
    late: { from: "Ferri Studio", b: "Thanks, we’ve already chosen another supplier." },
    lead: { t: "Ferri Studio", tags: ["Budget €8–10k", "High priority", "Owner decides"] },
    quote: { t: "Quote P-118", items: [["12 workstations", "€7,440"], ["Installation", "€960"], ["12-month support", "€960"]], total: ["Total", "€9,360"], send: "Send" },
    sent: "Sent at 10:44 pm",
    call: "Call back · Thursday at 10",
  },
};

/** I testi del film, con il nome dell'attività (se Sofia l'ha chiesto) e qualche dettaglio del settore. */
export function getAiFilm(l: Locale, a: Record<string, string> | null): AiFilm {
  const en = l === "en";
  const base = en ? EN : IT;
  const name = cleanName(a?.name ?? "") || (en ? "Your business" : "La tua attività");
  const slug = nameSlug(name);
  const out: AiFilm = { ...base, name, slug, docs: { ...base.docs, doc: { ...base.docs.doc, to: base.docs.doc.to.replace("{name}", name) } } };
  // nella ristorazione e nel benessere il cliente prenota, non aspetta un pacco
  if (a?.sector === "food" || a?.sector === "care") {
    out.care = en
      ? { ...out.care, q: "Hi, do you have a table for 4 tonight at 8?", q2: "Hello?", a: "Yes, there’s a table at 8. I’ve booked it under Julia: the confirmation is on its way.", found: "Bookings checked", track: { t: "Booking", rows: [["Tonight", "8 pm"], ["People", "4"], ["Name", "Julia R."]] } }
      : { ...out.care, q: "Ciao, avete un tavolo per 4 stasera alle 20?", q2: "C’è qualcuno?", a: "Sì, alle 20 c’è posto. Ho prenotato a nome Giulia: ti arriva la conferma.", found: "Agenda delle prenotazioni controllata", track: { t: "Prenotazione", rows: [["Stasera", "20:00"], ["Persone", "4"], ["Nome", "Giulia R."]] } };
    if (a.sector === "care") {
      out.care = en
        ? { ...out.care, q: "Hi, can I move Thursday’s appointment?", a: "Of course: Friday at 10 or at 3 pm are free. Which do you prefer?", found: "Calendar checked", track: { t: "Free slots", rows: [["Friday", "10:00"], ["Friday", "15:00"], ["Monday", "9:30"]] } }
        : { ...out.care, q: "Ciao, posso spostare l’appuntamento di giovedì?", a: "Certo: venerdì sono liberi le 10 e le 15. Quale preferisci?", found: "Agenda controllata", track: { t: "Posti liberi", rows: [["Venerdì", "10:00"], ["Venerdì", "15:00"], ["Lunedì", "9:30"]] } };
    }
  }
  return out;
}
