import { getDbPool } from "@/lib/db";

export async function ensureCustomerMemberCode(customerId: string) {
  const pool = getDbPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(`CREATE TABLE IF NOT EXISTS crm_member_sequence (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
      next_number INT UNSIGNED NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await connection.query(`INSERT INTO crm_member_sequence (id, next_number)
      SELECT 1, COALESCE(MAX(CAST(SUBSTRING(crm_member_code, 3) AS UNSIGNED)), 0) + 1
      FROM customers WHERE crm_member_code IS NOT NULL
      ON DUPLICATE KEY UPDATE next_number = GREATEST(next_number, VALUES(next_number))`);
    const [existingRows] = await connection.query("SELECT crm_member_code FROM customers WHERE id = ? LIMIT 1 FOR UPDATE", [customerId]);
    const existing = (existingRows as Array<{ crm_member_code: string | null }>)[0]?.crm_member_code;
    if (existing) {
      await connection.commit();
      return existing;
    }
    const [sequenceRows] = await connection.query("SELECT next_number FROM crm_member_sequence WHERE id = 1 FOR UPDATE");
    const next = Number((sequenceRows as Array<{ next_number: number }>)[0]?.next_number || 1);
    const memberCode = `CR${String(next).padStart(4, "0")}`;
    await connection.query("UPDATE crm_member_sequence SET next_number = ? WHERE id = 1", [next + 1]);
    await connection.query("UPDATE customers SET crm_member_code = ?, crm_customer_id = COALESCE(crm_customer_id, ?), loyalty_last_synced_at = NOW(), updated_at = NOW() WHERE id = ?", [memberCode, customerId, customerId]);
    await connection.commit();
    return memberCode;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
