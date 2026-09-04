import { BackendError } from "./BackendError";

function isValidStatusCode(code: unknown): code is number {
  return typeof code === "number" && Number.isInteger(code) && code >= 100 && code <= 599;
}

/**
 * Options controlling how `httpErrorFormatter` treats native (non-`BackendError`) errors.
 */
export interface HttpErrorFormatterOptions {
  /**
   * When true (default), a native `Error` with a numeric `.status`/`.code`
   * property has that status trusted and its `message` shown to the client
   * for 4xx codes. Set to `false` to always fall back to a generic 500 for
   * anything that isn't a `BackendError`, e.g. when wrapping third-party
   * errors whose `.status`/message you don't control.
   */
  trustNativeStatus?: boolean;
}

const INTERNAL_SERVER_ERROR = "Internal Server Error";

/**
 * Normalises an arbitrary thrown value into a structured, client-safe HTTP
 * error: an HTTP `status` code, the JSON `body` to send, whether that body is
 * meant to be shown to the user (`showUser`), and the underlying `message`.
 * Recognises `BackendError` instances, native `Error`s (trusting `.status`/`.code`
 * when allowed), plain strings, and unknown values.
 * @param err the thrown value to format
 * @param opts optional formatting options
 * @returns an object with `status`, `body`, `showUser`, and `message`
 */
export function httpErrorFormatter(
  err: unknown,
  opts: HttpErrorFormatterOptions = {}
): {
  status: number;
  body: Record<string, any>;
  showUser: boolean;
  message: string;
} {
  const trustNativeStatus = opts.trustNativeStatus ?? true;

  // Handle your custom BackendError type
  if (err instanceof BackendError) {
    const status = isValidStatusCode(err.code) ? err.code : 400;
    const message = err.message || "Error";

    // A BackendError explicitly marked as non-operational represents an
    // unexpected/programmer error rather than an expected condition — never
    // trust it enough to expose to the client, regardless of code/showUser.
    if (err.isOperational === false) {
      return {
        status: 500,
        body: { message: INTERNAL_SERVER_ERROR },
        showUser: false,
        message,
      };
    }

    // If developer explicitly set showUser, trust that; otherwise default: true for 4xx, false for 5xx
    const showUser = typeof err.showUser === "boolean" ? err.showUser : status < 500;

    // If showUser is true, return detailed info including data, code, severity; else generic message
    const body = showUser
      ? {
          message,
          ...(err.data !== undefined && { data: err.data }),
          code: status,
          severity: err.severity,
        }
      : { message: INTERNAL_SERVER_ERROR };

    return { status, body, showUser, message };
  }

  // Handle generic Error or string or unknown
  let status = 500;
  let message = INTERNAL_SERVER_ERROR;
  let showUser = false;

  if (err instanceof Error) {
    message = err.message;

    if (trustNativeStatus) {
      // Try to extract HTTP status code from common fields 'status' or 'code'
      const maybeStatus = (err as any).status || (err as any).code;
      if (isValidStatusCode(maybeStatus)) {
        status = maybeStatus;
        showUser = status < 500; // show message for 4xx errors by default
      }
    }
  } else if (typeof err === "string") {
    message = err;
    status = 400;
    showUser = true;
  }

  const body = showUser ? { message } : { message: INTERNAL_SERVER_ERROR };

  return { status, body, showUser, message };
}
