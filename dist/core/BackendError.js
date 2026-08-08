"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackendError = void 0;
class BackendError extends Error {
    constructor(options) {
        var _a, _b, _c;
        super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
        this.name = "BackendError";
        this.isOperational = (_a = options.isOperational) !== null && _a !== void 0 ? _a : true;
        this.showUser = (_b = options.showUser) !== null && _b !== void 0 ? _b : true;
        this.severity = (_c = options.severity) !== null && _c !== void 0 ? _c : "error";
        this.code = options.code;
        this.data = options.data;
        Object.setPrototypeOf(this, BackendError.prototype);
        const v8Error = Error;
        if (typeof v8Error.captureStackTrace === "function") {
            v8Error.captureStackTrace(this, BackendError);
        }
    }
    // Ordered by HTTP status code (ascending)
    static BadRequest(msg, opts) {
        return new BackendError({ message: msg, code: 400, severity: "warning", showUser: true, ...opts });
    }
    static Unauthorized(msg, opts) {
        return new BackendError({ message: msg, code: 401, severity: "warning", showUser: true, ...opts });
    }
    static Forbidden(msg, opts) {
        return new BackendError({ message: msg, code: 403, severity: "warning", showUser: true, ...opts });
    }
    static NotFound(msg, opts) {
        return new BackendError({ message: msg, code: 404, severity: "warning", showUser: true, ...opts });
    }
    // 409 Conflict variants
    static Conflict(msg, opts) {
        return new BackendError({ message: msg, code: 409, severity: "warning", showUser: true, ...opts });
    }
    // 422 Unprocessable / validation
    static UnprocessableEntity(msg, opts) {
        return new BackendError({ message: msg, code: 422, severity: "warning", showUser: true, ...opts });
    }
    static FailedDependency(msg, opts) {
        return new BackendError({ message: msg, code: 424, severity: "warning", showUser: true, ...opts });
    }
    static TooManyRequests(msg, opts) {
        return new BackendError({ message: msg, code: 429, severity: "warning", showUser: true, ...opts });
    }
    // 5xx server errors
    static Internal(msg, opts) {
        return new BackendError({ message: msg, code: 500, severity: "critical", showUser: false, ...opts });
    }
    static NotImplemented(msg, opts) {
        return new BackendError({ message: msg, code: 501, severity: "error", showUser: true, ...opts });
    }
    static ExternalAPI(msg, code = 502, opts) {
        return new BackendError({ message: msg, code, severity: "critical", showUser: true, ...opts });
    }
    static ServiceUnavailable(msg, opts) {
        return new BackendError({ message: msg, code: 503, severity: "critical", showUser: false, ...opts });
    }
    static GatewayTimeout(msg, opts) {
        return new BackendError({ message: msg, code: 504, severity: "critical", showUser: false, ...opts });
    }
    static InsufficientStorage(msg, opts) {
        return new BackendError({ message: msg, code: 507, severity: "critical", showUser: false, ...opts });
    }
}
exports.BackendError = BackendError;
//# sourceMappingURL=BackendError.js.map