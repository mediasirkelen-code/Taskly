# Postnummer-basert lokasjon, dekningsområde og jobb-redigering

**Dato:** 2026-03-03
**Status:** Godkjent

## Bakgrunn

Taskly matcher håndverkere med privatpersoner basert på kategorier, semantisk likhet og lokasjon. I dag er lokasjon kun fritekst (by/postnr) med enkel prefiks-matching. Dette gir unøyaktige treff og ingen auto-utfylling.

## Mål

1. Postnummer-basert matching begge veier (bedrifter ser lokale jobber, privatpersoner filtrerer bedrifter)
2. Obligatorisk adresse/postnr for bedrifter med auto-utfylling fra postnummer-database
3. Bedrifter angir dekningsområde (hvilke postnumre/kommuner de betjener)
4. Privatpersoner kan redigere jobber etter opprettelse

## Design

### 1. Postnummer-tabell

Ny tabell `postal_codes` i Supabase med data fra Bring/Posten:

```sql
CREATE TABLE postal_codes (
  postal_code  TEXT PRIMARY KEY,  -- "0571"
  city_name    TEXT NOT NULL,     -- "Oslo"
  municipality TEXT NOT NULL,     -- "Oslo"
  county       TEXT,              -- "Oslo"
  category     TEXT               -- "G" (gate), "P" (postboks), "B" (bydel), "S" (servicepostnr)
);
```

- ~5000 rader, importert via migration-script fra Bring sitt åpne TSV-datasett
- Brukes til auto-utfylling og validering i alle skjemaer
- Nabopostnumre defineres via kommune-tilhørighet

### 2. Bedrifters dekningsområde

Ny tabell `business_service_areas`:

```sql
CREATE TABLE business_service_areas (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id  UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  postal_code  TEXT NOT NULL REFERENCES postal_codes(postal_code),
  created_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(business_id, postal_code)
);
```

**UI i bedriftsregistrering (steg 4):**
- Brreg-adresse vises som låst "offisiell adresse"
- Valgfritt besøksadresse-felt
- Ny seksjon: "Dekningsområde" — velg kommuner (legger til alle postnumre) eller enkeltpostnumre
- Søkefelt med auto-complete fra `postal_codes`
- Obligatorisk: minst 1 postnummer
- Default: forhåndsvelg kommunen fra Brreg-adressen

### 3. PostalCodeInput-komponent

Gjenbrukbar komponent for postnummer-input med auto-utfylling:

```
<PostalCodeInput />
- Input: postnummer (4 siffer)
- Auto-lookup mot postal_codes-tabell i Supabase
- Viser stedsnavn som read-only felt
- Feilmelding hvis postnr ikke finnes i tabellen
```

Brukes i:
- Opprett-jobb wizard (steg 3)
- Bedriftsregistrering (besøksadresse)
- Finn håndverker (filter)

### 4. Forbedret jobb-opprettelse

**Steg 3 (Sted) i opprett-jobb wizard:**
- Postnummer-feltet blir primært input
- Stedsnavn fylles ut automatisk fra `postal_codes`
- By-feltet blir read-only etter auto-utfylling
- Validering: postnummeret MÅ finnes i `postal_codes` (ikke bare regex)
- Adresse forblir valgfritt

### 5. Redigering av jobber

**Ny side: `/dashboard/jobb/[id]/rediger`**

- Gjenbruker wizard-komponent i redigerings-modus
- Forhåndsutfylt med eksisterende jobb-data
- Tilgjengelig via "Rediger"-knapp på jobbens dashboard-side

**Begrensninger basert på bud-status:**

| Felt | Før bud | Etter bud |
|------|---------|-----------|
| Tittel | Redigerbar | Låst |
| Beskrivelse | Redigerbar | Redigerbar |
| Bilder | Redigerbar | Redigerbar |
| Lokasjon | Redigerbar | Låst |
| Kategorier | Redigerbar | Låst |
| Budsjett | Redigerbar | Låst |

**Database-operasjoner ved redigering:**
- UPDATE på `jobs`-tabellen
- Hvis kategorier endres: slett + re-insert i `job_categories`
- Hvis lokasjon/tittel/beskrivelse endres: re-generer embedding
- RLS: kun jobb-eier (`jobs.user_id = auth.uid()`)

### 6. Privatpersoner filtrerer bedrifter

**Finn håndverker-siden:**
- Nytt filter: postnummer-input med auto-complete
- Filtrerer bedrifter via `business_service_areas`
- Kan kombineres med kategori-filter
- Avstand-indikator: "I ditt område" / "Nærliggende kommune"
- URL-parameter: `/finn-handverker?postnr=0571&kategori=rorlegger`

**Query:**
```sql
-- Eksakt match i dekningsområde
SELECT b.* FROM businesses b
JOIN business_service_areas bsa ON b.id = bsa.business_id
WHERE bsa.postal_code = :postnr

-- Utvidet: samme kommune
SELECT b.* FROM businesses b
JOIN business_service_areas bsa ON b.id = bsa.business_id
JOIN postal_codes pc1 ON bsa.postal_code = pc1.postal_code
JOIN postal_codes pc2 ON pc2.postal_code = :postnr
WHERE pc1.municipality = pc2.municipality
```

### 7. Oppdatert matching-RPC

Lokasjonsscore i `match_jobs_to_business`:

| Match-type | Score |
|------------|-------|
| Jobbens postnr finnes i bedriftens dekningsområde | 0.20 |
| Samme kommune som bedriftens adresse | 0.12 |
| Samme fylke | 0.05 |

Tilsvarende oppdatering i `match_businesses_to_job`.

### 8. Obligatoriske felter for bedrifter

| Felt | Krav |
|------|------|
| org_number | Påkrevd, 9 siffer, validert mot Brreg |
| company_name | Påkrevd, låst fra Brreg |
| brreg_address/postal_code/city | Låst fra Brreg, ikke redigerbar |
| postal_code (besøk) | Påkrevd, finnes i postal_codes |
| city (besøk) | Påkrevd, auto-fylt fra postnr |
| dekningsområde | Minst 1 postnummer valgt |
| kategorier | Minst 1 valgt |
| verifisering | BankID/Vipps |

Hvis ingen besøksadresse oppgis, kopieres Brreg-verdiene til hovedfeltene.

## Datakilde

Bring/Posten sitt åpne postnummer-register (TSV-format):
- ~5000 postnumre
- Felter: postnummer, poststed, kommunekode, kommunenavn, kategori
- Importeres som Supabase-migration
- Oppdateres manuelt ved behov (~10-20 endringer/år)
