"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword } from "@/lib/actions/auth";
import { Loader2, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    setSuccess(null);

    const result = await resetPassword(formData);
    if (result?.error) {
      setError(result.error);
    }
    if (result?.success) {
      setSuccess(result.success);
    }
    setLoading(false);
  }

  return (
    <div>
      <Link
        href="/logg-inn"
        className="text-sm text-dim hover:text-ink mb-6 flex items-center gap-1"
      >
        <ArrowLeft className="h-3 w-3" /> Tilbake til innlogging
      </Link>

      <h2 className="text-2xl font-bold mb-2">Glemt passord</h2>
      <p className="text-dim mb-6">
        Skriv inn e-postadressen din, så sender vi deg en lenke for å
        tilbakestille passordet.
      </p>

      {error && (
        <div className="bg-coral-50 text-coral-700 border border-coral-200 text-sm p-3 rounded-[10px] mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-navy-50 text-navy-600 text-sm p-3 rounded-[10px] mb-4">
          {success}
        </div>
      )}

      <form action={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">E-post</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="din@epost.no"
            required
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Send tilbakestillingslenke
        </Button>
      </form>
    </div>
  );
}
