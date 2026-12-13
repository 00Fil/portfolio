# Ardesia — sito dell'agenzia AI

Next.js, next-intl (IT/EN), GSAP, Lenis. L'interfaccia riprende il design system di Relay: token Canone, controlli di vetro Goccia, barra delle schede con le stesse molle.

Il nome "Ardesia" è provvisorio: si cambia in un punto solo, `name` in `src/content/profile.ts` (logo, titoli, intro, piè di pagina, card, biglietto).

## Sviluppo

```
npm install
npm run dev
```

## Contenuti

- Marchio e contatti: `src/content/profile.ts` (nome, città, dominio, orari delle chiamate). Un campo vuoto nasconde l'elemento.
- Servizi: `src/content/services.ts` (titoli, problemi, come funziona, cosa include, pilota, domande, integrazioni). Ogni servizio ha la sua pagina `/servizi/<slug>`.
- Film dei servizi: i servizi AI in `src/content/aifilm.ts` (scritte e interfacce, con il nome dell'attività dato a Sofia), il film dei siti web in `src/content/cinema.ts`. Le domande di Sofia in `src/content/intake.ts`; le sue frasi registrate in `public/intake/` (le domande senza file restano scritte, senza voce).
- Pagine dei servizi sotto il film: `src/content/aipage.ts` (servizi AI) e `src/content/webpage.ts` (siti web).
- Testi dell'interfaccia, calcolo del risparmio, metodo e domande frequenti: `messages/it.json` e `messages/en.json`.
- Lavori: `src/content/projects.ts` e `src/content/covers.ts`.
- Assistente in chat: `src/content/assistant.ts`.

## Controlli automatici

A ogni push su `main` (e sulle pull request) GitHub Actions esegue il controllo dei tipi e la build (`.github/workflows/build.yml`).

## Deploy (Dokploy)

Applicazione da Dockerfile, porta 3000.

Il pannello su `/login` salva tutto in `/app/data` (variabile `DATA_DIR`): in Dokploy, Advanced > Volumes, aggiungi un **Volume Mount** con mount path `/app/data`. Nel pannello compare "Dati su volume" (verde) se la cartella è davvero su un volume, "Dati non persistenti" (rosso) altrimenti.

## Biglietto da visita (`/it/biglietto`)

Il tasto Wallet compare solo se le chiavi sono nell'ambiente (Dokploy), mai nel repository.

- Apple Wallet: `APPLE_PASS_TYPE_ID`, `APPLE_TEAM_ID`, `APPLE_PASS_CERT` (certificato Pass Type ID in PEM), `APPLE_PASS_KEY` (chiave privata PEM), `APPLE_WWDR` (certificato intermedio WWDR in PEM), opzionale `APPLE_PASS_KEY_PASSPHRASE`. I PEM si possono dare in base64.
- Google Wallet: `GOOGLE_WALLET_ISSUER_ID`, `GOOGLE_WALLET_SA_EMAIL`, `GOOGLE_WALLET_SA_KEY` (chiave privata dell'account di servizio, con `\n` al posto degli a capo), opzionale `GOOGLE_WALLET_CLASS`. La classe del pass viene creata al primo uso.
- `SITE_URL` (opzionale): dominio pubblico usato nei link del pass.

## Pagamenti (Stripe)

- Variabili su Dokploy: `STRIPE_SECRET_KEY` (sk_live_... o sk_test_...), `STRIPE_WEBHOOK_SECRET` (whsec_...), consigliata `SITE_URL` (es. https://denuvo.studio).
- Webhook in Stripe: endpoint `https://<dominio>/api/stripe/webhook`, eventi `checkout.session.completed` e `checkout.session.async_payment_succeeded`.
- Richieste di pagamento dal pannello `/login`: ognuna ha il link `/it/paga/<url>`; `/it/paga` accetta un importo libero.
- Metodi di pagamento (carte, Apple Pay, Google Pay, PayPal, Satispay...) si attivano dal pannello Stripe, non dal codice.

## Clienti

- Si creano dal pannello `/login` (email, password, progetto, fase, aggiornamenti, documenti) e accedono da `/it/accedi`.
- `CLIENT_USERS` nell'ambiente resta supportato; `AUTH_SECRET` e' facoltativo (senza, la chiave delle sessioni viene generata nel volume dei dati).
