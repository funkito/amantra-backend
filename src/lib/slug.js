/**
 * Shared slug helpers for tags and future modules.
 */
export function normalizeWhitespace(value) {
  return value.trim().replace(/\s+/g, ' ');
}

export function slugify(value) {
  return normalizeWhitespace(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
