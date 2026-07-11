#!/usr/bin/env node
// Create a governance-tool user account. Run against DATABASE_URL:
//   node scripts/create-user.mjs --email jane@company.com --password "correct horse" --name "Jane Doe" --role admin
// Roles: admin | governance | privacy | legal | model_risk
// Against Railway:
//   railway run node scripts/create-user.mjs --email ... --password ... --name ... --role ...

import { randomBytes, randomUUID, scryptSync } from "crypto";
import pg from "pg";

const { Pool } = pg;
const VALID_ROLES = ["admin", "governance", "privacy", "legal", "model_risk"];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      const value = argv[i + 1];
      args[key] = value;
      i++;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { email, password, name, role } = args;

  if (!email || !password || !name || !role) {
    console.error("Usage: node scripts/create-user.mjs --email <email> --password <password> --name <name> --role <role>");
    console.error(`Roles: ${VALID_ROLES.join(", ")}`);
    process.exit(1);
  }

  if (!VALID_ROLES.includes(role)) {
    console.error(`Invalid role "${role}". Must be one of: ${VALID_ROLES.join(", ")}`);
    process.exit(1);
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is not set.");
    process.exit(1);
  }

  const pool = new Pool({
    connectionString,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  });

  const { rows } = await pool.query("SELECT 1 FROM users WHERE lower(email) = lower($1)", [email]);
  if (rows.length > 0) {
    console.error(`A user with email ${email} already exists.`);
    await pool.end();
    process.exit(1);
  }

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, passwordSalt, 64).toString("hex");

  await pool.query(
    "INSERT INTO users (id, email, name, role, password_salt, password_hash) VALUES ($1, $2, $3, $4, $5, $6)",
    [randomUUID(), email, name, role, passwordSalt, passwordHash]
  );

  console.log(`Created user ${email} (${role}).`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
