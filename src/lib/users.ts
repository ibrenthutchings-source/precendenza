import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { getPool } from "@/lib/db";
import type { Role } from "@/lib/schemas";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordSalt: string;
  passwordHash: string;
}

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: Role;
  password_salt: string;
  password_hash: string;
}

function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    passwordSalt: row.password_salt,
    passwordHash: row.password_hash,
  };
}

export function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

export function verifyPassword(password: string, salt: string, hash: string): boolean {
  const candidate = Buffer.from(hashPassword(password, salt), "hex");
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const { rows } = await getPool().query<UserRow>("SELECT * FROM users WHERE lower(email) = lower($1)", [email]);
  return rows[0] ? rowToUser(rows[0]) : undefined;
}

export async function createUser(params: {
  id: string;
  email: string;
  name: string;
  role: Role;
  password: string;
}): Promise<User> {
  const existing = await getUserByEmail(params.email);
  if (existing) {
    throw new Error(`A user with email ${params.email} already exists.`);
  }

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = hashPassword(params.password, passwordSalt);

  await getPool().query(
    "INSERT INTO users (id, email, name, role, password_salt, password_hash) VALUES ($1, $2, $3, $4, $5, $6)",
    [params.id, params.email, params.name, params.role, passwordSalt, passwordHash]
  );

  return { id: params.id, email: params.email, name: params.name, role: params.role, passwordSalt, passwordHash };
}
