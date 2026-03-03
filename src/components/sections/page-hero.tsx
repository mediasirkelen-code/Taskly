import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

interface PageHeroProps {
  title: string;
  highlight?: string;
  description: string;
  ctaText?: string;
  ctaHref?: string;
  children?: React.ReactNode;
}

export function PageHero({
  title,
  highlight,
  description,
  ctaText,
  ctaHref,
  children,
}: PageHeroProps) {
  return (
    <section className="bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealOnScroll className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {title}{" "}
            {highlight && <span className="text-primary">{highlight}</span>}
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">{description}</p>
          {ctaText && ctaHref && (
            <div className="mt-8">
              <Button variant="cta" size="xl" asChild>
                <Link href={ctaHref}>{ctaText}</Link>
              </Button>
            </div>
          )}
          {children}
        </RevealOnScroll>
      </div>
    </section>
  );
}
