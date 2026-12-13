import type { CSSProperties } from "react";
import s from "./offer.module.css";

/** Passi in sequenza su una linea: un nodo per passo, l'ultimo nel colore del sito. Nessun numero. */
export function Steps({ items }: { items: { title: string; meta?: string; body: string }[] }) {
  return (
    <ol data-stagger className={s.steps} style={{ "--n": items.length } as CSSProperties}>
      {items.map((x) => (
        <li key={x.title} className={s.step}>
          <h3 className={s.stepT}>{x.title}</h3>
          {x.meta && <p className={s.stepM}>{x.meta}</p>}
          <p className={s.stepB}>{x.body}</p>
        </li>
      ))}
    </ol>
  );
}
