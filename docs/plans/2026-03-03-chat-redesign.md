# Chat Redesign: Kontekstuell Chat Hub

**Dato:** 2026-03-03
**Status:** Godkjent

## Problem

Chat-funksjonen er vanskelig aa finne, det er uklart hvem man kan chatte med, det mangler kontekst i samtaler, og det mangler naturlige inngangspunkter fra jobb- og anbud-sider.

## Losning: Tre-kolonne Chat Hub

### Layout

**Desktop (tre-kolonne):**

```
Samtaler (280px) | Chat (flex-1) | Kontekst (300px)
```

- Venstre: Samtale-liste gruppert per jobb, kollapserbare seksjoner
- Midt: Chat-traad med meldingsbobler og system-kort
- Hoyre: Kontekstpanel med jobb-detaljer, anbud, profil

**Mobil (stacked):**

- Steg 1: Samtale-liste (full bredde)
- Steg 2: Chat-traad (full bredde, tilbake-knapp)
- Steg 3: Kontekst (bottom sheet fra info-knapp i header)

### Samtale-listen

- Gruppert under jobb-titler, kollapserbare
- Aktive jobber aapne by default, ferdige kollapset
- Hvert element: avatar, navn, siste melding preview, tidspunkt, ulest-badge
- Sokefelt overst

### Inngangspunkter

**Bedrifter:**

| Sted | Handling | Resultat |
|------|----------|----------|
| /finn-jobber/[id] | "Still sporsmal"-knapp | Oppretter samtale uten anbud, navigerer til /meldinger/[id] |
| /finn-jobber/[id] | "Send anbud"-knapp | Oppretter anbud + samtale, systemmelding, navigerer til /meldinger/[id] |
| /mine-anbud | Klikk paa anbud-kort | Navigerer til samtalen |
| Sidebar | Meldinger-lenke med ulest-tall | Viser "Meldinger (2)" |
| /varsler | Klikk meldings-varsel | Navigerer til samtalen |

**Forbrukere:**

| Sted | Handling | Resultat |
|------|----------|----------|
| /mine-jobber/[id] | "Send melding"-knapp per anbud | Navigerer til samtalen |
| Sidebar | Meldinger-lenke med ulest-tall | Viser "Meldinger (3)" |
| /varsler | Klikk meldings-varsel | Navigerer til samtalen |

### Systemhendelser

Graa system-kort sentrert i traaden (ikke meldingsbobler):

- "Nytt anbud lagt inn: kr 8 500"
- "Anbud akseptert"
- "Jobb fullfort - gi en vurdering"

### Kontekstpanel (hoyre kolonne)

Viser alt relevant uten aa forlate chatten:

- Jobb: tittel, kategori, status, budsjett, sted, lenke til full jobb
- Anbud: sum, estimert tid, beskrivelse, status
- Motpart: navn, vurdering, verifisert-status, lenke til profil

Forbruker ser bedriftens info. Bedrift ser forbrukerens info. Panelet oppdateres live.

Mobil: bottom sheet fra info-knapp i chat-header.

### Rich cards i meldinger

Delt jobb:

```
Male stue
8 000 - 12 000 kr / Oslo
Se jobb ->
```

Systemhendelse:

```
Nytt anbud lagt inn: kr 8 500
Se anbud ->
```

Noytrale kort med graa bakgrunn, sentrert.

### Datamodell-endringer

**Ingen skjemaendring paa conversations** — tabellen stoetter allerede samtaler uten anbud.

**Ny kolonne paa messages:**

- `type` enum: `text` | `system` (for aa skille vanlige meldinger fra systemhendelser)

**Nye server actions:**

- `startConversation(jobId)` — oppretter samtale hvis den ikke finnes
- `submitBid` endres til aa bruke eksisterende samtale hvis den finnes

**Endring i Send anbud-flyt:**

Naavarende: send anbud -> bli paa jobb-siden
Ny: send anbud -> opprett samtale -> navigerer til /meldinger/[id]

### Nokkelprinsipper

- Ingen ikoner eller emojier i UI
- Alle endringer integreres mot naavarende system
- Send anbud navigerer direkte til meldingsrommet
- YAGNI: ingen filopplasting, typing-indikatorer, eller lesebekreftelser i v1
