"use server";

export interface BrregRoleHolder {
  name: string;
  birthdate: string; // YYYY-MM-DD
  roleCode: string;
  roleDescription: string;
  resigned: boolean;
}

export type BrregRolesResult =
  | { success: true; roles: BrregRoleHolder[] }
  | { success: false; error: string };

/** Role codes that indicate authority to represent the business. */
const ACCEPTED_ROLE_CODES = new Set([
  "DAGL", // Daglig leder
  "LEDE", // Styreleder
  "NEST", // Nestleder
  "MEDL", // Styremedlem
  "INNH", // Innehaver
  "KOMP", // Komplementar
  "DTSO", // Deltaker med solidarisk ansvar
  "DTPR", // Deltaker med proratarisk ansvar
  "REPR", // Norsk representant
  "BEST", // Bestyrende reder
]);

interface BrregRollerResponse {
  rollegrupper?: Array<{
    type: { kode: string; beskrivelse: string };
    roller?: Array<{
      type: { kode: string; beskrivelse: string };
      person?: {
        fodselsdato: string;
        navn: {
          fornavn: string;
          mellomnavn?: string;
          etternavn: string;
        };
      };
      fratraadt?: boolean;
    }>;
  }>;
}

/**
 * Fetch role holders for a Norwegian organization from BRREG's public Roller API.
 * Returns only person-based roles with accepted role codes.
 * Uses 24-hour Next.js fetch cache.
 */
export async function lookupBrregRoles(
  orgNumber: string
): Promise<BrregRolesResult> {
  const cleaned = orgNumber.replace(/\s/g, "");

  if (!/^\d{9}$/.test(cleaned)) {
    return { success: false, error: "Organisasjonsnummer må være 9 siffer." };
  }

  try {
    const res = await fetch(
      `https://data.brreg.no/enhetsregisteret/api/enheter/${cleaned}/roller`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 86400 },
      }
    );

    if (res.status === 404) {
      return { success: false, error: "Ingen roller funnet for dette organisasjonsnummeret." };
    }

    if (!res.ok) {
      return { success: false, error: "Kunne ikke hente roller fra Brønnøysundregistrene." };
    }

    const data: BrregRollerResponse = await res.json();
    const roles: BrregRoleHolder[] = [];

    for (const group of data.rollegrupper ?? []) {
      for (const role of group.roller ?? []) {
        if (!role.person) continue;
        if (!ACCEPTED_ROLE_CODES.has(role.type.kode)) continue;

        const { fornavn, mellomnavn, etternavn } = role.person.navn;
        const fullName = [fornavn, mellomnavn, etternavn]
          .filter(Boolean)
          .join(" ");

        roles.push({
          name: fullName,
          birthdate: role.person.fodselsdato,
          roleCode: role.type.kode,
          roleDescription: role.type.beskrivelse,
          resigned: role.fratraadt ?? false,
        });
      }
    }

    return { success: true, roles };
  } catch {
    return { success: false, error: "Kunne ikke kontakte Brønnøysundregistrene. Prøv igjen senere." };
  }
}
