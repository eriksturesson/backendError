"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpErrorFormatter = httpErrorFormatter;
const BackendError_1 = require("./BackendError");
function isValidStatusCode(code) {
    return typeof code === "number" && Number.isInteger(code) && code >= 100 && code <= 599;
}
const INTERNAL_SERVER_ERROR = "Internal Server Error";
function httpErrorFormatter(err, opts = {}) {
    var _a;
    const trustNativeStatus = (_a = opts.trustNativeStatus) !== null && _a !== void 0 ? _a : true;
    // Handle your custom BackendError type
    if (err instanceof BackendError_1.BackendError) {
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
            const maybeStatus = err.status || err.code;
            if (isValidStatusCode(maybeStatus)) {
                status = maybeStatus;
                showUser = status < 500; // show message for 4xx errors by default
            }
        }
    }
    else if (typeof err === "string") {
        message = err;
        if (trustNativeStatus) {
            status = 400;
            showUser = true;
        }
    }
    const body = showUser ? { message } : { message: INTERNAL_SERVER_ERROR };
    return { status, body, showUser, message };
}
//# sourceMappingURL=httpErrorFormatter.js.map