export function describeError(error: unknown): string {
  if (!(error instanceof Error))
    return String(error);
  const code = (error as { code?: unknown; kind?: unknown }).code ?? (error as { kind?: unknown }).kind;
  return typeof code === 'string' && code !== error.message ? `${code}: ${error.message}` : error.message;
}
