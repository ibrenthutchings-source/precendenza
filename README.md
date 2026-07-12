# precendenza

An AI-first use case prioritization and governance screening engine. A submitter is interviewed conversationally about a proposed AI use case, Claude produces a structured screening (regulatory mapping, workflow stages, plausibility findings, and an adjusted priority), and named reviewers sign off per governance stage before a use case is considered approved.

## Stack

Next.js (App Router) + TypeScript, the Anthropic API (`claude-sonnet-5`) via tool use, zod for schema validation, and Postgres for storage ([src/lib/store.ts](src/lib/store.ts) and [src/lib/users.ts](src/lib/users.ts) are the only two modules that talk to the database — every API route goes through them).

## Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local`:

- `ANTHROPIC_API_KEY` — your Anthropic API key.
- `SESSION_SECRET` — a random secret used to sign session cookies. Generate one with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- `DATABASE_URL` — a Postgres connection string. On Railway, add the **Postgres** plugin to your project and it provisions this automatically as an environment variable on the service. For local dev, point at a local Postgres instance, or run `railway run npm run dev` to develop against the same Railway-hosted database (fine for a small team; be aware you're sharing live data with the deployed app).

Apply the schema once (safe to re-run — it's idempotent):

```bash
npm run migrate
```

Then create at least one account (see **Accounts and roles** below) and start the dev server:

```bash
npm run dev
```

## Accounts and roles

There is no public sign-up page. Every account — including the first one — is created from the terminal with `scripts/create-user.mjs`:

```bash
node scripts/create-user.mjs --email jane@company.com --password "a strong password" --name "Jane Doe" --role admin
```

On Railway, `railway run node scripts/create-user.mjs ...` will **not** work by default — `railway run` injects the app service's `DATABASE_URL`, which points at Railway's private-network hostname (`postgres.railway.internal`) and isn't reachable from your laptop. To run this against Railway from a local machine: enable the Postgres service's **TCP Proxy** (Settings → Networking) to get a `DATABASE_PUBLIC_URL`, then run the script with that value set explicitly:

```bash
DATABASE_URL="<DATABASE_PUBLIC_URL value>" node scripts/create-user.mjs --email ... --password ... --name ... --role ...
```

Consider disabling the TCP Proxy again afterward, and rotating the Postgres password if the connection string was ever shared outside your own machine.

Roles: `admin`, `governance`, `privacy`, `legal`, `model_risk`. Each non-admin role can only approve the governance workflow stage(s) it's mapped to in [src/config/workflowStages.ts](src/config/workflowStages.ts) (`approverRole` field on each stage) — `admin` can approve any stage. Accounts are stored in the `users` table (see [db/schema.sql](db/schema.sql)); passwords are salted and hashed with `crypto.scrypt`, never stored in plain text.

### Seeded test accounts

The following throwaway accounts exist on both localhost and the deployed Railway instance for testing the approval workflow. **Rotate or delete these before any real use** — they're committed here in plain text for convenience during development only, not meant to be durable credentials.

| Email | Password | Role |
|---|---|---|
| `gov@test.local` | `GovPass123!` | `governance` |
| `privacy@test.local` | `PrivacyPass123!` | `privacy` |
| `legal@test.local` | `LegalPass123!` | `legal` |
| `modelrisk@test.local` | `ModelPass123!` | `model_risk` |

(An `admin@test.local` account also exists on both environments; its password is intentionally not recorded here.)

## How it works

1. **Intake** (`/intake`) — a conversational agent interviews the submitter (business area, benefit, features, locations, data sensitivity, AI system type, requesting team, timeline, proposed priority) and pushes back on vague or incomplete answers before finalizing.
2. **Screening** — once intake is complete, a second Claude call produces a structured `ScreeningResult`: candidate regulations with confidence levels and open questions, which governance workflow stages apply and why, plausibility findings (contradictions, unsupported claims, missing info in the submitter's own answers), and an adjusted priority with rationale. This is explicitly an LLM-generated screening aid, not a legal determination — every result carries a disclaimer to that effect.
3. **Governance review** (`/history/[id]`) — each required workflow stage from that use case's own screening result gets its own approve / reject / needs-more-info control, visible only to users whose role matches that stage's `approverRole` (or `admin`). The use case's overall status becomes `approved` only once every required stage is approved, and `rejected` immediately if any one stage is rejected.
4. **History** (`/history`) — lists every submitted use case with its current status.

All routes except `/`, `/login`, and the login API are gated by a signed session cookie (see [src/middleware.ts](src/middleware.ts)); logged-out users are redirected to `/login`.

## Configuration

- **Governance workflow stages**: [src/config/workflowStages.ts](src/config/workflowStages.ts) — add, remove, or re-map stages to roles here; the screening prompt and the review UI both read from this file.
- **Prompts**: [src/lib/prompts/intakeAgent.ts](src/lib/prompts/intakeAgent.ts) and [src/lib/prompts/screening.ts](src/lib/prompts/screening.ts).
