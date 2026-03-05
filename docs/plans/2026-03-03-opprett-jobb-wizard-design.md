# Opprett Jobb — Conversational Wizard Redesign

## Problem
The current 3-step wizard dumps too many fields at once (step 2 has 8 fields), category icons show as "?" placeholders, and the whole flow feels utilitarian rather than guided.

## Solution
Replace with a 6-step conversational wizard. One question per screen. Centered layout, thin progress bar, no sidebar.

## Steps

1. **Velg kategori** — Category grid with PNG icons mapped from slug. Auto-advances on selection.
2. **Beskriv jobben** — Title + description only.
3. **Hvor?** — City + postal code + optional address.
4. **Budsjett og tidsfrist** — Optional. "Hopp over" link available.
5. **Bilder** — Optional image upload. Reuses existing ImageUploadZone.
6. **Se over** — Review summary with "Endre" links per section. "Publiser jobb" CTA.

## Layout
- `max-w-2xl mx-auto` centered card
- Thin `h-1` progress bar at top, fills proportionally
- "Steg X av 6" counter, small muted text
- Navigation: "Tilbake" left, "Neste" right
- Each step has heading + subtext (tip woven in)

## Files
- `src/app/opprett-jobb/client.tsx` — full rewrite
- No changes to `page.tsx` or `createJob` server action

## Design Patterns
- Same Taskly tokens: sand-100, primary, terracotta for CTA
- Cards: rounded-xl border border-sand-200 bg-white
- Buttons: Button variant="cta" size="lg"
