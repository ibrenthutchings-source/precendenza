import { getPool } from "@/lib/db";
import type { UseCaseRecord } from "@/lib/schemas";

interface UseCaseRow {
  id: string;
  created_at: Date;
  updated_at: Date;
  status: UseCaseRecord["status"];
  intake: UseCaseRecord["intake"];
  conversation: UseCaseRecord["conversation"];
  screening: UseCaseRecord["screening"] | null;
  stage_approvals: UseCaseRecord["stageApprovals"];
}

function rowToRecord(row: UseCaseRow): UseCaseRecord {
  return {
    id: row.id,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    status: row.status,
    intake: row.intake,
    conversation: row.conversation,
    screening: row.screening ?? undefined,
    stageApprovals: row.stage_approvals,
  };
}

export async function listUseCases(): Promise<UseCaseRecord[]> {
  const { rows } = await getPool().query<UseCaseRow>("SELECT * FROM use_cases ORDER BY created_at");
  return rows.map(rowToRecord);
}

export async function getUseCase(id: string): Promise<UseCaseRecord | undefined> {
  const { rows } = await getPool().query<UseCaseRow>("SELECT * FROM use_cases WHERE id = $1", [id]);
  return rows[0] ? rowToRecord(rows[0]) : undefined;
}

export async function saveUseCase(record: UseCaseRecord): Promise<void> {
  await getPool().query(
    `INSERT INTO use_cases (id, created_at, updated_at, status, intake, conversation, screening, stage_approvals)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (id) DO UPDATE SET
       updated_at = EXCLUDED.updated_at,
       status = EXCLUDED.status,
       intake = EXCLUDED.intake,
       conversation = EXCLUDED.conversation,
       screening = EXCLUDED.screening,
       stage_approvals = EXCLUDED.stage_approvals`,
    [
      record.id,
      record.createdAt,
      record.updatedAt,
      record.status,
      JSON.stringify(record.intake),
      JSON.stringify(record.conversation),
      record.screening ? JSON.stringify(record.screening) : null,
      JSON.stringify(record.stageApprovals),
    ]
  );
}
