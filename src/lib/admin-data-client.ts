type JsonRecord = Record<string, unknown>;

type CacheEntry<T> = { value: T; expiresAt: number };

const overviewCache = new Map<string, CacheEntry<JsonRecord>>();
const overviewRequests = new Map<string, Promise<JsonRecord>>();
let crmCache: CacheEntry<JsonRecord[]> | null = null;
let crmRequest: Promise<JsonRecord[]> | null = null;

function adminToken() {
  return typeof window === "undefined" ? "" : window.localStorage.getItem("cr_adminToken") || "";
}

async function readJson(response: Response, fallback: string) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof body?.message === "string" ? body.message : fallback);
  return body as JsonRecord;
}

export function fetchAdminOverview(date: string, options: { force?: boolean; signal?: AbortSignal } = {}) {
  const key = date || "today";
  const cached = overviewCache.get(key);
  if (!options.force && cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.value);
  if (!options.force && overviewRequests.has(key)) return overviewRequests.get(key)!;

  const request = fetch(`/api/admin/overview?date=${encodeURIComponent(date)}`, {
    headers: { Authorization: `Bearer ${adminToken()}` },
    cache: "no-store",
    signal: options.signal,
  }).then((response) => readJson(response, "Unable to load live overview."));

  overviewRequests.set(key, request);
  return request.then((value) => {
    overviewCache.set(key, { value, expiresAt: Date.now() + 15_000 });
    return value;
  }).finally(() => overviewRequests.delete(key));
}

export function clearAdminDataCache() {
  overviewCache.clear();
  crmCache = null;
}

export function fetchCrmCustomers(options: { force?: boolean } = {}) {
  if (!options.force && crmCache && crmCache.expiresAt > Date.now()) return Promise.resolve(crmCache.value);
  if (!options.force && crmRequest) return crmRequest;

  crmRequest = fetch("/api/admin/crm/customers", {
    headers: { Authorization: `Bearer ${adminToken()}` },
    cache: "no-store",
  }).then(async (response) => {
    const body = await response.json().catch(() => ({})) as JsonRecord;
    if (!response.ok) throw new Error(typeof body.message === "string" ? body.message : "Unable to load CRM records.");
    const records = Array.isArray(body.records) ? body.records : Array.isArray(body.customers) ? body.customers : Array.isArray(body.data) ? body.data : [];
    return records.filter((record): record is JsonRecord => Boolean(record && typeof record === "object"));
  }).then((records) => {
    crmCache = { value: records, expiresAt: Date.now() + 30_000 };
    return records;
  }).finally(() => { crmRequest = null; });

  return crmRequest;
}
