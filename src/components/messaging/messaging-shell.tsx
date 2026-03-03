"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { GroupedConversationList } from "./grouped-conversation-list";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function MessagingShell({
  error,
  children,
}: {
  error: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isConversationOpen = pathname !== "/meldinger";
  const activeId = pathname.startsWith("/meldinger/")
    ? pathname.split("/meldinger/")[1]
    : undefined;
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (error) {
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center">
        <h3 className="text-lg font-semibold">Kunne ikke laste meldinger</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Prov igjen senere.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile drawer for conversation list */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="border-b px-4 py-3">
            <SheetTitle>Meldinger</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto h-[calc(100%-57px)]">
            <GroupedConversationList
              activeId={activeId}
              onSelect={() => setDrawerOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex h-[calc(100vh-10rem)] rounded-xl border overflow-hidden bg-background">
        {/* Left column: conversation list (desktop) */}
        <div
          className={cn(
            "w-full shrink-0 border-r overflow-y-auto lg:w-72 xl:w-80 motion-safe:animate-in motion-safe:slide-in-from-left motion-safe:duration-300",
            isConversationOpen && "hidden lg:block"
          )}
        >
          <div className="sticky top-0 z-10 border-b bg-background px-4 py-3">
            <h2 className="text-lg font-semibold">Meldinger</h2>
          </div>
          <GroupedConversationList activeId={activeId} />
        </div>

        {/* Center column: chat thread */}
        <div
          key={activeId ?? "empty"}
          className={cn(
            "flex-1 min-w-0",
            !isConversationOpen && "hidden lg:block",
            isConversationOpen &&
              "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-4 motion-safe:duration-200"
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
}
