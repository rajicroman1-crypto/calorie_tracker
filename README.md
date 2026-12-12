# Clorie Tracker

Web aplikacija za praćenje kalorija, s povezivanjem hrane, pića i vode.
Aplikacija je jednostavna za korištenje, responzivna (pregledna na
mobitelu) i napisana na hrvatskom jeziku.

## Funkcionalnosti

- **Profil i izračuni kalorija** – trenutačna težina, visina, spol, dob,
  željena težina (mršavljenje / održavanje / dobivanje) i razina
  tjelesne aktivnosti. Na osnovu podataka se prikazuju BMR (Mifflin-St
  Jeor), TDEE, dnevji cilj (okvir) i vremenski opseg do cilne težine.
  Sva izračuni su općeni, **nisu medicinski savjet**.
- **Praćenje prehrane i kalorija** – dodavanje, uređivanje i brisanje
  hrane i pića za pojedine oboke (jeftine, midijeni, večernji, šala).
  Pregled unosa po danima i po obrocima, dnevni ukupni kalorije,
  dnevni cilj i preostale kalorije.
- **Fotografiranje hrane** – opcija za sliku (upload) ili prijenos
  fotografije (kamera). Ako je postavljena OpenAI servis, hranu se
  pokušava prepoznati i procijeniti kalorije. Rezultat se prikaže
  prije spremanja i korisnik ga može potvrditi ili ispravitati.
  Ako servis nije konfiguriran, aplikacija nudi ručni unos.
- **Podsjetnik za vodu** – dnevni cilj (mL) koji se može prilagoditi,
  brzo bilježenje (čaš 250 ml, 0,5 l, 1 l ili ručna količina), napredak
  prema cilju, opcijonalne zaljede i obavijesti samo uz dozvolu
  preglednika.

## Tehnologije

- [Next.js](https://nextjs.org/) 14 (App Router) + React 18
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) za stilove
- [Zod](https://zod.dev/) za validaciju ulaza
- [Vitest](https://vitest.dev/) za testove
- [Caddy](https://caddyserver.com/) za produkcijski proxy u produkciji

Ovo je projekt kompatibilan s T3 stack-om (Next.js + TypeScript +
Tailwind + Zod).

## Lokačno pokretavanje

Tražene alatke: Node.js 18.18 ili noviji.

```bash
# 1. Instalirajte ovisnosti
npm install

# 2. Pokrenite razvoj server
npm run dev
```

Druge skriptovi:

| Skript | Opis |
| --- | --- |
| `npm run dev` | Razvoj servera (Next.js dev) |
| `npm run build` | Production build (izlaz u `.next`) |
| `npm run start` | Pokreni produkcijski server iz `.next` |
| `npm run lint` | ESLint provjera |
| `npm test` | Vitest testovi |
| `npm run typecheck` | TypeScript provjera |

## Konfiguracija varijabli okruženja

Aplikacija i dalje funkcionira bez servisa za prepoznavanje hrane.
Servis se bira kroz varijable okruženja (u `.env` ili `.env.local`):

| Varijabla | Potrebno | Default | Opis |
| --- | --- | --- | --- |
| `OPENAI_API_KEY` | Opcionalno | nema | Ključ OpenAI API-a. Ako nije postavljen, prepoznavanje slika ne radi. |
| `OPENAI_BASE_URL` | Opcionalno | `https://api.openai.com` | Osnovni URL OpenAI API-a. |
| `OPENAI_VISION_MODEL` | Opcionalno | `gpt-4o-mini` | Model za sliku. |

Kopiraj `.env.example` u `.env` i popuni ključ:

```bash
cp .env.example .env
```

API ključ se čuva samo u okruženju servera (Next.js route) i nikada
nije izlagan u klijentskom kodu.

## Build i deployment s Caddy

1. Instalirajte ovisnosti i napravite production build:

   ```bash
   npm ci
   npm run build
   ```

2. (Opcionalno) postavite `.env` sa `OPENAI_API_KEY`, ako želite
   prepoznavanje slika.

3. Pokrenite produkcijski Node server (izlazi za `output: "standalone"`):

   ```bash
   PORT=3000 node .next/standalone/server.js
   ```

4. Pokrenite Caddy:

   ```bash
   caddy run --config Caddyfile
   ```

   Caddy će služiti aplikaciju na `http://localhost` (port 80) i
   proslučavati traffic na `127.0.0.1:3000`.

   Caddyfile se nalazi u projektu i radi na sljedeći način:

   ```
   :80 {
       reverse_proxy 127.0.0.1:3000
   }
   ```

Alternativno, Node server može koristiti port određen u okruženju:
`PORT=8080 node .next/standalone/server.js`.

## Kvalitetne provjere

Pred isporučivanjem pokrenite:

```bash
npm run lint
npm test
npm run typecheck
npm run build
```

## Struktura projekta

```
src/
  app/               # Stranice (App Router) i API route za prepoznavanje
  components/        # Zajedne komponente (navigacija, modali, karte, foto)
  lib/               # Tipovi, storage, izračuni, validacija, helperi
  lib/*.test.ts      # Vitest testovi
Caddyfile           # Konfiguracija Caddy za produkciju
.env.example        # Primjer konfiguracije okruženja
```

Podaci se čuvaju u `localStorage` (ključevi po vrsti podataka).
