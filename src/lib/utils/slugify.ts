/**
 * Generate a URL-safe slug from a string.
 * NFD-normalizes, strips diacritics, lowercases, and hyphenates.
 */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/æ/gi, "ae")
    .replace(/ø/gi, "o")
    .replace(/å/gi, "a")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // non-alphanumeric → hyphens
    .replace(/(^-|-$)/g, ""); // trim leading/trailing hyphens
}
