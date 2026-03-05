"use client";

import { usePathname } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export function DashboardLayoutClient({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isMessenger = pathname.startsWith("/meldinger");

  if (isMessenger) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-cream">
        <div className="mx-auto px-0 sm:px-4 sm:py-6 lg:px-8" style={{ maxWidth: "80%" }}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream">
      <div className="mx-auto px-4 py-6 sm:px-6 lg:px-8" style={{ maxWidth: "80%" }}>
      <DashboardShell
        sidebar={sidebar}
        mobileTrigger={
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <Menu className="mr-2 h-4 w-4" />
                Meny
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-4">
              {sidebar}
            </SheetContent>
          </Sheet>
        }
      >
        {children}
      </DashboardShell>
      </div>
    </div>
  );
}
