"use server";

import * as jose from "jose";
import { lookupBrregRoles } from "./brreg-roles";

export type VerificationResult =
  | {
      verified: true;
      role: string;
      roleCode: string;
      personName: string;
      birthdate: string;
      uniqueUserId: string;
      method: "bankid" | "vipps";
    }
  | { verified: false; reason: string };

const CRIIPTO_DOMAIN = process.env.NEXT_PUBLIC_CRIIPTO_DOMAIN;
const CRIIPTO_CLIENT_ID = process.env.NEXT_PUBLIC_CRIIPTO_CLIENT_ID;

let jwksCache: ReturnType<typeof jose.createRemoteJWKSet> | null = null;

function getJWKS() {
  if (!CRIIPTO_DOMAIN) throw new Error("CRIIPTO_DOMAIN not configured");
  if (!jwksCache) {
    jwksCache = jose.createRemoteJWKSet(
      new URL(`https://${CRIIPTO_DOMAIN}/.well-known/jwks`)
    );
  }
  return jwksCache;
}

/**
 * Normalize a name for comparison: lowercase, trim, collapse whitespace.
 * Handles Norwegian characters (æ, ø, å) natively since we compare
 * lowercased strings from both sources.
 */
function normalizeName(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, " ");
}

/**
 * Check if two names match. Compares full name or first+last name combinations.
 * BankID returns given_name + family_name, BRREG returns fornavn + mellomnavn + etternavn.
 */
function namesMatch(
  bankIdFirst: string,
  bankIdLast: string,
  brregFullName: string
): boolean {
  const bankIdFull = normalizeName(`${bankIdFirst} ${bankIdLast}`);
  const brregNorm = normalizeName(brregFullName);

  // Exact full name match
  if (bankIdFull === brregNorm) return true;

  // BankID might not include middle name — check if BRREG name starts with
  // BankID first name and ends with BankID last name
  const first = normalizeName(bankIdFirst);
  const last = normalizeName(bankIdLast);
  if (brregNorm.startsWith(first) && brregNorm.endsWith(last)) return true;

  return false;
}

/**
 * Detect verification method from Criipto claims.
 * Norwegian BankID uses identityscheme containing "nobankid",
 * Vipps uses identityscheme containing "vipps".
 */
function detectMethod(claims: jose.JWTPayload): "bankid" | "vipps" {
  const scheme = (claims.identityscheme as string) ?? "";
  if (scheme.toLowerCase().includes("vipps")) return "vipps";
  return "bankid";
}

/**
 * Validate a Criipto ID token and match the authenticated identity
 * against BRREG role holders for the given organization.
 */
export async function verifyBusinessIdentity(
  idToken: string,
  orgNumber: string
): Promise<VerificationResult> {
  if (!CRIIPTO_DOMAIN || !CRIIPTO_CLIENT_ID) {
    return { verified: false, reason: "Identitetsverifisering er ikke konfigurert." };
  }

  // 1. Verify JWT
  let claims: jose.JWTPayload;
  try {
    const jwks = getJWKS();
    const { payload } = await jose.jwtVerify(idToken, jwks, {
      issuer: `https://${CRIIPTO_DOMAIN}`,
      audience: CRIIPTO_CLIENT_ID,
    });
    claims = payload;
  } catch {
    return { verified: false, reason: "Ugyldig eller utløpt identitetstoken." };
  }

  // 2. Extract identity claims
  const givenName = (claims.given_name as string) ?? "";
  const familyName = (claims.family_name as string) ?? "";
  const birthdate = (claims.birthdate as string) ?? "";
  const uniqueUserId = (claims.uniqueuserid as string) ?? (claims.sub as string) ?? "";

  if (!givenName || !familyName || !birthdate) {
    return { verified: false, reason: "Manglende identitetsinformasjon fra BankID." };
  }

  // 3. Fetch BRREG roles
  const rolesResult = await lookupBrregRoles(orgNumber);
  if (!rolesResult.success) {
    return { verified: false, reason: rolesResult.error };
  }

  if (rolesResult.roles.length === 0) {
    return { verified: false, reason: "Ingen registrerte roller funnet for dette organisasjonsnummeret." };
  }

  // 4. Match identity against role holders
  const activeRoles = rolesResult.roles.filter((r) => !r.resigned);

  for (const role of activeRoles) {
    if (role.birthdate === birthdate && namesMatch(givenName, familyName, role.name)) {
      return {
        verified: true,
        role: role.roleDescription,
        roleCode: role.roleCode,
        personName: `${givenName} ${familyName}`,
        birthdate,
        uniqueUserId,
        method: detectMethod(claims),
      };
    }
  }

  return {
    verified: false,
    reason: `Vi fant ingen rolle i dette selskapet som matcher din identitet (${givenName} ${familyName}).`,
  };
}
