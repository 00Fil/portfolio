import type { ReactNode } from "react";
import type { ServiceKey } from "@/content/services";
import s from "./offer.module.css";

/** I testi delle scene, per lingua (messaggi `offer.demo`). */
export type DemoText = {
  care: { ch: string[]; q: string; a: string; tag: string; hand: string };
  docs: { kind: string; read: string; done: string; from: string; fromV: string; order: string; orderV: string; total: string; totalV: string; price: string; priceV: string; priceNote: string; flag: string };
  dept: { steps: string[]; ok: string; log: string };
  sales: { when: string; who: string; budget: string; budgetV: string; prio: string; quote: string; quoteV: string; sent: string };
  web: { url: string; h: string; cta: string; bot: string; toast: string };
};

/** Uno stato: puntino e testo, niente pillole colorate. */
const TONE = { sky: s.tSky, ok: s.tOk, amber: s.tAmber };
const St = ({ tone, children, step }: { tone: keyof typeof TONE; children: ReactNode; step?: string }) => (
  <p data-s={step} className={`${s.st} ${TONE[tone]}`}>
    <i aria-hidden />
    {children}
  </p>
);

const Check = () => (
  <svg className={s.check} viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

/** Assistenza: la domanda, l'agente che scrive, la risposta col dato vero, l'esito. */
function Care({ d }: { d: DemoText["care"] }) {
  return (
    <div className={s.panel}>
      <div className={s.tabs}>
        {d.ch.map((c, i) => (
          <span key={c} className={i === 1 ? s.tabOn : undefined}>
            {c}
          </span>
        ))}
      </div>
      <div className={s.msgs}>
        <p data-s="1" className={`${s.bub} ${s.me}`}>
          {d.q}
        </p>
        <div className={s.aiWrap}>
          <span className={s.typing} aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <p data-s="3" className={`${s.bub} ${s.ai}`}>
            {d.a}
          </p>
        </div>
      </div>
      <div className={s.foot}>
        <St tone="sky" step="4">
          {d.tag}
        </St>
        <St tone="ok" step="5">
          {d.hand}
        </St>
      </div>
    </div>
  );
}

/** Documenti: i campi letti e verificati, l'anomalia scritta per quello che è, la registrazione. */
function Docs({ d }: { d: DemoText["docs"] }) {
  const row = (k: string, v: string, step: string) => (
    <div data-s={step} className={s.row}>
      <span>{k}</span>
      <b>
        {v}
        <Check />
      </b>
    </div>
  );
  return (
    <div className={s.panel}>
      <div className={s.head}>
        <span>{d.kind}</span>
        <span>{d.read}</span>
      </div>
      <div className={s.rows}>
        {row(d.from, d.fromV, "1")}
        {row(d.order, d.orderV, "2")}
        {row(d.total, d.totalV, "3")}
        <div data-s="4" className={s.row}>
          <span>{d.price}</span>
          <b className={s.off}>
            {d.priceV}
            <small>{d.priceNote}</small>
          </b>
        </div>
      </div>
      <div className={s.foot}>
        <St tone="amber" step="4">
          {d.flag}
        </St>
        <St tone="ok" step="5">
          {d.done}
        </St>
      </div>
    </div>
  );
}

/** Reparto: i passi del flusso eseguiti in ordine, l'approvazione di una persona, il registro del giorno. */
function Dept({ d }: { d: DemoText["dept"] }) {
  return (
    <div className={s.panel}>
      <ol className={s.rows}>
        {d.steps.map((st, i) => (
          <li key={st} data-s={String(Math.min(i + 1, 4))} className={i === 2 ? `${s.row} ${s.ask}` : s.row}>
            <span className={s.strong}>{st}</span>
            {i === 2 ? (
              <St tone="ok">{d.ok}</St>
            ) : (
              <b>
                <Check />
              </b>
            )}
          </li>
        ))}
      </ol>
      <p data-s="5" className={s.note}>
        {d.log}
      </p>
    </div>
  );
}

/** Vendite: la richiesta arrivata di sera, qualificata, il preventivo pronto e inviato. */
function Sales({ d }: { d: DemoText["sales"] }) {
  return (
    <div className={s.panel}>
      <div className={s.head}>
        <St tone="sky" step="1">
          {d.when}
        </St>
      </div>
      <p data-s="2" className={s.lead}>
        {d.who}
      </p>
      <div className={s.rows}>
        <div data-s="3" className={s.row}>
          <span>{d.budget}</span>
          <b>{d.budgetV}</b>
        </div>
        <div data-s="4" className={s.row}>
          <span>{d.quote}</span>
          <b>{d.quoteV}</b>
        </div>
      </div>
      <div className={s.foot}>
        <St tone="amber" step="3">
          {d.prio}
        </St>
        <St tone="ok" step="5">
          {d.sent}
        </St>
      </div>
    </div>
  );
}

/** Sito: la pagina, l'assistente che si offre di aiutare, la richiesta che arriva come una notifica. */
function Web({ d }: { d: DemoText["web"] }) {
  return (
    <div className={s.webWrap}>
      <div className={s.browser}>
        <div className={s.bar}>
          <i />
          <i />
          <i />
          <span className={s.url}>{d.url}</span>
        </div>
        <div className={s.page}>
          <p data-s="1" className={s.hl}>
            {d.h}
          </p>
          <span data-s="2" className={s.btn}>
            {d.cta}
          </span>
          <p data-s="3" className={s.bot}>
            {d.bot}
          </p>
        </div>
      </div>
      <div data-s="5" className={s.notif}>
        <St tone="ok">{d.toast}</St>
      </div>
    </div>
  );
}

export function Demo({ k, d }: { k: ServiceKey; d: DemoText }): ReactNode {
  if (k === "care") return <Care d={d.care} />;
  if (k === "docs") return <Docs d={d.docs} />;
  if (k === "dept") return <Dept d={d.dept} />;
  if (k === "sales") return <Sales d={d.sales} />;
  return <Web d={d.web} />;
}
