"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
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
  const [search, setSearch] = useState("");

  if (error) {
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center">
        <h3 className="text-lg font-semibold">Kunne ikke laste meldinger</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Prøv igjen senere.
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
              search={search}
              onSelect={() => setDrawerOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex h-[calc(100vh-5rem)] overflow-hidden rounded-xl border bg-background">
        {/* Left column — conversation list */}
        <div
          className={cn(
            "shrink-0 flex-col border-r bg-background",
            isConversationOpen
              ? "hidden lg:flex lg:w-72 xl:w-80"
              : "flex w-full lg:w-72 xl:w-80"
          )}
        >
          {/* Header with back link + search */}
          <div className="shrink-0 space-y-3 border-b px-4 py-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Tilbake
            </Link>
            <h2 className="text-lg font-semibold">Meldinger</h2>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Søk i samtaler..."
                className="pl-9 pr-9 h-9"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto">
            <GroupedConversationList
              activeId={activeId}
              search={search}
            />
          </div>
        </div>

        {/* Center column — chat thread or empty state */}
        <div
          className={cn(
            "flex-1 min-w-0",
            !isConversationOpen && "hidden lg:flex"
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
}
