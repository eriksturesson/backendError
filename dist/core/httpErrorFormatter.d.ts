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
export declare function httpErrorFormatter(err: unknown, opts?: HttpErrorFormatterOptions): {
    status: number;
    body: Record<string, any>;
    showUser: boolean;
    message: string;
};
//# sourceMappingURL=httpErrorFormatter.d.ts.map