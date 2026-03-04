"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, AlertTriangle, Ban } from "lucide-react";

interface AdminModerationActionsProps {
  jobId: string;
  currentStatus: string;
  onModerated: () => void;
}

export function AdminModerationActions({ jobId, currentStatus, onModerated }: AdminModerationActionsProps) {
  const [loading, setLoading] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState<"flagged" | "rejected" | null>(null);
  const [note, setNote] = useState("");

  async function moderate(status: string, modNote?: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderation_status: status, moderation_note: modNote || null }),
      });
      if (res.ok) {
        setShowNoteForm(null);
        setNote("");
        onModerated();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {currentStatus !== "approved" && (
          <Button
            variant="outline"
            size="sm"
            className="text-green-600 hover:bg-green-50"
            onClick={() => moderate("approved")}
            disabled={loading}
          >
            <CheckCircle className="h-4 w-4" />
            Godkjenn
          </Button>
        )}
        {currentStatus !== "flagged" && (
          <Button
            variant="outline"
            size="sm"
            className="text-yellow-600 hover:bg-yellow-50"
            onClick={() => { setShowNoteForm("flagged"); setNote(""); }}
            disabled={loading}
          >
            <AlertTriangle className="h-4 w-4" />
            Flagg
          </Button>
        )}
        {currentStatus !== "rejected" && (
          <Button
            variant="outline"
            size="sm"
            className="text-red-600 hover:bg-red-50"
            onClick={() => { setShowNoteForm("rejected"); setNote(""); }}
            disabled={loading}
          >
            <Ban className="h-4 w-4" />
            Avvis
          </Button>
        )}
      </div>

      {showNoteForm && (
        <div className="space-y-2 rounded-lg border border-gray-200 p-3">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={showNoteForm === "rejected" ? "Grunn for avvisning (pakrevd)..." : "Merknad (valgfritt)..."}
            className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600"
            rows={2}
          />
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowNoteForm(null)}>
              Avbryt
            </Button>
            <Button
              size="sm"
              className={showNoteForm === "rejected" ? "bg-red-600 hover:bg-red-700 text-white" : "bg-yellow-600 hover:bg-yellow-700 text-white"}
              onClick={() => moderate(showNoteForm, note)}
              disabled={loading || (showNoteForm === "rejected" && !note.trim())}
            >
              {showNoteForm === "rejected" ? "Avvis" : "Flagg"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
