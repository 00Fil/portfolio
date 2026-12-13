"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * La luce che segue il cursore nelle schede dei servizi: un solo ascoltatore per tutta la griglia,
 * una scrittura per fotogramma e solo sulla scheda sotto il cursore. Su schermi touch non si attiva.
 */
export function Spotlight({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let card: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    const draw = () => {
      raf = 0;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - r.left}px`);
      card.style.setProperty("--my", `${y - r.top}px`);
    };
    const move = (e: PointerEvent) => {
      card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(draw);
    };
    el.addEventListener("pointermove", move, { passive: true });
    return () => {
      el.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
