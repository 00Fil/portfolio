import { profile } from "./profile";

/** Biglietto da visita del marchio. L'email privata non compare mai; un campo vuoto nasconde l'elemento. */
export const vcard = {
  name: profile.name,
  role: "Agenzia AI",
  tagline: "Assistenza clienti · Documenti · Reparti AI",
  city: profile.city,
  country: "Italia",
  /** link pubblico mostrato sul retro (vuoto: si mostra il sito) */
  link: "",
  phone: "",
  /** Colori del biglietto e del pass. */
  bg: "#0b1a22",
};
