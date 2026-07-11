import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUseCase, saveUseCase } from "@/lib/store";
import { verifySession, SESSION_COOKIE_NAME } from "@/lib/session";
import { WORKFLOW_STAGES } from "@/config/workflowStages";
import { computeOverallStatus } from "@/lib/reviewStatus";
import type { StageApproval } from "@/lib/schemas";

const VALID_DECISIONS: StageApproval["decision"][] = ["approved", "rejected", "needs_more_info"];

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const cookieStore = await cookies();
  const session = await verifySession(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { stageId, decision, notes } = (await request.json()) as {
    stageId: string;
    decision: StageApproval["decision"];
    notes?: string;
  };

  if (!stageId || !decision || !VALID_DECISIONS.includes(decision)) {
    return NextResponse.json({ error: "stageId and a valid decision are required" }, { status: 400 });
  }

  const stageConfig = WORKFLOW_STAGES.find((s) => s.id === stageId);
  if (!stageConfig) {
    return NextResponse.json({ error: `Unknown stage: ${stageId}` }, { status: 400 });
  }

  if (session.role !== "admin" && session.role !== stageConfig.approverRole) {
    return NextResponse.json(
      { error: `Role "${session.role}" is not authorized to approve stage "${stageId}"` },
      { status: 403 }
    );
  }

  const record = await getUseCase(id);
  if (!record) {
    return NextResponse.json({ error: "Use case not found" }, { status: 404 });
  }
  if (!record.screening) {
    return NextResponse.json({ error: "Use case has not completed screening yet" }, { status: 400 });
  }

  const approval: StageApproval = {
    stageId,
    decision,
    decidedByEmail: session.email,
    decidedByName: session.name,
    decidedByRole: session.role,
    notes,
    decidedAt: new Date().toISOString(),
  };

  record.stageApprovals = [...record.stageApprovals.filter((a) => a.stageId !== stageId), approval];

  const requiredStageIds = record.screening.workflowMapping.stages.filter((s) => s.required).map((s) => s.stage);
  record.status = computeOverallStatus(requiredStageIds, record.stageApprovals);
  record.updatedAt = new Date().toISOString();

  await saveUseCase(record);
  return NextResponse.json(record);
}
