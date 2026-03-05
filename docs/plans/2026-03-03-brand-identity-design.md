# Taskly Brand Identity Design

**Date:** 2026-03-03
**Status:** Approved

## Brand Personality

**Varm og tillitsfull** — som en kompetent nabo som alltid stiller opp. Trygg, jordnær, menneskelig.

## Color System

### Primary Palette (Blue)

| Token | Hex | Usage |
|-------|-----|-------|
| `blue-900` | `#1E3A5F` | Headings, nav text, dark elements |
| `blue-800` | `#1E4F8C` | Hover states, active elements |
| `blue-700` | `#2E6BB5` | **Primary** — buttons, links, primary elements |
| `blue-600` | `#4A85C9` | Secondary buttons, tags |
| `blue-500` | `#6B9FD8` | Inactive icons |
| `blue-400` | `#93BAE4` | Borders, dividers |
| `blue-300` | `#B8D3EF` | Subtle backgrounds |
| `blue-200` | `#D6E6F7` | Hover backgrounds |
| `blue-100` | `#EBF2FB` | Badge backgrounds, sidebar accent |
| `blue-50` | `#F5F8FD` | Alternative page background |

### Accent Palette (Plum)

| Token | Hex | Usage |
|-------|-----|-------|
| `plum-700` | `#A84462` | Hover state on accent CTAs |
| `plum-600` | `#C4577A` | **Accent** — CTA buttons, badges, important actions |
| `plum-500` | `#D4728F` | Secondary accent |
| `plum-400` | `#E4A3B8` | Light accent elements |
| `plum-200` | `#F0C8D5` | Alert/accent background |
| `plum-100` | `#F6E1E9` | Subtle accent bg |
| `plum-50` | `#FBF0F4` | Warm surface |

### Neutrals

| Token | Hex | Usage |
|-------|-----|-------|
| `foreground` | `#1A2433` | Body text |
| `muted-fg` | `#5A6578` | Secondary text |
| `border` | `#D4DAE3` | Borders, inputs |
| `muted` | `#E8EDF4` | Muted backgrounds |
| `background` | `#F7F9FC` | Page background |
| `surface` | `#FFFFFF` | Cards, popovers |

### Semantic Colors

| Role | Hex |
|------|-----|
| Success | `#16A34A` |
| Warning | `#E8913A` |
| Destructive | `#DC2626` |

## Typography

### Heading Font: Outfit
- Geometric sans-serif with rounded forms — warm + modern
- **Bold (700)** for h1
- **Semibold (600)** for h2–h6
- Letter-spacing: `-0.02em` for headings

### Body Font: Plus Jakarta Sans (kept from current)
- Warm geometric sans that complements Outfit
- **Regular (400)** for body text
- **Medium (500)** for emphasis

### Type Scale

```
h1: Outfit 700, 2.5rem / 3rem
h2: Outfit 600, 2rem / 2.5rem
h3: Outfit 600, 1.5rem / 2rem
h4: Outfit 600, 1.25rem / 1.75rem
body: Plus Jakarta Sans 400, 1rem / 1.5rem
small: Plus Jakarta Sans 400, 0.875rem / 1.25rem
```

## Icon Style — Clean Line Icons (Style 1)

- **Stroke:** 1.5px consistent weight
- **Line caps/joins:** Rounded (matches Outfit font roundness)
- **Default size:** 24x24px
- **Color:** `blue-700` (#2E6BB5) default, `blue-500` for inactive
- **Category icons:** 48x48px with `blue-50` circular background
- **Style:** Geometric, minimal, each tool reduced to essential silhouette

### Category Icons Needed
Baderom, Elektriker, Kjøkken, Maling, Rørlegger, Snekker, Takarbeid, Fasade, Flytting, Gulvlegging, Hagearbeid, Renhold, Varmesystemer, Annet

### Step Icons
3 step icons: Post jobb → Motta tilbud → Velg håndverker

## Illustration Style — Flat Illustration (Style 4)

- **Technique:** Flat illustration, NO gradients, NO shadows, only solid color fills
- **Palette:** Max 5 colors per illustration from the brand palette (blue-700, plum-600, blue-900, background, white)
- **Shapes:** Clean vector-like with smooth curves, geometric but warm
- **People:** Stylized figures (not realistic), friendly proportions
- **Scenes:** Craftspeople at work, homes, tools, satisfied customers

### Illustrations Needed
- **Hero:** Craftsperson + home examples
- **4 step illustrations:** Describe job → Receive offers → Compare & choose → Job complete
- **Business section:** Growth, leads, dashboard, trust/verification
- **CTA illustration:** Welcome/get started
- **Trust section:** Communication, quality, verified

## Differentiation from Competitors

| Aspect | Fixa | Mittanbud | Taskly |
|--------|------|-----------|--------|
| Primary color | Navy + purple | Dark blue #3960BF | Medium blue #2E6BB5 |
| Accent | Cyan/turquoise | Green | Plum/rose #C4577A |
| Background | Cool white | Warm beige | Cool off-white #F7F9FC |
| Icons | Minimalist line sprite | Geometric SVG | Clean line 1.5px stroke |
| Illustrations | Photography + overlays | Mix geometric + organic | Flat, limited palette, warm |
| Personality | Corporate professional | Established trustworthy | Warm neighbor, accessible |

## CSS Variable Mapping

The new brand maps to shadcn/ui's variable system:

```css
:root {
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
}
```

## Implementation Scope

1. Update `globals.css` — new color variables, custom palettes, font imports
2. Update `tailwind.config` / theme — new color tokens
3. Replace all category icons (14 SVGs) in clean line style
4. Replace step icons (3 SVGs)
5. Replace all illustrations (12 PNGs)
6. Update components that reference old brand colors
7. Add Outfit font via Google Fonts / next/font
8. Update CLAUDE.md with new brand colors
