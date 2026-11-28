# backend-error

![npm](https://img.shields.io/npm/v/backend-error)
![downloads](https://img.shields.io/npm/dm/backend-error)
![license](https://img.shields.io/npm/l/backend-error)

`backend-error` is a lightweight Node.js / TypeScript utility that formats all errors—custom or native—into standardized HTTP responses with correct status codes and user-friendly messages. The `httpErrorFormatter` ensures secure, consistent error output by controlling what is exposed to the frontend.

---

## 📦 Installation

```bash
npm install backend-error
```

---

## 🚀 Throw `BackendError`, catch with `httpErrorFormatter`

```ts
import { BackendError, httpErrorFormatter } from "backend-error";

app.post("/signup", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    const { email, id } = req.body;
    if (!auth) throw BackendError.Unauthorized("Missing auth token"); // 401, showUser:true
    if (!email) throw BackendError.BadRequest("Email is required"); // 400, showUser:true
    const user = await getUser(req.params.id);
    if (!user) throw BackendError.NotFound("User not found"); // 404, showUser:true

    // Normal logic...
  } catch (err) {
    const { status, body } = httpErrorFormatter(err); // Handles BackendError and native Error safely
    res.status(status).json(body);
  }
});
```

✅ No manual showUser checks — handled automatically by the formatter  
✅ Returns generic 500 for critical or unknown errors (or if `showUser` is false)  
✅ Formatter supports both BackendError instances and native Error objects  
✅ `httpErrorFormatter(err)` keeps working exactly as before if you call it on its own — the new second `options` argument is optional and only changes behavior when you pass it

> The httpErrorFormatter inspects any error, formats it consistently, and decides what message is safe to show to users.

---

## ✨ Custom BackendError creation

If you prefer, create your own error with full control including custom metadata:

```ts
const error = new BackendError({
  message: "Something went wrong",
  severity: "critical",
  showUser: true,
  code: 500,
  data: { context: "PaymentService", id: 12345 },
});
```

### Selected BackendError options

- `message`: Error message
- `code`: HTTP status code
- `showUser`: Whether to expose the message to frontend clients
- `severity`: "info" | "warning" | "error" | "critical"
- `data`: Optional metadata — **serialized directly into the JSON response** when `showUser` is true, so never put secrets, internal IDs, or raw DB rows in here for user-facing errors.
- `isOperational`: Marks whether this is an expected/handled condition (default `true`) or an unexpected programmer error. When explicitly set to `false`, `httpErrorFormatter` always hides the message and responds with a generic 500, regardless of `code`/`showUser`. Leave it at the default for anything raised via the static helpers below.
- `cause`: The underlying error this one was raised in response to ([`Error.cause`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause)). Useful for preserving the original error for server-side logging while still showing a safe message to the client.

---

## ⚙️ Static error helpers

Available helpers (status, showUser, severity):

```ts
BackendError.BadRequest("..."); // 400, showUser: true
BackendError.Unauthorized("..."); // 401, showUser: true
BackendError.Forbidden("..."); // 403, showUser: true
BackendError.NotFound("..."); // 404, showUser: true
BackendError.Conflict("..."); // 409, showUser: true
BackendError.UnprocessableEntity("..."); // 422, showUser: true
BackendError.FailedDependency("..."); // 424, showUser: true
BackendError.TooManyRequests("..."); // 429, showUser: true
BackendError.Internal("..."); // 500, showUser: false
BackendError.NotImplemented("..."); // 501, showUser: true
BackendError.ExternalAPI("..."); // 502, showUser: true
BackendError.ServiceUnavailable("..."); // 503, showUser: false
BackendError.GatewayTimeout("..."); // 504, showUser: false
BackendError.InsufficientStorage("..."); // 507, showUser: false
```

Notes:

- 4xx helpers generally have `showUser: true` so clients get actionable messages.
- 5xx helpers are usually `showUser: false` to avoid leaking internals, except `NotImplemented` and `ExternalAPI` which intentionally expose helpful client-facing messages.

### Overriding a helper's defaults

Every static helper accepts an optional second argument (`ExternalAPI`'s is third, after its status code) to override `data`, `severity`, `showUser`, `isOperational`, or `cause` without having to construct a `BackendError` by hand:

```ts
throw BackendError.BadRequest("Invalid email", { data: { field: "email" } });

throw BackendError.ExternalAPI("Payment provider timeout", 504, {
  data: { provider: "stripe" },
  cause: originalStripeError,
});
```

---

### External / upstream errors

Use `ExternalAPI` for failures originating from upstream services (Stripe, bank APIs, HR systems etc). It defaults to HTTP `502 Bad Gateway`, `showUser: true` (so the user gets a helpful message), and `severity: "critical"`.

Example:

```ts
try {
  // call an external API
  await chargeCard();
} catch (err) {
  // Indicate the error came from an external API — user can be informed
  throw BackendError.ExternalAPI("Payment provider unavailable"); // 502, showUser: true
}
```

---

## 🎁 `asyncHandler` — skip the try/catch entirely

If you're wrapping every controller in a try/catch just to call `httpErrorFormatter` in the `catch`, `asyncHandler` does that for you:

```ts
import { BackendError, asyncHandler } from "backend-error";

app.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) throw BackendError.BadRequest("Email is required");

    const user = await createUser(email);
    res.status(201).json(user);
  })
);
```

Use `asyncHandler(fn, { trustNativeStatus: false })` for controllers that handle untrusted third-party errors. This hides native errors and thrown strings while keeping intentional `BackendError` responses. If headers have already been sent, the error is passed to `next(err)` instead of writing a second response. The downstream error middleware remains responsible for safe logging.

Any thrown or rejected error inside the handler before headers are sent is caught, run through `httpErrorFormatter`, and sent as the response — same guarantee as the manual wrapper shown at the top of this README, with no boilerplate per controller. `asyncHandler` only relies on `res.status(code).json(body)`, so it works with Express (and anything that mirrors that API) without adding Express as a dependency of this package.

---

## 🙈 Non-operational errors

`isOperational` distinguishes an *expected* condition (bad input, missing resource — the default) from an *unexpected* one (a bug, a state that should never happen). Set it to `false` when you want `httpErrorFormatter` to treat the error as unsafe to expose, no matter what `code`/`showUser` say:

```ts
throw new BackendError({
  message: `Unreachable branch reached with status ${status}`,
  isOperational: false, // always formatted as a generic 500, message hidden from the client
});
```

This is additive: if you never set `isOperational`, nothing about your existing error handling changes — every static helper already defaults to `isOperational: true`.

---

## 🔒 Security considerations

- **`data` is not sanitized.** Anything you put in `data` is serialized straight into the JSON response when `showUser` is true. Don't put secrets, internal IDs, or raw database records in there for user-facing errors.
- **Native `Error.status`/`.code` and thrown strings are trusted by default.** When `httpErrorFormatter` receives a plain `Error` (not a `BackendError`) with a numeric `.status` or `.code` property, it trusts that value and shows `err.message` to the client for 4xx codes. This mirrors how many HTTP client/middleware libraries attach status codes to their errors, but it also means a third-party error's message reaches the client without you writing it. If you don't control what ends up in `.message` for errors flowing through a given code path, either convert them to a `BackendError` explicitly or opt out with `httpErrorFormatter(err, { trustNativeStatus: false })`, which always falls back to a generic 500 for anything that isn't a `BackendError`.
- **`httpErrorFormatter` never includes `err.stack`** in the returned `body`, only in the top-level `message` field of its return value — which is meant for your own server-side logging, not for sending to the client. Only send `body` (and `status`) in the HTTP response, as shown in every example above. The top-level `message` is the underlying message, not a sanitized message or a stack trace.

---

## 🧠 Manual error handling (if not using `httpErrorFormatter`)

```ts
import { BackendError } from "backend-error";

app.get("/user/:id", async (req, res) => {
  try {
    const user = null;
    if (!user) throw BackendError.NotFound("User not found");
    res.json(user);
  } catch (err) {
    if (err instanceof BackendError && err.showUser) {
      res.status(err.code ?? 400).json({ error: err.message });
    } else {
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
});
```

---

## 🧩 Types

The package re-exports TypeScript types so you get full typings when consuming the package. Import types like this:

```ts
import type { BackendErrorOptions, BackendErrorHelperOptions, HttpErrorFormatterOptions, Severity } from "backend-error";
```

For reference, the exported types look like:

```ts
export type Severity = "info" | "warning" | "error" | "critical";

export interface BackendErrorOptions {
  message: string;
  isOperational?: boolean;
  showUser?: boolean;
  severity?: Severity;
  code?: number;
  data?: any;
  cause?: unknown;
}

// Options accepted by BackendError's static helpers, e.g. BackendError.BadRequest(msg, opts)
export type BackendErrorHelperOptions = Partial<Omit<BackendErrorOptions, "message" | "code">>;

export interface HttpErrorFormatterOptions {
  trustNativeStatus?: boolean; // default: true
}
```

---

## 🎨 Works well with [error-drawings](https://www.npmjs.com/package/error-drawings)

![GitHub package.json version (master)](https://img.shields.io/github/package-json/v/eriksturesson/errorDrawings/master)
![npm downloads](https://img.shields.io/npm/dy/error-drawings?label=npm%20downloads)

```bash
npm install error-drawings
```

Use for dev-friendly terminal logs — with a bit of dramatic flair for critical errors:

```ts
import { BackendError, httpErrorFormatter } from "backend-error";
import drawLog from "error-drawings";

try {
  throw BackendError.Forbidden("No access to resource");
} catch (err) {
  const isCritical = !(err instanceof BackendError && err.isOperational) || err.code >= 500;
  if (isCritical) drawLog(err); // Dramatic terminal art for critical errors!

  const { status, body } = httpErrorFormatter(err);
  res.status(status).json(body);
}
```

---

## 🌐 Repo

[GitHub](https://github.com/eriksturesson/backendError)

Created by [@eriksturesson](https://eriksturesson.se)
