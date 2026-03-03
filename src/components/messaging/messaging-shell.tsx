"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronsLeft, ChevronsRight, Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GroupedConversationList } from "./grouped-conversation-list";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useRealtimeMessenger } from "./realtime-messenger-provider";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
}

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
  const [panelExpanded, setPanelExpanded] = useState(false);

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

  // Desktop: show full panel when no conversation open OR when manually expanded
  const showFullPanel = !isConversationOpen || panelExpanded;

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
        {/* Left column — full expanded list */}
        {showFullPanel && (
          <div
            className={cn(
              "shrink-0 border-r overflow-y-auto bg-background motion-safe:animate-in motion-safe:slide-in-from-left motion-safe:duration-300",
              isConversationOpen
                ? "hidden lg:block lg:w-72 xl:w-80"
                : "w-full lg:w-72 xl:w-80"
            )}
          >
            <div className="sticky top-0 z-10 border-b bg-background px-4 py-3 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Meldinger</h2>
                {isConversationOpen && (
                  <button
                    onClick={() => setPanelExpanded(false)}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted transition-colors"
                    aria-label="Minimer panel"
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                <Plus className="h-4 w-4" />
                Ny melding
              </button>
            </div>
            <GroupedConversationList activeId={activeId} />
          </div>
        )}

        {/* Left column — collapsed avatar strip (desktop, when conversation open) */}
        {isConversationOpen && !panelExpanded && (
          <CollapsedPanel
            activeId={activeId}
            onExpand={() => setPanelExpanded(true)}
          />
        )}

        {/* Center column: chat thread */}
        <div
          key={activeId ?? "empty"}
          className={cn(
            "flex-1 min-w-0",
            !isConversationOpen && "hidden lg:block",
            isConversationOpen &&
              "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
}

function CollapsedPanel({
  activeId,
  onExpand,
}: {
  activeId?: string;
  onExpand: () => void;
}) {
  const { grouped } = useRealtimeMessenger();
  const allConversations = grouped.flatMap((g) => g.conversations);

  return (
    <div className="hidden lg:flex w-[68px] shrink-0 flex-col border-r bg-background/60 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Expand button */}
      <div className="flex items-center justify-center border-b py-3">
        <button
          onClick={onExpand}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted transition-colors"
          aria-label="Utvid samtaler"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>

      {/* Avatar list */}
      <div className="flex flex-1 flex-col items-center gap-1 overflow-y-auto py-2">
        {allConversations.map((conv) => {
          const isActive = activeId === conv.id;
          return (
            <Link
              key={conv.id}
              href={`/meldinger/${conv.id}`}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full transition-all",
                isActive
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                  : "hover:bg-muted"
              )}
              title={conv.otherName}
            >
              <Avatar className="h-9 w-9">
                <AvatarImage
                  src={conv.otherAvatar ?? undefined}
                  alt={conv.otherName}
                />
                <AvatarFallback className="text-[10px]">
                  {getInitials(conv.otherName)}
                </AvatarFallback>
              </Avatar>
              {conv.unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground ring-2 ring-background">
                  {conv.unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
