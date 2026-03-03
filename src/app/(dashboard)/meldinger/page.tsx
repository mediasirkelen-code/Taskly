import { MessageSquare } from "lucide-react";

export const metadata = {
  title: "Meldinger — Taskly",
};

export default function MeldingerPage() {
  return (
    <div className="hidden lg:flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
        <MessageSquare className="h-7 w-7 text-muted-foreground/60" />
      </div>
      <div className="text-center">
        <p className="font-medium">Ingen samtale valgt</p>
        <p className="mt-1 text-sm">Velg en samtale fra listen til venstre</p>
      </div>
    </div>
  );
}
