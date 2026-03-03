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
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12">
        {/* Background image */}
        <Image
          src="/images/hero-craftsman.png"
          alt=""
          fill
          className="object-cover"
          priority
        />
        {/* Brand color overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/85 to-primary/90" />
        {/* Subtle radial glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-white/[0.04] blur-3xl" />

        <div className="relative max-w-md">
          {/* Logo */}
          <Image
            src="/logo/taskly-checkmark-mono-light.svg"
            alt="Taskly"
            width={64}
            height={64}
            className="mb-10 opacity-90"
          />

          {/* Headline */}
          <h1 className="text-4xl font-bold tracking-tight text-primary-foreground">
            Finn riktig h&aring;ndverker
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-primary-foreground/70">
            Legg ut en jobb og motta anbud fra kvalifiserte h&aring;ndverkere i
            ditt n&aelig;romr&aring;de.
          </p>

          {/* Trust badges */}
          <div className="mt-10 space-y-3">
            {[
              { icon: CheckCircle, text: "Gratis \u00e5 legge ut jobber" },
              { icon: Shield, text: "Verifiserte fagfolk" },
              { icon: Users, text: "Over 1 000 aktive h\u00e5ndverkere" },
            ].map((badge) => (
              <div
                key={badge.text}
                className="flex items-center gap-3 rounded-lg bg-white/[0.08] px-4 py-3"
              >
                <badge.icon className="h-5 w-5 shrink-0 text-primary-foreground/80" />
                <span className="text-sm font-medium text-primary-foreground/90">
                  {badge.text}
                </span>
              </div>
            ))}
          </div>

          {/* Social proof */}
          <div className="mt-10 flex items-center gap-3 border-t border-white/10 pt-8">
            <div className="flex -space-x-2">
              {[
                "bg-amber-400",
                "bg-sky-400",
                "bg-rose-400",
                "bg-emerald-400",
              ].map((color, i) => (
                <div
                  key={i}
                  className={`h-8 w-8 rounded-full border-2 border-primary ${color} flex items-center justify-center text-xs font-semibold text-white`}
                >
                  {["JK", "MS", "AL", "TS"][i]}
                </div>
              ))}
            </div>
            <p className="text-sm text-primary-foreground/60">
              <span className="font-semibold text-primary-foreground/80">
                2 400+
              </span>{" "}
              forn&oslash;yde kunder
            </p>
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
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
