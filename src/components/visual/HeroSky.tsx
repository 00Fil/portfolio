"use client";

import { useEffect, useState } from "react";
import { shifting } from "@/lib/shift";
import Dither from "@/components/reactbits/Dither";
import { useTheme } from "@/lib/theme";
import { isLow, onLow } from "@/lib/perf";

/**
 * Cielo a pixel dell'hero (Dither di React Bits): onde azzurro cielo su nero, retinate in Bayer.
 * Al centro il nero resta pieno per il titolo, come lo spazio bianco tra le nuvole di andreas.vision.
 */
/* Su telefono il cielo si disegna una volta sola e si muove con una deriva lenta sul compositore:
   lo shader a tutto schermo ridisegnato a ogni fotogramma era la prima causa di scatti. */
export function HeroSky() {
  const [ready, setReady] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [small, setSmall] = useState(false);
  // dispositivi lenti: nessun WebGL, il cielo e' un gradiente fermo (anche se la lentezza si scopre dopo l'avvio)
  const [lite, setLite] = useState(false);
  const theme = useTheme();
  // la comparsa graduale solo al primo ingresso, non quando la pagina si rimonta sotto il velo di un cambio
  const [intro] = useState(() => typeof window === "undefined" || !shifting());
  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSmall(window.innerWidth < 1024);
    setReady(true);
    setLite(isLow());
    return onLow(() => setLite(true));
  }, []);
  return (
    <div aria-hidden className="absolute inset-0">
      {lite && <div className="hero-sky-lite absolute inset-0" />}
      {ready && !lite && (
        <Dither
          className={`absolute inset-0 [&_canvas]:[image-rendering:pixelated] ${small && !reduce ? "sky-drift" : ""}`}
          dpr={1 / 5}
          palette={theme === "light" ? ["#f6f6f3", "#dcefff", "#9ed6f7", "#4fb4ea", "#1f7fb8"] : ["#000000", "#06263A", "#0F5C88", "#3BA9E6", "#9EDCFF"]}
          ditherMode="bayer4"
          pixelSize={5}
          waveSpeed={0.03}
          waveFrequency={2.4}
          waveAmplitude={0.32}
          contrast={1.25}
          brightness={-0.02}
          enableMouseInteraction={!small}
          mouseEffect="erase"
          mouseRadius={0.28}
          trail={0.6}
          disableAnimation={reduce || small}
          intro={!reduce && !small && intro}
        />
      )}
      {/* al centro un'isola di nero per il titolo; in basso il cielo sfuma nel nero della pagina */}
      <div className="absolute inset-0 [background:radial-gradient(78%_44%_at_50%_50%,color-mix(in_srgb,var(--bg-canvas)_94%,transparent)_50%,transparent_100%),linear-gradient(to_bottom,transparent_70%,var(--bg-canvas))]" />
    </div>
  );
}
