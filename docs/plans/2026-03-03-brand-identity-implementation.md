# Brand Identity Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace Taskly's teal/terracotta/sand brand with the new "Nordisk Klarhet" identity — blue primary (#2E6BB5), plum accent (#C4577A), Outfit heading font, clean line icons, and flat illustrations.

**Architecture:** CSS-variable-first approach. Update `globals.css` color tokens and custom palettes, add Outfit font via `next/font`, replace all Tailwind color utility classes (teal-*, terracotta-*, sand-*) with new blue-*/plum-* equivalents, regenerate category icons and illustrations.

**Tech Stack:** Next.js 16, Tailwind CSS 4, next/font/google, OpenAI gpt-image-1.5 for asset generation, vtracer for SVG conversion

**Note:** No test runner is configured in this project. Verify changes visually with `npm run dev` and structurally with `npm run build`.

---

## Task 1: Update CSS Color Variables in globals.css

**Files:**
- Modify: `src/app/globals.css` (entire file)

**Step 1: Replace custom color palettes (lines 41-68)**

Replace the teal, terracotta, and sand palettes with blue and plum:

```css
  /* Blue palette */
  --color-blue-900: #1E3A5F;
  --color-blue-800: #1E4F8C;
  --color-blue-700: #2E6BB5;
  --color-blue-600: #4A85C9;
  --color-blue-500: #6B9FD8;
  --color-blue-400: #93BAE4;
  --color-blue-300: #B8D3EF;
  --color-blue-200: #D6E6F7;
  --color-blue-100: #EBF2FB;
  --color-blue-50: #F5F8FD;

  /* Plum palette */
  --color-plum-700: #A84462;
  --color-plum-600: #C4577A;
  --color-plum-500: #D4728F;
  --color-plum-400: #E4A3B8;
  --color-plum-200: #F0C8D5;
  --color-plum-100: #F6E1E9;
  --color-plum-50: #FBF0F4;
```

**Step 2: Update :root light theme variables (lines 78-111)**

```css
:root {
  --radius: 0.625rem;
  --background: #F7F9FC;
  --foreground: #1A2433;
  --card: #FFFFFF;
  --card-foreground: #1A2433;
  --popover: #FFFFFF;
  --popover-foreground: #1A2433;
  --primary: #2E6BB5;
  --primary-foreground: #FFFFFF;
  --secondary: #EBF2FB;
  --secondary-foreground: #1E3A5F;
  --muted: #E8EDF4;
  --muted-foreground: #5A6578;
  --accent: #FBF0F4;
  --accent-foreground: #C4577A;
  --destructive: #DC2626;
  --border: #D4DAE3;
  --input: #D4DAE3;
  --ring: #2E6BB5;
  --chart-1: #2E6BB5;
  --chart-2: #4A85C9;
  --chart-3: #6B9FD8;
  --chart-4: #C4577A;
  --chart-5: #D4728F;
  --sidebar: #FAFAFA;
  --sidebar-foreground: #1A2433;
  --sidebar-primary: #2E6BB5;
  --sidebar-primary-foreground: #FFFFFF;
  --sidebar-accent: #EBF2FB;
  --sidebar-accent-foreground: #2E6BB5;
  --sidebar-border: #D4DAE3;
  --sidebar-ring: #2E6BB5;
}
```

**Step 3: Update .dark theme variables (lines 113-145)**

```css
.dark {
  --background: #0A0F1A;
  --foreground: #F0F4FA;
  --card: #141B2A;
  --card-foreground: #F0F4FA;
  --popover: #141B2A;
  --popover-foreground: #F0F4FA;
  --primary: #6B9FD8;
  --primary-foreground: #FFFFFF;
  --secondary: #1E2A3F;
  --secondary-foreground: #F0F4FA;
  --muted: #1E2A3F;
  --muted-foreground: #8A95A8;
  --accent: #2A1A22;
  --accent-foreground: #E4A3B8;
  --destructive: #EF4444;
  --border: rgba(255, 255, 255, 0.1);
  --input: rgba(255, 255, 255, 0.15);
  --ring: #6B9FD8;
  --chart-1: #6B9FD8;
  --chart-2: #93BAE4;
  --chart-3: #B8D3EF;
  --chart-4: #C4577A;
  --chart-5: #D4728F;
  --sidebar: #141B2A;
  --sidebar-foreground: #F0F4FA;
  --sidebar-primary: #6B9FD8;
  --sidebar-primary-foreground: #FFFFFF;
  --sidebar-accent: #1E2A3F;
  --sidebar-accent-foreground: #6B9FD8;
  --sidebar-border: rgba(255, 255, 255, 0.1);
  --sidebar-ring: #6B9FD8;
}
```

**Step 4: Verify build**

Run: `npm run build`
Expected: No CSS compilation errors.

**Step 5: Commit**

```bash
git add src/app/globals.css
git commit -m "feat(brand): replace teal/terracotta/sand palette with blue/plum"
```

---

## Task 2: Add Outfit Heading Font

**Files:**
- Modify: `src/app/layout.tsx` (lines 2, 10-14)
- Modify: `src/app/globals.css` (line 10, add font-heading variable)

**Step 1: Add Outfit import in layout.tsx**

In `src/app/layout.tsx`, add Outfit alongside existing Jakarta import:

```tsx
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
});
```

**Step 2: Apply both font variables to body**

In the same file, update the body className to include both variables:

```tsx
<body className={`${jakarta.variable} ${outfit.variable} antialiased`}>
```

**Step 3: Add font-heading theme variable in globals.css**

In the `@theme inline` block, add:

```css
  --font-heading: var(--font-outfit);
```

**Step 4: Verify fonts load**

Run: `npm run dev`
Check: Network tab shows both Plus_Jakarta_Sans and Outfit font files loading.

**Step 5: Commit**

```bash
git add src/app/layout.tsx src/app/globals.css
git commit -m "feat(brand): add Outfit heading font alongside Plus Jakarta Sans"
```

---

## Task 3: Replace Tailwind Color Classes in Pages

**Important context:** This project uses Tailwind color classes like `bg-teal-950`, `text-teal-700`, `border-terracotta-500`, `bg-sand-100` etc. These must be replaced with the new `blue-*` and `plum-*` equivalents.

**Color mapping:**
| Old class | New class |
|-----------|-----------|
| `teal-950` | `blue-900` |
| `teal-900` | `blue-900` |
| `teal-800` | `blue-800` |
| `teal-700` | `blue-700` |
| `teal-600` | `blue-600` |
| `teal-500` | `blue-500` |
| `teal-400` | `blue-400` |
| `teal-300` | `blue-300` |
| `teal-200` | `blue-200` |
| `teal-100` | `blue-100` |
| `teal-50` | `blue-50` |
| `terracotta-700` | `plum-700` |
| `terracotta-600` | `plum-600` |
| `terracotta-500` | `plum-500` |
| `terracotta-400` | `plum-400` |
| `terracotta-300` | `plum-400` |
| `terracotta-200` | `plum-200` |
| `terracotta-100` | `plum-100` |
| `terracotta-50` | `plum-50` |
| `sand-200` | `muted` (use CSS variable) |
| `sand-100` | `secondary` (use CSS variable) |
| `sand-50` | `background` (use CSS variable) |

**Files to modify (in order of most color references):**

### Step 1: Home page
- Modify: `src/app/page.tsx` (~60 color class instances)
- Search and replace all teal-* → blue-*, terracotta-* → plum-*, sand-* → appropriate neutral
- Also replace any hardcoded hex values `#0D6B6E` → `#2E6BB5` and `#C4663B` → `#C4577A`

### Step 2: Category detail page
- Modify: `src/app/tjenester/[slug]/page.tsx` (~40 instances)

### Step 3: For businesses page
- Modify: `src/app/for-bedrifter/page.tsx` (~30 instances)

### Step 4: How it works page
- Modify: `src/app/slik-fungerer-det/page.tsx` (~15 instances)

### Step 5: Admin dashboard
- Modify: `src/app/(admin)/admin/page.tsx` (~20 instances)

### Step 6: Business registration page
- Modify: `src/app/registrer-bedrift/page.tsx` (~25 instances)

### Step 7: Job creation page
- Modify: `src/app/opprett-jobb/client.tsx` (~20 instances)

### Step 8: Auth layout
- Modify: `src/app/(auth)/layout.tsx` — update gradient overlays

### Step 9: Remaining files
- Search all remaining files with: `grep -r "teal-\|terracotta-\|sand-\|#0D6B6E\|#C4663B\|#E7E0D8" src/`
- Update any remaining references

### Step 10: Verify build and visual check

Run: `npm run build && npm run dev`
Expected: No broken classes, all pages render with new blue/plum palette.

### Step 11: Commit

```bash
git add -A
git commit -m "feat(brand): replace all teal/terracotta/sand color classes with blue/plum"
```

---

## Task 4: Apply Outfit Font to Headings

**Files:**
- Modify: `src/app/globals.css` — add heading font rule
- Modify: Any components with explicit font classes

**Step 1: Add heading font utility in globals.css**

Add to the `@layer base` block:

```css
@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-outfit), var(--font-jakarta), sans-serif;
    letter-spacing: -0.02em;
  }
}
```

**Step 2: Verify heading rendering**

Run: `npm run dev`
Check: All headings render in Outfit font with tighter letter-spacing.

**Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat(brand): apply Outfit font to all headings with tight letter-spacing"
```

---

## Task 5: Generate New Category Icons

**Files:**
- Replace: All 14 SVGs in `public/icons/categories/`
- Replace: All corresponding PNGs

**Step 1: Generate icons for all 14 categories**

Use the generate-image skill with the clean line icon style (Style 1). Generate each category individually at 1024x1024 with transparent background:

Categories: baderom, elektriker, kjokken, maling, rorlegger, snekker, takarbeid, fasade, flytting, gulvlegging, hagearbeid, renhold, varmesystemer, annet

Prompt template per icon:
```
A single craftsman category icon on transparent background: [CATEGORY DESCRIPTION].
Clean line icon with 1.5px stroke in #2E6BB5 (medium blue), no fill, consistent rounded
line-caps and line-joins. Geometric and minimal — tool reduced to essential silhouette.
No text, no letters, no words. Style: Lucide/Phosphor icon quality.
```

Category descriptions:
- baderom: bathroom with shower head and tiles
- elektriker: electrical plug or wire with socket
- kjokken: kitchen counter with faucet and cabinet
- maling: paint roller or paintbrush
- rorlegger: pipe wrench or plumbing pipe fitting
- snekker: hammer or carpentry saw
- takarbeid: house roof with shingles
- fasade: building facade with window
- flytting: moving box or hand truck
- gulvlegging: floor tiles or planks being laid
- hagearbeid: garden shovel or rake with plant
- renhold: cleaning spray bottle or mop
- varmesystemer: radiator or heating element
- annet: toolbox or miscellaneous tools

**Step 2: Vectorize PNGs to SVGs using vtracer**

Use vtracer-design skill to convert each generated PNG to clean SVG.

**Step 3: Replace files in public/icons/categories/**

Replace both .svg and .png versions for each category.

**Step 4: Verify icons render**

Run: `npm run dev`
Navigate to home page and category pages — confirm icons display correctly.

**Step 5: Commit**

```bash
git add public/icons/categories/
git commit -m "feat(brand): replace all category icons with clean line style in blue"
```

---

## Task 6: Generate New Step Icons

**Files:**
- Replace: `public/icons/steps/step1-post-job.svg`
- Replace: `public/icons/steps/step2-get-offers.svg`
- Replace: `public/icons/steps/step3-choose.svg`

**Step 1: Generate 3 step icons**

Same clean line style as category icons. Prompts:

1. step1: "A hand writing on a clipboard or document — posting a job description"
2. step2: "Multiple speech bubbles or offer cards arriving — receiving bids"
3. step3: "A checkmark inside a shield or a handshake — choosing a craftsperson"

**Step 2: Vectorize and replace**

**Step 3: Verify on "slik-fungerer-det" page**

**Step 4: Commit**

```bash
git add public/icons/steps/
git commit -m "feat(brand): replace step icons with clean line style"
```

---

## Task 7: Generate New Illustrations

**Files:**
- Replace all PNGs in `public/illustrations/`

**Step 1: Generate illustrations using flat style (Style 4)**

Using exact brand palette (#2E6BB5, #C4577A, #1E3A5F, #F7F9FC, #FFFFFF):

1. `hero-handyman-tools.png` — Friendly workspace with craftsman tools
2. `step-describe-job.png` — Person describing their home project
3. `step-receive-offers.png` — Offer cards/envelopes arriving
4. `step-compare-choose.png` — Person reviewing and comparing options
5. `step-job-complete.png` — Completed project with happy homeowner
6. `business-growth.png` — Upward chart/growth scene for businesses
7. `business-leads.png` — Incoming job notifications/leads
8. `business-dashboard.png` — Dashboard with metrics
9. `trust-verified.png` — Shield with checkmark/verified badge
10. `trust-communication.png` — Two people in conversation
11. `trust-quality.png` — Star rating or quality seal
12. `cta-welcome.png` — Welcoming scene with tools

**Step 2: Replace files in public/illustrations/**

**Step 3: Verify on all pages that use illustrations**

Run: `npm run dev`
Check: page.tsx, slik-fungerer-det/page.tsx, for-bedrifter/page.tsx

**Step 4: Commit**

```bash
git add public/illustrations/
git commit -m "feat(brand): replace all illustrations with flat blue/plum style"
```

---

## Task 8: Update category-icon.tsx Component

**Files:**
- Modify: `src/components/ui/category-icon.tsx`
- Modify: `src/data/categories.ts`

**Step 1: Update icon component colors**

In `category-icon.tsx`, update any hardcoded teal references to blue equivalents.

**Step 2: Update category data icon paths if needed**

In `src/data/categories.ts`, verify all icon paths still point to correct files. Update any color references in the category metadata.

**Step 3: Commit**

```bash
git add src/components/ui/category-icon.tsx src/data/categories.ts
git commit -m "feat(brand): update category icon component for new blue palette"
```

---

## Task 9: Clean Up and Update Docs

**Files:**
- Delete: `brand-colors.json` (unused green palette)
- Modify: `CLAUDE.md` — update brand colors section

**Step 1: Remove stale brand-colors.json**

```bash
rm brand-colors.json
```

**Step 2: Update CLAUDE.md brand colors**

Replace the "Styling" section:

```markdown
### Styling

- Brand colors: Blue primary (`#2E6BB5`), Plum accent (`#C4577A`), Dark navy (`#1E3A5F`)
- CSS variables defined in `src/app/globals.css`
- `cn()` utility in `src/lib/utils.ts` (clsx + tailwind-merge)
- Fonts: Outfit (headings), Plus Jakarta Sans (body)
- Custom color palettes: `blue-50` through `blue-900`, `plum-50` through `plum-700`
```

**Step 3: Final build verification**

Run: `npm run build`
Expected: Clean build, no errors.

Run: `npm run lint`
Expected: No new linting errors.

**Step 4: Commit**

```bash
git add CLAUDE.md
git rm brand-colors.json
git commit -m "docs: update CLAUDE.md with new brand identity, remove stale brand-colors.json"
```

---

## Execution Order

Tasks 1-4 are sequential (CSS → Font → Color classes → Heading styles).
Tasks 5-7 can be parallelized (icon gen + illustration gen are independent).
Task 8 depends on Task 5 completing.
Task 9 is the final cleanup.

```
1 → 2 → 3 → 4 ─────────────────→ 8 → 9
                  ↘ 5 (icons)    ↗
                  ↘ 6 (step icons)
                  ↘ 7 (illustrations)
```
