import type { ReactNode } from "react";
import type { ServiceKey } from "@/content/services";
import { Bead } from "@/components/glass/Bead";

/*
 * Pittogrammi a tratto unico, nello spirito di SF Symbols: griglia di 24, tratto 1,5 arrotondato,
 * un solo colore (quello del testo), nessun riempimento.
 */
const P: Record<ServiceKey, ReactNode> = {
  // una nuvoletta di dialogo con le onde della voce
  care: (
    <>
      <path d="M20.5 11.5c0 4.14-3.8 7.5-8.5 7.5-1.2 0-2.36-.22-3.4-.62L4 19.5l1.15-3.45C4.1 14.78 3.5 13.2 3.5 11.5 3.5 7.36 7.3 4 12 4s8.5 3.36 8.5 7.5Z" />
      <path d="M8.5 10.5v2M12 9v5M15.5 10.5v2" />
    </>
  ),
  // un foglio con la spunta della verifica
  docs: (
    <>
      <path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3.5V8h4.5" />
      <path d="m9 14 2 2 4-4.5" />
    </>
  ),
  // tre nodi collegati: un flusso di lavoro
  dept: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
      <path d="M7 10.5v3.25A2.25 2.25 0 0 0 9.25 16h4.25" />
      <path d="M17 13.5v-3.25A2.25 2.25 0 0 0 14.75 8H10.5" />
    </>
  ),
  // una freccia che sale verso l'obiettivo
  sales: (
    <>
      <path d="M4 4v14.5A1.5 1.5 0 0 0 5.5 20H20" />
      <path d="m7.5 15 3.5-4 3 2.5 5-6" />
      <path d="M15.5 7.5H19V11" />
    </>
  ),
  web: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="3" />
      <path d="M3 8.75h18" />
      <path d="M6 6.65h.01M8.25 6.65h.01" strokeWidth="1.9" />
      <path d="M7 12.5h6M7 15.5h10" />
    </>
  ),
};

/** Il pittogramma del servizio dentro una tessera di vetro, come i tasti del sito. `size` è lo spazio che occupa. */
export function ServiceIcon({ k, size = 40, className = "" }: { k: ServiceKey; size?: number; className?: string }) {
  const s = Math.round(size * 0.5);
  return (
    <Bead aria-hidden radius={Math.round(size * 0.32)} className={`inline-flex shrink-0 items-center justify-center text-ink ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {P[k]}
      </svg>
    </Bead>
  );
}
