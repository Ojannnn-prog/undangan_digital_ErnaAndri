import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];

if (!password || password.length < 6) {
  console.error("Usage: npm run auth:hash -- <password_min_6_chars>");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const derived = scryptSync(password, salt, 64).toString("hex");
console.log(`${salt}:${derived}`);
