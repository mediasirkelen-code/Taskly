"use client";

import { usePathname } from "next/navigation";

export function DashboardShell({
  sidebar,
  mobileTrigger,
  children,
}: {
  sidebar: React.ReactNode;
  mobileTrigger: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Hide sidebar when inside a conversation to give chat full width
  const isConversationOpen =
    pathname.startsWith("/meldinger/") && pathname !== "/meldinger";

  return (
    <div className="flex gap-6 flex-col lg:flex-row">
      {!isConversationOpen && (
        <>
          <div className="lg:hidden">{mobileTrigger}</div>
          <div className="hidden lg:block">{sidebar}</div>
        </>
      )}
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
