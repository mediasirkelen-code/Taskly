# Slate & Rose Brand Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace Taskly's blue/plum color system with slate-blue/dusty-rose extracted from the papercraft illustrations.

**Architecture:** Mechanical palette swap — rename `blue-*` → `slate-*`, `plum-*` → `rose-*` in Tailwind theme + all component files. Update CSS variables for shadcn/ui. No structural changes.

**Tech Stack:** Tailwind CSS 4 (`@theme inline`), CSS custom properties, shadcn/ui variable system

**Note:** `slate-*` and `rose-*` override Tailwind's built-in colors of the same name. This follows the existing pattern (current `blue-*` also overrides Tailwind's built-in blue). This is intentional — a branded app doesn't need the defaults.

**No test runner configured.** Verification = `npm run build` + `npm run lint`.

---

### Task 1: Update globals.css — Palette Definitions

**Files:**
- Modify: `src/app/globals.css:42-61` (palette definitions in `@theme inline`)

**Step 1: Replace the blue palette block (lines 42-52) with slate palette**

Replace:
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
```

With:
```css
/* Slate palette */
--color-slate-900: #1E2E3B;
--color-slate-800: #2E4558;
--color-slate-700: #3D5A73;
--color-slate-600: #4A6B80;
--color-slate-500: #5F8298;
--color-slate-400: #8BA5B8;
--color-slate-300: #B3C5D2;
--color-slate-200: #D4DEE5;
--color-slate-100: #E8EEF2;
--color-slate-50: #F3F6F8;
```

**Step 2: Replace the plum palette block (lines 54-61) with rose palette**

Replace:
```css
/* Plum palette */
--color-plum-700: #A84462;
--color-plum-600: #C4577A;
--color-plum-500: #D4728F;
--color-plum-400: #E4A3B8;
--color-plum-200: #F0C8D5;
--color-plum-100: #F6E1E9;
--color-plum-50: #FBF0F4;
```

With:
```css
/* Rose palette */
--color-rose-700: #9A4F58;
--color-rose-600: #B5606A;
--color-rose-500: #C87A83;
--color-rose-400: #DBA3AA;
--color-rose-200: #EDCDD1;
--color-rose-100: #F5E2E5;
--color-rose-50: #FAF0F2;

/* Cream (warm accent from illustration) */
--color-cream: #F5F0E8;
```

**Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat(brand): replace blue/plum palette definitions with slate/rose"
```

---

### Task 2: Update globals.css — CSS Variables (Light + Dark Mode)

**Files:**
- Modify: `src/app/globals.css:72-139` (`:root` and `.dark` blocks)

**Step 1: Update `:root` block (light mode)**

Replace these values inside `:root`:
```css
--background: #F5F7F9;
--foreground: #1A2530;
--card-foreground: #1A2530;
--popover-foreground: #1A2530;
--primary: #3D5A73;
--secondary: #E8EEF2;
--secondary-foreground: #1E2E3B;
--muted: #E4E9EE;
--muted-foreground: #5A6672;
--accent: #FAF0F2;
--accent-foreground: #B5606A;
--border: #D0D6DC;
--input: #D0D6DC;
--ring: #3D5A73;
--chart-1: #3D5A73;
--chart-2: #4A6B80;
--chart-3: #5F8298;
--chart-4: #B5606A;
--chart-5: #C87A83;
--sidebar-foreground: #1A2530;
--sidebar-primary: #3D5A73;
--sidebar-accent: #E8EEF2;
--sidebar-accent-foreground: #3D5A73;
--sidebar-border: #D0D6DC;
--sidebar-ring: #3D5A73;
```

**Step 2: Update `.dark` block**

Replace these values inside `.dark`:
```css
--background: #0A0F14;
--foreground: #E8EEF2;
--card: #131B23;
--card-foreground: #E8EEF2;
--popover: #131B23;
--popover-foreground: #E8EEF2;
--primary: #5F8298;
--secondary: #1E2E3B;
--secondary-foreground: #E8EEF2;
--muted: #1E2E3B;
--muted-foreground: #8BA5B8;
--accent: #2A1A1D;
--accent-foreground: #DBA3AA;
--ring: #5F8298;
--chart-1: #5F8298;
--chart-2: #8BA5B8;
--chart-3: #B3C5D2;
--chart-4: #B5606A;
--chart-5: #C87A83;
--sidebar: #131B23;
--sidebar-foreground: #E8EEF2;
--sidebar-primary: #5F8298;
--sidebar-accent: #1E2E3B;
--sidebar-accent-foreground: #5F8298;
--sidebar-border: rgba(255, 255, 255, 0.1);
--sidebar-ring: #5F8298;
```

**Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat(brand): update CSS variables to slate/rose palette"
```

---

### Task 3: Bulk Replace blue → slate in Source Files

**Files:** All 36 files in `src/` referencing `blue-` color classes.

This is a mechanical find-and-replace. Use these exact patterns across ALL `.tsx` and `.ts` files in `src/`:

**Step 1: Replace all blue class references with slate**

Find → Replace (in all `src/**/*.tsx` and `src/**/*.ts`):
- `blue-900` → `slate-900`
- `blue-800` → `slate-800`
- `blue-700` → `slate-700`
- `blue-600` → `slate-600`
- `blue-500` → `slate-500`
- `blue-400` → `slate-400`
- `blue-300` → `slate-300`
- `blue-200` → `slate-200`
- `blue-100` → `slate-100`
- `blue-50` → `slate-50`

This covers all prefixes: `bg-blue-`, `text-blue-`, `border-blue-`, `shadow-blue-`, `ring-blue-`, `fill-blue-`, `focus:ring-blue-`, `hover:bg-blue-`, and opacity modifiers like `blue-900/10`.

**Critical files to verify after replacement:**
- `src/app/page.tsx` (heaviest usage)
- `src/components/footer.tsx`
- `src/components/ui/button.tsx`
- `src/components/admin/admin-top-nav.tsx`
- `src/components/messaging/message-thread.tsx`
- `src/components/sections/cta-section.tsx`
- All admin pages under `src/app/(admin)/admin/`

**Step 2: Verify no stray blue references remain**

Run: `grep -r "blue-[0-9]" src/ --include="*.tsx" --include="*.ts" | grep -v node_modules`
Expected: No results (all replaced)

**Step 3: Commit**

```bash
git add src/
git commit -m "feat(brand): rename blue-* → slate-* across all components"
```

---

### Task 4: Bulk Replace plum → rose in Source Files

**Files:** All 12 files in `src/` referencing `plum-` color classes.

**Step 1: Replace all plum class references with rose**

Find → Replace (in all `src/**/*.tsx` and `src/**/*.ts`):
- `plum-700` → `rose-700`
- `plum-600` → `rose-600`
- `plum-500` → `rose-500`
- `plum-400` → `rose-400`
- `plum-200` → `rose-200`
- `plum-100` → `rose-100`
- `plum-50` → `rose-50`

**Critical files to verify:**
- `src/components/ui/button.tsx`
- `src/app/page.tsx`
- `src/app/for-bedrifter/page.tsx`
- `src/app/grunnlegger/page.tsx`

**Step 2: Verify no stray plum references remain**

Run: `grep -r "plum-" src/ --include="*.tsx" --include="*.ts" | grep -v node_modules`
Expected: No results (all replaced)

**Step 3: Commit**

```bash
git add src/
git commit -m "feat(brand): rename plum-* → rose-* across all components"
```

---

### Task 5: Update brand-colors.json

**Files:**
- Modify: `brand-colors.json`

**Step 1: Replace contents**

```json
{
  "slate-900": "#1E2E3B",
  "slate-700": "#3D5A73",
  "slate-500": "#5F8298",
  "slate-100": "#E8EEF2",
  "rose-600": "#B5606A",
  "rose-400": "#DBA3AA",
  "cream": "#F5F0E8",
  "white": "#FFFFFF",
  "transparent": "transparent"
}
```

**Step 2: Commit**

```bash
git add brand-colors.json
git commit -m "feat(brand): update brand-colors.json to slate/rose palette"
```

---

### Task 6: Update CLAUDE.md

**Files:**
- Modify: `CLAUDE.md` (line ~83)

**Step 1: Update the brand colors line**

Replace:
```
- Brand colors: Blue primary (`#2E6BB5`), Plum accent (`#C4577A`), Blue-900 dark (`#1E3A5F`)
```

With:
```
- Brand colors: Slate primary (`#3D5A73`), Rose accent (`#B5606A`), Slate-900 dark (`#1E2E3B`), Cream warm-accent (`#F5F0E8`)
```

**Step 2: Update the font/palette token names in the Styling section**

Replace any references to `blue-*` palette names with `slate-*` and `plum-*` with `rose-*`.

**Step 3: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: update CLAUDE.md brand colors to slate/rose"
```

---

### Task 7: Build Verification

**Step 1: Run lint**

Run: `npm run lint`
Expected: No errors related to color changes

**Step 2: Run production build**

Run: `npm run build`
Expected: Build succeeds with no errors

**Step 3: If build fails, fix any issues and commit**

Common issues:
- Typos in color names (missing digit, wrong shade)
- CSS variable references that still point to old hex values

---

## Migration Summary

| What | From | To |
|------|------|----|
| Palette names | `blue-*` / `plum-*` | `slate-*` / `rose-*` |
| Primary | `#2E6BB5` | `#3D5A73` |
| Accent | `#C4577A` | `#B5606A` |
| Dark | `#1E3A5F` | `#1E2E3B` |
| Background | `#F7F9FC` | `#F5F7F9` |
| New addition | — | Cream `#F5F0E8` |
| Files changed | ~40 source files | + CSS + JSON + docs |
