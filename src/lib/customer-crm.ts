import { getCrmServiceAuthorization } from "@/lib/admin-server";
import { normalizeCustomerPhone } from "@/lib/customer-auth";

const baseUrl = () => (process.env.CRM_API_BASE_URL || "https://cakeroven-crm-backend.onrender.com").replace(/\/$/, "");

export type CrmCard = { name: string; phone: string; dob?: string; memberCode: string; currentStamps: number; totalRewards: number; history?: unknown; raw?: unknown };

const crmLookupCache = new Map<string, { expiresAt: number; card: CrmCard | null }>();
const crmInflight = new Map<string, Promise<CrmCard | null>>();

export function mapCrmCard(value: unknown, phone: string): CrmCard {
  const data = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const number = (keys: string[]) => { for (const key of keys) if (typeof data[key] === "number" || typeof data[key] === "string") return Number(data[key]) || 0; return 0; };
  return {
    name: String(data.name || "Cake Roven customer"), phone: `+91 ${normalizeCustomerPhone(data.phone || phone)}`, dob: typeof (data.dob || data.date_of_birth || data.birth_date) === "string" ? String(data.dob || data.date_of_birth || data.birth_date) : undefined,
    memberCode: String(data.memberCode || data.member_code || data.code || ""),
    currentStamps: number(["currentStamps", "current_stamps", "stamps", "stampCount"]),
    totalRewards: number(["totalRewards", "total_rewards", "rewards", "rewardCount"]),
    history: data.history || data.stamp_history || data.stampHistory, raw: value,
  };
}

export async function lookupCrmCustomer(phoneValue: unknown) {
  const phone = normalizeCustomerPhone(phoneValue);
  if (phone.length !== 10) return null;
  const cached = crmLookupCache.get(phone);
  if (cached && cached.expiresAt > Date.now()) return cached.card;
  const existing = crmInflight.get(phone);
  if (existing) return existing;

  const request = (async () => {
    try {
      const response = await fetch(`${baseUrl()}/api/customer/login-by-phone`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }), cache: "no-store", signal: AbortSignal.timeout(3500) });
      if (response.status === 404) {
        crmLookupCache.set(phone, { expiresAt: Date.now() + 15_000, card: null });
        return null;
      }
      if (!response.ok) throw new Error(`CRM lookup failed (${response.status})`);
      const body = await response.json() as { card?: unknown; customer?: unknown };
      const card = mapCrmCard(body.card || body.customer || body, phone);
      crmLookupCache.set(phone, { expiresAt: Date.now() + 60_000, card });
      return card;
    } catch (error) {
      console.warn("CRM customer lookup unavailable; using local loyalty snapshot", error);
      crmLookupCache.set(phone, { expiresAt: Date.now() + 5_000, card: null });
      return null;
    } finally {
      crmInflight.delete(phone);
    }
  })();
  crmInflight.set(phone, request);
  return request;
}

export async function enrollCrmCustomer(input: { name: string; phone: string; email?: string; dob?: string }) {
  const path = process.env.CRM_CUSTOMER_CREATE_PATH;
  if (!path) return false;
  try {
    const auth = await getCrmServiceAuthorization();
    if (!auth) return false;
    const response = await fetch(`${baseUrl()}${path.startsWith("/") ? path : `/${path}`}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: auth }, body: JSON.stringify({ ...input, phone: normalizeCustomerPhone(input.phone) }), cache: "no-store", signal: AbortSignal.timeout(7000) });
    return response.ok || response.status === 409;
  } catch (error) { console.error("CRM customer enrollment failed", error); return false; }
}
