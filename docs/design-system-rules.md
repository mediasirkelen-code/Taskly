# Taskly Design System Rules

> **Source of truth for all UI decisions.** Every component, page, and section must follow these rules. No exceptions without explicit user approval.

## 1. Color Tokens (Allowed Palette)

The **only** colors permitted in the codebase. No hex values, no arbitrary colors, no Tailwind defaults (`blue-500`, `gray-200`, etc.).

### Primary Tokens

| Role | Token | Hex | Tailwind Class |
|------|-------|-----|----------------|
| **Primary brand** | navy-600 | `#2C4A64` | `bg-navy-600`, `text-navy-600`, `border-navy-600` |
| **Accent / CTA** | coral-600 | `#D05A4E` | `bg-coral-600`, `text-coral-600`, `border-coral-600` |
| **AA-safe accent text** | coral-700 | `#B84A40` | `text-coral-700` |
| **Dark background** | navy-950 | `#14202E` | `bg-navy-950` |
| **Warm background** | cream | `#F7F3EF` | `bg-cream` |
| **Page background** | page | `#F5F7F9` | `bg-page` |
| **Body text** | ink | `#1A2530` | `text-ink` |
| **Secondary text** | dim | `#5A6672` | `text-dim` |
| **Tertiary text** | muted-navy | `#7A8B9A` | `text-muted-navy` |
| **Borders (on white)** | edge | `#D0D6DC` | `border-edge` |
| **Borders (on cream)** | sandstone | `#E8DDD0` | `border-sandstone` |
| **Destructive** | destructive | `#DC2626` | `text-destructive`, `bg-destructive` |

### Named Neutral Tokens

These are explicit, descriptive tokens that replace shadcn/ui semantic tokens. Always prefer these over semantic equivalents.

| Token | Hex | Replaces (semantic) | Use For |
|-------|-----|---------------------|---------|
| **ink** | `#1A2530` | `foreground`, `text-foreground` | Primary body text on light backgrounds |
| **dim** | `#5A6672` | `muted-foreground`, `text-muted-foreground` | Secondary/helper text, captions, meta info |
| **edge** | `#D0D6DC` | `border`, `border-border`, `border-muted` | Default borders on white backgrounds |
| **page** | `#F5F7F9` | `background`, `bg-background`, `bg-muted` | Page-level background, muted surfaces |

### Full Scales

**Navy scale:** navy-50 (`#EEF3F7`) through navy-950 (`#14202E`) — 11 shades for tints, borders, and backgrounds.

**Coral scale:** coral-50 (`#FEF5F5`) through coral-700 (`#B84A40`) — 8 shades for accents, alerts, and highlights.

**Neutrals:** cream (`#F7F3EF`), sandstone (`#E8DDD0`), muted-navy (`#7A8B9A`), dim (`#5A6672`), ink (`#1A2530`), edge (`#D0D6DC`), page (`#F5F7F9`).

---

## 2. Token Migration

### Philosophy: Explicit-First

Taskly uses an **explicit-first** token strategy. Every class in the codebase should clearly communicate its visual intent through descriptive token names rather than abstract semantic indirection.

**Why explicit tokens?**
- `text-ink` tells you it's dark body text. `text-foreground` tells you nothing about its color.
- `border-edge` describes a light neutral border. `border-border` is a tautology.
- `bg-page` describes the page surface. `bg-background` is generic.
- Explicit tokens make code reviews, audits, and onboarding faster because you can read the intent from the class name.

### Migration Map

When writing new code or updating existing pages, replace semantic tokens with their explicit equivalents:

| Semantic Token (DO NOT USE) | Explicit Token (USE THIS) |
|-----------------------------|---------------------------|
| `text-foreground` | `text-ink` |
| `text-muted-foreground` | `text-dim` or `text-muted-navy` |
| `text-primary` | `text-navy-600` |
| `text-primary-foreground` | `text-white` |
| `bg-primary` | `bg-navy-600` |
| `bg-primary/10` | `bg-navy-600/10` |
| `bg-background` | `bg-page` |
| `bg-muted` | `bg-page` or `bg-navy-50` |
| `border-border` | `border-edge` |
| `border-muted` | `border-edge` |
| `hover:border-primary` | `hover:border-navy-600` |
| `hover:bg-primary` | `hover:bg-navy-600` |
| `ring-primary` | `ring-navy-600` |
| `fill-muted` | `fill-navy-200` |
| `text-muted` | `text-muted-navy` |
| `rounded-xl` (on cards) | `rounded-[14px]` |
| `rounded-lg` (on cards) | `rounded-[14px]` |

### Off-Palette Colors to Replace

These Tailwind defaults appear in some admin pages and must be migrated:

| Off-Palette (DO NOT USE) | Replacement |
|--------------------------|-------------|
| `purple-100` / `purple-700` | `navy-100` / `navy-700` |
| `orange-100` / `orange-700` | `coral-100` / `coral-700` |
| `red-100` / `red-600` / `red-700` | `coral-100` / `coral-600` / `coral-700` (or `destructive` for error states) |
| `text-white/50`, `text-white/60` | `text-navy-300` or `text-navy-400` (on dark bg) |
| Raw hex (`#2E6BB5`, `#6b7280`, `#e5e7eb`) | Use palette tokens: `navy-600`, `muted-navy`, `navy-100` |

---

## 3. Section Backgrounds

| Background | Use For | Card Treatment |
|------------|---------|----------------|
| `bg-cream` | Default warm sections (trust, steps, categories, forms, testimonials) | White cards with `border-sandstone` |
| `bg-white` | Content cards, header areas, contrast against cream | Cards with `border-edge` or `shadow-sm` |
| `bg-navy-950` | Hero, CTA, footer | Cards use `bg-navy-800 border-navy-700` |
| `bg-coral-50` | Accent highlight sections (sparingly, max 1 per page) | White cards or no cards |
| `bg-navy-50` | Cool professional sections (sparingly — reads blue/teal) | White cards with light shadow |
| `bg-page` | Page-level default (dashboard, admin) | White cards with `shadow-sm` |

### Rules

- **Alternate cream and white sections.** Never stack two cream sections or two white sections back-to-back.
- **Max 1 `bg-coral-50` section per page.**
- **Use `bg-navy-50` sparingly** — prefer `bg-cream` for most light sections.

---

## 4. Buttons

Exact classes for each variant. Use the `Button` component with variant props — never build buttons from scratch.

| Variant | Classes | When to Use |
|---------|---------|-------------|
| **Primary (default)** | `bg-navy-600 text-white hover:bg-navy-500` | Standard actions, form submits, navigation |
| **CTA** | `bg-coral-600 hover:bg-coral-500 text-white shadow-[0_4px_14px_rgba(208,90,78,0.25)]` | Primary page action. **Max 1 CTA per viewport.** |
| **Outline** | `border-navy-600 text-navy-600 hover:bg-navy-50` | Secondary actions beside a primary button |
| **Secondary** | `bg-navy-100 text-navy-700 hover:bg-navy-200` | Tertiary actions, filters, cancel |
| **Ghost** | `text-navy-600 hover:bg-navy-50` | Inline actions, "Les mer", icon buttons |
| **Destructive** | `bg-destructive text-white` | Delete, cancel subscription, irreversible actions |
| **On dark (navy-950)** | `bg-white text-navy-950` or `bg-coral-600 text-white` or `border-white/30 text-white` | Buttons inside hero/CTA/footer sections |

### Rules

- **Max 1 CTA button per viewport.** Multiple coral buttons in the same view dilute impact.
- **Button sizes:** `xs`, `sm`, `default`, `lg`, `xl` — always use variant props, never override with arbitrary padding.
- **Never use `bg-coral-600` for text smaller than 18px** unless it's white text inside a button. The 3.8:1 ratio is AA-large only.
- For small accent text, use `text-coral-700` (5.0:1) instead of `text-coral-600`.

---

## 5. Cards

### Light Cards (on cream or white backgrounds)

| Pattern | Classes | Use For |
|---------|---------|---------|
| **Borderless on page bg** | `bg-white rounded-[14px] shadow-sm` | Default floating card |
| **Bordered on white** | `bg-white rounded-[14px] border border-edge` | Structured lists, form sections |
| **Bordered on cream** | `bg-white rounded-[14px] border border-sandstone` | Cards inside cream sections |
| **Hover interactive** | Add `hover:border-coral-600 hover:shadow-md hover:shadow-coral-600/10 group` | Job cards, bid cards, clickable items |
| **Selected/active** | `border-2 border-navy-600` | Currently selected card in a picker |
| **Featured/recommended** | `border-2 border-coral-600` + badge `bg-coral-600 text-white` | Recommended pricing tier, featured bid |

### Accent Cards

| Pattern | Classes | Use For |
|---------|---------|---------|
| **Coral tint** | `bg-coral-50 border border-coral-200 rounded-[14px]` | Promotions, selected states, highlights |
| **Navy tint** | `bg-navy-50 rounded-[14px]` | Subtle informational cards |
| **Cream surface** | `bg-cream rounded-[14px]` | Testimonials, reviews, warm content |
| **Top gradient bar** | White card + `h-1 bg-gradient-to-r from-navy-600 to-coral-500` at top | Featured listings, pricing cards |
| **Side icon strip** | 48px `bg-navy-600` sidebar with white Lucide icon | Status cards, notifications, step indicators |
| **Coral icon strip** | 48px `bg-gradient-to-b from-coral-600 to-coral-500` sidebar | Warnings, bid alerts, action items |

### Dark Cards (on navy-950)

| Pattern | Classes | Use For |
|---------|---------|---------|
| **Standard dark** | `bg-navy-800 border border-navy-700 rounded-[14px]` | Cards inside dark sections |
| **Dark with coral accent** | `bg-navy-950` + `h-1 bg-gradient-to-r from-coral-600 to-coral-500` at top | Feature cards, pricing |

### Card Text Rules

- **Light cards:** headings `text-navy-950`, body `text-muted-navy`
- **Dark cards:** headings `text-white`, body `text-navy-300`
- **Hover text on interactive cards:** `group-hover:text-coral-600` on headings

### Rules

- **Card radius is always `rounded-[14px]`.** Never `rounded-lg`, `rounded-xl`, or other values.
- **Never place a card on a background of the same color.** White card on white section needs a border or shadow. Navy-800 card must not sit on navy-800 section.

---

## 6. Tags & Badges

| Variant | Classes | Use For |
|---------|---------|---------|
| **Soft navy** | `bg-navy-100 text-navy-700 rounded-full px-3 py-1 text-xs font-semibold` | Category labels, profession tags |
| **Soft coral** | `bg-coral-100 text-coral-700 rounded-full px-3 py-1 text-xs font-semibold` | Urgency, count badges ("3 anbud") |
| **Soft cream** | `bg-cream text-navy-700 rounded-full px-3 py-1 text-xs font-semibold` | Neutral category tags |
| **Outlined navy** | `border border-navy-200 text-navy-600 rounded-full px-3 py-1 text-xs font-semibold` | Filters, location tags |
| **Outlined coral** | `border border-coral-200 text-coral-600 rounded-full px-3 py-1 text-xs font-semibold` | Popular, trending |
| **Solid navy** | `bg-navy-600 text-white rounded-full px-3 py-1 text-xs font-semibold` | Active status, selected filter |
| **Solid coral** | `bg-coral-600 text-white rounded-full px-3 py-1 text-xs font-semibold` | "Ny" badge, notification count |
| **Solid dark** | `bg-navy-950 text-white rounded-full px-3 py-1 text-xs font-semibold` | Admin badge |

**Tag with dot indicator:** Add `<span className="size-1.5 rounded-full bg-navy-600" />` (or `bg-coral-600`) inside the tag before the text.

### Rules

- **Tags are always `rounded-full`.** Never square or slightly-rounded tags.
- Use the `Badge` component with variant props when available.

---

## 7. Alerts & Notices

| Type | Container | Icon Circle | Use For |
|------|-----------|-------------|---------|
| **Info** | `bg-navy-50 text-navy-800 border border-navy-200 rounded-[10px]` | `bg-navy-600 text-white` | Tips, guidance, informational |
| **Warning** | `bg-coral-50 text-coral-700 border border-coral-200 rounded-[10px]` | `bg-coral-600 text-white` | Important but non-destructive warnings |
| **Success** | `bg-cream text-navy-800 border border-sandstone rounded-[10px]` | `bg-sandstone text-navy-700` | Positive updates, confirmations |
| **Dark banner** | `bg-navy-950 text-navy-100 rounded-[10px]` | `bg-coral-600 text-white` | Announcements, high-visibility notices |

### Rules

- Alerts always use `rounded-[10px]` (base radius).
- Always include a circular icon indicator on the left.
- Alert text is `text-sm font-medium`.

---

## 8. Form Inputs

| State | Classes |
|-------|---------|
| **Default** | `border border-edge bg-white text-ink rounded-[10px] h-[42px] px-3.5 text-sm` |
| **Navy border** | `border border-navy-200 bg-white` (on cream backgrounds) |
| **Focused** | `border-navy-600 ring-2 ring-navy-600/20` |
| **Error** | `border-coral-600 bg-coral-50 ring-2 ring-coral-600/10` |
| **Disabled** | `opacity-50 cursor-not-allowed` |

**Labels:** `text-sm font-semibold text-navy-700`
**Error messages:** `text-xs text-coral-700 mt-1`
**Helper text:** `text-xs text-muted-navy mt-1`

### Rules

- Use the shadcn `Input` component — never build raw inputs.
- Input radius is `rounded-[10px]` (base radius).
- On cream backgrounds, use `border-navy-200` instead of `border-edge` for better contrast.

---

## 9. Surface Layering

| Page Background | Card Background | Card Border | Card Shadow |
|----------------|----------------|-------------|-------------|
| `bg-page` (#F5F7F9) | `bg-white` | None | `shadow-sm` |
| `bg-cream` | `bg-white` | `border-sandstone` | None |
| `bg-navy-950` | `bg-navy-800` | `border-navy-700` | None |
| `bg-navy-50` | `bg-white` | None | `shadow-sm` (subtle) |
| `bg-coral-50` | `bg-white` | `border-coral-200` | None |

### Rules

- **On cream:** use `border-sandstone` for card borders, not `border-edge`.
- **On dark:** use `border-navy-700` for card borders, with `bg-navy-800` card.
- **Never shadow + border.** Use one or the other, not both.

---

## 10. Typography

| Element | Font | Weight | Size | Color (light bg) | Color (dark bg) |
|---------|------|--------|------|-------------------|-----------------|
| **H1** | `font-heading` (Outfit) | `font-extrabold` | `text-4xl`+ | `text-navy-950` | `text-white` |
| **H2** | `font-heading` (Outfit) | `font-bold` | `text-2xl`+ | `text-navy-950` | `text-white` |
| **H3** | `font-heading` (Outfit) | `font-bold` | `text-lg`+ | `text-navy-950` | `text-white` |
| **Body** | `font-sans` (Plus Jakarta Sans) | `font-normal` | `text-base` | `text-ink` | `text-navy-300` |
| **Secondary** | `font-sans` | `font-normal` | `text-sm` | `text-dim` | `text-navy-400` |
| **Caption** | `font-sans` | `font-medium` | `text-xs` | `text-muted-navy` | `text-navy-400` |
| **Section label** | `font-sans` | `font-bold` | `text-xs uppercase tracking-widest` | `text-navy-400` | `text-navy-400` |
| **Accent text** | `font-sans` | `font-semibold` | any | `text-coral-700` | `text-coral-500` |

### Rules

- **Headings always use `font-heading`.** The CSS base layer applies this automatically to h1-h6.
- **Never use `text-coral-600` as body/paragraph text on light backgrounds.** Use `text-coral-700` for AA compliance.
- **Accent text on dark backgrounds:** use `text-coral-500` (4.9:1 on navy-950), not `text-coral-600`.

---

## 11. Accessibility NEVER Rules

### Forbidden Color Combinations

| NEVER | Why | Use Instead |
|-------|-----|-------------|
| `text-coral-600` on `bg-white` for body text | 3.8:1 — fails AA | `text-coral-700` (5.0:1) |
| `text-white` on `bg-coral-600` for text < 18px | 3.8:1 — AA-large only | `text-white` on `bg-coral-700` (5.0:1) |
| `text-navy-300` on white/cream | Too low contrast | `text-muted-navy` minimum (4.1:1) |
| Arbitrary hex colors `text-[#xyz]` | Off-palette | Use design system tokens only |
| Tailwind defaults (`blue-500`, `gray-200`, `green-600`) | Off-brand | Use navy-*, coral-*, or explicit neutral tokens |

### Required Contrast Minimums

- **Body text on light backgrounds:** minimum 4.5:1
- **Large text (18px+ / bold 14px+):** minimum 3.0:1
- **Interactive elements:** minimum 3.0:1 against background
- **Focus rings:** always `ring-navy-600/20` (light) or visually distinct on dark

### Safe Combinations Reference

| Text | Background | Ratio | OK For |
|------|-----------|-------|--------|
| `text-white` | `bg-navy-600` | 7.2:1 | Any text |
| `text-white` | `bg-navy-950` | 15.4:1 | Any text |
| `text-navy-950` | `bg-cream` | 13.5:1 | Any text |
| `text-navy-600` | `bg-white` | 7.2:1 | Any text |
| `text-coral-700` | `bg-white` | 5.0:1 | Any text |
| `text-coral-700` | `bg-coral-50` | 5.2:1 | Any text |
| `text-white` | `bg-coral-700` | 5.0:1 | Any text |
| `text-coral-500` | `bg-navy-950` | 4.9:1 | Any text |
| `text-muted-navy` | `bg-white` | 4.1:1 | Secondary text only |
| `text-dim` | `bg-white` | 5.5:1 | Any text |
| `text-ink` | `bg-white` | 14.8:1 | Any text |
| `text-ink` | `bg-cream` | 13.0:1 | Any text |
| `text-dim` | `bg-cream` | 4.8:1 | Any text |
| `text-navy-800` | `bg-navy-50` | 8.3:1 | Any text |
| `text-navy-700` | `bg-navy-100` | 5.8:1 | Any text |

---

## 12. General Rules

1. **Use `cn()` from `@/lib/utils`** for all conditional class merging.
2. **Use shadcn/ui components** — never build raw HTML for buttons, inputs, cards, badges, etc.
3. **Use Lucide React icons** — `size-4` inline, `size-5` in buttons. Color: `text-navy-600` default, `text-muted-navy` inactive.
4. **Currency formatting:** always use `formatNOK()` from `@/lib/utils`.
5. **Animations:** use `RevealOnScroll` and `StaggerChildren`/`StaggerChild` from `@/components/animations/`.
6. **No inline styles.** All styling through Tailwind classes.
7. **No new color definitions.** If a design requires a color not in this system, flag it for approval.
8. **Explicit tokens only.** Never use semantic tokens (`text-foreground`, `text-muted-foreground`, `text-primary`, `bg-primary`, `bg-background`, `bg-muted`, `border-border`, `border-muted`) in new code. Use the explicit equivalents from the Migration Map in Section 2.
