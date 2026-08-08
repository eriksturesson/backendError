import { BackendErrorHelperOptions, BackendErrorOptions, Severity } from "../interfaces/Types";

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

    if (typeof Error.captureStackTrace === "function") {
      Error.captureStackTrace(this, BackendError);
    }
  }

  // Ordered by HTTP status code (ascending)
  static BadRequest(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 400, severity: "warning", showUser: true, ...opts });
  }

  static Unauthorized(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 401, severity: "warning", showUser: true, ...opts });
  }

  static Forbidden(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 403, severity: "warning", showUser: true, ...opts });
  }

  static NotFound(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 404, severity: "warning", showUser: true, ...opts });
  }

  // 409 Conflict variants
  static Conflict(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 409, severity: "warning", showUser: true, ...opts });
  }

  // 422 Unprocessable / validation
  static UnprocessableEntity(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 422, severity: "warning", showUser: true, ...opts });
  }

  static FailedDependency(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 424, severity: "warning", showUser: true, ...opts });
  }

  static TooManyRequests(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 429, severity: "warning", showUser: true, ...opts });
  }

  // 5xx server errors
  static Internal(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 500, severity: "critical", showUser: false, ...opts });
  }

  static NotImplemented(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 501, severity: "error", showUser: true, ...opts });
  }

  static ExternalAPI(msg: string, code: number = 502, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code, severity: "critical", showUser: true, ...opts });
  }

  static ServiceUnavailable(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 503, severity: "critical", showUser: false, ...opts });
  }

  static GatewayTimeout(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 504, severity: "critical", showUser: false, ...opts });
  }

  static InsufficientStorage(msg: string, opts?: BackendErrorHelperOptions) {
    return new BackendError({ message: msg, code: 507, severity: "critical", showUser: false, ...opts });
  }
}
