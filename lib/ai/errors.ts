export class AiProviderError extends Error {
  status: number;
  retryAfterSeconds?: number;

  constructor(message: string, status: number, retryAfterSeconds?: number) {
    super(message);
    this.name = 'AiProviderError';
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Maps raw Gemini SDK / network / validation errors into safe, user-facing
 * errors without ever exposing raw provider payloads, URLs, or secrets.
 */
export function toSanitizedAiError(err: unknown): AiProviderError {
  if (err instanceof AiProviderError) {
    return err;
  }

  const rawStatus =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : undefined;
  const rawMessage = err instanceof Error ? err.message : String(err ?? '');
  const upper = rawMessage.toUpperCase();

  // Timeout / Abort
  if (
    (err instanceof Error && err.name === 'AbortError') ||
    upper.includes('TIMED OUT') ||
    upper.includes('TIMEOUT')
  ) {
    return new AiProviderError(
      'AI generation timed out. Your input is preserved — please try again.',
      504
    );
  }

  // Rate limit / quota exhausted (429)
  if (
    rawStatus === 429 ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('RATE LIMIT') ||
    upper.includes('QUOTA')
  ) {
    return new AiProviderError(
      'AI service rate limit reached. Please wait a moment and try again.',
      429,
      30
    );
  }

  // Service unavailable / overloaded (503)
  if (
    rawStatus === 503 ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('OVERLOADED')
  ) {
    return new AiProviderError(
      'AI service is temporarily unavailable. Please try again shortly.',
      503
    );
  }

  // Missing or invalid server API key
  if (
    rawStatus === 401 ||
    rawStatus === 403 ||
    upper.includes('API_KEY') ||
    upper.includes('API KEY')
  ) {
    return new AiProviderError(
      'AI service is not properly configured on the server.',
      503
    );
  }

  return new AiProviderError(
    'Unable to generate AI content right now. Please try again.',
    500
  );
}
