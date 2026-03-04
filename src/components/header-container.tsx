"use client";

import { usePathname } from "next/navigation";

export function HeaderContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dashboardRoutes = ["/dashboard", "/mine-jobber", "/mine-anbud", "/finn-jobber", "/meldinger", "/varsler", "/profil"];
  const isDashboard = dashboardRoutes.some((route) => pathname.startsWith(route));

  return (
    <div
      className="mx-auto flex h-20 items-center justify-between px-4 transition-[max-width] duration-500 ease-out sm:px-6 lg:px-8"
      style={{ maxWidth: isDashboard ? "80%" : "80rem" }}
    >
      {children}
    </div>
  );
}
