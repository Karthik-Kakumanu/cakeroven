const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");

// Provide minimal stub for @/lib/db when loading web-push.ts outside Next.js
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request === "@/lib/db") return "__stub_db__";
  return originalResolve.call(this, request, parent, ...rest);
};
require.cache["__stub_db__"] = {
  id: "__stub_db__",
  filename: "__stub_db__",
  loaded: true,
  exports: { getDbPool: () => ({ query: async () => [[]] }) },
};

const srcPath = path.resolve(__dirname, "../src/lib/web-push.ts");
const source = fs.readFileSync(srcPath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

const mod = new Module(srcPath, module);
mod._compile(compiled, srcPath);
const { encryptWebPushPayload, createVapidJwt } = mod.exports;

// 0. Test VAPID ES256 JWT signing with generated P-256 keys
const vapidEcdh = crypto.createECDH("prime256v1");
vapidEcdh.generateKeys();
const jwt = createVapidJwt(
  "https://fcm.googleapis.com",
  "mailto:cakeroven@gmail.com",
  vapidEcdh.getPublicKey().toString("base64url"),
  vapidEcdh.getPrivateKey().toString("base64url"),
);
assert.equal(jwt.split(".").length, 3);

// 1. Test RFC 8291 aes128gcm encryption & decryption roundtrip
const uaEcdh = crypto.createECDH("prime256v1");
const uaPublicKey = uaEcdh.generateKeys();
const authSecret = crypto.randomBytes(16);
const plaintext = JSON.stringify({ type: "NEW_ORDER", orderNumber: "CR-4821", total: 320 });

const packet = encryptWebPushPayload(
  plaintext,
  uaPublicKey.toString("base64url"),
  authSecret.toString("base64url"),
);

const salt = packet.subarray(0, 16);
const rs = packet.readUInt32BE(16);
const idLen = packet[20];
assert.equal(rs, 4096);
assert.equal(idLen, 65);
const asPublicKey = packet.subarray(21, 21 + idLen);
const ciphertextAndTag = packet.subarray(21 + idLen);
const ciphertext = ciphertextAndTag.subarray(0, ciphertextAndTag.length - 16);
const authTag = ciphertextAndTag.subarray(ciphertextAndTag.length - 16);

const sharedSecret = uaEcdh.computeSecret(asPublicKey);
const keyInfo = Buffer.concat([Buffer.from("WebPush: info\0", "utf8"), uaPublicKey, asPublicKey]);
const ikm = Buffer.from(crypto.hkdfSync("sha256", sharedSecret, authSecret, keyInfo, 32));
const cek = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0", "utf8"), 16));
const nonce = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: nonce\0", "utf8"), 12));

const decipher = crypto.createDecipheriv("aes-128-gcm", cek, nonce);
decipher.setAuthTag(authTag);
const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
assert.equal(decrypted[decrypted.length - 1], 0x02);
assert.equal(decrypted.subarray(0, decrypted.length - 1).toString("utf8"), plaintext);

console.log("Web Push RFC 8291 encryption/decryption roundtrip passed.");
