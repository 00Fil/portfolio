import type { Locale } from "@/i18n/routing";
import type { ServiceKey } from "./services";

type L = Record<Locale, string>;

/** Cosa può comparire dentro una risposta, oltre al testo. */
export type Widget = { kind: "book"; path?: string } | { kind: "service"; key: ServiceKey } | { kind: "project"; slug: string } | { kind: "projects" } | { kind: "area" } | { kind: "roi" } | { kind: "contact" } | { kind: "handoff" };

export type Intent = { id: string; kw: string[]; a: L; w?: Widget[]; chip?: L };

/*
 * Le risposte dell'assistente. Le parole chiave sono radici: "prezz" prende prezzo e prezzi.
 * Vale sempre la risposta con più corrispondenze; a parità, quella più in alto.
 */
export const INTENTS: Intent[] = [
  {
    id: "start",
    kw: ["avvi", "inizi", "partir", "comincia", "lanciar", "nuov", "start", "launch", "begin", "new"],
    a: {
      it: "Bene. Dimmi in due righe quale processo ti porta via più tempo e ti dico come lo imposteremmo, oppure prenota subito l’analisi gratuita di 30 minuti.",
      en: "Great. Tell me in a couple of lines which process takes up most of your time and I’ll tell you how we’d approach it, or book the free 30-minute review straight away.",
    },
    w: [{ kind: "book" }],
  },
  {
    id: "agent",
    kw: ["persona", "umano", "operator", "consulen", "consigl", "parlare", "team", "human", "advice", "someone", "consult"],
    a: {
      it: "Ti metto in contatto con il team. Lasciami nome ed email: riceve questa conversazione e ti risponde entro 24 ore.",
      en: "I’ll put you in touch with the team. Leave your name and email: they get this conversation and reply within 24 hours.",
    },
    w: [{ kind: "handoff" }],
  },
  {
    id: "support",
    kw: ["support", "assistenz", "problema", "errore", "bug", "funziona", "rotto", "bloccat", "down", "broken", "issue", "error"],
    a: {
      it: "Se sei già cliente, la via più rapida è una richiesta dall’area clienti: resta tracciata fino alla soluzione. Altrimenti descrivimi il problema e lo passo subito al team.",
      en: "If you are already a client, the quickest route is a request from the client area: it stays tracked until it is solved. Otherwise describe the issue and I’ll pass it to the team right away.",
    },
    w: [{ kind: "area" }, { kind: "handoff" }],
  },
  {
    id: "cost",
    chip: { it: "Quanto costa?", en: "How much does it cost?" },
    kw: ["cost", "prezz", "preventiv", "budget", "quanto", "tariff", "spesa", "spend", "price", "quote", "euro", "€"],
    a: {
      it: "Dipende dal processo e dai sistemi da collegare. Dopo l’analisi gratuita ricevi una proposta scritta con il costo del pilota separato da quello della messa in produzione: sai cosa paghi a ogni passo. Intanto puoi stimare quanto vale il tempo che l’AI restituisce al tuo team.",
      en: "It depends on the process and the systems to connect. After the free review you get a written proposal with the pilot priced separately from going live: you know what you pay at each step. Meanwhile you can estimate what the time AI gives back to your team is worth.",
    },
    w: [{ kind: "roi" }, { kind: "book" }],
  },
  {
    id: "time",
    chip: { it: "In quanto tempo?", en: "How long does it take?" },
    kw: ["tempo", "tempi", "quando", "pront", "settiman", "mesi", "durat", "scadenz", "consegn", "time", "long", "deadline", "ready", "weeks", "months"],
    a: {
      it: "Un pilota dura da due a quattro settimane e si chiude con numeri misurati sul tuo processo. Un sito completo richiede di solito da quattro a otto settimane.",
      en: "A pilot takes two to four weeks and ends with figures measured on your process. A complete website usually takes four to eight weeks.",
    },
    w: [{ kind: "book" }],
  },
  {
    id: "method",
    chip: { it: "Come si parte?", en: "How do we start?" },
    kw: ["metod", "process", "fasi", "gestion", "organizz", "approcc", "pilota", "pilot", "manage", "run", "method", "approach", "steps"],
    a: {
      it: "In tre passi: un’analisi gratuita di 30 minuti sul processo che costa di più, un pilota di qualche settimana sui tuoi dati con risultati misurati, e la messa in produzione solo se i numeri tornano.",
      en: "In three steps: a free 30-minute review of the process that costs you most, a pilot of a few weeks on your data with measured results, and going live only if the numbers add up.",
    },
    w: [{ kind: "book" }],
  },
  {
    id: "data",
    chip: { it: "I miei dati sono al sicuro?", en: "Is my data safe?" },
    kw: ["dati", "privacy", "gdpr", "sicur", "riservat", "server", "propriet", "act", "data", "secure", "safe", "own"],
    a: {
      it: "I dati restano su server in UE o nella tua infrastruttura, con accessi per ruolo e un registro di ogni operazione. I modelli che usiamo non si addestrano sui tuoi dati, e configurazioni e automazioni restano intestate a te.",
      en: "Data stays on EU servers or in your own infrastructure, with role-based access and a log of every operation. The models we use don’t train on your data, and configurations and automations stay in your name.",
    },
  },
  {
    id: "errors",
    kw: ["sbagli", "error", "allucin", "inventa", "fidar", "controll", "approv", "wrong", "mistake", "trust", "halluc"],
    a: {
      it: "Ogni agente lavora con regole e limiti scritti, risponde solo con i tuoi dati e passa a una persona quando non è sicuro. Le operazioni importanti aspettano sempre un’approvazione, e nel pilota misuriamo gli errori prima di estendere.",
      en: "Every agent works within written rules and limits, answers only from your data and hands over to a person when unsure. Important operations always wait for approval, and in the pilot we measure errors before going further.",
    },
  },
  {
    id: "where",
    kw: ["brescia", "remot", "distanz", "italia", "ester", "ingles", "dove", "zona", "where", "abroad", "english", "remote", "located"],
    a: {
      it: "Siamo a Brescia e lavoriamo con aziende in tutta Italia, da remoto o di persona, in italiano e in inglese.",
      en: "We are based in Brescia and work with companies across Italy, remotely or in person, in Italian and English.",
    },
    w: [{ kind: "book" }],
  },
  {
    id: "existing",
    kw: ["esistent", "già", "gia", "gestional", "erp", "crm", "integr", "colleg", "programm", "existing", "legacy", "already", "software", "connect"],
    a: {
      it: "Gli agenti si collegano agli strumenti che usi già: gestionali, CRM, email, fogli di calcolo e portali, tramite API, file o email. Non serve cambiare software.",
      en: "The agents connect to the tools you already use: management systems, CRMs, email, spreadsheets and portals, through APIs, files or email. No need to change software.",
    },
    w: [{ kind: "service", key: "dept" }],
  },
  {
    id: "area",
    kw: ["area", "clienti", "dashboard", "avanzament", "accesso", "accedi", "login", "richiest", "client", "progress", "portal"],
    a: {
      it: "Ogni cliente ha la sua area riservata: avanzamento, versione da provare, richieste di modifica tracciate, documenti e pagamenti.",
      en: "Every client has a private area: progress, preview build, tracked change requests, documents and payments.",
    },
    w: [{ kind: "area" }],
  },
  {
    id: "work",
    chip: { it: "Fammi vedere dei lavori", en: "Show me some work" },
    kw: ["lavor", "progett", "esempi", "portfolio", "casi", "realizzat", "fatto", "work", "projects", "examples", "case"],
    a: {
      it: "Ecco alcuni prodotti che abbiamo progettato e messo in produzione, ognuno con la sua pagina.",
      en: "Here are some products we designed and put into production, each with its own page.",
    },
    w: [{ kind: "projects" }],
  },
  {
    id: "who",
    kw: ["chi", "siete", "agenzia", "azienda", "team", "esperienz", "who", "about", "agency", "company", "experience"],
    a: {
      it: "Siamo un’agenzia AI con sede a Brescia: progettiamo agenti che si occupano di assistenza clienti, documenti e back office, e siti web completi. Seguiamo ogni progetto dall’analisi alla messa in produzione, e dopo.",
      en: "We are an AI agency based in Brescia: we design agents that handle customer service, documents and back office, and complete websites. We follow every project from analysis to production, and beyond.",
    },
    w: [{ kind: "book" }],
  },
  {
    id: "contact",
    chip: { it: "Prenota l’analisi gratuita", en: "Book the free review" },
    kw: ["contatt", "email", "mail", "telefon", "chiamat", "parlar", "sentirc", "prenot", "appuntament", "call", "contact", "talk", "meet", "book", "phone"],
    a: {
      it: "Il modo più veloce è l’analisi gratuita di 30 minuti: scegli il giorno e l’ora tra quelli liberi e ti arriva subito l’invito.",
      en: "The quickest way is the free 30-minute review: pick a free day and time and the invite arrives straight away.",
    },
    w: [{ kind: "book" }, { kind: "contact" }],
  },
];

/** Parole che portano a un servizio. */
export const SERVICE_KW: Record<ServiceKey, string[]> = {
  care: ["assistenz", "client", "customer", "support", "chatbot", "bot", "whatsapp", "telefon", "centralin", "ticket", "rispost", "chat", "faq", "service"],
  docs: ["document", "fattur", "ddt", "pdf", "contratt", "bolle", "scansion", "ocr", "archivi", "pec", "invoice", "contract", "documents", "paperwork"],
  dept: ["reparto", "reparti", "back", "office", "ordin", "acquist", "amministr", "magazzin", "automat", "automazion", "agent", "processo", "procedur", "workflow", "department", "orders", "admin"],
  sales: ["vendit", "venditor", "commercial", "lead", "preventiv", "contatti", "crm", "follow", "trattativ", "sales", "quotes", "prospect"],
  web: ["sito", "siti", "web", "landing", "pagin", "website", "ecommerce", "negozio", "seo", "google", "webapp"],
};

/** Parole che portano a un progetto. */
export const PROJECT_KW: Record<string, string[]> = {
  relay: ["relay", "ponte", "appunti", "clipboard"],
  creacloud: ["creacloud", "calendari", "lezion", "tutor", "doposcuola", "scuola", "school"],
  unispace: ["unispace", "studycut", "studykit", "trascri", "universit"],
};
