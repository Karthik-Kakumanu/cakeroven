const crypto = require("crypto");
const Razorpay = require("razorpay");
const db = require("../config/db");
const { generateMemberCode } = require("../utils/generateMemberCode");

const MIN_STAMP_AMOUNT = 500;
const REDEEM_STAMP_TARGET = 11;

function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits.slice(-10);
}

function historyRows(rows) {
  return rows.map((row) => {
    let metadata = row.metadata;
    if (typeof metadata === "string") { try { metadata = JSON.parse(metadata); } catch { /* keep text */ } }
    return {
      stamp_index: metadata?.stampIndex || null,
      amount: metadata?.amount || 0,
      created_at: row.created_at,
      transaction_type: row.transaction_type,
      stamp_delta: row.stamp_delta,
      reward_delta: row.reward_delta,
    };
  });
}

function getRazorpayClient() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}

async function findCustomer(client, memberCode) {
  const result = await client.query("SELECT id, crm_member_code AS member_code, name, phone, loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards FROM customers WHERE crm_member_code = ? LIMIT 1", [memberCode]);
  return result.rows[0] || null;
}

async function getHistory(client, customerId) {
  const result = await client.query("SELECT metadata, transaction_type, stamp_delta, reward_delta, created_at FROM loyalty_transactions WHERE customer_id = ? ORDER BY created_at ASC", [customerId]);
  return historyRows(result.rows);
}

exports.registerCustomer = async (req, res) => {
  const { name, phone, dob } = req.body;
  const normalizedPhone = normalizePhone(phone);
  if (!name || normalizedPhone.length !== 10) return res.status(400).json({ message: "Name and valid phone are required" });
  try {
    const result = await db.withClient(async (client) => {
      const existing = await client.query("SELECT id, crm_member_code AS member_code, name, phone, loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards FROM customers WHERE phone = ? LIMIT 1", [normalizedPhone]);
      if (existing.rows.length) {
        const user = existing.rows[0];
        return { status: 409, body: { message: "Phone number already exists. Please Login.", card: { memberCode: user.member_code, name: user.name, phone: user.phone, currentStamps: Number(user.current_stamps || 0), totalRewards: Number(user.total_rewards || 0) } } };
      }
      const memberCode = await generateMemberCode(client);
      const id = crypto.randomUUID();
      await client.query("INSERT INTO customers (id, name, phone, crm_member_code, dob, loyalty_stamps, loyalty_rewards) VALUES (?, ?, ?, ?, ?, 0, 0)", [id, String(name).trim().slice(0, 160), normalizedPhone, memberCode, dob || null]);
      return { status: 201, body: { message: "Registration successful", card: { memberCode, name: String(name).trim(), phone: normalizedPhone, currentStamps: 0, totalRewards: 0 } } };
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.loginByPhone = async (req, res) => {
  const phone = normalizePhone(req.body.phone);
  if (phone.length !== 10) return res.status(400).json({ message: "Valid phone is required" });
  try {
    const result = await db.query("SELECT id, crm_member_code AS member_code, name, phone, dob, loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards FROM customers WHERE phone = ? AND crm_member_code IS NOT NULL LIMIT 1", [phone]);
    if (!result.rows.length) return res.status(404).json({ message: "No customer found with this phone number" });
    const row = result.rows[0];
    const history = await db.query("SELECT metadata, transaction_type, stamp_delta, reward_delta, created_at FROM loyalty_transactions WHERE customer_id = ? ORDER BY created_at ASC", [row.id]);
    return res.json({ message: "Login successful", card: { memberCode: row.member_code, name: row.name, phone: row.phone, dob: row.dob, currentStamps: Number(row.current_stamps || 0), totalRewards: Number(row.total_rewards || 0), history: historyRows(history.rows) } });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getCard = async (req, res) => {
  const phone = normalizePhone(req.query.phone);
  if (!req.params.memberCode || phone.length !== 10) return res.status(400).json({ message: "Data missing" });
  try {
    const result = await db.query("SELECT id, crm_member_code AS member_code, name, phone, loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards FROM customers WHERE crm_member_code = ? AND phone = ? LIMIT 1", [req.params.memberCode, phone]);
    if (!result.rows.length) return res.status(404).json({ message: "Card not found" });
    const row = result.rows[0];
    const history = await db.query("SELECT metadata, transaction_type, stamp_delta, reward_delta, created_at FROM loyalty_transactions WHERE customer_id = ? ORDER BY created_at ASC", [row.id]);
    return res.json({ card: { memberCode: row.member_code, name: row.name, phone: row.phone, currentStamps: Number(row.current_stamps || 0), totalRewards: Number(row.total_rewards || 0), history: historyRows(history.rows) } });
  } catch (error) {
    console.error("GetCard Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const razorpay = getRazorpayClient();
    if (!razorpay) return res.status(503).json({ success: false, message: "Payment gateway is not configured on this environment" });
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) return res.status(400).json({ message: "Amount is required" });
    const order = await razorpay.orders.create({ amount: amount * 100, currency: "INR", receipt: `receipt_${Date.now()}` });
    return res.json({ success: true, orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error("Razorpay Create Order Error:", error);
    return res.status(500).json({ success: false, message: "Order creation failed" });
  }
};

async function addStampForCustomer(client, customer, amount, paymentMethod) {
  const current = Number(customer.current_stamps || 0);
  const rewards = Number(customer.total_rewards || 0);
  if (amount < MIN_STAMP_AMOUNT) return { stampAdded: false, reason: "low_amount", current, rewards };
  if (current >= REDEEM_STAMP_TARGET) return { stampAdded: false, reason: "limit_reached", current, rewards };
  const newStamps = current + 1;
  const externalId = `crm:${paymentMethod}:${crypto.randomUUID()}`;
  const metadata = JSON.stringify({ source: "crm", stampIndex: newStamps, amount, paymentMethod });
  await client.query("UPDATE customers SET loyalty_stamps = ?, loyalty_last_synced_at = NOW(), updated_at = NOW() WHERE id = ?", [newStamps, customer.id]);
  await client.query("INSERT INTO loyalty_transactions (id, customer_id, external_transaction_id, transaction_type, stamp_delta, reward_delta, metadata) VALUES (?, ?, ?, 'purchase', 1, 0, ?)", [crypto.randomUUID(), customer.id, externalId, metadata]);
  return { stampAdded: true, reason: "success", current: newStamps, rewards };
}

exports.addOnlineStamp = async (req, res) => {
  const amount = Number(req.body.amount);
  if (!req.body.memberCode || !amount || amount <= 0) return res.status(400).json({ message: "Invalid amount" });
  try {
    const result = await db.withClient(async (client) => {
      const found = await client.query("SELECT id, crm_member_code AS member_code, name, phone, loyalty_stamps AS current_stamps, loyalty_rewards AS total_rewards FROM customers WHERE crm_member_code = ? LIMIT 1 FOR UPDATE", [req.body.memberCode]);
      if (!found.rows.length) throw { status: 404, message: "User not found" };
      const customer = found.rows[0];
      const outcome = await addStampForCustomer(client, customer, amount, "online");
      return { message: outcome.stampAdded ? "Stamp added!" : "Payment successful", card: { ...customer, currentStamps: outcome.current, totalRewards: outcome.rewards, history: await getHistory(client, customer.id) }, stampAdded: outcome.stampAdded, reason: outcome.reason };
    });
    return res.json(result);
  } catch (error) {
    console.error("Online Stamp Error:", error);
    return res.status(error.status || 500).json({ message: error.message || "Server error" });
  }
};
