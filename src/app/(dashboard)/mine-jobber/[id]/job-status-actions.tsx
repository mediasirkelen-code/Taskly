"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { updateJobStatus } from "@/lib/actions/consumer-jobs";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

export function JobStatusActions({ jobId, status }: { jobId: string; status: string }) {
  const [loading, setLoading] = useState(false);

  if (status === "completed" || status === "cancelled") return null;

  async function handleComplete() {
    if (!confirm("Er du sikker p\u00e5 at jobben er fullf\u00f8rt?")) return;
    setLoading(true);
    const result = await updateJobStatus(jobId, "completed");
    if (result.error) alert(result.error);
    setLoading(false);
  }

  async function handleCancel() {
    if (!confirm("Er du sikker p\u00e5 at du vil kansellere denne jobben?")) return;
    setLoading(true);
    const result = await updateJobStatus(jobId, "cancelled");
    if (result.error) alert(result.error);
    setLoading(false);
  }

  return (
    <div className="flex gap-2">
      {status === "in_progress" && (
        <Button onClick={handleComplete} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
          Merk som fullf&oslash;rt
        </Button>
      )}
      <Button variant="outline" onClick={handleCancel} disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
        Kanseller
      </Button>
    </div>
  );
}
