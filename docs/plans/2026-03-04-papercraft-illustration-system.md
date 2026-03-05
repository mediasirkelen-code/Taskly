# Taskly Paper-Craft Illustration System Design

**Date:** 2026-03-04
**Status:** Approved

## Style Definition

**Aesthetic:** Paper-cut / paper-craft — flat geometric shapes arranged to suggest layered, cut paper with subtle dimensional shadows between layers.

**Color palette (strict, 4 colors max per illustration):**
- **Blue-900** `#1E3A5F` — dark elements, outlines, shadows
- **Blue-700** `#2E6BB5` — primary objects, main shapes
- **White** `#FFFFFF` — highlights, secondary objects, house walls
- **Plum-600** `#C4577A` — sparse accents only (1-3 small elements per illustration)

**Rules:**
- No decorative filler (diamonds, dots, small leaves used only as spacing)
- Every object must be recognizable and purposeful
- Transparent background
- Paper-craft depth: shapes have subtle drop shadows suggesting they're cut from paper and layered
- Objects are geometric/simplified, not realistic
- 12-20 main objects per illustration depending on complexity
- Output: 1024x1024 PNG via gpt-image-1, then traced to SVG via vtracer

**Reference:** The hero-tools-mandala image — paper-cut mandala with house centered among tools, blue + white + plum palette with dimensional layering. Target: same aesthetic but with fewer filler shapes (no decorative diamonds, dots, leaf spacers).

## Illustration Inventory (24 total)

### Hero & Page Headers (6)

| # | File | Central Subject | Key Objects | Composition |
|---|------|----------------|-------------|-------------|
| 1 | `hero-tools-mandala` | House silhouette | Hammer, saw, wrench, paintbrush, paint roller, light bulb, tiles, bricks, pipes, screwdriver | Radial mandala |
| 2 | `tjenester-hero` | Toolbox (open) | Drill, tape measure, level, safety helmet, pliers, nails | Semi-circular above toolbox |
| 3 | `priser-hero` | Price tag / receipt | Coins, checkmark badges, star ratings, calculator, handshake | Horizontal spread |
| 4 | `grunnlegger-hero` | Trophy / medal | Handshake, seedling, clock, document, key, star | Centered symmetrical |
| 5 | `bedrift-hero` | Storefront / shop | Van, phone, checklist, tools, calendar, badge | Scene horizontal |
| 6 | `opprett-jobb` | Clipboard with pencil | Magnifying glass, chat bubble, checklist, camera, location pin | Organic scattered |

### Auth Pages (3)

| # | File | Central Subject | Key Objects | Composition |
|---|------|----------------|-------------|-------------|
| 7 | `auth-login` | Door (open/welcoming) | Key, lock, welcome mat, house | Vertical centered |
| 8 | `auth-register` | Person silhouette + document | Pen, ID badge, checkmark, envelope | Compact cluster |
| 9 | `auth-forgot` | Padlock with question mark | Key, envelope, phone, refresh arrow | Small focused |

### Blog / Content (5)

| # | File | Central Subject | Key Objects | Composition |
|---|------|----------------|-------------|-------------|
| 10 | `blog-renovering` | Bathtub | Tiles, faucet, mirror, towel rack, paint bucket | Bathroom vignette |
| 11 | `blog-velg-handverker` | Magnifying glass over profiles | Star ratings, checkmarks, tools, handshake | Horizontal search |
| 12 | `blog-trender` | Rising bar chart | Lightbulb, gear, house, upward arrow, plant | Diagonal upward |
| 13 | `business-growth` | Ascending staircase | Coins, graph, rocket, briefcase, target | Diagonal upward |
| 14 | `trust-shield` | Shield with checkmark | Lock, badge, handshake, star, certificate | Centered flanked |

### Empty States (4)

| # | File | Central Subject | Key Objects | Composition |
|---|------|----------------|-------------|-------------|
| 15 | `empty-jobs` | Empty clipboard | Dotted outline, pencil, plus sign | Minimal centered |
| 16 | `empty-bids` | Empty mailbox | Envelope outline, clock | Very simple 3-4 objects |
| 17 | `empty-messages` | Chat bubble (empty) | Dots, phone | Minimal centered |
| 18 | `empty-search` | Magnifying glass | Question mark, empty box | Minimal 3 objects |

### Error Pages (2)

| # | File | Central Subject | Key Objects | Composition |
|---|------|----------------|-------------|-------------|
| 19 | `error-404` | Broken compass / map | Question marks, road signs, detour arrow | Medium, slightly humorous |
| 20 | `error-500` | Wrench crossing hammer | Warning triangle, gears, lightning bolt | Centered X pattern |

### How It Works Steps (4)

| # | File | Subject | Complexity |
|---|------|---------|------------|
| S1 | `step-describe-job` | Clipboard with pen writing | ~5 objects |
| S2 | `step-receive-offers` | Mailbox overflowing with envelopes | ~5 objects |
| S3 | `step-compare-choose` | Balance scale with checkmarks | ~5 objects |
| S4 | `step-job-complete` | Thumbs up / celebration | ~5 objects |

## Pipeline

1. Generate PNG via gpt-image-1 (1024x1024, transparent background)
2. Trace to SVG via Python vtracer
3. Output both PNG and SVG to `public/illustrations/`
