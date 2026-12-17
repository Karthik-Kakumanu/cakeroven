/* Generates a VAPID P-256 keypair for Cake Roven admin Web Push alerts. */
const crypto = require("node:crypto");

const ecdh = crypto.createECDH("prime256v1");
ecdh.generateKeys();

const publicKey = ecdh.getPublicKey().toString("base64url");
const privateKey = ecdh.getPrivateKey().toString("base64url");

console.log("# Add these to .env.local and Hostinger environment variables:");
console.log(`VAPID_PUBLIC_KEY=${publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${privateKey}`);
console.log("VAPID_SUBJECT=mailto:cakeroven@gmail.com");
