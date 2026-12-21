// The one shape every answer has: API routes and server actions, both portals.
// Nothing else builds an answer by hand.
//
//   { hasError, error: { error_code, error_type, message }, data, request_id }
//
// Backend only. Screens may use the types.

export type ApiError = {
  /** The same number as the HTTP status */
  error_code: number;
  /** S = success, E = error */
  error_type: "S" | "E";
  message: string;
  /** More about what went wrong, e.g. which fields */
  [detail: string]: unknown;
};

export type ApiResult<T extends object = object> =
  | { hasError: false; error: ApiError; data: T; request_id: string }
  | { hasError: true; error: ApiError; data: Record<string, never>; request_id: string };

const newRequestId = () => crypto.randomUUID().slice(0, 8);

/** It worked. `data` is always an object: put a list inside one. */
export function success<T extends object>(data: T, message = "Success", code = 200): ApiResult<T> {
  return { hasError: false, error: { error_code: code, error_type: "S", message }, data, request_id: newRequestId() };
}

/** It didn't. `message` is shown to people, so say it in plain words. */
export function failure(code: number, message: string, details: Record<string, unknown> = {}): ApiResult<never> {
  return { hasError: true, error: { ...details, error_code: code, error_type: "E", message }, data: {}, request_id: newRequestId() };
}

/** An answer as an HTTP response, for API routes */
export function respond(result: ApiResult, headers?: HeadersInit): Response {
  const all = new Headers(headers);
  all.set("Cache-Control", "no-store");
  return Response.json(result, { status: result.error.error_code, headers: all });
}

/** Turns a crash into a plain 500. The real error goes only to the log, under the same request_id. */
export function crashed(error: unknown): ApiResult<never> {
  const result = failure(500, "Internal Server Error");
  console.error(`[${result.request_id}]`, error);
  return result;
}
