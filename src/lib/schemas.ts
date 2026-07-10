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

export const ReviewStatus = z.enum([
  "pending_human_review",
  "approved",
  "needs_more_info",
  "rejected",
]);
export type ReviewStatus = z.infer<typeof ReviewStatus>;

/**
 * Full persisted record: intake + conversation transcript + screening
 * output + human review state, forming the audit trail for a use case.
 */
export const UseCaseRecordSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  status: z.enum(["intake_in_progress", "screened", "reviewed"]),
  intake: UseCaseIntakeSchema.partial(),
  conversation: z.array(ChatMessageSchema),
  screening: ScreeningResultSchema.optional(),
  review: z
    .object({
      status: ReviewStatus,
      notes: z.string().optional(),
      reviewedBy: z.string().optional(),
      reviewedAt: z.string().optional(),
    })
    .optional(),
});
export type UseCaseRecord = z.infer<typeof UseCaseRecordSchema>;
