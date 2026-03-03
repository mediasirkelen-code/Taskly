"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

interface PostalCodeInputProps {
  postalCode: string;
  cityName: string;
  onPostalCodeChange: (postalCode: string, cityName: string) => void;
  autoFocus?: boolean;
  disabled?: boolean;
}

export function PostalCodeInput({
  postalCode,
  cityName,
  onPostalCodeChange,
  autoFocus,
  disabled,
}: PostalCodeInputProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabaseRef = useRef(createClient());

  useEffect(() => {
    if (postalCode.length !== 4) {
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    async function lookup() {
      const { data, error: queryError } = await supabaseRef.current
        .from("postal_codes")
        .select("city_name")
        .eq("postal_code", postalCode)
        .maybeSingle();

      if (cancelled) return;
      setIsLoading(false);

      if (queryError) {
        setError("Kunne ikke slå opp postnummer");
        onPostalCodeChange(postalCode, "");
        return;
      }

      if (data) {
        setError(null);
        onPostalCodeChange(postalCode, data.city_name);
      } else {
        setError("Ukjent postnummer");
        onPostalCodeChange(postalCode, "");
      }
    }

    lookup();
    return () => {
      cancelled = true;
    };
    // Only re-run when postalCode changes — onPostalCodeChange is a callback from parent
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postalCode]);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (digits !== postalCode) {
      // Reset city when user is still typing
      if (digits.length < 4) {
        onPostalCodeChange(digits, "");
      } else {
        // Will be resolved by the effect
        onPostalCodeChange(digits, cityName);
      }
    }
  }

  const displayCity = isLoading ? "Søker..." : cityName;

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>
          Postnummer <span className="text-destructive">*</span>
        </Label>
        <Input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={postalCode}
          onChange={handleInputChange}
          autoFocus={autoFocus}
          disabled={disabled}
          placeholder="0000"
          aria-invalid={!!error || undefined}
        />
        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Poststed</Label>
        <Input
          type="text"
          value={displayCity}
          readOnly
          disabled={disabled}
          tabIndex={-1}
          className="bg-muted"
          placeholder="Fylles inn automatisk"
        />
      </div>
    </div>
  );
}
