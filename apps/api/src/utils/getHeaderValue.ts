/**
 * Safely retrieves a header value from a request headers object
 * Handles both string and string array types with case-insensitive lookup
 *
 * @param headers - The headers object from a request
 * @param headerName - The name of the header to retrieve (case-insensitive)
 * @returns The header value as a string, or null if not found
 *
 * @example
 * getHeaderValue(headers, 'x-forwarded-for') // '192.168.1.1, 10.0.0.1'
 * getHeaderValue(headers, 'X-Real-IP') // '192.168.1.1'
 */
export function getHeaderValue(
  headers: Record<string, string | string[] | undefined>,
  headerName: string,
): string | null {
  const lowerHeaderName = headerName.toLowerCase();

  // Try direct lowercase lookup first
  let value = headers[lowerHeaderName];

  // If not found, search case-insensitively
  if (value === undefined) {
    const key = Object.keys(headers).find(
      (k) => k.toLowerCase() === lowerHeaderName,
    );
    if (key) {
      value = headers[key];
    }
  }

  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value) && value.length > 0) {
    return value[0];
  }

  return null;
}
