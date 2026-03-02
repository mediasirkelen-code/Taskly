# Landing Page Redesign — Editorial Marketplace

**Date:** 2026-03-03
**Goal:** Premium & trustworthy feel. Break repetitive card-grid patterns.
**Scope:** Sections 3–8 of `src/app/page.tsx`. Skip hero and "Populære tjenester".

## Design Decisions

### Section: Slik fungerer det (How It Works)
- Horizontal 3-column layout (replaces stacked cards)
- Large watermark numbers ("01", "02", "03") behind content
- Subtle connecting dotted line between steps
- Sand-100 background preserved
- CTA button stays centered below
- Mobile: stacks vertically with background numbers

### Section: Merged Social Proof
- **Remove "Finn en spesifikk bedrift"** — redundant with hero search
- **Merge reviews + trust features** into one section: "Tusenvis stoler på Taskly"
- Left 60%: featured large testimonial spotlight
- Right 40%: vertical stack of 3 trust metrics (shield, heart, banknote icons)
- Below: row of remaining smaller testimonial cards
- Background: white

### Section: Inspirasjon og tips (Blog)
- Asymmetric editorial grid: 1 large featured (left, spans 2 rows) + 2 smaller (right)
- Colored category pills (terracotta for Oppussing, teal for Veiledning, warm for Trender)
- Different gradient per card from existing palette
- Background: sand-100

### Section: Er du håndverker? (Business CTA)
- Keep teal-950 dark background
- Larger stat numbers with more breathing room
- Stats remain 2x2 grid but with increased visual weight
- Terracotta CTA button preserved
- Subtle background texture/grain for depth

## Colors & Typography
Keep existing system: teal primary, terracotta accent, sand neutrals, Plus Jakarta Sans.

## File Changes
- `src/app/page.tsx` — main redesign work
- `src/app/globals.css` — minor additions if needed for decorative elements
