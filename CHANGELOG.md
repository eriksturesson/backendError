# Changelog

All notable changes to this project will be documented in this file.

## [1.3.1] - Unreleased

- Strict formatter mode now also hides thrown strings, as documented. Default behavior is unchanged.
- `asyncHandler(fn, options)` forwards formatter options and delegates to `next(err)` when headers have already been sent.

## [1.3.0] - 2026-08-08

Fully backward compatible — no changes are required for existing code, including code that calls `httpErrorFormatter(err)` on its own outside the try/catch wrapper shown in the README.

### Added

- `BackendError.TooManyRequests` helper (HTTP `429`, `showUser: true`, `severity: "warning"`).
- Every static helper (`BadRequest`, `NotFound`, `ExternalAPI`, ...) now accepts an optional trailing `opts` argument to override `data`, `severity`, `showUser`, `isOperational`, or `cause` without constructing a `BackendError` manually.
- `cause` option on `BackendErrorOptions`, forwarded to the native `Error` cause chain — lets you preserve the original error for logging while still controlling what's shown to the client.
- `asyncHandler(fn)` — wraps an async Express-style controller, catching any thrown/rejected error, formatting it with `httpErrorFormatter`, and sending the response. Removes the need for a manual try/catch in every controller. Duck-typed against `res.status().json()`, so it doesn't add Express as a dependency.
- `httpErrorFormatter(err, { trustNativeStatus: false })` — new optional second argument. When `trustNativeStatus` is `false`, native (non-`BackendError`) errors always fall back to a generic 500 instead of trusting a `.status`/`.code` field on the error object. Defaults to `true`, preserving existing behavior.
- `BackendErrorHelperOptions` and `HttpErrorFormatterOptions` exported types.
- A vitest test suite covering `BackendError`, `httpErrorFormatter`, and `asyncHandler` (previously the package had no automated tests at all — the old `test` script pointed at a file that never existed).

### Changed

- `httpErrorFormatter` now always returns a hidden generic 500 for a `BackendError` with `isOperational` explicitly set to `false`, regardless of its `code`/`showUser`. This is additive: `isOperational` defaults to `true` and no static helper sets it to `false`, so this only takes effect if you explicitly opt in.
- `BackendError` now calls `Error.captureStackTrace` (when available) for cleaner stack traces that exclude the constructor frame.

### Fixed

- Upgraded the `typescript` devDependency from 4.9.5 to 7.x (`moduleResolution`/`module` updated from the removed `node` to `Node16` accordingly) and `@types/node` to 22.20.1. Purely a build-time change — compiled output is still plain CommonJS, unchanged for consumers.
- Removed `dotenv`, `security-reporter`, and `typescript` from `dependencies` — none of them are used by the library's source, so every consumer was unnecessarily installing them (including `security-reporter`'s own optional `puppeteer` dependency) as transitive production dependencies. `typescript` moved to `devDependencies`; the rest were dropped entirely. `backend-error` now ships with zero runtime dependencies.
- Fixed the `test` script, which pointed at a `src/test/test.ts` file that never existed in this repository.
- Removed a stray duplicate `dist/types/` declaration tree left over from a previous build config; `dist/*.d.ts` next to their `.js` files (as pointed to by `"types"` in `package.json`) were already sufficient.

## [1.2.2] - 2026-02-12

### Added

- `FailedDependency` helper on `BackendError` for multi-step/dependent failures (HTTP `424`, `showUser: true`, `severity: "warning"`).
- `InsufficientStorage` helper for storage-related server errors (HTTP `507`, `showUser: false`, `severity: "critical"`).
- `NotImplemented` helper for unimplemented API functionality (HTTP `501`, `showUser: true`, `severity: "error"`).
- `GatewayTimeout` helper for upstream timeouts (HTTP `504`, `showUser: false`, `severity: "critical"`).

### Fixed

- Emit TypeScript declarations into `dist` to ensure published typings match the compiled `dist` output.

### Changed

- ExternalAPI default severity changed to `"critical"` (was `"warning"`).

## [1.2.1] - 2026-02-10

### Docs

- Documentation: small README updates (ExternalAPI example, clarify exported types).

## [1.2.0] - 2026-02-10

### Added

- Added `ExternalAPI` helper on `BackendError` for upstream/external service errors (default `502 Bad Gateway`, `showUser: true`, `severity: "warning").

## [1.1.3] - 2026-02-10

### Fixed

- Bumped patch version and fixed TypeScript build/config issues.

## [1.1.2] - 2025-06-24

### Changed

- The engines in package.json was to strict, only `"node": ">=16"` needed.

## [1.1.1] - 2025-06-17

### Changed

- Improved readme

## [1.1.0] - 2025-06-12

### Fixed

- Refactored `httpErrorFormatter` to accept the error directly as an argument `httpErrorFormatter(err)` instead of an object `httpErrorFormatter({ err })`, improving usability and simplifying the helper.
- Removed unnecessary async keyword from `httpErrorFormatter` function since no asynchronous operations are performed, enhancing clarity and performance.
- Updated README to include usage examples for the `error-drawings` package, providing clearer documentation and better onboarding for new users.

## [1.0.4] - 2025-06-11

### Fixed

- Built project 1.0.3

## [1.0.3] - 2025-06-11

### Changed

- `httpErrorFormatter` no longer JSON stringifies the returned `body`.  
  Now `body` is a plain object, ready to be sent as JSON directly.

## [1.0.2] - 2025-06-11

### Changed

- `httpErrorFormatter` now returns `message` and `showUser` in addition to `status` and `body`.
- When using `BackendErrorOptions` with a `data` property and `showUser` set to `true`, `httpErrorFormatter` includes the input `data` in the returned `body`.

## [1.0.1] - 2025-06-11

### Changed

- Improved README
- Bumped version to 1.0.0 to mark production readiness
- Removed `npm`from dependencies

## [0.0.6] - 2025-06-10

### Changed

- Changed package name from @eriksturesson/backend-error to backend-error (without @eriksturesson/)

## [0.0.5] - 2025-06-03

### Fixed

- Built the 0.0.4 version

## [0.0.4] - 2025-06-03

### Added

- `httpErrorFormatter` added to give body and status (but not headers) to send http response

## [0.0.3] - 2025-06-03

### Fixed

- Readme has correct shield
- Dist folder added

## [0.0.2] - 2025-05-30

### Fixed

- Readme is correct

## [0.0.1] - 2025-05-30

### Added

- Initial release with core `BackendError` class
