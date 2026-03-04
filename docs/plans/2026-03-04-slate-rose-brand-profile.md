# Taskly Brand Profile: Slate & Rose

**Date:** 2026-03-04
**Status:** Approved
**Source:** Extracted from `public/illustrations/blog-renovering.png` (papercraft bathroom illustration)

## Overview

Full brand color replacement shifting Taskly from warm blue + plum to a cooler, Scandinavian-feeling slate blue + dusty rose palette. Colors matched exactly to the illustration's hues.

## Primary Palette — Slate Blue

Derived from the dominant color in the illustration (faucet, mirror frame, bathtub rim, floor tiles, bucket).

| Token | Hex | Source | Usage |
|-------|-----|--------|-------|
| `slate-900` | `#1E2E3B` | Darkest shadows | Headings, nav text |
| `slate-800` | `#2E4558` | Dark floor tiles | Hover states, dark UI |
| `slate-700` | `#3D5A73` | **Faucet, mirror frame** | **Primary — buttons, links** |
| `slate-600` | `#4A6B80` | Lighter floor tiles | Secondary buttons, tags |
| `slate-500` | `#5F8298` | Derived | Inactive icons |
| `slate-400` | `#8BA5B8` | Derived | Borders, dividers |
| `slate-300` | `#B3C5D2` | Derived | Subtle backgrounds |
| `slate-200` | `#D4DEE5` | Derived | Hover backgrounds |
| `slate-100` | `#E8EEF2` | Derived | Badge backgrounds |
| `slate-50` | `#F3F6F8` | Derived | Alt page background |

## Accent Palette — Dusty Rose

Derived from the towel and bucket contents in the illustration.

| Token | Hex | Source | Usage |
|-------|-----|--------|-------|
| `rose-700` | `#9A4F58` | Derived | Hover state on accent CTAs |
| `rose-600` | `#B5606A` | **Towel, butterfly** | **Accent — CTA buttons, badges** |
| `rose-500` | `#C87A83` | Derived | Secondary accent |
| `rose-400` | `#DBA3AA` | Derived | Light accent elements |
| `rose-200` | `#EDCDD1` | Derived | Alert/accent background |
| `rose-100` | `#F5E2E5` | Derived | Subtle accent bg |
| `rose-50` | `#FAF0F2` | Derived | Warm surface |

## Neutrals

| Token | Hex | Usage |
|-------|-----|-------|
| `foreground` | `#1A2530` | Body text |
| `muted-fg` | `#5A6672` | Secondary text |
| `border` | `#D0D6DC` | Borders, inputs |
| `muted` | `#E4E9EE` | Muted backgrounds |
| `background` | `#F5F7F9` | Page background |
| `surface` | `#FFFFFF` | Cards, popovers |
| `cream` | `#F5F0E8` | Bathtub color — warm surface accents (featured cards, testimonials) |

## Semantic Colors (unchanged)

| Role | Hex |
|------|-----|
| Success | `#16A34A` |
| Warning | `#E8913A` |
| Destructive | `#DC2626` |

## CSS Variable Mapping

### Light Mode

```css
:root {
  --radius: 0.625rem;
  --background: #F5F7F9;
  --foreground: #1A2530;
  --card: #FFFFFF;
  --card-foreground: #1A2530;
  --popover: #FFFFFF;
  --popover-foreground: #1A2530;
  --primary: #3D5A73;
  --primary-foreground: #FFFFFF;
  --secondary: #E8EEF2;
  --secondary-foreground: #1E2E3B;
  --muted: #E4E9EE;
  --muted-foreground: #5A6672;
  --accent: #FAF0F2;
  --accent-foreground: #B5606A;
  --destructive: #DC2626;
  --border: #D0D6DC;
  --input: #D0D6DC;
  --ring: #3D5A73;
  --chart-1: #3D5A73;
  --chart-2: #4A6B80;
  --chart-3: #5F8298;
  --chart-4: #B5606A;
  --chart-5: #C87A83;
  --sidebar: #FAFAFA;
  --sidebar-foreground: #1A2530;
  --sidebar-primary: #3D5A73;
  --sidebar-primary-foreground: #FFFFFF;
  --sidebar-accent: #E8EEF2;
  --sidebar-accent-foreground: #3D5A73;
  --sidebar-border: #D0D6DC;
  --sidebar-ring: #3D5A73;
}
```

### Dark Mode

```css
.dark {
  --background: #0A0F14;
  --foreground: #E8EEF2;
  --card: #131B23;
  --card-foreground: #E8EEF2;
  --popover: #131B23;
  --popover-foreground: #E8EEF2;
  --primary: #5F8298;
  --primary-foreground: #FFFFFF;
  --secondary: #1E2E3B;
  --secondary-foreground: #E8EEF2;
  --muted: #1E2E3B;
  --muted-foreground: #8BA5B8;
  --accent: #2A1A1D;
  --accent-foreground: #DBA3AA;
  --destructive: #EF4444;
  --border: rgba(255, 255, 255, 0.1);
  --input: rgba(255, 255, 255, 0.15);
  --ring: #5F8298;
  --chart-1: #5F8298;
  --chart-2: #8BA5B8;
  --chart-3: #B3C5D2;
  --chart-4: #B5606A;
  --chart-5: #C87A83;
  --sidebar: #131B23;
  --sidebar-foreground: #E8EEF2;
  --sidebar-primary: #5F8298;
  --sidebar-primary-foreground: #FFFFFF;
  --sidebar-accent: #1E2E3B;
  --sidebar-accent-foreground: #5F8298;
  --sidebar-border: rgba(255, 255, 255, 0.1);
  --sidebar-ring: #5F8298;
}
```

## Tailwind Theme Tokens

Replace the existing blue/plum palettes in `globals.css` `@theme inline`:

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

/* Rose palette */
--color-rose-700: #9A4F58;
--color-rose-600: #B5606A;
--color-rose-500: #C87A83;
--color-rose-400: #DBA3AA;
--color-rose-200: #EDCDD1;
--color-rose-100: #F5E2E5;
--color-rose-50: #FAF0F2;

/* Cream (unique warm accent) */
--color-cream: #F5F0E8;
```

## Migration from Current Brand

| Aspect | Current | New |
|--------|---------|-----|
| Primary | Warm blue `#2E6BB5` | Slate blue `#3D5A73` |
| Accent | Plum `#C4577A` | Dusty rose `#B5606A` |
| Background | `#F7F9FC` (blue-tinted) | `#F5F7F9` (neutral) |
| Dark text | `#1E3A5F` (navy) | `#1E2E3B` (slate) |
| Palette names | `blue-*` / `plum-*` | `slate-*` / `rose-*` |
| Feel | Warm, friendly | Cool, Scandinavian, sophisticated |
| Unique addition | — | Cream `#F5F0E8` for warm accents |

## Implementation Scope

1. Update `globals.css` — replace blue/plum palettes with slate/rose, update CSS variables
2. Update all components referencing `blue-*` and `plum-*` classes to use `slate-*` and `rose-*`
3. Update `brand-colors.json` with new palette
4. Update `CLAUDE.md` with new brand colors
5. Verify contrast ratios meet WCAG AA for all text/background combinations
