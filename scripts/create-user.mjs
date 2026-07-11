#!/usr/bin/env node
// Create a governance-tool user account. Run from the project root:
//   node scripts/create-user.mjs --email jane@company.com --password "correct horse" --name "Jane Doe" --role admin
// Roles: admin | governance | privacy | legal | model_risk

import { promises as fs } from "fs";
import path from "path";
import { randomBytes, randomUUID, scryptSync } from "crypto";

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

  const dataDir = path.join(process.cwd(), "data");
  const usersFile = path.join(dataDir, "users.json");

  await fs.mkdir(dataDir, { recursive: true });

  let users = [];
  try {
    users = JSON.parse(await fs.readFile(usersFile, "utf-8"));
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }

  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    console.error(`A user with email ${email} already exists.`);
    process.exit(1);
  }

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, passwordSalt, 64).toString("hex");

  users.push({
    id: randomUUID(),
    email,
    name,
    role,
    passwordSalt,
    passwordHash,
  });

  await fs.writeFile(usersFile, JSON.stringify(users, null, 2), "utf-8");
  console.log(`Created user ${email} (${role}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
