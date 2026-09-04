import { BackendErrorHelperOptions, BackendErrorOptions, Severity } from "../interfaces/Types";

// V8-only (Node, Chrome); not part of the standard ErrorConstructor type, so
// it's typed locally instead of depending on @types/node's global augmentation.
type V8ErrorConstructor = { captureStackTrace?: (targetObject: object, constructorOpt?: Function) => void };

/**
 * A structured, HTTP-aware error type. Extends the native `Error` with
 * operational flags (`isOperational`/`showUser`), a `severity`, an optional
 * HTTP `status` `code`, and optional `data` payload. Provides static factory
 * helpers for common HTTP statuses.
 */
export class BackendError extends Error {
  public isOperational: boolean;
  public showUser: boolean;
  public severity: Severity;
  public code?: number;
  public data?: any;

  constructor(options: BackendErrorOptions) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "BackendError";

    this.isOperational = options.isOperational ?? true;
    this.showUser = options.showUser ?? true;
    this.severity = options.severity ?? "error";
    this.code = options.code;
    this.data = options.data;

    Object.setPrototypeOf(this, BackendError.prototype);

    const v8Error = Error as unknown as V8ErrorConstructor;
    if (typeof v8Error.captureStackTrace === "function") {
      v8Error.captureStackTrace(this, BackendError);
    }
  }

  // Ordered by HTTP status code (ascending)
  /** Creates a 400 Bad Request `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static BadRequest(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 400, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 401 Unauthorized `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static Unauthorized(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 401, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 403 Forbidden `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static Forbidden(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 403, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 404 Not Found `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static NotFound(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 404, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 409 Conflict `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static Conflict(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 409, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 422 Unprocessable Entity (validation) `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static UnprocessableEntity(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 422, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 424 Failed Dependency `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static FailedDependency(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 424, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 429 Too Many Requests `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static TooManyRequests(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 429, severity: "warning", showUser: true, ...opts });
  }

  /** Creates a 500 Internal Server Error `BackendError` (hidden from the user by default). @param msg error message @param opts optional overrides @returns the error */
  static Internal(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 500, severity: "critical", showUser: false, ...opts });
  }

  /** Creates a 501 Not Implemented `BackendError`. @param msg error message @param opts optional overrides @returns the error */
  static NotImplemented(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 501, severity: "error", showUser: true, ...opts });
  }

  /** Creates a downstream/external API failure `BackendError` (defaults to 502). @param msg error message @param code HTTP status code, defaults to 502 @param opts optional overrides @returns the error */
  static ExternalAPI(msg: string, code: number = 502, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code, severity: "critical", showUser: true, ...opts });
  }

  /** Creates a 503 Service Unavailable `BackendError` (hidden from the user by default). @param msg error message @param opts optional overrides @returns the error */
  static ServiceUnavailable(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 503, severity: "critical", showUser: false, ...opts });
  }

  /** Creates a 504 Gateway Timeout `BackendError` (hidden from the user by default). @param msg error message @param opts optional overrides @returns the error */
  static GatewayTimeout(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 504, severity: "critical", showUser: false, ...opts });
  }

  /** Creates a 507 Insufficient Storage `BackendError` (hidden from the user by default). @param msg error message @param opts optional overrides @returns the error */
  static InsufficientStorage(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 507, severity: "critical", showUser: false, ...opts });
  }
}
