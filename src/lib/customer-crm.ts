import { normalizeCustomerPhone } from "@/lib/customer-auth";
import { getDbPool } from "@/lib/db";

export type CrmCard = {
  name: string;
  phone: string;
  dob?: string;
  memberCode: string;
  currentStamps: number;
  totalRewards: number;
  history?: unknown;
  raw?: unknown;
};

type CustomerRow = { id: string; name: string; phone: string; dob: string | null; crm_member_code: string | null; loyalty_stamps: number; loyalty_rewards: number };
type LoyaltyRow = { id: string; transaction_type: string; stamp_delta: number; reward_delta: number; metadata: unknown; created_at: string | Date };

const crmLookupCache = new Map<string, { expiresAt: number; card: CrmCard | null }>();
const crmInflight = new Map<string, Promise<CrmCard | null>>();

function toHistory(rows: LoyaltyRow[]) {
  return rows.map((row) => ({
    id: row.id,
    type: row.transaction_type,
    stampDelta: Number(row.stamp_delta || 0),
    rewardDelta: Number(row.reward_delta || 0),
    metadata: typeof row.metadata === "string" ? (() => { try { return JSON.parse(row.metadata); } catch { return row.metadata; } })() : row.metadata,
    createdAt: row.created_at,
  }));
}

export async function lookupCrmCustomer(phoneValue: unknown): Promise<CrmCard | null> {
  const phone = normalizeCustomerPhone(phoneValue);
  if (phone.length !== 10) return null;
  const cached = crmLookupCache.get(phone);
  if (cached && cached.expiresAt > Date.now()) return cached.card;
  const existing = crmInflight.get(phone);
  if (existing) return existing;

  const request = (async () => {
    try {
      const pool = getDbPool();
      const [rows] = await pool.query("SELECT id, name, phone, dob, crm_member_code, loyalty_stamps, loyalty_rewards FROM customers WHERE phone = ? LIMIT 1", [phone]);
      const customer = (rows as CustomerRow[])[0];
      if (!customer || !customer.crm_member_code) {
        crmLookupCache.set(phone, { expiresAt: Date.now() + 15_000, card: null });
        return null;
      }
      const [historyRows] = await pool.query("SELECT id, transaction_type, stamp_delta, reward_delta, metadata, created_at FROM loyalty_transactions WHERE customer_id = ? ORDER BY created_at DESC LIMIT 200", [customer.id]);
      const card: CrmCard = {
        name: customer.name || "Cake Roven customer",
        phone: `+91 ${phone}`,
        dob: customer.dob || undefined,
        memberCode: customer.crm_member_code,
        currentStamps: Number(customer.loyalty_stamps || 0),
        totalRewards: Number(customer.loyalty_rewards || 0),
        history: toHistory(historyRows as LoyaltyRow[]),
        raw: { ...customer, source: "hostinger_mysql" },
      };
      crmLookupCache.set(phone, { expiresAt: Date.now() + 60_000, card });
      return card;
    } catch (error) {
      console.error("Local loyalty lookup failed", error);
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
  const phone = normalizeCustomerPhone(input.phone);
  if (phone.length !== 10) return false;
  try {
    await getDbPool().query("INSERT INTO customers (id, name, phone, email, dob) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), email = COALESCE(VALUES(email), email), dob = COALESCE(VALUES(dob), dob)", [crypto.randomUUID(), input.name.slice(0, 160), phone, input.email || null, input.dob || null]);
    crmLookupCache.delete(phone);
    return true;
  } catch (error) {
    console.error("Local customer enrollment failed", error);
    return false;
  }
}
