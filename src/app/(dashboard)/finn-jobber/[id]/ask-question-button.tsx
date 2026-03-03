"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { startConversation } from "@/lib/actions/messages";
import { toast } from "sonner";

export function AskQuestionButton({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    startTransition(async () => {
      const result = await startConversation(jobId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.conversationId) {
        router.push(`/meldinger/${result.conversationId}`);
      }
    });
  }

  return (
    <Button
      variant="outline"
      onClick={handleClick}
      disabled={isPending}
      className="w-full"
    >
      {isPending ? "Oppretter samtale..." : "Still sporsmal"}
    </Button>
  );
}
