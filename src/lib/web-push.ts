import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, randomUUID, sign } from "node:crypto";
import type { Pool } from "mysql2/promise";
import { getDbPool } from "@/lib/db";

export interface PushSubscriptionRecord {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface AdminPushPayload {
  type: "NEW_ORDER" | "ORDERS_CLEARED";
  orderId?: string;
  orderNumber?: string;
  title: string;
  body: string;
  pendingCount?: number;
  url?: string;
}

let tableEnsured = false;

export async function ensureAdminPushTable(pool: Pool) {
  if (tableEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_push_subscriptions (
      id CHAR(36) PRIMARY KEY,
      admin_username VARCHAR(160) NOT NULL,
      endpoint VARCHAR(1000) NOT NULL UNIQUE,
      p256dh VARCHAR(255) NOT NULL,
      auth VARCHAR(255) NOT NULL,
      user_agent VARCHAR(255) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_admin_push_username (admin_username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  tableEnsured = true;
}

export function getVapidConfig() {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim() || "";
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() || "";
  const subject = process.env.VAPID_SUBJECT?.trim() || "mailto:cakeroven@gmail.com";
  const configured = Boolean(publicKey && privateKey);
  return { configured, publicKey, privateKey, subject };
}

function createVapidJwt(audience: string, subject: string, publicKeyB64: string, privateKeyB64: string) {
  const pubBytes = Buffer.from(publicKeyB64, "base64url");
  const privBytes = Buffer.from(privateKeyB64, "base64url");
  if (pubBytes.length !== 65 || pubBytes[0] !== 0x04 || privBytes.length !== 32) {
    throw new Error("Invalid VAPID P-256 keys.");
  }

  const header = Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    aud: audience,
    exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
    sub: subject,
  })).toString("base64url");
  const unsigned = `${header}.${payload}`;

  const privateKey = createPrivateKey({
    key: {
      kty: "EC",
      crv: "P-256",
      x: pubBytes.subarray(1, 33).toString("base64url"),
      y: pubBytes.subarray(33, 65).toString("base64url"),
      d: privBytes.toString("base64url"),
    },
    format: "jwk",
  });

  const signature = sign("sha256", Buffer.from(unsigned, "utf8"), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });

  return `${unsigned}.${signature.toString("base64url")}`;
}

export function encryptWebPushPayload(payloadText: string, p256dhB64: string, authB64: string): Buffer {
  const uaPublicKey = Buffer.from(p256dhB64, "base64url");
  const authSecret = Buffer.from(authB64, "base64url");
  if (uaPublicKey.length !== 65 || uaPublicKey[0] !== 0x04) {
    throw new Error("Invalid client p256dh key.");
  }
  if (authSecret.length !== 16) {
    throw new Error("Invalid client auth secret.");
  }

  const ecdh = createECDH("prime256v1");
  const asPublicKey = ecdh.generateKeys();
  const sharedSecret = ecdh.computeSecret(uaPublicKey);
  const salt = randomBytes(16);

  const keyInfo = Buffer.concat([Buffer.from("WebPush: info\0", "utf8"), uaPublicKey, asPublicKey]);
  const ikm = Buffer.from(hkdfSync("sha256", sharedSecret, authSecret, keyInfo, 32));
  const cek = Buffer.from(hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0", "utf8"), 16));
  const nonce = Buffer.from(hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: nonce\0", "utf8"), 12));

  const paddedPayload = Buffer.concat([Buffer.from(payloadText, "utf8"), Buffer.from([0x02])]);
  const cipher = createCipheriv("aes-128-gcm", cek, nonce);
  const encrypted = Buffer.concat([cipher.update(paddedPayload), cipher.final(), cipher.getAuthTag()]);

  const recordSize = Buffer.alloc(4);
  recordSize.writeUInt32BE(4096, 0);
  const keyIdLen = Buffer.from([asPublicKey.length]);

  return Buffer.concat([salt, recordSize, keyIdLen, asPublicKey, encrypted]);
}

async function sendSinglePush(subscription: PushSubscriptionRecord, payload: AdminPushPayload) {
  const { configured, publicKey, privateKey, subject } = getVapidConfig();
  if (!configured) return { ok: false, status: 0 };

  const audience = new URL(subscription.endpoint).origin;
  const jwt = createVapidJwt(audience, subject, publicKey, privateKey);
  const body = encryptWebPushPayload(JSON.stringify(payload), subscription.p256dh, subscription.auth);

  const response = await fetch(subscription.endpoint, {
    method: "POST",
    headers: {
      Authorization: `vapid t=${jwt}, k=${publicKey}`,
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: "300",
      Urgency: "high",
      Topic: "cakeroven-admin-orders",
    },
    body: new Uint8Array(body),
    signal: AbortSignal.timeout(8000),
  });

  return { ok: response.ok, status: response.status };
}

export async function saveAdminPushSubscription(params: {
  adminUsername: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  userAgent?: string | null;
}) {
  const pool = getDbPool();
  await ensureAdminPushTable(pool);
  await pool.query(
    `INSERT INTO admin_push_subscriptions (id, admin_username, endpoint, p256dh, auth, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       admin_username = VALUES(admin_username),
       p256dh = VALUES(p256dh),
       auth = VALUES(auth),
       user_agent = VALUES(user_agent),
       updated_at = CURRENT_TIMESTAMP`,
    [randomUUID(), params.adminUsername, params.endpoint, params.p256dh, params.auth, params.userAgent ?? null],
  );
}

export async function removeAdminPushSubscription(endpoint: string) {
  const pool = getDbPool();
  await ensureAdminPushTable(pool);
  await pool.query("DELETE FROM admin_push_subscriptions WHERE endpoint = ?", [endpoint]);
}

export async function sendAdminPushAlert(payload: AdminPushPayload) {
  const { configured } = getVapidConfig();
  if (!configured) return { sent: 0, skipped: true };

  const pool = getDbPool();
  await ensureAdminPushTable(pool);
  const [rows] = await pool.query(
    "SELECT endpoint, p256dh, auth FROM admin_push_subscriptions",
  );
  const subscriptions = rows as PushSubscriptionRecord[];
  if (!subscriptions.length) return { sent: 0, skipped: false };

  let sent = 0;
  const expiredEndpoints: string[] = [];

  await Promise.allSettled(
    subscriptions.map(async (subscription) => {
      try {
        const result = await sendSinglePush(subscription, payload);
        if (result.ok) sent += 1;
        else if (result.status === 404 || result.status === 410) {
          expiredEndpoints.push(subscription.endpoint);
        }
      } catch {
        // Keep other admin devices unaffected if one push endpoint times out.
      }
    }),
  );

  if (expiredEndpoints.length) {
    const placeholders = expiredEndpoints.map(() => "?").join(", ");
    await pool.query(`DELETE FROM admin_push_subscriptions WHERE endpoint IN (${placeholders})`, expiredEndpoints);
  }

  return { sent, skipped: false };
}
