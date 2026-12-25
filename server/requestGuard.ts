/**
 * Only JSON requests are accepted. Browsers let any website send a text/plain POST without asking,
 * which would spend this site's Gemini quota through its visitors. JSON forces a CORS preflight,
 * and these endpoints never approve one.
 */
export function isJsonContentType(value: string | null | undefined): boolean {
  return /^\s*application\/json\s*(;|$)/i.test(value ?? '');
}
