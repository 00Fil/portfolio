/**
 * Dati del marchio. Il nome e' provvisorio: cambiandolo qui cambia ovunque (titoli, logo, intro, piè di pagina, card).
 * Un campo vuoto ("") nasconde l'elemento corrispondente.
 */
export const profile = {
  /** Nome del marchio: logo, titoli e firma. */
  name: "Ardesia",
  city: "Brescia",
  email: "",
  github: "",
  linkedin: "",
  instagram: "",
  /** Numero WhatsApp in formato internazionale senza spazi né +, es. "393331234567". */
  whatsapp: "",
  /** Documenti scaricabili in /public, per lingua (vuoti: nessun tasto). */
  cv: { it: "", en: "" },
  /** dominio pubblico (sitemap, metadati): dalla variabile SITE_URL su Dokploy */
  site: (process.env.SITE_URL || "https://example.com").replace(/\/$/, ""),
  /** Area clienti inclusa in ogni progetto: link agli store e alla versione web. Vuoti: i tasti puntano a "#". */
  clientArea: { ios: "", android: "", web: "" },
  /**
   * Chiamate conoscitive da 30 minuti: giorni (1 = lunedì), fasce orarie in ora italiana,
   * preavviso minimo e quanti giorni avanti si può prenotare.
   */
  booking: {
    tz: "Europe/Rome",
    minutes: 30,
    days: [1, 2, 3, 4, 5],
    windows: [
      ["09:30", "12:30"],
      ["14:30", "18:30"],
    ] as [string, string][],
    noticeHours: 20,
    horizonDays: 14,
  },
};
