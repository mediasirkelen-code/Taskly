"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";

export function MobileNav({
  isLoggedIn,
  forBedrifterHref = "/for-bedrifter",
}: {
  isLoggedIn: boolean;
  forBedrifterHref?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="size-5" />
          <span className="sr-only">Meny</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <SheetHeader>
          <SheetTitle>Meny</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          <Link
            href="/tjenester"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Tjenester
          </Link>
          <Link
            href="/slik-fungerer-det"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Slik fungerer det
          </Link>
          <Link
            href="/priser"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Priser
          </Link>
          <Link
            href={forBedrifterHref}
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary transition-colors"
          >
            For bedrifter
          </Link>

          <div className="my-3 h-px bg-muted" />

          {!isLoggedIn && (
            <>
              <Link
                href="/logg-inn"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary transition-colors"
              >
                Logg inn
              </Link>
              <div className="mt-2 px-3">
                <Button variant="cta" className="w-full" asChild>
                  <Link href="/opprett-jobb" onClick={() => setOpen(false)}>
                    Legg ut jobb
                  </Link>
                </Button>
              </div>
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
