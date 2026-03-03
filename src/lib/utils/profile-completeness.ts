/**
 * Compute profile completeness percentage for a business.
 * Weights: company_name 15%, description 20%, org_number 20%,
 * city 10%, postal_code 10%, avatar 15%, categories 10%.
 */
export function computeProfileCompleteness(business: {
  company_name: string | null;
  description: string | null;
  org_number: string | null;
  city: string | null;
  postal_code: string | null;
  avatar_url: string | null;
  category_count: number;
}): number {
  let score = 0;

  if (business.company_name?.trim()) score += 15;
  if (business.description?.trim()) score += 20;
  if (business.org_number?.trim()) score += 20;
  if (business.city?.trim()) score += 10;
  if (business.postal_code?.trim()) score += 10;
  if (business.avatar_url) score += 15;
  if (business.category_count > 0) score += 10;

  return score;
}
