"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { Bead } from "@/components/glass/Bead";
import { payFree, payRequest, type PayState } from "@/app/[locale]/paga/actions";
import s from "./pay.module.css";

const Spinner = () => <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />;

function Submit({ busy, label }: { busy: boolean; label: string }) {
  return (
    <Bead as="button" type="submit" tint="sky" radius={999} disabled={busy} className="no-ring flex h-14 w-full items-center justify-center gap-2 text-[16px] font-semibold text-ink disabled:opacity-60">
      {busy ? (
        <Spinner />
      ) : (
        <>
          <Lock size={16} strokeWidth={2} aria-hidden />
          {label}
        </>
      )}
    </Bead>
  );
}

export function PayRequestForm({ slug, locale, label }: { slug: string; locale: string; label: string }) {
  const [st, act, busy] = useActionState<PayState, FormData>(payRequest, undefined);
  return (
    <form action={act} className="grid gap-3">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="locale" value={locale} />
      <Submit busy={busy} label={label} />
      <p role="alert" className={s.err}>
        {st?.error}
      </p>
    </form>
  );
}

export function PayFreeForm({ locale }: { locale: string }) {
  const [st, act, busy] = useActionState<PayState, FormData>(payFree, undefined);
  return (
    <form action={act} className="grid gap-4">
      <input type="hidden" name="locale" value={locale} />
      <label>
        <span className={s.label}>Importo</span>
        <span className={`${s.field} ${s.big}`}>
          <span className={s.cur}>€</span>
          <input name="amount" inputMode="decimal" autoComplete="off" placeholder="0,00" required aria-label="Importo in euro" />
        </span>
      </label>
      <label>
        <span className={s.label}>Causale</span>
        <span className={s.field}>
          <input name="title" maxLength={120} autoComplete="off" required />
        </span>
      </label>
      <Submit busy={busy} label="Paga" />
      <p role="alert" className={s.err}>
        {st?.error}
      </p>
    </form>
  );
}
