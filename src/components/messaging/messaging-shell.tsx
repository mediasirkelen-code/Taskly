"use client";

import { usePathname } from "next/navigation";
import { GroupedConversationList } from "./grouped-conversation-list";
import { cn } from "@/lib/utils";
import type { GroupedConversations } from "@/lib/actions/messages";

export function MessagingShell({
  grouped,
  error,
  children,
}: {
  grouped: GroupedConversations[];
  error: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isConversationOpen = pathname !== "/meldinger";
  const activeId = pathname.startsWith("/meldinger/")
    ? pathname.split("/meldinger/")[1]
    : undefined;

  if (error) {
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center">
        <h3 className="text-lg font-semibold">Kunne ikke laste meldinger</h3>
        <p className="mt-1 text-sm text-muted-foreground">Prov igjen senere.</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] rounded-xl border overflow-hidden">
      {/* Left column: conversation list */}
      <div
        className={cn(
          "w-full shrink-0 border-r overflow-y-auto lg:w-72 xl:w-80",
          isConversationOpen && "hidden lg:block"
        )}
      >
        <div className="sticky top-0 z-10 border-b bg-background px-4 py-3">
          <h2 className="text-lg font-semibold">Meldinger</h2>
        </div>
        <GroupedConversationList grouped={grouped} activeId={activeId} />
      </div>

      {/* Center column: chat thread (rendered by children/page) */}
      <div
        className={cn(
          "flex-1 min-w-0",
          !isConversationOpen && "hidden lg:block"
        )}
      >
        {children}
      </div>
    </div>
  );
}
