# UI Polish Design: Grade A Nordic Minimal

**Date:** 2026-03-02
**Status:** Approved
**Scope:** Full audit — typography, color, spacing, layout refinements across all pages

## Summary

Transform Taskly's UI from "clean but template-like" to "grade A Nordic minimal" — inspired by Vipps, Linear, Nordhealth. The design philosophy: nothing unnecessary, everything intentional.

## 1. Typography System

### Font Change
- **From:** Geist Sans (Vercel default)
- **To:** Inter (by Rasmus Andersson, Swedish — Nordic design standard)
- **Weights:** 400 Regular, 500 Medium, 600 SemiBold, 700 Bold
- **Load via:** `next/font/google` (same mechanism as current Geist)

### Critical Fix
Remove `html { font-size: 150% }` from globals.css. Return to standard 16px base. The current 150% inflates all rem values, making everything oversized.

### Type Scale (Major Third 1.25 ratio, base 16px)

| Token | Size | Weight | Line-height | Letter-spacing | Use |
|-------|------|--------|-------------|----------------|-----|
| `xs` | 11px / 0.6875rem | 400/500 | 1.45 | +0.01em | Badges, timestamps, fine print |
| `sm` | 13px / 0.8125rem | 400/500 | 1.45 | +0.01em | Meta text, captions, form hints |
| `base` | 16px / 1rem | 400 | 1.6 | 0 | Body text, descriptions |
| `lg` | 20px / 1.25rem | 500/600 | 1.4 | 0 | Card titles, lead paragraphs |
| `xl` | 25px / 1.5625rem | 600 | 1.3 | -0.02em | Section subheadings (h3) |
| `2xl` | 31px / 1.9375rem | 700 | 1.2 | -0.02em | Page headings (h2) |
| `3xl` | 39px / 2.4375rem | 700 | 1.15 | -0.02em | Hero subhead |
| `4xl` | 49px / 3.0625rem | 700 | 1.1 | -0.025em | Hero display title |

### Typography Rules
- Headings: `#1A1A1A` (warm near-black), never pure `#000`
- Body text: `#374151` (warm dark gray)
- Secondary/meta text: `#6B7280` (warm medium gray)
- Remove ALL italic/serif from category headings — pure Inter throughout
- Negative letter-spacing on `xl`+ for tightness
- Positive letter-spacing on `xs`/`sm` for legibility

## 2. Color System

### Primary Palette (Green — Brand)

| Token | Hex | Use |
|-------|-----|-----|
| `green-950` | `#0A3D10` | Darkest hover states |
| `green-900` | `#144D1A` | Deep — text on green backgrounds |
| `green-700` | `#1B6B24` | **Brand primary** — buttons, links, active |
| `green-600` | `#22862E` | Primary button hover |
| `green-100` | `#DCFCE7` | Selected states, subtle highlights |
| `green-50` | `#F0FDF4` | Section backgrounds |

### Neutral Palette (Warm Grays)

| Token | Hex | Use |
|-------|-----|-----|
| `gray-950` | `#1A1A1A` | Headings, primary text |
| `gray-700` | `#374151` | Body text |
| `gray-500` | `#6B7280` | Secondary text, placeholders |
| `gray-300` | `#D1D5DB` | Borders, dividers |
| `gray-100` | `#F3F4F6` | Input backgrounds, muted areas |
| `gray-50` | `#F9FAFB` | Section alternate background |
| `warm-white` | `#FAFAF8` | Warm off-white contrast sections |

### Accent Palette (Warmth)

| Token | Hex | Use |
|-------|-----|-----|
| `stone-100` | `#F5F0EB` | Warm backgrounds (testimonials, callouts) |
| `stone-200` | `#E7E0D8` | Warm borders for special sections |

### CSS Variable Mapping
Update `globals.css` `:root` to map these tokens to the existing CSS variable structure:
- `--primary` stays `#1B6B24`
- `--foreground` → `#1A1A1A`
- `--muted-foreground` → `#6B7280`
- `--secondary` → `#F9FAFB`
- `--border` → `#D1D5DB` (warmer than current #e5e5e5)
- `--accent` → `#F0FDF4`
- Button hover uses explicit `#22862E` instead of `bg-primary/90` opacity hack

## 3. Spacing System (8px Grid)

| Token | Value | Use |
|-------|-------|-----|
| `1` | 4px | Tight — icon gaps, badge padding |
| `2` | 8px | Compact — inline gaps |
| `3` | 12px | Small — form field gaps |
| `4` | 16px | Base — paragraph spacing, card padding |
| `6` | 24px | Medium — section inner spacing |
| `8` | 32px | Large — between related sections |
| `12` | 48px | XLarge — section vertical padding |
| `16` | 64px | 2XLarge — major section gaps |
| `24` | 96px | 3XLarge — hero sections |

## 4. Page-Specific Changes

### Landing Page (src/app/page.tsx)

**Hero Section:**
- Remove the floating gradient+logo box on the right
- Single-column centered hero with strong typography
- `text-4xl` (49px) bold title, centered
- `text-lg` (20px) subtitle in `gray-500`
- Search bar centered below with generous width
- Section padding: `py-24` top

**Category Cards ("Utforsk vare tjenester"):**
- Cards get `bg-gray-50` background, `rounded-xl`, `shadow-sm` on hover
- Icon container: `bg-green-50 rounded-lg p-3`
- Card label: `text-lg font-medium`
- Hover: `border-green-300 shadow-md` transition

**"Slik fungerer det" Section:**
- Background: `warm-white` (#FAFAF8)
- Step numbers: larger, bolder, `bg-green-700 text-white rounded-full`
- Better connector lines between steps
- Step titles: `text-lg font-semibold`
- Step descriptions: `text-base text-gray-500`

**Testimonials Section:**
- Background: `stone-100` (#F5F0EB) for warmth
- Remove serif quote mark — use Inter with `"` character
- Quote text: `text-lg` (20px) for readability
- User name: `text-base font-medium`

**Section Rhythm:**
- Alternate backgrounds: white → warm-white → green-50 → white
- Each section: `py-16 md:py-24` (varies by content density)

### Category Page (src/app/tjenester/page.tsx)

- **Group headings:** Remove `italic`. Use `text-xl font-semibold text-gray-950`
- **Category cards:** Icon gets `bg-green-50 rounded-lg` container. Cards get `rounded-xl border-gray-200`, hover: `border-green-300 shadow-md`
- **Search bar:** Consistent height, integrated filters

### Job Creation Page (src/app/opprett-jobb/page.tsx)

- **Step indicator:** Smaller circles, cleaner connector lines
- **Category cards:** Reduce size, tighter grid (4 cols desktop), icon + label only
- **Tips sidebar:** `bg-stone-100` background

### Auth Pages (src/app/(auth)/)

- Input sizes align to new system
- Button weights match new scale
- Spacing matches 8px grid

### Header (src/components/header.tsx)

- Font sizes align to new type scale
- "Registrer deg" button: slightly more horizontal padding
- Keep `bg-white/95 backdrop-blur` sticky behavior

### Footer (src/components/footer.tsx)

- Link text: increase from `text-xs` to `sm` (13px)
- Column headings: `font-semibold` (600)
- More generous vertical spacing between links (`gap-3` instead of `gap-2`)

## 5. Component Refinements

### Buttons
- Default height: 40px (h-10) — slightly taller than current 36px
- Primary: solid `#1B6B24`, hover `#22862E` (explicit color, not opacity)
- Border radius: `rounded-lg` (8px)
- Font: `text-sm font-medium` (13px, 500)

### Inputs
- Height: 44px (h-11) — comfortable touch target
- Border: `border-gray-300`
- Focus: `border-green-700 ring-2 ring-green-700/20`
- Border radius: `rounded-lg`
- Placeholder: `text-gray-500`

### Cards
- Border radius: `rounded-xl` (12px)
- Border: `border-gray-200`
- Hover: `border-green-300 shadow-md transition-all duration-200`
- Padding: `p-5` (20px)

## 6. Implementation Notes

### Files to Modify
1. `src/app/layout.tsx` — Change font from Geist to Inter
2. `src/app/globals.css` — Remove font-size: 150%, update CSS variables, add new tokens
3. `src/app/page.tsx` — Hero restructure, spacing, typography classes
4. `src/app/tjenester/page.tsx` — Category heading styles, card refinements
5. `src/app/opprett-jobb/page.tsx` — Card sizes, step indicator, tips sidebar
6. `src/app/(auth)/layout.tsx` — Spacing alignment
7. `src/app/(auth)/logg-inn/page.tsx` — Input/button sizing
8. `src/app/(auth)/registrer/page.tsx` — Input/button sizing
9. `src/components/header.tsx` — Font size alignment, button padding
10. `src/components/footer.tsx` — Text sizes, spacing
11. `src/components/ui/button.tsx` — Height/padding adjustments
12. `src/components/ui/input.tsx` — Height/border adjustments

### Dependencies
- Add `Inter` font via `next/font/google` (no npm install needed)
- No new packages required
