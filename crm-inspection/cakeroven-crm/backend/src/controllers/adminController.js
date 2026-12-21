const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const JWT_SECRET = process.env.JWT_SECRET || "please-set-a-secure-secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const MIN_STAMP_AMOUNT = 500;
const REDEEM_STAMP_TARGET = 11;

function card(row) {
  return { memberCode: row.member_code, name: row.name, phone: row.phone, currentStamps: Number(row.current_stamps || 0), totalRewards: Number(row.total_rewards || 0) };
}

async function findCustomer(client, userId) {
  const result = await client.query("SELECT id, crm_member_code AS member_code, name, phone, loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards FROM customers WHERE id = ? LIMIT 1", [userId]);
  return result.rows[0] || null;
}

function metadataOf(row) {
  if (!row.metadata) return {};
  if (typeof row.metadata === "object") return row.metadata;
  try { return JSON.parse(row.metadata); } catch { return {}; }
}

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "username and password required" });
    const result = await db.query("SELECT id, username, password_hash, role FROM crm_admin_users WHERE username = ? LIMIT 1", [username]);
    if (!result.rows.length || !(await bcrypt.compare(password, result.rows[0].password_hash))) return res.status(401).json({ message: "Invalid credentials" });
    const admin = result.rows[0];
    const token = jwt.sign({ uid: admin.id, username: admin.username, role: admin.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return res.json({ message: "Login successful", token, username: admin.username });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getCustomers = async (req, res) => {
  try {
    const result = await db.query(`SELECT id, crm_member_code AS member_code, name, phone, dob,
      loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards, loyalty_last_synced_at AS updated_at
      FROM customers WHERE crm_member_code IS NOT NULL ORDER BY CAST(SUBSTRING(crm_member_code, 3) AS UNSIGNED) ASC`);
    return res.json({ customers: result.rows });
  } catch (error) {
    console.error("getCustomers error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.searchCustomer = async (req, res) => {
  const query = String(req.query.query || "").trim();
  if (!query) return res.status(400).json({ message: "Query required" });
  try {
    const like = query.toLowerCase() === "all" ? "%" : `%${query}%`;
    const result = await db.query(`SELECT id, crm_member_code AS member_code, name, phone, dob,
      loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards
      FROM customers WHERE crm_member_code IS NOT NULL AND (crm_member_code LIKE ? OR phone LIKE ? OR name LIKE ?)
      ORDER BY CAST(SUBSTRING(crm_member_code, 3) AS UNSIGNED) ASC LIMIT 1000`, [like, like, like]);
    return res.json(result.rows);
  } catch (error) {
    console.error("searchCustomer error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.addStamp = async (req, res) => {
  const amount = Number(req.body.amount) || 0;
  if (!req.body.userId) return res.status(400).json({ message: "User ID required" });
  try {
    const result = await db.withClient(async (client) => {
      const customer = await findCustomer(client, req.body.userId);
      if (!customer) throw { status: 404, message: "User not found" };
      const current = Number(customer.current_stamps || 0);
      const rewards = Number(customer.total_rewards || 0);
      if (amount < MIN_STAMP_AMOUNT) return { success: true, message: `Amount < ${MIN_STAMP_AMOUNT}. No stamp added, transaction NOT recorded.`, data: { current_stamps: current, total_rewards: rewards }, card: card(customer) };
      if (current >= REDEEM_STAMP_TARGET) return { success: true, message: `Limit reached (${REDEEM_STAMP_TARGET} stamps). Please redeem.`, data: { current_stamps: current, total_rewards: rewards }, card: card(customer) };
      const newStamps = current + 1;
      await client.query("UPDATE customers SET loyalty_stamps = ?, loyalty_last_synced_at = NOW(), updated_at = NOW() WHERE id = ?", [newStamps, customer.id]);
      await client.query("INSERT INTO loyalty_transactions (id, customer_id, external_transaction_id, transaction_type, stamp_delta, reward_delta, metadata) VALUES (?, ?, ?, 'purchase', 1, 0, ?)", [crypto.randomUUID(), customer.id, `crm:manual:${crypto.randomUUID()}`, JSON.stringify({ source: "crm", amount, stampIndex: newStamps, paymentMethod: "manual" })]);
      return { success: true, message: "Amount verified. Stamp added!", data: { current_stamps: newStamps, total_rewards: rewards }, card: { ...card(customer), currentStamps: newStamps } };
    });
    return res.json(result);
  } catch (error) {
    console.error("addStamp error:", error);
    return res.status(error.status || 500).json({ message: error.message || "Server error adding stamp" });
  }
};

exports.resetStamps = async (req, res) => {
  if (!req.body.userId) return res.status(400).json({ message: "User ID required" });
  try {
    const result = await db.withClient(async (client) => {
      const customer = await findCustomer(client, req.body.userId);
      if (!customer) throw { status: 404, message: "Account not found" };
      const stamps = Number(customer.current_stamps || 0);
      if (stamps < REDEEM_STAMP_TARGET) throw { status: 400, message: "Not enough stamps to redeem" };
      const rewards = Number(customer.total_rewards || 0) + 1;
      await client.query("UPDATE customers SET loyalty_stamps = 0, loyalty_rewards = ?, loyalty_last_synced_at = NOW(), updated_at = NOW() WHERE id = ?", [rewards, customer.id]);
      await client.query("INSERT INTO loyalty_transactions (id, customer_id, external_transaction_id, transaction_type, stamp_delta, reward_delta, metadata) VALUES (?, ?, ?, 'reward', 0, 1, ?)", [crypto.randomUUID(), customer.id, `crm:reward:${crypto.randomUUID()}`, JSON.stringify({ source: "crm", previousStamps: stamps })]);
      return { success: true, message: "Reward redeemed! Stamps reset.", data: { current_stamps: 0, total_rewards: rewards } };
    });
    return res.json(result);
  } catch (error) {
    console.error("resetStamps error:", error);
    return res.status(error.status || 500).json({ message: error.message || "Server error" });
  }
};

exports.undoLastStamp = async (req, res) => {
  try {
    const { userId, password } = req.body;
    if (!userId || !password) return res.status(400).json({ message: "User ID and password required" });
    const admin = await db.query("SELECT delete_password_hash FROM crm_admin_users WHERE id = ? LIMIT 1", [req.admin.uid]);
    if (!admin.rows.length || !admin.rows[0].delete_password_hash || !(await bcrypt.compare(password, admin.rows[0].delete_password_hash))) return res.status(401).json({ message: "Invalid admin password" });
    const result = await db.withClient(async (client) => {
      const customer = await findCustomer(client, userId);
      if (!customer || Number(customer.current_stamps || 0) <= 0) throw { status: 400, message: "No stamps to undo" };
      const stamp = await client.query("SELECT id, created_at FROM loyalty_transactions WHERE customer_id = ? AND stamp_delta > 0 AND DATE(created_at) = CURDATE() ORDER BY created_at DESC LIMIT 1 FOR UPDATE", [userId]);
      if (!stamp.rows.length) throw { status: 400, message: "No stamp history found for today" };
      await client.query("DELETE FROM loyalty_transactions WHERE id = ?", [stamp.rows[0].id]);
      await client.query("UPDATE customers SET loyalty_stamps = loyalty_stamps - 1, updated_at = NOW() WHERE id = ? AND loyalty_stamps > 0", [userId]);
      return { success: true, current_stamps: Number(customer.current_stamps) - 1 };
    });
    return res.json({ message: "Last stamp undone successfully", data: result });
  } catch (error) {
    console.error("Undo stamp error:", error);
    return res.status(error.status || 500).json({ message: error.message || "Server error" });
  }
};

exports.getInsights = async (req, res) => {
  try {
    const result = await db.query("SELECT id, customer_id, transaction_type, stamp_delta, reward_delta, metadata, created_at FROM loyalty_transactions ORDER BY created_at DESC LIMIT 500");
    return res.json(result.rows.map((row) => { const meta = metadataOf(row); return { id: row.id, member_code: meta.memberCode || null, customer_name: meta.customerName || null, amount: meta.amount || 0, payment_method: meta.paymentMethod || row.transaction_type, stamp_added: Number(row.stamp_delta) > 0, created_at: row.created_at }; }));
  } catch (error) {
    console.error("getInsights error:", error);
    return res.status(500).json({ message: "Server error fetching insights" });
  }
};

exports.deleteTransactionsByDate = async (req, res) => {
  try {
    const { date, password } = req.body;
    if (!date || !password) return res.status(400).json({ message: "Date and password required" });
    const admin = await db.query("SELECT delete_password_hash FROM crm_admin_users WHERE id = ? LIMIT 1", [req.admin.uid]);
    if (!admin.rows.length || !admin.rows[0].delete_password_hash || !(await bcrypt.compare(password, admin.rows[0].delete_password_hash))) return res.status(401).json({ message: "Invalid delete password" });
    const result = await db.query("DELETE FROM loyalty_transactions WHERE DATE(created_at) = ?", [date]);
    return res.json({ success: true, deletedCount: result.rowCount, message: `Deleted ${result.rowCount} transactions for ${date}` });
  } catch (error) {
    console.error("Delete by date error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
