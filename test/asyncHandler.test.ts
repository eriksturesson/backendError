import { describe, expect, it, vi } from "vitest";
import { asyncHandler } from "../src/core/asyncHandler";
import { BackendError } from "../src/core/BackendError";

function mockRes() {
  const res: any = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("asyncHandler", () => {
  it("calls through to the wrapped handler on success without touching res", async () => {
    const res = mockRes();
    const handler = asyncHandler(async (_req, res) => {
      res.status(200).json({ ok: true });
    });

    await handler({}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });

  it("catches a thrown BackendError and formats it onto the response", async () => {
    const res = mockRes();
    const handler = asyncHandler(async () => {
      throw BackendError.NotFound("User not found");
    });

    await handler({}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "User not found",
      code: 404,
      severity: "warning",
    });
  });

  it("catches a rejected promise from a native Error and hides it as a generic 500", async () => {
    const res = mockRes();
    const handler = asyncHandler(async () => {
      await Promise.reject(new Error("unexpected"));
    });

    await handler({}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Internal Server Error" });
  });
});

it("passes strict options through without hiding intentional BackendErrors", async () => {
  const res = mockRes();
  const handler = asyncHandler(async () => { throw "private-marker"; }, { trustNativeStatus: false });
  await handler({}, res, vi.fn());
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({ message: "Internal Server Error" });
  const expected = asyncHandler(async () => { throw BackendError.BadRequest("Expected"); }, { trustNativeStatus: false });
  await expected({}, res, vi.fn());
  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({ message: "Expected", code: 400, severity: "warning" });
});

it("delegates after headers are sent instead of writing a second response", async () => {
  const res = mockRes();
  res.headersSent = true;
  const next = vi.fn();
  const err = new Error("stream failed");
  await asyncHandler(async () => { throw err; })({}, res, next);
  expect(next).toHaveBeenCalledWith(err);
  expect(res.status).not.toHaveBeenCalled();
  expect(res.json).not.toHaveBeenCalled();
});
