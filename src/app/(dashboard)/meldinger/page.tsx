import { MessageCircle } from "lucide-react";

export const metadata = {
  title: "Meldinger — Taskly",
};

export default function MeldingerPage() {
  return (
    <div className="hidden lg:flex h-full flex-col items-center justify-center gap-4 text-muted-foreground">
      {/* Illustrated chat bubbles */}
      <div className="relative w-32 h-28">
        {/* Left bubble (received) */}
        <div className="absolute left-0 top-2 flex h-12 w-20 items-center justify-center rounded-2xl rounded-bl-sm bg-muted/60">
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
          </div>
        </div>
        {/* Right bubble (sent) */}
        <div className="absolute right-0 bottom-2 flex h-12 w-20 items-center justify-center rounded-2xl rounded-br-sm bg-primary/15">
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-primary/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-primary/40" />
          </div>
        </div>
        {/* Icon overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-background shadow-sm border">
            <MessageCircle className="h-5 w-5 text-primary" />
          </div>
        </div>
      </div>
      <div className="text-center">
        <p className="font-semibold text-foreground">Ingen samtale valgt</p>
        <p className="mt-1 text-sm">Velg en samtale fra listen til venstre</p>
      </div>
    </div>
  );
}
