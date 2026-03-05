# Taskly Illustration System Design

**Date:** 2026-03-04
**Status:** Approved

## Style Specification

- **Technique:** Clean line art, matching existing category icons exactly
- **Colors:** Navy #1B2E4A (strokes/fills) + Light blue #D6E6F7 (background blobs) + White #FDFDFD
- **Stroke:** ~1.5px consistent weight, rounded caps/joins
- **Accents:** Sparkle/star decorative elements
- **Content:** Objects and scenes only — NO people/human figures
- **Background:** Soft circular light-blue blob behind main subject, white canvas
- **Feel:** Friendly, minimal, warm, professional

## Generation Pipeline

1. OpenAI gpt-image-1 API generates 1024x1024 PNG
2. vtracer traces PNG to SVG
3. Both formats saved to `public/illustrations/`

## Reference Prompt Template

```
Match this exact style: dark navy blue (#1B2E4A) clean line art icon on pure white background
with a soft light blue (#D6E6F7) circular blob behind the subject. Consistent ~1.5px stroke
weight, rounded line caps. Small sparkle/star accents scattered around. No people, no text,
no gradients. Simple, friendly, minimal illustration of [SUBJECT]. White background, centered
composition.
```

## Illustration Inventory (20 total)

### Homepage (6)

| # | Filename | Subject Description |
|---|----------|-------------------|
| 1 | `hero-tools` | Large composition: hammer, paintbrush, wrench, saw, measuring tape arranged in a circular/mandala pattern with sparkle accents |
| 2 | `blog-renovering` | Bathroom scene: bathtub with tiles and shower head, freshly renovated feel with sparkles |
| 3 | `blog-velg-handverker` | Shield/badge with large checkmark, stars around it, clipboard with verified stamp |
| 4 | `blog-trender` | House silhouette with upward trending arrow/chart, sparkles indicating growth |
| 5 | `business-growth` | Briefcase with chart going up, coins/bills, professional growth theme |
| 6 | `trust-shield` | Large shield with checkmark, surrounded by document icon, star, and lock |

### Auth Pages (3)

| # | Filename | Subject Description |
|---|----------|-------------------|
| 7 | `auth-login` | Key turning in a lock/doorway, welcoming feel with sparkles |
| 8 | `auth-register` | Clipboard with pen writing, sparkle accents, signing up feel |
| 9 | `auth-forgot` | Envelope with key peeking out, recovery/reset theme |

### Key Inner Pages (5)

| # | Filename | Subject Description |
|---|----------|-------------------|
| 10 | `opprett-jobb` | Clipboard with checklist items, pencil, room outline being sketched |
| 11 | `tjenester-hero` | Grid/arrangement of tool silhouettes: wrench, brush, hammer, lightbulb, saw |
| 12 | `priser-hero` | Price tags with stars, coins, value/deal badges |
| 13 | `grunnlegger-hero` | Seedling/plant growing from foundation stone, star badge above |
| 14 | `bedrift-hero` | Storefront/workshop building with tools visible in the window display |

### Empty States & Errors (6)

| # | Filename | Subject Description |
|---|----------|-------------------|
| 15 | `empty-jobs` | Empty clipboard with dotted outline where content would be, sparkle waiting |
| 16 | `empty-bids` | Empty price tags, no numbers, waiting-for-offers feel |
| 17 | `empty-messages` | Chat bubble outline, empty/quiet, subtle sparkle |
| 18 | `empty-search` | Magnifying glass with question mark inside |
| 19 | `error-404` | Disconnected/broken tools, puzzle piece missing from a layout |
| 20 | `error-500` | Toolbox with wrench sticking out + warning triangle |

## File Structure

```
public/illustrations/
  hero-tools.png
  hero-tools.svg
  blog-renovering.png
  blog-renovering.svg
  blog-velg-handverker.png
  blog-velg-handverker.svg
  blog-trender.png
  blog-trender.svg
  business-growth.png
  business-growth.svg
  trust-shield.png
  trust-shield.svg
  auth-login.png
  auth-login.svg
  auth-register.png
  auth-register.svg
  auth-forgot.png
  auth-forgot.svg
  opprett-jobb.png
  opprett-jobb.svg
  tjenester-hero.png
  tjenester-hero.svg
  priser-hero.png
  priser-hero.svg
  grunnlegger-hero.png
  grunnlegger-hero.svg
  bedrift-hero.png
  bedrift-hero.svg
  empty-jobs.png
  empty-jobs.svg
  empty-bids.png
  empty-bids.svg
  empty-messages.png
  empty-messages.svg
  empty-search.png
  empty-search.svg
  error-404.png
  error-404.svg
  error-500.png
  error-500.svg
```

## Integration Points

After generation, illustrations need to be integrated into:

1. **page.tsx** — Update hero image, blog card images, potentially business CTA
2. **Auth layout** — Add illustrations to login/register/forgot-password split-screen
3. **Inner pages** — Add hero illustrations to /opprett-jobb, /tjenester, /priser, /grunnlegger, /bedrift
4. **Empty states** — Create reusable EmptyState component using illustrations
5. **Error pages** — Create/update 404 and 500 error pages
