import { promises as fs } from "fs";
import path from "path";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import type { Role } from "@/lib/schemas";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordSalt: string;
  passwordHash: string;
}

async function readUsers(): Promise<User[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, "utf-8");
    return JSON.parse(raw) as User[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function writeUsers(users: User[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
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
  const users = await readUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function createUser(params: {
  id: string;
  email: string;
  name: string;
  role: Role;
  password: string;
}): Promise<User> {
  const users = await readUsers();
  if (users.some((u) => u.email.toLowerCase() === params.email.toLowerCase())) {
    throw new Error(`A user with email ${params.email} already exists.`);
  }
  const passwordSalt = randomBytes(16).toString("hex");
  const user: User = {
    id: params.id,
    email: params.email,
    name: params.name,
    role: params.role,
    passwordSalt,
    passwordHash: hashPassword(params.password, passwordSalt),
  };
  users.push(user);
  await writeUsers(users);
  return user;
}
