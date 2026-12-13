import type Lenis from "lenis";

/** Lenis condiviso: la barra lo usa per scorrere alle sezioni. Senza Lenis (reduced motion) si usa lo scroll nativo. */
let lenis: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

export function scrollToY(y: number, onComplete?: () => void) {
  if (lenis) {
    lenis.scrollTo(y, {
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: () => onComplete?.(),
    });
  } else {
    // senza Lenis (dispositivi lenti, movimento ridotto) scorre il sistema: morbido dove è permesso
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    if (!onComplete) return;
    if (reduce) return onComplete();
    // la durata dello scorrimento nativo dipende dal browser e dalla distanza: la fine si riconosce
    // dall'evento scrollend o, dove manca, da quando la posizione arriva o smette di cambiare
    const target = Math.min(Math.max(0, y), document.documentElement.scrollHeight - window.innerHeight);
    const t0 = performance.now();
    let last = NaN;
    let still = 0;
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      window.removeEventListener("scrollend", end);
      onComplete();
    };
    window.addEventListener("scrollend", end);
    const check = () => {
      if (done) return;
      const now = window.scrollY;
      still = Math.abs(now - last) < 0.5 ? still + 1 : 0;
      last = now;
      const t = performance.now() - t0;
      if (Math.abs(now - target) < 1 || (still >= 8 && t > 200) || t > 2500) end();
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  }
}
