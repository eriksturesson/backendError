export type Severity = "info" | "warning" | "error" | "critical";
export interface BackendErrorOptions {
    message: string;
    /**
     * Marks whether this is an expected/handled condition (default: true) or an
     * unexpected programmer error. When explicitly set to `false`,
     * `httpErrorFormatter` always hides the message from the client and
     * responds with a generic 500, regardless of `code`/`showUser`.
     */
    isOperational?: boolean;
    showUser?: boolean;
    severity?: Severity;
    code?: number;
    data?: any;
    /** Underlying error this one was raised in response to (ES2022 `Error.cause`). */
    cause?: unknown;
}
/** Options accepted by BackendError's static helpers (e.g. `BackendError.BadRequest`) to override their defaults. */
export type BackendErrorHelperOptions = Partial<Omit<BackendErrorOptions, "message" | "code">>;
//# sourceMappingURL=Types.d.ts.map