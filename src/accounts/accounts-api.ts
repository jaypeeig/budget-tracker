export type ApiResult<T> = { ok: true; data: T } | { ok: false; code: string; text: string };

/**
 * Calls the accounts API and turns every failure into text plus a code the person can quote:
 * the server's message and hint, HTTP_<status> for a non-JSON answer, NETWORK_ERROR offline.
 */
export async function callAccountsApi<T = unknown>(
  method: "POST" | "PUT" | "DELETE",
  url: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => undefined);
    if (!response.ok) {
      const failure = data?.error;
      return {
        ok: false,
        code: failure?.code ?? `HTTP_${response.status}`,
        text: [failure?.message ?? "The server answered with an error.", failure?.hint]
          .filter(Boolean)
          .join(" "),
      };
    }
    return { ok: true, data: data as T };
  } catch {
    return {
      ok: false,
      code: "NETWORK_ERROR",
      text: "Could not reach the server. Check your connection and try again.",
    };
  }
}
