import type { ReactNode } from "react";
import type { ServiceKey } from "@/content/services";
import s from "./offer.module.css";

/** I testi delle scene, per lingua (messaggi `offer.demo`). */
export type DemoText = {
  care: { ch: string[]; q: string; a: string; tag: string; hand: string };
  docs: { kind: string; from: string; fromV: string; order: string; orderV: string; total: string; totalV: string; price: string; priceV: string; flag: string; done: string };
  dept: { steps: string[]; wait: string; ok: string; log: string };
  sales: { when: string; who: string; budget: string; budgetV: string; prio: string; quote: string; quoteV: string; sent: string };
  web: { url: string; h: string; cta: string; bot: string; toast: string };
};

const Check = () => (
  <span className={s.tick} aria-hidden>
    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  </span>
);

/** Assistenza: la domanda, l'agente che controlla, la risposta con il dato vero, il passaggio a una persona. */
function Care({ d }: { d: DemoText["care"] }) {
  return (
    <div className={s.panel}>
      <div className={`${s.row} flex-wrap`}>
        {d.ch.map((c, i) => (
          <span key={c} className={`${s.chip} ${i === 1 ? s.on : ""}`}>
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
        <div data-s="4" className={`${s.row} flex-wrap`}>
          <span className={`${s.chip} ${s.mono}`}>
            <span className={s.dot} style={{ color: "#5ec4ff" }} />
            {d.tag}
          </span>
        </div>
        <div data-s="5" className={s.row}>
          <span className={`${s.chip} ${s.ok}`}>
            <span className={s.dot} />
            {d.hand}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Documenti: i campi letti, verificati uno per uno, l'anomalia segnalata, la registrazione. */
function Docs({ d }: { d: DemoText["docs"] }) {
  const f = (k: string, v: string, step: string, flag = false) => (
    <div data-s={step} className={`${s.field} ${flag ? s.flagged : ""}`}>
      <span>{k}</span>
      <span className={s.row}>
        <b>{v}</b>
        {!flag && <Check />}
      </span>
    </div>
  );
  return (
    <div className={`${s.panel} ${s.doc}`}>
      <div className={`${s.row} justify-between`}>
        <span className={`${s.mono} ${s.muted}`}>{d.kind}</span>
        <span data-s="5" className={`${s.chip} ${s.ok}`}>
          <span className={s.dot} />
          {d.done}
        </span>
      </div>
      {f(d.from, d.fromV, "1")}
      {f(d.order, d.orderV, "2")}
      {f(d.total, d.totalV, "3")}
      {f(d.price, d.priceV, "4", true)}
      <div data-s="4" className={s.row}>
        <span className={`${s.chip} ${s.warn}`}>
          <span className={s.dot} />
          {d.flag}
        </span>
      </div>
    </div>
  );
}

/** Reparto: i passi del flusso eseguiti in ordine, l'approvazione di una persona, il registro. */
function Dept({ d }: { d: DemoText["dept"] }) {
  return (
    <div className={`${s.panel} ${s.flow}`}>
      {d.steps.map((st, i) => (
        <div key={st} data-s={String(i + 1)} className={s.node}>
          <span className={s.num}>{i + 1}</span>
          <span className="min-w-0 flex-1 truncate">{st}</span>
          {i === 2 ? (
            <span className={`${s.chip} ${s.ok}`}>
              <span className={s.dot} />
              {d.ok}
            </span>
          ) : (
            <Check />
          )}
        </div>
      ))}
      <p data-s="5" className={`${s.mono} ${s.muted} px-1 pt-1`}>
        {d.log}
      </p>
    </div>
  );
}

/** Vendite: la richiesta arrivata di sera, qualificata, il preventivo pronto e inviato. */
function Sales({ d }: { d: DemoText["sales"] }) {
  return (
    <div className={`${s.panel} ${s.doc}`}>
      <div data-s="1" className={`${s.row} justify-between`}>
        <span className={`${s.chip} ${s.on}`}>
          <span className={s.dot} />
          {d.when}
        </span>
      </div>
      <div data-s="2" className={s.field}>
        <span>{d.who}</span>
      </div>
      <div data-s="3" className={s.field}>
        <span>{d.budget}</span>
        <b>{d.budgetV}</b>
      </div>
      <div data-s="3" className={s.row}>
        <span className={`${s.chip} ${s.warn}`}>
          <span className={s.dot} />
          {d.prio}
        </span>
      </div>
      <div data-s="4" className={s.field}>
        <span className={s.mono}>{d.quote}</span>
        <b>{d.quoteV}</b>
      </div>
      <div data-s="5" className={s.row}>
        <span className={`${s.chip} ${s.ok}`}>
          <span className={s.dot} />
          {d.sent}
        </span>
      </div>
    </div>
  );
}

/** Sito: la pagina, l'assistente che si offre di aiutare, la richiesta che arriva. */
function Web({ d }: { d: DemoText["web"] }) {
  return (
    <div className="relative w-full pt-4">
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
          <div data-s="2" className="mt-3 grid max-w-[60%] gap-1.5">
            <span className={s.line} style={{ background: "rgba(0,0,0,.1)" }} />
            <span className={s.line} style={{ width: "70%", background: "rgba(0,0,0,.1)" }} />
          </div>
          <span data-s="2" className={s.btn}>
            {d.cta}
          </span>
          <p data-s="3" className={s.bot}>
            {d.bot}
          </p>
        </div>
      </div>
      <span data-s="5" className={`${s.chip} ${s.ok} ${s.toast}`}>
        <span className={s.dot} />
        {d.toast}
      </span>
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
