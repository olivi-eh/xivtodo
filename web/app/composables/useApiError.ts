export interface ParsedApiError {
  status: number | null;
  code: string | null;
  message: string;
  details: Record<string, unknown> | null;
}

export function parseApiError(err: unknown, fallbackMessage = "Something went wrong"): ParsedApiError {
  if (err && typeof err === "object") {
    const record = err as Record<string, unknown>;
    const status =
      typeof record.statusCode === "number"
        ? record.statusCode
        : typeof record.status === "number"
          ? record.status
          : null;

    const payload = (record.data && typeof record.data === "object"
      ? (record.data as Record<string, unknown>)
      : null);

    // Nuxt createError wraps custom data inside payload.data
    const inner = (payload?.data && typeof payload.data === "object"
      ? (payload.data as Record<string, unknown>)
      : payload);

    const code = typeof inner?.code === "string" ? inner.code : null;
    const message =
      (typeof payload?.statusMessage === "string" && payload.statusMessage) ||
      (typeof payload?.message === "string" && payload.message) ||
      (typeof record.statusMessage === "string" && record.statusMessage) ||
      (err instanceof Error && err.message) ||
      fallbackMessage;

    return {
      status,
      code,
      message,
      details: inner,
    };
  }

  return {
    status: null,
    code: null,
    message: err instanceof Error ? err.message : fallbackMessage,
    details: null,
  };
}
