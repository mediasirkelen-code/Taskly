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
        <div className="absolute inset-0 bg-gradient-to-b from-navy-600/85 to-navy-600/90" />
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
          <h1 className="text-4xl font-bold tracking-tight text-white">
            Finn riktig h&aring;ndverker
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-white/70">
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
                <badge.icon className="h-5 w-5 shrink-0 text-white/80" />
                <span className="text-sm font-medium text-white/90">
                  {badge.text}
                </span>
              </div>
            ))}
          </div>

          {/* Social proof */}
          <div className="mt-10 flex items-center gap-3 border-t border-white/10 pt-8">
            <div className="flex -space-x-2">
              {[
                "bg-navy-600",
                "bg-coral-500",
                "bg-navy-400",
                "bg-coral-600",
              ].map((color, i) => (
                <div
                  key={i}
                  className={`h-8 w-8 rounded-full border-2 border-navy-600 ${color} flex items-center justify-center text-xs font-semibold text-white`}
                >
                  {["JK", "MS", "AL", "TS"][i]}
                </div>
              ))}
            </div>
            <p className="text-sm text-white/60">
              <span className="font-semibold text-white/80">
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
            <span className="text-xl font-bold text-navy-600">Taskly</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
