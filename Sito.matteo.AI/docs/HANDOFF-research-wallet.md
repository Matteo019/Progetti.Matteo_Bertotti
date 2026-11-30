# Handoff — Research / Wallet 3D deck

Stato: **specifica da implementare**. La griglia attuale di card piatte è **rifiutata** e va sostituita.

---

## 1. Obiettivo

La sezione deve essere una **selezione grafica 3D di research paper**, con una metafora visiva esplicitamente ispirata ad **Apple Wallet**. Non una lista editoriale, non una griglia di card, non un blog.

Vincoli non negoziabili:

- La sezione si chiama **Research** in italiano e in inglese.
- Spariscono le diciture “Raccolta”, “Quaderni”, “Quaderni di ricerca”.
- La selezione è **3D** e deve sembrare un mazzo di carte Wallet, non una griglia.
- La grafica segue il linguaggio Wallet: carte compatte, angoli molto arrotondati, ombre profonde, layer sovrapposti, campi primari/secondari, colore pieno o gradiente, finitura “premium”.
- La pagina del singolo paper resta editoriale e leggibile (Markdown, TOC, immagini, codice): il 3D è solo nella selezione.

---

## 2. Naming e URL

| Elemento | Prima | Dopo |
|---|---|---|
| Voce navbar | Raccolta / Collection | **Research** (IT e EN) |
| H1 pagina | Quaderni di ricerca | **Research** |
| URL indice | `/raccolta` | **`/research`** |
| URL capitolo | `/raccolta/<slug>` | **`/research/<slug>`** |
| Redirect | — | 301 da `/raccolta` e `/raccolta/<slug>` a `/research...` |
| Sitemap | `/raccolta` | `/research` + capitoli |
| Canonical | `/raccolta` | `/research` |

Il naming interno del codice può restare `research`; l’unica cosa che conta è che nell’interfaccia italiana e inglese si legga **Research**.

La voce **Post** resta separata e fuori da questo handoff.

---

## 3. Esperienza di selezione

### Desktop

- Deck centrato, in prospettiva, con la card attiva in primo piano e le altre dietro/sopra.
- Le card dietro sono offsettate sull’asse Y, scalate e ruotate leggermente su X (`rotateX`), con opacità/luminosità ridotte.
- La card attiva è più grande, più nitida, con ombra più profonda.
- Un contatore discreto: `03 / 12`.
- Un hint breve: “Scorri o trascina per sfogliare”.

### Interazione

- **Click/tap su una card dietro** → la porta in primo piano (selezione).
- **Click/tap sulla card davanti** → apre il paper. Aggiungere un affordance esplicita tipo “Apri paper” o una freccia nell’angolo.
- **Rotella/trackpad, drag verticale, swipe** → cambia card.
- **Tastiera**:
  - `Tab` entra nel deck.
  - `ArrowUp` / `ArrowDown` cambia card.
  - `Enter` apre la card attiva.
  - `Home` / `End` prima/ultima.
- **Focus visibile** obbligatorio.
- **`prefers-reduced-motion`**: niente parallasse, niente transizioni 3D; stack statico e selezione istantanea.

### Mobile

- Deck verticale a tutta larghezza, swipe su/giù.
- Profondità 3D ridotta ma presente.
- Nessun overflow orizzontale.
- La card attiva resta completamente leggibile; le altre si intravedono sopra/dietro.

---

## 4. Anatomia della card

Formato: rettangolo tipo carta di credito, `aspect-ratio` circa `1.586 / 1`, raggio 24–28 px.

Dall’alto:

1. **Top bar**
   - sinistra: piccolo label `RESEARCH` o monogramma `MB`;
   - destra: stato (`In corso`, `Completato`, `Pianificato`) o icona.
2. **Campo primario**
   - titolo del paper, serif grande, massimo 2–3 righe;
   - contrasto alto sul fondo della card.
3. **Campi secondari**
   - descrizione breve, una riga;
   - risultato chiave in mono (es. `1.8 → 14.2 GFLOPS`);
   - tag.
4. **Bottom row**
   - numero/ordine e data;
   - elemento grafico “wallet” discreto: stripes tipo barcode o chip astratto. **Non** usare loghi Apple, Apple Pay o un finto barcode reale.

### Stile Wallet

- Fondo: gradiente o cover image con overlay scuro; colore per card da frontmatter.
- Finitura: ombra morbida, bordo interno chiaro, leggero sheen in alto.
- Card davanti: tilt 3D leggero al movimento del puntatore (max ~4°), disattivato con reduced motion.
- Card dietro: desaturate, più scure, leggermente sfocate.
- Testo sempre leggibile: se il fondo è chiaro, testo scuro; se è scuro, testo crema/bianco.
- Niente effetto “fogli di carta” o “stack editoriale”: deve sembrare Wallet.

---

## 5. Dati e frontmatter

Campi già supportati, da estendere:

```yaml
title: "Memoria grezza e cache locality"
description: "Accesso sequenziale e layout dei dati."
order: 1
status: in-progress          # planned | in-progress | completed
result: "1.8 -> 14.2 GFLOPS"
date: "2026-11-30"
tags: [C#, .NET, performance]
color: clay                  # clay | green | sage | ochre | #hex
cover: /images/research/01-memoria/cover.webp   # opzionale
repo: "https://github.com/..."
commit: "https://github.com/.../commit/..."
code: "https://github.com/.../blob/main/..."
```

- Bilingue: `<slug>.it.md` + `<slug>.en.md`.
- Se manca l’inglese, la card usa l’italiano e il capitolo mostra l’avviso già previsto.
- Nessun contenuto reale per ora: implementare l’empty state.

---

## 6. Architettura tecnica

- `ResearchDeck` (pagina/selezione) + `ResearchCard3D` (singola card) + `useDeckNavigation` (wheel, drag, swipe, tastiera).
- 3D con **CSS transforms**: `perspective`, `translate3d`, `rotateX`, `scale`, `opacity`, `filter`. Niente WebGL o react-three-fiber per l’MVP.
- Animazioni solo su `transform`/`opacity`; `will-change` con parsimonia; aggiornamenti pointer throttled con `requestAnimationFrame`.
- Pagina capitolo invariata: Markdown, TOC, immagini, link repo/commit.
- Lazy-load della pagina Research; preload della cover della card attiva se presente.
- Accessibilità:
  - card come controlli reali, non `div` cliccabili;
  - `aria-selected`/`aria-current` sulla card attiva;
  - nome accessibile completo;
  - stato non comunicato solo col colore;
  - focus ring visibile;
  - tastiera completa.
- Performance target: 60 fps con 12 card, nessun layout thrash, nessun overflow su 360 px.

---

## 7. Criteri di accettazione

- [ ] Navbar e H1 dicono **Research**, anche in italiano.
- [ ] `/research` mostra un **deck 3D**, non una griglia.
- [ ] La card attiva è in primo piano; le altre recedono in profondità.
- [ ] Click su card dietro = selezione; click sulla card davanti = apertura.
- [ ] Rotella, drag, swipe e tastiera funzionano.
- [ ] Contatore e hint presenti e discreti.
- [ ] Mobile: swipe verticale, nessun overflow orizzontale.
- [ ] `prefers-reduced-motion` rispettato.
- [ ] Empty state intenzionale, non una griglia vuota.
- [ ] `/research/<slug>` inesistente = 404 reale.
- [ ] Canonical e sitemap aggiornati; redirect 301 da `/raccolta`.
- [ ] Nessuna regressione su Post (resta separato) e sulla pagina capitolo.

---

## 8. Non-goals

- Nessun motore 3D reale, WebGL o fisica.
- Nessuna imitazione di loghi/marchi Apple.
- Nessuna scrittura di contenuti.
- Nessuna modifica alla sezione Post.
- Nessuna griglia piatta o lista editoriale come fallback “principale”.

---

## 9. Consegna attesa

1. Prototipo/mockup di 3 frame: desktop card davanti, desktop stack intermedio, mobile.
2. Implementazione React + CSS 3D + routing + redirect + sitemap.
3. QA su: 0 card, 1 card, 3 card, 12 card; 360/768/1280 px; tastiera; reduced motion.
4. Stima indicativa MVP: 1–2 giorni di lavoro, esclusi i contenuti.

---

## 10. Aggiornamento (2026-11-30)

- La selezione non è più una pagina a sé: `/research` mostra la **home con il deck in overlay** e lo sfondo sfocato (`backdrop-filter`). Esc, la X o un click sullo sfondo lo chiudono e riportano a `/`.
- Click sulla card davanti: la card **cresce fino a riempire lo schermo** (come la bolla Post), sfuma nel colore della pagina e apre `/research/<slug>`.
- URL, canonical, redirect 301 e sitemap restano quelli della sezione 2.
