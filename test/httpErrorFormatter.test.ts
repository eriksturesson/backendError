import { describe, expect, it } from "vitest";
import { BackendError } from "../src/core/BackendError";
import { httpErrorFormatter } from "../src/core/httpErrorFormatter";

describe("httpErrorFormatter — BackendError", () => {
  it("exposes message, data, code and severity when showUser is true", () => {
    const err = BackendError.BadRequest("Email is required");
    const result = httpErrorFormatter(err);

    expect(result.status).toBe(400);
    expect(result.showUser).toBe(true);
    expect(result.body).toEqual({ message: "Email is required", code: 400, severity: "warning" });
  });

  it("includes data in the body when present and showUser is true", () => {
    const err = BackendError.BadRequest("Invalid field", { data: { field: "email" } });
    const result = httpErrorFormatter(err);

    expect(result.body).toEqual({
      message: "Invalid field",
      data: { field: "email" },
      code: 400,
      severity: "warning",
    });
  });

  it("hides the message and returns a generic body when showUser is false", () => {
    const err = BackendError.Internal("db connection string leaked here");
    const result = httpErrorFormatter(err);

    expect(result.status).toBe(500);
    expect(result.showUser).toBe(false);
    expect(result.body).toEqual({ message: "Internal Server Error" });
    // message is still returned at the top level for server-side logging
    expect(result.message).toBe("db connection string leaked here");
  });

  it("falls back to 400 when code is missing or out of range", () => {
    expect(httpErrorFormatter(new BackendError({ message: "x" })).status).toBe(400);
    expect(httpErrorFormatter(new BackendError({ message: "x", code: 9999 })).status).toBe(400);
  });

  it("always hides the message when isOperational is explicitly false, regardless of showUser/code", () => {
    const err = new BackendError({
      message: "unexpected bug detail",
      isOperational: false,
      showUser: true,
      code: 400,
    });
    const result = httpErrorFormatter(err);

    expect(result.status).toBe(500);
    expect(result.showUser).toBe(false);
    expect(result.body).toEqual({ message: "Internal Server Error" });
  });

  it("does not change behavior when isOperational is left at its default (true)", () => {
    const err = BackendError.BadRequest("Email is required");
    expect(err.isOperational).toBe(true);
    expect(httpErrorFormatter(err).showUser).toBe(true);
  });
});

describe("httpErrorFormatter — native Error", () => {
  it("defaults to a generic 500 for a plain Error", () => {
    const result = httpErrorFormatter(new Error("db is down"));

    expect(result.status).toBe(500);
    expect(result.showUser).toBe(false);
    expect(result.body).toEqual({ message: "Internal Server Error" });
    expect(result.message).toBe("db is down");
  });

  it("trusts a numeric .status field for 4xx by default (existing/back-compat behavior)", () => {
    const err: any = new Error("Not found");
    err.status = 404;
    const result = httpErrorFormatter(err);

    expect(result.status).toBe(404);
    expect(result.showUser).toBe(true);
    expect(result.body).toEqual({ message: "Not found" });
  });

  it("trusts a numeric .code field for 4xx by default", () => {
    const err: any = new Error("Bad input");
    err.code = 400;
    expect(httpErrorFormatter(err).status).toBe(400);
  });

  it("ignores non-numeric .code fields (e.g. Node system errors like ENOENT)", () => {
    const err: any = new Error("no such file");
    err.code = "ENOENT";
    const result = httpErrorFormatter(err);

    expect(result.status).toBe(500);
    expect(result.showUser).toBe(false);
  });

  it("does not trust .status/.code when trustNativeStatus is false", () => {
    const err: any = new Error("Not found");
    err.status = 404;
    const result = httpErrorFormatter(err, { trustNativeStatus: false });

    expect(result.status).toBe(500);
    expect(result.showUser).toBe(false);
    expect(result.body).toEqual({ message: "Internal Server Error" });
  });

  it("still returns BackendError results correctly when called with the options param omitted", () => {
    // Guards against a signature change silently breaking existing single-arg callers.
    const result = httpErrorFormatter(BackendError.NotFound("nope"));
    expect(result.status).toBe(404);
  });
});

describe("httpErrorFormatter — strings and unknowns", () => {
  it("treats a thrown string as a 400 shown to the user", () => {
    const result = httpErrorFormatter("plain string error");
    expect(result.status).toBe(400);
    expect(result.showUser).toBe(true);
    expect(result.body).toEqual({ message: "plain string error" });
  });

  it.each([null, undefined, 42, { some: "object" }, [1, 2, 3]])(
    "defaults to a hidden 500 for unrecognized value %p",
    (value) => {
      const result = httpErrorFormatter(value);
      expect(result.status).toBe(500);
      expect(result.showUser).toBe(false);
      expect(result.body).toEqual({ message: "Internal Server Error" });
    }
  );
});

it("strict mode hides thrown strings while preserving the legacy default", () => {
  expect(httpErrorFormatter("private-marker", { trustNativeStatus: false })).toEqual({
    status: 500, body: { message: "Internal Server Error" }, showUser: false, message: "private-marker",
  });
  expect(httpErrorFormatter("legacy").status).toBe(400);
});
