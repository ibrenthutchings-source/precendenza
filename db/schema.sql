-- Run with `npm run migrate` (reads DATABASE_URL). Idempotent - safe to re-run.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS use_cases (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL,
  intake JSONB NOT NULL DEFAULT '{}',
  conversation JSONB NOT NULL DEFAULT '[]',
  screening JSONB,
  stage_approvals JSONB NOT NULL DEFAULT '[]'
);
