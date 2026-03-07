import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FoundingBanner() {
  return (
    <div className="relative overflow-hidden rounded-[14px] bg-navy-950 p-8 md:p-12">
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-80 h-80 bg-coral-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-navy-800/30 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-4">
            <Crown className="size-4 text-coral-400" />
            <span className="text-sm text-navy-300 font-medium">
              Begrenset tilbud
            </span>
          </div>
          <h3 className="font-heading text-2xl md:text-3xl font-bold text-white mb-3">
            Bli grunnlegger — Gratis Premium i 12 måneder
          </h3>
          <p className="text-navy-400 max-w-lg">
            Vi inviterer de første 50 bedriftene til å bli grunnleggere. Få full
            Premium-tilgang helt gratis det første året, pluss varige fordeler.
          </p>
        </div>
        <Button
          variant="cta"
          size="lg"
          asChild
          className="shrink-0"
        >
          <Link href="/grunnlegger" className="inline-flex items-center gap-2">
            Bli grunnlegger
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
