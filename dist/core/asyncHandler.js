"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = void 0;
const httpErrorFormatter_1 = require("./httpErrorFormatter");
/**
 * Wraps an async Express-style controller so any thrown/rejected error is
 * caught, formatted with `httpErrorFormatter`, and sent as the HTTP
 * response — replacing a manual try/catch + httpErrorFormatter block in
 * every controller. Only depends on the res.status().json() shape, so it
 * works with Express and any framework that mirrors that API without a
 * hard dependency on Express's types.
 */
function asyncHandler(fn) {
    return async (req, res, next) => {
        try {
            await fn(req, res, next);
        }
        catch (err) {
            const { status, body } = (0, httpErrorFormatter_1.httpErrorFormatter)(err);
            res.status(status).json(body);
        }
    };
}
exports.asyncHandler = asyncHandler;
//# sourceMappingURL=asyncHandler.js.map