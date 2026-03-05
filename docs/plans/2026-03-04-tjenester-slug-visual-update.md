# Tjenester/[slug] Visual Update

**Date:** 2026-03-04
**Status:** Approved

## Goal

Update the `/tjenester/[slug]` category detail page to use the split-top-bar card pattern from the design system, fix all `rounded-xl` violations, remove illustrations/icons, and apply correct alternating section backgrounds.

## Changes

### Removed
- Stats bar section (entire section deleted)
- Hero illustration (Image component)
- CategoryIcon from related categories

### Section Layout (top to bottom)

1. **Hero** — `bg-navy-950`, full-width centered text, category name in `coral-400`, CTA button
2. **How it works** — `bg-cream`, 3 step cards each with split top bar (3:1 navy/coral), `rounded-[14px]`
3. **Benefits** — `bg-white`, 2x2 grid with split top bar cards, `rounded-[14px]`, icon boxes all `bg-navy-50`
4. **Testimonials** — `bg-cream`, 3-col grid with split top bar cards, `rounded-[14px]`, `bg-white`
5. **FAQ** — `bg-navy-50`, details elements with split top bar, `rounded-[14px]`
6. **Dark CTA** — `bg-navy-950`, keep as-is
7. **Related categories** — `bg-cream`, split top bar cards, no CategoryIcon

### Card Pattern (all cards)

```html
<div class="overflow-hidden rounded-[14px] border bg-white shadow-sm">
  <div class="flex h-1">
    <div class="flex-[3] bg-navy-600"></div>
    <div class="flex-1 bg-coral-500"></div>
  </div>
  <!-- content -->
</div>
```

### Hover (interactive cards only)

```
hover:border-coral-600 hover:shadow-md hover:shadow-coral-600/10
```
