/**
 * Generates a URL-friendly slug from a given string.
 * Converts to lowercase, replaces spaces/special chars with hyphens,
 * strips leading/trailing hyphens, and collapses multiple hyphens.
 * @param {string} str - Input string (e.g. project title)
 * @returns {string} slug
 */
export function generateSlug(str) {
  if (!str || typeof str !== 'string') return '';

  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')        // Remove non-word chars except hyphens
    .replace(/[\s_]+/g, '-')         // Replace whitespace and underscores with hyphens
    .replace(/-+/g, '-')             // Collapse consecutive hyphens
    .replace(/^-+|-+$/g, '');        // Strip leading/trailing hyphens
}
