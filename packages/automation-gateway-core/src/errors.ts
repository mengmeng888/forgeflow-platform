export class TraeAutomationError extends Error {
  code: string;
  details: Record<string, unknown>;

  constructor(code: string, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "TraeAutomationError";
    this.code = code;
    this.details = details;
  }
}

export function normalizeAutomationError(
  error: unknown,
  fallbackCode = "AUTOMATION_ERROR",
  fallbackMessage = "Trae automation failed"
): TraeAutomationError {
  if (error instanceof TraeAutomationError) {
    return error;
  }

  const normalized = new TraeAutomationError(
    (error as { code?: string })?.code || fallbackCode,
    (error as Error)?.message || fallbackMessage,
    (error as { details?: Record<string, unknown> })?.details || {}
  );

  if (error instanceof Error && error.stack) {
    normalized.stack = error.stack;
  }

  return normalized;
}

export class ApiError extends Error {
  code: string;
  statusCode: number;
  details: Record<string, unknown>;

  constructor(code: string, message: string, statusCode: number, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function isTimeoutError(error: unknown): boolean {
  if (!error) {
    return false;
  }

  const errorRecord = error as Record<string, unknown>;
  if (errorRecord.code === "AUTOMATION_RESPONSE_TIMEOUT") {
    return true;
  }

  const message = error instanceof Error ? error.message : String(errorRecord.message || "");
  return /request timeout/i.test(message)
    || /timed out waiting for trae to finish responding/i.test(message);
}
