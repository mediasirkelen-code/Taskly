"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { MessageSquare, Loader2 } from "lucide-react";

interface ContactButtonProps {
  businessSlug: string;
}

export function ContactButton({ businessSlug }: ContactButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/logg-inn");
        return;
      }

      // Authenticated — redirect to messaging (placeholder for now)
      router.push("/meldinger");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      size="lg"
      variant="cta"
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Vennligst vent...
        </>
      ) : (
        <>
          <MessageSquare className="h-4 w-4" />
          Kontakt denne bedriften
        </>
      )}
    </Button>
  );
}
