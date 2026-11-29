// Mirrors the backend error envelope (PROJECT_CONTEXT §6.6):
// { success: false, message, error: { code, details: [{ path, message }] } }

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  // Frontend-only: the request never got an HTTP response.
  | "NETWORK_ERROR"
  // Frontend-only: a response that is not the documented envelope.
  | "UNEXPECTED_RESPONSE";

export interface ApiErrorDetail {
  path: string;
  message: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
    readonly details: ApiErrorDetail[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface Envelope {
  success?: unknown;
  message?: unknown;
  data?: unknown;
  meta?: unknown;
  error?: { code?: unknown; details?: unknown };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Turns a fetch Response into { data, meta } or throws an ApiError carrying the server's code,
// message and field details.
export async function readEnvelope<T>(response: Response): Promise<{ data: T; meta?: PageMeta }> {
  let body: Envelope | null = null;
  try {
    body = (await response.json()) as Envelope;
  } catch {
    // Not JSON (e.g. a proxy error page). Handled below as UNEXPECTED_RESPONSE.
    body = null;
  }

  if (response.ok && isObject(body) && body.success === true) {
    return { data: body.data as T, meta: body.meta as PageMeta | undefined };
  }

  if (isObject(body) && isObject(body.error) && typeof body.error.code === "string") {
    const details = Array.isArray(body.error.details)
      ? (body.error.details as ApiErrorDetail[])
      : [];
    const message = typeof body.message === "string" ? body.message : "Request failed";
    throw new ApiError(response.status, body.error.code as ApiErrorCode, message, details);
  }

  throw new ApiError(response.status, "UNEXPECTED_RESPONSE", "Unexpected response from the server");
}

export function networkError(cause: unknown): ApiError {
  const error = new ApiError(0, "NETWORK_ERROR", "Could not reach the server");
  error.cause = cause;
  return error;
}

// Text for the person using the app. Server messages are shown where they are written for
// users (validation, conflicts, rate limits); infrastructure failures get plain wording.
export function userMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return "Something went wrong. Try again.";
  switch (error.code) {
    case "NETWORK_ERROR":
      return "Can't reach the server. Check your connection and try again.";
    case "INTERNAL_ERROR":
    case "UNEXPECTED_RESPONSE":
      return "Something went wrong on the server. Try again in a moment.";
    default:
      return error.message;
  }
}
