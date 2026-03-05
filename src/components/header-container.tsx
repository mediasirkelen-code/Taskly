"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export function HeaderContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dashboardRoutes = ["/dashboard", "/mine-jobber", "/mine-anbud", "/finn-jobber", "/meldinger", "/varsler", "/profil"];
  const isDashboard = dashboardRoutes.some((route) => pathname.startsWith(route));
  const isHomepage = pathname === "/";

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showTransparent = isHomepage && !scrolled;

  return (
    <>
      {/* Full-width backdrop */}
      <div
        className={`absolute inset-0 transition-all duration-300 ${
          showTransparent ? "bg-transparent" : "bg-white/95 backdrop-blur-md shadow-sm"
        }`}
      />
      {/* Bottom border — only when scrolled */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-px transition-opacity duration-300 bg-gradient-to-r from-transparent via-navy-600/25 to-transparent ${
          showTransparent ? "opacity-0" : "opacity-100"
        }`}
      />
      <div
        data-transparent={showTransparent ? "true" : undefined}
        className="group relative mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8"
        style={{ maxWidth: isDashboard ? "80%" : "80rem" }}
      >
        {children}
      </div>
    </>
  );
}
