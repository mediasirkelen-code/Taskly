import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

interface CTASectionProps {
  title: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  variant?: "light" | "dark";
}

export function CTASection({
  title,
  description,
  ctaText,
  ctaHref,
  variant = "light",
}: CTASectionProps) {
  const isDark = variant === "dark";

  return (
    <section className={isDark ? "bg-navy-950 text-white" : "bg-cream"}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealOnScroll className="mx-auto max-w-2xl text-center">
          <h2
            className={`text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-ink"}`}
          >
            {title}
          </h2>
          <p
            className={`mt-4 text-lg ${isDark ? "text-navy-200" : "text-dim"}`}
          >
            {description}
          </p>
          <div className="mt-8">
            <Button variant="cta" size="xl" asChild>
              <Link href={ctaHref}>{ctaText}</Link>
            </Button>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
