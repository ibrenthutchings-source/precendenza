import type { StageApproval, UseCaseRecord } from "@/lib/schemas";

/**
 * Derives the overall record status from per-stage sign-offs against the
 * stages the use case's own screening result marked as required.
 * Only the latest decision per stage counts (see review route, which
 * replaces rather than appends a stage's prior decision).
 */
export function computeOverallStatus(
  requiredStageIds: string[],
  stageApprovals: StageApproval[]
): UseCaseRecord["status"] {
  if (stageApprovals.some((a) => a.decision === "rejected")) {
    return "rejected";
  }

  const approvedStageIds = new Set(
    stageApprovals.filter((a) => a.decision === "approved").map((a) => a.stageId)
  );
  if (requiredStageIds.length > 0 && requiredStageIds.every((id) => approvedStageIds.has(id))) {
    return "approved";
  }

  if (stageApprovals.length > 0) {
    return "in_review";
  }

  return "screened";
}
