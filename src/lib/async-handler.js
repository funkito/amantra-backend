/**
 * Wrap async route handlers to forward rejected promises into the central error middleware.
 */
export function asyncHandler(handler) {
  return function wrappedAsyncHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
