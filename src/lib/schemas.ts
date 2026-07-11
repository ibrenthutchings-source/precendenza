import { z } from "zod";

/**
 * Structured intake captured for a proposed AI use case.
 * This is the object the conversational intake agent must fill in
 * before the screening pipeline can run.
 */
export const UseCaseIntakeSchema = z.object({
  businessArea: z.string().min(1),
  proposedBenefit: z.string().min(1),
  features: z.array(z.string().min(1)).min(1),
  proposedPriority: z.object({
    label: z.enum(["low", "medium", "high"]),
    rationale: z.string().min(1),
  }),
  locations: z.array(z.string().min(1)).min(1),
  dataSensitivity: z.object({
    involvesPII: z.boolean(),
    categories: z.array(z.string()).default([]),
    notes: z.string().optional(),
  }),
  aiSystemType: z.object({
    category: z.enum([
      "generative",
      "decisioning_high_risk",
      "predictive_analytics",
      "gpai_embedded_third_party",
      "computer_vision",
      "other",
    ]),
    deploymentContext: z.string().min(1),
  }),
  requestingTeam: z.object({
    name: z.string().min(1),
    sponsor: z.string().optional(),
  }),
  timeline: z.object({
    urgency: z.enum(["low", "medium", "high"]),
    targetDate: z.string().optional(),
  }),
});
export type UseCaseIntake = z.infer<typeof UseCaseIntakeSchema>;

export const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

/**
 * Output of the screening pipeline. Confidence and disclaimer fields are
 * mandatory on every regulatory/workflow claim because the pipeline has
 * no live regulatory lookup - it is an LLM-judgment screening aid only,
 * not a legal determination.
 */
export const ScreeningResultSchema = z.object({
  modelUsed: z.string(),
  disclaimer: z.string(),
  regulatoryMapping: z.array(
    z.object({
      regulation: z.string(),
      applicabilityReason: z.string(),
      confidence: z.enum(["low", "medium", "high"]),
      openQuestions: z.array(z.string()).default([]),
    })
  ),
  workflowMapping: z.object({
    riskTier: z.enum(["low", "medium", "high"]),
    stages: z.array(
      z.object({
        stage: z.string(),
        required: z.boolean(),
        reason: z.string(),
      })
    ),
  }),
  plausibilityFindings: z.array(
    z.object({
      type: z.enum(["contradiction", "unsupported_claim", "missing_info"]),
      description: z.string(),
      relatedField: z.string(),
    })
  ),
  prioritization: z.object({
    userProposedPriority: z.enum(["low", "medium", "high"]),
    adjustedPriority: z.enum(["low", "medium", "high", "critical"]),
    quadrant: z.string(),
    rationale: z.string(),
  }),
});
export type ScreeningResult = z.infer<typeof ScreeningResultSchema>;

/**
 * Approver roles. Each maps to one or more workflow stages (see
 * config/workflowStages.ts) - a user can only sign off on a stage whose
 * approverRole matches their own role, except "admin" which can sign off
 * on any stage.
 */
export const RoleSchema = z.enum(["admin", "governance", "privacy", "legal", "model_risk"]);
export type Role = z.infer<typeof RoleSchema>;

export const StageApprovalSchema = z.object({
  stageId: z.string(),
  decision: z.enum(["approved", "rejected", "needs_more_info"]),
  decidedByEmail: z.string(),
  decidedByName: z.string(),
  decidedByRole: RoleSchema,
  notes: z.string().optional(),
  decidedAt: z.string(),
});
export type StageApproval = z.infer<typeof StageApprovalSchema>;

/**
 * Full persisted record: intake + conversation transcript + screening
 * output + per-stage governance sign-off, forming the audit trail for a
 * use case. Overall status is derived from stageApprovals against the
 * required stages in screening.workflowMapping - see lib/reviewStatus.ts.
 */
export const UseCaseRecordSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  status: z.enum(["intake_in_progress", "screened", "in_review", "approved", "rejected"]),
  intake: UseCaseIntakeSchema.partial(),
  conversation: z.array(ChatMessageSchema),
  screening: ScreeningResultSchema.optional(),
  stageApprovals: z.array(StageApprovalSchema).default([]),
});
export type UseCaseRecord = z.infer<typeof UseCaseRecordSchema>;
