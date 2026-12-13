"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { AiKey } from "@/content/aifilm";

/* Il film e la pagina di un servizio: ogni servizio scarica solo i suoi (il film dei siti web non pesa sulle pagine AI e viceversa). */
const WebCinema = dynamic(() => import("./WebCinema").then((m) => m.WebCinema));
const WebPage = dynamic(() => import("./WebPage").then((m) => m.WebPage));
const AiCinema = dynamic(() => import("./AiCinema").then((m) => m.AiCinema));
const AiPage = dynamic(() => import("./AiPage").then((m) => m.AiPage));

type Web = { kind: "web"; title: string; page: ComponentProps<typeof WebPage> };
type Ai = { kind: "ai"; k: AiKey; title: string; page: ComponentProps<typeof AiPage> };

export function ServiceView(p: Web | Ai) {
  if (p.kind === "web")
    return (
      <>
        <WebCinema title={p.title} />
        <WebPage {...p.page} />
      </>
    );
  return (
    <>
      <AiCinema k={p.k} title={p.title} />
      <AiPage {...p.page} />
    </>
  );
}
