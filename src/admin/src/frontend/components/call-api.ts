// Calls one of the admin's own API routes. Always gives back our response
// structure, also when the network is down, so callers only check hasError.
import type { ApiResult } from "@peyyala/api/response";

/** What a call answers when the server can't be reached */
export const unreachable = (): ApiResult<never> => ({
  hasError: true,
  error: { error_code: 503, error_type: "E", message: "Can't reach the server. Check your connection and try again." },
  data: {},
  request_id: "",
});

export async function callApi<T extends object = object>(path: string, body?: object): Promise<ApiResult<T>> {
  try {
    const answer = await fetch(path, body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await answer.json();
  } catch {
    return unreachable();
  }
}
