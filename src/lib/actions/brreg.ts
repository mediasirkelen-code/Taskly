"use server";

export type BrregResult = {
  success: true;
  data: {
    company_name: string;
    org_form: string;
    address: string;
    postal_code: string;
    city: string;
  };
} | {
  success: false;
  error: string;
};

/**
 * Look up a Norwegian business in Brønnøysundregistrene by org number.
 * Uses Next.js fetch cache with 24-hour revalidation.
 */
export async function lookupBrreg(orgNumber: string): Promise<BrregResult> {
  const cleaned = orgNumber.replace(/\s/g, "");

  if (!/^\d{9}$/.test(cleaned)) {
    return { success: false, error: "Organisasjonsnummer må være 9 siffer." };
  }

  try {
    const res = await fetch(
      `https://data.brreg.no/enhetsregisteret/api/enheter/${cleaned}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 86400 }, // 24-hour cache
      }
    );

    if (res.status === 404) {
      return {
        success: false,
        error: "Organisasjonsnummer ikke funnet i Brønnøysundregistrene.",
      };
    }

    if (!res.ok) {
      return {
        success: false,
        error: "Kunne ikke kontakte Brønnøysundregistrene. Prøv igjen senere.",
      };
    }

    const data = await res.json();

    // Check for red flags
    if (data.konkurs) {
      return {
        success: false,
        error: "Denne bedriften er registrert som konkurs.",
      };
    }
    if (data.underAvvikling) {
      return {
        success: false,
        error: "Denne bedriften er under avvikling.",
      };
    }

    const forretningsadresse = data.forretningsadresse ?? data.postadresse ?? {};

    return {
      success: true,
      data: {
        company_name: data.navn ?? "",
        org_form: data.organisasjonsform?.beskrivelse ?? "",
        address: (forretningsadresse.adresse ?? []).join(", "),
        postal_code: forretningsadresse.postnummer ?? "",
        city: forretningsadresse.poststed ?? "",
      },
    };
  } catch {
    return {
      success: false,
      error: "Kunne ikke kontakte Brønnøysundregistrene. Prøv igjen senere.",
    };
  }
}
