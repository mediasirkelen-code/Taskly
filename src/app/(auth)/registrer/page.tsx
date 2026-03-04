"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/actions/auth";
import { Loader2, User, Building2 } from "lucide-react";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<"consumer" | "business" | null>(null);

  async function handleSubmit(formData: FormData) {
    if (!role) {
      setError("Velg en rolle");
      return;
    }
    formData.set("role", role);
    setLoading(true);
    setError(null);
    setSuccess(null);

    const result = await signUp(formData);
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
      <h2 className="text-2xl font-bold mb-2">Opprett konto</h2>
      <p className="text-muted-foreground mb-6">
        Registrer deg for å komme i gang.
      </p>

      {error && (
        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-slate-50 text-slate-700 text-sm p-3 rounded-md mb-4">
          {success}
        </div>
      )}

      {!role ? (
        <div className="space-y-4">
          <p className="text-sm font-medium">Jeg er en...</p>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setRole("consumer")}
              className="flex flex-col items-center gap-3 p-6 border-2 rounded-lg hover:border-primary hover:bg-slate-50/50 transition-colors"
            >
              <User className="h-8 w-8" />
              <div className="text-center">
                <p className="font-medium">Forbruker</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Jeg trenger en håndverker
                </p>
              </div>
            </button>
            <button
              onClick={() => setRole("business")}
              className="flex flex-col items-center gap-3 p-6 border-2 rounded-lg hover:border-primary hover:bg-slate-50/50 transition-colors"
            >
              <Building2 className="h-8 w-8" />
              <div className="text-center">
                <p className="font-medium">Bedrift</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Jeg tilbyr håndverkstjenester
                </p>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <>
          <button
            onClick={() => setRole(null)}
            className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1"
          >
            &larr; Bytt rolle
          </button>

          <div className="inline-flex items-center gap-2 bg-muted px-3 py-1 rounded-full text-sm mb-4">
            {role === "consumer" ? (
              <User className="h-3 w-3" />
            ) : (
              <Building2 className="h-3 w-3" />
            )}
            {role === "consumer" ? "Forbruker" : "Bedrift"}
          </div>

          <form action={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="full_name">Fullt navn</Label>
              <Input
                id="full_name"
                name="full_name"
                placeholder="Ola Nordmann"
                required
              />
            </div>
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
            <div>
              <Label htmlFor="phone">Telefon (valgfritt)</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="12345678"
              />
            </div>
            <div>
              <Label htmlFor="password">Passord</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Minst 8 tegn"
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Opprett konto
            </Button>
          </form>
        </>
      )}

      <p className="text-center text-sm text-muted-foreground mt-6">
        Har du allerede konto?{" "}
        <Link href="/logg-inn" className="text-primary font-medium hover:underline">
          Logg inn
        </Link>
      </p>
    </div>
  );
}
