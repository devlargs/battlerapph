/**
 * Accepts either a raw Google Maps embed URL or a full `<iframe ...>` snippet
 * pasted from Google Maps "Embed a map". When an iframe is detected, the value
 * of its `src` attribute is returned; otherwise the trimmed input is returned
 * unchanged.
 */
export const extractGoogleEmbedUrl = (value: string | undefined | null): string => {
  if (!value) {
    return '';
  }

  const trimmed = value.trim();

  // Match the src attribute of an <iframe> tag (single or double quoted).
  const match = trimmed.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);

  return match ? match[1].trim() : trimmed;
};
