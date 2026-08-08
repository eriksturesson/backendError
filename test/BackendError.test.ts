import { describe, expect, it } from "vitest";
import { BackendError } from "../src/core/BackendError";

describe("BackendError", () => {
  it("defaults isOperational, showUser and severity when constructed directly", () => {
    const err = new BackendError({ message: "boom" });

    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe("BackendError");
    expect(err.message).toBe("boom");
    expect(err.isOperational).toBe(true);
    expect(err.showUser).toBe(true);
    expect(err.severity).toBe("error");
    expect(err.code).toBeUndefined();
    expect(err.data).toBeUndefined();
  });

  it("honors explicit options over defaults", () => {
    const err = new BackendError({
      message: "boom",
      isOperational: false,
      showUser: false,
      severity: "critical",
      code: 500,
      data: { field: "x" },
    });

    expect(err.isOperational).toBe(false);
    expect(err.showUser).toBe(false);
    expect(err.severity).toBe("critical");
    expect(err.code).toBe(500);
    expect(err.data).toEqual({ field: "x" });
  });

  it("supports Error.cause for chaining the underlying error", () => {
    const cause = new Error("upstream failure");
    const err = new BackendError({ message: "wrapped", cause });

    expect(err.cause).toBe(cause);
  });

  it.each([
    ["BadRequest", 400, "warning", true],
    ["Unauthorized", 401, "warning", true],
    ["Forbidden", 403, "warning", true],
    ["NotFound", 404, "warning", true],
    ["Conflict", 409, "warning", true],
    ["UnprocessableEntity", 422, "warning", true],
    ["FailedDependency", 424, "warning", true],
    ["TooManyRequests", 429, "warning", true],
    ["Internal", 500, "critical", false],
    ["NotImplemented", 501, "error", true],
    ["ServiceUnavailable", 503, "critical", false],
    ["GatewayTimeout", 504, "critical", false],
    ["InsufficientStorage", 507, "critical", false],
  ] as const)("%s helper sets code %i, severity %s, showUser %s", (helper, code, severity, showUser) => {
    const err = (BackendError as any)[helper]("msg");

    expect(err).toBeInstanceOf(BackendError);
    expect(err.code).toBe(code);
    expect(err.severity).toBe(severity);
    expect(err.showUser).toBe(showUser);
    expect(err.isOperational).toBe(true);
  });

  it("ExternalAPI defaults to 502 but accepts a custom status code", () => {
    expect(BackendError.ExternalAPI("down").code).toBe(502);
    expect(BackendError.ExternalAPI("down", 503).code).toBe(503);
    expect(BackendError.ExternalAPI("down").severity).toBe("critical");
    expect(BackendError.ExternalAPI("down").showUser).toBe(true);
  });

  it("static helpers accept an opts override for data/severity/showUser/isOperational", () => {
    const err = BackendError.BadRequest("invalid email", {
      data: { field: "email" },
      severity: "info",
      showUser: false,
      isOperational: false,
    });

    expect(err.code).toBe(400);
    expect(err.data).toEqual({ field: "email" });
    expect(err.severity).toBe("info");
    expect(err.showUser).toBe(false);
    expect(err.isOperational).toBe(false);
  });

  it("ExternalAPI accepts both a custom status code and an opts override", () => {
    const err = BackendError.ExternalAPI("timeout", 504, { data: { provider: "stripe" } });

    expect(err.code).toBe(504);
    expect(err.data).toEqual({ provider: "stripe" });
  });
});
