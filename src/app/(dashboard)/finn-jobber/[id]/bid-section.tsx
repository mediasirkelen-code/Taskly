"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BidDialog } from "@/components/jobs/bid-dialog";
import { Send } from "lucide-react";

export function JobDetailBidSection({
  jobId,
  jobTitle,
}: {
  jobId: string;
  jobTitle: string;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setDialogOpen(true)} className="w-full">
        <Send className="mr-2 h-4 w-4" />
        Send anbud
      </Button>
      <BidDialog
        jobId={jobId}
        jobTitle={jobTitle}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
