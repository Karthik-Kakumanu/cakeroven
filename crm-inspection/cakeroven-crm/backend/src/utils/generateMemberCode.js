function formatCode(number) {
  return `CR${String(number).padStart(4, "0")}`;
}

async function generateMemberCode(client) {
  const existing = await client.query("SELECT next_number FROM crm_member_sequence WHERE id = 1 FOR UPDATE");
  if (!existing.rows.length) {
    const max = await client.query("SELECT COALESCE(MAX(CAST(SUBSTRING(crm_member_code, 3) AS UNSIGNED)), 0) AS max_number FROM customers WHERE crm_member_code IS NOT NULL");
    const next = Number(max.rows[0].max_number || 0) + 1;
    await client.query("INSERT INTO crm_member_sequence (id, next_number) VALUES (1, ?)", [next + 1]);
    return formatCode(next);
  }
  const next = Number(existing.rows[0].next_number);
  await client.query("UPDATE crm_member_sequence SET next_number = ? WHERE id = 1", [next + 1]);
  return formatCode(next);
}

module.exports = { generateMemberCode };
