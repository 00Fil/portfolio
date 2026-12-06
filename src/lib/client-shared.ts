/** Un cliente con accesso all'area riservata. La password e' salvata come hash scrypt. */
export type Client = {
  id?: string;
  created?: string;
  email: string;
  name: string;
  hash: string;
  project?: string;
  /** Fase attuale, da 0 a 4 (Analisi, Pianificazione, Sviluppo, Collaudo e rilascio, Assistenza). */
  phase?: number;
  /** Avanzamento complessivo, da 0 a 100. */
  progress?: number;
  /** Indirizzo della versione in lavorazione da provare, con il suo numero e la data. */
  preview?: string;
  version?: string;
  /** Data dell'ultimo aggiornamento (ISO, es. "2026-11-08"). */
  updated?: string;
  /** Prossimo traguardo. */
  next?: { label: string; date?: string };
  /** Diario del progetto, dal più recente. */
  updates?: { date: string; text: string }[];
  /** Preventivo, contratto, fatture, manuali. */
  docs?: { label: string; url: string; meta?: string }[];
};


/* ---- pagamenti ---- */
export type PayStatus = "open" | "paid" | "canceled";
export type Payment = {
  id: string;
  slug: string;
  title: string;
  detail: string;
  /** importo in centesimi */
  amount: number;
  currency: "eur";
  /** email del cliente a cui e' destinato; vuoto = chiunque abbia il link */
  email: string;
  status: PayStatus;
  created: string;
  due?: string;
  paidAt?: string;
  /** sessione Stripe che l'ha saldato */
  session?: string;
  payer?: string;
  free?: boolean;
};

export const euro = (cents: number) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(cents / 100);
