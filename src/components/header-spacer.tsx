"use client";

import { usePathname } from "next/navigation";

export function HeaderSpacer() {
  const pathname = usePathname();
  // Homepage hero extends behind the header, no spacer needed
  if (pathname === "/") return null;
  return <div className="h-20" />;
}
