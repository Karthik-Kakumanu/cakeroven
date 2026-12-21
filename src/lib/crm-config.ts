/** Server-side CRM connection settings. Keep the public rewards UI URL separate. */
export const CRM_BACKEND_DEFAULT = "https://cakeroven-crm-backend.onrender.com";

export function getCrmBackendUrl() {
  return (
    process.env.CRM_API_BASE_URL ||
    process.env.CRM_API_BASE ||
    process.env.NEXT_PUBLIC_CRM_API_BASE ||
    CRM_BACKEND_DEFAULT
  ).trim().replace(/\/$/, "");
}

export async function fetchCrm(path: string, init: RequestInit = {}, timeoutMs = 30_000) {
  const url = `${getCrmBackendUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  let lastError: unknown;

  // Render services can need a few seconds to wake up. Retry only transient
  // failures; authentication and validation responses should return directly.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (![502, 503, 504].includes(response.status) || attempt === 1) return response;
      if (response.body) await response.body.cancel().catch(() => undefined);
    } catch (error) {
      lastError = error;
      if (attempt === 1) throw error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("CRM request failed.");
}
