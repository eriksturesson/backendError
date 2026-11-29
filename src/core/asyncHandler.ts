import { httpErrorFormatter, type HttpErrorFormatterOptions } from "./httpErrorFormatter";

type ExpressLikeRequest = any;
type ExpressLikeResponse = { headersSent?: boolean; status: (code: number) => { json: (body: any) => any } };
type ExpressLikeNext = (err?: any) => void;
type ExpressLikeHandler = (
  req: ExpressLikeRequest,
  res: ExpressLikeResponse,
  next: ExpressLikeNext
) => any;

/**
 * Wraps an async Express-style controller so any thrown/rejected error is
 * caught, formatted with `httpErrorFormatter`, and sent as the HTTP
 * response — replacing a manual try/catch + httpErrorFormatter block in
 * every controller. Only depends on the res.status().json() shape, so it
 * works with Express and any framework that mirrors that API without a
 * hard dependency on Express's types.
 */
export function asyncHandler(fn: ExpressLikeHandler, opts: HttpErrorFormatterOptions = {}): ExpressLikeHandler {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (err) {
      if (res.headersSent) {
        return next(err);
      }
      const { status, body } = httpErrorFormatter(err, opts);
      res.status(status).json(body);
    }
  };
}
