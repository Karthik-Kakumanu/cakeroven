import fs from "node:fs";

const sourcePath = "railway-crm-backup.sql";
const outputPath = "database/crm-hostinger-migration.sql";
const dump = fs.readFileSync(sourcePath, "utf8");

function readCopy(table) {
  const match = dump.match(new RegExp(`COPY public\\.${table} \\(([^)]+)\\) FROM stdin;\\n([\\s\\S]*?)\\n\\\\\\.`));
  if (!match) return [];
  const columns = match[1].split(", ");
  return match[2].split("\n").filter(Boolean).map((line) => {
    const values = line.split("\t");
    return Object.fromEntries(columns.map((column, index) => [column, values[index] === "\\N" ? null : values[index]]));
  });
}

const users = readCopy("users");
const accounts = readCopy("loyalty_accounts");
const stamps = readCopy("stamps_history");
const transactions = readCopy("transactions");

const sqlString = (value) => {
  if (value === null || value === undefined) return "NULL";
  return `'${String(value).replaceAll("'", "''")}'`;
};

const sqlDateTime = (value) => {
  if (!value) return "NULL";
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return sqlString(value);
  return sqlString(String(value).replace(/\.\d+/, "").replace(/[+-]\d{2}$/, ""));
};

const lines = [
  "-- Cake Roven CRM migration: PostgreSQL Railway -> existing Hostinger MySQL",
  "-- Generated from railway-crm-backup.sql. This merge does not delete website data.",
  "SET NAMES utf8mb4;",
  "SET FOREIGN_KEY_CHECKS = 0;",
  "START TRANSACTION;",
  "",
  "-- Match imported CRM customers through crm_customer_id and phone.",
];

for (const user of users) {
  lines.push(
    `INSERT INTO customers (id, name, phone, crm_customer_id, crm_member_code, dob, created_at, updated_at) VALUES (UUID(), ${sqlString(user.name || "Customer")}, ${sqlString(user.phone)}, ${sqlString(user.id)}, ${sqlString(user.member_code)}, ${sqlDateTime(user.dob)}, ${sqlDateTime(user.created_at)}, NOW()) ` +
    `ON DUPLICATE KEY UPDATE name = VALUES(name), crm_customer_id = VALUES(crm_customer_id), crm_member_code = VALUES(crm_member_code), dob = COALESCE(VALUES(dob), dob), updated_at = NOW();`,
  );
}

lines.push("", "-- Restore current stamp/reward totals.");
for (const account of accounts) {
  lines.push(
    `UPDATE customers SET loyalty_stamps = ${Number(account.current_stamps) || 0}, loyalty_rewards = ${Number(account.total_rewards) || 0}, loyalty_last_synced_at = ${sqlDateTime(account.updated_at)}, updated_at = NOW() WHERE crm_customer_id = ${sqlString(account.user_id)};`,
  );
}

lines.push("", "-- Restore historical stamps in the existing local loyalty ledger.");
for (const stamp of stamps) {
  const externalId = `crm:stamp:${stamp.id}`;
  const metadata = JSON.stringify({ source: "railway-postgres", stampIndex: Number(stamp.stamp_index), amount: Number(stamp.amount || 0) });
  lines.push(
    `INSERT INTO loyalty_transactions (id, customer_id, external_transaction_id, transaction_type, stamp_delta, reward_delta, metadata, created_at) ` +
    `SELECT UUID(), c.id, ${sqlString(externalId)}, 'stamp', 1, 0, ${sqlString(metadata)}, ${sqlDateTime(stamp.created_at)} FROM customers c ` +
    `WHERE c.crm_customer_id = ${sqlString(stamp.user_id)} AND NOT EXISTS (SELECT 1 FROM loyalty_transactions lt WHERE lt.external_transaction_id = ${sqlString(externalId)});`,
  );
}

lines.push("", "-- Restore CRM purchase transactions in the existing local loyalty ledger.");
for (const transaction of transactions) {
  const externalId = `crm:transaction:${transaction.id}`;
  const metadata = JSON.stringify({ source: "railway-postgres", memberCode: transaction.member_code, customerName: transaction.customer_name, amount: Number(transaction.amount || 0), paymentMethod: transaction.payment_method });
  lines.push(
    `INSERT INTO loyalty_transactions (id, customer_id, external_transaction_id, transaction_type, stamp_delta, reward_delta, metadata, created_at) ` +
    `SELECT UUID(), c.id, ${sqlString(externalId)}, 'purchase', ${transaction.stamp_added === "t" ? 1 : 0}, 0, ${sqlString(metadata)}, ${sqlDateTime(transaction.created_at)} FROM customers c ` +
    `WHERE c.crm_customer_id = ${sqlString(transaction.user_id)} AND NOT EXISTS (SELECT 1 FROM loyalty_transactions lt WHERE lt.external_transaction_id = ${sqlString(externalId)});`,
  );
}

lines.push("", "COMMIT;", "SET FOREIGN_KEY_CHECKS = 1;", "");
fs.writeFileSync(outputPath, `${lines.join("\n")}\n`);
console.log(`Generated ${outputPath} (${lines.length} lines)`);
