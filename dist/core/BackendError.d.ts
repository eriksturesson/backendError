import { BackendErrorHelperOptions, BackendErrorOptions, Severity } from "../interfaces/Types";
export declare class BackendError extends Error {
    isOperational: boolean;
    showUser: boolean;
    severity: Severity;
    code?: number;
    data?: any;
    constructor(options: BackendErrorOptions);
    static BadRequest(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static Unauthorized(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static Forbidden(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static NotFound(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static Conflict(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static UnprocessableEntity(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static FailedDependency(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static TooManyRequests(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static Internal(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static NotImplemented(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static ExternalAPI(msg: string, code?: number, opts?: BackendErrorHelperOptions): BackendError;
    static ServiceUnavailable(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static GatewayTimeout(msg: string, opts?: BackendErrorHelperOptions): BackendError;
    static InsufficientStorage(msg: string, opts?: BackendErrorHelperOptions): BackendError;
}
//# sourceMappingURL=BackendError.d.ts.map