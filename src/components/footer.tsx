import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-white">
      {/* Business CTA strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-base font-medium text-white/90">
            Er du fagperson? Registrer bedriften din og motta nye oppdrag.
          </p>
          <Button variant="cta" asChild>
            <Link href="/registrer-bedrift">Registrer bedrift</Link>
          </Button>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <Image
                src="/logo/taskly-logo-horizontal-white.svg"
                alt="Taskly"
                width={100}
                height={28}
              />
            </Link>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              Norges markedsplass for håndverkstjenester. Vi kobler deg med
              kvalifiserte fagfolk.
            </p>
          </div>

          {/* Tjenester */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              Tjenester
            </h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <Link href="/tjenester/baderom" className="hover:text-white transition-colors">
                  Baderomsrenovering
                </Link>
              </li>
              <li>
                <Link href="/tjenester/maling" className="hover:text-white transition-colors">
                  Maling
                </Link>
              </li>
              <li>
                <Link href="/tjenester/elektriker" className="hover:text-white transition-colors">
                  Elektriker
                </Link>
              </li>
              <li>
                <Link href="/tjenester/snekker" className="hover:text-white transition-colors">
                  Snekker
                </Link>
              </li>
            </ul>
          </div>

          {/* For forbrukere */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              For forbrukere
            </h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <Link href="/opprett-jobb" className="hover:text-white transition-colors">
                  Legg ut jobb
                </Link>
              </li>
              <li>
                <Link href="/slik-fungerer-det" className="hover:text-white transition-colors">
                  Slik fungerer det
                </Link>
              </li>
              <li>
                <Link href="/finn-handverker" className="hover:text-white transition-colors">
                  Finn håndverker
                </Link>
              </li>
            </ul>
          </div>

          {/* For bedrifter */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              For bedrifter
            </h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <Link href="/registrer-bedrift" className="hover:text-white transition-colors">
                  Registrer bedrift
                </Link>
              </li>
              <li>
                <Link href="/finn-oppdrag" className="hover:text-white transition-colors">
                  Finn oppdrag
                </Link>
              </li>
              <li>
                <Link href="/priser" className="hover:text-white transition-colors">
                  Priser
                </Link>
              </li>
              <li>
                <Link href="/grunnlegger" className="hover:text-white transition-colors">
                  Bli grunnlegger
                </Link>
              </li>
              <li>
                <Link href="/for-bedrifter" className="hover:text-white transition-colors">
                  Om Taskly for bedrifter
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontakt */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              Kontakt
            </h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <Link href="/kontakt" className="hover:text-white transition-colors">
                  Kontakt oss
                </Link>
              </li>
              <li>
                <Link href="/om-oss" className="hover:text-white transition-colors">
                  Om oss
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 border-t border-white/10 pt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <p className="text-sm text-white/40">
            &copy; {new Date().getFullYear()} Taskly. Alle rettigheter reservert.
          </p>
          <div className="flex gap-6 text-sm text-white/40">
            <Link href="/personvern" className="hover:text-white/60 transition-colors">
              Personvern
            </Link>
            <Link href="/vilkar" className="hover:text-white/60 transition-colors">
              Vilkår
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
