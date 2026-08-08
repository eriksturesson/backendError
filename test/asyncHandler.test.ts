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
