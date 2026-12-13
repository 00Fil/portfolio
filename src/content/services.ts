import * as si from "simple-icons";
import type { Locale } from "@/i18n/routing";

type L = Record<Locale, string>;
export type ServiceKey = "care" | "docs" | "dept" | "sales" | "web";
type Tech = { name: string; path?: string };
const k = (name: string, icon?: { path: string }): Tech => ({ name, path: icon?.path });

export type Service = {
  slug: string;
  key: ServiceKey;
  label: L;
  title: L;
  short: L;
  lead: L;
  /** situazioni in cui il cliente si riconosce: il problema prima della soluzione */
  pains: L[];
  /** come lavora, passo per passo */
  flow: { title: L; body: L }[];
  includes: { title: L; body: L }[];
  /** cosa cambia nel lavoro di tutti i giorni */
  shift: { before: L; after: L }[];
  /** strumenti a cui si collega */
  stack: Tech[];
  /** il primo passo concreto: cosa si costruisce nel pilota e in quanto tempo */
  pilot: { weeks: L; body: L };
  faq: { q: L; a: L }[];
  /** quota di lavoro ripetitivo che il calcolatore propone di partenza per questo processo, in % */
  share: number;
};

export const SERVICES: Service[] = [
  {
    slug: "assistenza-clienti-ai",
    key: "care",
    share: 60,
    label: { it: "Customer service", en: "Customer service" },
    title: { it: "Assistenza clienti AI", en: "AI customer service" },
    short: {
      it: "Un agente che risponde a clienti e fornitori su chat, email, WhatsApp e telefono, a ogni ora, e passa a una persona quando serve.",
      en: "An agent that answers customers and suppliers over chat, email, WhatsApp and phone, at any hour, and hands over to a person when needed.",
    },
    lead: {
      it: "Risponde alle domande che si ripetono, controlla ordini e spedizioni nei tuoi sistemi, apre e chiude le pratiche. Il tuo team si occupa solo dei casi che richiedono davvero una persona.",
      en: "It answers the questions that keep coming back, checks orders and shipments in your systems, opens and closes cases. Your team only handles what really needs a person.",
    },
    pains: [
      { it: "Metà delle richieste sono sempre le stesse: dov’è il mio ordine, quali sono gli orari, come si fa un reso.", en: "Half the requests are always the same: where is my order, what are your hours, how do I return something." },
      { it: "Fuori orario e nei picchi i clienti aspettano ore, e una parte non torna.", en: "Outside office hours and at peak times customers wait for hours, and some never come back." },
      { it: "Le risposte cambiano a seconda di chi le dà, e nessuno ha il quadro di cosa chiedono davvero i clienti.", en: "Answers depend on who gives them, and nobody sees what customers are really asking." },
    ],
    flow: [
      { title: { it: "Arriva la richiesta", en: "A request comes in" }, body: { it: "Da chat, email, WhatsApp o telefono: l’agente la legge o la ascolta e capisce cosa serve.", en: "Through chat, email, WhatsApp or phone: the agent reads or listens and works out what is needed." } },
      { title: { it: "Controlla nei tuoi sistemi", en: "It checks your systems" }, body: { it: "Stato dell’ordine, spedizione, disponibilità, procedura: prende il dato vero, non lo inventa.", en: "Order status, shipment, stock, procedure: it fetches the real data instead of guessing." } },
      { title: { it: "Risponde o agisce", en: "It answers or acts" }, body: { it: "Risponde nel tono del tuo marchio, apre un reso, sposta un appuntamento, registra la pratica.", en: "It replies in your brand’s voice, opens a return, moves an appointment, logs the case." } },
      { title: { it: "Passa a una persona", en: "It hands over" }, body: { it: "I casi delicati arrivano al tuo team con la conversazione già riassunta e i dati pronti.", en: "Sensitive cases reach your team with the conversation already summarised and the data ready." } },
    ],
    includes: [
      { title: { it: "Tutti i canali, una sola conoscenza", en: "Every channel, one knowledge base" }, body: { it: "Chat sul sito, email, WhatsApp e telefono con voce naturale: stesse informazioni e stesso tono ovunque.", en: "Website chat, email, WhatsApp and phone with a natural voice: the same information and tone everywhere." } },
      { title: { it: "Risposte dai tuoi dati", en: "Answers from your data" }, body: { it: "Ordini, spedizioni, listini e procedure letti dai tuoi sistemi. Se un’informazione manca, lo dice e passa la mano.", en: "Orders, shipments, price lists and procedures read from your systems. If something is missing, it says so and hands over." } },
      { title: { it: "Passaggio a una persona", en: "Hand-over to a person" }, body: { it: "Regole chiare su cosa resta all’agente e cosa va al team, con il riassunto della conversazione.", en: "Clear rules on what the agent handles and what goes to your team, with a summary of the conversation." } },
      { title: { it: "Report ogni settimana", en: "Weekly reports" }, body: { it: "Motivi di contatto, tempi di risposta, casi risolti e da migliorare: sai cosa chiedono i clienti.", en: "Reasons for contact, response times, cases solved and to improve: you know what customers ask." } },
    ],
    shift: [
      { before: { it: "Risposte in ore, solo in orario d’ufficio", en: "Answers in hours, office hours only" }, after: { it: "Risposte in pochi secondi, a ogni ora", en: "Answers in seconds, at any hour" } },
      { before: { it: "Il team passa la giornata sulle stesse domande", en: "The team spends the day on the same questions" }, after: { it: "Il team segue solo i casi che contano", en: "The team only handles the cases that matter" } },
      { before: { it: "Nessuna traccia di cosa chiedono i clienti", en: "No record of what customers ask" }, after: { it: "Ogni contatto registrato e analizzato", en: "Every contact logged and analysed" } },
    ],
    stack: [k("WhatsApp", si.siWhatsapp), k("Gmail", si.siGmail), k("Zendesk", si.siZendesk), k("HubSpot", si.siHubspot), k("Shopify", si.siShopify), k("WooCommerce", si.siWoocommerce)],
    pilot: {
      weeks: { it: "2–3 settimane", en: "2–3 weeks" },
      body: {
        it: "Partiamo dal canale con più richieste. L’agente risponde prima in prova, accanto al tuo team, poi da solo sulle domande che gestisce bene. Misuriamo quante richieste chiude senza intervento.",
        en: "We start from the busiest channel. The agent first answers on trial, next to your team, then on its own for the questions it handles well. We measure how many requests it closes without help.",
      },
    },
    faq: [
      { q: { it: "E se l’AI sbaglia una risposta?", en: "What if the AI gives a wrong answer?" }, a: { it: "Risponde solo con le informazioni dei tuoi sistemi e delle tue procedure; quando non è sicura passa a una persona. Ogni conversazione è registrata e la rivediamo insieme nelle prime settimane.", en: "It only answers with information from your systems and procedures; when it is unsure it hands over to a person. Every conversation is logged and we review them together in the first weeks." } },
      { q: { it: "I clienti capiscono che parlano con un’AI?", en: "Do customers know they are talking to an AI?" }, a: { it: "Sì, lo dichiara sempre, come richiede l’AI Act. In ogni momento il cliente può chiedere una persona.", en: "Yes, it always says so, as the EU AI Act requires. Customers can ask for a person at any time." } },
      { q: { it: "Funziona anche al telefono?", en: "Does it work on the phone too?" }, a: { it: "Sì: risponde con una voce naturale, capisce le domande e può trasferire la chiamata al tuo centralino.", en: "Yes: it answers with a natural voice, understands questions and can transfer the call to your switchboard." } },
    ],
  },
  {
    slug: "controllo-documenti",
    key: "docs",
    share: 70,
    label: { it: "Documenti", en: "Documents" },
    title: { it: "Controllo documenti", en: "Document control" },
    short: {
      it: "Fatture, DDT, ordini e contratti letti, verificati e registrati in automatico. Le anomalie arrivano a te prima di diventare costi.",
      en: "Invoices, delivery notes, orders and contracts read, checked and recorded automatically. Anomalies reach you before they become costs.",
    },
    lead: {
      it: "L’AI legge i documenti che arrivano da email, PEC e portali, estrae i dati, li confronta con ordini e contratti e li registra nel gestionale. Le persone controllano solo le eccezioni.",
      en: "AI reads the documents that arrive by email, certified mail and portals, extracts the data, compares it with orders and contracts and records it in your system. People only check the exceptions.",
    },
    pains: [
      { it: "Ore ogni settimana a ricopiare dati da PDF e scansioni nel gestionale.", en: "Hours every week copying data from PDFs and scans into your system." },
      { it: "Un prezzo diverso dall’ordine o una quantità sbagliata passano inosservati e si pagano.", en: "A price that differs from the order or a wrong quantity slips through and gets paid." },
      { it: "Quando serve un documento, nessuno sa dove sia finito.", en: "When a document is needed, nobody knows where it ended up." },
    ],
    flow: [
      { title: { it: "Raccoglie", en: "It collects" }, body: { it: "Prende i documenti da caselle email, PEC, cartelle condivise e portali dei fornitori.", en: "It picks up documents from inboxes, certified mail, shared folders and supplier portals." } },
      { title: { it: "Legge ed estrae", en: "It reads and extracts" }, body: { it: "PDF, scansioni, foto, XML della fattura elettronica: riconosce il tipo di documento e ne estrae i dati.", en: "PDFs, scans, photos, e-invoice XML: it recognises the document type and extracts the data." } },
      { title: { it: "Verifica", en: "It checks" }, body: { it: "Confronta prezzi, quantità, scadenze e condizioni con ordini, listini e contratti.", en: "It compares prices, quantities, due dates and terms against orders, price lists and contracts." } },
      { title: { it: "Registra o segnala", en: "It records or flags" }, body: { it: "Se tutto torna, registra nel gestionale. Se qualcosa non torna, te lo segnala con il motivo.", en: "If everything matches, it records it in your system. If not, it flags it to you with the reason." } },
    ],
    includes: [
      { title: { it: "Qualsiasi formato", en: "Any format" }, body: { it: "PDF, scansioni, foto da telefono, XML ed email, anche documenti scritti male o in più lingue.", en: "PDFs, scans, phone photos, XML and email, including poorly written or multilingual documents." } },
      { title: { it: "Verifica incrociata", en: "Cross-checking" }, body: { it: "Ogni dato confrontato con la sua fonte: ordine, listino, contratto, documento di trasporto.", en: "Every figure checked against its source: order, price list, contract, delivery note." } },
      { title: { it: "Dritto nel gestionale", en: "Straight into your system" }, body: { it: "I dati validati entrano nel tuo gestionale o ERP senza ricopiarli a mano.", en: "Validated data goes into your management system or ERP without retyping." } },
      { title: { it: "Archivio che risponde", en: "An archive that answers" }, body: { it: "Ogni documento classificato e ritrovabile con una domanda: “le fatture di marzo sopra i 5.000 €”.", en: "Every document classified and found with a question: “March invoices over €5,000”." } },
    ],
    shift: [
      { before: { it: "Dati ricopiati a mano, documento per documento", en: "Data retyped by hand, one document at a time" }, after: { it: "Dati estratti e registrati da soli", en: "Data extracted and recorded on its own" } },
      { before: { it: "Errori scoperti a fine mese, se va bene", en: "Errors found at month end, if at all" }, after: { it: "Anomalie segnalate appena arriva il documento", en: "Anomalies flagged as soon as the document arrives" } },
      { before: { it: "Documenti sparsi tra email e cartelle", en: "Documents scattered across email and folders" }, after: { it: "Un archivio unico che si interroga a parole", en: "One archive you can query in plain words" } },
    ],
    stack: [k("Gmail", si.siGmail), k("Google Sheets", si.siGooglesheets), k("PostgreSQL", si.siPostgresql), k("Python", si.siPython), k("n8n", si.siN8n), k("Claude", si.siClaude)],
    pilot: {
      weeks: { it: "2–4 settimane", en: "2–4 weeks" },
      body: {
        it: "Scegliamo un tipo di documento, per esempio le fatture passive. L’AI le elabora sui tuoi documenti reali degli ultimi mesi e confrontiamo i suoi risultati con quelli del tuo ufficio.",
        en: "We pick one document type, for example supplier invoices. The AI processes your real documents from recent months and we compare its results with your office’s.",
      },
    },
    faq: [
      { q: { it: "Quanto è precisa?", en: "How accurate is it?" }, a: { it: "Lo misuriamo sui tuoi documenti nel pilota, prima di andare avanti. Ogni dato ha un livello di sicurezza: sotto la soglia che decidi tu, il documento passa a una persona.", en: "We measure it on your documents during the pilot, before going further. Every field has a confidence level: below the threshold you set, the document goes to a person." } },
      { q: { it: "Funziona con il mio gestionale?", en: "Does it work with my management system?" }, a: { it: "Nella maggior parte dei casi sì: tramite le sue API, un’esportazione o i file che già importa. Lo verifichiamo nella prima chiamata.", en: "In most cases yes: through its API, an export or the files it already imports. We check this on the first call." } },
      { q: { it: "Dove finiscono i documenti?", en: "Where do the documents go?" }, a: { it: "Restano nei tuoi sistemi o su server in UE. I modelli usati non si addestrano sui tuoi dati.", en: "They stay in your systems or on EU servers. The models used do not train on your data." } },
    ],
  },
  {
    slug: "reparti-ai",
    key: "dept",
    share: 50,
    label: { it: "Reparti AI", en: "AI departments" },
    title: { it: "Reparti AI", en: "AI departments" },
    short: {
      it: "Agenti che portano avanti interi flussi di back office, ordini, acquisti e amministrazione, con una persona che supervisiona.",
      en: "Agents that run entire back-office flows, orders, purchasing and admin, with a person supervising.",
    },
    lead: {
      it: "Mappiamo il lavoro del reparto passo per passo e lo affidiamo ad agenti che usano i tuoi strumenti come un collega: leggono, decidono secondo le tue regole, eseguono, e chiedono conferma dove serve.",
      en: "We map the department’s work step by step and hand it to agents that use your tools like a colleague: they read, decide by your rules, act, and ask for approval where it matters.",
    },
    pains: [
      { it: "Persone qualificate passano le giornate a spostare dati tra email, gestionale e fogli di calcolo.", en: "Skilled people spend their days moving data between email, your system and spreadsheets." },
      { it: "Ogni volta che il lavoro cresce, l’unica soluzione sembra assumere.", en: "Every time the workload grows, hiring seems the only answer." },
      { it: "Le procedure vivono nella testa di chi le fa: se manca, tutto rallenta.", en: "Procedures live in people’s heads: when someone is away, everything slows down." },
    ],
    flow: [
      { title: { it: "Mappiamo il processo", en: "We map the process" }, body: { it: "Attività, tempi, regole ed eccezioni del reparto, con chi ci lavora ogni giorno.", en: "Tasks, timing, rules and exceptions, with the people who do the work every day." } },
      { title: { it: "Scriviamo le regole", en: "We write the rules" }, body: { it: "Cosa può fare ogni agente, con quali permessi, e quali decisioni restano a una persona.", en: "What each agent may do, with which permissions, and which decisions stay with a person." } },
      { title: { it: "Gli agenti lavorano", en: "The agents work" }, body: { it: "Ricevono ordini, aggiornano il gestionale, scrivono a clienti e fornitori, preparano documenti.", en: "They take orders, update your system, write to customers and suppliers, prepare documents." } },
      { title: { it: "Tu supervisioni", en: "You supervise" }, body: { it: "Una console mostra cosa hanno fatto, perché, e cosa aspetta la tua approvazione.", en: "A console shows what they did, why, and what is waiting for your approval." } },
    ],
    includes: [
      { title: { it: "Mappatura del reparto", en: "Department mapping" }, body: { it: "Un documento che descrive il processo com’è oggi e indica cosa automatizzare per primo, con il risparmio stimato.", en: "A document describing the process today and what to automate first, with the estimated saving." } },
      { title: { it: "Agenti con limiti chiari", en: "Agents with clear limits" }, body: { it: "Compiti, permessi e soglie definiti per ogni agente; le operazioni importanti chiedono sempre conferma.", en: "Tasks, permissions and thresholds set for each agent; important operations always ask for confirmation." } },
      { title: { it: "Dentro i tuoi strumenti", en: "Inside your tools" }, body: { it: "Gestionale, CRM, email, fogli di calcolo e portali: lavorano dove lavora già il tuo team.", en: "Management system, CRM, email, spreadsheets and portals: they work where your team already works." } },
      { title: { it: "Console e registro", en: "Console and log" }, body: { it: "Ogni azione registrata con il suo motivo, da rivedere, correggere o annullare.", en: "Every action logged with its reason, to review, correct or undo." } },
    ],
    shift: [
      { before: { it: "Il lavoro cresce, servono persone", en: "Work grows, you need more people" }, after: { it: "Il lavoro cresce, gli agenti lo assorbono", en: "Work grows, the agents absorb it" } },
      { before: { it: "Procedure nella testa di pochi", en: "Procedures in a few people’s heads" }, after: { it: "Procedure scritte, eseguite sempre allo stesso modo", en: "Written procedures, run the same way every time" } },
      { before: { it: "Il team sposta dati", en: "The team moves data around" }, after: { it: "Il team decide e segue i clienti", en: "The team decides and looks after customers" } },
    ],
    stack: [k("n8n", si.siN8n), k("Claude", si.siClaude), k("Gemini", si.siGooglegemini), k("Google Sheets", si.siGooglesheets), k("Gmail", si.siGmail), k("PostgreSQL", si.siPostgresql)],
    pilot: {
      weeks: { it: "3–4 settimane", en: "3–4 weeks" },
      body: {
        it: "Scegliamo il flusso che costa più ore, per esempio l’inserimento ordini. Lo automatizziamo da capo a fondo con approvazione umana su ogni passaggio critico, e misuriamo ore e errori prima e dopo.",
        en: "We pick the flow that costs the most hours, for example order entry. We automate it end to end with human approval on every critical step, and measure hours and errors before and after.",
      },
    },
    faq: [
      { q: { it: "Che fine fanno le persone del reparto?", en: "What happens to the people in the department?" }, a: { it: "Di solito passano dal lavoro ripetitivo a quello che richiede giudizio: clienti, fornitori, controllo. Sono loro a supervisionare gli agenti.", en: "Usually they move from repetitive work to work that needs judgement: customers, suppliers, oversight. They are the ones supervising the agents." } },
      { q: { it: "Un agente può fare danni?", en: "Can an agent cause damage?" }, a: { it: "Lavora solo con i permessi che gli diamo e le operazioni importanti aspettano un’approvazione. Ogni azione resta registrata e si può annullare.", en: "It only works with the permissions we give it, and important operations wait for approval. Every action is logged and can be undone." } },
      { q: { it: "Serve cambiare i programmi che usiamo?", en: "Do we need to change the software we use?" }, a: { it: "No. Gli agenti si collegano agli strumenti che avete già, tramite API, email o file.", en: "No. The agents connect to the tools you already have, through APIs, email or files." } },
    ],
  },
  {
    slug: "vendite-preventivi",
    key: "sales",
    share: 40,
    label: { it: "Vendite", en: "Sales" },
    title: { it: "Vendite e preventivi", en: "Sales and quotes" },
    short: {
      it: "Ogni richiesta riceve risposta in pochi minuti: l’AI qualifica il contatto, prepara il preventivo e segue il cliente fino alla firma.",
      en: "Every enquiry gets an answer in minutes: AI qualifies the lead, drafts the quote and follows up until signature.",
    },
    lead: {
      it: "Le richieste che restano in coda sono vendite perse. L’agente risponde subito, raccoglie quello che serve, prepara il preventivo dai tuoi listini e lo passa al commerciale giusto, con il contatto già caldo.",
      en: "Enquiries left waiting are lost sales. The agent replies at once, gathers what is needed, drafts the quote from your price lists and passes it to the right salesperson, with the lead already warm.",
    },
    pains: [
      { it: "Le richieste arrivate la sera o nel weekend ricevono risposta giorni dopo, quando il cliente ha già scelto.", en: "Enquiries that arrive in the evening or at weekends get answered days later, after the customer has chosen." },
      { it: "I commerciali perdono tempo con contatti che non compreranno mai.", en: "Salespeople waste time on leads that will never buy." },
      { it: "Preparare un preventivo richiede ore, e i follow-up si dimenticano.", en: "Drafting a quote takes hours, and follow-ups get forgotten." },
    ],
    flow: [
      { title: { it: "Risponde subito", en: "It replies at once" }, body: { it: "Da sito, email, WhatsApp o moduli, a qualsiasi ora.", en: "From your website, email, WhatsApp or forms, at any hour." } },
      { title: { it: "Qualifica", en: "It qualifies" }, body: { it: "Fa le domande giuste su esigenze, tempi e budget, e assegna una priorità.", en: "It asks the right questions about needs, timing and budget, and sets a priority." } },
      { title: { it: "Prepara il preventivo", en: "It drafts the quote" }, body: { it: "Una bozza con prezzi e condizioni aggiornati, da approvare con un clic.", en: "A draft with current prices and terms, approved in one click." } },
      { title: { it: "Segue fino alla firma", en: "It follows up to signature" }, body: { it: "Promemoria e follow-up al momento giusto, tutto registrato nel CRM.", en: "Reminders and follow-ups at the right moment, all logged in the CRM." } },
    ],
    includes: [
      { title: { it: "Risposta in pochi minuti", en: "Replies in minutes" }, body: { it: "Ogni contatto riceve una risposta utile subito, anche di notte e nei festivi.", en: "Every lead gets a useful reply straight away, nights and holidays included." } },
      { title: { it: "Contatti qualificati", en: "Qualified leads" }, body: { it: "Al commerciale arrivano esigenze, budget e urgenza già raccolti, con una priorità.", en: "Salespeople receive needs, budget and urgency already collected, with a priority." } },
      { title: { it: "Preventivi dai tuoi listini", en: "Quotes from your price lists" }, body: { it: "Prezzi, sconti e condizioni applicati secondo le tue regole: nessuna bozza parte senza approvazione.", en: "Prices, discounts and terms applied by your rules: no draft goes out without approval." } },
      { title: { it: "Follow-up costanti", en: "Consistent follow-ups" }, body: { it: "Nessun preventivo dimenticato: richiami programmati e registrati nel CRM.", en: "No quote forgotten: scheduled reminders, logged in the CRM." } },
    ],
    shift: [
      { before: { it: "Risposta il giorno dopo, o mai", en: "Reply the next day, or never" }, after: { it: "Risposta in pochi minuti", en: "Reply within minutes" } },
      { before: { it: "Preventivi scritti a mano", en: "Quotes written by hand" }, after: { it: "Bozze pronte da approvare", en: "Drafts ready to approve" } },
      { before: { it: "Follow-up affidati alla memoria", en: "Follow-ups left to memory" }, after: { it: "Follow-up programmati e tracciati", en: "Scheduled, tracked follow-ups" } },
    ],
    stack: [k("HubSpot", si.siHubspot), k("Gmail", si.siGmail), k("WhatsApp", si.siWhatsapp), k("Google Calendar", si.siGooglecalendar), k("Stripe", si.siStripe), k("Shopify", si.siShopify)],
    pilot: {
      weeks: { it: "2–3 settimane", en: "2–3 weeks" },
      body: {
        it: "Colleghiamo l’agente al canale da cui arrivano più richieste e ai tuoi listini. Misuriamo tempo di prima risposta, contatti qualificati e preventivi inviati, rispetto al mese prima.",
        en: "We connect the agent to your busiest enquiry channel and to your price lists. We measure first-response time, qualified leads and quotes sent, against the month before.",
      },
    },
    faq: [
      { q: { it: "Il preventivo parte senza che lo veda nessuno?", en: "Does the quote go out without anyone seeing it?" }, a: { it: "No, a meno che tu non lo decida per certi casi semplici. Di base ogni bozza aspetta l’approvazione di un commerciale.", en: "No, unless you choose that for certain simple cases. By default every draft waits for a salesperson’s approval." } },
      { q: { it: "Si collega al mio CRM?", en: "Does it connect to my CRM?" }, a: { it: "Sì: HubSpot, Salesforce, Pipedrive e i CRM che espongono API. Se non usi un CRM, ne predisponiamo uno semplice.", en: "Yes: HubSpot, Salesforce, Pipedrive and any CRM with an API. If you don’t use one, we set up a simple one." } },
      { q: { it: "Scrive come noi?", en: "Does it write like us?" }, a: { it: "Impara tono e formule dalle vostre email e dai preventivi già inviati, e lo rivediamo insieme prima di attivarlo.", en: "It learns tone and wording from your emails and past quotes, and we review it together before switching it on." } },
    ],
  },
  {
    slug: "siti-web",
    key: "web",
    share: 30,
    label: { it: "Siti web", en: "Websites" },
    title: { it: "Siti web completi", en: "Complete websites" },
    short: {
      it: "Siti e web app curati nel design e veloci, con l’AI già dentro: assistente, prenotazioni, preventivi e area clienti.",
      en: "Well-designed, fast websites and web apps with AI built in: assistant, bookings, quotes and client area.",
    },
    lead: {
      it: "Progettiamo e sviluppiamo il sito da zero, con testi, design e struttura pensati per trasformare le visite in richieste, e lo colleghiamo agli agenti che rispondono e vendono per te.",
      en: "We design and build the site from scratch, with copy, design and structure aimed at turning visits into enquiries, and connect it to the agents that answer and sell for you.",
    },
    pains: [
      { it: "Il sito è bello ma non porta contatti.", en: "The site looks nice but brings no enquiries." },
      { it: "Su telefono è lento e chi arriva se ne va prima che si apra.", en: "It is slow on phones and visitors leave before it loads." },
      { it: "Per cambiare un testo serve chiamare qualcuno.", en: "Changing a line of text means calling someone." },
    ],
    flow: [
      { title: { it: "Strategia e testi", en: "Strategy and copy" }, body: { it: "Chi deve convincere il sito, di cosa, e con quali prove: la struttura nasce da qui.", en: "Who the site must convince, of what, and with which proof: the structure starts there." } },
      { title: { it: "Design su misura", en: "Custom design" }, body: { it: "Un’identità coerente con il tuo marchio, provata in un prototipo prima dello sviluppo.", en: "An identity consistent with your brand, tried in a prototype before development." } },
      { title: { it: "Sviluppo", en: "Development" }, body: { it: "Codice moderno, veloce su ogni telefono, con un pannello per aggiornare i contenuti da solo.", en: "Modern code, fast on any phone, with a panel to update the content yourself." } },
      { title: { it: "AI e misura", en: "AI and measurement" }, body: { it: "Assistente, prenotazioni e preventivi collegati; ogni richiesta tracciata fino alla vendita.", en: "Assistant, bookings and quotes connected; every enquiry tracked through to the sale." } },
    ],
    includes: [
      { title: { it: "Design senza template", en: "No templates" }, body: { it: "Interfaccia, animazioni e testi disegnati sul tuo marchio e su chi deve sceglierti.", en: "Interface, motion and copy designed around your brand and the people who need to choose you." } },
      { title: { it: "Pensato per convertire", en: "Built to convert" }, body: { it: "Prove, risposte alle obiezioni e inviti all’azione al posto giusto, misurati con dati veri.", en: "Proof, answers to objections and calls to action in the right place, measured with real data." } },
      { title: { it: "Veloce e trovabile", en: "Fast and findable" }, body: { it: "Prestazioni al massimo su telefono, SEO tecnica e contenuti leggibili dagli assistenti AI.", en: "Top performance on phones, technical SEO and content AI assistants can read." } },
      { title: { it: "AI integrata", en: "AI built in" }, body: { it: "Assistente, prenotazioni, pagamenti e area clienti collegati ai tuoi sistemi.", en: "Assistant, bookings, payments and client area connected to your systems." } },
    ],
    shift: [
      { before: { it: "Visite che non diventano contatti", en: "Visits that don’t become enquiries" }, after: { it: "Un percorso pensato per arrivare alla richiesta", en: "A path designed to lead to an enquiry" } },
      { before: { it: "Lento su telefono", en: "Slow on phones" }, after: { it: "Si apre in un attimo, ovunque", en: "Opens instantly, anywhere" } },
      { before: { it: "Contenuti fermi", en: "Static content" }, after: { it: "Aggiornamenti in autonomia", en: "Updates on your own" } },
    ],
    stack: [k("Next.js", si.siNextdotjs), k("React", si.siReact), k("TypeScript", si.siTypescript), k("Tailwind CSS", si.siTailwindcss), k("Stripe", si.siStripe), k("Search Console", si.siGooglesearchconsole)],
    pilot: {
      weeks: { it: "4–8 settimane", en: "4–8 weeks" },
      body: {
        it: "In due settimane hai il prototipo navigabile della home e delle pagine chiave, con i testi veri. Si sviluppa solo dopo la tua approvazione.",
        en: "Within two weeks you get a clickable prototype of the home and key pages, with real copy. Development starts only after you approve it.",
      },
    },
    faq: [
      { q: { it: "Posso modificare i contenuti da solo?", en: "Can I edit the content myself?" }, a: { it: "Sì, da un pannello semplice: testi, immagini, prodotti e pagine, senza toccare il codice.", en: "Yes, from a simple panel: text, images, products and pages, without touching the code." } },
      { q: { it: "Di chi sono sito e dominio?", en: "Who owns the site and domain?" }, a: { it: "Tuoi: codice, dominio, contenuti e accessi sono intestati a te.", en: "You do: code, domain, content and access are in your name." } },
      { q: { it: "Rifate anche siti esistenti?", en: "Do you rebuild existing sites?" }, a: { it: "Sì, mantenendo indirizzi e posizioni su Google, così non perdi le visite che hai già.", en: "Yes, keeping addresses and Google rankings so you don’t lose the traffic you already have." } },
    ],
  },
];

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);
