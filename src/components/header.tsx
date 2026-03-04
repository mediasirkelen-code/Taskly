import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { UserNav } from "@/components/user-nav";
import { MobileNav } from "@/components/mobile-nav";
import { Button } from "@/components/ui/button";
import { HeaderContainer } from "@/components/header-container";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export async function Header() {
  const supabase = await createClient();

  let user = null;
  let profile: Profile | null = null;
  let hasBusiness = false;

  if (supabase) {
    const { data } = await supabase.auth.getUser();
    user = data.user;

    if (user) {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = profileData as Profile | null;

      if (profile?.role === "business") {
        const { data: biz } = await supabase
          .from("businesses")
          .select("id")
          .eq("profile_id", user.id)
          .maybeSingle();
        hasBusiness = !!biz;
      }
    }
  }

  // Determine "For bedrifter" link destination
  const forBedrifterHref =
    profile?.role === "business" && hasBusiness
      ? "/dashboard"
      : profile?.role === "business"
        ? "/registrer-bedrift"
        : "/for-bedrifter";

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md">
      <HeaderContainer>
        {/* Left: Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/logo/taskly-checkmark-color.svg"
            alt="Taskly"
            width={44}
            height={44}
            priority
          />
        </Link>

        {/* Center: Navigation */}
        <nav className="hidden lg:flex items-center gap-10">
          <Link
            href="/tjenester"
            className="text-base font-medium text-foreground hover:text-primary transition-colors"
          >
            Tjenester
          </Link>
          <Link
            href="/slik-fungerer-det"
            className="text-base font-medium text-foreground hover:text-primary transition-colors"
          >
            Slik fungerer det
          </Link>
          <Link
            href="/priser"
            className="text-base font-medium text-foreground hover:text-primary transition-colors"
          >
            Priser
          </Link>
          <Link
            href={forBedrifterHref}
            className="text-base font-medium text-foreground hover:text-primary transition-colors"
          >
            For bedrifter
          </Link>
        </nav>

        {/* Right: Auth + CTA */}
        <div className="flex items-center gap-4 shrink-0">
          {user && profile ? (
            <UserNav user={user} profile={profile} />
          ) : (
            <div className="hidden lg:flex items-center gap-4">
              <Link
                href="/logg-inn"
                className="text-base font-medium text-foreground hover:text-primary transition-colors"
              >
                Logg inn
              </Link>
              <Button variant="cta" size="lg" asChild>
                <Link href="/opprett-jobb">Legg ut jobb</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu */}
          <MobileNav isLoggedIn={!!user} forBedrifterHref={forBedrifterHref} />
        </div>
      </HeaderContainer>
      <div className="h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent" />
    </header>
  );
}
