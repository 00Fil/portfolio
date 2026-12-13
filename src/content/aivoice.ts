import type { AiKey } from "./aifilm";

/** La voce dei film AI: un clip per servizio e lingua; per ogni frase (le scritte, poi la chiusura) l'inizio e la fine in secondi. */
type Track = { src: string; seg: [number, number][] };

export const AI_VOICE: Record<"it" | "en", Record<AiKey, Track>> = {
  it: {
    care: { src: "/voice/it_care.mp3", seg: [[0, 1.85], [1.86, 3.1], [3.13, 4.45], [4.63, 6.45], [6.47, 7.65], [7.75, 9.9], [9.89, 11.9]] },
    docs: { src: "/voice/it_docs.mp3", seg: [[0, 2.2], [2.31, 3.65], [3.95, 5.65], [5.87, 7.65], [7.75, 10.15], [10.16, 11.65]] },
    dept: { src: "/voice/it_dept.mp3", seg: [[0, 1.97], [2.04, 5.5], [5.67, 7.0], [7.07, 9.5], [9.57, 11.5]] },
    sales: { src: "/voice/it_sales.mp3", seg: [[0, 2.37], [2.42, 4.7], [4.71, 5.85], [5.89, 7.4], [7.46, 9.58], [9.64, 11.35]] },
  },
  en: {
    care: { src: "/voice/en_care.mp3", seg: [[0, 1.9], [1.91, 3.2], [3.19, 4.8], [4.84, 6.3], [6.26, 7.5], [7.49, 9.6], [9.63, 12.15]] },
    docs: { src: "/voice/en_docs.mp3", seg: [[0, 2.4], [2.4, 3.6], [3.63, 5.35], [5.45, 7.2], [7.23, 9.0], [9.06, 10.7]] },
    dept: { src: "/voice/en_dept.mp3", seg: [[0, 2.0], [2.0, 4.85], [4.85, 6.15], [6.17, 9.0], [9.19, 11.2]] },
    sales: { src: "/voice/en_sales.mp3", seg: [[0, 2.45], [2.51, 4.7], [4.77, 5.9], [6.01, 7.8], [7.87, 10.3], [10.37, 12.3]] },
  },
};
