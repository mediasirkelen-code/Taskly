# UI Polish Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform Taskly's UI from template-like to grade A Nordic minimal — Inter font, Major Third type scale, warm color system, refined spacing across all pages.

**Architecture:** CSS-first approach — update globals.css variables and font loading first, then propagate through shared components (button, input), then page-by-page. Each task is a single file change with a commit.

**Tech Stack:** Next.js 16, Tailwind CSS v4, shadcn/ui, Inter font via next/font/google

---

### Task 1: Switch font from Geist to Inter

**Files:**
- Modify: `src/app/layout.tsx`

**Step 1: Replace Geist imports with Inter**

Replace the entire file contents. Change:
- Import `Inter` from `next/font/google` instead of `Geist, Geist_Mono`
- Configure Inter with weights `[400, 500, 600, 700]` and `latin` subset
- Set CSS variable `--font-inter`
- Update body className to use the Inter variable

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Taskly — Finn håndverker eller legg ut jobb",
  description:
    "Norges markedsplass for håndverkstjenester. Legg ut en jobb og motta anbud fra kvalifiserte håndverkere.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="no">
      <body className={`${inter.variable} antialiased`}>
        <Header />
        <main className="min-h-[calc(100vh-64px)]">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
```

**Step 2: Verify the app still renders**

Run: `npm run dev` and open in browser — fonts should change from Geist to Inter.

**Step 3: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat: switch font from Geist to Inter"
```

---

### Task 2: Update globals.css — colors, font variable, remove font-size 150%

**Files:**
- Modify: `src/app/globals.css`

**Step 1: Update the @theme inline block**

Replace `--font-sans: var(--font-geist-sans)` with `--font-sans: var(--font-inter)`.
Remove `--font-mono: var(--font-geist-mono)`.
Add new custom color tokens for warm-white, stone, and green shades.

The full `@theme inline` block should become:

```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-inter);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --color-brand-green: var(--brand-green);
  --color-brand-green-light: var(--brand-green-light);
  --color-brand-green-bg: var(--brand-green-bg);
  --color-warm-white: #FAFAF8;
  --color-stone-100: #F5F0EB;
  --color-stone-200: #E7E0D8;
  --color-green-950: #0A3D10;
  --color-green-900: #144D1A;
  --color-green-600: #22862E;
  --color-green-100: #DCFCE7;
  --color-green-50: #F0FDF4;
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --radius-2xl: calc(var(--radius) + 8px);
  --radius-3xl: calc(var(--radius) + 12px);
  --radius-4xl: calc(var(--radius) + 16px);
}
```

**Step 2: Update :root CSS variables**

Replace the `:root` block with updated warm colors:

```css
:root {
  --radius: 0.625rem;
  --background: #ffffff;
  --foreground: #1A1A1A;
  --card: #ffffff;
  --card-foreground: #1A1A1A;
  --popover: #ffffff;
  --popover-foreground: #1A1A1A;
  --primary: #1B6B24;
  --primary-foreground: #ffffff;
  --secondary: #F9FAFB;
  --secondary-foreground: #1A1A1A;
  --muted: #F3F4F6;
  --muted-foreground: #6B7280;
  --accent: #F0FDF4;
  --accent-foreground: #1B6B24;
  --destructive: #dc2626;
  --border: #D1D5DB;
  --input: #D1D5DB;
  --ring: #1B6B24;
  --brand-green: #1B6B24;
  --brand-green-light: #F0FDF4;
  --brand-green-bg: #FAFAF8;
  --chart-1: #1B6B24;
  --chart-2: #3fa640;
  --chart-3: #77d161;
  --chart-4: #237328;
  --chart-5: #a3e635;
  --sidebar: #fafafa;
  --sidebar-foreground: #1A1A1A;
  --sidebar-primary: #1B6B24;
  --sidebar-primary-foreground: #ffffff;
  --sidebar-accent: #F0FDF4;
  --sidebar-accent-foreground: #1B6B24;
  --sidebar-border: #D1D5DB;
  --sidebar-ring: #1B6B24;
}
```

Key changes:
- `--background`: `#f0f2f5` → `#ffffff` (clean white base)
- `--foreground`: `#171717` → `#1A1A1A` (warm near-black)
- `--card`: `#fffdf7` → `#ffffff` (neutral white)
- `--secondary`: `#f5f5f5` → `#F9FAFB` (warm light gray)
- `--muted`: `#f5f5f5` → `#F3F4F6`
- `--muted-foreground`: `#737373` → `#6B7280` (warm medium gray)
- `--border`: `#e5e5e5` → `#D1D5DB` (warmer border)
- `--brand-green-bg`: `#f7fdf8` → `#FAFAF8` (warm white for "how it works" section)

**Step 3: Remove the font-size: 150% rule**

In the `@layer base` block, remove the `html { font-size: 150%; }` rule. The block becomes:

```css
@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

**Step 4: Verify the app renders with updated colors and normal font size**

Run: `npm run dev` — page should look smaller (correct, since 150% inflation is gone) with warmer color tones.

**Step 5: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: update color system to warm neutrals, remove 150% font-size"
```

---

### Task 3: Update Button component

**Files:**
- Modify: `src/components/ui/button.tsx`

**Step 1: Update button variants and sizes**

Changes to make in the `buttonVariants` cva call:
1. Base classes: change `rounded-md` to `rounded-lg`
2. Default variant: change `hover:bg-primary/90` to `hover:bg-[#22862E]` (explicit hover color)
3. Default size: change `h-9 px-4 py-2` to `h-10 px-5 py-2`
4. sm size: change `h-8` to `h-9`
5. lg size: change `h-10` to `h-11`

The full cva becomes:

```typescript
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[#22862E]",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2 has-[>svg]:px-4",
        xs: "h-7 gap-1 rounded-md px-2.5 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 rounded-md px-4 has-[>svg]:px-3",
        lg: "h-11 rounded-lg px-7 has-[>svg]:px-5",
        icon: "size-10",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
```

**Step 2: Verify buttons render correctly**

Run: `npm run dev` — check login/register pages for button sizing.

**Step 3: Commit**

```bash
git add src/components/ui/button.tsx
git commit -m "feat: update button sizes and hover colors"
```

---

### Task 4: Update Input component

**Files:**
- Modify: `src/components/ui/input.tsx`

**Step 1: Update input styling**

Change the className in the Input component:
- `h-9` → `h-11` (44px height)
- `rounded-md` → `rounded-lg`
- Keep everything else

The updated className string:

```typescript
"h-11 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
```

Only two changes: `h-9` → `h-11` and `rounded-md` → `rounded-lg`.

**Step 2: Verify inputs on login page**

Run: `npm run dev` — check login/register forms for input sizing.

**Step 3: Commit**

```bash
git add src/components/ui/input.tsx
git commit -m "feat: update input height to 44px and rounded-lg"
```

---

### Task 5: Update Header

**Files:**
- Modify: `src/components/header.tsx`

**Step 1: Update header styling**

Make these changes:
1. Line 30: Change `bg-[#ffffff]` to `bg-white/95 backdrop-blur-sm` for the subtle blur effect on scroll
2. Line 85: On the "Registrer deg" button, change `px-5` to `px-6` for more padding

```tsx
// Line 30 — header element
<header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-sm">

// Line 85 — register button
<Link
  href="/registrer"
  className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-[#22862E] transition-colors"
>
  Registrer deg
</Link>
```

Also on line 85: change `hover:bg-primary/90` to `hover:bg-[#22862E]` for explicit hover color.

**Step 2: Verify header looks correct**

Run: `npm run dev` — check header blur and button padding.

**Step 3: Commit**

```bash
git add src/components/header.tsx
git commit -m "feat: update header with backdrop blur and button padding"
```

---

### Task 6: Update Footer

**Files:**
- Modify: `src/components/footer.tsx`

**Step 1: Update footer styling**

Make these changes:
1. Line 6: Change `bg-[#ffffff]` to `bg-white`
2. Lines 27, 57, 85: Column headings — already `text-sm font-semibold`, this is correct
3. Lines 30, 59, 88: Change `space-y-3` to `space-y-3` (already correct) — but change the link text from `text-sm` to `text-[13px]` for the slightly larger sm size
4. Line 108: Copyright line — keep as-is

Actually, looking more closely, the footer link sizes are already `text-sm` which in Tailwind v4 is 14px. The design says 13px. Let's keep `text-sm` — the difference is negligible and it matches the nav links. The footer is already well-structured.

The only real change: line 6 `bg-[#ffffff]` to `bg-white`, and line 7 `py-12` to `py-16` for more generous vertical spacing.

```tsx
// Line 6
<footer className="border-t border-border bg-white">
  <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
```

**Step 2: Commit**

```bash
git add src/components/footer.tsx
git commit -m "feat: update footer background and spacing"
```

---

### Task 7: Rebuild Landing Page — Hero Section

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: Replace the hero section**

Replace lines 53-98 (the entire hero section) with a centered single-column hero:

```tsx
{/* Hero Section */}
<section className="py-20 sm:py-28 lg:py-32">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-3xl text-center">
      <h1 className="text-[2.5rem] font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.0625rem] leading-[1.1]">
        Finn den rette håndverkeren
      </h1>
      <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
        Beskriv jobben, motta tilbud fra kvalifiserte håndverkere i ditt
        område, og velg den beste.
      </p>

      {/* Search bar */}
      <div className="mt-10 mx-auto flex max-w-2xl items-center">
        <input
          type="text"
          placeholder="Hva trenger du hjelp med?"
          className="h-14 flex-1 rounded-l-lg border border-r-0 border-border bg-white px-5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <input
          type="text"
          placeholder="Hvor?"
          className="h-14 w-36 border border-r-0 border-border bg-white px-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <Link
          href="/opprett-jobb"
          className="inline-flex h-14 items-center justify-center rounded-r-lg bg-primary px-8 text-sm font-semibold text-primary-foreground hover:bg-[#22862E] transition-colors whitespace-nowrap"
        >
          Søk
        </Link>
      </div>
    </div>
  </div>
</section>
```

Key changes:
- Removed the background image / gradient box on the right
- Centered layout with `text-center` and `max-w-3xl`
- Title uses proper scale sizes with tight line-height `leading-[1.1]`
- Explicit hover color on button
- Search bar constrained with `max-w-2xl`

**Step 2: Remove the `Image` import if no longer used for hero**

Check: the hero no longer uses `Image` for the background. But category cards still use `Image`, so keep the import.

**Step 3: Verify hero section**

Run: `npm run dev` — hero should be centered, clean typography, no floating box.

**Step 4: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: rebuild hero section as centered single-column layout"
```

---

### Task 8: Update Landing Page — Categories Section

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: Update the categories section (lines 100-131)**

Replace the categories section with refined cards:

```tsx
{/* Categories Section */}
<section className="py-16 sm:py-20">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <h2 className="text-2xl font-bold text-foreground sm:text-[1.9375rem] tracking-tight">
      Utforsk våre tjenester
    </h2>
    <p className="mt-2 text-muted-foreground">
      Finn den rette fagpersonen for ditt prosjekt
    </p>

    <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:gap-5">
      {categories.map((category) => (
        <Link
          key={category.name}
          href={category.href}
          className="group flex items-center gap-4 rounded-xl border border-border bg-white p-4 transition-all duration-200 hover:border-[#22862E]/30 hover:shadow-md lg:p-5"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-green-50">
            <Image
              src={category.icon}
              alt={category.name}
              width={40}
              height={40}
              className="h-10 w-10"
            />
          </div>
          <span className="text-[1rem] font-medium text-foreground group-hover:text-primary transition-colors">
            {category.name}
          </span>
        </Link>
      ))}
    </div>
  </div>
</section>
```

Key changes:
- Removed `border-t border-border` top border (sections no longer have borders between them)
- Icon wrapped in `bg-green-50 rounded-lg` container (56x56px)
- Icon size reduced from 72px to 40px inside the container
- Card background `bg-white` instead of `bg-card`
- Hover uses explicit green color
- Card text at `text-[1rem]` (16px base) with `font-medium`

**Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: refine category cards with icon containers and warm styling"
```

---

### Task 9: Update Landing Page — How It Works Section

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: Update the "Slik fungerer det" section (lines 133-162)**

Replace with warm-white background and refined step design:

```tsx
{/* How It Works Section */}
<section
  id="slik-fungerer-det"
  className="bg-warm-white py-16 sm:py-20"
>
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <h2 className="text-2xl font-bold text-foreground sm:text-[1.9375rem] tracking-tight">
      Slik fungerer det
    </h2>
    <p className="mt-2 text-muted-foreground">
      Tre enkle steg for å finne riktig håndverker
    </p>

    <div className="mt-12 grid gap-8 sm:grid-cols-3">
      {steps.map((step) => (
        <div key={step.number} className="text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
            {step.number}
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            {step.title}
          </h3>
          <p className="mt-2 text-base text-muted-foreground leading-relaxed">
            {step.description}
          </p>
        </div>
      ))}
    </div>
  </div>
</section>
```

Key changes:
- Background `bg-brand-green-bg` → `bg-warm-white` (#FAFAF8)
- Removed `border-t border-border`
- Step circle: `h-14 w-14 text-xl` → `h-12 w-12 text-lg` (slightly smaller)
- Step description: `text-sm` → `text-base` for better readability
- More margin below step circle: `mb-4` → `mb-5`

**Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: update how-it-works section with warm-white background"
```

---

### Task 10: Update Landing Page — Testimonials Section

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: Update the testimonials section (lines 164-200)**

Replace with stone-100 background, refined typography:

```tsx
{/* Testimonials Section */}
<section className="bg-stone-100 py-16 sm:py-20">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <h2 className="text-2xl font-bold text-foreground sm:text-[1.9375rem] tracking-tight">
      Hva våre brukere sier
    </h2>

    <div className="mt-10 grid gap-6 sm:grid-cols-2">
      {testimonials.map((testimonial) => (
        <div
          key={testimonial.name}
          className="rounded-xl border border-stone-200 bg-white p-6 lg:p-8"
        >
          <p className="text-lg text-foreground leading-relaxed">
            &ldquo;{testimonial.quote}&rdquo;
          </p>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-sm font-semibold text-primary">
              {testimonial.name.charAt(0)}
            </div>
            <div>
              <p className="text-base font-medium text-foreground">
                {testimonial.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {testimonial.location}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>
```

Key changes:
- Section background: white → `bg-stone-100` (#F5F0EB)
- Removed `border-t border-border`
- Removed `italic` from heading
- Removed `font-serif` decorative quote mark — quotes integrated into text with `&ldquo;...&rdquo;`
- Quote text: default size → `text-lg` for readability
- Removed italic from quote text
- Card background: `bg-card` → `bg-white`
- Card border: `border-border` → `border-stone-200`
- Avatar background: `bg-primary/10` → `bg-green-50`
- User name: `text-sm` → `text-base`
- Gap between cards: `gap-8` → `gap-6`

**Step 2: Verify the full landing page flow**

Run: `npm run dev` — the page should flow: white hero → white categories → warm-white how-it-works → stone testimonials → white footer.

**Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: update testimonials with stone background, remove serif/italic"
```

---

### Task 11: Update Category Page (Tjenester)

**Files:**
- Modify: `src/app/tjenester/page.tsx`

**Step 1: Update page header typography**

Line 59: Change `text-3xl font-bold` to `text-[1.9375rem] font-bold tracking-tight`:

```tsx
<h1 className="text-[1.9375rem] font-bold text-foreground sm:text-[2.4375rem] tracking-tight">
  Alle kategorier
</h1>
```

**Step 2: Update search bar button hover**

Line 85: Change `hover:bg-primary/90` to `hover:bg-[#22862E]`:

```tsx
<button className="h-11 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-[#22862E] transition-colors">
  Søk
</button>
```

**Step 3: Update group headings — remove italic**

Line 94: Change `text-lg font-semibold text-primary italic` to `text-xl font-semibold text-foreground`:

```tsx
<h2 className="text-xl font-semibold text-foreground mb-4">
  {group.title}
</h2>
```

**Step 4: Update category cards**

Lines 99-114: Wrap icon in green container, update card styles:

```tsx
<Link
  key={item.slug}
  href={`/opprett-jobb?kategori=${item.slug}`}
  className="group flex items-center gap-4 rounded-xl border border-border bg-white px-4 py-4 transition-all duration-200 hover:border-[#22862E]/30 hover:shadow-md"
>
  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-green-50">
    <Image
      src={item.icon}
      alt={item.name}
      width={32}
      height={32}
      className="h-8 w-8"
    />
  </div>
  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
    {item.name}
  </span>
</Link>
```

Key changes:
- Card: `rounded-lg` → `rounded-xl`, `py-3` → `py-4`
- Icon wrapped in `bg-green-50 rounded-lg` container
- Icon size: `h-14 w-14` → `h-8 w-8` inside `h-12 w-12` container
- Hover: explicit green color
- Background: `bg-card` → `bg-white`
- Gap: `gap-3` → `gap-4`

**Step 5: Remove bottom border between groups**

Line 117: Remove `<div className="mt-4 border-b border-border" />` entirely — sections don't need explicit dividers.

**Step 6: Verify category page**

Run: `npm run dev` — navigate to /tjenester.

**Step 7: Commit**

```bash
git add src/app/tjenester/page.tsx
git commit -m "feat: refine category page headings, cards, and remove italic"
```

---

### Task 12: Update Job Creation Page

**Files:**
- Modify: `src/app/opprett-jobb/page.tsx`

**Step 1: Update page title**

Line 44: Match the type scale:

```tsx
<h1 className="text-[1.9375rem] font-bold text-foreground sm:text-[2.4375rem] tracking-tight">
  Legg ut en jobb
</h1>
```

**Step 2: Update category cards — smaller icons, 4 columns on desktop**

Line 86: Change grid from `grid-cols-2 gap-4 sm:grid-cols-3` to `grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4`:

```tsx
<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
```

Lines 93-115: Update card styling — smaller icons, less padding:

```tsx
<button
  key={category.slug}
  onClick={() => setSelectedCategory(category.slug)}
  className={`group flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all duration-200 ${
    isSelected
      ? "border-primary bg-green-50 shadow-sm"
      : "border-border bg-white hover:border-[#22862E]/30 hover:shadow-sm"
  }`}
>
  <Image
    src={category.icon}
    alt={category.name}
    width={64}
    height={64}
    className="h-16 w-16"
  />
  <span
    className={`text-sm font-medium ${
      isSelected
        ? "text-primary"
        : "text-foreground group-hover:text-primary"
    } transition-colors`}
  >
    {category.name}
  </span>
</button>
```

Key changes:
- `gap-3` → `gap-2` between icon and label
- `p-5` → `p-4` padding
- Icon: `h-24 w-24` → `h-16 w-16` (96px → 64px)
- Selected state: `bg-brand-green-light` → `bg-green-50`
- Unselected: `bg-card` → `bg-white`
- Hover: explicit green color

**Step 3: Update continue button**

Line 122-127: Use explicit hover color:

```tsx
<button
  disabled={!selectedCategory}
  className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-8 text-sm font-semibold text-primary-foreground hover:bg-[#22862E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
>
  Gå videre
</button>
```

**Step 4: Update tips sidebar**

Lines 132-149: Change background to stone-100:

```tsx
<div className="hidden lg:block">
  <div className="rounded-xl border border-stone-200 bg-stone-100 overflow-hidden">
    <div className="bg-primary px-5 py-3">
      <h3 className="text-sm font-semibold text-primary-foreground">
        Tips til oppdraget
      </h3>
    </div>
    <div className="p-5 space-y-4">
      {tips.map((tip) => (
        <div key={tip} className="flex gap-3">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            {tip}
          </p>
        </div>
      ))}
    </div>
  </div>
</div>
```

Key changes:
- Outer div: `border-border` → `border-stone-200`
- Background: default → `bg-stone-100`

**Step 5: Verify job creation page**

Run: `npm run dev` — navigate to /opprett-jobb.

**Step 6: Commit**

```bash
git add src/app/opprett-jobb/page.tsx
git commit -m "feat: refine job creation page cards, grid, and tips sidebar"
```

---

### Task 13: Update Auth Layout

**Files:**
- Modify: `src/app/(auth)/layout.tsx`

**Step 1: Refine auth layout spacing**

Update the left panel typography and right panel spacing:

```tsx
import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 bg-primary items-center justify-center p-16">
        <div className="text-center">
          <Image
            src="/logo/taskly-checkmark-mono-light.svg"
            alt="Taskly"
            width={120}
            height={120}
            className="mx-auto mb-8"
          />
          <h1 className="text-[1.9375rem] font-bold text-primary-foreground mb-4 tracking-tight">
            Finn riktig håndverker
          </h1>
          <p className="text-primary-foreground/80 text-lg max-w-md leading-relaxed">
            Legg ut en jobb og motta anbud fra kvalifiserte håndverkere i ditt
            nærområde.
          </p>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <Image
              src="/logo/taskly-checkmark-color.svg"
              alt="Taskly"
              width={32}
              height={32}
            />
            <span className="text-xl font-bold">Taskly</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
```

Changes:
- Left panel: `p-12` → `p-16`
- Heading: `text-3xl` → `text-[1.9375rem]` + `tracking-tight`
- Added `leading-relaxed` to description
- Right panel: `p-6` → `p-8`

**Step 2: Commit**

```bash
git add "src/app/(auth)/layout.tsx"
git commit -m "feat: refine auth layout spacing and typography"
```

---

### Task 14: Update Login Page

**Files:**
- Modify: `src/app/(auth)/logg-inn/page.tsx`

**Step 1: Update heading and spacing**

Line 36: Update heading to match type scale:

```tsx
<h2 className="text-[1.9375rem] font-bold tracking-tight mb-2">Logg inn</h2>
```

Line 37-39: Already uses `text-muted-foreground mb-6` — this is fine.

Line 85: The Button component already got updated in Task 3. The `w-full` class will work with the new sizing.

No other changes needed — the Button and Input components were updated globally.

**Step 2: Commit**

```bash
git add "src/app/(auth)/logg-inn/page.tsx"
git commit -m "feat: update login page heading typography"
```

---

### Task 15: Update Register Page

**Files:**
- Modify: `src/app/(auth)/registrer/page.tsx`

**Step 1: Update heading**

Line 39: Update heading to match type scale:

```tsx
<h2 className="text-[1.9375rem] font-bold tracking-tight mb-2">Opprett konto</h2>
```

**Step 2: Update role selection cards**

Lines 59-83: Update border radius and spacing:

```tsx
<div className="grid grid-cols-2 gap-4">
  <button
    onClick={() => setRole("consumer")}
    className="flex flex-col items-center gap-3 p-6 border-2 rounded-xl hover:border-primary hover:bg-green-50 transition-colors"
  >
    <User className="h-8 w-8" />
    <div className="text-center">
      <p className="font-medium">Forbruker</p>
      <p className="text-xs text-muted-foreground mt-1">
        Jeg trenger en håndverker
      </p>
    </div>
  </button>
  <button
    onClick={() => setRole("business")}
    className="flex flex-col items-center gap-3 p-6 border-2 rounded-xl hover:border-primary hover:bg-green-50 transition-colors"
  >
    <Building2 className="h-8 w-8" />
    <div className="text-center">
      <p className="font-medium">Bedrift</p>
      <p className="text-xs text-muted-foreground mt-1">
        Jeg tilbyr håndverkstjenester
      </p>
    </div>
  </button>
</div>
```

Changes:
- `rounded-lg` → `rounded-xl`
- `hover:bg-primary/5` → `hover:bg-green-50`

**Step 3: Commit**

```bash
git add "src/app/(auth)/registrer/page.tsx"
git commit -m "feat: update register page typography and card styles"
```

---

### Task 16: Final visual verification

**Step 1: Run the dev server and check all pages**

Run: `npm run dev`

Check each page in order:
1. Landing page (`/`) — hero centered, categories refined, warm section backgrounds
2. Categories (`/tjenester`) — no italic headings, icon containers, clean cards
3. Job creation (`/opprett-jobb`) — 4-col grid, smaller icons, stone sidebar
4. Login (`/logg-inn`) — proper heading size, taller inputs/buttons
5. Register (`/registrer`) — proper heading size, rounded cards

**Step 2: Take screenshots for comparison**

Save screenshots to `screenshots/` directory for before/after comparison.

**Step 3: Commit any final adjustments**

If any tweaks are needed after visual review, commit them:

```bash
git add -A
git commit -m "feat: final visual polish adjustments"
```
