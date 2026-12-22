// Calls one of the admin's own API routes. Always gives back our response
// structure, also when the network is down, so callers only check hasError.
import type { ApiResult } from "@peyyala/api/response";

/** A no that never reached the server */
const no = (error: { error_code: number; message: string; field?: string }): ApiResult<never> => ({ hasError: true, error: { error_type: "E", ...error }, data: {}, request_id: "" });

/** What a call answers when the server can't be reached */
export const unreachable = () => no({ error_code: 503, message: "Can't reach the server. Check your connection and try again." });

/** Something in a form is wrong, seen before sending it */
export const wrong = (message: string, field: string) => no({ error_code: 400, message, field });

export async function callApi<T extends object = object>(path: string, body?: object): Promise<ApiResult<T>> {
  try {
    const answer = await fetch(path, body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await answer.json();
  } catch {
    return unreachable();
  }
}
