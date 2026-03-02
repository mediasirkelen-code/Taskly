import Image from "next/image";
import Link from "next/link";
import { CheckCircle, Shield, Users } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 bg-primary items-center justify-center p-12">
        <div className="text-center max-w-md">
          <Image
            src="/logo/taskly-checkmark-mono-light.svg"
            alt="Taskly"
            width={120}
            height={120}
            className="mx-auto mb-8"
          />
          <h1 className="text-3xl font-bold text-primary-foreground mb-4">
            Finn riktig håndverker
          </h1>
          <p className="text-primary-foreground/80 text-lg mb-8">
            Legg ut en jobb og motta anbud fra kvalifiserte håndverkere i ditt
            nærområde.
          </p>

          {/* Trust badges */}
          <div className="space-y-4 text-left">
            {[
              { icon: CheckCircle, text: "Gratis å legge ut jobber" },
              { icon: Shield, text: "Verifiserte fagfolk" },
              { icon: Users, text: "Over 1 000 aktive håndverkere" },
            ].map((badge) => (
              <div key={badge.text} className="flex items-center gap-3 text-primary-foreground/80">
                <badge.icon className="size-5 shrink-0" />
                <span className="text-sm">{badge.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <Image
              src="/logo/taskly-checkmark-color.svg"
              alt="Taskly"
              width={32}
              height={32}
            />
            <span className="text-xl font-bold text-primary">Taskly</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
